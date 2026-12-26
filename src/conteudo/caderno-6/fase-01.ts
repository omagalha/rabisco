import type { Fase } from '../tipos';
// O primeiro salto entre paredes. Uma fresta de cada vez, com muito chão entre elas.
export const FASE_01: Fase = {
  id: 'caderno-6-fase-01', revisao: 1, nome: 'Um Pé em Cada Folha', mundo: 'caderno-6', ordem: 1, dificuldade: 2, distancia: 222, trilha: 'rabisco', temas: ['isometrica', 'impossivel'],
  percurso: [
    '900 x230 1000 h 620 x230 900', // introdução: a mesma fresta duas vezes, sem mais nada para pensar
    'b 560 h 520 x250 880 d240 760', // desenvolvimento: agora no meio de peças conhecidas
    'P 560 x230 620 b 500 x250 900', // variação: duas seguidas, com um deslize no meio
    'h 480 k 480 v400 1000', // clímax: a primeira chaminé, quatro apoios em vez de dois
    'd300 700 h 500 b 900', // final: desce e sai correndo
  ].join(' '),
  bilhetes: [
    [4, 'toque na parede e ↑ de novo'],
    [140, 'respira'],
  ],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 80 }], [{ tipo: 'precisao', min: 90 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'todas-paredes', nome: 'Todas as paredes sem errar', condicoes: [{ tipo: 'todas', pecas: ['fresta', 'chamine'], nome: 'as paredes' }] },
    { id: 'combo-10', nome: 'Combo de 10', condicoes: [{ tipo: 'combo', min: 10 }] },
    { id: 'oito-perfeitos', nome: '8 PERFEITOS', condicoes: [{ tipo: 'perfeitos', min: 8 }] },
  ],
  desbloqueio: [],
};
