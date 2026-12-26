import type { TipoId } from '../obstaculos';
import { CATALOGO, ESTREIAS, type Estreia, type Trecho } from './catalogo';
import { EXPANSAO } from './expansao';
// Catálogo da edição 2 do modo sem fim: tudo o que já existia, mais os trechos com descida, grampo e salto entre paredes.
// A escrita é a mesma de catalogo.ts. A dificuldade (segunda coluna) foi medida: npm run infinito2 -- trechos
export type Categoria2 = Trecho['cat'] | 'descidas' | 'grampos' | 'paredes';
export interface Trecho2 { id: string; cat: Categoria2; dif: number; percurso: string }
const T = (cat: Categoria2, l: readonly (readonly [string, number, string])[]): Trecho2[] => l.map(([id, dif, percurso]) => ({ id, cat, dif, percurso }));
export const NOVOS: readonly Trecho2[] = [
  ...T('descidas', [
    ['folha', 3.0, 'r300~320'], ['descida-e-caixa', 4.2, 'r310~330 700~760 h'], ['descida-e-regua', 4.3, 'r310~330 700~760 b'], ['sobe-e-escorrega', 4, 'w130~160 520~580 r310~330'], ['duas-folhas', 4.6, 'r310~330 760~820 r320~340'], ['descida-e-salto', 4.7, 'r320~340 700~760 g160~180'],
    ['ladeira-corrida', 6.1, 'h 470~520 r330~350 680~720 b 440~480 h'], ['folha-e-tombo', 5, 'r330~350 700~740 d180~230'], ['lapis-na-ladeira', 6.5, 'p 470~510 r330~350 680~720 p'], ['tres-folhas', 5.6, 'r320~340 760~800 r330~350 800~840 r340~360'], ['mola-e-folha', 5.5, 'm250~280 520~560 r330~350 660~700 k'],
    ['cascata-de-papel', 7.2, 'b 430~460 r340~360 660~700 g170~180 440~470 r340~360'], ['avalanche', 7.8, 'k 400~430 r350~370 640~680 b 400~430 h 420~450 r350~370 640~680 g180~190'],
  ]),
  ...T('grampos', [
    ['grampo', 3.1, 'n340~360'], ['grampo-e-caixa', 4.4, 'n350~370 480~540 h'], ['regua-e-grampo', 4.4, 'b 480~540 n350~370'], ['dois-grampos', 4.7, 'n360~380 460~520 n360~380'], ['grampo-no-alto', 5.1, 'w130~160 460~520 n370~390 480~520 d160~200'], ['grampo-e-ilha', 5.4, 'n370~390 460~500 g160~170 =200~220 g150~160'],
    ['lapis-e-grampo', 6.3, 'p 450~490 n370~390 440~480 b'], ['tres-grampos', 6, 'n380~390 430~460 n380~390 430~460 n380~400'], ['varal', 7.3, 'h 410~430 n380~400 420~440 b 410~430 n390~410 420~440 k'], ['trapezio', 6.9, 'g170~180 410~430 n390~410 410~430 w140~160 410~430 n390~410 440~460 d240~300'],
  ]),
  ...T('paredes', [
    ['fresta', 3.1, 'x230~250'], ['fresta-e-queda', 4, 'x230~250 480~540 d220~260'], ['caixa-e-fresta', 5.1, 'h 480~520 x240~260 450~500 b'], ['chamine', 4.4, 'v390~420 540~600 d260~320'], ['duas-frestas', 5.2, 'x240~260 480~520 x240~260 480~520 d320~400'], ['chamine-e-folha', 5.2, 'v400~440 540~600 r330~350'],
    ['fresta-e-grampo', 6, 'x240~260 460~500 n370~390 460~500 b'], ['escada-que-volta', 6.2, 'w130~150 420~450 x240~260 440~470 b 420~450 d360~420'], ['andar-impossivel', 6.4, 'x250~260 430~460 n380~400 440~470 x250~260 480~520 r340~360'], ['torre-impossivel', 7.6, 'k 410~430 v480~520 460~500 h 410~430 g170~180 430~460 r340~360 640~680 b'],
  ]),
  ...T('misto', [
    ['volta-ao-caderno', 6.1, 'h 450~490 x230~250 460~500 b 480~520 r320~340'], ['recreio', 5.5, 'm250~280 480~520 n370~390 460~500 d200~260'], ['corrida-de-saco', 7, 'p 430~460 b 430~460 r340~360 640~680 h 420~450 g170~180'], ['ultima-prova', 8.4, 'j 420~440 h 390~410 x250~260 420~440 b 420~440 n390~410 430~450 k 440~470 r350~370 640~680 g180~190'],
  ]),
];
// Os momentos de Supercorrida. Nunca entram no sorteio comum: o gerador os chama
export const GRANDES: readonly Trecho2[] = [...EXPANSAO.filter(t => t.cat === 'supercorrida'), ...T('supercorrida', [['chamine-e-mergulho', 7.6, 'v400~430 =680 c600~660'], ['folha-e-abismo', 6.8, 'r320~340 =900 s500~560']])];
// O papel rasgado foi escrito antes de haver medida: aqui ele ganha a dificuldade medida, sem mexer no catálogo antigo
const MEDIDA: Record<string, number> = { 'folha-solta': 3.4, 'folha-e-regua': 5.2, 'duas-na-folha': 5.9, 'pulo-na-folha': 4.7, 'dobra-dash-regua': 5.7, 'lapis-e-folha': 6.4, 'folha-e-buraco': 5, 'mola-parede-ilha': 5.5, 'tres-na-folha': 6.9 };
export const CATALOGO_2: readonly Trecho2[] = [...CATALOGO, ...EXPANSAO.filter(t => t.cat === 'frageis').map(t => ({ ...t, dif: MEDIDA[t.id] ?? t.dif })), ...NOVOS];

