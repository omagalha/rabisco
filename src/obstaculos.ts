import type { Causa } from './physics';
import type { Move } from './parkour';
import { REGRAS } from './regras';
// Catálogo de obstáculos: tudo o que uma pista pode ter, e as regras de cada tipo.
// O motor conhece seis famílias (Kind). Um tipo novo que caiba numa delas é só mais uma linha aqui; uma família nova pede colisão em physics.ts.
export type Kind = 'h' | 'b' | 'g' | 'w' | 'd' | 'm';
// Grupo decide os espaços mínimos: quem se comporta diferente da família ganha o seu
export type Grupo = Kind | 'p' | 'f' | 's' | 'n' | 'r' | 'x';
export interface TipoObstaculo {
  nome: string; familia: Kind; grupo?: Grupo;
  sinal: string;                              // como se escreve na pista: 'h', ou 'g' seguido da medida (g160)
  largura: number; altura: number;            // medidas fixas, em unidades do mundo (60 = 1 m). 0 = não se aplica
  medida?: readonly [min: number, max: number]; // só nos que levam número: faixa em que o gesto certo passa em qualquer estágio do Flow
  ladeira?: number;                           // Descida de Papel: quanto o chão desce antes do vão
  pista?: number; degrau?: number; fundo?: number; // Supercorrida: pista de impulso que vem junto, diferença de altura do outro lado, profundidade do vão
  gesto: '↑' | '↓'; dica: string; manobras: readonly Move[]; colisao: readonly Causa[];
}
export const OBSTACULOS = {
  'caixa-baixa': { nome: 'Caixa baixa', familia: 'h', sinal: 'h', largura: 46, altura: 46, gesto: '↑', dica: '↑ passa por cima', manobras: ['speed', 'lazy', 'dash'], colisao: ['canela', 'pes'] },
  'caixa-larga': { nome: 'Caixa larga', familia: 'h', sinal: 'k', largura: 124, altura: 42, gesto: '↑', dica: '↑ passa por cima', manobras: ['kong'], colisao: ['barriga', 'pes'] },
  'caixa-alta': { nome: 'Caixa alta', familia: 'h', sinal: 't', largura: 40, altura: 64, gesto: '↑', dica: '↑ passa por cima', manobras: ['dash', 'lazy'], colisao: ['peito', 'pes'] },
  regua: { nome: 'Régua', familia: 'b', sinal: 'b', largura: 84, altura: 62, gesto: '↓', dica: '↓ escorrega', manobras: ['slide'], colisao: ['testa'] },
  buraco: { nome: 'Buraco', familia: 'g', sinal: 'g', largura: 0, altura: 0, medida: [100, 230], gesto: '↑', dica: '↑ pula na beirada', manobras: ['jump', 'flip', 'precision'], colisao: ['buraco', 'beirada'] },
  parede: { nome: 'Parede', familia: 'w', sinal: 'w', largura: 0, altura: 0, medida: [60, 220], gesto: '↑', dica: '↑ escala', manobras: ['climb', 'wallrun'], colisao: ['parede'] },
  queda: { nome: 'Queda alta', familia: 'd', sinal: 'd', largura: 0, altura: 0, medida: [140, 500], gesto: '↓', dica: '↓ rola ao cair', manobras: ['roll'], colisao: ['duro'] },
  // Mecânicas ambientais (etapa 15). O papel rasgado não é uma peça: é um chão, escrito entre colchetes.
  mola: { nome: 'Mola', familia: 'm', sinal: 'm', largura: 150, altura: 0, medida: [230, 420], gesto: '↑', dica: '↑ em cima da mola', manobras: ['mola'], colisao: ['parede'] },
  'pagina-dobrada': { nome: 'Página dobrada', familia: 'g', grupo: 'f', sinal: 'f', largura: 0, altura: 0, medida: [240, 380], gesto: '↑', dica: '↑ na ponta da dobra', manobras: ['dobra'], colisao: ['buraco', 'beirada'] },
  'regua-desce': { nome: 'Régua móvel, para embaixo', familia: 'h', sinal: 'j', largura: 96, altura: 44, gesto: '↑', dica: '↑ se ela descer', manobras: ['kong'], colisao: ['barriga', 'pes'] },
  'regua-sobe': { nome: 'Régua móvel, para em cima', familia: 'b', sinal: 'l', largura: 96, altura: 62, gesto: '↓', dica: '↓ se ela subir', manobras: ['slide'], colisao: ['testa'] },
  'lapis-rolante': { nome: 'Lápis rolante', familia: 'h', grupo: 'p', sinal: 'p', largura: 30, altura: 26, gesto: '↑', dica: '↑ pula o lápis', manobras: ['barreira'], colisao: ['canela'] },
  // Supercorrida (etapa 22). A pista de impulso faz parte da peça: s600 já traz os 26 m de preparação antes do vão de 600. Na campanha, só nos Cadernos 4 e 5; no modo sem fim, só com a chave experimental
  precipicio: { nome: 'Grande precipício', familia: 'g', grupo: 's', sinal: 's', largura: 0, altura: 0, medida: [400, 720], pista: 1560, fundo: 560, gesto: '↑', dica: '→ → → corre! ↑ pula', manobras: ['longleap'], colisao: ['buraco', 'beirada'] },
  'precipicio-alto': { nome: 'Salto elevado', familia: 'g', grupo: 's', sinal: 'a', largura: 0, altura: 0, medida: [360, 600], pista: 1560, degrau: 110, fundo: 560, gesto: '↑', dica: '→ → → corre! ↑ pula', manobras: ['longleap'], colisao: ['buraco', 'beirada'] },
  'precipicio-baixo': { nome: 'Salto descendente', familia: 'g', grupo: 's', sinal: 'c', largura: 0, altura: 0, medida: [480, 860], pista: 1560, degrau: -260, fundo: 760, gesto: '↑', dica: '→ → → corre! ↑ pula ↓ rola', manobras: ['longleap', 'roll'], colisao: ['buraco', 'beirada', 'duro'] },
  // Expansão do Parkour. Na campanha, só nos Cadernos 6 e 7. O modo sem fim usa na edição 2 (infinito/gerador2.ts); o clássico e a Corrida do Dia não usam
  grampo: { nome: 'Grampo', familia: 'g', grupo: 'n', sinal: 'n', largura: 0, altura: 0, medida: [330, 460], fundo: 440, gesto: '↑', dica: '↑ agarra, ↑ solta', manobras: ['grampo'], colisao: ['buraco', 'beirada'] },
  ladeira: { nome: 'Descida de Papel', familia: 'g', grupo: 'r', sinal: 'r', largura: 0, altura: 0, medida: [300, 380], ladeira: REGRAS.descida.altura, fundo: 440, gesto: '↑', dica: '↓ desliza, ↑ pula', manobras: ['descida'], colisao: ['buraco', 'beirada'] },
  fresta: { nome: 'Fresta', familia: 'w', grupo: 'x', sinal: 'x', largura: 0, altura: 0, medida: [230, 270], gesto: '↑', dica: '↑ em cada parede', manobras: ['tictac'], colisao: ['parede', 'apoio'] },
  chamine: { nome: 'Chaminé', familia: 'w', grupo: 'x', sinal: 'v', largura: 0, altura: 0, medida: [390, 730], gesto: '↑', dica: '↑ em cada parede', manobras: ['tictac'], colisao: ['parede', 'apoio'] },
} as const satisfies Record<string, TipoObstaculo>;
export type TipoId = keyof typeof OBSTACULOS;
export const grupoDe = (t: TipoId): Grupo => (OBSTACULOS[t] as TipoObstaculo).grupo ?? OBSTACULOS[t].familia;
export const TIPOS: readonly (TipoObstaculo & { id: TipoId })[] = (Object.keys(OBSTACULOS) as TipoId[]).map(id => ({ id, ...OBSTACULOS[id] }));
// Formações: não são peças, nascem da combinação das peças acima.
export const FORMACOES = {
  'plataforma-curta': 'dois buracos com menos de 260 de chão entre eles: vira Precision Jump',
  'plataforma-elevada': 'o chão depois de uma parede, até a próxima queda',
};

