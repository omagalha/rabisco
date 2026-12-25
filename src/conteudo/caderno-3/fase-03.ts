import type { Fase } from '../tipos';
// Réguas móveis. Todas param antes de ele chegar: é leitura, não adivinhação.
export const FASE_03: Fase = {
  id: 'caderno-3-fase-03', revisao: 1, nome: 'Entre as Réguas', mundo: 'caderno-3', ordem: 3, dificuldade: 4, distancia: 343, trilha: 'rabisco', temas: ['quadrinhos', 'gibi', 'quadrinhos'],
  borracha: { erro: 125 },
  percurso: [
    '1060 j 760 l 700 l 660 j 680', // introdução: embaixo, em cima, em cima, embaixo
    'h 540 l 540 k 540 j 560 g170 540 b 580', // desenvolvimento: régua entre peças paradas
    'P 640 l 500 j 500 l 500 l 460 g170 600', // variação: quatro réguas no mesmo quadro
    'g160 960', // recuperação
    'P 640 j 470 l 470 b 440 j 470 h 440 g180 470 l 470 j 460 t 440 l 460 g170 480 j 660', // clímax
  ].join(' '),
  bilhetes: [
    [4, 'medindo onde ele vai pisar'],
    [170, '~cai aqui~ passa por baixo'],
  ],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 81 }], [{ tipo: 'precisao', min: 91 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'reguas', nome: 'Passe por todas as réguas móveis sem bater', condicoes: [{ tipo: 'concluir' }, { tipo: 'todas', pecas: ['regua-desce', 'regua-sobe'], nome: 'réguas móveis' }] },
    { id: 'combo', nome: 'Combo de 20', condicoes: [{ tipo: 'combo', min: 20 }] },
    { id: 'sem-erros', nome: 'Chegue ao fim sem errar', condicoes: [{ tipo: 'sem-erros' }] },
  ],
  desbloqueio: [{ fase: 'caderno-3-fase-02' }],
};
