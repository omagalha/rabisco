import type { Fase } from '../tipos';
// Alturas. Sobe uma vez só, para cair de verdade.
export const FASE_09: Fase = {
  id: 'caderno-7-fase-09', revisao: 1, nome: 'Queda Livre', mundo: 'caderno-7', ordem: 9, dificuldade: 5, distancia: 403, trilha: 'rabisco', temas: ['poente', 'noturna', 'poente'],
  percurso: [
    '800 d300 640 h 460 d360 680 b 460', // introdução: duas quedas e nada para segurar
    'r360 460 d420 760 g180 640', // desenvolvimento
    'P 480 x250 460 v480 860 d500 700', // momento: a única subida, e a queda dela
    'r380 440 r380 760', // emenda: o embalo continua
    'h 640', // respiro
    'P 400 c820 1250', // primeiro clímax: o maior salto descendente
    'b 440 d460 740 r380 440 g180 440 d400 680 k 440 b 430 r380 900', // segundo clímax: tudo cai junto
    'h 900', // final
  ].join(' '),
  bilhetes: [
    [123, 'bonita vista'],
  ],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 80 }], [{ tipo: 'precisao', min: 90 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'cinco-rolamentos', nome: '6 rolamentos', condicoes: [{ tipo: 'manobra', manobra: 'roll', min: 6 }] },
    { id: 'voo-limpo', nome: 'Atravesse sem se pendurar', condicoes: [{ tipo: 'travessias', min: 1 }] },
    { id: 'sem-erros', nome: 'Chegue ao fim sem errar', condicoes: [{ tipo: 'sem-erros' }] },
  ],
  desbloqueio: [{ fase: 'caderno-7-fase-08' }],
};
