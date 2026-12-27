import { Room, type AuthContext, type Client } from '@colyseus/core';
import { schema, t } from '@colyseus/schema';
import { jwtVerify, type JWTVerifyGetKey, type CryptoKey } from 'jose';
import { randomInt } from 'node:crypto';
import { ATRASO, Corredor, ESPERA, ESTADOS, FOLGA, monta, RITMO, type Lance } from './pista';
// Sala privada de 2 a 4. O servidor não acredita em posição nem em tempo: recebe só gestos, com o passo em que foram feitos, e corre a corrida de cada um.
export const agora = () => performance.now();
export const Pessoa = schema({ apelido: t.string(), aparencia: t.string(), pronto: t.boolean(), ligado: t.boolean(), passo: t.uint32(), x: t.float32(), y: t.float32(), st: t.uint8(), fim: t.string(), lugar: t.uint8() }, 'Pessoa');
export const Estado = schema({ momento: t.string(), pista: t.string(), largaEm: t.float64(), pessoas: t.map(Pessoa) }, 'Estado');
const LETRAS = 'BCDFGHJKLMNPQRSTVWXZ23456789', FASES = /^caderno-\d{1,2}-fase-\d\d$/; const novoCodigo = () => Array.from({ length: 6 }, () => LETRAS[randomInt(LETRAS.length)]).join('');
interface Dados { c: Corredor | null; id: string; janela: number[]; tarde: number; vistos: number }
export const conta = { sims: 0, ms: 0, pior: 0, bytes: 0 }; export let chave: JWTVerifyGetKey | CryptoKey; export const usaChave = (k: typeof chave) => { chave = k; };
export class Sala extends Room<{ state: InstanceType<typeof Estado> }> {
  maxClients = 4; patchRate = 50; maxMessagesPerSecond = 60; seatReservationTimeout = 8; D = new Map<string, Dados>(); montando = false; fechaEm = 0;
  // A mesma sessão da conta: em produção, a chave pública sai do JWKS do Supabase
  static async onAuth(token: string, _o: unknown, _c: AuthContext) { const { payload: p } = await jwtVerify(token, chave as CryptoKey, { audience: 'authenticated' }); if (!p.sub) throw new Error('sem_sessao'); return { id: p.sub, apelido: String(p.apelido ?? 'Alguém').slice(0, 16) }; }
  async onCreate(o: { pista?: string }) {
    this.roomId = novoCodigo(); await this.setPrivate(true); // o código da sala é o próprio número dela: não aparece em lista nenhuma
    const e = new Estado(); e.momento = 'espera'; e.pista = typeof o?.pista === 'string' && FASES.test(o.pista) ? o.pista : ''; e.largaEm = 0; this.state = e;
    this.onMessage('hora', (c, t: number) => c.send('hora', [t, agora()]));
    this.onMessage('pronto', c => { const p = this.state.pessoas.get(c.sessionId); if (!p || this.state.momento !== 'espera') return; p.pronto = true; void this.talvez(); });
    this.onMessage('g', (c, m) => this.recebe(c, m)); this.clock.setInterval(() => this.vigia(), 250);
  }
  onJoin(c: Client, o: { aparencia?: string }, a: { id: string; apelido: string }) {
    for (const [s, d] of this.D) if (d.id === a.id) throw new Error(`ja_esta_na_sala ${s.length}`);
    const p = new Pessoa(); p.assign({ apelido: a.apelido, aparencia: typeof o?.aparencia === 'string' ? o.aparencia.slice(0, 80) : '', pronto: false, ligado: true, passo: 0, x: 0, y: 0, st: 0, fim: '', lugar: 0 } as never); this.state.pessoas.set(c.sessionId, p as never); this.D.set(c.sessionId, { c: null, id: a.id, janela: [], tarde: 0, vistos: 0 });
  }
  async talvez() {
    const P = [...this.state.pessoas.values()]; if (this.montando || P.length < 2 || !P.every(p => p.pronto)) return; this.montando = true; await this.lock(); // depois da contagem ninguém mais entra
    const nome = this.state.pista || `s:${Array.from({ length: 10 }, () => '23456789bcdfghjkmnpqrstvwxz'[randomInt(27)]).join('')}`; // sem fim: a semente só aparece agora
    for (const d of this.D.values()) d.c = new Corredor((await monta(nome))!); for (const d of this.D.values()) d.c!.g.cala(); this.state.pista = nome; this.state.largaEm = agora() + 4000; this.state.momento = 'contagem';
  }
  get passoAgora() { return Math.floor((agora() - this.state.largaEm) / 1000 * RITMO); }
  recebe(c: Client, m: unknown) {
    const p = this.state.pessoas.get(c.sessionId), d = this.D.get(c.sessionId); if (!p || !d?.c || p.fim || this.state.momento === 'fim') return; const fora = (q: string) => { p.fim = q; this.acaba(); c.leave(4001, q); };
    if (!Array.isArray(m) || m.length !== 3 || !Number.isInteger(m[0]) || !Number.isInteger(m[1]) || !Array.isArray(m[2]) || m[2].length > 400) return fora('mensagem'); const [n, desde, L0] = m as [number, number, Lance[]], g = d.c.g; if (n <= g.passos) return; if (desde < 0 || desde > d.vistos) return fora('mensagem'); const L = L0.slice(d.vistos - desde); // cada gesto tem número: o que já valeu e veio de novo é pulado
    if (n > this.passoAgora + FOLGA) return fora('adiantado'); let antes = g.passos;
    const N: Lance[] = []; for (const q of L) { if (!Array.isArray(q) || !Number.isInteger(q[0]) || !Number.isInteger(q[1]) || q[1] < 0 || q[1] > 2 || q[0] >= n) return fora('mensagem'); if (q[0] < g.passos) return fora('passado'); if (q[0] < antes) return fora('mensagem'); antes = q[0]; N.push(q); d.janela.push(q[0]); if (d.janela.length > 22 && q[0] - d.janela[d.janela.length - 23] < RITMO) return fora('frequencia'); if (d.janela.length > 64) d.janela.splice(0, 32); }
    d.vistos += N.length; const t = agora(); d.c.ate(n, N); const ms = agora() - t; conta.ms += ms; conta.pior = Math.max(conta.pior, ms); conta.sims += g.passos; const r = d.c.r; p.passo = r.passos; p.x = r.x; p.y = r.y; p.st = Math.max(0, ESTADOS.indexOf(g.p.st)); if (this.state.momento === 'contagem' && this.passoAgora >= 0) this.state.momento = 'corrida'; if (r.fim) { p.fim = r.fim; this.acaba(); }
  }
  // Ligado e atrasado demais é câmera lenta ou aparelho parado: a corrida não espera ninguém
  vigia() {
    if (this.state.momento !== 'corrida' && this.state.momento !== 'contagem') return; const n = this.passoAgora; if (n < 0) return; if (this.state.momento === 'contagem') this.state.momento = 'corrida';
    for (const [s, d] of this.D) { const p = this.state.pessoas.get(s); if (!p || p.fim || !d.c) continue; if (n - d.c.g.passos <= ATRASO) { d.tarde = 0; continue; } d.tarde ||= agora(); if (p.ligado && agora() - d.tarde > 3000) { p.fim = 'atrasado'; this.acaba(); } }
    if (this.fechaEm && agora() > this.fechaEm) { for (const p of this.state.pessoas.values()) if (!p.fim) p.fim = 'tempo'; this.acaba(); }
  }
  acaba() {
    const P = [...this.state.pessoas.entries()]; if (P.some(([, p]) => p.fim === 'win') && !this.fechaEm) this.fechaEm = agora() + 45000; if (this.state.momento === 'fim' || P.some(([, p]) => !p.fim)) return;
    // Quem chegou, por passos da simulação do servidor (120 por segundo: rede não decide empate). Depois, quem foi mais longe. Desclassificado fica sem lugar
    const nota = (p: { fim: string; passo: number; x: number }) => p.fim === 'win' ? 1e9 - p.passo : Math.round(p.x), vale = P.map(q => q[1]).filter(p => ['win', 'fell', 'caught', 'saiu', 'tempo'].includes(p.fim)); for (const p of vale) p.lugar = 1 + vale.filter(q => nota(q) > nota(p)).length;
    this.state.momento = 'fim'; this.broadcast('resultado', P.map(([s, p]) => ({ s, lugar: p.lugar, ...this.D.get(s)?.c?.r, fim: p.fim }))); this.clock.setTimeout(() => void this.disconnect(), 5000);
  }
  onDrop(c: Client) { const p = this.state.pessoas.get(c.sessionId); if (!p) return; p.ligado = false; void this.allowReconnection(c, ESPERA).catch(() => null); }
  onReconnect(c: Client) { const p = this.state.pessoas.get(c.sessionId); if (p) { p.ligado = true; this.D.get(c.sessionId)!.tarde = 0; } }
  onLeave(c: Client) { const p = this.state.pessoas.get(c.sessionId); if (!p) return; if (this.state.momento === 'espera') { this.state.pessoas.delete(c.sessionId); this.D.delete(c.sessionId); return; } p.ligado = false; if (!p.fim) { p.fim = 'saiu'; this.acaba(); } }
}
