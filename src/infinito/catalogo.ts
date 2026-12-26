import { le, pecas } from '../level';
import type { TipoId } from '../obstaculos';
import type { CategoriaNova } from './expansao';
// Catálogo de trechos do modo sem fim. Cada linha é um desenho de obstáculos, na mesma escrita das fases:
//   420~520 = corrida livre sorteada entre 420 e 520, que a faixa de dificuldade ainda aperta ou afrouxa
//   =200~220 = distância fixa, que nunca é apertada (o chão entre dois saltos de precisão, por exemplo)
//   g150~180 = medida sorteada
// O trecho começa e termina em obstáculo: a corrida até ele é calculada pelo gerador, que conhece os dois lados.
export type Categoria = 'corrida' | 'caixas' | 'plataformas' | 'escalada' | 'quedas' | 'moveis' | 'molas' | 'misto' | CategoriaNova;
export interface Trecho { id: string; cat: Categoria; dif: number; percurso: string }
const T = (cat: Categoria, l: readonly (readonly [string, number, string])[]): Trecho[] => l.map(([id, dif, percurso]) => ({ id, cat, dif, percurso }));
export const CATALOGO: readonly Trecho[] = [
  ...T('caixas', [
    ['caixa', 1, 'h'], ['caixa-larga', 1.2, 'k'], ['regua', 1.4, 'b'], ['caixa-alta', 2, 't'], ['duas-caixas', 2, 'h 480~560 h'], ['caixa-e-larga', 2.4, 'h 480~560 k'], ['por-cima-por-baixo', 3, 'h 460~540 b'], ['por-baixo-por-cima', 3, 'b 440~520 k'],
    ['tres-vaults', 3.6, 'h 430~500 k 430~500 t'], ['tres-reguas', 3.8, 'b 400~460 b 400~460 b'], ['vai-e-vem', 4.6, 'h 420~480 b 420~480 k 420~480 b'], ['escada-rolante', 5, 'k 400~440 k 400~440 h 400~440 t'], ['sanduiche', 5.4, 'b 400~440 h 400~440 b 400~440 h'],
    ['corredor', 6.4, 'k 390~430 b 390~430 t 390~430 b 390~430 h'], ['prateleira', 7, 'h 370~400 h 370~400 b 370~400 t 370~400 b 370~400 k'], ['tempestade', 8.2, 'h 360~390 k 360~390 b 360~390 t 360~390 h 360~390 b 360~390 k'],
  ]),
  ...T('plataformas', [
    ['buraco', 1.8, 'g140~170'], ['buraco-largo', 3, 'g190~210'], ['dois-buracos', 3.2, 'g150~170 480~560 g150~180'], ['pedras', 4.2, 'g150~160 =200~220 g150~160'], ['salto-e-regua', 4.4, 'g160~180 430~490 b'], ['regua-e-salto', 4.4, 'b 430~490 g160~180'], ['tres-buracos', 4.8, 'g160~180 420~470 g170~190 420~470 g150~170'],
    ['tres-pedras', 5.6, 'g150~160 =200~220 g150~160 =200~220 g150~160'], ['pedras-e-caixa', 6, 'g160 =200~220 g150~160 440~480 h 400~440 g170~190'], ['ponte-quebrada', 6.6, 'g180~200 400~430 b 400~430 g180~200 400~430 h'], ['ilhas', 7.4, 'g160~170 =210~220 g160 420~450 g180~190 400~420 b'], ['arquipelago', 8.4, 'g160~170 =210~220 g160 410~440 k 390~410 g160~170 =210~220 g160 420~440 b'],
  ]),
  ...T('escalada', [
    ['degrau', 2, 'w90~120'], ['muro', 2.8, 'w140~170'], ['sobe-e-desce', 3.4, 'w120~150 460~540 d160~200'], ['dois-andares', 3.8, 'w100~130 440~500 w120~150'], ['muro-alto', 4.2, 'w180~210 460~520 d180~230'], ['laje', 4.8, 'w120~150 430~480 b 430~480 d160~200'], ['andaime', 5.4, 'w110~130 410~450 w130~150 410~450 w140~160'], ['telhados', 6.2, 'w140~160 420~450 g160~180 420~450 d180~220'],
    ['cobertura', 6.8, 'w150~180 400~430 b 400~430 g170~180 430~460 d200~260'], ['torre', 7.6, 'w120~140 390~410 w140~160 390~410 b 390~410 w150~180 420~450 d320~400'], ['fuga-pelo-telhado', 8.4, 'w160~190 380~400 h 380~400 g180~190 420~440 w130~150 400~420 b 400~420 d280~340'],
  ]),
  ...T('quedas', [
    ['queda', 2.6, 'd160~200'], ['queda-alta', 3.8, 'd260~340'], ['escadaria', 4.4, 'd150~180 520~580 d150~180'], ['precipicio', 5, 'd380~460'], ['queda-e-caixa', 5.2, 'd180~240 480~520 h 430~470 k'], ['cascata', 6.2, 'd160~190 480~520 b 440~470 d170~200'], ['mergulho', 7.2, 'g170~180 440~470 d240~320 450~480 t 390~410 b'], ['desabamento', 8, 'd200~240 440~460 g170~180 420~440 d200~260 440~460 b'],
  ]),
  ...T('moveis', [
    ['lapis', 2.8, 'p'], ['regua-que-desce', 3.4, 'j'], ['regua-que-sobe', 3.4, 'l'], ['dois-lapis', 4, 'p 460~520 p'], ['lapis-e-caixa', 4.4, 'p 450~500 h 450~500 p'], ['troca', 5, 'j 500~560 l'], ['lapis-regua', 5.2, 'p 460~500 b 460~500 p'], ['tres-lapis', 5.6, 'p 430~460 p 430~460 p'],
    ['maquina', 6.2, 'l 460~500 j 460~500 l'], ['estojo', 6.8, 'p 430~460 j 450~480 p 430~460 l'], ['linha-de-montagem', 7.6, 'j 430~450 p 420~440 l 430~450 h 420~440 p'], ['oficina', 8.4, 'p 410~430 l 420~440 k 410~430 p 410~430 j 420~440 b'],
  ]),
  ...T('molas', [
    ['mola', 3, 'm240~280'], ['dobra', 3, 'f250~280'], ['mola-e-queda', 3.8, 'm260~310 500~560 d200~260'], ['dobra-longa', 4, 'f300~340'], ['duas-molas', 5, 'm240~270 440~490 m240~280 480~520 d280~360'], ['dobra-e-caixa', 4.8, 'f270~310 480~520 h'], ['duas-dobras', 5.4, 'f260~290 470~510 f280~320'], ['mola-e-dobra', 6, 'm260~300 480~510 f280~320 480~510 d200~260'],
    ['trampolim', 6.8, 'm280~320 420~450 b 420~450 d240~300 480~510 f260~300'], ['geometria', 7.4, 'f300~330 480~500 g150~160 =200~220 g150~160 440~460 f280~310'], ['acrobacia', 8.2, 'm300~340 420~440 g170~180 420~440 m240~270 430~450 b 420~440 d380~440'],
  ]),
  ...T('misto', [
    ['passeio', 4, 'h 450~510 g160~180 450~510 b'], ['obra', 5, 'w120~140 430~470 h 430~470 d160~200'], ['fabrica', 5.8, 'p 450~480 w120~140 430~460 b 430~460 d170~210'], ['circo', 6.4, 'm250~290 430~460 h 430~460 g160~180 450~480 d220~280'], ['papelaria', 7, 'l 440~470 p 430~450 g170~180 420~450 k 410~430 b'], ['perseguicao', 7.6, 'h 390~410 b 390~410 g180~190 410~430 t 390~410 w140~160 420~440 d180~220'],
    ['gincana', 8, 'f290~320 470~490 p 430~450 b 410~430 g170~180 420~440 j'], ['prova-final', 8.6, 'k 380~400 b 380~400 w150~170 400~420 g170~180 =210~220 g160 430~450 h 390~410 d240~300 470~490 l'], ['caos-ordenado', 9, 'j 420~440 h 380~400 l 410~430 g180~190 400~420 p 400~420 b 380~400 w140~160 410~430 d200~260'],
  ]),
];
// O primeiro encontro com cada peça vem sozinho e com muita pista. A ordem das cinco últimas muda com a semente
export interface Estreia { peca: TipoId; id: string; percurso: string; antes: number }
export const ESTREIAS: Record<string, Estreia> = {
  buraco: { peca: 'buraco', id: 'estreia-buraco', percurso: 'g140~150', antes: 700 }, parede: { peca: 'parede', id: 'estreia-parede', percurso: 'w100~110', antes: 700 }, queda: { peca: 'queda', id: 'estreia-queda', percurso: 'd160~180', antes: 700 },
  mola: { peca: 'mola', id: 'estreia-mola', percurso: 'm240~250', antes: 860 }, dobra: { peca: 'pagina-dobrada', id: 'estreia-dobra', percurso: 'f240~260', antes: 860 }, lapis: { peca: 'lapis-rolante', id: 'estreia-lapis', percurso: 'p', antes: 860 },
  desce: { peca: 'regua-desce', id: 'estreia-desce', percurso: 'j', antes: 1080 }, sobe: { peca: 'regua-sobe', id: 'estreia-sobe', percurso: 'l', antes: 1080 },
};
// Ficha calculada a partir da escrita: nada para manter em dia à mão
export interface Ficha { tipos: readonly TipoId[]; gestos: readonly ('↑' | '↓')[]; sobe: readonly [number, number]; comprimento: readonly [number, number] }
const FICHAS = new Map<string, Ficha>();
const faixaDe = (tk: string): [string, number, number, boolean] => { const m = /^(=?)([a-zP[\]]?)(\d+)?(?:~(\d+))?$/.exec(tk); if (!m) throw new Error(`peça desconhecida no catálogo: "${tk}"`); const a = +(m[3] ?? 0); return [m[2], a, +(m[4] ?? a), m[1] === '=']; };
export function ficha(percurso: string): Ficha {
  let f = FICHAS.get(percurso); if (f) return f; const tipos: TipoId[] = [], gestos: ('↑' | '↓')[] = []; let s0 = 0, s1 = 0, c0 = 0, c1 = 0;
  for (const tk of pecas(percurso)) { if (tk === '[' || tk === ']') continue; const [l, a, b] = faixaDe(tk); if (!l) { c0 += a; c1 += b; continue; } const q = le(l + (a || '')); if (!q || typeof q === 'string' || !('tipo' in q)) throw new Error(`peça desconhecida no catálogo: "${tk}"`); tipos.push(q.tipo.id); gestos.push(q.tipo.gesto); const k = q.tipo.familia; const D = (q.tipo as { degrau?: number }).degrau ?? 0, Q = (q.tipo as { pista?: number }).pista ?? 0; if (Q) { s0 += D; s1 += D; c0 += Q; c1 += Q; } else if (k === 'w' || k === 'm') { s0 += a; s1 += b; } else if (k === 'd') { s0 -= b; s1 -= a; } else if ((q.tipo as { ladeira?: number }).ladeira) { const L = (q.tipo as { ladeira: number }).ladeira; s0 -= L; s1 -= L; } c0 += k === 'g' ? a : q.tipo.largura; c1 += k === 'g' ? b : q.tipo.largura; }
  FICHAS.set(percurso, f = { tipos, gestos, sobe: [s0, s1], comprimento: [c0, c1] }); return f;
}
export { faixaDe };
