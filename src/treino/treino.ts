import type { Game } from '../game';
import type { Pista } from '../level';
import type { Corrida } from '../replay/formato';
import { Reprodutor } from '../replay/reproducao';
import { Olheiro, recuo, type Falha, type Laudo } from './diagnostico';
// Treino de um trecho: a corrida gravada é refeita até pouco antes do erro e devolvida ao jogador. Mesmo lugar, mesma velocidade, mesmo Flow. Nada daqui conta
export const META = 3; // acertos seguidos para dominar o trecho
export class Treino {
  tentativa = 0; seguidos = 0; private olheiro!: Olheiro; private t = 0; private e0 = 0; private fim = 0; estado: 'corre' | 'errou' | 'passou' = 'corre'; ultima: Falha | null = null; private passo: number; private ritmoGap = 0;
  constructor(private c: Corrida, private monta: () => Pista, laudo: Laudo, readonly falha: Falha) { this.passo = recuo(laudo, falha); }
  // Uma tentativa nova. Devolve o jogo já no ponto, ainda parado
  prepara(): Game {
    const r = new Reprodutor(this.c, this.monta); r.vai(this.passo); const g = r.game; g.antes = null; g.hints = false; g.over = ''; const e = g.era; e.doomed = false; e.gap = e.dist = Math.max(e.gap, 300); void this.ritmoGap; // a borracha dá um respiro: aqui o assunto é o gesto
    this.olheiro = new Olheiro(g); g.aoGesto = d => { this.olheiro.gesto(d); }; g.aoPasso = () => { this.olheiro.passo(); }; this.tentativa++; this.estado = 'corre'; this.t = 0; this.e0 = g.errors; const o = g.level.obs.find(q => q.tipo === this.falha.tipo && Math.abs(q.x0 + g.base - this.falha.x) < 2); this.fim = (o ? o.x1 : this.falha.x) + 200; return g;
  }
  // Chamado a cada quadro. Diz quando é hora de recomeçar
  olha(g: Game, dt: number): '' | 'errou' | 'passou' | 'outra' | 'dominou' {
    if (this.estado === 'corre') {
      if (g.errors > this.e0 || g.over && g.over !== 'win') { this.estado = 'errou'; this.seguidos = 0; this.t = 0; return 'errou'; }
      if (g.p.x > this.fim && g.p.st === 'run' || g.over === 'win') { this.estado = 'passou'; this.seguidos++; this.t = 0; return 'passou'; } return '';
    }
    this.t += dt; this.ultima = this.olheiro.falhas[this.olheiro.falhas.length - 1] ?? this.ultima; if (this.t < (this.estado === 'errou' ? 1.25 : .9)) return ''; return this.estado === 'passou' && this.seguidos >= META ? 'dominou' : 'outra';
  }
}