// Papel rasgado é um chão, não uma peça: para as estreias, conta como se fosse
export type Sabe = TipoId | 'papel';
// Quando cada coisa aparece pela primeira vez. No caderno dela, a partir de `de`; se o caderno demorar, em qualquer um, a partir de `prazo`
export interface Estreia2 extends Omit<Estreia, 'peca'> { peca: Sabe; estilos: readonly number[] | null; de: number; prazo: number; depois?: Sabe; dica?: string }
const velha = (k: string, estilos: readonly number[] | null, de: number, prazo = de): Estreia2 => ({ ...ESTREIAS[k], estilos, de, prazo });
export const ESTREIAS_2: readonly Estreia2[] = [
  velha('buraco', null, 55), velha('parede', null, 115), velha('queda', null, 170),
  velha('mola', [1], 210, 520), velha('lapis', [2], 210, 620), velha('dobra', [3], 210, 740),
  { peca: 'ladeira', id: 'estreia-descida', percurso: 'r300~310', antes: 860, estilos: [6], de: 210, prazo: 860, dica: '↓ desliza, ↑ pula na ponta' },
  { peca: 'papel', id: 'estreia-rasgo', percurso: '[ =460 h =480 ]', antes: 860, estilos: [4], de: 210, prazo: 1000, dica: 'este papel não aguenta parado' },
  { peca: 'grampo', id: 'estreia-grampo', percurso: 'n340', antes: 860, estilos: [5], de: 230, prazo: 980, dica: '↑ agarra, ↑ solta' },
  velha('sobe', [1], 260, 1380), velha('desce', [2], 260, 1500),
  { peca: 'fresta', id: 'estreia-fresta', percurso: 'x230', antes: 900, estilos: [5], de: 300, prazo: 1180, dica: '↑ em cada parede' },
  { peca: 'precipicio', id: 'estreia-precipicio', percurso: 's420~450', antes: 700, estilos: [3, 4, 6], de: 800, prazo: 1400, dica: '→ → → corre!' },
  { peca: 'chamine', id: 'estreia-chamine', percurso: 'v390~400', antes: 900, estilos: [5], de: 900, prazo: 1750, depois: 'fresta', dica: 'igual à fresta, só que mais' },
];
