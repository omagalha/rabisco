import type { Fase } from '../tipos';
// Plataformas elevadas e grandes saltos: sobe de andar em andar e desce de uma vez.
export const FASE_04: Fase = {
  id: 'caderno-4-fase-04', revisao: 1, nome: 'Mais Alto que o Papel', mundo: 'caderno-4', ordem: 4, dificuldade: 4, distancia: 360, trilha: 'rabisco', temas: ['origami', 'recortes', 'origami'],
  borracha: { erro: 130, climax: { de: .62, ate: .92, longe: 300 } },
  percurso: [
    '800 w120 500 m270 520 w140 640', // introdução: subindo
    'a400 1150', // o primeiro salto para cima
    'P 460 m260 470 w140 430 g170 200 g170 480 b 430 f290 520', // desenvolvimento: mola, Wall Run e Precision Jump sem pôr o pé no chão de baixo
    'd320 1000', // recuperação: uma queda longa e papel livre
    'P 440 w170 440 h 410 b 410 g190 460 p 430 w150 620', // outra vez para o alto
    'c640 1250', // clímax: o salto descendente, com o rolamento do outro lado
    'k 420 b 410 p 430 m280 500 g170 470 d280 640 h 600', // a última descida
  ].join(' '),
  desenhista: [164, 'Todo desenho tem um destino.'],
  bilhetes: [
    [4, 'lá de cima dá para ver a margem'],
    [188, 'ninguém dobrou esta parte'],
  ],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 81 }], [{ tipo: 'precisao', min: 91 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'role-do-outro-lado', nome: 'Role ao cair do outro lado', condicoes: [{ tipo: 'rolamentos', min: 1 }] },
    { id: 'impulso-maximo', nome: 'Atravesse no impulso máximo', condicoes: [{ tipo: 'impulso-maximo' }] },
    { id: 'molas-e-paredes', nome: 'Acerte todas as molas e paredes', condicoes: [{ tipo: 'todas', pecas: ['mola', 'parede'], nome: 'molas e paredes' }] },
  ],
  desbloqueio: [{ fase: 'caderno-4-fase-03' }],
};
