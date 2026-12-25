import type { Fase } from '../tipos';
// Escaladas e altura. A fase inteira é um prédio: sobe por dentro, cai por fora.
export const FASE_03: Fase = {
  id: 'caderno-2-fase-03', revisao: 1, nome: 'Sob Construção', mundo: 'caderno-2', ordem: 3, dificuldade: 4, distancia: 303, trilha: 'rabisco', temas: ['planta', 'projeto'],
  borracha: { erro: 130, climax: { de: .55, ate: .88, longe: 290 } },
  percurso: [
    '750 w140 600 w160 560 d260 660', // introdução: andaime de dois andares
    'b 460 w180 450 g170 440 w160 460 b 440 d280 620', // desenvolvimento: parede com distração antes
    'P 480 w120 420 w140 420 g170 430 w160 420 w120 420 g180 600', // variação: quatro andares, com vãos entre as lajes
    'd480 1000', // recuperação: a queda mais alta até aqui e pista livre
    'g160 210 g170 460 w200 430 b 420 w180 430 m300 480 g180 440 d400 660 w140 400 k 400 w160 400 b 420 w200 480 g190 480 d240 640', // clímax
  ].join(' '),
  bilhetes: [
    [4, 'não era para ter ninguém na obra'],
    [182, 'quem apagou o segundo andar?'],
  ],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 81 }], [{ tipo: 'precisao', min: 91 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'wall-run', nome: '7 Wall Runs na mesma corrida', condicoes: [{ tipo: 'manobra', manobra: 'wallrun', min: 7 }] },
    { id: 'sem-erros', nome: 'Chegue ao fim sem errar', condicoes: [{ tipo: 'sem-erros' }] },
    { id: 'flow-maximo', nome: '10 segundos em Flow Máximo', condicoes: [{ tipo: 'flow-maximo', segundos: 10 }] },
  ],
  desbloqueio: [{ fase: 'caderno-2-fase-02' }],
};
