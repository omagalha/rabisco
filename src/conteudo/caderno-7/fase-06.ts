import type { Fase } from '../tipos';
// Grandes vãos de todos os jeitos: salto, grampo, corrida e queda.
export const FASE_06: Fase = {
  id: 'caderno-7-fase-06', revisao: 1, nome: 'O Cânion', mundo: 'caderno-7', ordem: 6, dificuldade: 4, distancia: 377, trilha: 'rabisco', temas: ['noturna', 'poente', 'noturna'],
  percurso: [
    '800 g180 460 g200 460 h 480 n380 620', // introdução: os vãos comuns, e o grampo para os maiores
    'b 460 r360 620 g200 640', // desenvolvimento
    'P 460 s560 1200', // primeiro precipício
    'h 460 n400 440 n400 560 b 640', // recuperação no ar
    'P 480 x250 460 g200 200 g180 480 r380 620 h 640', // variação: sobe para saltar mais longe
    'c760 1250', // clímax: o salto que cai
    'b 460 h 900', // final
  ].join(' '),
  bilhetes: [
    [158, 'do outro lado também é papel'],
  ],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 80 }], [{ tipo: 'precisao', min: 90 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'dois-abismos', nome: 'Atravesse 2 precipícios sem se pendurar', condicoes: [{ tipo: 'travessias', min: 2 }] },
    { id: 'sem-beirada', nome: 'Todos os buracos sem errar', condicoes: [{ tipo: 'todas', pecas: ['buraco'], nome: 'os buracos' }] },
    { id: 'sem-erros', nome: 'Chegue ao fim sem errar', condicoes: [{ tipo: 'sem-erros' }] },
  ],
  desbloqueio: [{ fase: 'caderno-7-fase-05' }],
};
