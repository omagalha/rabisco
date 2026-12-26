import type { Fase } from '../tipos';
// Ondas: a parede sobe, a folha desce. Cada onda é maior que a anterior.
export const FASE_07: Fase = {
  id: 'caderno-7-fase-07', revisao: 1, nome: 'Contra a Correnteza', mundo: 'caderno-7', ordem: 7, dificuldade: 4, distancia: 417, trilha: 'rabisco', temas: ['poente', 'noturna', 'poente'],
  percurso: [
    '800 x230 460 r340 620', // primeira onda
    'h 460 v420 480 r340 520 r340 760', // segunda onda: sobe uma vez, desce duas
    'P 480 w160 440 x250 440 b 440 r360 460 g170 640', // terceira onda: quebra num buraco
    'h 700', // respiro
    'v500 460 n390 480 r360 640 h 460 r360 760', // quarta onda: um grampo na crista
    'P 460 b 440 x250 420 x250 440 n380 460 r360 640 g160 580 k 460 r360 900', // clímax: a onda grande
    'h 900', // final
  ].join(' '),
  bilhetes: [
    [186, 'a próxima é maior'],
  ],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 80 }], [{ tipo: 'precisao', min: 90 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'todas-ladeiras', nome: 'Todas as descidas sem errar', condicoes: [{ tipo: 'todas', pecas: ['ladeira'], nome: 'as descidas' }] },
    { id: 'dez-seguidos', nome: '10 PERFEITOS seguidos', condicoes: [{ tipo: 'perfeitos-seguidos', min: 10 }] },
    { id: 'flow-20', nome: '20 segundos em Flow Máximo', condicoes: [{ tipo: 'flow-maximo', segundos: 20 }] },
  ],
  desbloqueio: [{ fase: 'caderno-7-fase-06' }],
};
