import type { Fonte } from '../level';
import { FISICA, REGRA_PAPEL } from '../regras';
import { Gerador, temasDa } from './gerador';
import { EDICAO_2, Gerador2, papeisDe2 } from './gerador2';
// Edição = que gerador escreve a pista. Uma corrida gravada, um link e um recorde pertencem sempre a uma edição, e só se comparam dentro dela.
// Para criar a edição 4: um gerador novo ao lado destes, ou uma regra nova, uma linha aqui e ATUAL = 4. Os antigos não mudam nunca: são eles que refazem as corridas de antes.
// Edição 3 (v0.28.3): as mesmas pistas da 2, semente por semente, com a regra nova do papel rasgado (errar em cima dele é cair). Recordes e gravações das outras duas ficam como estão.
export type Edicao = 1 | 2 | 3;
export const ATUAL: Edicao = 3;
export const regraDaEdicao = (e: Edicao) => e === 3 ? REGRA_PAPEL : FISICA;
export const pistaSemFim = (e: Edicao, semente: string) => `s${e}:${semente}`;                  // a impressão digital que vai no replay e no link
export const edicaoDe = (pista: string): Edicao | null => { const n = +(/^s(\d+):/.exec(pista)?.[1] ?? 0); return n === 1 || n === 2 || n === 3 ? n : null; }; // null: de uma versão mais nova do jogo
export const cria = (e: Edicao, semente: string, o: { recorde?: number; inicio?: number; faixa?: number; so?: readonly string[]; novos?: boolean } = {}): Fonte & { temas: readonly number[]; guarda: boolean } => e === 1 ? new Gerador(semente, o) : new Gerador2(semente, e === 3 ? { ...o, dicas: { 'estreia-rasgo': 'errou aqui, ela rasga' } } : o);
export const papeisDe = (e: Edicao, semente: string) => e === 1 ? temasDa(semente) : papeisDe2(semente); // o que precisa estar desenhado antes de largar
