import type { Raridade } from '../conquistas/tipos';
// Quanto vale cada coisa. Todos os números da economia moram aqui; mudar um valor vale dali em diante e nunca mexe no que já foi pago.
// Depois de mexer: npm run economia joga milhares de corridas e mostra níveis, ganhos por semana e poder de compra.
type PorDif = readonly [0, facil: number, media: number, dificil: number];
export interface Valor { grafite: number; xp: number }
export const GRAFITE = { // as figurinhas valem pouco cada uma porque são mais de duzentas e dezenas saem na primeira meia hora
  fase: 50, estrela2: 25, estrela3: 50, caderno: 150, proeza: 10, // uma vez cada. proeza = desafio de uma fase da campanha
  repete: 10, recorde: 20, corridaDoDia: 50,
  diario: [0, 15, 30, 50] as PorDif, semanal: [0, 100, 150, 250] as PorDif, evento: [0, 30, 60, 120] as PorDif,
  figurinha: { comum: 5, incomum: 10, rara: 15, epica: 40, lendaria: 100 } as Record<Raridade, number>,
};
export const XP = {
  fase: 100, estrela2: 50, estrela3: 80, caderno: 300, proeza: 40, conclui: 25, recorde: 30, corridaDoDia: 120,
  diario: [0, 40, 80, 140] as PorDif, semanal: [0, 200, 300, 500] as PorDif, evento: [0, 80, 160, 300] as PorDif,
  figurinha: { comum: 10, incomum: 15, rara: 25, epica: 60, lendaria: 150 } as Record<Raridade, number>,
};
// O que uma corrida precisa ter para valer: menos que isto é só o começo da pista
export const MINIMO = { metros: 120, acertos: 5, tempo: 12 };
// Os primeiros metros não pagam. Assim, quem recomeça a toda hora sempre ganha menos por minuto do que quem segue em frente
export const LARGADA = 100, PASSO = 40; // 500 m = 10 de Grafite
// Mesma fase no mesmo dia, depois de já tê-la vencido uma vez: inteiro até a 5ª, depois diminui. Fase ainda não vencida paga sempre inteiro. XP não diminui
export const REPETIDA: readonly (readonly [ate: number, fator: number])[] = [[5, 1], [10, .6], [Infinity, .4]];
export const fatorDe = (vez: number) => REPETIDA.find(q => vez <= q[0])![1];
// Degraus dos bônus: [a partir de, quanto]
export type Degraus = readonly (readonly [number, number])[];
export const BONUS: Record<'precisao' | 'combo' | 'flow' | 'variedade' | 'limpo', Degraus> = {
  precisao: [[95, 4], [85, 2], [75, 1]], combo: [[80, 5], [45, 3], [30, 2], [18, 1]], flow: [[90, 6], [45, 4], [20, 2], [8, 1]], variedade: [[10, 3], [7, 1]], limpo: [[1, 4]],
};
export const degrau = (d: Degraus, v: number) => d.find(q => v >= q[0])?.[1] ?? 0;
// Preços imaginários, só para as simulações. A loja é da etapa 21
export const PRECOS_DE_TESTE = { comum: [300, 600], rara: [1000, 2000], epica: [3000, 5000], lendaria: [8000, 12000] } as const;
