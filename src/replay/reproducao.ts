import { Game, STEP } from '../game';
import type { Pista } from '../level';
import { AMOSTRA, type Corrida } from './formato';
// Refaz uma corrida: o mesmo motor, a mesma pista e os mesmos gestos, cada um no mesmo passo. Por isso sai igual, em qualquer taxa de quadros.
// Não conhece saves, telas nem recompensas. mudo: sem som e sem partículas, para o fantasma
export class Reprodutor {
  game!: Game; fiel = true; private i = 0;
  constructor(readonly corrida: Corrida, private nova: () => Pista, private mudo = false) { this.recomeca(); }
  recomeca() {
    const { gestos, trilha, meta } = this.corrida, g = this.game = new Game(false, meta.aula, this.nova()); this.i = 0; if (this.mudo) g.cala();
    g.antes = () => { while (this.i < gestos.length && gestos[this.i][0] <= g.passos) { const d = gestos[this.i++][1]; if (d === 'retoma') g.retoma(); else if (d === 'sem-aula') g.semAula(); else g.swipe(d); } };
    g.aoPasso = () => { if (g.passos % AMOSTRA || g.passos > meta.passos) return; const k = g.passos / AMOSTRA; if (Math.abs(g.percorrido - trilha.x[k]) > 3 || Math.abs(g.p.y - trilha.y[k]) > 3) this.fiel = false; }; // a trilha gravada é a prova de que está saindo igual
  }
  get passo() { return Math.min(this.game.passos, this.corrida.meta.passos); }
  get terminou() { return this.game.passos >= this.corrida.meta.passos; }
  get rotaCerta() { const q = this.corrida.meta.rota; return q === undefined || !this.terminou || q === this.game.rota; } // refeita, passou pelos mesmos caminhos?
  get parada() { return this.terminou && !this.game.over; } // sem fim encerrado pelo jogador: congela ali
  avanca(dt: number) { if (!this.parada) this.game.advance(dt); }
  // Vai até um passo. Para trás, recomeça e corre em silêncio. ms = quanto pode gastar agora; devolve se chegou
  vai(passo: number, ms = Infinity): boolean {
    const alvo = Math.max(0, Math.min(passo, this.corrida.meta.passos)); if (alvo < this.game.passos) this.recomeca(); const g = this.game, t = performance.now(), som = this.mudo ? null : g.cala();
    for (let n = 0; g.passos < alvo && (n % 240 || performance.now() - t < ms); n++) { g.antes!(); g.update(STEP); } g.assenta(); g.limpa(); som?.(); return g.passos >= alvo;
  }
  // Refaz tudo de uma vez e diz se saiu igual ao gravado
  confere(ms = Infinity): boolean | null { return this.vai(this.corrida.meta.passos, ms) || !this.fiel ? this.fiel && this.rotaCerta : null; }
}
