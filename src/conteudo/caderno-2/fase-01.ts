import type { Fase } from '../tipos';
// Apresenta o mundo. Mola e página dobrada aparecem sozinhas, com espaço, antes de qualquer mistura.
export const FASE_01: Fase = {
  id: 'caderno-2-fase-01', revisao: 1, nome: 'Projeto Inacabado', mundo: 'caderno-2', ordem: 1, dificuldade: 2, distancia: 265, trilha: 'rabisco', temas: ['projeto', 'planta'],
  borracha: { erro: 100 },
  percurso: [
    '750 h 620 w120 600', // introdução: o que ele já sabe, num papel que não conhece
    'm240 860 h 580 d260 760', // a primeira mola, sozinha e com pista de sobra
    'm260 700 k 560 g150 620', // de novo, já no meio do caminho
    'P 620 f240 900 h 600 f260 800', // a primeira dobra, do mesmo jeito
    'b 900', // recuperação
    'm240 580 g160 520 f260 600 d220 640 w140 500 b 460 m260 720', // clímax: as duas novidades entre peças conhecidas
  ].join(' '),
  bilhetes: [
    [4, 'este desenho não estava aqui ontem'],
    [147, 'falta a escada (ver folha 2)'],
  ],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 80 }], [{ tipo: 'precisao', min: 90 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'molas', nome: 'Acerte todas as molas', condicoes: [{ tipo: 'concluir' }, { tipo: 'todas', pecas: ['mola'], nome: 'molas' }] },
    { id: 'combo', nome: 'Combo de 14', condicoes: [{ tipo: 'combo', min: 14 }] },
    { id: 'sem-erros', nome: 'Chegue ao fim sem errar', condicoes: [{ tipo: 'sem-erros' }] },
  ],
  desbloqueio: [{ fase: 'caderno-1-fase-05' }],
};
