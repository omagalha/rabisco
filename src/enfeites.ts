import type { Enfeite } from './desafios/eventos';
// Enfeites de evento, desenhados no fundo da corrida e do menu, sempre atrás do chão e dos obstáculos. Nada aqui muda a pista.
// Um enfeite novo é uma função nova em FAZ: recebe a tela em unidades de 390 de altura e desenha.
type Pincel = (g: CanvasRenderingContext2D, W: number, x: number, t: number, escuro: boolean, parado: boolean) => void;
const hash = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); }, CORES = ['#d6322c', '#2468b0', '#e09a1a', '#7a3fbf'];
// Cada fogo é riscado uma vez só e guardado: na corrida, é uma cópia de imagem por fogo
const PRONTOS = new Map<string, HTMLCanvasElement>();
function fogo(i: number, escuro: boolean) {
  const k = `${i}${escuro}`; let c = PRONTOS.get(k); if (c) return c; c = document.createElement('canvas'); c.width = c.height = 260; const g = c.getContext('2d')!; g.translate(130, 130); g.lineCap = 'round'; g.strokeStyle = escuro ? ['#ff8b82', '#9fd1ff', '#ffd76a', '#d0b0ff'][i] : CORES[i]; const n = 13 + i * 2;
  for (let q = 0; q < n; q++) { const a = q * Math.PI * 2 / n + hash(q + i) * .16, r0 = 26 + 10 * hash(q * 3), r1 = 82 + 34 * hash(q * 7 + i); g.lineWidth = 5; g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.quadraticCurveTo(Math.cos(a + .05) * (r0 + r1) / 2, Math.sin(a + .05) * (r0 + r1) / 2, Math.cos(a) * r1, Math.sin(a) * r1 + 6); g.stroke(); g.beginPath(); g.arc(Math.cos(a) * (r1 + 12), Math.sin(a) * (r1 + 12) + 8, 3.4, 0, 7); g.fillStyle = g.strokeStyle; g.fill(); }
  PRONTOS.set(k, c); return c;
}
const FAZ: Partial<Record<Enfeite, Pincel>> = {
  fogos(g, W, x, t, escuro, parado) {
    for (let i = 0; i < 3; i++) { const V = 2.9 + i * .7, f = parado ? .5 : (t / V + i * .37) % 1, n = parado ? i : Math.floor(t / V + i * .37), larg = W + 260, X = ((hash(n * 3.1 + i) * larg - x * .16) % larg + larg) % larg - 130, Y = 58 + hash(n * 5.7 + i) * 92;
      if (f < .22) { g.globalAlpha = .5; g.strokeStyle = escuro ? '#ffd76a' : '#8d887c'; g.lineWidth = 2; g.beginPath(); const y = 300 - (300 - Y) * f / .22; g.moveTo(X, y); g.lineTo(X + 2, y + 24); g.stroke(); continue; }
      const u = (f - .22) / .78, k = .35 + .75 * (1 - (1 - u) ** 3), s = 150 * k; g.globalAlpha = Math.min(1, (1 - u) * 1.7) * (escuro ? .85 : .55); g.drawImage(fogo((n + i) % 4, escuro), X - s / 2, Y - s / 2 + u * u * 16, s, s); }
    for (let i = 0; i < 16; i++) { const l = W + 40, X = ((hash(i) * l - x * .3 + Math.sin(t * 1.3 + i) * 12) % l + l) % l - 20, Y = ((hash(i * 3) * 330 + (parado ? 0 : t * (26 + 20 * hash(i * 5)))) % 330); g.globalAlpha = .6; g.fillStyle = CORES[i % 4]; g.save(); g.translate(X, Y); g.rotate(t * (parado ? 0 : 1.5) + i); g.fillRect(-4, -2, 8, 4); g.restore(); }
    g.globalAlpha = 1;
  },
};
export const temEnfeite = (e: Enfeite) => !!FAZ[e];
export function enfeite(e: Enfeite) { const f = FAZ[e]; return f ? (g: CanvasRenderingContext2D, W: number, H: number, x: number, t: number, escuro: boolean, parado: boolean) => { const s = H / 390; g.save(); g.setTransform(s, 0, 0, s, 0, 0); f(g, W / s, x, t, escuro, parado); g.restore(); } : null; }
