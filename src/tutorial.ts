import type { Game } from './game';
// Tutorial: a própria fase ensina. O gesto aparece na hora do obstáculo; aqui ficam só os bilhetes curtos, um por vez, no rodapé.
interface Bilhete { id: string; txt: string; quando(g: Game): boolean }
const BILHETES: Bilhete[] = [
  { id: 'corre', txt: 'Ele corre sozinho. Você só desliza o dedo.', quando: g => g.tempo > .5 },
  { id: 'parede', txt: 'Bateu na parede? Deslize ↑ para escalar.', quando: g => g.p.st === 'slam' || g.p.st === 'wall' },
  { id: 'erro', txt: 'Errou, a borracha chega. Acerte para ela recuar.', quando: g => g.errors > 0 },
  { id: 'nota', txt: 'Bem em cima da hora vale mais: BOM, ÓTIMO, PERFEITO.', quando: g => g.notas[1] + g.notas[2] + g.notas[3] > 0 },
  { id: 'flow', txt: 'Acertos seguidos enchem o Flow: mais rápido, mais pontos.', quando: g => g.flow.best >= 3 },
  { id: 'beira', txt: 'Escorregou? Deslize ↑ na hora e segure a beirada.', quando: g => g.p.st === 'hang' || (g.p.st === 'fall' && g.p.chance) },
  { id: 'rolar', txt: 'Queda alta? Deslize ↓ no ar para rolar.', quando: g => g.p.nextObs()?.kind === 'd' && g.p.timeTo(g.p.nextObs()!) < 1.6 },
  { id: 'fim', txt: 'É isso. Não deixe a borracha te alcançar!', quando: g => g.tutDone },
];
// O prólogo ensina só o começo; o resto fica para a fase 1
export const DO_PROLOGO: readonly Bilhete[] = [
  { id: 'corre', txt: 'Corra. Ela vem logo atrás.', quando: g => g.tempo > .4 },
  { id: 'cima', txt: 'Deslize ↑ para saltar.', quando: g => g.espera === 'up' },
  { id: 'baixo', txt: 'Deslize ↓ para passar por baixo.', quando: g => g.espera === 'down' },
  { id: 'erro', txt: 'Errou, ela chega perto. Acerte o próximo e ela recua.', quando: g => g.errors > 0 },
  { id: 'nota', txt: 'Quanto mais em cima da hora, melhor o salto.', quando: g => g.notas[1] + g.notas[2] + g.notas[3] > 2 },
  { id: 'segue', txt: 'Cada erro deixa a borracha mais perto.', quando: g => g.notas[1] + g.notas[2] + g.notas[3] > 6 },
];
export class Tutorial {
  private vistos = new Set<string>(); private t = 0; private atual = ''; ativo = false; private setas = '';
  constructor(private el: HTMLElement, private seta: HTMLElement) {}
  private lista: readonly Bilhete[] = BILHETES;
  comeca(sim: boolean, lista: readonly Bilhete[] = BILHETES) { this.lista = lista; this.ativo = sim; this.vistos.clear(); this.t = 0; this.some(); this.aponta(''); }
  private some() { this.atual = ''; this.el.classList.remove('on'); }
  private aponta(d: string) { if (d !== this.setas) { this.setas = d; this.seta.className = d; } }
  // Devolve true quando o último bilhete já foi lido
  update(g: Game, dt: number) {
    if (!this.ativo) return false; if (g.over) { this.some(); this.aponta(''); return false; } this.aponta(g.espera); this.t -= dt;
    if (this.atual && this.t <= 0) { const fim = this.atual === 'fim'; this.some(); this.t = .35; if (fim) { this.ativo = false; return true; } }
    if (!this.atual && this.t <= 0) { const b = this.lista.find(q => !this.vistos.has(q.id) && q.quando(g)); if (b) { this.vistos.add(b.id); if (b.id === 'erro' || b.id === 'parede') this.vistos.add(b.id); this.atual = b.id; this.t = 2.7; this.el.firstElementChild!.textContent = b.txt; this.el.classList.add('on'); } }
    return false;
  }
}
