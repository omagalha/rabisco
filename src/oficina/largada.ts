import { travar } from '../balanco';
import { Game } from '../game';
import type { Pista } from '../level';
import { Olheiro, type Falha } from '../treino/diagnostico';
// Começar uma corrida no meio da pista. Só para teste e treino: nada do que acontece aqui é gravado, vale recorde ou serve de prova.
// O corredor é posto de pé num chão livre antes do lugar pedido, com o que ficou para trás já resolvido
export function lugarLivre(g: Game, x: number): number {
  const O = g.level.obs, F = g.level.floors, ruim = (q: number) => O.some(o => q > o.x0 - (o.pista ?? 0) - 150 && q < o.x1 + 30) || !F.some(f => f.x0 + 20 <= q && q < f.x1 - 60 && !f.desce && !f.papel); let q = Math.max(0, Math.min(x, g.level.end - 200)); for (let n = 0; n < 400 && q > 0 && ruim(q); n++) q -= 30; return Math.max(0, q);
}
export function larga(g: Game, x: number, estagio = -1) {
  const p = g.p, F = g.level.floors, q = lugarLivre(g, x); for (const o of g.level.obs) if (o.x1 <= q) o.done = true; let i = 0; F.forEach((f, k) => { if (f.x0 <= q) i = k; }); p.x = q; p.fi = i; p.y = F[i].y; p.st = 'run'; if (estagio >= 0) travar(g, estagio); g.assenta(); return q;
}
// Treino de um trecho: repete do mesmo ponto até acertar três vezes seguidas. O mesmo jeito do treino das fases (treino/treino.ts), sem precisar de uma corrida gravada
const META = 3;
export class Trecho {
  tentativa = 0; seguidos = 0; estado: 'corre' | 'errou' | 'passou' = 'corre'; ultima: Falha | null = null; private olheiro!: Olheiro; private t = 0; private e0 = 0;
  readonly falha: Falha; constructor(private monta: () => Pista, private de: number, private ate: number, private estagio: number, nome: string) { this.falha = { passo: 0, x: de, tipo: null, veredito: 'outro', ms: null, titulo: nome, dica: '' }; }
  prepara(): Game { const g = new Game(false, false, { ...this.monta(), borracha: false }); larga(g, this.de, this.estagio); this.olheiro = new Olheiro(g); g.aoGesto = d => { this.olheiro.gesto(d); }; g.aoPasso = () => { this.olheiro.passo(); }; this.tentativa++; this.estado = 'corre'; this.t = 0; this.e0 = g.errors; return g; }
  olha(g: Game, dt: number): '' | 'errou' | 'passou' | 'outra' | 'dominou' {
    if (this.estado === 'corre') { if (g.errors > this.e0 || g.over && g.over !== 'win') { this.estado = 'errou'; this.seguidos = 0; return 'errou'; } if (g.p.x > this.ate && g.p.st === 'run' || g.over === 'win') { this.estado = 'passou'; this.seguidos++; return 'passou'; } return ''; }
    this.t += dt; this.ultima = this.olheiro.falhas[this.olheiro.falhas.length - 1] ?? this.ultima; if (this.t < (this.estado === 'errou' ? 1.25 : .9)) return ''; return this.estado === 'passou' && this.seguidos >= META ? 'dominou' : 'outra';
  }
}
