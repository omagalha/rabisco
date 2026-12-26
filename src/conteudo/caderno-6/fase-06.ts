import type { Fase } from '../tipos';
// Três lados: parede, balanço e fio. Cada volta é mais curta.
export const FASE_06: Fase = {
  id: 'caderno-6-fase-06', revisao: 1, nome: 'O Triângulo', mundo: 'caderno-6', ordem: 6, dificuldade: 4, distancia: 363, trilha: 'rabisco', temas: ['impossivel', 'isometrica', 'impossivel'],
  percurso: [
    '800 x250 620 h 560 n360 640 b 560 g160 200 g160 800', // primeira volta: um lado de cada vez
    'd250 700', // fecha o triângulo
    'P 480 v420 500 k 480 n380 460 n360 560 g170 190 g160 190 g160 760 d420 760', // segunda volta: cada lado cresce
    'h 560 b 620', // respiro
    'P 460 x250 420 x240 440 n400 400 n380 420 g170 190 g170 190 g170 440 v500 560 n400 900', // clímax: a terceira volta, sem espaço entre os lados
    'd480 700 d480 740 b 480 h 900', // final
  ].join(' '),
  bilhetes: [
    [98, 'de novo'],
  ],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 80 }], [{ tipo: 'precisao', min: 90 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'tres-lados', nome: '4 frestas e 5 grampos', condicoes: [{ tipo: 'manobra', manobra: 'tictac', min: 4 }, { tipo: 'manobra', manobra: 'grampo', min: 5 }] },
    { id: 'nove-seguidos', nome: '9 PERFEITOS seguidos', condicoes: [{ tipo: 'perfeitos-seguidos', min: 9 }] },
    { id: 'flow-15', nome: '15 segundos em Flow Máximo', condicoes: [{ tipo: 'flow-maximo', segundos: 15 }] },
  ],
  desbloqueio: [{ fase: 'caderno-6-fase-05' }],
};
