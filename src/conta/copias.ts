import type { Save } from '../save';
import { embrulha, marcaDe, type Versoes, type Vinculo } from './jogo';
// Cópias de segurança neste aparelho: antes de qualquer troca, o jogo que vai sair fica aqui. Sem cópia gravada, a troca não acontece.
const ONDE = 'rabisco.nuvem.copias', QUANTAS = 6, LEVES = 2, TETO = 1.5e6; // TETO: letras, somando tudo
export interface Copia { id: string; quando: number; vinculo: Vinculo; texto: string; marca?: string; leve?: true } // marca: confere se o texto chegou inteiro. leve: feita sozinha, quando só a nuvem tinha mudado; sai antes das outras. dono vazio = jogo de visitante
export const inteira = (c: Copia) => !c.marca || marcaDe(c.texto) === c.marca;
export function copias(dono: string): Copia[] { return todas().filter(c => c.vinculo.dono === dono).reverse(); }
function todas(): Copia[] { try { const l = JSON.parse(localStorage.getItem(ONDE) ?? '[]') as Copia[]; return Array.isArray(l) ? l.filter(c => c && typeof c.texto === 'string' && c.vinculo && typeof c.vinculo.dono === 'string') : []; } catch { return []; } }
export function copia(s: Save, q: Versoes, agora: number, leve = false): boolean {
  const v: Vinculo = s.nuvem ?? { dono: '', jogo: '', rev: 0, marca: '', quando: 0 }, meu = (c: Copia) => c.vinculo.dono === v.dono, texto = embrulha(s, q), m = marcaDe(texto), l = todas().filter(c => !(meu(c) && c.vinculo.jogo === v.jogo && marcaDe(c.texto) === m));
  l.push({ id: agora.toString(36) + m.slice(0, 6), quando: agora, vinculo: { ...v }, texto, marca: m, ...(leve ? { leve: true as const } : {}) }); const nova = l[l.length - 1];
  const larga = (so = false) => { let i = l.findIndex(c => meu(c) && c.leve && c !== nova); if (i < 0 && !so) i = l.findIndex(c => meu(c) && c !== nova); if (i < 0) return false; l.splice(i, 1); return true; }; // só as desta conta: as de outra pessoa ninguém toca
  while (l.filter(c => meu(c) && c.leve).length > LEVES && larga(true)); while ((l.filter(meu).length > QUANTAS || l.reduce((n, c) => n + c.texto.length, 0) > TETO) && larga());
  for (;;) { try { const t = JSON.stringify(l); localStorage.setItem(ONDE, t); return localStorage.getItem(ONDE) === t; } catch { if (!larga()) return false; } } // sem espaço: larga a mais velha, nunca a de agora
}
export function esqueceCopias(dono: string) { try { const l = todas().filter(c => c.vinculo.dono !== dono); if (l.length) localStorage.setItem(ONDE, JSON.stringify(l)); else localStorage.removeItem(ONDE); } catch { /* sem armazenamento */ } }
