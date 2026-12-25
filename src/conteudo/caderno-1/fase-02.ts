import type { Fase } from '../tipos';
// Vaults e precisão. Quase sem buraco: quem erra aqui tropeça, aprende e continua. As caixas vêm em frases, como numa música.
export const FASE_02: Fase = {
  id: 'caderno-1-fase-02', revisao: 1, nome: 'Lápis Apontado', mundo: 'caderno-1', ordem: 2, dificuldade: 1, distancia: 313, trilha: 'rabisco', temas: ['escolar'],
  percurso: [
    '750 h 640 h 620 h 640',                                   // introdução: três caixas iguais, devagar (Lazy) e depois no embalo (Speed)
    'k 600 h 560 k 640 t 600 h 540 t 660',                     // desenvolvimento: larga pede Kong, alta pede Dash
    'b 560 k 520 b 640',                                       // variação: por cima, por baixo
    'h 420 h 420 h 700 k 440 k 440 t 760',                     // frases de três, no mesmo compasso
    'g130 1000',                                               // recuperação: um pulo só e pista livre para o Flow subir
    'h 400 k 420 h 400 t 640 b 440 h 400 k 420 t 420 h 400 k 620', // desafio final: duas frases longas
  ].join(' '),
  bilhetes: [[4, 'ele acordou no meio da lição'], [118, 'ponta fina, traço certo'], [214, 'quem é que apaga?']],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 78 }], [{ tipo: 'precisao', min: 90 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'quatro-vaults', nome: 'Faça os quatro tipos de vault', condicoes: [{ tipo: 'vaults', min: 4 }] },
    { id: 'cinco-perfeitos', nome: '5 PERFEITOS seguidos', condicoes: [{ tipo: 'perfeitos-seguidos', min: 5 }] },
    { id: 'flow-maximo', nome: 'Alcance o Flow Máximo', condicoes: [{ tipo: 'flow-maximo', segundos: .1 }] },
  ],
  desbloqueio: [{ fase: 'caderno-1-fase-01' }],
};
