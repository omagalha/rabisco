import type { Fase } from '../tipos';
// Molas. O gesto é sempre igual; o que muda é a altura e o que espera lá em cima.
export const FASE_02: Fase = {
  id: 'caderno-2-fase-02', revisao: 1, nome: 'Além das Medidas', mundo: 'caderno-2', ordem: 2, dificuldade: 3, distancia: 299, trilha: 'rabisco', temas: ['projeto'],
  borracha: { erro: 115 },
  percurso: [
    '750 m260 620 h 520 m300 600 d320 680', // introdução: subir com a mola, descer rolando
    'm280 480 b 500 m320 500 k 480 g160 500 d360 700', // desenvolvimento: sempre algo logo depois do pouso
    'm240 440 m260 440 m280 520 g170 480 d420 760', // variação: escada de molas, uma chama a outra
    'h 940', // recuperação
    'm300 440 h 420 m340 440 b 440 g170 460 m300 440 t 420 g170 210 g160 480 d340 620 m420 720', // clímax: a última é a mais alta de todas
  ].join(' '),
  desenhista: [180, 'Esse traço não estava previsto.'],
  bilhetes: [
    [4, 'medida máxima: até aqui'],
    [96, '~altura~ não importa'],
  ],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 80 }], [{ tipo: 'precisao', min: 90 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'molas', nome: 'Acerte todas as molas', condicoes: [{ tipo: 'concluir' }, { tipo: 'todas', pecas: ['mola'], nome: 'molas' }] },
    { id: 'cinco-perfeitos', nome: '7 PERFEITOS seguidos', condicoes: [{ tipo: 'perfeitos-seguidos', min: 7 }] },
    { id: 'flow-maximo', nome: '8 segundos em Flow Máximo', condicoes: [{ tipo: 'flow-maximo', segundos: 8 }] },
  ],
  desbloqueio: [{ fase: 'caderno-2-fase-01' }],
};
