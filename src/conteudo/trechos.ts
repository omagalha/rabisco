// Trechos reutilizáveis. Na pista, @vaults insere o trecho e @vaults*3 repete três vezes.
// Regra: todo trecho começa e termina com corrida livre, para poder encostar em qualquer outro.
export interface Trecho { nome: string; percurso: string; dificuldade: 1 | 2 | 3 | 4 | 5 }
export const TRECHOS: Record<string, Trecho> = {
  livre: { nome: 'Corrida livre', dificuldade: 1, percurso: '600' },
  vaults: { nome: 'Sequência de vaults', dificuldade: 2, percurso: '300 h 460 k 460 t 300' },
  escalada: { nome: 'Escalada', dificuldade: 2, percurso: '300 w120 460 w160 480 d190 360' },
  travessia: { nome: 'Travessia entre plataformas', dificuldade: 3, percurso: '300 g160 190 g160 190 g150 380' },
  rolamento: { nome: 'Queda com rolamento', dificuldade: 2, percurso: '300 w140 480 d200 420' },
  deslize: { nome: 'Sequência de deslizamentos', dificuldade: 2, percurso: '300 b 400 b 400 b 300' },
  misto: { nome: 'Misto de alta dificuldade', dificuldade: 5, percurso: '200 h 360 b 360 g200 400 t 370 w190 380 d190 440' },
};
export function expande(percurso: string): string {
  return percurso.trim().split(/\s+/).map(tk => { const m = /^@([\w-]+)(?:\*(\d+))?$/.exec(tk); if (!m) return tk; const t = TRECHOS[m[1]]; if (!t) throw new Error(`trecho desconhecido: ${tk}`); return Array(Math.min(50, +(m[2] ?? 1))).fill(t.percurso).join(' '); }).join(' ');
}
