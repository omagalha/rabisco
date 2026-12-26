// Temas e trilhas que existem de verdade. O índice de cada tema é o mesmo em THEMES (render.ts) e CAMADAS (cenario.ts).
export const TEMAS = {
  escolar: { indice: 0, nome: 'Caderno escolar', arte: 'caderno.webp' },
  planta: { indice: 1, nome: 'Planta arquitetônica', arte: 'planta.webp' },
  quadrinhos: { indice: 2, nome: 'Quadrinhos', arte: 'quadrinhos.webp' },
  projeto: { indice: 3, nome: 'Prancha de projeto', arte: 'planta.webp' },
  gibi: { indice: 4, nome: 'Gibi antigo', arte: 'quadrinhos.webp' },
  // Desenhados só por código: não têm atlas próprio. Dois papéis por caderno, para a página virada também mudar de cor
  origami: { indice: 5, nome: 'Origami', arte: '' },
  recortes: { indice: 6, nome: 'Colagem de recortes', arte: '' },
  rasgada: { indice: 7, nome: 'Página rasgada', arte: '' },
  grafite: { indice: 8, nome: 'Folha velha de grafite', arte: '' },
  isometrica: { indice: 9, nome: 'Papel isométrico', arte: '' },
  impossivel: { indice: 10, nome: 'Geometria impossível', arte: '' },
  poente: { indice: 11, nome: 'Mapa ao poente', arte: '' },
  noturna: { indice: 12, nome: 'Mapa noturno', arte: '' },
} as const;
export type TemaId = keyof typeof TEMAS;
export const TRILHAS = { rabisco: 'Trilha gerada por código, que cresce com o Flow (audio.ts)' } as const;
export type TrilhaId = keyof typeof TRILHAS;
