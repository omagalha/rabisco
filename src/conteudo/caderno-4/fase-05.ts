import type { Fase } from '../tipos';
// Tudo o que o caderno ensinou, até a margem picotada.
export const FASE_05: Fase = {
  id: 'caderno-4-fase-05', revisao: 1, nome: 'Além da Dobra', mundo: 'caderno-4', ordem: 5, dificuldade: 5, distancia: 505, trilha: 'rabisco', temas: ['recortes', 'origami', 'recortes', 'origami'], final: true,
  borracha: { erro: 134, escapa: 215, climax: { de: .7, ate: .95, longe: 285 } },
  percurso: [
    '800 f280 540 t 430 b 500 m270 500 w130 460 g160 200 g160 560', // introdução: dobra, vault, régua; mola, parede, ilha
    'd280 660 p 460 j 500 k 440 b 620', // desenvolvimento: de volta ao chão que se mexe
    's580 1150', // variação: o vão no meio da página
    'P 480 l 520 h 420 p 450 f300 520 b 440 w150 460 l 500 d240 660', // o trecho mais denso
    'k 980', // recuperação
    'P 460 p 430 h 400 b 420 g170 200 g170 470 m280 480 w150 480 k 430 b 620', // clímax
    'c680 1300', // a travessia que sai da dobra
    'P 420 h 420 t 420 b 460 f300 560 p 460 h 900', // até a margem
  ].join(' '),
  bilhetes: [
    [4, 'recorte na linha pontilhada'],
    [300, 'já quase não é desenho'],
    [438, 'a margem é logo ali'],
  ],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 80 }], [{ tipo: 'precisao', min: 90 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'travessia-perfeita', nome: 'Uma travessia perfeita', condicoes: [{ tipo: 'travessias-perfeitas', min: 1 }] },
    { id: 'dez-perfeitos', nome: '10 PERFEITOS seguidos', condicoes: [{ tipo: 'perfeitos-seguidos', min: 10 }] },
    { id: 'sem-erros', nome: 'Chegue ao fim sem errar', condicoes: [{ tipo: 'sem-erros' }] },
  ],
  desbloqueio: [{ fase: 'caderno-4-fase-04' }],
};
