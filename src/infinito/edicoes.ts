import type { Fonte } from '../level';
import { Gerador, temasDa } from './gerador';
import { EDICAO_2, Gerador2, papeisDe2 } from './gerador2';
// Edição = que gerador escreve a pista. Uma corrida gravada, um link e um recorde pertencem sempre a uma edição, e só se comparam dentro dela.
// Para criar a edição 3: um gerador novo ao lado destes, uma linha aqui e ATUAL = 3. Os antigos não mudam nunca: são eles que refazem as corridas de antes.
export type Edicao = 1 | 2;
export const ATUAL: Edicao = EDICAO_2;
export const pistaSemFim = (e: Edicao, semente: string) => `s${e}:${semente}`;                  // a impressão digital que vai no replay e no link
export const edicaoDe = (pista: string): Edicao | null => { const n = +(/^s(\d+):/.exec(pista)?.[1] ?? 0); return n === 1 || n === 2 ? n : null; }; // null: de uma versão mais nova do jogo
export const cria = (e: Edicao, semente: string, o: { recorde?: number; inicio?: number; faixa?: number; so?: readonly string[]; novos?: boolean } = {}): Fonte & { temas: readonly number[]; guarda: boolean } => e === 1 ? new Gerador(semente, o) : new Gerador2(semente, o);
export const papeisDe = (e: Edicao, semente: string) => e === 1 ? temasDa(semente) : papeisDe2(semente); // o que precisa estar desenhado antes de largar
