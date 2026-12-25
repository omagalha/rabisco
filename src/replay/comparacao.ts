import { STEP } from '../game';
import { AMOSTRA, type Corrida, type Meta, type Resumo } from './formato';
// Contas de confronto: só números, nenhuma tela. Tempo e pontos são comparados em separado, sempre no mesmo lugar da pista.
export type Tipo = 'tempo' | 'pontos';
const SEG = STEP * AMOSTRA;
export class Marcas { // consulta a corrida gravada por lugar ou por instante
  private x: Float64Array; readonly longe: number; constructor(readonly c: Corrida) { const x = this.x = c.trilha.x.slice(); for (let i = 1; i < x.length; i++) if (x[i] < x[i - 1]) x[i] = x[i - 1]; this.longe = x[x.length - 1]; }
  private onde(x: number): [i: number, u: number] { const X = this.x; let a = 0, b = X.length - 1; while (a < b) { const m = (a + b) >> 1; if (X[m] < x) a = m + 1; else b = m; } const i = Math.max(1, a), d = X[i] - X[i - 1]; return X.length < 2 ? [1, 0] : [i, d > 0 ? Math.max(0, Math.min(1, (x - X[i - 1]) / d)) : 1]; }
  tempoEm(x: number): number | null { if (x > this.longe + 30) return null; const [i, u] = this.onde(Math.min(x, this.longe)); return (i - 1 + u) * SEG; } // segundos até passar por ali; null: ele nunca chegou lá
  pontosEm(x: number) { const [i, u] = this.onde(x), p = this.c.trilha.pontos; return p[u < 1 ? i - 1 : Math.min(i, p.length - 1)]; }
  lugarEm(t: number) { const q = Math.min(this.x.length - 1, t / SEG), i = Math.floor(q); return this.x[i] + ((this.x[i + 1] ?? this.x[i]) - this.x[i]) * (q - i); }
}
export interface Placar { tempo: number | null; pontos: number; metros: number; trecho: { n: number; tempo: number } | null; passouPontos: boolean } // tempo negativo = à frente; trecho = acabou de fechar um; passouPontos = acabou de superar a pontuação final dele
interface Correndo { percorrido: number; tempo: number; score: number }
export class Disputa {
  readonly marcas: Marcas; private n = 0; private t0 = 0; private r0 = 0; private pts = false;
  constructor(readonly c: Corrida, readonly tipo: Tipo, private passo: number) { this.marcas = new Marcas(c); } // passo = tamanho de um trecho
  olha(g: Correndo): Placar {
    const x = g.percorrido, r = this.marcas.tempoEm(x); let trecho: Placar['trecho'] = null; if (x >= (this.n + 1) * this.passo) { this.n++; if (r !== null) { trecho = { n: this.n, tempo: (g.tempo - this.t0) - (r - this.r0) }; this.r0 = r; } this.t0 = g.tempo; }
    const passouPontos = !this.pts && this.c.meta.r.pontos > 0 && g.score > this.c.meta.r.pontos; if (passouPontos) this.pts = true; return { tempo: r === null ? null : g.tempo - r, pontos: g.score - this.marcas.pontosEm(x), metros: (x - this.marcas.lugarEm(g.tempo)) / 60, trecho, passouPontos };
  }
}
// Depois da corrida. Tempo só se compara entre quem chegou; no sem fim, vale a distância
export interface Confronto { tempo: number | null; pontos: number; precisao: number | null; combo: number; metros: number; venceu: { tempo: boolean | null; pontos: boolean; metros: boolean } }
export function confronta(eu: Resumo, ele: Resumo): Confronto { const os2 = eu.fim === 'win' && ele.fim === 'win', tempo = os2 ? eu.tempo - ele.tempo : null; return { tempo, pontos: eu.pontos - ele.pontos, precisao: eu.precisao === null || ele.precisao === null ? null : eu.precisao - ele.precisao, combo: eu.combo - ele.combo, metros: eu.metros - ele.metros, venceu: { tempo: tempo === null ? eu.fim === 'win' ? true : ele.fim === 'win' ? false : null : tempo < -.0001, pontos: eu.pontos > ele.pontos, metros: eu.metros > ele.metros } }; }
// Qual gravação é a melhor. Só entre corridas da mesma pista e da mesma física
export const melhorTempo = (l: readonly Meta[]) => l.filter(m => m.r.fim === 'win').reduce<Meta | null>((a, m) => !a || m.r.tempo < a.r.tempo ? m : a, null);
export const melhorPontos = (l: readonly Meta[]) => { const v = l.filter(m => m.r.fim === 'win'), q = v.length || !l.some(m => m.modo === 'infinito') ? v : l; return q.reduce<Meta | null>((a, m) => !a || m.r.pontos > a.r.pontos ? m : a, null); };
export const maisLonge = (l: readonly Meta[]) => l.reduce<Meta | null>((a, m) => !a || m.r.metros > a.r.metros || (m.r.metros === a.r.metros && m.r.pontos > a.r.pontos) ? m : a, null);
