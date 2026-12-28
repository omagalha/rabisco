import type { Game } from '../game';
import { chaoEm } from '../rotas';
import type { Theme } from '../render';
import type { Projeto } from './modelo';
// Enfeites: rabiscos soltos na folha. Ficam atrás do chão e das peças, mais claros que elas, e não existem para a física: o motor nem recebe esta lista.
// Cada um cabe numa caixa de 100 × 100, com o pé em y = 100
type G = CanvasRenderingContext2D;
export const ENFEITES: Record<string, { nome: string; d: string; vermelho?: string }> = {
  estrela: { nome: 'Estrela', d: 'M50 8L61 38L93 40L68 60L77 92L50 74L23 92L32 60L7 40L39 38Z' },
  nuvem: { nome: 'Nuvem', d: 'M22 72Q4 70 8 54Q12 40 27 44Q30 22 52 24Q70 26 72 42Q92 38 94 56Q94 72 76 72Z' },
  sol: { nome: 'Sol', d: 'M50 30A20 20 0 1 1 49.9 30ZM50 6V20M50 80V94M6 50H20M80 50H94M19 19L29 29M71 71L81 81M81 19L71 29M29 71L19 81' },
  lua: { nome: 'Lua', d: 'M64 10Q26 14 26 52Q28 88 68 90Q44 74 44 50Q44 26 64 10Z' },
  arvore: { nome: 'Árvore', d: 'M44 100L46 62M58 100L55 62M50 64Q18 66 20 44Q10 22 36 20Q48 2 64 18Q90 20 80 44Q84 66 50 64ZM50 78L64 66' },
  pinheiro: { nome: 'Pinheiro', d: 'M50 6L26 42H38L18 72H44V98H56V72H82L62 42H74Z' },
  flor: { nome: 'Flor', d: 'M50 100Q46 74 50 52M50 80Q32 76 28 62Q46 60 50 80M50 38m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0', vermelho: 'M50 28Q42 8 50 6Q58 8 50 28M60 38Q80 30 82 38Q80 46 60 38M50 48Q42 66 50 68Q58 66 50 48M40 38Q20 30 18 38Q20 46 40 38' },
  casa: { nome: 'Casa', d: 'M18 100V52L50 20L82 52V100ZM8 60L50 16L92 60M42 100V72H58V100M66 28V14H74V37' },
  aviao: { nome: 'Aviãozinho', d: 'M8 50L92 14L68 88L42 62ZM42 62L92 14M42 62L40 88L54 73' },
  balao: { nome: 'Balão', d: 'M50 8Q80 10 78 40Q74 62 54 70H46Q26 62 22 40Q20 10 50 8ZM42 80H58V94H42ZM45 70L43 80M55 70L57 80M50 8Q38 38 47 70M50 8Q62 38 53 70' },
  seta: { nome: 'Seta', d: '', vermelho: 'M8 56Q40 40 84 50M64 30L88 51L66 74' },
  espiral: { nome: 'Rabisco', d: 'M52 52Q56 44 48 44Q38 46 42 58Q52 68 64 56Q68 36 48 32Q26 34 28 60Q38 84 66 76Q88 60 78 34Q64 14 40 18' },
  exclama: { nome: 'Atenção', d: '', vermelho: 'M50 10L46 64M57 12L52 64M49 84A4 4 0 1 1 48.9 84' },
  coracao: { nome: 'Coração', d: '', vermelho: 'M50 88Q10 58 14 34Q20 12 40 20Q48 24 50 36Q56 18 70 18Q90 22 86 42Q80 64 50 88' },
  olho: { nome: 'Olho', d: 'M6 50Q50 10 94 50Q50 88 6 50ZM50 36A14 14 0 1 1 49.9 36ZM24 28L16 18M50 20V8M76 28L84 18' },
  lapis: { nome: 'Lápis', d: 'M14 90L20 66L70 14L88 32L36 82ZM20 66L36 82M60 24L78 42M14 90L22 87L17 82Z' },
};
const FEITOS = new Map<string, Path2D>(), p2 = (d: string) => { let p = FEITOS.get(d); if (!p) FEITOS.set(d, p = new Path2D(d)); return p; };
export function risca(g: G, e: string, x: number, y: number, lado: number, t: Pick<Theme, 'ink' | 'accent'>, al = .42) { const q = ENFEITES[e]; if (!q) return; const k = lado / 100; g.save(); g.translate(x - lado / 2, y - lado); g.scale(k, k); g.lineCap = g.lineJoin = 'round'; g.lineWidth = 4 / Math.max(.6, k); g.globalAlpha = al; if (q.d) { g.strokeStyle = t.ink; g.stroke(p2(q.d)); } if (q.vermelho) { g.strokeStyle = t.accent; g.stroke(p2(q.vermelho)); } g.restore(); }
export const LADO = 130;                          // tamanho 100%, em unidades do mundo
// O que o desenho do jogo chama, página por página. Só os que aparecem
export const pintaEnfeites = (P: Projeto) => { const L = P.trilha.soltos.filter(s => s.t === 'enfeite'); return L.length ? (g: G, gm: Game, t: Theme, a: number, b: number) => { for (const s of L) if (s.x > a - 140 && s.x < b + 140) risca(g, s.e!, s.x, -chaoEm(gm.level, s.x) - s.y, LADO * (s.z ?? 100) / 100, t); } : null; };
