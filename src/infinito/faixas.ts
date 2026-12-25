import type { Borracha } from '../regras';
// A dificuldade por distância. A velocidade NÃO sobe aqui: quem acelera é o Flow, e ele depende de quem joga.
// O que aperta é a densidade, a mistura e o preço do erro, até um teto fixo. Depois de 5 km nada mais piora.
export interface Faixa {
  nome: string; de: number;                 // a partir de quantos metros
  alvo: readonly [number, number];          // dificuldade dos trechos, do começo ao fim da faixa (1 a 10)
  aperto: number;                           // multiplica as corridas livres dentro dos trechos
  reacao: number;                           // menor corrida livre entre duas decisões, em unidades. 340 = 0,75 s no Flow Máximo
  desafios: readonly [number, number];      // quantos trechos de desafio por onda
  respiro: readonly [number, number];       // corrida livre na recuperação
  borracha: Partial<Borracha>;
}
export const FAIXAS: readonly Faixa[] = [
  { nome: 'Aquecimento', de: 0, alvo: [1, 2.2], aperto: 1.15, reacao: 470, desafios: [2, 2], respiro: [600, 740], borracha: { erro: 95 } },
  { nome: 'Ritmo', de: 250, alvo: [2.4, 4.4], aperto: 1.04, reacao: 420, desafios: [2, 3], respiro: [620, 780], borracha: { erro: 115, longe: 430 } },
  { nome: 'Pressão', de: 750, alvo: [4.4, 5.8], aperto: .97, reacao: 390, desafios: [3, 3], respiro: [620, 800], borracha: { erro: 138, longe: 400 } },
  { nome: 'Resistência', de: 1500, alvo: [5.8, 7.2], aperto: .92, reacao: 365, desafios: [3, 4], respiro: [620, 800], borracha: { erro: 155, longe: 375, recuo: [0, 3, 11, 17] } },
  { nome: 'Domínio', de: 3000, alvo: [7.2, 8.2], aperto: .88, reacao: 350, desafios: [4, 4], respiro: [620, 800], borracha: { erro: 175, longe: 350, recuo: [0, 2, 8, 13], folego: 1.5 } },
  { nome: 'Extremo', de: 5000, alvo: [8.4, 8.4], aperto: .85, reacao: 340, desafios: [4, 5], respiro: [620, 800], borracha: { erro: 195, longe: 330, recuo: [0, 2, 6, 10], folego: 1 } },
];
export const faixaEm = (metros: number) => { let i = 0; while (i < FAIXAS.length - 1 && metros >= FAIXAS[i + 1].de) i++; return i; };
export const alvoEm = (metros: number) => { const i = faixaEm(metros), f = FAIXAS[i], ate = FAIXAS[i + 1]?.de ?? f.de + 1; return f.alvo[0] + (f.alvo[1] - f.alvo[0]) * Math.min(1, (metros - f.de) / (ate - f.de)); };
export const MARCOS = [500, 1000, 2000, 5000, 10000]; // e depois a cada 5 km
export const marcoDepois = (m: number) => MARCOS.find(q => q > m) ?? (Math.floor(m / 5000) + 1) * 5000;
