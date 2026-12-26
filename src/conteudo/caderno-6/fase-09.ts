import type { Fase } from '../tipos';
// Só sobe. Não há uma única queda até o topo.
export const FASE_09: Fase = {
  id: 'caderno-6-fase-09', revisao: 1, nome: 'A Torre Que Não Existe', mundo: 'caderno-6', ordem: 9, dificuldade: 5, distancia: 280, trilha: 'rabisco', temas: ['impossivel', 'isometrica', 'impossivel'],
  percurso: [
    '800 w140 440 w160 460 x250 600', // introdução: a base da torre
    'h 460 v450 520 b 460 w180 620', // desenvolvimento: o primeiro corpo
    'P 480 m340 560 x250 420 x250 820', // variação: a mola vira degrau
    'b 560', // respiro: uma varanda
    'g170 460 v560 480 k 460 n400 480 w200 620', // desenvolvimento: o segundo corpo, com um vão no meio
    'P 460 x250 400 v480 440 b 440 x250 420 g170 190 g170 460 v730 1000', // clímax: até a ponta
    'h 820 b 900', // final: no alto, correndo
  ].join(' '),
  bilhetes: [
    [3, 'ela não está em nenhum mapa'],
    [107, 'o chão já sumiu'],
    [256, 'e mesmo assim ela subiu'],
  ],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 80 }], [{ tipo: 'precisao', min: 90 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'oito-frestas', nome: '8 frestas vencidas', condicoes: [{ tipo: 'manobra', manobra: 'tictac', min: 8 }] },
    { id: 'dez-seguidos', nome: '10 PERFEITOS seguidos', condicoes: [{ tipo: 'perfeitos-seguidos', min: 10 }] },
    { id: 'sem-erros', nome: 'Chegue ao fim sem errar', condicoes: [{ tipo: 'sem-erros' }] },
  ],
  desbloqueio: [{ fase: 'caderno-6-fase-08' }],
};
