import type { Fase } from '../tipos';
// Precisão. As plataformas encolhem até caber só o pé.
export const FASE_04: Fase = {
  id: 'caderno-6-fase-04', revisao: 1, nome: 'Por um Fio', mundo: 'caderno-6', ordem: 4, dificuldade: 3, distancia: 304, trilha: 'rabisco', temas: ['impossivel', 'isometrica'],
  percurso: [
    '800 g150 200 g150 700', // introdução: uma plataforma curta
    'h 460 g160 190 g160 190 g150 760', // desenvolvimento: duas seguidas
    'b 480 k 480 w130 460 g170 200 g160 480 d160 640', // variação: no alto
    'P 500 t 460 b 440 j 480 g170 190 g170 190 g160 190 g160 900', // primeiro pico: quatro vãos sem respirar
    'h 720 b 560', // respiro
    'x240 500 g170 190 g170 460 n360 460 g160 200 g170 900', // clímax: fresta, fio, grampo, fio
    'b 460 h 900', // final
  ].join(' '),
  bilhetes: [
    [3, 'mire no meio'],
    [200, 'quase nada de chão'],
  ],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 80 }], [{ tipo: 'precisao', min: 90 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'sem-beirada', nome: 'Todos os buracos sem errar', condicoes: [{ tipo: 'todas', pecas: ['buraco'], nome: 'os buracos' }] },
    { id: 'precisao-88', nome: 'Precisão de 88%', condicoes: [{ tipo: 'precisao', min: 88 }] },
    { id: 'sete-seguidos', nome: '7 PERFEITOS seguidos', condicoes: [{ tipo: 'perfeitos-seguidos', min: 7 }] },
  ],
  desbloqueio: [{ fase: 'caderno-6-fase-03' }],
};
