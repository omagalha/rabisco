import type { Fase } from '../tipos';
// A Supercorrida entra na campanha: um vão generoso, com o outro lado à vista, e depois mais dois.
export const FASE_02: Fase = {
  id: 'caderno-4-fase-02', revisao: 1, nome: 'Ganhe Impulso', mundo: 'caderno-4', ordem: 2, dificuldade: 3, distancia: 354, trilha: 'rabisco', temas: ['origami', 'recortes', 'origami'],
  borracha: { erro: 112, climax: { de: .66, ate: .92, longe: 310 } },
  percurso: [
    '900 h 640 s420 1250', // aprendizado: o primeiro precipício perdoa quase tudo
    'b 520 k 560 g170 620', // respiro com o que ele já sabe
    's500 1200', // desenvolvimento: agora sem dica
    'P 480 f270 560 h 500 b 560 w130 640 d200 720', // variação: dobra, régua e parede
    'k 940', // recuperação
    'P 480 h 460 b 620 s560 1150 h 480 b 640', // clímax: o maior vão do caderno até aqui
  ].join(' '),
  bilhetes: [
    [3, 'deslize → → → e ganhe impulso'],
    [84, 'pule só na beirada'],
    [256, 'daqui dá para ver o outro lado'],
  ],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 80 }], [{ tipo: 'precisao', min: 90 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'tres-travessias', nome: 'Atravesse os 3 precipícios sem se pendurar', condicoes: [{ tipo: 'travessias', min: 3 }] },
    { id: 'travessia-perfeita', nome: 'Uma travessia perfeita', condicoes: [{ tipo: 'travessias-perfeitas', min: 1 }] },
    { id: 'sem-erros', nome: 'Chegue ao fim sem errar', condicoes: [{ tipo: 'sem-erros' }] },
  ],
  desbloqueio: [{ fase: 'caderno-4-fase-01' }],
};
