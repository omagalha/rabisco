import { maisRaras } from './premia';
import { calmo } from './save';
import { sfx } from './audio';
import type { Raridade } from './conquistas/tipos';
// Aviso de figurinha nova: um papelzinho que chega depois da corrida, nunca durante. As mais raras aparecem uma a uma; o resto, num resumo.
type Arte = Pick<typeof import('./figurinhas'), 'figurinha' | 'COR' | 'RARO'>;
let arte: Arte | null = null; export const trazArte = () => import('./figurinhas').then(m => { arte = m; return m; }, () => null); // sem rede, o aviso sai só com o texto
const UMA = 2600, SOLO = 3;
interface Cartaz { id: string; nome: string; raridade: Raridade | null; sub: string }
export class Avisos {
  private fila: Cartaz[] = []; private t = 0; private onde: string | null = null;
  constructor(private el: HTMLElement, private abre: (id: string) => void) { el.addEventListener('click', e => { const id = (e.target as HTMLElement).closest<HTMLElement>('[data-fig]')?.dataset.fig; if (id !== undefined) { sfx.ui('page_turn'); this.limpa(); this.abre(id); } }); }
  // historicas: reconhecidas de um jogo salvo antigo. Um recado só, sem desfile
  poe(ids: readonly string[], historicas = false) {
    if (!ids.length) return; const l = maisRaras(ids); void trazArte();
    if (historicas) { this.fila = [{ id: l[0].id, nome: `${l.length} ${l.length === 1 ? 'figurinha' : 'figurinhas'}`, raridade: null, sub: 'Você já tinha feito por merecer' }]; return; }
    const solo = l.length <= SOLO ? l : l.slice(0, SOLO - 1), resto = l.length - solo.length;
    this.fila = solo.map(c => ({ id: c.id, nome: c.nome, raridade: c.raridade, sub: c.oculta ? 'Figurinha secreta' : 'Figurinha nova' })); if (resto) this.fila.push({ id: '', nome: `E mais ${resto}`, raridade: null, sub: 'Coladas no álbum' });
  }
  // Só anda nas telas de descanso. Em qualquer outra, some e espera
  tela(s: string) { const pode = s === 'end' || s === 'fimsf' || s === 'home'; if (!pode) { if (s === 'caderno') this.esconde(); else this.limpa(); this.onde = null; return; } if (this.onde === s) return; this.onde = s; this.el.dataset.s = s; if (this.fila.length) { clearTimeout(this.t); this.t = window.setTimeout(() => this.proximo(true), s === 'home' ? 500 : 1000); } }
  limpa() { this.fila.length = 0; this.esconde(); }
  private esconde() { clearTimeout(this.t); this.el.hidden = true; this.el.innerHTML = ''; }
  private proximo(primeiro = false) {
    const c = this.fila.shift(); if (!c) { this.esconde(); return; }
    this.el.hidden = false; this.el.innerHTML = `<button class="papelzinho" data-fig="${c.id}" aria-label="${c.sub}: ${c.nome}. Abrir o álbum"><span class="cola">${c.raridade && arte ? arte.figurinha(c.id, c.raridade) : PILHA}</span><span class="diz"><small>${c.sub}</small><b>${c.nome}</b>${c.raridade ? `<em class="raro ${c.raridade}">${RARO[c.raridade]}</em>` : ''}</span></button>`;
    if (c.raridade) setTimeout(() => { if (!this.el.hidden) sfx.conquista(primeiro ? 1 : .6); }, calmo() ? 0 : 170); // junto com o carimbo
    this.t = window.setTimeout(() => this.proximo(), UMA + (this.fila.length ? 0 : 900));
  }
}
const RARO: Record<Raridade, string> = { comum: 'Comum', incomum: 'Incomum', rara: 'Rara', epica: 'Épica', lendaria: 'Lendária' };
const PILHA = `<svg class="figura" viewBox="0 0 132 132" aria-hidden="true"><g fill="#fffdf6" stroke="#1c1c22" stroke-width="4" stroke-linejoin="round"><path d="M30 28L102 20L112 92L40 100z"/><path d="M22 40L96 36L100 110L26 112z"/></g><path d="M46 78L58 92L82 58" fill="none" stroke="#d6322c" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
