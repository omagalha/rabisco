import type { Fase } from '../tipos';
// Uma única Supercorrida, no meio. O resto da fase prepara e depois aproveita.
export const FASE_03: Fase = {
  id: 'caderno-7-fase-03', revisao: 1, nome: 'O Primeiro Abismo', mundo: 'caderno-7', ordem: 3, dificuldade: 3, distancia: 366, trilha: 'rabisco', temas: ['poente', 'noturna', 'poente'],
  percurso: [
    '800 h 480 r340 700 b 520', // introdução
    'g180 480 k 500 r360 640 h 620', // desenvolvimento: os vãos crescem
    'P 680 s520 1200', // momento: o abismo
    'b 480 h 460 r360 560 g170 200 g170 620', // recuperação
    'P 460 t 450 b 440 x250 460 r380 480 b 460 h 440 r380 1000', // clímax: sobe e desce duas vezes
    'h 900', // final
  ].join(' '),
  bilhetes: [
    [121, 'acaba o papel ali na frente'],
  ],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 80 }], [{ tipo: 'precisao', min: 90 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'sem-mao', nome: 'Atravesse o abismo sem se pendurar', condicoes: [{ tipo: 'travessias', min: 1 }] },
    { id: 'no-limite', nome: 'Atravesse no limite', condicoes: [{ tipo: 'impulso-maximo' }] },
    { id: 'sem-erros', nome: 'Chegue ao fim sem errar', condicoes: [{ tipo: 'sem-erros' }] },
  ],
  desbloqueio: [{ fase: 'caderno-7-fase-02' }],
};
