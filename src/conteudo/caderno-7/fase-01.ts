import type { Fase } from '../tipos';
// A descida de papel chega à campanha. Quanto antes o gesto, mais longe ele vai.
export const FASE_01: Fase = {
  id: 'caderno-7-fase-01', revisao: 1, nome: 'Ladeira Abaixo', mundo: 'caderno-7', ordem: 1, dificuldade: 2, distancia: 307, trilha: 'rabisco', temas: ['poente', 'noturna'],
  percurso: [
    '900 r300 1200 h 620 r300 1000', // introdução: duas descidas com muito chão depois
    'b 560 h 540 r320 900', // desenvolvimento
    'P 600 g160 620 r320 760 b 620', // variação: um buraco antes, uma régua depois
    'k 520 r340 700 h 480 r350 1000', // clímax: duas seguidas, com um vault no embalo
    'b 500 h 900', // final
  ].join(' '),
  bilhetes: [
    [4, '↓ e deixe o papel levar'],
  ],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 80 }], [{ tipo: 'precisao', min: 90 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'todas-ladeiras', nome: 'Todas as descidas sem errar', condicoes: [{ tipo: 'todas', pecas: ['ladeira'], nome: 'as descidas' }] },
    { id: 'combo-10', nome: 'Combo de 10', condicoes: [{ tipo: 'combo', min: 10 }] },
    { id: 'seis-perfeitos', nome: '6 PERFEITOS', condicoes: [{ tipo: 'perfeitos', min: 6 }] },
  ],
  desbloqueio: [],
};
