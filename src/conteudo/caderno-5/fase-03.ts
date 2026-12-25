import type { Fase } from '../tipos';
// Ela nunca fica longe. O caminho é limpo; o que cansa é não poder errar.
export const FASE_03: Fase = {
  id: 'caderno-5-fase-03', revisao: 1, nome: 'A Borracha Não Perdoa', mundo: 'caderno-5', ordem: 3, dificuldade: 5, distancia: 416, trilha: 'rabisco', temas: ['rasgada', 'grafite', 'rasgada'],
  borracha: { erro: 118, longe: 318, escapa: 215, climax: { de: .55, ate: .95, longe: 270 } },
  percurso: [
    '800 h 480 b 480 k 470 b 500 p 520', // introdução: compasso firme, com ela logo atrás
    'g170 460 h 430 b 430 t 430 [ 440 b 440 h 480 ] 440 g180 520', // desenvolvimento
    'P 500 p 450 b 430 k 430 b 430 h 430 g170 460 j 480 b 600', // variação: por cima, por baixo, sem tempo para olhar
    'h 640 s560 1150', // momento: a pista abre, e só correndo se abre distância
    'P 460 b 430 h 420 p 430 b 420 g170 440 k 410 b 410 h 410 l 450 t 420 b 420 g180 460 h 400 b 600', // clímax: o trecho mais longo sem respiro
  ].join(' '),
  bilhetes: [
    [4, 'ela já apagou esta página antes'],
    [150, 'não erre'],
    [276, 'corra'],
  ],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 80 }], [{ tipo: 'precisao', min: 90 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'por-um-triz', nome: 'Escape do bote da borracha', condicoes: [{ tipo: 'fugas', min: 1 }] },
    { id: 'flow-maximo', nome: '20 segundos em Flow Máximo', condicoes: [{ tipo: 'flow-maximo', segundos: 20 }] },
    { id: 'sem-erros', nome: 'Chegue ao fim sem errar', condicoes: [{ tipo: 'sem-erros' }] },
  ],
  desbloqueio: [{ fase: 'caderno-5-fase-02' }],
};
