import type { Fase } from '../tipos';
// O que está em cima pode estar embaixo. Réguas que mudam de ideia, molas e lápis.
export const FASE_08: Fase = {
  id: 'caderno-6-fase-08', revisao: 1, nome: 'Perspectiva Falsa', mundo: 'caderno-6', ordem: 8, dificuldade: 4, distancia: 346, trilha: 'rabisco', temas: ['impossivel', 'isometrica', 'impossivel'],
  percurso: [
    '800 l 500 j 500 l 620', // introdução: a mesma régua, dois gestos
    'm300 620 h 460 x230 560 d500 780', // desenvolvimento: sobe pela mola, sobe pela parede
    'P 480 j 440 l 440 p 480 g170 500', // variação: alterna sem aviso
    'n380 520 l 460 m360 600 b 480 d360 740', // variação: do ar para a régua
    'h 640', // respiro
    'P 460 l 430 j 430 l 430 j 460 v450 520 p 460 n400 480 m280 560 d500 640 d230 720', // clímax: tudo trocado de lugar
    'x250 460 j 440 l 900', // final
  ].join(' '),
  bilhetes: [
    [3, 'olhe duas vezes'],
  ],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 80 }], [{ tipo: 'precisao', min: 90 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'reguas', nome: 'Todas as réguas móveis sem errar', condicoes: [{ tipo: 'todas', pecas: ['regua-desce', 'regua-sobe'], nome: 'as réguas móveis' }] },
    { id: 'vaults-3', nome: '3 tipos de vault', condicoes: [{ tipo: 'combo', min: 20 }] },
    { id: 'sem-erros', nome: 'Chegue ao fim sem errar', condicoes: [{ tipo: 'sem-erros' }] },
  ],
  desbloqueio: [{ fase: 'caderno-6-fase-07' }],
};
