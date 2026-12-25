import type { Fase } from '../tipos';
// Domínio geral. Cada página cobra o que uma fase ensinou; a última junta tudo e corre para a borda do papel.
export const FASE_05: Fase = {
  id: 'caderno-1-fase-05', revisao: 1, nome: 'Última Folha', mundo: 'caderno-1', ordem: 5, dificuldade: 5, distancia: 451, trilha: 'rabisco', temas: ['escolar', 'planta', 'quadrinhos', 'escolar'], final: true,
  borracha: { erro: 135, escapa: 215, climax: { de: .7, ate: .95, longe: 280 } },
  percurso: [
    '750 h 520 b 500 k 480 g150 520 h 420 t 420 k 640',        // introdução: lembra o Lápis Apontado
    'P 420 g160 210 g160 210 g170 520 w140 460 d210 620 g170 200 g180 560', // desenvolvimento: lembra a Margem
    'P 400 w150 440 b 420 w170 420 g160 440 b 400 d250 640 k 420 b 420 g180 460 w130 420 t 440 d190 580', // variação: paredes, com ela atrás
    '500 h 800',                                               // recuperação: respira e prepara o Flow Máximo
    'P 380 h 360 k 360 b 360 g170 380 t 360 w160 380 b 360 g180 380 h 360 d220 560', // desafio final, primeira metade
    'g170 200 g170 200 g180 420 h 360 k 370 w150 380 d260 600 b 360 h 360 g190 900', // segunda metade e a reta até a borda
  ].join(' '),
  bilhetes: [[4, 'falta uma página'], [116, 'todo desenho quer um lugar'], [241, 'ela apaga porque tem medo?'], [318, 'corre, Rabisco'], [440, 'e depois da última folha?']],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 80 }], [{ tipo: 'precisao', min: 90 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'flow-maximo', nome: '20 segundos em Flow Máximo', condicoes: [{ tipo: 'flow-maximo', segundos: 20 }] },
    { id: 'dez-perfeitos', nome: '10 PERFEITOS seguidos', condicoes: [{ tipo: 'perfeitos-seguidos', min: 10 }] },
    { id: 'sem-erros', nome: 'Chegue ao fim sem errar', condicoes: [{ tipo: 'sem-erros' }] },
  ],
  desbloqueio: [{ fase: 'caderno-1-fase-04' }],
};
