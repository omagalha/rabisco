import type { Fase } from '../tipos';
// Domínio do caderno. Nenhuma peça nova; o que cobra é ler qual vem a seguir.
export const FASE_05: Fase = {
  id: 'caderno-2-fase-05', revisao: 1, nome: 'Sem Limites', mundo: 'caderno-2', ordem: 5, dificuldade: 5, distancia: 401, trilha: 'rabisco', temas: ['projeto', 'planta', 'projeto'], final: true,
  borracha: { erro: 135, escapa: 215, climax: { de: .7, ate: .95, longe: 280 } },
  percurso: [
    '750 h 480 m280 500 f280 560 w140 480 d280 640', // introdução: uma de cada
    'P 460 g160 210 g160 480 m300 460 b 460 f300 520 k 460 w180 440 d360 640', // desenvolvimento
    'm260 420 m280 440 f320 500 g170 480 h 420 m320 460 t 440 d400 680', // variação: duas molas emendadas numa dobra
    'b 940', // recuperação
    'P 420 w160 420 f300 460 b 420 m300 440 g170 210 g170 460 f340 500 t 420 w200 420 m340 460 k 420 g180 480 d400 640 f380 940', // clímax: do rodapé até sair pela borda do projeto
  ].join(' '),
  bilhetes: [
    [4, 'ele não deveria conseguir sair da página'],
    [165, '~folha 5 de 5~ falta uma'],
    [304, 'há uma porta entre os desenhos'],
  ],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 80 }], [{ tipo: 'precisao', min: 90 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'dez-perfeitos', nome: '10 PERFEITOS seguidos', condicoes: [{ tipo: 'perfeitos-seguidos', min: 10 }] },
    { id: 'flow-maximo', nome: '18 segundos em Flow Máximo', condicoes: [{ tipo: 'flow-maximo', segundos: 18 }] },
    { id: 'sem-erros', nome: 'Chegue ao fim sem errar', condicoes: [{ tipo: 'sem-erros' }] },
  ],
  desbloqueio: [{ fase: 'caderno-2-fase-04' }],
};
