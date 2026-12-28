import { REGRAS } from './regras';
import { MAX } from './flow';
import type { Game } from './game';
import * as lab2 from './lab2-desenho';
import { alturaRegua, subida, type Floor, type Level, type Obs } from './level';
import { caminhos, placas } from './rotas-desenho';
import { FUNDO } from './physics';
import type { Pt, Rig } from './skeleton';
import { pintor } from './cosmeticos/pintor';
import { cargaDe } from './cosmeticos/carga';
import type { Aura } from './cosmeticos/desenho/flow';
import { hexOf, type Skin } from './skins';
import { ALTURA as H, CHAO as GROUND, Camera } from './camera';
import { ESTILOS, decalque, fundo, graficos } from './cenario';
import { Stick } from './stick';
import * as corrida from './supercorrida-desenho';
import { por } from './cosmeticos/carga';

export interface Theme { paper: string; grid: string; ink: string; accent: string; fill: string; soft: string; f: 0 | 1 | 2 | 3 | 4 | 5 | 6 } // f = família: 0 caderno, 1 papel técnico, 2 quadrinhos, 3 papel dobrado, 4 papel velho, 5 papel isométrico, 6 mapa
export const THEMES: Theme[] = [
  { paper: '#f7f3e6', grid: '#c3d8e8', ink: '#1c1c22', accent: '#d6322c', fill: '#fffdf6', soft: '#b9b4a6', f: 0 },
  { paper: '#1b4b86', grid: '#2f639f', ink: '#f1f6ff', accent: '#ffb703', fill: '#255a99', soft: '#6e9acb', f: 1 },
  { paper: '#ffd440', grid: '#f9b52e', ink: '#17131c', accent: '#e0223a', fill: '#fff8e0', soft: '#e79a1c', f: 2 },
  { paper: '#0f3f63', grid: '#17507a', ink: '#f4f9ff', accent: '#ff8f4a', fill: '#195278', soft: '#6ba3c4', f: 1 },
  { paper: '#f6e9c6', grid: '#f0d3a4', ink: '#17131c', accent: '#d81f3a', fill: '#fffdf4', soft: '#c3a974', f: 2 },
  { paper: '#e2eef0', grid: '#d3e3e6', ink: '#1f2440', accent: '#d8472b', fill: '#fffdf6', soft: '#9fb9c4', f: 3 },
  { paper: '#fbe5d2', grid: '#f4d6be', ink: '#2a1f40', accent: '#0a7a80', fill: '#fffdf6', soft: '#d0a48c', f: 3 },
  { paper: '#3c201e', grid: '#4a2a26', ink: '#fbeedb', accent: '#ffb238', fill: '#5b3029', soft: '#a06c58', f: 4 },
  { paper: '#cfb892', grid: '#bfa67d', ink: '#1c1310', accent: '#ad1f16', fill: '#ecdcb9', soft: '#93754f', f: 4 },
  { paper: '#ebe7f6', grid: '#d5cdeb', ink: '#1d1740', accent: '#d6246e', fill: '#fdfbff', soft: '#a79cc9', f: 5 },
  { paper: '#2a2152', grid: '#3a2f6b', ink: '#f4f0ff', accent: '#ffc53d', fill: '#40357a', soft: '#8b7fc4', f: 5 },
  { paper: '#ffbf8f', grid: '#f7ab78', ink: '#2c1233', accent: '#b3123f', fill: '#fff1e0', soft: '#c98264', f: 6 },
  { paper: '#0f3f3c', grid: '#18514c', ink: '#f1fbf4', accent: '#ff8a5c', fill: '#1c5a52', soft: '#66a697', f: 6 },
];
// Cenário desenhado uma vez só: cada trecho de chão, obstáculo e rabisco vira um Path2D reaproveitado
interface Chunk { x0: number; x1: number; y: number; dx: number; line: Path2D; hatch: Path2D } // dx = quanto as coordenadas andaram desde que foi desenhado
type Pen = Path2D | CanvasRenderingContext2D;
const hash = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

// Papel com memória: 480 × 480 que se repetem sem emenda. No origami, vincos em diagonal; no papel velho, facetas de amassado e fibras
function trama(g: CanvasRenderingContext2D, t: Theme) {
  const L = 480; g.fillStyle = t.paper; g.fillRect(0, 0, L, L); if (t.f === 3) {
    g.fillStyle = t.grid; for (const p of [[0, 0, 240, 0, 0, 240], [480, 480, 240, 480, 480, 240], [240, 240, 480, 0, 480, 240], [240, 240, 0, 480, 0, 240]]) { g.globalAlpha = .5; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[2], p[3]); g.lineTo(p[4], p[5]); g.fill(); }
    g.globalAlpha = .8; g.strokeStyle = t.fill; g.lineWidth = 2; g.beginPath(); for (const p of [[0, 0, L, L], [L, 0, 0, L], [240, 0, 240, L], [0, 240, L, 240]]) { g.moveTo(p[0], p[1]); g.lineTo(p[2], p[3]); } g.stroke(); g.globalAlpha = 1; return;
  }
  // papel isométrico: três direções de linha, que fecham em 480 sem emenda
  if (t.f === 5) { g.strokeStyle = t.grid; g.lineWidth = 1.5; g.beginPath(); for (let x = 0; x <= L; x += 40) { g.moveTo(x, 0); g.lineTo(x, L); } for (let y = -L; y <= L * 2; y += 48) { g.moveTo(0, y); g.lineTo(L, y + 288); g.moveTo(0, y); g.lineTo(L, y - 288); } g.stroke(); return; }
  // mapa: curvas de nível. Senos de período 480 fecham sozinhos dos dois lados
  if (t.f === 6) { const W = Math.PI * 2 / L; g.strokeStyle = t.grid; for (let i = -2; i < 14; i++) { g.lineWidth = i % 4 ? 1.6 : 3; g.beginPath(); for (let x = -8; x <= L + 8; x += 8) { const y = i * 40 + 34 * Math.sin(W * x + i * Math.PI / 6) + 16 * Math.sin(W * 2 * x + i * Math.PI / 3); if (x < 0) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke(); } return; }
  const N = 5, q = L / N, at = (i: number, j: number) => { const a = (i + N) % N, b = (j + N) % N; return [i * q + (hash(a * 7 + b * 13) - .5) * q * .7, j * q + (hash(a * 11 + b * 17 + 5) - .5) * q * .7]; };
  for (let i = -1; i <= N; i++) for (let j = -1; j <= N; j++) { const A = at(i, j), B = at(i + 1, j), C = at(i, j + 1), D = at(i + 1, j + 1), s = (i + N) % N * 3 + (j + N) % N * 5; for (const [k, p] of [[0, [A, B, C]], [1, [B, D, C]]] as const) { const v = hash(s + k * 9); g.globalAlpha = .55 * v; g.fillStyle = v > .5 ? t.grid : t.paper; g.beginPath(); g.moveTo(p[0][0], p[0][1]); g.lineTo(p[1][0], p[1][1]); g.lineTo(p[2][0], p[2][1]); g.fill(); } g.globalAlpha = .55; g.strokeStyle = t.grid; g.lineWidth = 1.6; g.beginPath(); g.moveTo(B[0], B[1]); g.lineTo(A[0], A[1]); g.lineTo(C[0], C[1]); g.stroke(); }
  g.globalAlpha = .5; g.strokeStyle = t.soft; g.lineWidth = 1; g.beginPath(); for (let i = 0; i < 40; i++) { const x = 10 + 455 * hash(i * 3 + 1), y = 6 + 465 * hash(i * 5 + 2); g.moveTo(x, y); g.lineTo(x + 7 * hash(i), y + 5 * (hash(i * 7) - .5)); } g.stroke(); g.globalAlpha = 1;
}
export interface Espectro { rig: Rig; dx: number; alfa: number; cor: string; nome?: string } // dx: do lugar do rig até o lugar na página de agora
type Camada = (g: CanvasRenderingContext2D, gm: Game, t: Theme, a: number, b: number) => void;
interface Lado { stick: Stick; rx: number }
export class Renderer {
  private g: CanvasRenderingContext2D; private w = 0; private h = 0; private boil = 0;
  alivio = 0; get carga() { return cargaDe(this.nivel, this.alivio, this.calmo); } // alivio: no Auto, os efeitos dos cosméticos cedem antes do cenário
  nivel = 0; setNivel(n: number) { if (n === this.nivel) return; this.nivel = n; graficos(n); this.resize(); }
  tidos: ReadonlySet<string> = new Set(); // fragmentos que o jogador já tem: aparecem só como marca
  cam = new Camera(); menu = false; quality = 1; private cw = 0; private ch = 0;
  private chunks: Chunk[] = []; private built: Level | null = null; private obsPath = new WeakMap<Obs, Path2D[]>(); private versao = 0; private prontos = new WeakMap<Floor, number>(); private dots: HTMLCanvasElement[] = [];
  stick = new Stick(); tremor = true; calmo = false; enfeite: ((g: CanvasRenderingContext2D, W: number, H: number, x: number, t: number, escuro: boolean, parado: boolean) => void) | null = null; // evento sazonal, atrás do chão
  private trail: (Pt & { t: number })[] = []; private time = 0;
  constructor(private cv: HTMLCanvasElement, solid = true) { this.g = cv.getContext('2d', { alpha: !solid })!; }
  resize(w = this.cw, h = this.ch) { this.cw = w; this.ch = h; const d = Math.min([2, 1.5, 1][this.nivel], devicePixelRatio || 1) * this.quality; this.w = this.cv.width = Math.round(w * d); this.h = this.cv.height = Math.round(h * d); }
  get skin() { return this.stick.skin; } set skin(s: Skin) { this.stick.skin = s; }
  snap(x: number, y: number) { this.cam.snap(x, y); this.stick.reset(); this.trail = []; this.memoria.length = 0; this.vitoria = null; }

  private line(x0: number, y0: number, x1: number, y1: number, seed: number, amp = 1.6, g: Pen = this.g) {
    const j = (k: number) => (hash(seed * 7.3 + k + this.boil * 31) - .5) * 2 * amp;
    g.moveTo(x0 + j(1), y0 + j(2)); g.quadraticCurveTo((x0 + x1) / 2 + j(3) * 1.5, (y0 + y1) / 2 + j(4) * 1.5, x1 + j(5), y1 + j(6));
  }
  private box(x: number, y: number, w: number, h: number, seed: number, g: Pen = this.g) {
    this.line(x, y, x + w, y, seed, 1.6, g); this.line(x + w, y, x + w, y + h, seed + 1, 1.6, g); this.line(x + w, y + h, x, y + h, seed + 2, 1.6, g); this.line(x, y + h, x, y, seed + 3, 1.6, g);
  }

