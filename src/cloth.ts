import type { Level } from './level';
import { topAt, type Pt, type Rig } from './skeleton';
// Pano do lenço, da faixa e da capa: gravidade, resistência do ar e colisão com o chão e o corpo.
// O ar está parado; é o corpo correndo que estica o pano. Mais rápido = mais reto, caindo = sobe, parado = pende.
interface Node extends Pt { px: number; py: number }
const STEP = 1 / 120, GRAV = 820;
export class Cloth {
  nodes: Node[] = []; show: Pt[] = []; private wind = .8; private time = 0; private ax = 0; private ay = 0; private rest = 0; vento = 1.5; estica = 1; // quanto o ar pode pesar. Só a Supercorrida passa de 1,5
  constructor(private n: number, private len: number, private drag: number) {}
  desloca(d: number) { for (const q of this.nodes) { q.x -= d; q.px -= d; } for (const q of this.show) q.x -= d; this.ax -= d; }
  update(a: Pt, r: Rig, lv: Level | null, dt: number) {
    if (!this.nodes.length || Math.hypot(a.x - this.ax, a.y - this.ay) > 110) { this.nodes = Array.from({ length: this.n }, (_, i) => { const x = a.x - i * this.len, y = a.y - i * 1.2; return { x, y, px: x, py: y }; }); this.ax = a.x; this.ay = a.y; this.rest = 0; return; }
    // passo fixo; a sobra de tempo fica guardada e o ponto preso anda só o trecho correspondente, sem trepidar
    this.rest += dt; const k = Math.min(12, Math.floor(this.rest / STEP + 1e-6)); if (k) {
      const f = Math.min(1, k * STEP / this.rest), sx = this.ax, sy = this.ay, ex = sx + (a.x - sx) * f, ey = sy + (a.y - sy) * f; this.rest = Math.max(0, this.rest - k * STEP); if (this.rest > STEP) this.rest = 0;
      for (let i = 1; i <= k; i++) this.step(sx + (ex - sx) * i / k, sy + (ey - sy) * i / k, r, lv); this.ax = ex; this.ay = ey;
    }
    // o que se desenha acompanha exatamente o pescoço neste quadro
    const dx = a.x - this.nodes[0].x, dy = a.y - this.nodes[0].y, n = this.nodes.length; for (let i = 0; i < n; i++) { const q = this.nodes[i], p = this.show[i] ??= { x: 0, y: 0 }, w = 1 - i / n * .25; p.x = q.x + dx * w; p.y = q.y + dy * w; }
  }
  private step(ax: number, ay: number, r: Rig, lv: Level | null) {
    const N = this.nodes, comp = this.len * this.estica; this.time += STEP; const pull = Math.hypot(ax - N[0].x, ay - N[0].y) / STEP;
    const wind = this.wind += (Math.max(.4, Math.min(this.vento, pull / 370)) - this.wind) * .08; // o ar pesa mais quanto maior a velocidade: devagar pende, no Flow estica e chicoteia
    N.forEach((q, i) => {
      if (!i) return; const p = N[i - 1], d = Math.hypot(q.x - p.x, q.y - p.y) || 1, tx = (q.x - p.x) / d, ty = (q.y - p.y) / d;
      let vx = (q.x - q.px) / STEP, vy = (q.y - q.py) / STEP; const vn = -vx * ty + vy * tx, vt = vx * tx + vy * ty; // o ar freia muito mais de lado do que ao longo do pano
      const flap = Math.sin(this.time * (15 + 7 * wind) - i * .95) * Math.min(520, pull) * 1.25 * (i / this.n), fn = -this.drag * wind * vn + flap, ft = -1.6 * vt;
      if (r.entre && (r.vira ?? 1) < 0) vx += 1500 * STEP; // de costas para o vão, o pano cai para trás dele
      vx += (-ty * fn + tx * ft) * STEP; vy += (tx * fn + ty * ft - GRAV) * STEP; q.px = q.x; q.py = q.y; q.x += vx * STEP; q.y += vy * STEP;
    });
    for (let it = 0; it < 6; it++) {
      N[0].x = ax; N[0].y = ay;
      for (let i = 1; i < N.length; i++) { const p = N[i - 1], q = N[i], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, m = (d - comp) / d, w = i === 1 ? 0 : .5; q.x -= dx * m * (1 - w); q.y -= dy * m * (1 - w); p.x += dx * m * w; p.y += dy * m * w; }
      for (let i = 2; i < N.length; i++) { const a = N[i - 2], q = N[i], dx = q.x - a.x, dy = q.y - a.y, d = Math.hypot(dx, dy) || 1, min = comp * 1.5; if (d < min) { const m = (min - d) / d * .5; q.x += dx * m; q.y += dy * m; } } // não dobra em cima de si mesmo
    }
    for (let i = 2; i < N.length; i++) {
      const q = N[i], dx = q.x - r.head.x, dy = q.y - r.head.y, d = Math.hypot(dx, dy); if (d < 13 && d > .1) { q.x = r.head.x + dx / d * 13; q.y = r.head.y + dy / d * 13; }
      const hx = r.hip.x, hy = r.hip.y, bx = r.neck.x - hx, by = r.neck.y - hy, u = Math.max(0, Math.min(.8, ((q.x - hx) * bx + (q.y - hy) * by) / (bx * bx + by * by || 1))), cx = q.x - hx - bx * u, cy = q.y - hy - by * u, c = Math.hypot(cx, cy);
      if (c < 9 && c > .1 && i > 2) { const m = (9 - c) / c * .5; q.x += cx * m; q.y += cy * m; } // escorrega para fora do tronco
      const e = r.entre; if (e && (q.x > e[1] - 4 || q.x < e[0] + 4)) { q.x = Math.max(e[0] + 4, Math.min(e[1] - 4, q.x)); q.px = q.x; } // o pano não atravessa a parede
      const s = lv ? topAt(lv, q.x) : -1e9; if (q.y < s + 4 && q.y > s - 40) { q.y = s + 4; q.px += (q.x - q.px) * .3; }
    }
  }
}
