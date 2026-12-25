import type { Ato } from '../atos';
import type { Game } from '../game';
import { AMOSTRA, LIMITE, type AtoGravado, type Corrida, type Gesto, type Meta, type Resumo } from './formato';
import { ESTADOS } from './estados';
// Grava enquanto ele corre. Só escuta: não muda nada na corrida, e um erro aqui nunca chega a ela.
const QUAL: Partial<Record<Ato['t'], AtoGravado>> = { colisao: 'erro', supercorrida: 'supercorrida', 'salto-longo': 'salto', resgate: 'resgate', escorregou: 'escorregou' };
export class Gravador {
  private gestos: [number, Gesto][] = []; private atos: [number, AtoGravado][] = []; private x: number[] = []; private y: number[] = []; private st: number[] = []; private pts: number[] = []; private fim = 0; cheia = false; // cheia: passou do limite, esta não será guardada
  constructor(private g: Game) { this.amostra(); g.aoGesto = d => { if (this.gestos.length < LIMITE.gestos) this.gestos.push([g.passos, d]); else this.cheia = true; }; g.aoPasso = () => { if (this.fim || this.cheia) return; if (g.passos % AMOSTRA === 0) this.amostra(); if (g.over) this.fim = g.passos; else if (g.passos >= LIMITE.passos) { this.cheia = true; this.larga(); } }; }
  private amostra() { const g = this.g; this.x.push(g.percorrido); this.y.push(g.p.y); this.st.push(ESTADOS.indexOf(g.p.st)); this.pts.push(g.score); }
  private larga() { this.x = []; this.y = []; this.st = []; this.pts = []; this.gestos = []; this.atos = []; }
  ato(a: Ato) {
    if (this.fim || this.cheia) return; const q = a.t === 'manobra' ? a.nota === 3 ? 'perfeito' : null : a.t === 'flow' ? a.estagio === 4 ? 'maximo' : null : a.t === 'fim' ? a.fim === 'win' ? 'chegada' : 'derrota' : QUAL[a.t]; if (!q) return; if (this.atos.length >= LIMITE.atos) { this.cheia = true; return; } this.atos.push([this.g.passos + 1, q]); // o passo em andamento ainda não terminou
  }
  fecha(m: Omit<Meta, 'passos' | 'r'>, r: Resumo): Corrida | null {
    this.g.aoGesto = this.g.aoPasso = null; const passos = this.fim || this.g.passos; if (this.cheia || passos < 1) return null; const n = Math.floor(passos / AMOSTRA) + 1, c = (l: number[]) => l.slice(0, n);
    return { meta: { ...m, passos, r }, gestos: this.gestos, atos: this.atos.map(([p, a]) => [Math.min(p, passos), a]), trilha: { x: Float64Array.from(c(this.x)), y: Float64Array.from(c(this.y)), st: Uint8Array.from(c(this.st)), pontos: Float64Array.from(c(this.pts)) } };
  }
}
