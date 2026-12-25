import { TIPOS, type Kind } from './obstaculos';
import type { Borracha } from './regras';
export type { Kind };
// Pista escrita em texto, lida da esquerda para a direita:
//   600 = corre 600   h, k, t, b = peças do catálogo   gN, wN, dN = buraco, parede e queda com a medida N   P = nova página
// Este arquivo só monta a geometria. O que cada peça é está em obstaculos.ts; as fases estão em conteudo/.
export interface Floor { x0: number; x1: number; y: number }
export interface Obs { kind: Kind; x0: number; x1: number; y: number; h: number; done: boolean; perfect: boolean; fino: boolean; hit: number; hint: string }
export interface Level { floors: Floor[]; obs: Obs[]; boxes: Obs[]; bars: Obs[]; pages: number[]; temas: number[]; end: number; bilhetes: { x: number; y: number; s: string }[]; final: boolean }
// O que o motor precisa saber para rodar uma corrida. Só isto: nome, mundo, estrelas e desbloqueio não chegam aqui.
export interface Pista { percurso: string; temas?: readonly number[]; velocidade?: number; borracha?: Partial<Borracha> | false; bilhetes?: readonly (readonly [number, string])[]; final?: boolean }

const POR_SINAL = new Map(TIPOS.map(t => [t.sinal, t]));
export const pecas = (percurso: string) => percurso.trim().split(/\s+/);
// Uma peça do texto: obstáculo, distância livre ou virada de página. null = não reconhecida
export function le(tk: string): { tipo: (typeof TIPOS)[number]; n: number } | { corre: number } | 'pagina' | null {
  if (tk === 'P') return 'pagina'; if (/^\d+(\.\d+)?$/.test(tk)) return { corre: +tk };
  const t = POR_SINAL.get(tk[0]), n = tk.slice(1); if (!t || (t.medida ? !/^\d+(\.\d+)?$/.test(n) : n !== '')) return null; return { tipo: t, n: +n };
}

export function buildLevel(pista: Pista): Level {
  let x = 0, y = 0;
  const floors: Floor[] = [{ x0: -1200, x1: 0, y: 0 }], obs: Obs[] = [], pages = [-1200], seen = new Set<Kind>();
  for (const tk of pecas(pista.percurso)) {
    const q = le(tk); if (!q) throw new Error(`peça desconhecida na pista: "${tk}"`);
    if (q === 'pagina') pages.push(x);
    else if ('corre' in q) x += q.corre;
    else {
      const { familia: kind, largura, altura, dica } = q.tipo, w = kind === 'g' ? q.n : largura, h = kind === 'w' || kind === 'd' ? q.n : altura;
      obs.push({ kind, x0: x, x1: x + w, y, h, done: false, perfect: false, fino: false, hit: 0, hint: seen.has(kind) ? '' : dica }); seen.add(kind); x += w;
      if (kind === 'w') y += q.n; else if (kind === 'd') y -= q.n;
      if (kind === 'g' || kind === 'w' || kind === 'd') floors.push({ x0: x, x1: x, y });
    }
    floors[floors.length - 1].x1 = x;
  }
  floors[floors.length - 1].x1 = x + 3000;
  const chao = (q: number) => floors.reduce((a, f) => f.x0 <= q ? f.y : a, 0);
  return { final: !!pista.final, bilhetes: (pista.bilhetes ?? []).map(([m, s]) => ({ x: m * 60, y: chao(m * 60), s })), floors, obs, boxes: obs.filter(o => o.kind === 'h'), bars: obs.filter(o => o.kind === 'b'), pages, temas: pages.map((_, i) => pista.temas?.[i] ?? pista.temas?.[pista.temas.length - 1] ?? Math.min(i, 2)), end: x };
}
