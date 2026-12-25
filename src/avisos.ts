import { maisRaras } from './premia';
import { calmo } from './save';
import { sfx } from './audio';
import type { Item } from './cosmeticos/tipos';
import type { Raridade } from './conquistas/tipos';
import type { Saldo } from './desafios/motor';
// Aviso de figurinha nova: um papelzinho que chega depois da corrida, nunca durante. As mais raras aparecem uma a uma; o resto, num resumo.
type Arte = Pick<typeof import('./figurinhas'), 'figurinha' | 'COR' | 'RARO'>;
let arte: Arte | null = null; export const trazArte = () => import('./figurinhas').then(m => { arte = m; return m; }, () => null); // sem rede, o aviso sai só com o texto
const UMA = 2600, SOLO = 3;
interface Cartaz { id: string; nome: string; raridade: Raridade | null; sub: string; arte?: string; vai?: string } // vai: divisória dos desafios, em vez do álbum
const CARIMBO = (cor: string, s: string) => `<svg class="figura" viewBox="0 0 132 132" aria-hidden="true"><path d="M16 38Q66 30 117 37Q121 66 116 96Q66 103 17 97Q12 66 16 38z" fill="#fffdf6" stroke="${cor}" stroke-width="6"/><path d="M25 47Q66 41 108 46Q111 66 107 87Q66 93 26 88Q22 66 25 47z" fill="none" stroke="${cor}" stroke-width="2.4"/><text x="66" y="79" text-anchor="middle" font-family="Caveat Brush" font-size="${s.length > 6 ? 25 : 34}" fill="${cor}">${s}</text></svg>`;
const NIVEL = (n: number) => `<svg class="figura" viewBox="0 0 132 132" aria-hidden="true"><g fill="#1c1c22"><circle cx="20" cy="34" r="6"/><circle cx="113" cy="26" r="4"/><circle cx="118" cy="102" r="7"/><circle cx="28" cy="110" r="4"/></g><path d="M66 14Q112 16 117 64T68 118Q18 116 15 66T66 14z" fill="#fffdf6" stroke="#d6322c" stroke-width="6"/><path d="M66 25Q102 26 106 65T67 107Q28 106 26 66T66 25z" fill="none" stroke="#d6322c" stroke-width="2.4"/><text x="66" y="${n > 99 ? 82 : 86}" text-anchor="middle" font-family="Caveat Brush" font-size="${n > 99 ? 48 : 60}" fill="#d6322c">${n}</text></svg>`;
const ONDE = { diario: ['Desafio de hoje', 'hoje', '#d6322c'], semanal: ['Desafio da semana', 'semana', '#2468b0'], evento: ['Desafio do evento', 'evento', '#7a3fbf'], dia: ['Você terminou a', 'corrida', '#2f8a48'] } as const;
export class Avisos {
  private fila: Cartaz[] = []; private t = 0; private onde: string | null = null;
  constructor(private el: HTMLElement, private abre: (id: string) => void, private agenda: (aba: string) => void) { el.addEventListener('click', e => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-fig]'), id = b?.dataset.fig, vai = b?.dataset.vai; if (vai) { sfx.ui('page_turn'); this.limpa(); this.agenda(vai); return; } if (id !== undefined) { sfx.ui('page_turn'); this.limpa(); this.abre(id); } }); }
  // historicas: reconhecidas de um jogo salvo antigo. Um recado só, sem desfile
  poe(ids: readonly string[], historicas = false) {
    if (!ids.length) return; const l = maisRaras(ids); void trazArte();
    if (historicas) { this.fila = [{ id: l[0].id, nome: `${l.length} ${l.length === 1 ? 'figurinha' : 'figurinhas'}`, raridade: null, sub: 'Você já tinha feito por merecer' }]; return; }
    const cabe = this.fila.length ? SOLO - 1 : SOLO, solo = l.length <= cabe ? l : l.slice(0, cabe - 1), resto = l.length - solo.length;
    const F: Cartaz[] = solo.map(c => ({ id: c.id, nome: c.nome, raridade: c.raridade, sub: c.oculta ? 'Figurinha secreta' : 'Figurinha nova' })); if (resto) F.push({ id: '', nome: `E mais ${resto}`, raridade: null, sub: 'Coladas no álbum' }); this.fila = [...this.fila, ...F]; // depois dos desafios, se houver
  }
  // Desafios que esta corrida completou. Vêm antes das figurinhas; mais de dois viram um recado só
  missoes(s: Saldo | null) {
    if (!s?.feitos.length) return; const l = s.feitos.length > 2 && !s.completou ? [] : s.feitos.filter(q => !s.completou || q.onde !== 'diario').slice(0, 2), resto = s.feitos.length - l.length, F: Cartaz[] = l.map(q => ({ id: '', nome: q.texto, raridade: null, sub: ONDE[q.onde][0], arte: CARIMBO(ONDE[q.onde][2], 'FEITO'), vai: ONDE[q.onde][1] }));
    if (s.completou) F.unshift({ id: '', nome: 'Página de hoje completa', raridade: null, sub: 'Os três desafios do dia', arte: CARIMBO('#d6322c', 'NOTA 10'), vai: 'hoje' }); else if (resto) F.push({ id: '', nome: `${resto} desafios de uma vez`, raridade: null, sub: 'Todos feitos', arte: CARIMBO('#d6322c', 'FEITO'), vai: ONDE[s.feitos[0].onde][1] });
    this.fila = [...F, ...this.fila].slice(0, 5);
  }
  // Título novo vem antes de tudo. Subir de nível sem trocar de título não gera papelzinho: o carimbo no resultado já conta
  titulo(nivel: number, nome: string) { this.fila = [{ id: '', nome, raridade: null, sub: `Título novo, nível ${nivel}`, arte: NIVEL(nivel), vai: 'perfil' }, ...this.fila].slice(0, 5); }
  // Item ganho por nível, conquista ou evento. Comprado não avisa: a pessoa acabou de comprar
  itens(l: readonly Item[]) { const q = l.filter(i => i.forma.por !== 'grafite'); if (q.length) this.fila = [...this.fila, { id: '', nome: q.length > 1 ? `${q.length} itens novos` : q[0].nome, raridade: null, sub: q.length > 1 ? 'Na sua Coleção' : 'Novo na Coleção', arte: CARIMBO('#a56c00', 'SEU!'), vai: `item:${q.length > 1 ? '' : q[0].id}` }].slice(0, 6); }
  // Só anda nas telas de descanso. Em qualquer outra, some e espera
  tela(s: string) { const pode = s === 'end' || s === 'fimsf' || s === 'fimdia' || s === 'home'; if (!pode) { if (s === 'caderno' || s === 'acerto') this.esconde(); else this.limpa(); this.onde = null; return; } if (this.onde === s) return; this.onde = s; this.el.dataset.s = s; if (this.fila.length) { clearTimeout(this.t); this.t = window.setTimeout(() => this.proximo(true), s === 'home' ? 500 : 1000); } }
  limpa() { this.fila.length = 0; this.esconde(); }
  private esconde() { clearTimeout(this.t); this.el.hidden = true; this.el.innerHTML = ''; }
  private proximo(primeiro = false) {
    const c = this.fila.shift(); if (!c) { this.esconde(); return; }
    this.el.hidden = false; this.el.innerHTML = `<button class="papelzinho" data-fig="${c.id}" ${c.vai ? `data-vai="${c.vai}"` : ''} aria-label="${c.sub}: ${c.nome}. Abrir ${c.vai === 'perfil' ? 'Meu Caderno' : c.vai?.startsWith('item') ? 'a Coleção' : c.vai ? 'os desafios' : 'o álbum'}"><span class="cola">${c.arte ? c.arte : c.raridade && arte ? arte.figurinha(c.id, c.raridade) : PILHA}</span><span class="diz ${c.nome.length > 24 ? 'longo' : ''}"><small>${c.sub}</small><b>${c.nome}</b>${c.raridade ? `<em class="raro ${c.raridade}">${RARO[c.raridade]}</em>` : ''}</span></button>`;
    if (c.raridade || c.arte) setTimeout(() => { if (this.el.hidden) return; if (c.raridade) sfx.conquista(primeiro ? 1 : .6); else sfx.carimbo(); }, calmo() ? 0 : 170); // junto com o carimbo
    this.t = window.setTimeout(() => this.proximo(), UMA + (this.fila.length ? 0 : 900));
  }
}
const RARO: Record<Raridade, string> = { comum: 'Comum', incomum: 'Incomum', rara: 'Rara', epica: 'Épica', lendaria: 'Lendária' };
const PILHA = `<svg class="figura" viewBox="0 0 132 132" aria-hidden="true"><g fill="#fffdf6" stroke="#1c1c22" stroke-width="4" stroke-linejoin="round"><path d="M30 28L102 20L112 92L40 100z"/><path d="M22 40L96 36L100 110L26 112z"/></g><path d="M46 78L58 92L82 58" fill="none" stroke="#d6322c" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
