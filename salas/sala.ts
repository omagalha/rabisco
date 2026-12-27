import { Room, ServerError, type AuthContext, type Client } from '@colyseus/core';
import { schema, t } from '@colyseus/schema';
import { randomInt } from 'node:crypto';
import { aparenciaDe } from '../src/conta/regras';
import { ESTADOS } from '../src/replay/estados';
import { ATRASO, Corredor, FASE, FOLGA, MOTOR, monta, RITMO, type Lance, type Modo } from '../src/salas/pista';
// Sala privada de 2 a 4. O servidor não acredita em posição, ponto nem tempo: recebe só gestos, com o passo em que foram feitos, e corre a corrida de cada um.
export const agora = () => performance.now();
export const Pessoa = schema({ apelido: t.string(), aparencia: t.string(), pronto: t.boolean(), ligado: t.boolean(), corre: t.boolean(), passo: t.uint32(), x: t.float32(), y: t.float32(), st: t.uint8(), fim: t.string(), lugar: t.uint8() }, 'Pessoa');
export const Estado = schema({ momento: t.string(), modo: t.string(), fase: t.string(), pista: t.string(), dono: t.string(), largaEm: t.float64(), rodada: t.uint16(), pessoas: t.map(Pessoa) }, 'Estado');
type P = InstanceType<typeof Pessoa>;
export interface Quem { id: string; apelido: string }
// Os prazos, em segundos. A prova encurta alguns
export const PRAZO = { carregar: 15, contagem: 4, volta: 15, chegada: 45, sobrevivencia: 600, parada: 1800, lento: 6 };
export const conta = { sims: 0, ms: 0, pior: 0, salas: 0, gente: 0 };
// Quem confere a sessão é o servidor.ts; a prova põe outra no lugar
let confere: (token: string, c: AuthContext) => Promise<Quem> = () => Promise.reject(new Error('sem_sessao')); export const usaConferencia = (f: typeof confere) => { confere = f; };
export let diz: (q: object) => void = () => {}; export const usaDiario = (f: typeof diz) => { diz = f; }; // sem apelido, código nem conta: só o que aconteceu
const LETRAS = 'BCDFGHJKLMNPQRSTVWXZ23456789', codigoNovo = () => Array.from({ length: 6 }, () => LETRAS[randomInt(LETRAS.length)]).join(''), sementeNova = () => Array.from({ length: 10 }, () => '23456789bcdfghjkmnpqrstvwxz'[randomInt(27)]).join('');
const recusa = (m: string) => new ServerError(4400, m);
interface Dados { id: string; c: Corredor | null; carregou: boolean; janela: number[]; tarde: number; vistos: number; ecos: Map<number, number>; lento: number; atrasoPior: number; falta: number; freios: number; foi: boolean }
const VALE = ['win', 'fell', 'caught', 'ficou', 'tempo', 'saiu']; // com lugar na classificação; o resto é desclassificado
const LUGARES = 4;
export class Sala extends Room<{ state: InstanceType<typeof Estado> }> {
  maxClients = 8 /* porta com folga: quem recarregou a página precisa entrar enquanto o lugar antigo dele ainda está guardado. Quem corre é até LUGARES, conferido no onJoin */; patchRate = 50; maxMessagesPerSecond = 80; seatReservationTimeout = 8;
  private D = new Map<string, Dados>(); private prazo = 0; private eco = 0; private mexeu = agora(); private comecou = 0;
  static async onAuth(token: string, o: { motor?: unknown }, c: AuthContext) { if (o?.motor !== undefined && o.motor !== MOTOR) throw recusa('versao'); try { return await confere(token, c); } catch (e) { throw recusa(['sem_sessao', 'sem_ficha', 'fora_do_ar'].includes((e as Error).message) ? (e as Error).message : 'sem_sessao'); } }
  async onCreate(o: { modo?: unknown; fase?: unknown }) {
    this.roomId = codigoNovo(); await this.setPrivate(true); // o código é o próprio número da sala: não aparece em lista nenhuma
    const e = new Estado(); e.assign({ momento: 'sala', modo: 'corrida', fase: 'caderno-1-fase-01', pista: '', dono: '', largaEm: 0, rodada: 0 }); this.state = e; this.escolhe(o); conta.salas++;
    this.onMessage('hora', (c, q: unknown) => { if (typeof q === 'number') c.send('hora', [q, agora()]); });
    this.onMessage('pronto', (c, q: unknown) => { const p = this.pessoa(c); if (!p || this.state.momento !== 'sala') return; p.pronto = q !== false; this.mexeu = agora(); void this.talvez(); });
    this.onMessage('escolhe', (c, q: unknown) => { if (c.sessionId === this.state.dono && this.state.momento === 'sala' && this.escolhe(q)) { for (const p of this.state.pessoas.values()) p.pronto = false; this.mexeu = agora(); } });
    this.onMessage('carreguei', c => { const d = this.D.get(c.sessionId); if (d && this.state.momento === 'preparo') { d.carregou = true; this.conta_(); } });
    this.onMessage('desisto', c => { const p = this.pessoa(c); if (p?.corre && !p.fim) { p.fim = 'saiu'; this.acaba(); } });
    this.onMessage('g', (c, m) => this.recebe(c, m)); this.onMessage('eco', (c, k: unknown) => this.mede(c, k)); this.clock.setInterval(() => this.vigia(), 250);
  }
  onDispose() { conta.salas--; for (const d of this.D.values()) d.c?.fecha(); }
  private pessoa(c: Client) { return this.state.pessoas.get(c.sessionId); }
  private escolhe(q: unknown): boolean { const { modo, fase } = (q && typeof q === 'object' ? q : {}) as { modo?: unknown; fase?: unknown }, e = this.state; let mudou = false; if ((modo === 'corrida' || modo === 'sobrevivencia') && modo !== e.modo) { e.modo = modo satisfies Modo; mudou = true; } if (typeof fase === 'string' && FASE.test(fase) && fase !== e.fase) { e.fase = fase; mudou = true; } return mudou; }
  // ——— Quem entra e quem sai ———
  onJoin(c: Client, o: { aparencia?: unknown }, a?: Quem) {
    if (!a) throw recusa('sem_sessao'); for (const [s, d] of this.D) if (d.id === a.id) { if (this.state.pessoas.get(s)?.ligado) throw recusa('ja_esta_na_sala'); this.tira(s); } // a mesma conta caiu e abriu a página de novo: fica no lugar da antiga
    if (this.state.pessoas.size >= LUGARES) throw recusa('cheia');
    let ap = ''; try { ap = JSON.stringify(aparenciaDe(typeof o?.aparencia === 'object' && o.aparencia ? o.aparencia : {})).slice(0, 600); JSON.parse(ap); } catch { ap = '{}'; }
    const p = new Pessoa(); p.assign({ apelido: a.apelido, aparencia: ap, pronto: false, ligado: true, corre: false, passo: 0, x: 0, y: 0, st: 0, fim: '', lugar: 0 }); this.state.pessoas.set(c.sessionId, p); this.D.set(c.sessionId, { id: a.id, c: null, carregou: false, janela: [], tarde: 0, vistos: 0, ecos: new Map(), lento: 0, atrasoPior: 0, falta: 0, freios: 0, foi: false });
    if (!this.state.dono) this.state.dono = c.sessionId; conta.gente++; this.mexeu = agora();
  }
  private tira(s: string) { if (!this.state.pessoas.has(s)) return; this.state.pessoas.delete(s); this.D.get(s)?.c?.fecha(); this.D.delete(s); conta.gente--; this.passa(); }
  // O anfitrião só escolhe a pista. Se ele cair ou sair, a sala continua com quem está há mais tempo
  private passa() { const e = this.state; if (e.pessoas.get(e.dono)?.ligado) return; for (const [s, p] of e.pessoas) if (p.ligado) { e.dono = s; return; } if (!e.pessoas.has(e.dono)) e.dono = ''; }
  onDrop(c: Client) { const p = this.pessoa(c); if (!p) return; p.ligado = false; this.passa(); void this.allowReconnection(c, PRAZO.volta).catch(() => null); }
  onReconnect(c: Client) { const p = this.pessoa(c), d = this.D.get(c.sessionId); if (p && d) { p.ligado = true; d.tarde = 0; d.ecos.clear(); this.passa(); void this.talvez(); } }
  onLeave(c: Client) { const p = this.pessoa(c); if (!p) return; p.ligado = false; if (p.corre && this.state.momento !== 'sala') { this.passa(); if (!p.fim) p.fim = 'saiu'; const d = this.D.get(c.sessionId)!; d.foi = d.carregou = true; this.conta_(); this.acaba(); return; } this.tira(c.sessionId); void this.talvez(); }
  // ——— Largada ——— todos prontos → a porta fecha, cada aparelho monta a pista e avisa → contagem no relógio do servidor
  private async talvez() {
    const e = this.state, L = [...e.pessoas.entries()]; if (e.momento !== 'sala' || L.length < 2 || !L.every(([, p]) => p.pronto && p.ligado)) return;
    e.momento = 'preparo'; void this.lock(); const nome = e.modo === 'corrida' ? e.fase : `s:${sementeNova()}`; // sem fim: a semente é daqui, e só aparece agora
    const pistas = await Promise.all(L.map(() => monta(nome))); if (pistas.some(q => !q)) { this.volta('pista'); return; }
    L.forEach(([s, p], i) => { const d = this.D.get(s); if (!d || !e.pessoas.has(s)) return; d.c?.fecha(); Object.assign(d, { c: new Corredor(pistas[i]!), janela: [], tarde: 0, vistos: 0, lento: 0, atrasoPior: 0, falta: 0, freios: 0 }); d.ecos.clear(); d.carregou = !p.ligado; p.assign({ corre: true, passo: 0, x: 0, y: 0, st: 0, fim: '', lugar: 0 }); });
    this.prazo = agora() + PRAZO.carregar * 1000; e.pista = nome; this.conta_();
  }
  private conta_(vence = false) {
    const e = this.state; if (e.momento !== 'preparo' || !e.pista) return; const C = [...e.pessoas.entries()].filter(([, p]) => p.corre && !p.fim); if (!vence && !C.every(([s]) => this.D.get(s)!.carregou)) return;
    for (const [s, p] of C) if (!this.D.get(s)!.carregou) p.fim = 'pista'; if (C.filter(([, p]) => !p.fim).length < 2) { this.volta('sozinho'); return; }
    e.largaEm = agora() + PRAZO.contagem * 1000; this.comecou = e.largaEm; this.prazo = e.modo === 'sobrevivencia' ? e.largaEm + PRAZO.sobrevivencia * 1000 : e.largaEm + 300000; e.momento = 'contagem';
  }
  // De volta à sala: a porta abre e ninguém está pronto. A revanche é todo mundo tocar em pronto de novo
  private volta(porque = '') { const e = this.state; for (const [s, p] of [...e.pessoas]) { p.corre = false; p.pronto = false; const d = this.D.get(s)!; d.c?.fecha(); d.c = null; if (d.foi) this.tira(s); } e.momento = 'sala'; e.pista = ''; this.mexeu = agora(); this.passa(); if (porque) this.broadcast('voltou', porque); void this.unlock(); }
  // ——— Corrida ———
  get passoAgora() { return Math.floor((agora() - this.state.largaEm) / 1000 * RITMO); }
  private correndo() { return this.state.momento === 'contagem' || this.state.momento === 'corrida'; }
  recebe(c: Client, m: unknown) {
    const p = this.pessoa(c), d = this.D.get(c.sessionId); if (!p?.corre || !d?.c || p.fim || !this.correndo()) return; const fora = (q: string) => { p.fim = q; diz({ q: 'fora', motivo: q }); this.acaba(); c.leave(4001, q); };
    if (!Array.isArray(m) || m.length !== 3 || !Number.isInteger(m[0]) || !Number.isInteger(m[1]) || m[1] < 0 || !Array.isArray(m[2]) || m[2].length > 400) return fora('mensagem');
    const [n0, desde, L0] = m as [number, number, unknown[]], g = d.c.g, n = Math.min(n0, this.passoAgora + FOLGA); // do futuro ninguém corre: o excesso espera a hora dele
    if (n <= g.passos || desde > d.vistos) return; // chegou atrasada ou faltou uma no meio: a próxima traz tudo que ainda não foi confirmado
    const N: Lance[] = []; let antes = g.passos;
    for (const q of L0.slice(d.vistos - desde)) { // cada gesto tem número: o que já valeu e veio de novo é pulado
      if (!Array.isArray(q) || q.length !== 2 || !Number.isInteger(q[0]) || !Number.isInteger(q[1]) || q[1] < 0 || q[1] > 2 || q[0] >= n0) return fora('mensagem'); if (q[0] < g.passos) return fora('passado'); if (q[0] < antes) return fora('mensagem'); if (q[0] >= n) break; // o passado já foi corrido: não se muda mais
      antes = q[0]; N.push(q as Lance); d.janela.push(antes); if (d.janela.length > 22 && antes - d.janela[d.janela.length - 23] < RITMO) return fora('frequencia'); if (d.janela.length > 64) d.janela.splice(0, 32);
    }
    d.vistos += N.length; const h = agora(), de = g.passos; d.c.ate(n, N); const ms = agora() - h; conta.ms += ms; conta.pior = Math.max(conta.pior, ms); conta.sims += g.passos - de; this.mostra(p, d.c); if (g.over) { p.fim = g.over; this.acaba(); }
  }
  private mostra(p: P, c: Corredor) { const r = c.r; p.passo = r.passos; p.x = r.x; p.y = r.y; p.st = Math.max(0, ESTADOS.indexOf(c.g.p.st)); }
  // Câmera lenta: de meio em meio segundo o servidor pede um eco. O aparelho manda os gestos e responde na mesma fila, então, na resposta, tudo que ele correu já chegou:
  // atraso que a ida e volta da rede não explica é do aparelho. Um engasgo passa; viver atrasado, não.
  private mede(c: Client, k: unknown) {
    const p = this.pessoa(c), d = this.D.get(c.sessionId), saiu = typeof k === 'number' ? d?.ecos.get(k) : undefined; if (!p?.corre || !d?.c || p.fim || saiu === undefined || this.state.momento !== 'corrida') return; d.ecos.delete(k as number);
    const rede = Math.min(.7, (agora() - saiu) / 1000), falta = (this.passoAgora - d.c.g.passos) / RITMO - rede - .05; d.atrasoPior = Math.max(d.atrasoPior, falta); if (rede < .15 && falta - d.falta > .06) d.freios += falta - d.falta; d.falta = falta; // freadas curtas e repetidas: por enquanto só vão para o diário, porque um celular fraco também engasga
    if (falta > .25) { d.lento += .5; if (d.lento >= PRAZO.lento) { p.fim = 'lento'; diz({ q: 'fora', motivo: 'lento' }); this.acaba(); } }
  }
  private vigia() {
    const e = this.state, h = agora(); if (e.momento === 'sala') { if (h - this.mexeu > PRAZO.parada * 1000) void this.disconnect(); return; } if (e.momento === 'preparo') { if (e.pista && h > this.prazo) this.conta_(true); return; }
    const n = this.passoAgora; if (n < 0) return; if (e.momento === 'contagem') e.momento = 'corrida'; this.eco++;
    for (const [s, d] of this.D) {
      const p = e.pessoas.get(s); if (!p?.corre || p.fim || !d.c) continue; if (this.eco % 2 && p.ligado) { if (d.ecos.size > 8) d.ecos.clear(); d.ecos.set(this.eco, h); this.clients.getById(s)?.send('eco', this.eco); }
      if (n - d.c.g.passos <= ATRASO) { d.tarde = 0; continue; } d.tarde ||= h; if (p.ligado && h - d.tarde > 3000) { p.fim = 'lento'; diz({ q: 'fora', motivo: 'parado' }); this.acaba(); } // ligado e atrasado demais: a corrida não espera ninguém
    }
    if (e.modo === 'sobrevivencia') this.acaba(); if (!this.correndo()) return;
    if (h > this.prazo) { for (const p of e.pessoas.values()) if (p.corre && !p.fim) p.fim = 'tempo'; this.acaba(); }
  }
  private acaba() {
    const e = this.state; if (!this.correndo()) { return; } const C = [...e.pessoas.entries()].filter(([, p]) => p.corre), vivos = C.filter(([, p]) => !p.fim);
    if (e.modo === 'corrida') { if (C.some(([, p]) => p.fim === 'win')) this.prazo = Math.min(this.prazo, agora() + PRAZO.chegada * 1000); }
    else if (vivos.length === 1) { const [[, u]] = vivos; if (C.every(([, p]) => p === u || !VALE.includes(p.fim) || p.x < u.x)) u.fim = 'ficou'; else return; } // o último de pé já passou de todos: venceu, e ninguém fica esperando
    if (C.some(([, p]) => !p.fim)) return;
    // Quem chegou, por passos da simulação do servidor (120 por segundo: a rede não decide). Depois, quem foi mais longe, ao centímetro. Quem corre limpo chega no mesmo passo que os outros limpos: aí decidem os pontos. Desclassificado fica sem lugar
    const nota = (p: P, s: string) => { const r = this.D.get(s)!.c!.r; return p.fim === 'win' ? 1e9 - r.passos : Math.round(r.x / .6) / 100; }, V = C.filter(([, p]) => VALE.includes(p.fim) && p.passo > 0).map(([s, p]) => ({ p, n: nota(p, s), z: this.D.get(s)!.c!.g.score })); for (const q of V) q.p.lugar = 1 + V.filter(z => z.n > q.n || z.n === q.n && z.z > q.z).length;
    e.rodada++; const R = C.map(([s, p]) => { const r = this.D.get(s)!.c!.r; return { s, apelido: p.apelido, aparencia: p.aparencia, lugar: p.lugar, fim: p.fim, passos: r.passos, pontos: r.pontos, erros: r.erros, metros: Math.floor(r.x / 60) }; }).sort((a, b) => (a.lugar || 9) - (b.lugar || 9));
    this.broadcast('resultado', { rodada: e.rodada, modo: e.modo, pista: e.pista, linhas: R }); diz({ q: 'fim', modo: e.modo, gente: C.length, segundos: Math.round((agora() - this.comecou) / 1000), fins: C.map(([, p]) => p.fim), freios: C.map(([s]) => +this.D.get(s)!.freios.toFixed(1)), atraso: Math.max(...C.map(([s]) => +this.D.get(s)!.atrasoPior.toFixed(2))) }); this.volta();
  }
}