  draw(gm: Game, rig: Rig, dt: number, time: number, focus = 0, close = 1) {
    const g = this.g, p = gm.v, lv = gm.level, I = gm.p.imp, fl = Math.max(gm.flow.level, I.e * 1.1); this.time = time; this.stick.vento = 1.5 + .9 * I.e; this.stick.estica = 1 + .42 * I.e; this.boil = 0; this.menu = close > 1.5; if (this.built !== lv) this.build(lv); else if (this.versao !== lv.versao) this.cresce(lv);
    this.stick.calmo = this.calmo; if (this.calmo) gm.kick = gm.impX = gm.impY = 0;
    const K = this.cam; K.update(gm, p, this.w / this.h, !focus, dt);
    const s = this.h / H * K.zoom * close, vw = this.w / s, vh = this.h / s, tr = this.tremor && !this.calmo ? 1 : 0, sh = gm.shake * .2 * tr;
    const left = K.x - vw * (focus || K.focus) + K.ix * tr + Math.sin(time * 61) * sh, top = -K.y - GROUND * vh / H - K.iy * tr + Math.sin(time * 47 + 1) * sh, right = left + vw; this.vista_ = [left - 90, right + 90];
    g.setTransform(s, 0, 0, s, -left * s, -top * s); g.lineCap = g.lineJoin = 'round';

    const E = gm.era; if (E.on && dt > 0 && gm.over !== 'caught') E.room += (Math.max(170, Math.min(460, p.x - left)) - E.room) * Math.min(1, dt * 4);
    lv.pages.forEach((x0, i) => {
      const a = Math.max(left - 5, i ? x0 : left - 5), b = Math.min(right + 5, lv.pages[i + 1] ?? right + 5); if (a >= b) return;
      g.save(); g.beginPath(); g.rect(a, top - 5, b - a, vh + 10); g.clip(); this.page(gm, lv.temas[i], a, b, top, vh, i); g.restore();
    });
    g.save(); if (E.on) { g.beginPath(); g.rect(Math.max(left, gm.er.wiped - 40), top, right + 20, vh); g.clip(); } this.inkTrail(gm, rig, dt); g.restore(); this.aura(gm, rig, dt); if (this.vitoria) { this.vitoria.u += dt; this.festa(gm, false); }
    lv.pages.forEach((x0, i) => {
      const a = Math.max(left - 5, i ? x0 : left - 5), b = Math.min(right + 5, lv.pages[i + 1] ?? right + 5); if (a >= b) return;
      if (E.on && a < gm.er.wiped + 24) { g.save(); g.beginPath(); g.rect(a, top - 5, b - a, vh + 10); g.clip(); this.wipe(gm, lv.temas[i], a, b, top, vh); g.restore(); }
      if (i && x0 > left - 90 && x0 < right + 90 && !ESTILOS[gm.estiloDe(i)]) this.dobra(x0, top, vh);
    });
    const th = THEMES[gm.pageAt(p.x)];

    if (this.rival) this.espectro(this.rival, this.lado0, gm, s, left, right, dt); for (let i = 0; i < this.vivos.length; i++) this.espectro(this.vivos[i], this.lados[i] ??= { stick: new Stick(), rx: NaN }, gm, s, left, right, dt);
    const caiu = p.st === 'fall' && gm.p.landed < 0; if (caiu) this.splat(p.x, -p.y, th.ink, gm.cor);
    g.save();
    if (I.e) corrida.vento(g, gm, hexOf(this.skin), th, time, por(this.carga, 20, 12, 6), this.calmo);
    this.stick.step(rig, lv, dt); if (E.end >= 0) this.vanish(gm, rig, th, s, left, top); else if (!caiu) this.stick.draw(g, rig, th); g.restore();

    if (I.ativo && (I.prep > .05 || I.toques < 2)) corrida.convite(g, gm, th, time, this.calmo);
    if (this.vitoria) this.festa(gm, true);
    const back = (1 - gm.alpha) / 120; for (const q of gm.parts) { if (q.life <= 0 || q.x < left - 10) continue; g.globalAlpha = Math.min(1, q.life / q.max * 1.6); g.fillStyle = q.c; g.beginPath(); g.ellipse(q.x - q.vx * back, -q.y + q.vy * back, q.r * 1.5, q.r * .8, q.r * 3, 0, 7); g.fill(); }
    g.globalAlpha = 1; this.boil = Math.floor(time * 7) % 3; if (E.on && E.danger > .5) this.marks(left, top, vh, th.ink, (E.danger - .5) * 2); this.eraser(gm, left); if (fl > .9 && !this.calmo) this.corners(left, top, vw, vh, th.ink, (fl - .9) * 10);
    if (!gm.over && (p.st === 'hang' || (p.st === 'fall' && p.chance) || p.st === 'salva')) { // a única tentativa: a seta esvazia junto com o tempo que resta
      const nf = lv.floors[p.fi + 1], x = nf.x0 - 34, y = -nf.y - 58 + 4 * Math.sin(time * 14), k = p.st === 'hang' ? 1 - p.u : 1; g.save(); g.translate(x, y); g.beginPath(); g.moveTo(0, -46); g.lineTo(34, -8); g.lineTo(14, -10); g.lineTo(15, 32); g.lineTo(-15, 32); g.lineTo(-14, -10); g.lineTo(-34, -8); g.closePath();
      g.lineWidth = 12; g.strokeStyle = th.paper; g.stroke(); g.fillStyle = th.paper; g.fill(); g.save(); g.clip(); g.fillStyle = th.accent; g.fillRect(-40, 34 - 84 * k, 80, 90); g.restore(); g.lineWidth = 4; g.strokeStyle = th.ink; g.stroke(); g.restore();
    }
    if (p.st === 'wall' && p.t > .1 && !gm.over) { const k = 5 * Math.sin(time * 9), x = p.x - 34, y = -p.y - 132; g.font = "34px 'Caveat Brush'"; g.textAlign = 'center'; g.lineWidth = 8; g.strokeStyle = th.paper; g.fillStyle = th.accent; g.strokeText('↑ escale!', x, y + k); g.fillText('↑ escale!', x, y + k); }
    g.textAlign = 'center';
    for (const q of gm.pops) if (q.nota) { // precisão em destaque, nome da manobra discreto embaixo
      if (q.life <= 0) continue; const c = THEMES[gm.pageAt(q.x)], n = q.nota, e = Math.max(0, q.life - .86) / .14, z = [0, 19, 25, 32][n] * (1 + (n === 3 ? .5 : .15) * e * e), y = -q.y - (1 - q.life) * 26, qx = q.x - p.speed * .6 * back, al = Math.min(1, q.life * 3);
      g.lineWidth = 6; g.strokeStyle = c.paper; g.globalAlpha = al * [0, .7, .9, 1][n]; g.font = `${z.toFixed(1)}px 'Caveat Brush'`; g.fillStyle = n === 3 ? c.accent : c.ink; g.strokeText(q.s, qx, y); g.fillText(q.s, qx, y);
      if (q.sub) { g.globalAlpha = al * .62; g.lineWidth = 4; g.font = "17px 'Patrick Hand'"; g.fillStyle = c.ink; g.strokeText(q.sub, qx, y + 18); g.fillText(q.sub, qx, y + 18); }
    } else {
      if (q.life <= 0) continue; const qx = q.x - p.speed * .6 * back;
      g.globalAlpha = Math.min(1, q.life * 3); g.font = `${q.big ? 34 : 25}px 'Caveat Brush'`; g.lineWidth = 6;
      const c = THEMES[gm.pageAt(q.x)]; g.strokeStyle = c.paper; g.fillStyle = q.bad ? c.ink : c.accent;
      g.strokeText(q.s, qx, -q.y - (1 - q.life) * 30); g.fillText(q.s, qx, -q.y - (1 - q.life) * 30);
      if (q.sub) { g.font = "19px 'Caveat Brush'"; g.fillStyle = c.ink; g.strokeText(q.sub, qx, -q.y - (1 - q.life) * 30 + 19); g.fillText(q.sub, qx, -q.y - (1 - q.life) * 30 + 19); }
    }
    g.globalAlpha = 1;
  }

