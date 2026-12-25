import type { Fase } from '../tipos';
// Precisão: réguas que se movem, lápis que rolam e ilhas de papel recortado.
export const FASE_03: Fase = {
  id: 'caderno-4-fase-03', revisao: 1, nome: 'Entre Recortes', mundo: 'caderno-4', ordem: 3, dificuldade: 4, distancia: 323, trilha: 'rabisco', temas: ['recortes', 'origami', 'recortes'],
  borracha: { erro: 128, climax: { de: .6, ate: .9, longe: 295 } },
  percurso: [
    '800 j 560 g160 210 g160 560 l 560', // introdução: tudo o que se mexe
    'p 480 g150 200 g160 200 g150 520 b 440 j 500 k 440 l 540', // desenvolvimento: três ilhas entre dois recortes
    'P 520 w130 460 p 460 l 480 g170 480 j 500 d260 640', // variação: a mesma tesoura, um andar acima
    'h 960', // recuperação
    'P 540 p 430 b 420 g160 200 g170 470 l 460 h 400 j 470 t 420 g150 200 g160 200 g160 520 p 430 b 600', // clímax: ilha, régua, ilha
  ].join(' '),
  bilhetes: [
    [4, 'cuidado com a tesoura'],
    [156, 'corte na linha'],
  ],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 81 }], [{ tipo: 'precisao', min: 91 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'todas-as-reguas', nome: 'Acerte todas as réguas móveis', condicoes: [{ tipo: 'todas', pecas: ['regua-desce', 'regua-sobe'], nome: 'réguas móveis' }] },
    { id: 'cinco-precisos', nome: '5 × Precision Jump', condicoes: [{ tipo: 'manobra', manobra: 'precision', min: 5 }] },
    { id: 'combo-vinte', nome: 'Combo de 24', condicoes: [{ tipo: 'combo', min: 24 }] },
  ],
  desbloqueio: [{ fase: 'caderno-4-fase-02' }],
};
