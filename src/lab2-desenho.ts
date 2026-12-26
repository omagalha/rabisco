import type { Game } from './game';
import { subida, type Floor, type Obs } from './level';
import { REGRAS } from './regras';
import type { Theme } from './render';
// Desenho das peças do Laboratório 2.0: o grampo pendurado numa tira de papel, e a folha que desce em curva
type G = CanvasRenderingContext2D; const N = REGRAS.grampo, hash = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const setas = (g: G, x: number, y: number, dir: 1 | -1, n: number, passo: number, mexe: number) => { g.beginPath(); for (let i = 0; i < n; i++) { const q = y + dir * (i * passo + mexe); g.moveTo(x - 10, q); g.lineTo(x, q + dir * 10); g.lineTo(x + 10, q); } g.stroke(); };
export function grampo(g: G, o: Obs, t: Theme, top: number, gm: Game, time: number, rico: boolean) {
  const x = o.x0 + N.apoio, y = -(o.y + N.altura), b = gm.p.bal, meu = !!b && Math.abs(b.x - x) < 1, puxa = meu ? 3 : 0, incl = meu ? b!.a * .1 : 0, topo = y - 34; g.save(); g.lineJoin = g.lineCap = 'round';
  // tira de papel presa lá em cima; balança de leve com o peso dele
  g.translate(x, top - 10); g.rotate(-incl * .35); g.translate(-x, -(top - 10)); const w = 25; g.fillStyle = t.fill; g.strokeStyle = t.ink; g.lineWidth = 3.2; g.beginPath(); g.moveTo(x - w, top - 20); g.lineTo(x - w, topo + 4); for (let i = 0; i <= 6; i++) g.lineTo(x - w + i * w / 3, topo + (i & 1 ? 9 : 2) + 3 * hash(o.x0 + i)); g.lineTo(x + w, top - 20); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = t.soft; g.lineWidth = 1.7; g.beginPath(); for (let q = topo - 18; q > Math.max(top - 10, topo - 260); q -= 17) { g.moveTo(x - w + 6, q); g.lineTo(x + w - 7, q + 1); } g.stroke();
  // o grampo de metal: duas pernas que furam o papel e a barra em que ele segura
  const L = 31, barra = y + puxa; for (const [c, l] of [[t.ink, 9.5], ['#c9d0d6', 4.6]] as const) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.moveTo(x - L, topo - 13); g.lineTo(x - L, barra - 5); g.quadraticCurveTo(x - L, barra, x - L + 5, barra); g.lineTo(x + L - 5, barra); g.quadraticCurveTo(x + L, barra, x + L, barra - 5); g.lineTo(x + L, topo - 13); g.stroke(); }
  g.strokeStyle = t.ink; g.lineWidth = 3; g.beginPath(); g.moveTo(x - L, topo - 13); g.lineTo(x - L + 15, topo - 10); g.moveTo(x + L, topo - 13); g.lineTo(x + L - 15, topo - 10); g.stroke();
  g.restore(); if (o.done || o.hit) return; g.save(); g.lineCap = 'round'; g.strokeStyle = t.accent;
  // onde soltar: um arco a lápis no caminho dos pés, com o trecho PERFEITO cheio
  const R = N.raio + N.quadril + 10, arco = (a: number, c: number) => { g.beginPath(); g.arc(x, y, R, Math.PI / 2 - c, Math.PI / 2 - a); g.stroke(); }, bem = meu && !b!.volta && b!.a > N.perfeito[0] && b!.a < N.perfeito[1];
  g.globalAlpha = meu ? 1 : .6; g.lineWidth = 3; g.setLineDash([3, 9]); arco(N.otimo[0], N.otimo[1]); g.setLineDash([]); g.lineWidth = bem ? 11 : 7; arco(N.perfeito[0], N.perfeito[1]);
  const m = (N.perfeito[0] + N.perfeito[1]) / 2, sx = x + (R + 17) * Math.sin(m), sy = y + (R + 17) * Math.cos(m); g.lineWidth = 3.4; g.beginPath(); g.moveTo(sx - 1, sy + 9); g.lineTo(sx + 11, sy - 7); g.moveTo(sx + 1, sy - 6); g.lineTo(sx + 11, sy - 7); g.lineTo(sx + 11, sy + 4); g.stroke();
  if (!meu && gm.v.x < o.x0 + 20) { g.lineWidth = 3.6; const s = rico ? 4 * Math.sin(time * 6) : 0; setas(g, o.x0 - 52, -o.y - 24, -1, 2, 15, s); } g.restore();
}
// A folha inteira: enche até embaixo, com a pauta do caderno acompanhando a curva
export function rampa(g: G, f: Floor, t: Theme, bot: number) {
  const n = 28, X = (i: number) => f.x0 + (f.x1 - f.x0) * i / n, Y = (i: number) => -f.y - subida(f, X(i)); g.save(); g.lineJoin = g.lineCap = 'round'; g.fillStyle = t.fill; g.beginPath(); g.moveTo(f.x0 - 1, bot); for (let i = 0; i <= n; i++) g.lineTo(X(i), Y(i)); g.lineTo(f.x1, bot); g.closePath(); g.fill();
  g.strokeStyle = t.soft; g.lineWidth = 1.6; g.beginPath(); for (let k = 1; k <= 3; k++) for (let i = 0; i <= n; i++) { const y = Y(i) + k * 19 * Math.min(1, .15 + i / 5) + 1.2 * hash(i + k * 9 + f.x0); if (i) g.lineTo(X(i), y); else g.moveTo(X(i), y); } for (let i = 1; i < n; i += 1) { const l = 9 + 9 * hash(i + f.x0); g.moveTo(X(i), Y(i) + 5); g.lineTo(X(i) - l * .7, Y(i) + 5 + l); } g.stroke();
  g.strokeStyle = t.ink; g.lineWidth = 4.5; g.beginPath(); for (let i = 0; i <= n; i++) if (i) g.lineTo(X(i), Y(i)); else g.moveTo(X(i), Y(i)); g.lineTo(f.x1, bot); g.stroke();
  g.strokeStyle = t.accent; g.lineWidth = 3.4; g.beginPath(); for (const k of [.2, .36, .52, .68]) { const x = f.x0 + (f.x1 - f.x0) * k, e = 7, y = (q: number) => -f.y - subida(f, q) + 15, a = Math.atan2(y(x + e) - y(x - e), 2 * e), c = Math.cos(a), s = Math.sin(a), P = (u: number, v: number) => [x + u * c - v * s, y(x) + u * s + v * c] as const; g.moveTo(...P(-7, -6)); g.lineTo(...P(4, 1)); g.lineTo(...P(-7, 8)); } g.stroke(); g.restore();
}
// Sinais da descida: ↓ antes da curva, ↑ na ponta
export function ponta(g: G, o: Obs, t: Theme, gm: Game, time: number, rico: boolean) {
  if (o.done || o.hit) return; const f = gm.level.floors.find(q => q.desce && q.x1 === o.x0); if (!f) return; g.save(); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = t.accent; g.lineWidth = 3.6; const s = rico ? 4 * Math.sin(time * 6) : 0, x = gm.v.x;
  if (x < f.x0 + 60) setas(g, f.x0 - 46, -f.y - 66, 1, 2, 15, s); setas(g, o.x0 - 26, -o.y - 26, -1, 2, 15, s); g.restore();
}
