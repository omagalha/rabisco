import type { Fase } from '../tipos';
// A última folha. Ela se desfaz enquanto ele corre, e a saída é para fora do caderno.
export const FASE_05: Fase = {
  id: 'caderno-5-fase-05', revisao: 1, nome: 'O Último Traço', mundo: 'caderno-5', ordem: 5, dificuldade: 5, distancia: 602, trilha: 'rabisco', temas: ['grafite', 'rasgada', 'grafite', 'rasgada'], final: true,
  borracha: { erro: 130, escapa: 220, climax: { de: .72, ate: .97, longe: 280 } },
  percurso: [
    '800 k 470 p 470 g170 [ 460 h 480 ] 460 b 460 t 520', // introdução: a folha já começa solta
    'w140 450 j 490 g180 210 g170 480 f300 540 b 440 d260 660', // desenvolvimento: um andar de cada vez
    'P 480 p 440 b 420 h 420 l 470 k 430 b 620 a440 1150', // momento: a página parte no meio
    'w150 460 g180 470 d320 1000', // recuperação: a descida
    'P 460 p 430 h 400 b 420 g170 210 g170 460 j 460 t 420 b 420 k 420 g180 460 d240 660', // clímax, primeira parte: tudo o que o jogo ensinou
    'P 420 h 420 [ 400 b 420 h 430 b 430 ] 400 g180 [ 420 k 440 ] 420 g170 [ 400 h 420 b 440 ] 460', // clímax, segunda parte: o chão some atrás dele
    's620 1250', // o grande salto
    'h 460 b 460 h 900', // e um último pedaço de papel
  ].join(' '),
  bilhetes: [
    [4, 'última folha'],
    [204, 'alguém já esteve aqui'],
    [340, 'está acabando o papel'],
    [520, 'há luz lá embaixo'],
  ],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 80 }], [{ tipo: 'precisao', min: 90 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'sobrevivente', nome: '4 trechos rasgados sem errar', condicoes: [{ tipo: 'rasgos', min: 4 }] },
    { id: 'onze-perfeitos', nome: '11 PERFEITOS seguidos', condicoes: [{ tipo: 'perfeitos-seguidos', min: 11 }] },
    { id: 'sem-erros', nome: 'Chegue ao fim sem errar', condicoes: [{ tipo: 'sem-erros' }] },
  ],
  desbloqueio: [{ fase: 'caderno-5-fase-04' }],
};
