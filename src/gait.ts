// Ciclo de corrida. Apoio: o pé fica preso no chão e a cinemática inversa dá os ângulos.
// Balanço: uma curva suave (spline C2) que sai e chega com a MESMA posição e velocidade do apoio, então nada dá tranco.
export const L = { torso: 35, leg: 24, arm: 17, foot: 9, head: 15 }, D = Math.PI / 180;
export const clamp = (v: number, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const ease = (t: number) => t * t * (3 - 2 * t);
export const ramp = (v: number, a: number, b: number) => ease(clamp((v - a) / (b - a)));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const frac = (v: number) => v - Math.floor(v);

const W = [0, .18, .36, .56, .74, .9, 1], n = 7, cp = new Float64Array(n), m = new Float64Array(n), ys = new Float64Array(n);
// Spline cúbica com inclinação definida nas pontas
function spline(w: number, m0: number, m1: number) {
  m[0] = m0; cp[0] = 0;
  for (let i = 1; i < n - 1; i++) {
    const h0 = W[i] - W[i - 1], h1 = W[i + 1] - W[i], b = 2 * (h0 + h1), r = 3 * (h1 / h0 * (ys[i] - ys[i - 1]) + h0 / h1 * (ys[i + 1] - ys[i])), k = b - h1 * cp[i - 1];
    cp[i] = h0 / k; m[i] = (r - h1 * m[i - 1]) / k;
  }
  m[n - 1] = m1; for (let i = n - 2; i > 0; i--) m[i] -= cp[i] * m[i + 1];
  let i = 0; while (i < n - 2 && w > W[i + 1]) i++;
  const h = W[i + 1] - W[i], t = (w - W[i]) / h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
}

export interface Leg { thigh: number; knee: number; foot: number; toeX: number; toeY: number }
const leg = (): Leg => ({ thigh: 0, knee: 0, foot: 0, toeX: 0, toeY: 0 });
const a0 = leg(), a1 = leg(), b0 = leg(), b1 = leg();

export class Gait {
  cycle = 212; duty = .25; travel = 52; private hf = 2; private dip = 2.6; private f = 0; readonly x0 = 25;
  // v = velocidade real; f = intensidade do Flow (0 a 1)
  // maior = passada mais longa, só na Supercorrida
  set(v: number, f: number, maior = 0) {
    this.f = f; this.cycle = clamp(212 + (v - 335) * .5, 118, 290 + maior); this.travel = 54 + 4 * f; this.duty = this.travel / this.cycle;
    // sobe e desce do quadril: parábola na fase aérea emendada com a flexão do apoio
    const half = this.cycle / 2 / Math.max(120, v), ds = this.duty * 2, tf = half * (1 - ds), g = 640; this.hf = g * tf * tf / 8; this.dip = g * tf / 2 * half * ds / Math.PI;
  }
  hip(ph: number) { const q = frac(ph * 2), ds = this.duty * 2; if (q < ds) return 45.7 - this.dip * Math.sin(Math.PI * q / ds); const w = (q - ds) / (1 - ds); return 45.7 + 4 * this.hf * w * (1 - w); }
  // Perna no apoio, s de 0 (contato) a 1 (saída)
  private stance(s: number, side: number, o: Leg) {
    o.foot = (s < .3 ? 7 * (1 - s / .3) ** 2 : 0) - (s > .3 ? 67 * ((s - .3) / .7) ** 2 : 0);
    const c = Math.cos(o.foot * D), sn = Math.sin(o.foot * D); o.toeX = this.x0 - this.travel * s; o.toeY = 3 + Math.max(0, sn * L.foot);
    const x = o.toeX - c * L.foot, y = o.toeY - sn * L.foot - this.hip(s * this.duty + side), d = Math.min(47.7, Math.hypot(x, y)), half = Math.acos(d / 48) / D;
    o.thigh = Math.atan2(x, -y) / D + half; o.knee = 2 * half; return o;
  }
  leg(phase: number, side: number, o: Leg) {
    const ph = frac(phase + side), d = this.duty, f = this.f;
    if (ph < d) return this.stance(ph / d, side, o);
    const w = (ph - d) / (1 - d), e = .02, k = (1 - d) / d / e;
    this.stance(1 - e, side, a0); this.stance(1, side, a1); this.stance(0, side, b0); this.stance(e, side, b1);
    ys[0] = a1.thigh; ys[1] = -33 - 9 * f; ys[2] = -9 - 3 * f; ys[3] = 35 + 7 * f; ys[4] = 61 + 15 * f; ys[5] = 53 + 7 * f; ys[6] = b0.thigh; o.thigh = spline(w, (a1.thigh - a0.thigh) * k, (b1.thigh - b0.thigh) * k);
    ys[0] = a1.knee; ys[1] = 46 + 4 * f; ys[2] = 95 + 16 * f; ys[3] = 100 + 12 * f; ys[4] = 66 + 4 * f; ys[5] = 25; ys[6] = b0.knee; o.knee = Math.max(6, spline(w, (a1.knee - a0.knee) * k, (b1.knee - b0.knee) * k));
    const p = (q: Leg) => q.foot - q.thigh + q.knee; // tornozelo em relação à canela
    ys[0] = p(a1); ys[1] = -17; ys[2] = -13; ys[3] = -4; ys[4] = 2; ys[5] = 1; ys[6] = p(b0); o.foot = o.thigh - o.knee + clamp(spline(w, (p(a1) - p(a0)) * k, (p(b1) - p(b0)) * k), -30, 25);
    o.toeX = o.toeY = 0; return o;
  }
}
