import type { Disputa, Placar } from './comparacao';
// O papelzinho da disputa, no canto do painel: tempo e pontos, cada um na sua linha. Escreve poucas vezes por segundo, para dar tempo de ler
const seg = (t: number) => Math.abs(t).toFixed(1).replace('.', ','), mil = (n: number) => Math.abs(Math.round(n)).toLocaleString('pt-BR');
export class Rival {
  private alem = false; private t = 0; private flash = 0; private ult = ''; constructor(private el: HTMLElement) {}
  abre(d: Disputa | null) { this.t = this.flash = 0; this.ult = ''; this.alem = false; this.el.hidden = !d; this.el.className = d?.tipo ?? ''; this.el.innerHTML = '<b class="rt"></b><b class="rp"></b><i></i>'; }
  private diz(s: string, dura = 1.6) { this.el.lastElementChild!.textContent = s; this.el.classList.add('fala'); this.flash = dura; }
  // recorde: a pontuação guardada no jogo salvo. Só chama de recorde o que for mesmo
  mostra(p: Placar, dt: number, recorde: number, score: number) {
    if (p.passouPontos) this.diz(score > recorde ? 'Novo recorde de pontos!' : 'Passou os pontos dele!', 2); else if (p.tempo === null && !this.alem) { this.alem = true; this.diz('Foi mais longe que ele!', 2); } else if (p.trecho && p.trecho.tempo < -.05 && this.flash <= 0) this.diz(`Trecho ${p.trecho.n}: ${seg(p.trecho.tempo)} s melhor`);
    if (this.flash > 0 && (this.flash -= dt) <= 0) this.el.classList.remove('fala'); if ((this.t -= dt) > 0) return; this.t = .2;
    const [a, b] = this.el.children as unknown as HTMLElement[], frente = p.tempo !== null && p.tempo < 0, m = Math.abs(Math.round(p.metros)), t = p.tempo === null ? 'ele não chegou aqui' : Math.abs(p.tempo) < .05 ? 'lado a lado' : `${seg(p.tempo)} s ${frente ? 'à frente' : 'atrás'}${m ? ` · ${m} m` : ''}`, q = p.pontos ? `${p.pontos > 0 ? '+' : '−'}${mil(p.pontos)} pontos` : 'mesmos pontos', k = t + q; if (k === this.ult) return; this.ult = k; a.textContent = t; b.textContent = q; a.dataset.q = p.tempo === null || p.tempo <= -.05 ? 'bom' : p.tempo < .05 ? '' : 'ruim'; b.dataset.q = p.pontos > 0 ? 'bom' : p.pontos < 0 ? 'ruim' : '';
  }
}
