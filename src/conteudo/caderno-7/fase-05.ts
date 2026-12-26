import type { Fase } from '../tipos';
// Descer, descer e descer. Folhas e quedas no mesmo movimento.
export const FASE_05: Fase = {
  id: 'caderno-7-fase-05', revisao: 1, nome: 'Costa Abaixo', mundo: 'caderno-7', ordem: 5, dificuldade: 4, distancia: 433, trilha: 'rabisco', temas: ['poente', 'noturna', 'poente'],
  percurso: [
    '800 r340 460 r340 760', // introdução: um par de folhas
    'h 460 d240 560 b 460 r360 460 d300 720', // desenvolvimento: desliza e rola
    'P 480 r360 440 g170 440 r360 440 h 440 d260 620', // variação
    'b 560 h 640', // respiro
    'r380 400 r380 400 r380 900', // momento: três folhas, uma velocidade só
    'P 460 k 440 b 430 d460 760 r380 460 h 440 g180 460 r380 1000', // clímax: a queda grande entre as folhas
    'h 900', // final
  ].join(' '),
  bilhetes: [
    [3, 'tudo daqui é para baixo'],
  ],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 80 }], [{ tipo: 'precisao', min: 90 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'todas-ladeiras', nome: 'Todas as descidas sem errar', condicoes: [{ tipo: 'todas', pecas: ['ladeira'], nome: 'as descidas' }] },
    { id: 'quatro-rolamentos', nome: '4 rolamentos', condicoes: [{ tipo: 'manobra', manobra: 'roll', min: 4 }] },
    { id: 'combo-24', nome: 'Combo de 24', condicoes: [{ tipo: 'combo', min: 24 }] },
  ],
  desbloqueio: [{ fase: 'caderno-7-fase-04' }],
};
