import type { Fase } from '../tipos';
// Sobe, sobe e cai no mesmo lugar. A cada volta a escada ganha um andar.
export const FASE_02: Fase = {
  id: 'caderno-6-fase-02', revisao: 1, nome: 'A Escada Que Volta', mundo: 'caderno-6', ordem: 2, dificuldade: 3, distancia: 286, trilha: 'rabisco', temas: ['impossivel', 'isometrica', 'impossivel'],
  percurso: [
    '800 w120 480 w120 480 d240 640', // primeira volta: dois degraus e a queda
    'h 460 w130 440 x230 520 d360 760', // segunda volta: um dos degraus vira fresta
    'P 520 b 460 h 480 b 640', // respiro: o único trecho plano da fase
    'w150 420 x250 460 w120 480 d500 820', // terceira volta: três andares
    'P 480 k 460 x230 440 x250 460 d460 800', // variação: só frestas
    'h 440 b 440 w140 420 x230 440 v420 620 d460 640 d330 700', // clímax: a escada inteira, e a queda em dois lances
    'h 460 b 900', // final
  ].join(' '),
  bilhetes: [
    [3, 'sobe'],
    [68, 'já estive aqui'],
  ],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 80 }], [{ tipo: 'precisao', min: 90 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'seis-rolamentos', nome: '6 rolamentos', condicoes: [{ tipo: 'manobra', manobra: 'roll', min: 6 }] },
    { id: 'cinco-tictac', nome: '5 frestas vencidas', condicoes: [{ tipo: 'manobra', manobra: 'tictac', min: 5 }] },
    { id: 'sem-erros', nome: 'Chegue ao fim sem errar', condicoes: [{ tipo: 'sem-erros' }] },
  ],
  desbloqueio: [{ fase: 'caderno-6-fase-01' }],
};
