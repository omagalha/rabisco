import type { Estreia, Trecho } from './catalogo';
// Trechos dos Cadernos 4 e 5 e da Supercorrida para o modo sem fim. Na edição 2 estão no catálogo dela (catalogo2.ts). No gerador clássico continuam desligados: só entram com a opção { novos: true },
// que apenas a bancada (?dev=infinito) e as ferramentas usam. Sem ela, nada daqui é lido e nenhuma semente antiga muda de pista.
// Para ligar de verdade: suba VERSAO em gerador.ts (e EDICAO em desafios/percurso.ts, se a Corrida do Dia também usar), porque as pistas passam a ser outras.
// Colchetes são papel rasgado. s, a e c já trazem os 26 m de pista de impulso; o gerador garante o chão antes, o embalo depois e a distância entre dois deles.
export type CategoriaNova = 'supercorrida' | 'frageis';
const T = (cat: CategoriaNova, l: readonly (readonly [string, number, string])[]): Trecho[] => l.map(([id, dif, percurso]) => ({ id, cat, dif, percurso }));
export const EXPANSAO: readonly Trecho[] = [
  ...T('supercorrida', [
    ['vao', 4, 's420~480'], ['vao-medio', 5.4, 's500~560'], ['vao-largo', 7, 's580~640'], ['salto-alto', 5.6, 'a380~440'], ['salto-alto-largo', 7.4, 'a450~500'], ['salto-longo-abaixo', 5, 'c520~600'], ['mergulho-longo', 7.2, 'c620~700'],
    ['parede-e-mergulho', 7, 'w140~170 =620 c600~660'], ['mola-e-precipicio', 6.4, 'm250~280 =640 s500~560'], // Wall Climb → corrida curta → salto descendente; mola → precipício
  ]),
  ...T('frageis', [
    ['folha-solta', 3.4, '[ =420 h =440 ]'], ['folha-e-regua', 4, '[ =420 b =440 ]'], ['duas-na-folha', 5.4, '[ =420 k =440 b =440 ]'], ['pulo-na-folha', 5.6, 'g160~170 [ =430 h =440 ]'], ['lapis-e-folha', 6.4, 'p =460 g160~170 [ =430 b =440 ]'], // Lápis rolante → salto → plataforma frágil
    ['folha-e-buraco', 6.6, '[ =420 h =440 ] =420 g180~190'], ['tres-na-folha', 7.4, '[ =420 b =420 h =420 k =430 ]'],
    ['dobra-dash-regua', 6, 'f280~300 =500 t =420 b'], ['mola-parede-ilha', 6.8, 'm250~270 =480 w130~150 =460 g150~160 =200~210 g150~160'], // Papel dobrado → Dash Vault → Slide; Mola → Wall Run → Precision Jump
  ]),
];
export const ESTREIA_DO_VAO: Estreia = { peca: 'precipicio', id: 'estreia-precipicio', percurso: 's420~450', antes: 900 }; // sozinho, com o vão menor e muita pista
export const ENTRE_PRECIPICIOS = 700, PRIMEIRO_PRECIPICIO = 700; // metros: a Supercorrida é um momento, não uma peça comum
export const TEMAS_NOVOS: readonly (readonly [number, number])[] = [[5, 6], [7, 8]]; // os papéis dos dois cadernos
