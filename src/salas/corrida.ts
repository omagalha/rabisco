import { seguro } from '../conta/regras';
import type { Game } from '../game';
import { boneco } from '../replay/adversario';
import { ESTADOS } from '../replay/estados';
import type { Espectro } from '../render';
import { CORES, hexOf } from '../skins';
import { veste } from '../comunidade/veste';
import { Guia } from './guia';
import type { Gente, Ligacao } from './ligacao';
// Uma corrida com gente ao vivo: o relógio (guia.ts), os outros na página e o papelzinho das posições. Tudo aqui só olha: nada muda o jogo de quem está jogando
const FORA = ['lento', 'mensagem', 'passado', 'frequencia', 'pista'];
export const COMO: Record<string, string> = { win: 'chegou', fell: 'caiu', caught: 'apagado', ficou: 'de pé', tempo: 'acabou o tempo', saiu: 'saiu', lento: 'ficou para trás', pista: 'sem a pista' };
export const como = (fim: string) => COMO[fim] ?? 'fora da corrida';
export class AoVivo {
  private guia: Guia; private cores = new Map<string, string>(); private some = new Map<string, number>(); private t = 0; private vez = 0; private ult = ''; private vista: Espectro[] = []; private n = -1;
  constructor(private g: Game, readonly l: Ligacao, private el: HTMLElement, private conta: HTMLElement, private bipe: (ultimo: boolean) => void) {
    this.guia = new Guia(g, l); const usadas = new Set<string>(), L = l.gente.filter(p => p.corre).sort((a, b) => +b.eu - +a.eu); // cada um com uma cor só dele: a do personagem, ou outra se já estiver em uso
    for (const p of L) { let c = '#1c1c22'; try { c = hexOf(veste(JSON.parse(p.aparencia))); } catch { /* fica no grafite */ } if (usadas.has(c)) c = CORES.map(q => q.hex).find(q => !usadas.has(q)) ?? c; usadas.add(c); this.cores.set(p.id, c); } el.hidden = false; el.innerHTML = '';
  }
  // Antes da largada o jogo espera parado, com a pista à vista
  anda(dt: number): number {
    this.t += dt; const p = this.l.passo; if (p < 0) { const n = Math.ceil(-p / 120); if (n !== this.n) { this.n = n; this.conta.innerHTML = n <= 3 ? `<span class="larga">${n}</span>` : ''; if (n <= 3) this.bipe(false); } } else if (this.n) { this.n = 0; this.conta.innerHTML = '<span class="larga">Já!</span>'; this.bipe(true); setTimeout(() => { if (!this.n) this.conta.innerHTML = ''; }, 700); }
    const d = this.guia.anda(dt); if ((this.vez -= dt) <= 0) { this.vez = .2; this.papel(); } return d;
  }
  // Os outros, um instante atrás. Quem está à minha frente fica mais claro: é onde o olho procura o próximo obstáculo
  rivais(dt: number): Espectro[] {
    const l = this.l, passo = Math.max(0, l.passo), x = this.g.percorrido, V = this.vista; V.length = 0;
    for (const p of l.gente) {
      if (p.eu || !p.corre || FORA.includes(p.fim)) continue; const v = l.ve(p.id, passo); if (!v) continue; let s = this.some.get(p.id) ?? 1; const u = l.ultimo(p.id); if (p.fim && u && v.n >= u[0]) this.some.set(p.id, s = Math.max(0, s - dt / .6)); if (s <= 0) continue;
      const d = v.x - x, perto = Math.min(1, Math.abs(d) / 70); V.push({ rig: boneco(v.x, v.y, ESTADOS[v.st] ?? 'run', passo / 120), dx: -this.g.base, alfa: s * (d > 0 ? .62 : .8) * (.7 + .3 * perto) * (p.ligado ? 1 : .55), cor: this.cores.get(p.id)!, ...(passo < 420 ? { nome: p.apelido } : {}) });
    } return V;
  }
  // Quem está na frente de quem, comparado no mesmo instante da corrida
  private lista(): { p: Gente; d: number }[] {
    const x = this.g.percorrido, L = this.l.gente.filter(p => p.corre).map(p => ({ p, d: p.eu ? 0 : p.fim === 'win' ? 1e9 : FORA.includes(p.fim) ? -1e9 : p.fim ? (this.l.ultimo(p.id)?.[1] ?? 0) - x : -(this.guia.frente(p.id) ?? 0) })); return L.sort((a, b) => b.d - a.d);
  }
  private papel() {
    const L = this.lista(), eu = L.findIndex(q => q.p.eu) + 1, m = (d: number) => { const k = Math.round(Math.abs(d) / 60); return k ? `${d > 0 ? '+' : '−'}${k} m` : 'lado a lado'; };
    const s = `<b>${eu}º<small> de ${L.length}</small></b>${L.map(({ p, d }) => `<span class="${p.eu ? 'eu' : ''}"><i style="background:${this.cores.get(p.id)}"></i>${p.eu ? 'você' : seguro(p.apelido)}<em>${p.eu ? '' : p.fim ? como(p.fim) : !p.ligado ? 'sem sinal' : m(d)}</em></span>`).join('')}${this.l.ligado ? '' : '<u>reconectando…</u>'}`; if (s === this.ult) return; this.ult = s; this.el.innerHTML = s;
  }
  fecha() { this.g.aoGesto = this.g.aoPasso = null; this.el.hidden = true; this.el.innerHTML = ''; this.conta.innerHTML = ''; }
}
