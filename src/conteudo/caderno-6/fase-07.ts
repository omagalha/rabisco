import type { Fase } from '../tipos';
// De grampo em grampo, até quatro sem descanso.
export const FASE_07: Fase = {
  id: 'caderno-6-fase-07', revisao: 1, nome: 'De Mão em Mão', mundo: 'caderno-6', ordem: 7, dificuldade: 4, distancia: 350, trilha: 'rabisco', temas: ['isometrica', 'impossivel', 'isometrica'],
  percurso: [
    '800 n360 420 n360 780', // introdução: já começa no ar
    'h 480 b 460 n380 380 n380 380 n380 860', // desenvolvimento: três
    'P 480 w150 440 n400 420 g170 460 n380 640 d150 620', // variação: um buraco comum no meio, para quebrar o ritmo
    'k 470 t 480 b 620', // respiro
    'n400 330 n400 330 n400 330 n420 1000', // clímax: quatro
    'P 480 l 460 h 440 x250 460 n400 480 d250 660', // segundo pico: da parede para o ar
    'b 460 h 900', // final
  ].join(' '),
  bilhetes: [
    [199, 'agora respira'],
  ],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 80 }], [{ tipo: 'precisao', min: 90 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'todos-grampos', nome: 'Todos os grampos sem errar', condicoes: [{ tipo: 'todas', pecas: ['grampo'], nome: 'os grampos' }] },
    { id: 'quinze-perfeitos', nome: '15 PERFEITOS', condicoes: [{ tipo: 'perfeitos', min: 15 }] },
    { id: 'combo-24', nome: 'Combo de 24', condicoes: [{ tipo: 'combo', min: 24 }] },
  ],
  desbloqueio: [{ fase: 'caderno-6-fase-06' }],
};
