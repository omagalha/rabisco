import { Gerador, VERSAO } from '../infinito/gerador';
import { Sorteio } from '../infinito/sorteio';
import { Montador, type Level, type Pista } from '../level';
import { METRO } from '../medidas';
import type { Dia } from './datas';
// Corrida do Dia: o gerador do modo sem fim escreve uma pista com começo, meio e chegada. A mesma data dá a mesma pista em qualquer aparelho.
// EDICAO sobe se a receita abaixo mudar; VERSAO, se o gerador mudar. As duas juntas identificam o percurso: um ranking futuro só pode comparar marcas da mesma edição.
export const EDICAO = 1, edicaoDaPista = `${VERSAO}.${EDICAO}`;
export interface Receita { semente: string; metros: number; ritmo: number; dificuldade: 1 | 2 | 3 }
// Três jeitos de dia. O ritmo diz quantas vezes mais rápido a dificuldade sobe em relação ao modo sem fim
const JEITOS: readonly (readonly [1 | 2 | 3, number, number, number, number])[] = [[1, 1, 560, 660, 3], [2, 1.7, 620, 740, 4], [3, 2.6, 680, 820, 2]]; // dificuldade, ritmo, metros de, até, peso no sorteio
export function receita(dia: Dia, extra = ''): Receita {
  const semente = `dia-${dia}${extra && `-${extra}`}`, c = new Sorteio(semente, `corrida${EDICAO}`), [dificuldade, ritmo, a, b] = c.peso(JEITOS.map(j => [j, j[4]] as const)); return { semente, metros: c.entre(a, b), ritmo, dificuldade };
}
// Monta tudo de uma vez. Só fecha depois de um trecho de fôlego: a chegada nunca vem colada num obstáculo
function monta(r: Receita): { lv: Level; temas: readonly number[] } {
  const g = new Gerador(r.semente, { ritmo: r.ritmo }), m = new Montador(), lv = m.lv; g.guarda = true; let n = 0;
  while (n++ < 400 && (m.x < r.metros * METRO || g.feitos[g.feitos.length - 1].momento !== 'respiro')) g.alimenta(m, 0);
  m.poe('420'); lv.end = m.x; while (lv.pages.length > 1 && lv.end - lv.pages[lv.pages.length - 1] < 100 * METRO) { lv.pages.pop(); lv.temas.pop(); lv.estilos?.pop(); } // página que mal começaria: a anterior vai até a chegada
  lv.floors[lv.floors.length - 1].x1 = m.x + 3000; return { lv, temas: g.temas };
}
export function pistaDoDia(r: Receita): Pista & { temas: readonly number[] } {
  let pronta: ReturnType<typeof monta> | null = monta(r); const temas = [...new Set(pronta.lv.temas)]; // cada corrida gasta a pista: a próxima tentativa monta outra igual
  return { percurso: '', temas, borracha: { erro: [92, 104, 116][r.dificuldade - 1] }, pronta: () => { const l = (pronta ?? monta(r)).lv; pronta = null; return l; } };
}