  // ——— Oficina ——— ganchos vazios no jogo de sempre: adesivos ficam atrás do chão, etiquetas na frente das peças. vista desenha a pista parada, de qualquer lugar e a qualquer distância
  adesivos: Camada | null = null; etiquetas: Camada | null = null; private parada = 0; // parada = quantas vezes mais larga fica a malha do papel, vista de longe
  vista(gm: Game, left: number, top: number, z: number, sobre: (g: CanvasRenderingContext2D, d: number) => void) {
    const g = this.g, lv = gm.level, d = this.w / this.cw, s = z * d, vw = this.w / s, vh = this.h / s, right = left + vw, x = gm.v.x; this.time = this.boil = 0; this.menu = false; if (this.built !== lv) this.build(lv); this.cam.x = left + vw * .33; this.cam.y = -top - GROUND * vh / H; this.vista_ = [left - 90, right + 90]; this.parada = Math.max(1, Math.round(.34 / z));
    g.setTransform(s, 0, 0, s, -left * s, -top * s); g.lineCap = g.lineJoin = 'round'; lv.pages.forEach((x0, i) => { const a = Math.max(left - 5, i ? x0 : left - 5), b = Math.min(right + 5, lv.pages[i + 1] ?? right + 5); if (a >= b) return; g.save(); g.beginPath(); g.rect(a, top - 5, b - a, vh + 10); g.clip(); this.page(gm, lv.temas[i], a, b, top, vh, i); g.restore(); });
    lv.pages.forEach((x0, i) => { if (i && x0 > left - 90 && x0 < right + 90 && !ESTILOS[gm.estiloDe(i)]) this.dobra(x0, top, vh); }); gm.v.x = x; this.parada = 0; g.setTransform(d, 0, 0, d, 0, 0); sobre(g, d);
  }
  // ——— Fantasma ——— desenhado inteiro à parte e só depois posto na página, para a transparência não mostrar as emendas do corpo
  rival: Espectro | null = null; private lado0: Lado = { stick: new Stick(), rx: NaN }; private lencol: HTMLCanvasElement | null = null;
  vivos: Espectro[] = []; private lados: Lado[] = []; // quem corre agora, no multiplayer: até três, cada um com o seu pano
  private espectro(R: Espectro, o: Lado, gm: Game, s: number, left: number, right: number, dt: number) {
    const L = 88, h = R.rig.hip, x = h.x + R.dx, y = -h.y - 12; if (x < left - L || x > right + L || R.alfa <= 0) { o.rx = NaN; return; } const t = THEMES[gm.pageAt(x)], pano = this.nivel < 2, c = this.lencol ??= document.createElement('canvas'), z = Math.min(s, [9, 1.6, 1][this.nivel] ?? 1), w = Math.ceil(L * 2 * z), q = c.getContext('2d')!;
    if (c.width !== w) c.width = c.height = w; else { q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, w, w); } if (pano) { if (!(Math.abs(h.x - o.rx) < 60)) o.stick.reset(); o.rx = h.x; o.stick.step(R.rig, null, dt); }
    q.setTransform(z, 0, 0, z, (L - h.x) * z, (L + 12 + h.y) * z); q.lineCap = q.lineJoin = 'round'; o.stick.silhueta(q, R.rig, t.ink, t.paper, R.cor, pano); const g = this.g; g.save(); g.globalAlpha = .52 * R.alfa; g.drawImage(c, x - L, y - L, L * 2, L * 2);
    if (R.nome) { g.globalAlpha = Math.min(1, .8 * R.alfa); g.font = "19px 'Caveat Brush'"; g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = t.paper; g.fillStyle = t.ink; g.strokeText(R.nome, x, y - 74); g.fillText(R.nome, x, y - 74); } g.restore();
  }
  // Anotação solta na página: alguém escreveu, e não foi o Rabisco
  private bilhete(q: { x: number; y: number; s: string; d?: boolean }, t: Theme, estilo = 0) { if (q.d) { this.recado(q, t, estilo); return; } // ~palavra~ sai riscada; na prancha é uma tira de fita, no gibi uma legenda
    const g = this.g, risco = q.s.includes('~'), s = risco ? q.s.replace(/~/g, '') : q.s; g.save(); g.translate(q.x, -q.y - 224); g.rotate(-.035); g.font = "27px 'Caveat Brush'"; g.textAlign = 'left';
    if (estilo) { const l = g.measureText(s).width, r = estilo !== 2; if (r) g.translate(0, -8); g.fillStyle = ['', '#dfe8ec', '#ffe594', '#fffdf6', '#ecd9b6', '#fdfbff', '#fff1e0'][estilo]; g.strokeStyle = r ? t.paper : t.ink; g.lineWidth = r ? 0 : 3.4; g.beginPath(); g.moveTo(-16, -27); g.lineTo(l + 16, -29); if (r) for (let i = 1; i < 5; i++) g.lineTo(l + 16 + (i & 1 ? -5 : 0), -29 + i * 10); else g.lineTo(l + 15, 13); g.lineTo(l + 16, 13); g.lineTo(-15, 14); if (r) for (let i = 1; i < 4; i++) g.lineTo(-15 + (i & 1 ? 5 : 0), 14 - i * 10); g.closePath(); g.fill(); if (!r) g.stroke(); t = { ...t, ink: '#17131c', accent: '#d6322c' }; }
    else { g.lineWidth = 7; g.strokeStyle = t.paper; g.strokeText(s, 0, 0); } g.globalAlpha = estilo ? .92 : .72; g.fillStyle = t.ink; g.fillText(s, 0, 0); g.globalAlpha = .8; g.strokeStyle = t.accent; g.lineWidth = 2.4; const w = s.length * 10.4; g.beginPath(); if (!estilo) { g.moveTo(-2, 9); g.quadraticCurveTo(w * .5, 4, w, 8); }
    if (risco) { const [a, m] = q.s.split('~'), x = g.measureText(a).width, l = g.measureText(m).width; for (const d of [0, 6]) { g.moveTo(x - 4, -5 - d); g.lineTo(x + l + 5, -13 + d); } } g.stroke(); g.restore();
  }
  // Recado do Desenhista: lápis vermelho apertado, sublinhado duas vezes. Fora do papel quadriculado, numa tira branca
  private recado(q: { x: number; y: number; s: string }, t: Theme, estilo: number) {
    const g = this.g; g.save(); g.translate(q.x, -q.y - 226); g.rotate(-.05); g.font = "31px 'Caveat Brush'"; g.textAlign = 'left'; const l = g.measureText(q.s).width; if (estilo || t.f) { g.fillStyle = '#fffdf6'; g.strokeStyle = '#17131c'; g.lineWidth = 3; g.beginPath(); g.moveTo(-18, -32); g.lineTo(l + 18, -34); g.lineTo(l + 14, -10); g.lineTo(l + 19, 20); g.lineTo(-16, 21); g.lineTo(-13, -6); g.closePath(); g.fill(); g.stroke(); } else { g.lineWidth = 8; g.strokeStyle = t.paper; g.strokeText(q.s, 0, 0); }
    g.fillStyle = g.strokeStyle = '#b3261e'; g.fillText(q.s, 0, 0); g.lineWidth = 2.6; g.beginPath(); g.moveTo(-3, 8); g.quadraticCurveTo(l * .5, 4, l, 9); g.moveTo(l * .1, 14); g.quadraticCurveTo(l * .5, 10, l * .82, 14); g.stroke(); g.restore();
  }
  // Chegada: um lápis fincado no chão com um lenço vermelho amarrado. Na última fase, a folha acaba logo depois e aparece a mesa
  private chegada(gm: Game, lv: Level, t: Theme, top: number, bot: number) {
    const g = this.g, x = lv.end + 46; let y = -lv.floors[lv.floors.length - 1].y; g.save(); g.lineJoin = g.lineCap = 'round';
    const J = ESTILOS[lv.estilo]; if (lv.final && J) J.alem(g, lv.end + 330, top, bot, y, gm.over === 'win' ? { x: gm.v.x, y: -gm.v.y, u: gm.overT } : undefined); else if (lv.final) {
      const b = lv.end + 330; g.fillStyle = '#c99f6b'; g.beginPath(); g.moveTo(b, top - 10); for (let i = 0, q = top - 10; q < bot + 20; q += 22, i++) g.lineTo(b + 7 * (hash(i * 3.1) - .5) * 2, q); g.lineTo(b + 1600, bot + 20); g.lineTo(b + 1600, top - 10); g.fill(); g.strokeStyle = t.ink; g.lineWidth = 4; g.stroke();
      g.strokeStyle = '#a87c49'; g.lineWidth = 2.4; g.beginPath(); for (let i = 0; i < 16; i++) { const q = top + i * 38 + 12; g.moveTo(b + 16, q); g.bezierCurveTo(b + 260, q + 14 * (hash(i) - .5), b + 520, q - 18 * hash(i + 4), b + 1500, q + 6); } g.stroke(); g.fillStyle = 'rgba(28,18,10,.22)'; g.fillRect(b + 3, top - 10, 15, bot - top + 30);
    }
    if (lv.final && lv.estilo === 4 && gm.over === 'win') y += 900 * Math.max(0, gm.overT - .4) ** 2; // o poste cai com a página
    const q = (f: string, ...p: number[]) => { g.fillStyle = f; g.beginPath(); for (let i = 0; i < p.length; i += 2) g[i ? 'lineTo' : 'moveTo'](x + p[i], y + p[i + 1]); g.closePath(); g.fill(); g.stroke(); }; g.strokeStyle = t.ink; g.lineWidth = 3.6;
    if (J) { J.chegada(g, x, y, q); g.strokeStyle = t.ink; } else { q('#f3dcb8', 0, 6, -10, -26, 10, -26); q('#ffd440', -10, -26, 10, -26, 10, -170, -10, -170); q('#cfc9b9', -10, -170, 10, -170, 10, -180, -10, -180); q('#f58ca0', -10, -180, 10, -180, 8, -198, -8, -198); }
    const v = this.calmo ? 0 : this.time * 5, o = (u: number) => 7 * u * Math.sin(v - u * 4); g.fillStyle = '#d6322c'; g.beginPath(); g.moveTo(x, y - 158); for (let i = 1; i <= 6; i++) { const u = i / 6; g.lineTo(x + 92 * u, y - 160 + 10 * u + o(u) * 1.4); } for (let i = 6; i >= 0; i--) { const u = i / 6; g.lineTo(x + (i === 6 ? 78 : 92 * u), y - 134 + 10 * u + o(u) * 1.4 - (i === 6 ? 10 : 0)); } g.closePath(); g.fill(); g.lineWidth = 3; g.stroke(); g.restore();
  }

  private build(lv: Level) { this.built = lv; this.chunks = []; this.obsPath = new WeakMap(); this.prontos = new WeakMap(); this.ponta = null; this.cresce(lv); }
  private ponta: Floor | null = null; // nas bifurcações, o piso que ainda vai continuar: o último pedaço dele é refeito quando ele cresce
  // Desenha o chão que ainda não foi desenhado. Na campanha é tudo de uma vez; no modo sem fim, só o que acabou de ser gerado
  private cresce(lv: Level) {
    const W = 420, semFim = lv.end === Infinity, ult = lv.floors[lv.floors.length - 1]; this.versao = lv.versao; if (semFim) { const lim = lv.floors[0].x0; while (this.chunks.length && this.chunks[0].x1 <= lim) this.chunks.shift(); }
    if (this.ponta) { const f = this.ponta, n = (this.prontos.get(f) ?? 1) - 1, i = this.chunks.findIndex(c => c.x0 === f.x0 + n * W && c.y === -f.y); if (i >= 0) { this.chunks.splice(i, 1); this.prontos.set(f, n); } } this.ponta = lv.rotas && !lv.rotas.ultima ? ult : null;
    for (const f of lv.floors) if (!f.papel && !f.desce) for (let k = this.prontos.get(f) ?? 0, x0 = f.x0 + k * W; x0 < f.x1; x0 += W) {
      if (semFim && f === ult && x0 + W > f.x1) break; // este pedaço ainda está crescendo
      if (!semFim && this.chunks.length > 400) break; const x1 = Math.min(f.x1, x0 + W), line = new Path2D(), hatch = new Path2D(), y = -f.y; this.prontos.set(f, ++k);
      for (let x = Math.ceil(x0 / 22) * 22; x < x1; x += 22) this.solo(lv, x, y, f.x0, x1, hatch);
      for (let x = x0; x < x1; x += 140) this.line(x, y, Math.min(x + 140, x1), y, x, 1.1, line);
      if (x0 === f.x0) this.line(x0, y, x0, y + 900, x0, 1.6, line); if (x1 === f.x1 && f !== this.ponta && !lv.floors[lv.floors.indexOf(f) + 1]?.desce) this.line(x1, y, x1, y + 900, x1 + 5, 1.6, line);
      this.chunks.push({ x0, x1, y, dx: 0, line, hatch });
    }
  }
  private risco(c: Chunk, p: Path2D) { const g = this.g; if (!c.dx) { g.stroke(p); return; } g.translate(c.dx, 0); g.stroke(p); g.translate(-c.dx, 0); }
  // As coordenadas voltaram para perto de zero: tudo o que guarda posição anda junto, e nada muda na tela
  desloca(d: number) { this.cam.desloca(d); this.stick.desloca(d); for (const q of this.trail) q.x -= d; for (const m of this.memoria) for (const l of m.rig) for (const q of l) q.x -= d; if (this.vitoria) this.vitoria.x -= d; for (const c of this.chunks) { c.x0 -= d; c.x1 -= d; c.dx -= d; } }
  // Distância escrita na página, atrás de tudo. O recorde do jogador é uma linha tracejada com o lenço amarrado
  private marca(q: { x: number; y: number; s: string; recorde: boolean }, t: Theme, top: number) {
    const g = this.g, y = -q.y; g.save(); g.textAlign = 'center'; g.lineJoin = 'round';
    if (q.recorde) {
      g.strokeStyle = t.accent; g.globalAlpha = .8; g.lineWidth = 3; g.setLineDash([10, 11]); g.beginPath(); g.moveTo(q.x, Math.max(top - 10, y - 205)); g.lineTo(q.x, y - 6); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; g.fillStyle = '#d6322c'; g.strokeStyle = t.ink; g.lineWidth = 2.6;
      const v = this.calmo ? 0 : this.time * 5; g.beginPath(); g.moveTo(q.x, y - 168); for (let i = 1; i <= 5; i++) g.lineTo(q.x + 13 * i, y - 168 + 4 * Math.sin(v - i)); g.lineTo(q.x + 54, y - 156 + 4 * Math.sin(v - 4)); for (let i = 5; i >= 0; i--) g.lineTo(q.x + 13 * i, y - 144 + 4 * Math.sin(v - i)); g.closePath(); g.fill(); g.stroke();
      g.font = "25px 'Caveat Brush'"; g.lineWidth = 7; g.strokeStyle = t.paper; g.fillStyle = t.accent; g.strokeText(q.s, q.x + 4, y - 184); g.fillText(q.s, q.x + 4, y - 184);
    } else { g.translate(q.x, y - 196); g.rotate(-.05); g.font = "58px 'Caveat Brush'"; g.lineWidth = 9; g.strokeStyle = t.paper; g.strokeText(q.s, 0, 0); g.globalAlpha = .55; g.fillStyle = t.ink; g.fillText(q.s, 0, 0); const w = g.measureText(q.s).width / 2 + 8; g.globalAlpha = .85; g.strokeStyle = t.accent; g.lineWidth = 4.5; g.beginPath(); g.moveTo(-w, 13); g.quadraticCurveTo(0, 5, w, 11); g.moveTo(-w * .7, 22); g.quadraticCurveTo(0, 15, w * .8, 19); g.stroke(); }
    g.restore();
  }
  // Textura do chão: grafite no caderno, corte técnico na planta, tijolo e sombra nos quadrinhos
  private solo(lv: Level, x: number, y: number, x0: number, x1: number, h: Path2D) {
    let n = lv.pages.length - 1; while (n > 0 && x < lv.pages[n]) n--; const pg = lv.temas[n], r = hash(x);
    if (pg === 5 || pg === 6) { // folhas coladas: a linha de corte e as abas dobradas
      if (x + 12 < x1) this.line(x, y + 13, x + 12, y + 13, x, .4, h); if (Math.round(x / 22) % 5 === 0 && x + 66 < x1) { this.line(x, y + 30, x + 33, y + 52, x, .5, h); this.line(x + 33, y + 52, x + 66, y + 30, x + 1, .5, h); if (r > .5) this.line(x + 33, y + 52, x + 33, y + 30, x + 2, .4, h); } return; }
    if (pg === 9 || pg === 10) { // blocos isométricos empilhados, vistos de lado
      const k = Math.round(x / 22); if (k % 2 === 0 && x + 44 < x1) { this.line(x, y + 20, x + 22, y + 32, x, .4, h); this.line(x + 22, y + 32, x + 44, y + 20, x + 1, .4, h); this.line(x + 22, y + 32, x + 22, y + 54, x + 2, .4, h); if (r > .5) { this.line(x, y + 44, x + 22, y + 56, x + 3, .4, h); this.line(x + 22, y + 56, x + 44, y + 44, x + 4, .4, h); } } if (k % 2 && x + 10 < x1) this.line(x, y + 9, Math.max(x0, x - 7), y + 13, x, .3, h); return; }
    if (pg === 11 || pg === 12) { // camadas de terra, como num corte de mapa
      if (x + 22 <= x1) { const c = (q: number, s: number) => y + s + 6 * Math.sin(q * .021 + s); this.line(x, c(x, 15), x + 22, c(x + 22, 15), x, .4, h); this.line(x, c(x, 34), x + 22, c(x + 22, 34), x + 1, .4, h); if (r > .45) this.line(x, c(x, 58), x + 22, c(x + 22, 58), x + 2, .4, h); } if (r > .76 && x + 12 < x1) { h.moveTo(x + 9, y + 26); h.arc(x + 6, y + 26, 3, 0, 7); } return; }
    if (pg === 7 || pg === 8) { // fibra do papel velho: riscos soltos e lascas
      const l = 8 + r * 22; this.line(x, y + 6 + 5 * r, Math.max(x0, x - l * .4), y + 8 + l, x, 1.6, h); if (r > .72 && x + 40 < x1) { this.line(x, y + 40, x + 14, y + 30 + 9 * r, x + 1, 1.2, h); this.line(x + 14, y + 30 + 9 * r, x + 38, y + 44, x + 2, 1.2, h); } return; }
    if (pg === 3) { // concreto em corte: feixes de três riscos a 45° e a armadura embaixo
      if (Math.round(x / 22) % 3) this.line(x + 12, y + 5, Math.max(x0, x - 9), y + 26, x, .4, h); if (x + 22 <= x1) this.line(x, y + 27, x + 22, y + 27, x + 1, .4, h); if (Math.round(x / 22) % 2 && x + 6 < x1) { h.moveTo(x + 4, y + 38); h.arc(x, y + 38, 4, 0, 7); } return; }
    if (pg === 4) { // sombra de nanquim que vira retícula
      this.line(x, y + 6, Math.max(x0, x - 15), y + 6, x, .8, h); for (let j = 0; j < 4; j++) { const q = 4.6 - j * 1.1, px = x + (j & 1) * 11 - 6, py = y + 15 + j * 11; if (px - q > x0 && px + q < x1) { h.moveTo(px + q * .5, py); h.arc(px, py, q * .5, 0, 7); } } return; }
    if (pg === 0) { const l = 16 + r * 26; this.line(x, y + 7, Math.max(x0, x - l * .6), y + 7 + l, x, 1, h); }
    else if (pg === 1) { this.line(x, y + 20, Math.max(x0, x - 13), y + 4, x, .5, h); if (x + 22 <= x1) this.line(x, y + 20, x + 22, y + 20, x + 1, .5, h); const px = x + 4, py = y + 34 + r * 30; if (r > .55 && px + 10 < x1) { h.moveTo(px, py); h.lineTo(px + 9, py); h.lineTo(px + 4, py - 8); h.closePath(); } else if (r > .25) { h.moveTo(px + 1.5, py); h.arc(px, py, 1.5, 0, 7); } }
    else { for (let i = 0; i < 3; i++) this.line(x, y + 5, Math.max(x0, x - 6 - 7 * r), y + 12 + 9 * r, x + i, 1.4, h); if (r > .62 && x + 34 < x1 && x > x0 + 4) { const by = y + 32 + r * 26; this.line(x, by, x + 30, by, x, .7, h); this.line(x, by + 11, x + 30, by + 11, x + 1, .7, h); this.line(x + 15, by, x + 15, by + 11, x + 2, .5, h); this.line(x + 6, by + 11, x + 6, by + 21, x + 3, .5, h); } }
  }
  // Junção das páginas: o papel encurva para dentro da lombada, como num caderno aberto
  private vinco: HTMLCanvasElement | null = null;
  private dobra(x: number, top: number, vh: number) {
    if (!this.vinco) {
      const c = this.vinco = document.createElement('canvas'); c.width = 320; c.height = 1; const g = c.getContext('2d')!, G = g.createLinearGradient(0, 0, 320, 0);
      for (const [p, v] of [[0, 0], [.2, .05], [.36, .17], [.47, .42], [.5, .62], [.53, .34], [.62, .13], [.8, .04], [1, 0]]) G.addColorStop(p, `rgba(12,10,20,${v})`); g.fillStyle = G; g.fillRect(0, 0, 320, 1);
      const L = g.createLinearGradient(170, 0, 225, 0); L.addColorStop(0, 'rgba(255,255,255,0)'); L.addColorStop(.5, 'rgba(255,255,255,.2)'); L.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = L; g.fillRect(170, 0, 55, 1);
    }
    this.g.drawImage(this.vinco, x - 80, top, 160, vh);
  }
  private halftone(t: Theme, fina = false) { // retícula da página amarela: uma faixa pronta, repetida
    const c = document.createElement('canvas'), n = 24, k = 1.5; c.width = n * 20 * k; c.height = 560 * k; const g = c.getContext('2d')!; g.scale(k, k); g.fillStyle = t.grid; g.beginPath();
    if (fina) { for (let y = 0; y < 43; y++) for (let x = 0; x < 30; x++) { const r = .9 + 3.1 * Math.abs(y / 21 - 1), cx = x * 16 + (y & 1) * 8 + 4, cy = y * 13 + 5; g.moveTo(cx + r, cy); g.arc(cx, cy, r, 0, 7); } g.fill(); return c; } // gibi antigo: ponto miúdo, mais forte nas bordas da página
    for (let y = 0; y < 24; y++) { const r = 1.5 + 6 * y / 21; for (let x = 0; x < 20; x++) { const cx = x * n + (y & 1) * n / 2 + 6, cy = y * n + 8; g.moveTo(cx + r, cy); g.arc(cx, cy, Math.min(r, 8.5), 0, 7); } } g.fill(); return c;
  }
  private page(gm: Game, i: number, a: number, b: number, top: number, vh: number, folha: number) {
    const g = this.g, t = THEMES[i], lv = gm.level;
    g.fillStyle = t.f > 2 ? this.papel(i, t) : t.paper; g.fillRect(a, top - 5, b - a, vh + 10);
    if (t.f > 2) { /* a trama já veio pronta no papel */ } else if (t.f === 2) { const d = this.dots[i] ??= this.halftone(t, i === 4), w = 480; for (let x = Math.floor(a / w) * w; x < b; x += w) g.drawImage(d, x, top, w, 560 * vh / 480); }
    else {
      g.strokeStyle = t.grid; g.lineWidth = 1.2; g.beginPath(); const n = (i === 3 ? 20 : 26) * (this.parada || 1);
      for (let x = Math.ceil(a / n) * n; x < b; x += n) { g.moveTo(x, top); g.lineTo(x, top + vh); }
      for (let y = Math.ceil(top / n) * n; y < top + vh; y += n) { g.moveTo(a, y); g.lineTo(b, y); } g.stroke();
      if (i === 3 && this.parada < 2) { g.lineWidth = 2.2; g.beginPath(); for (let x = Math.ceil(a / 100) * 100; x < b; x += 100) { g.moveTo(x, top); g.lineTo(x, top + vh); } for (let y = Math.ceil(top / 100) * 100; y < top + vh; y += 100) { g.moveTo(a, y); g.lineTo(b, y); } g.stroke(); } // milimetrado: um risco forte a cada cinco
    }
    // O que já virou papel limpo não é redesenhado: apagar deixa o quadro mais leve
    const limpo = gm.era.on ? this.limpo(gm) : -1e9; if (limpo >= b) return; if (limpo > a) { a = limpo; g.beginPath(); g.rect(a, top - 5, b - a, vh + 10); g.clip(); }
    // Três camadas de fundo; o papel quadriculado fica por baixo e anda junto com o chão
    let baixo = top; for (const f of lv.floors) if (f.x1 > a && f.x0 < b) baixo = f.papel ? top + vh : Math.max(baixo, (f.desce ?? 0) - f.y); for (const o of lv.obs) if (o.kind === 'g' && o.x1 > a && o.x0 < b) baixo = top + vh;
    fundo(g, i, this.w, this.h, this.cam.x + gm.base, this.cam.y, this.time, this.menu, Math.min(1, (baixo - top) / vh) * this.h + 3); if (this.enfeite) this.enfeite(g, this.w, this.h, this.cam.x + gm.base, this.time, i === 1 || i === 3 || i === 7, this.calmo || this.nivel === 2); if (this.nivel < 2) this.fx(gm, t, a, b); if (t.f === 2) this.onoma(gm, t, a, b); for (let k = 1; k < lv.pages.length; k++) if (lv.pages[k] > a - 90 && lv.pages[k] < b + 90) ESTILOS[gm.estiloDe(k)]?.virada(g, lv.pages[k], top, vh);
    for (const q of lv.bilhetes) if (q.x < b && q.x > a - 420) this.bilhete(q, t, gm.estiloDe(folha)); for (const q of lv.marcas) if (q.x < b + 60 && q.x > a - 260) this.marca(q, t, top);
    const medo = this.tremor && !this.calmo && gm.era.on ? Math.max(0, gm.era.danger - .35) * 1.3 : 0, treme = (n: number) => medo ? Math.sin(this.time * 58 + n * 2.1) * medo : 0; // com a borracha perto, o que ficou para trás treme de leve
    this.adesivos?.(g, gm, t, a, b); this.speedLines(gm, a, b, top, vh, t); const C = this.chunks, bot = top + vh + 10;
    if (lv.papel) for (const f of lv.floors) if (f.papel && f.x1 > a - 200 && f.x0 < b) if (lv.regra! >= 2) this.papelNovo(f, t, bot, gm); else this.papelRasgado(f, t, bot, gm);
    for (const f of lv.floors) if (f.desce && f.x1 > a - 20 && f.x0 < b + 20) lab2.rampa(g, f, t, bot);
    if (lv.rotas) caminhos(g, gm, t, a, b, bot);
    g.fillStyle = t.fill; for (const f of lv.floors) if (!f.papel && !f.desce && f.x1 > a && f.x0 < b) g.fillRect(Math.max(f.x0, a), -f.y, Math.min(f.x1, b) - Math.max(f.x0, a), bot + f.y);
    for (const o of lv.obs) if (o.kind === 'g' && o.x1 > a && o.x0 < b) this.pit(o, t, bot);
    g.strokeStyle = t.soft; g.lineWidth = 1.6; for (const c of C) if (c.x1 > a - 5 && c.x0 < b + 30 && c.y < bot) this.risco(c, c.hatch);
    g.strokeStyle = t.ink; g.lineWidth = 4.5; for (const c of C) if (c.x1 > a - 5 && c.x0 < b + 5 && c.y < bot) this.risco(c, c.line);
    if (lv.corrida) { for (const o of lv.obs) if (o.pista && o.x1 > a - 200 && o.x0 - o.pista < b + 200) { corrida.pista(g, o, t, gm, this.time, a, b, this.nivel > 1 || this.calmo); if (o.x1 < b + 900) corrida.destino(g, o, -(lv.floors.find(f => f.x0 === o.x1)?.y ?? o.y), t, this.time, this.calmo); } corrida.marcas(g, gm, t, a, b); g.strokeStyle = t.ink; }
    for (const o of lv.obs) if (o.x1 > a - 200 && o.x0 < b + (o.tipo === 'lapis-rolante' ? 900 : 200)) {
      if (this.parada) gm.v.x = o.tipo === 'lapis-rolante' ? o.x0 : o.x0 - 200; const z = o.x1 < gm.v.x - 20 ? treme(o.x0) : 0, cai = lv.papel && o.kind === 'h' && gm.p.rasgoFi >= 0 && gm.p.rasgo > (o.x0 + o.x1) / 2 && lv.floors[gm.p.rasgoFi].x0 <= o.x0 && lv.floors[gm.p.rasgoFi].x1 >= o.x1 ? Math.max(gm.p.rasgo, gm.p.x - 40) - (o.x0 + o.x1) / 2 : 0, junto = gm.p.cedeu && lv.regra! >= 2 && gm.p.floor.x0 <= o.x0 && gm.p.floor.x1 >= o.x1 && Math.abs((o.x0 + o.x1) / 2 - gm.p.trincaX) < 130, q = junto ? 450 * gm.rompeu ** 2 : cai ? 620 * (cai / 325) ** 2 : 0; if (q > 700) continue; // o que estava no papel cai com ele
      if (z || q) g.translate(z, q); this.obstacle(o, t, top, gm); if (z || q) g.translate(-z, -q);
    }
    this.etiquetas?.(g, gm, t, a, b); if (lv.rotas) placas(g, gm, t, a, b, this.time, this.calmo, this.tidos);
    if (lv.end + 20 < b && lv.end + (lv.final ? 1900 : 160) > a) this.chegada(gm, lv, t, top, bot);
  }

  // Aura do Flow Máximo, se houver uma equipada. Aparece e some em um quarto de segundo
  private auraK = 0; private memoria: Aura['memoria'] = []; vitoria: { id: string; u: number; x: number; y: number } | null = null;
  private aura(gm: Game, rig: Rig, dt: number) {
    const id = this.skin.flow, D = pintor.d; if (!id || !D) return; const sim = gm.flow.stage === MAX && !gm.over && gm.v.st !== 'fall'; this.auraK += ((sim ? 1 : 0) - this.auraK) * Math.min(1, dt * 9); if (this.auraK < .03) { this.memoria.length = 0; return; }
    const t = THEMES[gm.pageAt(gm.p.x)]; D.aura(this.g, id, { x: rig.mid.x, y: -rig.mid.y, k: this.auraK, t: this.calmo ? 0 : this.time, cor: hexOf(this.skin), ink: t.ink, papel: t.paper, carga: this.carga, rig, memoria: this.memoria });
  }
  private festa(gm: Game, frente: boolean) { const v = this.vitoria!, D = pintor.d, F = D?.FESTAS[v.id]; if (!D || !F || !!F.frente !== frente || v.u > 2.6) return; const t = THEMES[gm.pageAt(gm.p.x)]; D.festa(this.g, v.id, { u: this.calmo ? Math.max(.5, v.u) : v.u, x: v.x, y: -v.y, cx: gm.v.x, cy: -gm.v.y, cor: hexOf(this.skin), ink: t.ink, papel: t.paper, carga: this.carga }); }
  // Rastro de tinta: um fio no Ritmo, pincelada no Impulso, duas no Flow, três com respingos no Flow Máximo
  private inkTrail(gm: Game, rig: Rig, dt: number) {
    const g = this.g, B = gm.base, fl = Math.max(gm.flow.level, Math.min(1, gm.p.vento * 1.15)), life = .1 + .3 * fl, T = this.trail, cor = hexOf(this.skin); gm.cor = cor;
    if (dt > 0) { for (const q of T) q.t += dt; if (fl > .04 && gm.v.st !== 'fall') if (T.length > 70) T.shift(); T.push({ x: rig.hip.x, y: rig.hip.y + 8, t: 0 }); }
    while (T.length && T[0].t > life) T.shift();
    const ink = THEMES[gm.pageAt(gm.p.x)].ink, strand = (c: string, w: number, off: number, al: number) => {
      g.strokeStyle = c; g.globalAlpha = al;
      for (let i = 1; i < T.length; i++) { const a = T[i - 1], b = T[i], k = 1 - b.t / life, y = (q: typeof a) => -q.y + off * (.4 + q.t / life) + Math.sin((q.x + B) * .045 + off) * 3 * (q.t / life); g.lineWidth = Math.max(.5, w * k); g.beginPath(); g.moveTo(a.x, y(a)); g.lineTo(b.x, y(b)); g.stroke(); }
    };
    const D = pintor.d, id = this.skin.rastro; if (D && id && id !== 'rastro-tinta' && D.rastro(g, id, T, { life, B, fl, ink, cor, t: this.time, carga: this.carga, calmo: this.calmo })) return;
    if (T.length > 1) {
      strand(cor, 4 + 11 * fl, 0, .35 + .25 * fl); if (fl > .6) strand(ink, 1.5 + 3 * fl, 13, .5); if (fl > .93) { strand(cor, 6, -14, .55); strand(ink, 2.5, -22, .45); }
      if (fl > .93) { g.fillStyle = cor; g.globalAlpha = .6; g.beginPath(); for (let i = 0; i < T.length; i += 4) { const q = T[i], r = 1.5 + 2.5 * hash(Math.floor(q.x + B)), y = -q.y + (hash(Math.floor(q.x + B) + 3) - .5) * 60; g.moveTo(q.x + r, y); g.arc(q.x, y, r, 0, 7); } g.fill(); }
    }
    g.globalAlpha = 1;
  }
  // Traços de lápis passando no fundo, sempre atrás de plataformas e obstáculos
  private speedLines(gm: Game, a: number, b: number, top: number, vh: number, t: Theme) {
    const g = this.g, fl = Math.max(gm.flow.level, Math.min(1, gm.p.vento * 1.15)), n = Math.round(fl * (this.calmo ? 4 : this.nivel < 2 ? 16 : 7)), left = this.cam.x - 700, span = 1700, p = gm.v;
    if (n) {
      g.strokeStyle = t.ink; g.globalAlpha = .1 + .16 * fl; g.lineWidth = 2; g.beginPath();
      for (let i = 0; i < n; i++) { const v = .5 + .7 * hash(i + 2), u = (hash(i) + this.time * v) % 1, x = left + span * (1 - u), l = 60 + 150 * fl * hash(i + 5), y = top + vh * (.05 + .6 * hash(i + Math.floor(hash(i) + this.time * v) * 7)); if (x + l > a && x < b) this.line(x, y, x + l, y, i, .8); }
      g.stroke(); g.globalAlpha = 1;
    }
    if (gm.sinceMax < .8 && gm.ondaX && this.nivel < 2 && !this.calmo) { // onda de tinta que varre a página, por trás de tudo
      const k = gm.sinceMax / .8, r = 60 + 1000 * (1 - (1 - k) ** 2); g.strokeStyle = hexOf(this.skin); for (const [d, w, al] of [[0, 70, .2], [-60, 14, .34], [-96, 6, .3]]) if (r + d > 0) { g.globalAlpha = al * (1 - k); g.lineWidth = w; g.beginPath(); g.arc(gm.ondaX, -gm.ondaY, r + d, 0, 7); g.stroke(); } g.globalAlpha = 1;
    }
    if (gm.sinceMax < .5 && gm.flow.stage === MAX) { // explosão de tinta ao entrar no Flow Máximo
      const k = gm.sinceMax / .5, r = 40 + 190 * (1 - (1 - k) ** 3), cy = -p.y - 60; g.lineWidth = 7 * (1 - k) + 1; g.globalAlpha = .8 * (1 - k);
      for (const [c, o] of [[hexOf(this.skin), 0], [t.ink, .5]] as const) { g.strokeStyle = c; g.beginPath(); for (let i = 0; i < 12; i++) { const q = (i + o) * Math.PI / 6, s = r * (.75 + .5 * hash(i + o)); this.line(p.x + Math.cos(q) * s * .55, cy + Math.sin(q) * s * .55, p.x + Math.cos(q) * s, cy + Math.sin(q) * s, i, 3); } g.stroke(); }
      g.globalAlpha = 1;
    }
  }
  // Riscos nos cantos da página enquanto durar o Flow Máximo
  private corners(left: number, top: number, w: number, h: number, ink: string, al: number) {
    const g = this.g; g.strokeStyle = ink; g.globalAlpha = .5 * Math.min(1, al); g.lineWidth = 4; g.beginPath();
    for (let c = 0; c < 4; c++) { const sx = c & 1 ? -1 : 1, sy = c & 2 ? -1 : 1, x = c & 1 ? left + w : left, y = c & 2 ? top + h : top; for (let i = 0; i < 5; i++) { const d = 20 + i * 17; this.line(x + sx * d, y, x, y + sy * d * .8, c * 9 + i, 4); } }
    g.stroke(); g.globalAlpha = 1;
  }

  // Efeitos de tinta e grafite do kit: aparecem num estalo e somem, sempre atrás de obstáculos e do corredor
  private fx(gm: Game, t: Theme, a: number, b: number) {
    const g = this.g; for (const q of gm.fxs) {
      if (q.t >= q.dur || q.x < a - 100 || q.x > b + 100) continue; if (q.k > 11) { const J = ESTILOS[gm.estilo]; if (J) { const u = q.t / q.dur; g.save(); g.translate(q.x, -q.y); g.rotate(q.r); g.globalAlpha = q.al * Math.min(1, (1 - u) * 2.2); J.impacto(g, u, q.tam, q.k === 12, q.cor, t); g.restore(); } continue; } const im = decalque(q.k, q.cor || t.ink); if (!im) return; const u = q.t / q.dur, z = q.tam * (.55 + .45 * (1 - (1 - Math.min(1, u * 5)) ** 3) + .12 * u);
      g.save(); g.translate(q.x, -q.y); if (q.r) g.rotate(q.r); g.globalAlpha = q.al * Math.min(1, (1 - u) * 1.7); g.drawImage(im, -z / 2, -z / 2, z, z); g.restore();
    }
  }
  // Onomatopeias impressas na página onde a manobra aconteceu: atrás do chão, dos obstáculos e do corredor
  private onoma(gm: Game, t: Theme, a: number, b: number) {
    const g = this.g; g.textAlign = 'center';
    for (const q of gm.onos) {
      if (!q.s || q.x < a - 170 || q.x > b + 170) continue; const k = Math.min(1, q.t / .13), z = q.t < .13 ? .35 + .85 * k : 1.2 - .2 * Math.min(1, (q.t - .13) / .1), R = q.s.length * 9 + 26;
      g.save(); g.translate(q.x, -q.y); g.rotate(q.r); g.scale(z, z); g.globalAlpha = q.t < .7 ? 1 : Math.max(.42, 1 - (q.t - .7) * 1.1);
      if (q.forte) { g.beginPath(); for (let i = 0; i < 24; i++) { const h = i * Math.PI / 12, r = i & 1 ? .74 : 1.08 + .26 * hash(i + q.n); g[i ? 'lineTo' : 'moveTo'](Math.cos(h) * R * r, Math.sin(h) * 38 * r - 13); } g.closePath(); g.fillStyle = t.fill; g.fill(); g.strokeStyle = t.ink; g.lineWidth = 3; g.lineJoin = 'miter'; g.stroke(); g.lineJoin = 'round'; }
      g.font = "42px 'Caveat Brush'"; g.lineWidth = 7; g.strokeStyle = q.forte ? t.fill : t.paper; g.strokeText(q.s, 0, 0); g.fillStyle = t.ink; g.fillText(q.s, 2.5, 2.5); g.fillStyle = q.ruim ? '#6c4fa3' : t.accent; g.fillText(q.s, 0, 0); g.restore();
    }
  }

  // Buraco: escurece em camadas até o fundo, para dar a noção da altura
  private pit(o: Obs, t: Theme, bot: number) {
    const g = this.g, w = o.x1 - o.x0, y = -o.y, F = o.fundo ?? FUNDO, fundo = y + F; g.fillStyle = t.ink; g.globalAlpha = .085;
    for (let i = 0; i < 6; i++) { const k = y + 34 + i * 40 * F / FUNDO; if (k < bot) g.fillRect(o.x0, k, w, Math.min(fundo, bot) - k); } g.globalAlpha = 1;
    if (fundo < bot) { g.fillStyle = t.fill; g.fillRect(o.x0, fundo, w, bot - fundo); }
    const P = this.paths(o, a => { this.line(0, F, w, F, o.x0, 1.6, a); for (let i = 0; i < 7; i++) { const x = w * (.06 + .14 * i), l = 60 + 120 * hash(o.x0 + i); this.line(x, F - 12 - l, x + 5, F - 14, i, 2, a); } });
    g.globalAlpha = .4; g.strokeStyle = t.ink; g.lineWidth = 2.4; g.stroke(P[0]); g.globalAlpha = 1;
  }
  // No fundo sobra só o borrão de tinta
  private splat(x: number, y: number, ink: string, cor: string) {
    const g = this.g; for (const [c, n, r0] of [[ink, 13, 15], [cor, 6, 7]] as const) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < n; i++) { const h = hash(i * 3 + r0), dx = (i / (n - 1) - .5) * 2 * (r0 * 4.4) * (.6 + .4 * h), r = r0 * (.35 + .65 * h) * (1 - Math.abs(dx) / (r0 * 7)); g.moveTo(x + dx + r * 1.6, y - r * .4); g.ellipse(x + dx, y - r * .4, r * 1.6, r * .62, 0, 0, 7); } g.fill(); }
  }
  private paths(o: Obs, make: (ink: Path2D, accent: Path2D) => void) { let p = this.obsPath.get(o); if (!p) { p = [new Path2D(), new Path2D()]; make(p[0], p[1]); this.obsPath.set(o, p); } return p; }
  // ——— Mecânicas ambientais ———
  // Folha fina sobre o vazio. O que o rasgo já alcançou cai em pedaços; a posição de cada um sai só da distância, sem guardar nada
  private papelNovo(f: Floor, t: Theme, bot: number, gm: Game) {
    const g = this.g, p = gm.p, i = gm.level.floors.indexOf(f), y = -f.y, r = p.rasgoFi === i ? Math.min(f.x1, p.rasgo) : p.rasgoFi > i ? f.x1 : f.x0, C = 26, calmo = this.calmo, px = gm.v.x, nele = p.fi === i && !p.cedeu, foi = p.cedeu && p.fi === i, B = gm.base;
    this.pit({ x0: f.x0, x1: f.x1, y: f.y } as Obs, t, bot); g.lineJoin = 'round';
    const T = foi ? gm.rompeu : 0, R = foi ? 46 + 120 * Math.min(1, T * 7) : 0, hx0 = foi ? Math.max(r, p.trincaX - R * .8) : 0, hx1 = foi ? Math.min(f.x1, p.trincaX + R) : 0, chao = p.st !== 'air' && p.st !== 'vault'; // o buraco que se abre em volta dele
    // Quanto a folha afunda aqui: de leve debaixo dos pés, mais quando já trincou. Só desenho: os pés continuam no lugar
    const cede = (x: number) => nele && chao ? (p.trinca > 0 ? 7 : 3.2) * Math.exp(-(((x - px) / 74) ** 2)) : 0, treme = r > f.x0 && !calmo && !foi ? 1.6 * Math.sin(this.time * 70) : 0;
    const folha = (a: number, b: number, rasgoA: boolean, rasgoB: boolean) => { if (b - a < 6) return;
      g.strokeStyle = t.ink; g.fillStyle = t.fill; g.lineWidth = 2.6; g.beginPath(); g.moveTo(a, y + cede(a)); if (rasgoA) for (let k = 0; k < 4; k++) g.lineTo(a + (k & 1 ? 8 : -4) + treme, y + 5 + k * 4);
      for (let x = Math.ceil(a / 17) * 17; x < b; x += 17) g.lineTo(x, y + 15 + 9 * hash((x + B) * .31) + cede(x)); g.lineTo(b, y + 15); if (rasgoB) for (let k = 3; k >= 0; k--) g.lineTo(b + (k & 1 ? 5 : -7), y + 2 + k * 4); g.lineTo(b, y); for (let x = Math.floor(b / 40) * 40; x > a; x -= 40) if (x < b) g.lineTo(x, y + cede(x)); g.closePath(); g.fill(); g.stroke();
      g.lineWidth = 4.2; g.beginPath(); g.moveTo(a, y + cede(a)); for (let x = Math.ceil(a / 20) * 20; x < b; x += 20) g.lineTo(x, y + cede(x)); g.lineTo(b, y); g.stroke();
      g.strokeStyle = t.accent; g.lineWidth = 2; g.setLineDash([9, 8]); g.beginPath(); g.moveTo(a + 4, y + 8); g.lineTo(b - 4, y + 8); g.stroke(); g.setLineDash([]); // picote: avisa de longe
      g.strokeStyle = t.ink; g.lineWidth = 1.4; g.globalAlpha = .75; g.beginPath(); for (let x = Math.ceil(a / 31) * 31; x < b - 4; x += 31) { const h = hash((x + B) * .53), l = 7 + 13 * h, z = calmo ? 0 : 2.5 * Math.sin(this.time * (3 + 3 * h) + x), q = y + 17 + 7 * h; g.moveTo(x, q); g.quadraticCurveTo(x + 4 - 8 * h, q + l * .6, x + 7 - 14 * h + z, q + l); } g.stroke(); g.globalAlpha = 1; // fibras penduradas
      // Rachaduras: curtas em toda a folha; crescem conforme ele chega perto e quando já passou por cima
      g.lineWidth = 2; g.beginPath(); for (let x = Math.ceil(a / 58) * 58 + 12; x < b - 8; x += 58) { const h = hash((x + B) * 1.7), d = x - px, k = nele || foi ? d < 0 ? 1 : Math.max(0, 1 - d / 320) : 0, l = 9 + 9 * k, s = h > .5 ? 1 : -1; g.moveTo(x, y + 1 + cede(x)); g.lineTo(x + s * 4, y + l * .5); g.lineTo(x - s * 3 * h, y + l); if (k > .25) { g.moveTo(x + s * 4, y + l * .5); g.lineTo(x + s * (8 + 16 * k), y + l * .5 + 4 * h); g.moveTo(x, y + 2 + cede(x)); g.lineTo(x - s * 14 * k, y + 5 + 4 * h); } } g.stroke();
    };
    if (foi) { if (hx0 > r) folha(r, hx0, r > f.x0, true); folha(hx1, f.x1, true, false); } else folha(r, f.x1, r > f.x0, false);
    if (p.trinca > 0 && nele) { const u = 1 - p.trinca / REGRAS.ambiente.papel.estala; g.strokeStyle = t.ink; g.lineWidth = 3; g.beginPath(); for (let k = 0; k < 7; k++) { const s = k & 1 ? 1 : -1, l = (26 + 17 * k) * (.35 + .65 * u); g.moveTo(px, y + 2); g.lineTo(px + s * l * .5, y + 4 + 5 * hash(k)); g.lineTo(px + s * l, y + 2 + 13 * hash(k + 9)); } g.stroke(); }
    // Aviso na entrada: uma tira de fita com o rasgo desenhado, por baixo da folha, para nunca tapar um obstáculo
    if (r <= f.x0 + 2 && f.x1 - f.x0 > 200) { g.save(); g.translate(f.x0 + 66, y + 58); g.rotate(-.045); g.fillStyle = t.paper; g.strokeStyle = t.accent; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-50, -17); g.lineTo(52, -15); g.lineTo(47, -5); g.lineTo(53, 4); g.lineTo(49, 16); g.lineTo(-52, 15); g.lineTo(-47, 5); g.lineTo(-53, -5); g.closePath(); g.fill(); g.stroke(); g.fillStyle = t.accent; g.font = "25px 'Caveat Brush'"; g.textAlign = 'center'; g.fillText('FRÁGIL', 0, 8); g.restore(); g.textAlign = 'left'; }
    const pedaco = (h: number, c: number) => { g.beginPath(); g.moveTo(-c / 2, -8); g.lineTo(c / 2, -8 + 4 * h); g.lineTo(c / 2 - 5, 6 + 6 * h); g.lineTo(-2, 9); g.lineTo(-c / 2 + 3, 5); g.closePath(); g.fill(); g.stroke(); };
    g.lineWidth = 2.4; g.strokeStyle = t.ink; g.fillStyle = t.fill;
    if (r > f.x0) for (let x = Math.max(f.x0, Math.floor((r - 340) / C) * C); x < r - 4; x += C) { const u = (r - x) / 325, h = hash(x * .7); if (u > 1) continue; g.save(); g.globalAlpha = 1 - u * u; g.translate(x + C / 2 - 40 * u * h, y + 8 + 620 * u * u); g.rotate((h - .5) * 9 * u); pedaco(h, C); g.restore(); }
    if (foi && T < 1.3) for (let k = 0, n = this.nivel > 1 ? 7 : 13; k < n; k++) { const h = hash(k * 7 + 3), q = hash(k * 3 + 1), x = p.trincaX + (k / (n - 1) - .42) * 190, at = Math.max(0, T - Math.abs(k / (n - 1) - .42) * .12), z = 24 + 34 * q; if (x < f.x0 || x > f.x1) continue; const cai = 450 * at * at * (.75 + .5 * h) - 46 * at; if (cai > 420) continue; g.save(); g.globalAlpha = Math.min(1, 1.5 - cai / 300); g.translate(x + (h - .5) * 150 * at, y + 8 + cai); g.rotate((q - .5) * 7 * at); pedaco(h, z); g.restore(); } // os pedaços da folha caem com ele
  }
  private papelRasgado(f: Floor, t: Theme, bot: number, gm: Game) {
    const g = this.g, p = gm.p, i = gm.level.floors.indexOf(f), y = -f.y, r = p.rasgoFi === i ? Math.min(f.x1, p.rasgo) : p.rasgoFi > i ? f.x1 : f.x0, C = 26; this.pit({ x0: f.x0, x1: f.x1, y: f.y } as Obs, t, bot);
    g.strokeStyle = t.ink; g.lineWidth = 2.6; g.fillStyle = t.fill;
    if (r < f.x1) {
      const treme = r > f.x0 && !this.calmo ? 1.6 * Math.sin(this.time * 70) : 0; g.beginPath(); g.moveTo(r, y); for (let k = 0; k < 4; k++) g.lineTo(r + (k & 1 ? 7 : -3) + treme, y + 5 + k * 5); // borda rasgada
      for (let x = Math.ceil(r / 17) * 17; x < f.x1; x += 17) g.lineTo(x, y + 17 + 8 * hash(x * .31)); g.lineTo(f.x1, y + 15); g.lineTo(f.x1, y); g.closePath(); g.fill(); g.stroke();
      g.lineWidth = 4.5; g.beginPath(); for (let x = r; x < f.x1; x += 140) { const e = Math.min(f.x1, x + 140); g.moveTo(x, y); g.quadraticCurveTo((x + e) / 2, y + 2.5, e, y); } g.stroke();
      g.strokeStyle = t.accent; g.lineWidth = 2; g.setLineDash([9, 8]); g.beginPath(); g.moveTo(Math.max(r, f.x0 + 4), y + 9); g.lineTo(f.x1 - 4, y + 9); g.stroke(); g.setLineDash([]); // picote: avisa de longe
      g.strokeStyle = t.ink; g.lineWidth = 1.8; g.beginPath(); for (let x = Math.ceil(r / 74) * 74 + 20; x < f.x1 - 10; x += 74) { const h = hash(x); g.moveTo(x, y + 1); g.lineTo(x + 5 - 9 * h, y + 6); g.lineTo(x + 4 * h, y + 12); } g.stroke();
    }
    g.lineWidth = 2.4; g.strokeStyle = t.ink; g.fillStyle = t.fill;
    if (r > f.x0) for (let x = Math.max(f.x0, Math.floor((r - 340) / C) * C); x < r - 4; x += C) { const u = (r - x) / 325, h = hash(x * .7); if (u > 1) continue; g.save(); g.globalAlpha = 1 - u * u; g.translate(x + C / 2 - 40 * u * h, y + 8 + 620 * u * u); g.rotate((h - .5) * 9 * u); g.beginPath(); g.moveTo(-C / 2, -8); g.lineTo(C / 2, -8 + 4 * h); g.lineTo(C / 2 - 5, 6 + 6 * h); g.lineTo(-2, 9); g.lineTo(-C / 2 + 3, 5); g.closePath(); g.fill(); g.stroke(); g.restore(); }
  }
  private molaDesenho(o: Obs, t: Theme, gm: Game) {
    const g = this.g, p = gm.p, d = gm.v.x - o.x0, solta = Math.abs(p.pulso - o.x0) < 30, y = -o.y, H = 30, k = solta && d > 0 ? Math.min(1, d / 260) : -1;
    const h = k >= 0 ? H + 34 * Math.exp(-k * 5) * Math.cos(k * 22) : d > -26 && d < 22 ? H - 17 * (1 - Math.abs(d + 2) / 24) : H, w = 23; g.lineJoin = 'round';
    for (const [c, l] of [[t.ink, 6.4], [t.accent, 2.8]] as const) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.moveTo(o.x0 - w + 6, y - 2); for (let i = 1; i <= 6; i++) g.lineTo(o.x0 + (i & 1 ? w - 6 : -w + 6), y - 2 - (h - 6) * i / 6); g.stroke(); }
    g.fillStyle = t.fill; g.strokeStyle = t.ink; g.lineWidth = 3; g.beginPath(); g.moveTo(o.x0 - w, y - h - 4); g.lineTo(o.x0 + w, y - h - 5); g.lineTo(o.x0 + w, y - h + 3); g.lineTo(o.x0 - w, y - h + 4); g.closePath(); g.fill(); g.stroke();
    if (!solta && !o.hit && this.nivel < 2) { g.strokeStyle = t.accent; g.lineWidth = 2.6; g.beginPath(); const s = 5 * Math.sin(this.time * 6); for (const q of [0, 15]) { g.moveTo(o.x0 - 10, y - h - 22 - q + s); g.lineTo(o.x0, y - h - 32 - q + s); g.lineTo(o.x0 + 10, y - h - 22 - q + s); } g.stroke(); }
  }
  // Canto da folha dobrado para cima, com o verso à mostra
  private dobraDesenho(o: Obs, t: Theme) {
    const g = this.g, x1 = o.x0, W = REGRAS.ambiente.rampa.largura, H = REGRAS.ambiente.rampa.altura, y = -o.y, f = { x0: x1 - 600, x1, y: 0, rampa: true }; g.fillStyle = t.fill; g.strokeStyle = t.ink; g.lineWidth = 4.5; g.beginPath(); g.moveTo(x1 - W, y); for (let i = 1; i <= 12; i++) { const x = x1 - W + W * i / 12; g.lineTo(x, y - subida(f, x)); } g.lineTo(x1, y); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = t.soft; g.globalAlpha = .45; g.beginPath(); g.moveTo(x1 - W * .55, y - 2); g.lineTo(x1 - 3, y - H + 7); g.lineTo(x1 - 3, y - 2); g.closePath(); g.fill(); g.globalAlpha = 1;
    g.strokeStyle = t.accent; g.lineWidth = 2.4; g.setLineDash([8, 7]); g.beginPath(); g.moveTo(x1 - W + 6, y - 1); g.lineTo(x1 - 8, y - 1); g.stroke(); g.setLineDash([]); g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 3; i++) { const x = x1 - 74 + i * 24, q = y - subida(f, x) + 13; g.moveTo(x - 7, q + 5); g.lineTo(x + 3, q - 1); g.lineTo(x + 1, q + 10); } g.stroke();
  }
  // Régua presa por dois fios: sobe e desce num ritmo que dá para ler de longe
  private reguaDesenho(o: Obs, t: Theme, top: number, gm: Game) {
    const g = this.g, w = o.x1 - o.x0, H = 24, k = alturaRegua(o, gm.v.x), h = o.hit ? Math.min(1, (o.hit - 1) * 3) : 0, base = -o.y - 20 - 42 * k - 60 * h, y = base - H; g.save(); g.translate(o.x0 + w / 2, y + H / 2); if (h) { g.rotate(-.5 * h); g.globalAlpha = 1 - h * .6; }
    g.strokeStyle = t.soft; g.lineWidth = 2.4; g.beginPath(); for (const x of [-w / 2 + 12, w / 2 - 12]) { g.moveTo(x, -H / 2); g.lineTo(x + (x < 0 ? -4 : 4), top - 10 - y); } g.stroke();
    g.fillStyle = t.fill; g.strokeStyle = t.ink; g.lineWidth = 3.4; g.beginPath(); g.rect(-w / 2, -H / 2, w, H); g.fill(); g.stroke(); g.lineWidth = 1.8; g.beginPath(); for (let i = 1; i < 12; i++) { g.moveTo(-w / 2 + i * w / 12, -H / 2); g.lineTo(-w / 2 + i * w / 12, -H / 2 + (i % 3 ? 7 : 12)); } g.stroke();
    g.strokeStyle = t.accent; g.lineWidth = 5; g.beginPath(); g.moveTo(-w / 2 - 2, k > .5 ? H / 2 : -H / 2); g.lineTo(w / 2 + 2, k > .5 ? H / 2 : -H / 2); g.stroke(); // o risco colorido marca o lado perigoso
    g.restore(); if (!o.done && this.nivel < 2) { g.strokeStyle = t.soft; g.globalAlpha = .7; g.lineWidth = 2; g.setLineDash([4, 6]); g.strokeRect(o.x0, -o.y - (k > .5 ? 44 : 86), w, H); g.setLineDash([]); g.globalAlpha = 1; } // contorno de onde ela estava
  }
  private vista_ = [0, 0]; // o que a câmera vê, com folga
  private lapisDesenho(o: Obs, t: Theme, gm: Game) {
    const g = this.g, d = o.x0 - gm.v.x, r = 16, desl = Math.max(-900, Math.min(1400, d * REGRAS.ambiente.lapis)); if (o.hit && o.hit > 1.5) return; const x = o.x0 + r + desl; if (x < this.vista_[0] || x > this.vista_[1]) return; const y = -o.y - r - 1, a = (d + desl) / r, bx = 34, by = -17, P = (i: number, q = r) => [Math.cos(a + i * Math.PI / 3) * q, Math.sin(a + i * Math.PI / 3) * q] as const;
    g.save(); g.translate(x, y); if (o.hit) g.globalAlpha = Math.max(0, 2.5 - o.hit); g.strokeStyle = t.ink; g.lineJoin = 'round';
    g.lineWidth = 2; if (d > 0 && d < 900 && this.nivel < 2) { g.globalAlpha *= .6; g.beginPath(); for (let i = 0; i < 3; i++) { g.moveTo(r + 34 + i * 9, -r + 6 + i * 9); g.lineTo(r + 58 + i * 12, -r + 6 + i * 9); } g.stroke(); g.globalAlpha = o.hit ? Math.max(0, 2.5 - o.hit) : 1; }
    g.lineWidth = 3; for (let i = 0; i < 6; i++) { const p = P(i), q = P(i + 1); g.fillStyle = i % 2 ? '#ffd440' : '#f0b92c'; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.lineTo(q[0] + bx, q[1] + by); g.lineTo(p[0] + bx, p[1] + by); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#f58ca0'; g.beginPath(); g.moveTo(q[0] + bx, q[1] + by); g.lineTo(p[0] + bx, p[1] + by); g.lineTo(p[0] + bx * 1.32, p[1] + by * 1.32); g.lineTo(q[0] + bx * 1.32, q[1] + by * 1.32); g.closePath(); g.fill(); g.stroke(); }
    g.fillStyle = '#f3dcb8'; g.beginPath(); for (let i = 0; i < 6; i++) { const p = P(i); g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#1c1c22'; g.beginPath(); g.arc(Math.cos(a) * 1.5, Math.sin(a) * 1.5, r * .3, 0, 7); g.fill(); g.lineWidth = 1.6; g.beginPath(); g.moveTo(...P(0, r * .4)); g.lineTo(...P(0, r * .9)); g.stroke(); g.restore();
  }
  private obstacle(o: Obs, t: Theme, top: number, gm: Game) {
    const g = this.g, w = o.x1 - o.x0, y = -o.y; g.strokeStyle = t.ink; g.lineWidth = 3.5;
    if (o.tipo === 'grampo') lab2.grampo(g, o, t, top, gm, this.time, this.nivel < 2); else if (o.tipo === 'ladeira') lab2.ponta(g, o, t, gm, this.time, this.nivel < 2); else if (o.tipo === 'fresta' || o.tipo === 'chamine') lab2.fresta(g, o, t, top, gm, this.time, this.nivel < 2);
    else if (o.tipo === 'mola') this.molaDesenho(o, t, gm); else if (o.tipo === 'pagina-dobrada') this.dobraDesenho(o, t); else if (o.tipo === 'regua-desce' || o.tipo === 'regua-sobe') this.reguaDesenho(o, t, top, gm); else if (o.tipo === 'lapis-rolante') this.lapisDesenho(o, t, gm);
    else if (o.kind === 'h') {
      if (o.hit) { // a caixa se desfaz em pedaços em vez de ser atravessada
        const k = o.hit - 1; if (k > .7) return; g.globalAlpha = 1 - k / .7; g.beginPath();
        for (let i = 0; i < 9; i++) { const a = hash(o.x0 + i) * 6 + k * (6 + i), cx = o.x0 + w * hash(i + 3) + k * (260 + 330 * hash(i + 5)), cy = y - o.h * hash(i + 7) - k * (330 * hash(i + 9) + 90) + 620 * k * k, l = 9 + 10 * hash(i); this.line(cx - Math.cos(a) * l, cy - Math.sin(a) * l, cx + Math.cos(a) * l, cy + Math.sin(a) * l, i, 1); }
        g.stroke(); g.globalAlpha = 1; return;
      }
      const P = this.paths(o, (a, c) => { this.box(0, -o.h, w, o.h, o.x0, a); this.line(0, -o.h, w, 0, o.x0 + 6, 1.6, a); this.line(w, -o.h, 0, 0, o.x0 + 7, 1.6, a); this.line(-3, -o.h, w + 3, -o.h, o.x0 + 9, 1.6, c); });
      g.translate(o.x0, y); g.fillStyle = t.fill; g.fillRect(0, -o.h, w, o.h); g.stroke(P[0]); g.strokeStyle = t.accent; g.lineWidth = 5; g.stroke(P[1]); g.translate(-o.x0, -y);
    } else if (o.kind === 'b') {
      const k = o.hit ? o.hit - 1 : 0, b = y - o.h - 74 * (1 - Math.exp(-k * 22) * Math.cos(k * 16)); // na batida, a régua pula para cima
      const P = this.paths(o, (a, c) => { this.box(0, -900, w, 900, o.x0, a); for (let i = 1; i < 74; i++) this.line(0, -i * 12, i % 5 ? 13 : 26, -i * 12, i, .6, a); this.line(-2, 0, w + 2, 0, o.x0 + 9, 1.6, c); });
      g.fillStyle = t.fill; g.fillRect(o.x0, top - 10, w, b - top + 10); g.translate(o.x0, b); g.lineWidth = 2.6; g.stroke(P[0]); g.strokeStyle = t.accent; g.lineWidth = 5; g.stroke(P[1]); g.translate(-o.x0, -b);
    }
    if (o.hint && gm.hints) {
      g.font = "30px 'Caveat Brush'"; g.textAlign = 'center'; g.lineWidth = 8; g.strokeStyle = t.paper; g.fillStyle = t.accent;
      const hx = o.x0 - 90 + (o.kind === 'd' ? 130 : 0), hy = y - 150; g.strokeText(o.hint, hx, hy); g.fillText(o.hint, hx, hy);
    }
  }

  // A borracha sozinha, para a abertura
  // Papel, manchas e borracha de um tema, antes de ele aparecer. Uma coisa por chamada; devolve falso quando já está tudo pronto
  aquece(i: number, e: number): boolean { const t = THEMES[i]; if (t.f === 2 && !this.dots[i]) { this.dots[i] = this.halftone(t, i === 4); return true; } if (!this.papeis[i]) { this.papel(i, t); return true; } if (!this.smudges[i]) { this.smudges[i] = this.smudge(t, i); return true; } if (ESTILOS[e] && !this.corpo[e]) { this.borracha(e); return true; } return false; }
  borracha(e = 0) { return this.corpo[e] ??= this.body(e); }
  // Miniatura parada, usada nos cartões de jogo salvo
  // foco: o que o cartão quer mostrar. Sem foco, o corpo inteiro
  portrait(rig: Rig, px: number, foco = '') {
    const g = this.g, z = foco === 'cabeca' || foco === 'rosto' ? 2.05 : foco === 'costas' || foco === 'tronco' ? 1.55 : 1, s = this.h / 136 * z, a = z > 2 ? rig.head : z > 1 ? rig.mid : null; g.lineCap = g.lineJoin = 'round';
    if (a) g.setTransform(s, 0, 0, s, this.w * (foco === 'costas' ? .62 : .5) - a.x * s, this.h * (z > 2 ? .6 : .52) + a.y * s); else g.setTransform(s, 0, 0, s, this.w * .56 - px * s, 124 * s);
    this.stick.draw(g, rig, THEMES[0]);
  }

  // ——— Apagamento ———
  // Cada coluna do papel tem riscos de borracha com lugar fixo; eles crescem conforme a frente passa e depois viram papel limpo.
  private limpo(gm: Game) { return Math.floor((gm.er.wiped - 128) / 30) * 30; }
  private wipe(gm: Game, i: number, a: number, b: number, top: number, vh: number) {
    const g = this.g, t = THEMES[i], w = gm.er.wiped, COL = 30, Z = 128, ROW = 44; if (a > w + 24) return;
    const limpo = this.limpo(gm), fim = top + vh + 10;
    const papel = this.papel(i, t); if (t.f === 2) papel.setTransform(new DOMMatrix([1 / 1.5, 0, 0, vh / 480 / 1.5, 0, top])); // a textura impressa é a mesma do fundo, no mesmo lugar
    g.strokeStyle = papel; g.lineWidth = 47; g.beginPath();
    for (let x = Math.max(limpo, Math.floor(a / COL) * COL - COL); x < Math.min(w + 24, b + COL); x += COL) {
      const k = (w + 14 - x) / Z; for (let y = Math.floor(top / ROW) * ROW - ROW; y < fim + ROW; y += ROW) {
        const h = hash((x + gm.base) * .137 + y * .71), q = Math.min(1, (k - h * .68) / .3); if (q <= 0) continue;
        const up = (Math.round(y / ROW) & 1) ? 1 : -1, x0 = x - 22, y0 = y + 24 * up; g.moveTo(x0, y0); g.lineTo(x0 + 48 * q, y0 - 48 * up * q);
      }
    }
    g.stroke(); const ate = Math.min(b, w - 62); if (ate <= a || this.nivel > 1) return;
    // o impresso do papel continua lá; o que era traço vira fantasma, mancha e farelo
    g.save(); g.globalAlpha = .13; g.strokeStyle = t.ink; g.lineWidth = 4; for (const c of this.chunks) if (c.x1 > a - 5 && c.x1 < ate && c.y < fim) this.risco(c, c.line);
    g.lineWidth = 3; for (const o of gm.level.obs) { const P = this.obsPath.get(o); if (!P || o.hit || o.x1 < a || o.x1 > ate) continue; const y = -o.y - (o.kind === 'b' ? o.h : 0); g.translate(o.x0, y); g.stroke(P[0]); g.translate(-o.x0, -y); }
    const m = this.smudges[i] ??= this.smudge(t, i);
    for (let x = Math.floor(a / 96) * 96 - 96; x < ate; x += 96) for (let y = Math.floor(top / 104) * 104; y < fim; y += 104) { const h = hash((x + gm.base) * .31 + y * .17); if (h > .62 && x + 40 < ate) { g.globalAlpha = (t.f === 1 ? .3 : .42) * Math.min(1, (ate - x - 40) / 170); g.drawImage(m, x + h * 40, y + hash(h * 99) * 40, 120 + h * 50, 78); } }
    g.globalAlpha = .85; g.strokeStyle = ESTILOS[gm.estilo]?.residuo ?? '#dd7089'; g.lineWidth = 3; g.beginPath();
    for (const f of gm.level.floors) if (f.x1 > a && f.x0 < ate) for (let x = Math.ceil(Math.max(f.x0, a) / 19) * 19; x < Math.min(f.x1, ate); x += 19) { const h = hash((x + gm.base) * .77); if (h < .45) continue; const y = -f.y - 2 - (h > .85 ? 4 : 0); g.moveTo(x, y); g.quadraticCurveTo(x + 3, y - 5 * h, x + 4 + 5 * h, y - 1); }
    g.stroke(); g.restore(); g.globalAlpha = 1;
  }
  private papeis: CanvasPattern[] = [];
  papel(i: number, t: Theme = THEMES[i]) {
    if (this.papeis[i]) return this.papeis[i]; const c = document.createElement('canvas'), g = c.getContext('2d')!, k = 4;
    if (t.f === 2) { const d = this.dots[i] ??= this.halftone(t, i === 4); c.width = d.width; c.height = d.height; g.fillStyle = t.paper; g.fillRect(0, 0, c.width, c.height); g.drawImage(d, 0, 0); }
    else if (t.f > 2) { c.width = c.height = 720; g.scale(1.5, 1.5); trama(g, t); }
    else if (i === 3) { c.width = c.height = 400; g.fillStyle = t.paper; g.fillRect(0, 0, 400, 400); g.fillStyle = t.grid; for (let q = 0; q <= 400; q += 80) { const l = q % 400 ? 2.4 : 4.4; g.fillRect(q - l, 0, l * 2, 400); g.fillRect(0, q - l, 400, l * 2); } }
    else { c.width = c.height = 26 * k; g.fillStyle = t.paper; g.fillRect(0, 0, 104, 104); g.fillStyle = t.grid; g.fillRect(0, 0, 104, 2.4); g.fillRect(0, 101.6, 104, 2.4); g.fillRect(0, 0, 2.4, 104); g.fillRect(101.6, 0, 2.4, 104); }
    const p = this.papeis[i] = this.g.createPattern(c, 'repeat')!; if (t.f !== 2) { const q = t.f > 2 ? 1.5 : k; p.setTransform(new DOMMatrix([1 / q, 0, 0, 1 / q, 0, 0])); } return p;
  }
  private smudges: HTMLCanvasElement[] = [];
  private smudge(t: Theme, n: number) { // mancha de grafite (ou giz, na planta) com riscos de atrito
    const c = document.createElement('canvas'); c.width = 170; c.height = 78; const g = c.getContext('2d')!; g.lineCap = 'round';
    for (let i = 0; i < 26; i++) { const x = 20 + hash(i + n) * 105, y = 16 + hash(i * 3 + n) * 46, l = 14 + 30 * hash(i * 7); g.globalAlpha = .035 + .05 * hash(i * 5); g.strokeStyle = t.ink; g.lineWidth = 7 + 12 * hash(i * 11); g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y - l * .4); g.stroke(); }
    g.globalAlpha = .3; g.lineWidth = 1.3; for (let i = 0; i < 9; i++) { const x = 14 + hash(i + 40) * 100, y = 22 + hash(i + 60) * 44; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 18, y - 10, x + 34 + 12 * hash(i), y - 13); g.stroke(); } return c;
  }

  // A borracha e a mão que a segura: desenhadas uma vez, depois só giram e achatam
  private corpo: HTMLCanvasElement[] = [];
  private body(e = 0) {
    const c = document.createElement('canvas'), k = 2; c.width = 240 * k; c.height = 244 * k; const g = c.getContext('2d')!; g.scale(k, k); g.translate(166, 126); g.lineCap = g.lineJoin = 'round'; const INK = '#17131c', PELE = '#fff4e2';
    const caps = (w: number, cor: string, ...P: number[][]) => { g.strokeStyle = cor; g.lineWidth = w; for (const p of P) { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); } };
    const braco = [-120, -80.2, -92, -62], palma = [-84, -58, -58, -30], polegar = [-70, -20, -44, 14, -12, 20];
    caps(74, INK, braco); caps(84, INK, palma); caps(66, PELE, braco); caps(76, PELE, palma);
    // corpo da borracha: ponta de baixo gasta, suja de grafite
    const p = new Path2D(); p.moveTo(-46, -96); p.quadraticCurveTo(-50, -106, -38, -106); p.lineTo(42, -103); p.quadraticCurveTo(52, -102, 52, -92); p.lineTo(54, 62); p.quadraticCurveTo(50, 92, 22, 97); p.quadraticCurveTo(4, 103, -18, 93); p.quadraticCurveTo(-46, 84, -50, 52); p.closePath();
    g.fillStyle = '#f58ca0'; g.fill(p); g.save(); g.clip(p);
    g.fillStyle = '#ffb3c0'; g.fillRect(-60, 0, 22, 120); g.fillStyle = '#d9647d'; g.fillRect(36, 0, 30, 120);
    for (let i = 0; i < 30; i++) { g.globalAlpha = .1 + .16 * hash(i); g.strokeStyle = INK; g.lineWidth = 3 + 6 * hash(i + 9); const x = -50 + 100 * hash(i + 3), y = 72 + 30 * hash(i + 5); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20, y - 8); g.stroke(); } g.globalAlpha = 1;
    g.fillStyle = '#2f6fb7'; g.fillRect(-60, -112, 124, 122); g.fillStyle = '#255a99'; g.fillRect(38, -112, 26, 122); g.fillStyle = '#fffdf6'; g.fillRect(-60, -24, 124, 13); g.fillRect(-60, -6, 124, 5); g.restore();
    const J = ESTILOS[e]; if (J) { g.save(); g.clip(p); J.borracha(g); g.restore(); }
    g.strokeStyle = INK; g.lineWidth = 5; g.stroke(p); g.beginPath(); g.moveTo(-49, 10); g.lineTo(53, 11); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(-20, 30); g.lineTo(-8, 44); g.lineTo(-12, 56); g.moveTo(24, 26); g.lineTo(18, 38); g.stroke();
    // dedos por cima da cinta: contorno primeiro, pele depois
    const dedos = [[-66, -84, 6, -90, 34, -80], [-66, -62, 14, -66, 42, -56], [-66, -40, 12, -42, 38, -33]]; for (const d of dedos) { caps(28, INK, d); caps(20, PELE, d); } caps(30, INK, polegar); caps(22, PELE, polegar); caps(60, PELE, [-88, -60, -74, -48]);
    g.strokeStyle = INK; g.lineWidth = 2.5; for (const [x, y] of [[30, -86], [38, -62], [34, -39]]) { g.beginPath(); g.arc(x, y, 6, -1.2, 1); g.stroke(); } return c;
  }
  private eraser(gm: Game, left: number) {
    const E = gm.era, e = gm.er, g = this.g; if (!E.on || e.x < left - 90 || E.end > 2.2) return; const J = ESTILOS[gm.estilo], c = this.borracha(J ? gm.estilo : 0);
    const k = .9 + .2 * E.danger * (E.end >= 0 ? .4 : 1), fim = E.end >= 0 ? 0 : 1; // na cena final o centro fica sobre o desenho
    g.save(); g.translate(e.x - 50 * k * fim, -e.y); g.globalAlpha = .13; g.fillStyle = '#000'; g.beginPath(); g.ellipse(-4, 14, 60 * k, 104 * k, e.tilt * Math.PI / 180, 0, 7); g.fill(); g.globalAlpha = 1;
    if (E.sombra > .02 && fim) { // erguida para o bote: a sombra dela cobre o corredor
      const f = gm.v.lv.floors[gm.v.fi]; g.save(); g.translate(gm.v.x + 50 * k - e.x - 12, e.y - Math.max(f.y, gm.v.st === 'hang' ? gm.v.y : f.y) - 44); g.fillStyle = '#17131c'; for (const [q, a] of [[1, .1], [.78, .1], [.56, .1]]) { g.globalAlpha = a * E.sombra; g.beginPath(); g.ellipse(-14, 0, 104 * q, 78 * q, -.35, 0, 7); g.fill(); } g.restore(); g.globalAlpha = 1;
    }
    if (J && fim && E.danger > .25 && this.nivel < 2 && !this.calmo) J.rastro(g, Math.min(1, (E.danger - .25) * 1.6), this.time);
    g.rotate(e.tilt * Math.PI / 180); g.scale(k * (1 + .07 * e.squash), k * (1 - .09 * e.squash)); g.strokeStyle = '#17131c'; g.lineWidth = 74; g.beginPath(); g.moveTo(-640, -420); g.lineTo(-100, -67); g.stroke(); g.strokeStyle = '#fff4e2'; g.lineWidth = 66; g.stroke();
    g.drawImage(c, -166, -126, 240, 244); g.stroke(); g.restore();
  }
  // Marcas de tinta na borda esquerda, longe do caminho
  private marks(left: number, top: number, vh: number, ink: string, d: number) {
    const g = this.g; g.fillStyle = ink; g.globalAlpha = .5 * d; g.beginPath();
    for (let i = 0; i < 30; i++) { const baixo = i & 1, q = hash(i * 5 + 1), a = (baixo ? -1 : 1) * 1.5 * hash(i * 3 + 2), l = 95 * q * q * d, r = (15 * (1 - q) + 2.2) * (.4 + .6 * d), x = left + Math.cos(a) * l, y = (baixo ? top + vh : top + 60) + Math.sin(a) * l; g.moveTo(x + r * 1.5, y); g.ellipse(x, y, r * (1 + q), r * .62, a, 0, 7); } // respingo que nasce no canto
    g.fill(); g.globalAlpha = 1;
  }

  // ——— Derrota: o corpo some risco a risco; o acessório resiste um instante a mais ———
  private folha: HTMLCanvasElement | null = null;
  private vanish(gm: Game, rig: Rig, t: Theme, s: number, left: number, top: number) {
    const T = gm.era.end, p = gm.v, g = this.g, W = 270, HH = 220, c = this.folha ??= document.createElement('canvas'), w = Math.ceil(W * s), h = Math.ceil(HH * s); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const q = c.getContext('2d')!, ox = p.x - 160, oy = -p.y - 175, sujo = Math.min(1, Math.max(0, (T - .5) / .8));
    if (sujo > 0) { const m = this.smudges[gm.pageAt(p.x)] ??= this.smudge(t, gm.pageAt(p.x)); g.globalAlpha = .7 * sujo; g.drawImage(m, p.x - 80, -p.y - 100, 165, 60); g.drawImage(m, p.x - 70, -p.y - 55, 150, 60); g.globalAlpha = 1; }
    for (const parte of [1, 2]) {
      const k = parte === 1 ? (T - .4) / .8 : (T - 1.32) / .36; if (k >= 1.05) continue; const cai = parte === 2 && T > 1.05 ? Math.min(16, 120 * (T - 1.05) ** 2) : 0;
      q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, w, h); q.setTransform(s, 0, 0, s, -ox * s, -oy * s); q.lineCap = q.lineJoin = 'round'; this.stick.draw(q, rig, t, parte);
      if (k > 0) { q.globalCompositeOperation = 'destination-out'; q.lineWidth = 21; q.beginPath(); const N = 11; for (let i = 0; i < N; i++) { const u = Math.min(1, (k - hash(i + parte * 3) * .3 - i / N * .4) / .3); if (u <= 0) continue; const y = -p.y - 128 + i * 13.5, a = p.x - 125, b = a + 215 * u; q.moveTo(a, y + 16); q.lineTo(b, y + 16 - 30 * u); } q.stroke(); }
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c, (ox - left) * s, (oy + cai - top) * s); g.restore();
    }
  }
}
