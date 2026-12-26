import type { Fase } from '../tipos';
// A figura inteira, num traço só. Tudo o que o caderno ensinou, e a parede mais alta no fim.
export const FASE_10: Fase = {
  id: 'caderno-6-fase-10', revisao: 1, nome: 'O Traço Impossível', mundo: 'caderno-6', ordem: 10, dificuldade: 5, distancia: 490, trilha: 'rabisco', temas: ['isometrica', 'impossivel', 'isometrica', 'impossivel'], final: true,
  borracha: { climax: { de: .74, ate: .95, longe: 285 } },
  percurso: [
    '800 h 460 x250 460 b 460 n380 520 g170 190 g160 620', // introdução: parede, balanço e fio, nesta ordem
    'd250 680 k 450 v480 460 n400 420 n400 760', // desenvolvimento: a mesma ordem, maior
    'P 480 l 450 p 460 w160 420 x250 440 d500 660 d390 760', // variação: a escada que volta
    'b 460 g180 560 h 620', // respiro
    'P 460 t 430 x250 420 n420 360 n400 440 b 430 v560 460 g170 190 g170 190 g170 800', // primeiro clímax: o triângulo
    'd500 640 d310 780 h 460 b 640', // recuperação
    'P 440 k 430 x250 400 x250 400 n420 330 n420 330 n420 440 v730 1100', // segundo clímax: paredes, ar, e a parede mais alta
    'h 460 b 440 g180 900', // final: o último vão
  ].join(' '),
  bilhetes: [
    [3, 'num traço só'],
    [340, 'falta fechar'],
  ],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 80 }], [{ tipo: 'precisao', min: 90 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'doze-seguidos', nome: '12 PERFEITOS seguidos', condicoes: [{ tipo: 'perfeitos-seguidos', min: 12 }] },
    { id: 'tudo-no-ar', nome: 'Todos os grampos sem errar', condicoes: [{ tipo: 'todas', pecas: ['grampo'], nome: 'os grampos' }] },
    { id: 'sem-erros', nome: 'Chegue ao fim sem errar', condicoes: [{ tipo: 'sem-erros' }] },
  ],
  desbloqueio: [{ fase: 'caderno-6-fase-09' }],
};
