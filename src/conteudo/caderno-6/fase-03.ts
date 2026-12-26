import type { Fase } from '../tipos';
// O grampo chega à campanha: agarrar, balançar e soltar no arco vermelho.
export const FASE_03: Fase = {
  id: 'caderno-6-fase-03', revisao: 1, nome: 'Pendurado no Traço', mundo: 'caderno-6', ordem: 3, dificuldade: 3, distancia: 304, trilha: 'rabisco', temas: ['isometrica', 'impossivel'],
  percurso: [
    '900 n340 1100 n340 900', // introdução: um grampo, chão de sobra, outro grampo
    'h 560 n360 760 b 540 n360 900', // desenvolvimento: chega nele vindo de outra manobra
    'P 560 n350 460 n350 820', // variação: o primeiro par
    'k 480 h 460 b 620', // respiro
    'w140 520 n380 700 d200 700', // variação: um grampo no alto, com queda depois
    'n380 420 n380 420 n400 900', // clímax: três em sequência
    'h 480 b 900', // final
  ].join(' '),
  bilhetes: [
    [4, '↑ agarra, ↑ solta'],
  ],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 80 }], [{ tipo: 'precisao', min: 90 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'todos-grampos', nome: 'Todos os grampos sem errar', condicoes: [{ tipo: 'todas', pecas: ['grampo'], nome: 'os grampos' }] },
    { id: 'cinco-seguidos', nome: '5 PERFEITOS seguidos', condicoes: [{ tipo: 'perfeitos-seguidos', min: 5 }] },
    { id: 'combo-16', nome: 'Combo de 16', condicoes: [{ tipo: 'combo', min: 16 }] },
  ],
  desbloqueio: [{ fase: 'caderno-6-fase-02' }],
};
