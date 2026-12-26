import type { Fase } from '../tipos';
// A fase mais rápida do jogo. Sem Supercorrida: a velocidade é toda sua.
export const FASE_08: Fase = {
  id: 'caderno-7-fase-08', revisao: 1, nome: 'Linha do Horizonte', mundo: 'caderno-7', ordem: 8, dificuldade: 5, distancia: 466, trilha: 'rabisco', temas: ['noturna', 'poente', 'noturna'], velocidade: 1.08,
  percurso: [
    '800 h 450 b 450 h 450 g170 450 k 460', // introdução: já em ritmo alto
    'r360 620 t 450 b 450 n400 470 g180 600', // desenvolvimento
    'P 480 w150 450 h 440 r370 640 b 440 h 440 b 450 p 520', // variação
    'b 720', // respiro curto
    'x250 450 r370 660 n420 480 b 450 g180 200 g170 620', // momento: parede, folha, grampo, sem quebrar o passo
    'P 460 h 430 b 430 k 440 t 440 b 430 h 430 g180 450 r360 580 r360 920 n420 900', // clímax: onze manobras
    'h 900', // final
  ].join(' '),
  bilhetes: [
    [218, 'não olhe para os lados'],
  ],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 80 }], [{ tipo: 'precisao', min: 90 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'combo-34', nome: 'Combo de 34', condicoes: [{ tipo: 'combo', min: 34 }] },
    { id: 'flow-28', nome: '28 segundos em Flow Máximo', condicoes: [{ tipo: 'flow-maximo', segundos: 28 }] },
    { id: 'sem-erros', nome: 'Chegue ao fim sem errar', condicoes: [{ tipo: 'sem-erros' }] },
  ],
  desbloqueio: [{ fase: 'caderno-7-fase-07' }],
};
