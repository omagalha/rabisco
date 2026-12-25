import type { Fase } from '../tipos';
// Mais vazio do que papel. A beirada é a última chance, e ela existe.
export const FASE_02: Fase = {
  id: 'caderno-5-fase-02', revisao: 1, nome: 'Sem Chão', mundo: 'caderno-5', ordem: 2, dificuldade: 4, distancia: 403, trilha: 'rabisco', temas: ['rasgada', 'grafite', 'rasgada'],
  borracha: { erro: 126, escapa: 215, climax: { de: .62, ate: .92, longe: 300 } },
  percurso: [
    '800 g180 560 g190 560 g200 600', // introdução: três rasgos, cada um maior
    'h 460 g180 210 g170 480 g200 460 b 440 g190 500 w140 480 g180 480 d220 660', // desenvolvimento: ilhas no vazio
    'P 520 g200 440 k 440 g190 210 g180 480 f300 560 g200 620', // variação: a dobra joga para o outro lado
    'b 720 s600 1200', // momento: o rasgo que atravessa a folha inteira
    'P 460 g190 210 g180 460 h 420 g200 440 g190 460 b 430 g200 210 g180 480 w130 460 g190 480 d260 660 h 600', // clímax: quase não há onde pisar
  ].join(' '),
  bilhetes: [
    [4, 'segure na beirada'],
    [182, 'não olhe para baixo'],
  ],
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 80 }], [{ tipo: 'precisao', min: 90 }, { tipo: 'sem-erros' }]],
  desafios: [
    { id: 'atravessou', nome: 'Atravesse o precipício sem se pendurar', condicoes: [{ tipo: 'travessias', min: 1 }] },
    { id: 'sem-cair', nome: 'Acerte todos os buracos', condicoes: [{ tipo: 'todas', pecas: ['buraco'], nome: 'buracos' }] },
    { id: 'perfeitos', nome: '18 PERFEITOS', condicoes: [{ tipo: 'perfeitos', min: 18 }] },
  ],
  desbloqueio: [{ fase: 'caderno-5-fase-01' }],
};
