import { Client, type Room } from '@colyseus/sdk';
import { Corredor, monta, RITMO, type Lance } from './pista';
// O lado do aparelho, sem tela: acerta o relógio, corre a própria corrida na hora e mostra os outros um instante atrás.
export const VISTA = [18, 96]; // passos. Os outros aparecem um pouco atrás (0,15 a 0,8 s), para dar tempo de os pontos chegarem: quanto pior a rede, mais atrás
interface Outro { L: [number, number, number][]; atrasos: number[]; vista: number }
export class Aparelho {
  sala!: Room; c: Corredor | null = null; acerto = 0; erro = 1e9; outros = new Map<string, Outro>(); espera: Lance[] = []; desde = 0; confirmado = 0; resultado: Record<string, unknown>[] | null = null; quedas = 0; voltas = 0; saiu = 0; pronta: Promise<void>; private okp!: () => void; buracos = 0; vistos = 0;
  constructor(readonly relogio: () => number) { this.pronta = new Promise(f => { this.okp = f; }); }
  async liga(url: string, token: string, codigo: string | null, o: Record<string, unknown> = {}) {
    const k = new Client(url); k.auth.token = token; this.sala = codigo ? await k.joinById(codigo, o) : await k.create('corrida', o); const s = this.sala; s.reconnection.minUptime = 0; s.reconnection.maxRetries = 40; s.reconnection.minDelay = 100; s.reconnection.maxDelay = 600; s.reconnection.delay = 100;
    s.onMessage('hora', ([t, h]: [number, number]) => { const a = this.relogio(), ida = a - t; if (ida < this.erro) { this.erro = ida; this.acerto = h + ida / 2 - a; } }); s.onMessage('resultado', r => { this.resultado = r; });
    let montando = false; s.onStateChange((e: any) => {
      if (e.momento !== 'espera' && !montando) { montando = true; void monta(e.pista).then(p => { this.c = new Corredor(p!); this.okp(); }); }
      e.pessoas?.forEach((p: any, id: string) => { if (id === s.sessionId) { if (p.passo > this.confirmado) { this.confirmado = p.passo; const n = this.espera.findIndex(q => q[0] >= p.passo), k = n < 0 ? this.espera.length : n; this.espera.splice(0, k); this.desde += k; } return; } let q = this.outros.get(id); if (!q) this.outros.set(id, q = { L: [], atrasos: [], vista: 30 }); const u = q.L[q.L.length - 1]; if (!u || p.passo > u[0]) { q.L.push([p.passo, p.x, p.y]); if (p.passo > 30 && !p.fim) { q.atrasos.push(this.passo - (u?.[0] ?? p.passo)); if (q.atrasos.length > 60) q.atrasos.shift(); const S = [...q.atrasos].sort((a, b) => a - b), quer = Math.min(VISTA[1], Math.max(VISTA[0], S[Math.floor(S.length * .96)] + 3)); q.vista += Math.max(-.3, Math.min(3, quer - q.vista)); } if (q.L.length > 40) q.L.shift(); } });
    }); s.onDrop(() => { this.quedas++; }); s.onReconnect(() => { this.voltas++; this.manda(); }); s.onLeave(q => { this.saiu = q; }); return s;
  }
  async acerta(n = 7) { for (let i = 0; i < n; i++) { this.sala.send('hora', this.relogio()); await new Promise(f => setTimeout(f, 60)); } } // vale a resposta mais rápida
  get hora() { return this.relogio() + this.acerto; } get passo() { return Math.floor((this.hora - (this.sala.state as any).largaEm) / 1000 * RITMO); }
  // Um quadro: aplica os gestos do dedo e anda até a hora de agora. Nada disto espera a rede
  quadro(gestos: number[]) { const c = this.c!; if (c.g.over) return; const g = c.g, n = this.passo, L = gestos.map(d => [g.passos, d] as Lance); this.espera.push(...L); c.ate(n, L); if (L.length) this.manda(); }
  manda() { if (!this.c || !this.sala.connection.isOpen) return; this.sala.send('g', [this.c.g.passos, this.desde, this.espera]); } // tudo que ainda não foi confirmado: na volta de uma queda, nada se perde
  // Onde desenhar o outro neste passo. Sem ponto novo, segue reto por pouco tempo e depois espera
  ve(id: string, passo: number): { x: number; y: number; n: number } | null { const o = this.outros.get(id), L = o?.L; if (!L?.length) return null; const n = passo - Math.round(o!.vista); this.vistos++; for (let i = L.length - 1; i > 0; i--) if (L[i - 1][0] <= n && n <= L[i][0]) { const [a, b] = [L[i - 1], L[i]], t = (n - a[0]) / (b[0] - a[0]); return { x: a[1] + (b[1] - a[1]) * t, y: a[2] + (b[2] - a[2]) * t, n }; } const u = L[L.length - 1]; if (n > u[0]) { this.buracos++; const v = L.length > 1 ? (u[1] - L[L.length - 2][1]) / (u[0] - L[L.length - 2][0]) : 0; return { x: u[1] + v * Math.min(n - u[0], 18), y: u[2], n }; } return { x: L[0][1], y: L[0][2], n }; }
}
