// Temas e trilhas que existem de verdade. O índice de cada tema é o mesmo em THEMES (render.ts) e CAMADAS (cenario.ts).
export const TEMAS = {
  escolar: { indice: 0, nome: 'Caderno escolar', arte: 'caderno.webp' },
  planta: { indice: 1, nome: 'Planta arquitetônica', arte: 'planta.webp' },
  quadrinhos: { indice: 2, nome: 'Quadrinhos', arte: 'quadrinhos.webp' },
} as const;
export type TemaId = keyof typeof TEMAS;
export const TRILHAS = { rabisco: 'Trilha gerada por código, que cresce com o Flow (audio.ts)' } as const;
export type TrilhaId = keyof typeof TRILHAS;
