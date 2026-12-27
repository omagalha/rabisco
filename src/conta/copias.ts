import type { Save } from '../save';
import { embrulha, marcaDe, type Versoes, type Vinculo } from './jogo';
// Cópias de segurança neste aparelho: antes de qualquer troca, o jogo que vai sair fica aqui. Sem cópia gravada, a troca não acontece.
const ONDE = 'rabisco.nuvem.copias', QUANTAS = 6;
export interface Copia { id: string; quando: number; vinculo: Vinculo; texto: string }
export function copias(dono: string): Copia[] { return todas().filter(c => c.vinculo.dono === dono).reverse(); }
function todas(): Copia[] { try { const l = JSON.parse(localStorage.getItem(ONDE) ?? '[]') as Copia[]; return Array.isArray(l) ? l.filter(c => c && typeof c.texto === 'string' && c.vinculo && typeof c.vinculo.dono === 'string') : []; } catch { return []; } }
export function copia(s: Save, q: Versoes, agora: number): boolean {
  if (!s.nuvem) return false; const texto = embrulha(s, q), m = marcaDe(texto), l = todas().filter(c => !(c.vinculo.jogo === s.nuvem!.jogo && marcaDe(c.texto) === m)); l.push({ id: agora.toString(36) + m.slice(0, 6), quando: agora, vinculo: { ...s.nuvem }, texto });
  const larga = () => { const i = l.findIndex(c => c.vinculo.dono === s.nuvem!.dono); if (l.filter(c => c.vinculo.dono === s.nuvem!.dono).length < 2) return false; l.splice(i, 1); return true; }; // só as desta conta: as de outra pessoa ninguém toca
  while (l.filter(c => c.vinculo.dono === s.nuvem!.dono).length > QUANTAS) larga();
  for (;;) { try { const t = JSON.stringify(l); localStorage.setItem(ONDE, t); return localStorage.getItem(ONDE) === t; } catch { if (!larga()) return false; } } // sem espaço: larga a mais velha, nunca a de agora
}
export function esqueceCopias(dono: string) { try { const l = todas().filter(c => c.vinculo.dono !== dono); if (l.length) localStorage.setItem(ONDE, JSON.stringify(l)); else localStorage.removeItem(ONDE); } catch { /* sem armazenamento */ } }
