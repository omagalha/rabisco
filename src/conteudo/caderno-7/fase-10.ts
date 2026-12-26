import type { Fase } from '../tipos';
// A última margem. Os sete cadernos numa corrida só, e o maior salto da campanha.
export const FASE_10: Fase = {
  id: 'caderno-7-fase-10', revisao: 1, nome: 'Além das Margens', mundo: 'caderno-7', ordem: 10, dificuldade: 5, distancia: 672, trilha: 'rabisco', temas: ['noturna', 'poente', 'noturna', 'poente'], final: true,
  borracha: { climax: { de: .68, ate: .86, longe: 285 } },
  percurso: [
    '800 h 450 b 450 r360 520 g180 480 k 460 r360 640', // introdução: descendo
    'P 480 x250 440 n400 440 b 440 v480 700 d480 740', // desenvolvimento: o que aprendeu no caderno anterior
    'h 450 t 640 a480 1200', // momento: o primeiro salto, para cima
    'b 660 h 640', // respiro
    'P 460 r370 560 r370 660 [ 420 h 420 b 430 ] 440 g170 440 n400 400 n400 620', // variação: folhas, rasgo e ar
    'd360 700 l 450 j 460 b 620', // recuperação
    'P 450 k 430 x250 400 v560 440 b 430 r360 560 r360 1000 g170 240 g170 460 d400 780 h 430 b 700', // clímax: sobe tudo, desce tudo
    's680 1300', // o grande salto
    'h 460 b 460 h 900', // final: um último pedaço de papel
  ].join(' '),
  bilhetes: [
    [3, 'daqui em diante não há linhas'],
    [242, 'alguém deixou a luz acesa'],
  ],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 80 }], [{ tipo: 'precisao', min: 90 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'catorze-seguidos', nome: '14 PERFEITOS seguidos', condicoes: [{ tipo: 'perfeitos-seguidos', min: 14 }] },
    { id: 'dois-saltos', nome: 'Atravesse 2 precipícios sem se pendurar', condicoes: [{ tipo: 'travessias', min: 2 }] },
    { id: 'sem-erros', nome: 'Chegue ao fim sem errar', condicoes: [{ tipo: 'sem-erros' }] },
  ],
  desbloqueio: [{ fase: 'caderno-7-fase-09' }],
};
