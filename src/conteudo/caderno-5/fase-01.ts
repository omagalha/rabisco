import type { Fase } from '../tipos';
// O chão não dura: cada trecho rasgado cede atrás de quem passa.
export const FASE_01: Fase = {
  id: 'caderno-5-fase-01', revisao: 1, nome: 'Papel Frágil', mundo: 'caderno-5', ordem: 1, dificuldade: 4, distancia: 328, trilha: 'rabisco', temas: ['grafite', 'rasgada', 'grafite'],
  borracha: { erro: 128, climax: { de: .62, ate: .9, longe: 298 } },
  percurso: [
    '800 [ 520 h 560 ] 420 b 520', // introdução: um pedaço de papel que não aguenta
    '[ 440 k 500 ] 440 b 460 g160 [ 420 h 460 ] 460', // desenvolvimento: o pulo termina em cima do papel frágil
    'P 480 p 460 g170 [ 440 t 460 b 460 ] 440 w140 480 d220 660', // variação: lápis, salto e plataforma frágil, sem pausa
    'h 960', // recuperação
    'P 480 [ 380 b 420 h 420 b 420 ] 420 p 440 g170 [ 420 k 430 h 440 ] 440 g180 [ 420 b 420 t 420 ] 460 h 620', // clímax: três folhas seguidas, cada uma pior
  ].join(' '),
  bilhetes: [
    [4, 'esta folha não aguenta um erro'],
    [130, 'não pare aqui'],
    [255, 'ela rasga por baixo'],
  ],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 81 }], [{ tipo: 'precisao', min: 91 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'rasgos-limpos', nome: '5 trechos rasgados sem errar', condicoes: [{ tipo: 'rasgos', min: 5 }] },
    { id: 'combo', nome: 'Combo de 22', condicoes: [{ tipo: 'combo', min: 22 }] },
    { id: 'sem-erros', nome: 'Chegue ao fim sem errar', condicoes: [{ tipo: 'sem-erros' }] },
  ],
  desbloqueio: [],
};
