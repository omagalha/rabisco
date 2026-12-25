import type { Fase } from '../tipos';
// Apresenta lápis e régua móvel, cada um com o próprio quadro.
export const FASE_01: Fase = {
  id: 'caderno-3-fase-01', revisao: 1, nome: 'Primeiro Quadro', mundo: 'caderno-3', ordem: 1, dificuldade: 3, distancia: 276, trilha: 'rabisco', temas: ['gibi', 'quadrinhos', 'gibi'],
  borracha: { erro: 110 },
  percurso: [
    '750 h 600 k 600 b 740', // introdução: vaults e deslize, a língua deste mundo
    '760 p 840 p 720 h 580 p 640', // o primeiro lápis, visto de longe
    'P 1040 j 940 l 860', // a primeira régua desce, a segunda sobe
    't 900', // recuperação
    'P 460 p 540 k 480 l 580 h 460 p 560 g160 520 b 460 p 520 j 720', // clímax: as duas novidades intercaladas
  ].join(' '),
  bilhetes: [
    [4, 'QUADRO 1: ele acorda em outra história'],
    [196, 'quem segura o lápis?'],
  ],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 80 }], [{ tipo: 'precisao', min: 90 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'lapis', nome: 'Passe por todos os lápis sem tropeçar', condicoes: [{ tipo: 'concluir' }, { tipo: 'todas', pecas: ['lapis-rolante'], nome: 'lápis' }] },
    { id: 'vaults', nome: '3 tipos de vault na mesma corrida', condicoes: [{ tipo: 'vaults', min: 3 }] },
    { id: 'sem-erros', nome: 'Chegue ao fim sem errar', condicoes: [{ tipo: 'sem-erros' }] },
  ],
  desbloqueio: [{ fase: 'caderno-2-fase-05' }],
};
