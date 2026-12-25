import type { Fase } from '../tipos';
// Rampas e molas: o papel empurra, e ele aprende a confiar no empurrão.
export const FASE_01: Fase = {
  id: 'caderno-4-fase-01', revisao: 1, nome: 'A Primeira Dobra', mundo: 'caderno-4', ordem: 1, dificuldade: 3, distancia: 318, trilha: 'rabisco', temas: ['origami', 'recortes', 'origami'],
  borracha: { erro: 118, climax: { de: .62, ate: .9, longe: 310 } },
  percurso: [
    '800 f260 700 m250 640 h 520 f280 660', // introdução: uma dobra, uma mola, outra dobra
    'P 520 m270 520 b 460 f300 520 t 440 b 500 m250 480 d240 640', // desenvolvimento: da dobra para o Dash Vault e daí para baixo da régua
    'w130 480 m260 480 g150 200 g150 600', // variação: a mola joga no alto, e o alto tem buracos
    'h 940', // recuperação
    'P 520 f320 520 m280 480 w140 460 b 440 f290 500 d300 660 k 460 m240 480 d260 640 h 620', // clímax: três impulsos seguidos e a descida inteira
  ].join(' '),
  bilhetes: [
    [4, 'dobre aqui'],
    [186, 'o papel guarda força'],
  ],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 80 }], [{ tipo: 'precisao', min: 90 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'sem-errar-dobras', nome: 'Acerte todas as dobras e molas', condicoes: [{ tipo: 'todas', pecas: ['pagina-dobrada', 'mola'], nome: 'dobras e molas' }] },
    { id: 'tres-vaults', nome: '3 tipos de vault', condicoes: [{ tipo: 'vaults', min: 3 }] },
    { id: 'oito-perfeitos', nome: '8 PERFEITOS seguidos', condicoes: [{ tipo: 'perfeitos-seguidos', min: 8 }] },
  ],
  desbloqueio: [],
};
