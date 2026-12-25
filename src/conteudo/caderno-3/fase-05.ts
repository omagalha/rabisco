import type { Fase } from '../tipos';
// Domínio do caderno. Cada quadro tem um ritmo; o último corre até a moldura.
export const FASE_05: Fase = {
  id: 'caderno-3-fase-05', revisao: 1, nome: 'Fim do Capítulo', mundo: 'caderno-3', ordem: 5, dificuldade: 5, distancia: 416, trilha: 'rabisco', temas: ['gibi', 'quadrinhos', 'gibi', 'quadrinhos'], final: true,
  borracha: { erro: 140, escapa: 215, climax: { de: .7, ate: .95, longe: 280 } },
  percurso: [
    '800 k 460 p 460 h 430 l 510 t 430 p 500', // introdução
    'P 500 w140 450 j 480 p 440 g160 210 g170 470 l 480 b 440 d240 620', // desenvolvimento: um quadro por andar
    'P 460 p 440 p 440 b 410 j 450 k 400 l 450 g180 430 p 420 h 400 b 560', // variação: o quadro mais rápido do livro
    'w120 940', // recuperação
    'P 420 p 390 h 380 l 420 w160 410 p 400 j 430 b 400 g170 210 g180 440 t 390 p 390 l 430 k 390 g180 430 d260 600 j 440 p 400 b 940', // clímax: corre até a moldura do último quadrinho
  ].join(' '),
  bilhetes: [
    [4, 'última cena: apagar novamente'],
    [150, 'quem desenha isto não olha para mim'],
    [326, 'só mais um quadro'],
  ],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 80 }], [{ tipo: 'precisao', min: 90 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'doze-perfeitos', nome: '11 PERFEITOS seguidos', condicoes: [{ tipo: 'perfeitos-seguidos', min: 11 }] },
    { id: 'flow-maximo', nome: '22 segundos em Flow Máximo', condicoes: [{ tipo: 'flow-maximo', segundos: 22 }] },
    { id: 'sem-erros', nome: 'Chegue ao fim sem errar', condicoes: [{ tipo: 'sem-erros' }] },
  ],
  desbloqueio: [{ fase: 'caderno-3-fase-04' }],
};
