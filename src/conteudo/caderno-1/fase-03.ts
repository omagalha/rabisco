import type { Fase } from '../tipos';
// Saltos e plataformas. Sai da margem do caderno e desce pela planta: buracos em cadeia e quedas que pedem rolamento.
export const FASE_03: Fase = {
  id: 'caderno-1-fase-03', revisao: 1, nome: 'Fora da Margem', mundo: 'caderno-1', ordem: 3, dificuldade: 3, distancia: 275, trilha: 'rabisco', temas: ['escolar', 'planta'],
  percurso: [
    '750 g120 680 g140 660',                                   // introdução: um buraco de cada vez
    'g150 230 g150 640 d160 660',                              // desenvolvimento: primeira plataforma curta, primeira queda
    'h 560 g160 220 g140 220 g160 620',                        // três saltos, três plataformas
    'P 420 d190 640 w110 480 g170 560 d200 680',               // variação: a planta desce em degraus
    '260 w110 460 b 900',                                      // recuperação: um degrau acima e pista livre
    'g170 210 g170 210 g160 560 d230 660 h 520 g190 560 k 460 g180 200 g170 200 g180 620', // desafio final: duas travessias com uma queda no meio
  ].join(' '),
  bilhetes: [[4, 'a margem é só uma linha'], [62, 'escorregou? segura!'], [148, 'alguém desenhou isto antes'], [236, 'não olha para baixo']],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 81 }], [{ tipo: 'precisao', min: 90 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'segura', nome: 'Escorregue, segure a beirada e chegue ao fim', condicoes: [{ tipo: 'concluir' }, { tipo: 'resgates', min: 1 }] },
    { id: 'precision', nome: '5 Precision Jumps na mesma corrida', condicoes: [{ tipo: 'manobra', manobra: 'precision', min: 5 }] },
    { id: 'sem-erros', nome: 'Chegue ao fim sem errar', condicoes: [{ tipo: 'sem-erros' }] },
  ],
  desbloqueio: [{ fase: 'caderno-1-fase-02' }],
};
