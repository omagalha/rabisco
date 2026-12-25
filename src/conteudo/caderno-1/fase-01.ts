import type { Fase } from '../tipos';
export const FASE_01: Fase = {
  id: 'caderno-1-fase-01', revisao: 1,
  nome: 'O Primeiro Rabisco', mundo: 'caderno-1', ordem: 1, dificuldade: 2, distancia: 482, tutorial: true, trilha: 'rabisco',
  temas: ['escolar', 'planta', 'quadrinhos'],
  percurso: `
750 h 680 b 690 g150 690 w120 740 d180 720 k 540 b 520 g160 550 h 480 w160 580 t 500 d190 650 b 440 g160 510
P 390 b 400 k 440 w130 440 b 420 d190 520 g190 440 h 400 t 430 w180 400 g170 450 d220 550 b 400 g160 190 g160 190 g150 500 w140 430 k 410 d200 530
P 340 h 360 b 360 g200 400 t 370 w190 380 d190 580 k 380 g200 400 b 360 h 360 w140 370 w150 390 g150 190 g160 420 d250 620 t 340 b 340 k 370 g170 190 g190 320`,
  objetivos: [{ tipo: 'concluir' }],
  estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'concluir' }, { tipo: 'precisao', min: 80 }], [{ tipo: 'sem-erros' }, { tipo: 'precisao', min: 90 }]],
  desafios: [
    { id: 'por-um-triz', nome: 'Escape do bote da borracha', condicoes: [{ tipo: 'fugas', min: 1 }] },
    { id: 'combo-trinta', nome: 'Combo de 30', condicoes: [{ tipo: 'combo', min: 30 }] },
    { id: 'flow-maximo', nome: '10 segundos em Flow Máximo', condicoes: [{ tipo: 'flow-maximo', segundos: 10 }] },
  ],
  desbloqueio: [],
};
