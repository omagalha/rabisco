import { Client, type Room } from '@colyseus/sdk';
import { MOTOR, RITMO, type Lance, type Modo } from './pista';
// O lado do aparelho que fala com a sala, sem tela: acerta o relógio, manda os gestos até o servidor confirmar e guarda por onde os outros passaram.
export interface Gente { id: string; eu: boolean; dono: boolean; apelido: string; aparencia: string; pronto: boolean; ligado: boolean; corre: boolean; passo: number; x: number; y: number; st: number; fim: string; lugar: number }
export interface Estado { momento: 'sala' | 'preparo' | 'contagem' | 'corrida'; modo: Modo; fase: string; pista: string; dono: string; largaEm: number; rodada: number }
export interface LinhaFim { s: string; apelido: string; aparencia: string; lugar: number; fim: string; passos: number; pontos: number; erros: number; metros: number }
export interface Fim { rodada: number; modo: Modo; pista: string; linhas: LinhaFim[] }
type Ponto = [passo: number, x: number, y: number, st: number];
interface Outro { L: Ponto[]; atrasos: number[]; vista: number }
const VISTA = [18, 96]; // passos. Os outros aparecem um pouco atrás (0,15 a 0,8 s), para dar tempo de os pontos chegarem: quanto pior a rede, mais atrás
type Cru = { pessoas?: { forEach(f: (p: Omit<Gente, 'id' | 'eu' | 'dono'>, id: string) => void): void; get(id: string): Omit<Gente, 'id' | 'eu' | 'dono'> | undefined; size: number } } & Estado;
export class Ligacao {
  sala!: Room; mudou: () => void = () => {}; terminou: (f: Fim) => void = () => {}; voltou: (porque: string) => void = () => {}; caiu: (codigo: number, porque: string) => void = () => {};
  private acerto = 0; private erro = 1e9; private outros = new Map<string, Outro>(); private da = ''; espera: Lance[] = []; desde = 0; confirmado = 0; private passoFeito = 0; quedas = 0; voltas = 0; fora = 0; private saindo = false; buracos = 0;
  constructor(readonly relogio: () => number = () => performance.now()) {}
  get codigo() { return this.sala.roomId; } get eu() { return this.sala.sessionId; } get e() { return this.sala.state as unknown as Cru; } get ligado() { return this.sala.connection.isOpen; }
  get gente(): Gente[] { const e = this.e, l: Gente[] = []; e.pessoas?.forEach((p, id) => { l.push({ id, eu: id === this.eu, dono: id === e.dono, apelido: p.apelido, aparencia: p.aparencia, pronto: p.pronto, ligado: p.ligado, corre: p.corre, passo: p.passo, x: p.x, y: p.y, st: p.st, fim: p.fim, lugar: p.lugar }); }); return l; }
  async liga(url: string, token: string, codigo: string | null, o: { aparencia?: object; modo?: Modo; fase?: string } = {}) {
    const k = new Client(url), q = { ...o, motor: MOTOR }; k.auth.token = token; const s = this.sala = codigo ? await k.joinById(codigo, q) : await k.create('corrida', q); s.reconnection.minUptime = 0; s.reconnection.maxRetries = 40; s.reconnection.minDelay = 100; s.reconnection.maxDelay = 600; s.reconnection.delay = 100;
    s.onMessage('hora', ([t, h]: [number, number]) => { const a = this.relogio(), ida = a - t; if (ida < this.erro) { this.erro = ida; this.acerto = h + ida / 2 - a; } }); s.onMessage('eco', (n: number) => { this.manda(); s.send('eco', n); });
    s.onMessage('resultado', (r: Fim) => this.terminou(r)); s.onMessage('voltou', (r: string) => this.voltou(r));
    s.onStateChange(() => { this.olha(); this.mudou(); }); s.onDrop(() => { this.quedas++; this.mudou(); }); s.onReconnect(() => { this.voltas++; this.manda(); this.mudou(); }); s.onLeave((c, r) => { this.fora = c || 1; if (!this.saindo) this.caiu(c, r ?? ''); }); void this.acerta(); return s;
  }
  async acerta(n = 7) { for (let i = 0; i < n && !this.fora; i++) { if (this.ligado) this.sala.send('hora', this.relogio()); await new Promise(f => setTimeout(f, 60)); } } // vale a resposta mais rápida
  // O relógio do servidor, lido daqui. Passo é o da corrida: negativo antes da largada
  get passo() { return (this.relogio() + this.acerto - this.e.largaEm) / 1000 * RITMO; }
  private olha() {
    const e = this.e; if (!e?.pessoas) return; if (e.pista !== this.da) { this.da = e.pista; if (e.pista) { this.espera = []; this.desde = this.confirmado = this.passoFeito = 0; this.outros.clear(); this.erro += 5; void this.acerta(5); } }
    if (!e.pista) return; e.pessoas.forEach((p, id) => {
      if (id === this.eu) { if (p.passo > this.confirmado) { this.confirmado = p.passo; const n = this.espera.findIndex(q => q[0] >= p.passo), k = n < 0 ? this.espera.length : n; this.espera.splice(0, k); this.desde += k; } return; }
      if (!p.corre) return; let q = this.outros.get(id); if (!q) this.outros.set(id, q = { L: [[0, 0, 0, 0]], atrasos: [], vista: 30 }); const u = q.L[q.L.length - 1]; if (p.passo <= u[0]) return;
      q.L.push([p.passo, p.x, p.y, p.st]); if (q.L.length > 40) q.L.shift(); if (p.passo > 30 && !p.fim) { q.atrasos.push(this.passo - u[0]); if (q.atrasos.length > 60) q.atrasos.shift(); const S = [...q.atrasos].sort((a, b) => a - b), quer = Math.min(VISTA[1], Math.max(VISTA[0], S[Math.floor(S.length * .96)] + 3)); q.vista += Math.max(-.3, Math.min(3, quer - q.vista)); }
    });
  }
  // ——— Correr ———
  gesto(passo: number, dir: number) { this.espera.push([passo, dir]); }
  andou(passo: number) { this.passoFeito = passo; }
  manda() { if (this.passoFeito > this.confirmado && this.e.pista && this.ligado) this.sala.send('g', [this.passoFeito, this.desde, this.espera]); } // tudo que ainda não foi confirmado: na volta de uma queda, nada se perde
  // Onde desenhar o outro neste passo. Sem ponto novo, segue reto por pouco tempo e depois espera
  ve(id: string, passo: number): { x: number; y: number; n: number; st: number } | null {
    const o = this.outros.get(id), L = o?.L; if (!L?.length) return null; const n = Math.max(0, passo - o!.vista), u = L[L.length - 1];
    for (let i = L.length - 1; i > 0; i--) if (L[i - 1][0] <= n && n <= L[i][0]) { const a = L[i - 1], b = L[i], t = (n - a[0]) / (b[0] - a[0]); return { x: a[1] + (b[1] - a[1]) * t, y: a[2] + (b[2] - a[2]) * t, n, st: a[3] }; }
    if (n > u[0]) { const p = this.e.pessoas?.get(id); if (p?.fim) return { x: u[1], y: u[2], n: u[0], st: u[3] }; this.buracos++; const a = L[L.length - 2], v = a ? (u[1] - a[1]) / (u[0] - a[0]) : 0; return { x: u[1] + v * Math.min(n - u[0], 18), y: u[2], n, st: u[3] }; } return { x: L[0][1], y: L[0][2], n, st: L[0][3] };
  }
  ultimo(id: string): Ponto | null { const L = this.outros.get(id)?.L; return L ? L[L.length - 1] : null; }
  // ——— Sala ———
  pronto(sim: boolean) { this.sala.send('pronto', sim); } escolhe(q: { modo?: Modo; fase?: string }) { this.sala.send('escolhe', q); } carreguei() { this.sala.send('carreguei'); } desisto() { this.sala.send('desisto'); }
  sai() { if (this.saindo) return; this.saindo = true; this.sala.reconnection.enabled = false; if (!this.fora) void this.sala.leave().catch(() => null); }
}
