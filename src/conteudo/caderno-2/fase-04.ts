import type { Fase } from '../tipos';
// Rampas e grandes saltos. Dobra é longe, plataforma curta é perto: a graça é trocar de uma para a outra.
export const FASE_04: Fase = {
  id: 'caderno-2-fase-04', revisao: 1, nome: 'Quebrando a Geometria', mundo: 'caderno-2', ordem: 4, dificuldade: 4, distancia: 319, trilha: 'rabisco', temas: ['projeto', 'planta'],
  borracha: { erro: 115 },
  percurso: [
    '760 f260 720 f300 660 h 580', // introdução: duas dobras, a segunda maior
    'f280 600 g160 220 g150 500 f320 600 k 480 g150 210 g160 540', // desenvolvimento: salto longo contra salto de precisão
    'P 500 f240 460 f260 460 b 440 f300 680', // variação: três dobras em sequência
    'd200 980', // recuperação
    'f340 540 w140 500 f320 540 g170 210 g160 480 f360 580 h 480 g160 210 g150 520 f380 800', // clímax: a última atravessa quase meia folha
  ].join(' '),
  bilhetes: [
    [4, 'linha reta é só sugestão'],
    [144, 'as regras também são desenhadas'],
  ],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 80 }], [{ tipo: 'precisao', min: 90 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'dobras', nome: 'Acerte todas as páginas dobradas', condicoes: [{ tipo: 'concluir' }, { tipo: 'todas', pecas: ['pagina-dobrada'], nome: 'dobras' }] },
    { id: 'precision', nome: '4 Precision Jumps na mesma corrida', condicoes: [{ tipo: 'manobra', manobra: 'precision', min: 4 }] },
    { id: 'sem-erros', nome: 'Chegue ao fim sem errar', condicoes: [{ tipo: 'sem-erros' }] },
  ],
  desbloqueio: [{ fase: 'caderno-2-fase-03' }],
};
