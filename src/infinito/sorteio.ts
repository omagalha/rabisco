// Sorteio reproduzível. A mesma semente dá sempre a mesma sequência, em qualquer aparelho e em qualquer taxa de quadros.
// Cada assunto tem o próprio canal: acrescentar um bilhete novo, por exemplo, não muda os obstáculos.
export class Sorteio {
  private s: number;
  constructor(semente: string | number, canal: string) { let h = 1779033703; for (const c of `${semente}|${canal}`) { h = Math.imul(h ^ c.charCodeAt(0), 3432918353); h = h << 13 | h >>> 19; } h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); this.s = (h ^ h >>> 16) >>> 0; }
  u() { this.s = this.s + 0x6D2B79F5 | 0; let t = Math.imul(this.s ^ this.s >>> 15, 1 | this.s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; } // de 0 a 1, sem o 1
  entre(a: number, b: number, passo = 10) { return a + Math.floor(this.u() * (Math.floor((b - a) / passo) + 1)) * passo; }
  um<T>(l: readonly T[]) { return l[Math.floor(this.u() * l.length)]; }
  peso<T>(l: readonly (readonly [T, number])[]) { let n = this.u() * l.reduce((a, q) => a + q[1], 0); for (const [v, p] of l) if ((n -= p) < 0) return v; return l[l.length - 1][0]; }
  mistura<T>(l: readonly T[]) { const q = [...l]; for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(this.u() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; } return q; }
}