// Espaço mínimo entre o fim de um obstáculo e o começo do seguinte, para quem acerta o gesto ainda conseguir um ÓTIMO no próximo.
// Medido na física real, no pior caso entre os estágios 0, 2 e 4 do Flow (tools/folga.mjs refaz a medição).
const ORDEM: Grupo[] = ['h', 'b', 'g', 'w', 'd', 'm', 'f', 'p'];
const APOS: Record<Exclude<Grupo, 's' | 'n' | 'r' | 'x'>, number[]> = { h: [100, 110, 0, 110, 0, 70, 0, 100], b: [60, 170, 30, 70, 80, 30, 30, 60], g: [190, 250, 70, 100, 0, 170, 70, 200], w: [50, 60, 0, 60, 0, 20, 0, 50], d: [370, 380, 350, 380, 410, 350, 350, 380], m: [150, 210, 130, 170, 130, 130, 130, 160], f: [80, 140, 60, 100, 0, 60, 60, 90], p: [210, 270, 190, 220, 0, 190, 190, 220] };
// Depois de uma queda, quanto mais alta, mais longe ele aterrissa: a tabela vale para 200 de altura, e cada 10 a mais pedem 4,5 de pista (medido de 150 a 460)
// Depois do Long Leap sobra embalo, e a pista de impulso já vem dentro da peça: antes dela basta estar de pé
const DEPOIS_DO_SALTO = 760;
// Medido por npm run parkour. Do grampo ele sai com a velocidade do balanço; da descida, com o embalo da rampa, que some em uns dois segundos. A descida traz a própria rampa: antes dela basta o chão para o gesto ↓
const DEPOIS_LAB = { n: 180, r: 260, x: 180 }, ANTES_LAB = { n: 200, r: 260, x: 330 }, RAMPA_LAB = { n: 0, r: REGRAS.descida.largura, x: 0 }, nova = (g: Grupo): g is 'n' | 'r' | 'x' => g === 'n' || g === 'r' || g === 'x';
export const folgaMinima = (antes: Grupo, depois: Grupo, altura = 200): number => nova(depois) ? RAMPA_LAB[depois] + Math.max(ANTES_LAB[depois], antes === 'd' ? 400 : antes === 's' ? DEPOIS_DO_SALTO : nova(antes) ? DEPOIS_LAB[antes] : 0) : nova(antes) ? DEPOIS_LAB[antes] + (depois === 's' ? REGRAS.supercorrida.pista : 0) : antes === 's' ? DEPOIS_DO_SALTO + (depois === 's' ? REGRAS.supercorrida.pista : 0) : depois === 's' ? REGRAS.supercorrida.pista + (antes === 'd' ? 400 : 200) : APOS[antes][ORDEM.indexOf(depois)] + (antes === 'd' ? Math.ceil(Math.max(0, altura - 200) * .45 / 10) * 10 : 0);
// Espaço para voltar a acertar depois de errar o obstáculo anterior, também medido
export const RECUPERA: Record<Kind, number> = { h: 40, b: 0, g: 60, w: 60, d: 250, m: 60 };
export const CONFORTO = 340;                  // abaixo disto há menos de 1 s para reagir: só de propósito
export const VELOCIDADE = [335, 452] as const; // da corrida normal ao Flow Máximo, sem o ajuste da fase
