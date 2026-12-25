import type { Fase } from '../tipos';
// Lápis rolantes. Vêm em frases, como as caixas da fase 1-2, mas andando.
export const FASE_02: Fase = {
  id: 'caderno-3-fase-02', revisao: 1, nome: 'Tudo em Movimento', mundo: 'caderno-3', ordem: 2, dificuldade: 3, distancia: 312, trilha: 'rabisco', temas: ['gibi', 'quadrinhos'],
  borracha: { erro: 120 },
  percurso: [
    '860 p 600 p 580 h 480 p 520', // introdução
    'b 440 p 440 k 440 p 500 g170 480 p 460 g160 560', // desenvolvimento: um lápis entre cada peça conhecida
    'P 500 p 470 p 470 p 600 t 440 p 430 b 440 p 540', // variação: três seguidos, no mesmo compasso
    'h 940', // recuperação
    'p 400 h 390 p 400 k 400 b 390 p 410 g170 440 p 400 t 400 p 420 b 400 g180 430 p 660', // clímax: perseguição por cima e por baixo
  ].join(' '),
  bilhetes: [
    [4, 'este lápis não caiu sozinho'],
    [150, '(traço nervoso)'],
  ],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 80 }], [{ tipo: 'precisao', min: 90 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'lapis', nome: 'Passe por todos os lápis sem tropeçar', condicoes: [{ tipo: 'concluir' }, { tipo: 'todas', pecas: ['lapis-rolante'], nome: 'lápis' }] },
    { id: 'sete-perfeitos', nome: '8 PERFEITOS seguidos', condicoes: [{ tipo: 'perfeitos-seguidos', min: 8 }] },
    { id: 'flow-maximo', nome: '12 segundos em Flow Máximo', condicoes: [{ tipo: 'flow-maximo', segundos: 12 }] },
  ],
  desbloqueio: [{ fase: 'caderno-3-fase-01' }],
};
