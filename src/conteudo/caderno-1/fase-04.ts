import type { Fase } from '../tipos';
// Escaladas e perseguição. A borracha corre mais perto do começo ao fim: dá para vê-la sempre, e dois erros seguidos já apertam.
export const FASE_04: Fase = {
  id: 'caderno-1-fase-04', revisao: 1, nome: 'Sem Espaço para Errar', mundo: 'caderno-1', ordem: 4, dificuldade: 4, distancia: 289, trilha: 'rabisco', temas: ['escolar', 'quadrinhos'],
  borracha: { longe: 325, erro: 140, escapa: 215, climax: { de: .55, ate: .85, longe: 255 } },
  percurso: [
    '750 w100 640 w130 620 d210 700',                          // introdução: subir, subir, descer
    'w150 520 b 540 w140 500 b 520 d240 660',                  // desenvolvimento: parede e régua se alternam
    'g150 440 b 400 w170 460 g160 200 g150 460 d180 620',       // variação: salto, deslize, escalada
    'P 700 h 700',                                             // recuperação
    'w140 420 w120 440 b 420 g160 440 d230 600',               // duas paredes coladas
    'b 400 w160 400 b 400 g170 420 w150 390 k 380 b 380 d260 600 g160 520', // desafio final: não há duas iguais em seguida
  ].join(' '),
  desenhista: [138, 'Volte para onde foi desenhado.'],
  bilhetes: [[4, 'ela já sabe onde você está'], [89, 'sobe, sobe, sobe'], [154, 'dá para ouvir o papel gastando'], [272, 'não era para ele sair do lugar']],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 82 }], [{ tipo: 'precisao', min: 92 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'wall-run', nome: '6 Wall Runs na mesma corrida', condicoes: [{ tipo: 'manobra', manobra: 'wallrun', min: 6 }] },
    { id: 'por-um-triz', nome: 'Escape do bote da borracha', condicoes: [{ tipo: 'fugas', min: 1 }] },
    { id: 'sem-erros', nome: 'Chegue ao fim sem errar', condicoes: [{ tipo: 'sem-erros' }] },
  ],
  desbloqueio: [{ fase: 'caderno-1-fase-03' }],
};
