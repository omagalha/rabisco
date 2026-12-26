import type { Fase } from '../tipos';
// Velocidade. Peças simples, espaço curto, e o vento empurrando.
export const FASE_02: Fase = {
  id: 'caderno-7-fase-02', revisao: 1, nome: 'Vento a Favor', mundo: 'caderno-7', ordem: 2, dificuldade: 3, distancia: 376, trilha: 'rabisco', temas: ['noturna', 'poente', 'noturna'], velocidade: 1.06,
  percurso: [
    '800 h 460 b 460 h 460 k 560', // introdução: compasso firme
    'r340 620 h 440 b 440 g170 620', // desenvolvimento: o embalo da folha entra no compasso
    'P 480 r360 560 b 440 h 420 h 440 b 640', // variação: só cima e baixo
    'w140 420 x230 460 r360 540 g170 200 g160 500 h 440 r380 760', // momento: sobe para ter de onde descer
    'P 460 b 420 h 420 t 430 b 420 k 440 g180 460 r380 1000', // clímax: seis manobras e a descida mais longa
    'h 900', // final
  ].join(' '),
  bilhetes: [
    [3, 'o vento é a favor'],
  ],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 80 }], [{ tipo: 'precisao', min: 90 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'combo-26', nome: 'Combo de 26', condicoes: [{ tipo: 'combo', min: 26 }] },
    { id: 'flow-18', nome: '18 segundos em Flow Máximo', condicoes: [{ tipo: 'flow-maximo', segundos: 18 }] },
    { id: 'oito-seguidos', nome: '8 PERFEITOS seguidos', condicoes: [{ tipo: 'perfeitos-seguidos', min: 8 }] },
  ],
  desbloqueio: [{ fase: 'caderno-7-fase-01' }],
};
