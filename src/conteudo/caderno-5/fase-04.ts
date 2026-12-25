import type { Fase } from '../tipos';
// A Supercorrida de verdade: quatro precipícios, os três tipos, e a borracha no meio.
export const FASE_04: Fase = {
  id: 'caderno-5-fase-04', revisao: 1, nome: 'Corra ou Caia', mundo: 'caderno-5', ordem: 4, dificuldade: 5, distancia: 500, trilha: 'rabisco', temas: ['grafite', 'rasgada', 'grafite'],
  borracha: { erro: 134, climax: { de: .7, ate: .95, longe: 290 } },
  percurso: [
    '800 h 520 b 640 s560 1150', // introdução: já começa correndo
    'k 440 p 440 h 420 b 430 w140 620', // respiro que não é respiro
    'a460 1150', // variação: o outro lado é mais alto
    'P 460 t 420 b 420 g190 210 g180 450 h 420 p 430 w170 620', // de volta ao alto, para uma corrida curta
    'c700 1350', // desenvolvimento: da parede direto para o salto descendente
    '460 b 920', // recuperação
    'P 460 p 420 h 400 l 450 [ 420 b 430 k 450 ] 410 b 420 g190 620', // clímax: o papel cede, e a pista vem logo depois
    's640 1200 h 460 b 640', // o maior precipício do jogo
  ].join(' '),
  desenhista: [330, 'O seu não deveria ser correr.'],
  bilhetes: [
    [4, '→ → → ou nada'],
    [238, 'quem para, cai'],
    [462, 'só mais um'],
  ],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 80 }], [{ tipo: 'precisao', min: 90 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'quatro-travessias', nome: 'Atravesse os 4 precipícios sem se pendurar', condicoes: [{ tipo: 'travessias', min: 4 }] },
    { id: 'duas-perfeitas', nome: '2 travessias perfeitas', condicoes: [{ tipo: 'travessias-perfeitas', min: 2 }] },
    { id: 'impulso-maximo', nome: 'Atravesse no impulso máximo', condicoes: [{ tipo: 'impulso-maximo' }] },
  ],
  desbloqueio: [{ fase: 'caderno-5-fase-03' }],
};
