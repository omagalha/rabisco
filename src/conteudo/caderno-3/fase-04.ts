import type { Fase } from '../tipos';
// Sequências dinâmicas: tudo o que se move, agora com altura e buraco no meio.
export const FASE_04: Fase = {
  id: 'caderno-3-fase-04', revisao: 1, nome: 'Fora do Roteiro', mundo: 'caderno-3', ordem: 4, dificuldade: 4, distancia: 365, trilha: 'rabisco', temas: ['gibi', 'quadrinhos', 'gibi'],
  borracha: { erro: 130, climax: { de: .6, ate: .9, longe: 290 } },
  percurso: [
    '800 p 500 l 540 w140 480 p 520 d200 620', // introdução: o quadro sai do plano
    'j 480 g170 480 p 440 b 440 k 420 l 500 g160 210 g170 560', // desenvolvimento
    'P 500 w120 430 w140 430 p 440 g180 460 p 440 d240 620 j 500 p 460', // variação: lápis no alto do prédio
    'h 940', // recuperação
    'P 560 h 390 p 400 l 440 g170 210 g170 460 j 440 t 400 p 410 b 400 w160 420 l 460 g180 440 d220 620 p 420 k 580', // clímax
  ].join(' '),
  desenhista: [216, 'Ainda posso corrigir isso.'],
  bilhetes: [
    [4, 'isto não estava no roteiro'],
    [152, 'ele continua escapando'],
  ],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 81 }], [{ tipo: 'precisao', min: 91 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'por-um-triz', nome: 'Escape do bote da borracha', condicoes: [{ tipo: 'fugas', min: 1 }] },
    { id: 'oito-perfeitos', nome: '9 PERFEITOS seguidos', condicoes: [{ tipo: 'perfeitos-seguidos', min: 9 }] },
    { id: 'sem-erros', nome: 'Chegue ao fim sem errar', condicoes: [{ tipo: 'sem-erros' }] },
  ],
  desbloqueio: [{ fase: 'caderno-3-fase-03' }],
};
