import type { Rig } from '../skeleton';
// Quem aparece nas cenas, desenhado por código no mesmo traço do jogo. Eixo y para cima nas poses; a tela inverte na hora de riscar.
export const TINTA = '#1c1c22', PELE = '#fff4e2', VERM = '#d6322c', CREME = '#fffdf6';
type G = CanvasRenderingContext2D;
export const prende = (v: number, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const suave = (v: number, a = 0, b = 1) => { const t = prende((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const entre = (a: number, b: number, t: number) => a + (b - a) * t;
export const acaso = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

// ——— Poses do Rabisco ——— ângulos em graus. a = braço, e = cotovelo, c = coxa, k = joelho; F na frente, B atrás
export interface Pose { t: number; h: number; aF: number; eF: number; aB: number; eB: number; cF: number; kF: number; cB: number; kB: number; curva?: number }
export const POSES = {
  pe: { t: 1, h: 2, aF: 10, eF: 14, aB: -10, eB: 10, cF: 9, kF: 5, cB: -9, kB: 4 },
  aberto: { t: -3, h: -6, aF: 84, eF: 8, aB: -84, eB: -8, cF: 13, kF: 5, cB: -13, kB: 4 },
  olhaMaos: { t: 7, h: 34, aF: 38, eF: 76, aB: 24, eB: 84, cF: 9, kF: 7, cB: -9, kB: 6 },
  espia: { t: 24, h: 40, aF: 34, eF: 30, aB: -30, eB: 26, cF: 26, kF: 34, cB: -14, kB: 14 },
  recua: { t: -20, h: -22, aF: 74, eF: 52, aB: 48, eB: 66, cF: 30, kF: 12, cB: -20, kB: 26, curva: -3 },
  hesita: { t: -4, h: 18, aF: 26, eF: 92, aB: -16, eB: 30, cF: 11, kF: 14, cB: -10, kB: 12 },
  alcanca: { t: 20, h: 26, aF: 92, eF: 6, aB: -26, eB: 34, cF: 26, kF: 22, cB: -18, kB: 12 },
  firme: { t: 6, h: 0, aF: -16, eF: 60, aB: 12, eB: 62, cF: 20, kF: 16, cB: -18, kB: 10 },
  larga: { t: 30, h: 8, aF: 62, eF: 78, aB: -56, eB: 60, cF: 56, kF: 74, cB: -30, kB: 22 },
  voa: { t: 22, h: -4, aF: 122, eF: 14, aB: -84, eB: 18, cF: 86, kF: 20, cB: -62, kB: 24, curva: -4 },
  acena: { t: -3, h: -4, aF: 150, eF: 24, aB: -12, eB: 14, cF: 9, kF: 5, cB: -9, kB: 4 },
  senta: { t: 6, h: 6, aF: 30, eF: 20, aB: -26, eB: 8, cF: 88, kF: 52, cB: 82, kB: 60 },
  agacha: { t: 40, h: 12, aF: 30, eF: 60, aB: -40, eB: 30, cF: 74, kF: 108, cB: 34, kB: 96 },
} satisfies Record<string, Pose>;
export type NomePose = keyof typeof POSES;
export function mistura(a: Pose, b: Pose, u: number): Pose { const o = { ...a, curva: entre(a.curva ?? 0, b.curva ?? 0, u) }; for (const k of ['t', 'h', 'aF', 'eF', 'aB', 'eB', 'cF', 'kF', 'cB', 'kB'] as const) o[k] = entre(a[k], b[k], u); return o; }
// Várias poses numa linha do tempo: [quando chega, pose]
export function gesto(t: number, ...l: [number, Pose][]): Pose { let i = 0; while (i < l.length - 1 && t >= l[i + 1][0]) i++; const b = l[i + 1]; return b ? mistura(l[i][1], b[1], suave(t, Math.max(l[i][0], b[0] - .34), b[0])) : l[i][1]; }
export const respira = (p: Pose, t: number): Pose => ({ ...p, t: p.t + .9 * Math.sin(t * 2.3), aF: p.aF + 1.6 * Math.sin(t * 2.3 + .6), aB: p.aB - 1.4 * Math.sin(t * 2.3 + .4) });
export function corrida(ph: number, forca = 1): Pose { const s = Math.sin(ph), c = Math.cos(ph); return { t: 7 + 9 * forca, h: 4, aF: -52 * s * forca - 4, eF: 74, aB: 52 * s * forca - 4, eB: 74, cF: 12 + 48 * s * forca, kF: 18 + 74 * Math.max(0, c) * forca, cB: 12 - 48 * s * forca, kB: 18 + 74 * Math.max(0, -c) * forca }; }
export const anda = (ph: number): Pose => { const s = Math.sin(ph), c = Math.cos(ph); return { t: 4, h: 4, aF: -24 * s, eF: 18, aB: 24 * s, eB: 18, cF: 3 + 25 * s, kF: 6 + 34 * Math.max(0, c), cB: 3 - 25 * s, kB: 6 + 34 * Math.max(0, -c) }; };
const R = Math.PI / 180, L = { torso: 35, leg: 24, arm: 17, foot: 9, head: 15 };
// Pose → esqueleto do jogo. y = altura do pé mais baixo; lado = −1 olha para a esquerda; gira = o corpo inteiro, em graus
export function esqueleto(x: number, y: number, p: Pose, lado = 1, gira = 0): Rig {
  const q = (a: { x: number; y: number }, g: number, l: number) => ({ x: a.x + Math.sin(g * R) * l, y: a.y + Math.cos(g * R) * l }), hip = { x: 0, y: 0 }, neck = q(hip, p.t, L.torso), head = q(neck, p.h, L.head), c = p.curva ?? 0, mid = { x: (hip.x + neck.x) / 2 - c * Math.cos(p.t * R), y: (hip.y + neck.y) / 2 + c * Math.sin(p.t * R) };
  const braco = (a: number, e: number) => { const o = { ...neck }, k = q(o, 180 - a, L.arm); return [o, k, q(k, 180 - a - e, L.arm)]; }, perna = (a: number, k: number) => { const o = { ...hip }, j = q(o, 180 - a, L.leg), t = q(j, 180 - a + k, L.leg); return [o, j, t, q(t, 92 - (a - k) * .55, L.foot)]; };
  const r: Rig = { hip, mid, neck, head, armF: braco(p.aF, p.eF), armB: braco(p.aB, p.eB), legF: perna(p.cF, p.kF), legB: perna(p.cB, p.kB), planted: [false, false], pins: [{ x: 0, y: 0, w: 0 }, { x: 0, y: 0, w: 0 }] };
  const T = new Set([hip, mid, neck, head, ...r.armF, ...r.armB, ...r.legF, ...r.legB]); if (gira) { const s = Math.sin(gira * R), k = Math.cos(gira * R); for (const a of T) { const ax = a.x; a.x = ax * k + a.y * s; a.y = a.y * k - ax * s; } }
  const chao = Math.min(...[...r.legF, ...r.legB].map(a => a.y)) - 4; for (const a of T) { a.x = x + a.x * lado; a.y = y + a.y - chao; } return r;
}
// O corredor clássico, para as cenas da origem. feito = quanto já foi desenhado, de 0 a 1; devolve onde está a ponta do lápis
const VEZ: readonly [number, number][] = [[0, .24], [.25, .4], [.41, .53], [.54, .64], [.65, .76], [.77, .87], [.89, 1]]; // cabeça, tronco, braços, pernas, lenço
export function classico(g: G, r: Rig, t: number, papel: string, feito = 1, vento = .15): { x: number; y: number } {
  const u = (i: number) => prende((feito - VEZ[i][0]) / (VEZ[i][1] - VEZ[i][0])); let ponta = { x: r.head.x, y: r.head.y + 11 };
  const traco = (l: { x: number; y: number }[], w: number, k: number, cor: string, halo = 5) => { if (k <= 0) return; let tot = 0; const d = l.map((a, i) => i ? Math.hypot(a.x - l[i - 1].x, a.y - l[i - 1].y) : 0); for (const q of d) tot += q; let falta = tot * k; const P = new Path2D(); P.moveTo(l[0].x, -l[0].y); let f = l[0]; for (let i = 1; i < l.length && falta > 0; i++) { const s = Math.min(1, falta / (d[i] || 1)); f = { x: entre(l[i - 1].x, l[i].x, s), y: entre(l[i - 1].y, l[i].y, s) }; P.lineTo(f.x, -f.y); falta -= d[i]; } if (halo) { g.strokeStyle = papel; g.lineWidth = w + halo; g.stroke(P); } g.strokeStyle = cor; g.lineWidth = w; g.stroke(P); if (k < 1) ponta = f; };
  g.save(); g.lineCap = g.lineJoin = 'round'; const n = r.neck, a = Math.atan2(n.x - r.hip.x, n.y - r.hip.y);
  // lenço: nó no pescoço e a ponta solta, que balança
  const pano = Array.from({ length: 9 }, (_, i) => { const q = i / 8, s = vento; return { x: n.x - q * 44 * (.28 + .72 * s) - 2, y: n.y - q * 34 * (1.12 - s) + Math.sin(t * (3 + 7 * s) - i * .75) * 5.4 * q }; }), k6 = u(6);
  if (k6 > 0) { traco(pano, 10, k6, TINTA, 0); const pt = ponta; traco(pano, 7.4, k6, VERM, 0); ponta = pt; }
  traco(r.armB, 6.5, u(2), TINTA); traco(r.legB, 7.6, u(4), TINTA); traco([r.neck, r.mid, r.hip], 11, u(1), TINTA); traco(r.legF, 8, u(5), TINTA); if (u(1) > 0) traco([r.neck, r.head], 7, 1, TINTA);
  const k0 = u(0); if (k0 > 0) { g.beginPath(); g.arc(r.head.x, -r.head.y, 8.5, -1.57, -1.57 + 6.4 * Math.min(1, k0 * 1.7)); g.strokeStyle = TINTA; g.lineWidth = 4; g.stroke(); if (k0 > .55) { g.globalAlpha = suave(k0, .55, 1); g.fillStyle = TINTA; g.beginPath(); g.arc(r.head.x, -r.head.y, 10.5, 0, 7); g.fill(); g.globalAlpha = 1; } if (k0 < 1) { const z = k0 < .58 ? -1.57 + 6.4 * k0 * 1.7 : 0, m = k0 < .58 ? 8.5 : 6 * Math.sin(k0 * 60); ponta = { x: r.head.x + (k0 < .58 ? Math.cos(z) * 8.5 : m), y: r.head.y - (k0 < .58 ? Math.sin(z) * 8.5 : m * .6) }; } }
  if (k6 > 0) { const x = Math.cos(a) * 5, y = -Math.sin(a) * 5; traco([{ x: n.x - x, y: n.y - y + 1 }, { x: n.x + x, y: n.y + y + 1 }], 7, 1, VERM, 0); }
  traco(r.armF, 7, u(3), TINTA, 3); g.restore(); return ponta;
}

// ——— O Desenhista ——— só mãos e instrumentos. O lápis chega sempre pela direita; a borracha, sempre pela esquerda
const caps = (g: G, w: number, cor: string, p: number[]) => { g.strokeStyle = cor; g.lineWidth = w; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
export function lapis(g: G, x: number, y: number, gira: number, cor = '#fffdf6') { // ponta em (x, y), já em coordenadas de tela; gira em radianos
  g.save(); g.translate(x, y); g.rotate(gira); g.lineJoin = 'round'; g.strokeStyle = TINTA; g.lineWidth = 4; const q = (f: string, ...p: number[]) => { g.fillStyle = f; g.beginPath(); for (let i = 0; i < p.length; i += 2) g[i ? 'lineTo' : 'moveTo'](p[i], p[i + 1]); g.closePath(); g.fill(); g.stroke(); };
  q('#f3dcb8', 0, 0, -10, -28, 10, -28); q(TINTA, 0, 0, -3.4, -9, 3.4, -9); q(cor, -10, -28, 10, -28, 10, -178, -10, -178); g.lineWidth = 2; g.beginPath(); g.moveTo(-3, -30); g.lineTo(-3, -178); g.stroke(); g.lineWidth = 4; q('#c9c4b6', -10, -178, 10, -178, 10, -190, -10, -190); q(VERM, -9, -190, 9, -190, 9, -208, -9, -208); g.restore();
}
export function maoComLapis(g: G, x: number, y: number, treme = 0) { // (x, y) = ponta do lápis, y para cima
  g.save(); g.translate(x, -y); g.rotate(treme); g.lineCap = g.lineJoin = 'round'; const braco = [118, -76, 700, -372], palma = [92, -58, 122, -82], medio = [96, -36, 66, -26, 44, -38], anel = [104, -26, 80, -12, 60, -20], indic = [92, -96, 60, -92, 32, -58], poleg = [104, -52, 70, -58, 38, -44];
  caps(g, 74, TINTA, braco); caps(g, 78, TINTA, palma); for (const d of [anel, medio]) caps(g, 28, TINTA, d); caps(g, 66, PELE, braco); caps(g, 70, PELE, palma); for (const d of [anel, medio]) { caps(g, 28, TINTA, d); caps(g, 20, PELE, d); }
  lapis(g, 0, 0, .52); caps(g, 29, TINTA, indic); caps(g, 21, PELE, indic); caps(g, 30, TINTA, poleg); caps(g, 22, PELE, poleg); caps(g, 40, PELE, [104, -72, 124, -84]);
  g.strokeStyle = TINTA; g.lineWidth = 2.5; for (const [a, b, z] of [[33, -61, .3], [41, -46, -.6]]) { g.beginPath(); g.arc(a, b, 5.5, z - 1.1, z + 1.3); g.stroke(); } g.restore();
}
export function borracha(g: G, corpo: HTMLCanvasElement, x: number, y: number, inclina = 9, k = .95, amassa = 0) { // o mesmo desenho da perseguição
  g.save(); g.lineCap = g.lineJoin = 'round'; g.translate(x, -y); g.globalAlpha = .13; g.fillStyle = '#000'; g.beginPath(); g.ellipse(-4, 14, 60 * k, 104 * k, inclina * R, 0, 7); g.fill(); g.globalAlpha = 1; g.rotate(inclina * R); g.scale(k * (1 + .07 * amassa), k * (1 - .09 * amassa));
  caps(g, 74, '#17131c', [-840, -552, -100, -67]); caps(g, 66, PELE, [-840, -552, -100, -67]); g.drawImage(corpo, -166, -126, 240, 244); caps(g, 66, PELE, [-840, -552, -100, -67]); g.restore();
}
// Risco de borracha sobre o que existia: o papel volta, com farelo
export function apagado(g: G, papel: string | CanvasPattern, x0: number, x1: number, y0: number, y1: number, u: number) { if (u <= 0) return; g.save(); g.strokeStyle = papel; g.lineCap = 'round'; g.lineWidth = 34; g.beginPath(); const n = 7; for (let i = 0; i < n; i++) { const q = prende(u * n - i), y = entre(y1, y0, i / (n - 1)); if (q <= 0) break; const a = i & 1 ? x1 : x0, b = i & 1 ? x0 : x1; g.moveTo(a, -y); g.lineTo(entre(a, b, q), -y + (i & 1 ? 12 : -12) * q); } g.stroke(); g.restore(); }
export function farelo(g: G, x: number, y: number, n: number, t: number, sem = 0, cor = '#dd7089') { g.save(); g.strokeStyle = cor; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < n; i++) { const a = x + (acaso(i + sem) - .5) * 150, b = -y - 3 - 26 * Math.abs(Math.sin(t * 9 + i * 2.1)) * acaso(i * 3 + sem) * prende(1.4 - t * .4); g.moveTo(a, b); g.quadraticCurveTo(a + 3, b - 5, a + 8, b - 1); } g.stroke(); g.restore(); }
export function mancha(g: G, x: number, y: number, w: number, tinta: string, sem = 1, forca = 1) { g.save(); g.strokeStyle = tinta; g.lineCap = 'round'; for (let i = 0; i < 24; i++) { const a = x + (acaso(i + sem) - .5) * w, b = -y + (acaso(i * 3 + sem) - .5) * w * .55, l = w * (.16 + .2 * acaso(i * 7 + sem)); g.globalAlpha = (.03 + .055 * acaso(i * 5 + sem)) * forca; g.lineWidth = 8 + 14 * acaso(i * 11 + sem); g.beginPath(); g.moveTo(a, b); g.lineTo(a + l, b - l * .4); g.stroke(); } g.restore(); }
// Um desenho que ficou pelo caminho. falta: o que ninguém terminou
export function incompleto(g: G, x: number, y: number, tinta: string, falta: 'pernas' | 'braco' | 'metade' | 'contorno', forca = .5, lado = 1) {
  const r = esqueleto(x, y, falta === 'braco' ? { ...POSES.aberto, aB: -30 } : falta === 'contorno' ? POSES.larga : POSES.pe, lado), l = (p: { x: number; y: number }[], n = p.length) => { g.beginPath(); p.slice(0, n).forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q.x + (acaso(q.x + i) - .5) * 2, -q.y)); g.stroke(); }; g.save(); g.globalAlpha = forca; g.strokeStyle = tinta; g.lineCap = g.lineJoin = 'round'; g.lineWidth = 4.4;
  if (falta === 'contorno') g.setLineDash([7, 8]); for (const d of [0, 1.8]) { g.beginPath(); g.arc(r.head.x + d, -r.head.y - d, 10, .4 + d, 6.4 + d * .5); g.stroke(); if (falta === 'metade' && d) break; l([r.neck, r.mid, r.hip], falta === 'metade' ? 2 : 3); if (d) { g.globalAlpha *= .5; continue; } l(r.armF); if (falta !== 'braco' && falta !== 'metade') l(r.armB); if (falta === 'braco') l(r.armB, 2); if (falta !== 'pernas' && falta !== 'metade') { l(r.legF); l(r.legB); } else if (falta === 'pernas') l(r.legF, 2); } g.restore();
}

// ——— Pingo ——— gota de tinta: curioso, engraçado e medroso
export interface Humor { olha?: number; olhaY?: number; medo?: number; pisca?: boolean; feliz?: number }
export function pingo(g: G, x: number, y: number, t: number, h: Humor = {}, k = 1, cor = TINTA, papel = CREME) {
  const medo = h.medo ?? 0, treme = medo * 1.5 * Math.sin(t * 46), s = 1 + .05 * Math.sin(t * 5.2), sx = k * (2 - s) * (1 + .12 * medo), sy = k * s * (1 - .16 * medo), ox = (h.olha ?? 0) * 4.4, oy = -(h.olhaY ?? 0) * 3.4;
  g.save(); g.translate(x + treme, -y); g.scale(sx, sy); g.lineCap = g.lineJoin = 'round'; const corpo = new Path2D(); corpo.moveTo(3 + 4 * (h.olha ?? 0), -58); corpo.bezierCurveTo(6, -46, 24, -34, 24, -18); corpo.bezierCurveTo(24, -3, 13, 1, 0, 1); corpo.bezierCurveTo(-13, 1, -24, -3, -24, -18); corpo.bezierCurveTo(-24, -34, -6, -44, 3 + 4 * (h.olha ?? 0), -58);
  g.strokeStyle = papel; g.lineWidth = 6; g.stroke(corpo); g.fillStyle = cor; g.fill(corpo); g.strokeStyle = papel; g.lineWidth = 2.6; g.globalAlpha = .5; g.beginPath(); g.arc(-7, -19, 13, 2.5, 3.6); g.stroke(); g.globalAlpha = 1;
  for (const d of [-1, 1]) { g.fillStyle = papel; if (h.pisca) { g.strokeStyle = papel; g.lineWidth = 2.8; g.beginPath(); g.arc(d * 8, -20, 4.6, .3, 2.84); g.stroke(); continue; } g.beginPath(); g.ellipse(d * 8, -21, 6.2 + medo * .8, 7.4 + 1.6 * medo, 0, 0, 7); g.fill(); g.fillStyle = cor; g.beginPath(); g.arc(d * 8 + ox * .75, -21 + oy, 2.9 - .8 * medo, 0, 7); g.fill(); }
  g.strokeStyle = papel; g.lineWidth = 2.4; g.beginPath(); if (medo > .5) for (let i = 0; i <= 4; i++) g[i ? 'lineTo' : 'moveTo'](-5 + i * 2.5 + ox * .4, -9 + (i & 1 ? -1.4 : 1.2)); else if (h.feliz) g.arc(ox * .4, -11.5, 4.4, .2, 2.9); else g.ellipse(ox * .4, -9, 2, 2.4, 0, 0, 7); g.stroke(); g.restore();
}
// ——— Dobra ——— origami pequeno: criativo, calmo e engenhoso. abre: 0 = folha quase plana, 1 = de pé
export function dobra(g: G, x: number, y: number, t: number, o: { abre?: number; olha?: number; pisca?: boolean; ergue?: number } = {}, k = 1, tinta = TINTA) {
  const a = o.abre ?? 1, l = o.olha ?? -1, b = 1.6 * Math.sin(t * 1.9), e = o.ergue ?? 0; g.save(); g.translate(x, -y); g.scale(k * (l < 0 ? 1 : -1), k * (.12 + .88 * a)); g.lineJoin = 'round'; g.strokeStyle = tinta; g.lineWidth = 3.2;
  const f = (cor: string, ...p: number[]) => { g.fillStyle = cor; g.beginPath(); for (let i = 0; i < p.length; i += 2) g[i ? 'lineTo' : 'moveTo'](p[i], p[i + 1]); g.closePath(); g.fill(); g.stroke(); }, C1 = '#fffdf6', C2 = '#e9dfc6', C3 = '#d3c29c', AZ = '#7fb0a8', AZ2 = '#5f9189';
  f(C3, 26, -14, 58, -46 - e * 10 + b, 40, -8); // rabo dobrado
  f(C2, -14, -30, 34, -26, 24, 0, 12, 0, 8, -11, -8, -11, -11, 0, -23, 0); f(C1, -14, -30, 34, -26, 6, -13); // corpo e patas
  f(AZ2, -30, -58 + b, -24, -84 + b - e * 8, -8, -60 + b); f(AZ, -8, -60 + b, 6, -82 + b - e * 8, 9, -52 + b); // orelhas
  f(C1, -30, -58 + b, 9, -56 + b, -13, -26 + b); f(C2, -13, -57 + b, 9, -56 + b, -13, -26 + b); // cabeça em duas faces
  g.fillStyle = tinta; if (o.pisca) { g.lineWidth = 2.4; g.beginPath(); g.moveTo(-23, -49 + b); g.lineTo(-17, -48 + b); g.moveTo(-9, -48 + b); g.lineTo(-3, -49 + b); g.stroke(); } else { g.beginPath(); g.arc(-20, -49 + b, 2.6, 0, 7); g.arc(-6, -49 + b, 2.6, 0, 7); g.fill(); } g.restore();
}
// Aviãozinho de papel, visto de lado
export function aviao(g: G, x: number, y: number, gira: number, k = 1, tinta = TINTA) { g.save(); g.translate(x, -y); g.rotate(-gira * R); g.scale(k, k); g.lineJoin = 'round'; g.strokeStyle = tinta; g.lineWidth = 3.4 / k; const f = (c: string, ...p: number[]) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < p.length; i += 2) g[i ? 'lineTo' : 'moveTo'](p[i], p[i + 1]); g.closePath(); g.fill(); g.stroke(); }; f('#d3c29c', 96, 0, -70, -26, -52, 8); f('#fffdf6', 96, 0, -84, 4, -52, 8); f('#e9dfc6', 96, 0, -52, 8, -46, 34); g.restore(); }
export function escreve(g: G, s: string, x: number, y: number, tam: number, cor: string, u = 1, gira = -.03, risca = true) { // letra de mão que aparece da esquerda para a direita
  if (u <= 0) return; g.save(); g.translate(x, -y); g.rotate(gira); g.font = `${tam}px 'Caveat Brush'`; g.textAlign = 'left'; const l = g.measureText(s).width; g.beginPath(); g.rect(-8, -tam * 1.1, (l + 16) * prende(u / .82), tam * 1.7); g.save(); g.clip(); g.fillStyle = cor; g.fillText(s, 0, 0); g.restore(); if (risca && u > .82) { g.strokeStyle = cor; g.lineWidth = tam * .09; g.lineCap = 'round'; const w = l * prende((u - .82) / .18); g.beginPath(); g.moveTo(-2, tam * .3); g.quadraticCurveTo(w * .5, tam * .16, w, tam * .27); g.stroke(); } g.restore();
}
