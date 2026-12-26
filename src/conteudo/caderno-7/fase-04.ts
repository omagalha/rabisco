import type { Fase } from '../tipos';
// O chão se rasga entre uma descida e outra. Não dá para parar.
export const FASE_04: Fase = {
  id: 'caderno-7-fase-04', revisao: 1, nome: 'Folhas Soltas', mundo: 'caderno-7', ordem: 4, dificuldade: 4, distancia: 431, trilha: 'rabisco', temas: ['noturna', 'poente', 'noturna'],
  percurso: [
    '800 [ 520 h 480 ] 460 r340 700', // introdução: papel rasgado, depois a folha que desce
    'h 460 [ 460 b 440 h 440 ] 460 g170 480 r360 760', // desenvolvimento
    'P 480 p 460 b 460 w150 460 [ 440 h 440 b 440 ] 460 n360 640', // variação: no alto, com um grampo na saída
    'b 680', // respiro
    'P 460 r350 520 [ 420 k 440 b 460 ] 460 g160 480 r350 520 [ 420 h 420 b 440 ] 480', // clímax: descida, rasgo, descida, rasgo
    'n380 480 r360 1000 h 900', // final: o último embalo
  ].join(' '),
  bilhetes: [
    [231, 'segura firme'],
  ],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 80 }], [{ tipo: 'precisao', min: 90 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'quatro-rasgos', nome: '4 trechos rasgados sem errar', condicoes: [{ tipo: 'rasgos', min: 4 }] },
    { id: 'nove-seguidos', nome: '9 PERFEITOS seguidos', condicoes: [{ tipo: 'perfeitos-seguidos', min: 9 }] },
    { id: 'sem-erros', nome: 'Chegue ao fim sem errar', condicoes: [{ tipo: 'sem-erros' }] },
  ],
  desbloqueio: [{ fase: 'caderno-7-fase-03' }],
};
