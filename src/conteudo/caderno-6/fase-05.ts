import type { Fase } from '../tipos';
// Subidas cada vez mais altas. A borracha sobe junto.
export const FASE_05: Fase = {
  id: 'caderno-6-fase-05', revisao: 1, nome: 'Chaminé de Papel', mundo: 'caderno-6', ordem: 5, dificuldade: 4, distancia: 271, trilha: 'rabisco', temas: ['isometrica', 'impossivel', 'isometrica'],
  percurso: [
    '800 x250 640 h 520 v420 900', // introdução: a fresta e a chaminé pequena
    'b 460 h 460 v480 760 d460 780', // desenvolvimento: sobe e desce
    'P 480 t 460 v560 1100', // momento: a vista lá de cima, e um respiro
    'd420 640 b 460 k 480 x250 460 v500 700 d500 820', // variação: duas subidas quase coladas
    'P 460 h 440 b 440 v730 1100', // clímax: a chaminé mais alta que existe
    'd480 720 d400 700 h 900', // final: tudo o que subiu, desce
  ].join(' '),
  bilhetes: [
    [114, 'dá para ver a mesa inteira'],
  ],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 80 }], [{ tipo: 'precisao', min: 90 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'todas-chamines', nome: 'Todas as chaminés sem errar', condicoes: [{ tipo: 'todas', pecas: ['chamine'], nome: 'as chaminés' }] },
    { id: 'fuga', nome: 'Escape do bote da borracha', condicoes: [{ tipo: 'fugas', min: 1 }] },
    { id: 'sem-erros', nome: 'Chegue ao fim sem errar', condicoes: [{ tipo: 'sem-erros' }] },
  ],
  desbloqueio: [{ fase: 'caderno-6-fase-04' }],
};
