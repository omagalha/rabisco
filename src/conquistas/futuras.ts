import type { Habilidades, NovaManobra } from '../habilidades';
// Rascunho das conquistas da Expansão do Parkour. NADA aqui está no jogo: o álbum, o motor e o total não conhecem este arquivo, e nenhum id repete um dos que já existem.
// Os números já são guardados (habilidades.ts) desde a v0.26, então quem jogar agora não perde o que fez. Para valer, cada linha precisa de autorização, figurinha própria e lugar no catálogo.
export interface Futura { id: string; nome: string; descricao: string; raridade: 'comum' | 'incomum' | 'rara' | 'epica' | 'lendaria'; meta: number; medir(h: Habilidades): number }
const soma = (c: 'feitas' | 'perfeitas', m: NovaManobra) => (h: Habilidades) => h[c][m] ?? 0, melhor = (m: NovaManobra) => (h: Habilidades) => h.melhor[m] ?? 0;
export const FUTURAS: readonly Futura[] = [
  { id: 'exp-primeira-fresta', nome: 'Um Pé em Cada Folha', descricao: 'Vença um salto entre paredes.', raridade: 'comum', meta: 1, medir: soma('feitas', 'tictac') },
  { id: 'exp-cem-frestas', nome: 'Elevador de Papel', descricao: 'Vença 100 saltos entre paredes.', raridade: 'rara', meta: 100, medir: soma('feitas', 'tictac') },
  { id: 'exp-chamine-inteira', nome: 'Sem Escada', descricao: 'Suba uma chaminé de 12 metros.', raridade: 'incomum', meta: 720, medir: h => h.parede },
  { id: 'exp-oito-frestas', nome: 'Ela Não Está no Mapa', descricao: 'Vença 8 saltos entre paredes na mesma corrida.', raridade: 'epica', meta: 8, medir: melhor('tictac') },
  { id: 'exp-primeiro-grampo', nome: 'Pendurado', descricao: 'Balance em um grampo.', raridade: 'comum', meta: 1, medir: soma('feitas', 'grampo') },
  { id: 'exp-cinquenta-soltos', nome: 'Na Hora de Soltar', descricao: 'Solte 50 grampos com PERFEITO.', raridade: 'rara', meta: 50, medir: soma('perfeitas', 'grampo') },
  { id: 'exp-doze-grampos', nome: 'O Chão É Opcional', descricao: 'Balance em 12 grampos na mesma corrida.', raridade: 'epica', meta: 12, medir: melhor('grampo') },
  { id: 'exp-primeira-descida', nome: 'Papel Escorrega', descricao: 'Desça uma folha até a ponta.', raridade: 'comum', meta: 1, medir: soma('feitas', 'descida') },
  { id: 'exp-cem-descidas', nome: 'Gravidade é de Graça', descricao: 'Desça 100 folhas.', raridade: 'rara', meta: 100, medir: soma('feitas', 'descida') },
  { id: 'exp-cem-perfeitas', nome: 'Mão, Pé e Papel', descricao: 'Some 300 PERFEITOS com as três manobras novas.', raridade: 'lendaria', meta: 300, medir: h => (['tictac', 'grampo', 'descida'] as const).reduce((a, m) => a + (h.perfeitas[m] ?? 0), 0) },
];
