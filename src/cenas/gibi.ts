import type { Cena, Lapis } from '../cenario';
// Mundo "Entre Quadros": gibi antigo. Papel amarelado, retícula, quadros com cidades de nanquim e balões de gente que não aparece.
// Só baixa quando uma corrida usa o tema 4.
type P = [number, number];
const hash = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const TAU = Math.PI * 2, ROSA = '#f2c3a7', AZUL = '#c4dad0', NANQUIM = '#17131c';
const pontos = (l: Lapis, x: number, y: number, w: number, h: number, cor: string, r = 4, dir = 1) => { const g = l.g; g.fillStyle = cor; g.beginPath(); for (let j = 0; j * 9 < h; j++) for (let i = 0; i * 10 < w; i++) { const X = x + i * 10 + (j & 1) * 5, Y = y + j * 9, k = r * (dir > 0 ? j * 9 / h : 1 - j * 9 / h); if (k > .5) { g.moveTo(X + k, Y); g.arc(X, Y, k, 0, TAU); } } g.fill(); };
const nuvem = (l: Lapis, x: number, y: number, w: number, h: number, cor: string) => { const g = l.g; g.fillStyle = cor; g.beginPath(); for (let j = 0; j * 9 < h; j++) for (let i = 0; i * 10 < w; i++) { const X = x + i * 10 + (j & 1) * 5, Y = y + j * 9, u = (X - x) / w * 2 - 1, v = (Y - y) / h * 2 - 1, k = 1 - u * u - v * v * (v > 0 ? 1.7 : 1) + .2 * Math.sin(u * 8); if (k > 0) { const r = Math.min(4.8, .8 + 5.4 * k); g.moveTo(X + r, Y); g.arc(X, Y, r, 0, TAU); } } g.fill(); };
// Prédio de duas faces, com a sombra chapada de nanquim diluído
function predio(l: Lapis, x: number, base: number, w: number, h: number, s: number, d = 26) {
  const t = base - h; l.poli([[x + w, t], [x + w + d, t + 16], [x + w + d, base], [x + w, base]], l.cor, 1.8); l.ret(x, t, w, h); l.linhas([[x - 5, t, x + w + 4, t], [x - 5, t + 8, x + w + 2, t + 8]], 2.2);
  for (let Y = t + 24, j = 0; Y < base - 14; Y += 32, j++) for (let X = x + 11, i = 0; X < x + w - 15; X += 25, i++) { const k = hash(s * 5 + i * 7 + j * 13); l.ret(X, Y, 13, 18, k > .6 ? l.cor : l.fill, 1.3); if (k < .3) l.linhas([[X + 1, Y + 17, X + 12, Y + 2]], 1); }
  if (s % 4 === 0) { l.linhas([[x + 14, t, x + 20, t - 22], [x + 50, t, x + 44, t - 22]]); l.ret(x + 9, t - 58, 46, 36); l.poli([[x + 4, t - 58], [x + 32, t - 78], [x + 60, t - 58]]); } else if (s % 4 === 1) l.linhas([[x + w / 2, t, x + w / 2, t - 56], [x + w / 2 - 13, t - 40, x + w / 2 + 13, t - 40], [x + w / 2 - 8, t - 50, x + w / 2 + 8, t - 50]], 2); else if (s % 4 === 2) { l.poli([[x, t], [x + w / 2, t - 40], [x + w, t]]); l.arco(x + w / 2, t - 12, 8); } else { l.ret(x + 10, t - 24, 30, 24); l.linhas([[x + 14, t - 18, x + 36, t - 18], [x + 14, t - 11, x + 36, t - 11]], 1.2); }
}
// Um quadro da história: moldura torta, céu de retícula e o que couber dentro
function quadro(l: Lapis, p: P[], ceu: string, dentro: () => void) {
  const g = l.g, trilho = () => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); }, X = p.map(q => q[0]), Y = p.map(q => q[1]), x = Math.min(...X), y = Math.min(...Y);
  g.save(); trilho(); g.fillStyle = l.fill; g.fill(); g.clip(); pontos(l, x, y, Math.max(...X) - x + 10, 190, ceu, 4.4, -1); dentro(); g.restore(); g.save(); g.lineJoin = 'miter'; trilho(); l.tinta(l.cor, 4.5); g.stroke(); g.restore(); g.globalAlpha = 1;
}
function balao(l: Lapis, x: number, y: number, rx: number, ry: number, s: string, t: number, rabo = 1, tipo: 'fala' | 'grito' | 'pensa' = 'fala') {
  const g = l.g, f = '#fffaf0'; if (tipo === 'grito') l.poli(Array.from({ length: 20 }, (_, i) => { const a = i * TAU / 20, r = i & 1 ? .8 : 1.12 + .14 * hash(i + x); return [x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r] as P; }), f, 2.6);
  else { if (tipo === 'pensa') { l.arco(x + 14 * rabo, y + ry + 9, 6, 0, TAU, f, 5, 2); l.arco(x + 25 * rabo, y + ry + 22, 3.4, 0, TAU, f, 3, 1.8); } else l.poli([[x - 6 * rabo, y + ry * .8], [x + 22 * rabo, y + ry + 24], [x + 17 * rabo, y + ry * .7]], f, 2.4); l.arco(x, y, rx, 0, TAU, null, ry, 2.6); g.fillStyle = f; g.beginPath(); g.ellipse(x, y, rx - 1, ry - 1, 0, 0, TAU); g.fill(); }
  l.txt(s, x, y + t * .34, t, l.cor, -.03, 'Caveat Brush', 'center');
}
const legenda = (l: Lapis, x: number, y: number, s: string, w: number) => { l.ret(x, y, w, 28, '#fbe3a0', 2.2); l.txt(s, x + 10, y + 20, 17, l.cor, 0, 'Patrick Hand'); };
function falas(l: Lapis) {
  legenda(l, 40, 76, 'ENQUANTO ISSO, FORA DO QUADRO…', 268); balao(l, 410, 124, 66, 27, 'quem está aí?', 21, -1); balao(l, 640, 96, 40, 23, '…', 34, 1, 'pensa');
  // letras vazadas de um barulho antigo
  const g = l.g; g.save(); g.translate(800, 184); g.rotate(-.1); g.font = "74px 'Caveat Brush'"; g.lineWidth = 7; g.strokeStyle = l.cor; g.lineJoin = 'round'; g.strokeText('CRAC!', 0, 0); g.fillStyle = '#fbe3a0'; g.fillText('CRAC!', 0, 0); g.restore();
  legenda(l, 1060, 84, 'QUADRO 7: ele não devia correr', 246); balao(l, 1400, 118, 58, 34, 'APAGA!', 27, -1, 'grito'); balao(l, 1560, 176, 52, 24, 'outra vez?', 19, 1);
  l.linhas(Array.from({ length: 7 }, (_, i) => [1660 + i * 4, 90 + i * 13, 1770 + i * 7, 78 + i * 14]), 2.6); balao(l, 1800, 196, 32, 22, '?', 30, -1, 'pensa');
  for (const [x, y, r] of [[548, 178, 13], [1010, 206, 10], [1330, 206, 12]]) l.poli(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * TAU / 10, k = i & 1 ? r * .44 : r; return [x + Math.cos(a) * k, y + Math.sin(a) * k] as P; }), '#fbe3a0', 2);
}
export const CENA: Cena = {
  camadas: [
    { w: 1500, h: 560, q: 1.15, f: .1, v: .05, cor: '#eed9ab', fill: '#f8edcf', larg: 2.4, pinta(l) { const k: number[][] = []; for (let i = 0; i < 46; i++) { const a = Math.PI * (1 + (i + hash(i) * .7) / 46), r = 120 + 80 * hash(i * 3); k.push([760 + Math.cos(a) * r, 400 + Math.sin(a) * r * .9, 760 + Math.cos(a) * 760, 400 + Math.sin(a) * 560]); } l.linhas(k, 3.2); l.arco(760, 400, 104, Math.PI, TAU, '#fbe8b4', 104, 2.4); nuvem(l, 60, 90, 300, 100, ROSA); nuvem(l, 1080, 70, 320, 110, AZUL); nuvem(l, 420, 190, 210, 70, AZUL); for (let i = 0; i < 17; i++) { const x = i * 90 + hash(i) * 20, h = 60 + 110 * hash(i * 3 + 1); l.ret(x, 470 - h, 58 + 30 * hash(i * 5), h + 40, '#f3e1b6', 1.8); } } },
    { w: 1740, h: 560, q: 1.5, f: .27, v: .11, cor: '#cfb581', fill: '#fbf2da', larg: 2, pinta(l) {
      quadro(l, [[30, 96], [470, 82], [452, 520], [30, 520]], ROSA, () => { predio(l, 60, 520, 92, 250, 1); predio(l, 186, 520, 74, 340, 4); predio(l, 296, 520, 104, 210, 2); });
      quadro(l, [[492, 80], [806, 92], [806, 300], [482, 286]], AZUL, () => { l.arco(640, 190, 46, 0, TAU, '#fbe3a0', 46, 2.4); l.linhas([[520, 262, 780, 262], [540, 246, 760, 246]], 1.6); predio(l, 510, 330, 60, 110, 3, 14); predio(l, 716, 330, 56, 140, 1, 14); }); // lua entre dois telhados
      quadro(l, [[481, 306], [806, 320], [806, 520], [470, 520]], ROSA, () => { predio(l, 500, 560, 80, 190, 6); predio(l, 620, 560, 120, 160, 7); });
      quadro(l, [[830, 90], [1260, 78], [1282, 520], [830, 520]], AZUL, () => { predio(l, 850, 520, 84, 300, 8); predio(l, 972, 520, 112, 200, 5); predio(l, 1120, 520, 96, 360, 9); });
      quadro(l, [[1284, 78], [1712, 94], [1712, 520], [1306, 520]], ROSA, () => { predio(l, 1318, 520, 78, 180, 10); predio(l, 1424, 520, 90, 320, 13); predio(l, 1548, 520, 116, 240, 12); });
    } },
    { w: 1900, h: 270, q: 1.5, f: .5, v: .2, cor: '#b3965c', fill: '#f6e9c6', larg: 2.4, pinta: falas },
  ],
  estilo: {
    farelo: [NANQUIM, '#e0758b', '#d81f3a'], residuo: '#17131c',
    // o espaço entre dois quadros: moldura inclinada que some antes do chão, para nunca parecer parede
    virada(g, x, top, vh) {
      const h = vh * .62, inc = 30, borda = (dx: number) => { const c = g.createLinearGradient(0, top, 0, top + h); c.addColorStop(0, 'rgba(23,19,28,.8)'); c.addColorStop(.55, 'rgba(23,19,28,.5)'); c.addColorStop(1, 'rgba(23,19,28,0)'); g.strokeStyle = c; g.lineWidth = 5; g.beginPath(); g.moveTo(x + dx + inc, top - 6); g.lineTo(x + dx - inc * .24, top + h); g.stroke(); };
      const f = g.createLinearGradient(0, top, 0, top + h); f.addColorStop(0, '#fffdf4'); f.addColorStop(.5, 'rgba(255,253,244,.85)'); f.addColorStop(1, 'rgba(255,253,244,0)'); g.fillStyle = f; g.beginPath(); g.moveTo(x - 13 + inc, top - 6); g.lineTo(x + 13 + inc, top - 6); g.lineTo(x + 13 - inc * .24, top + h); g.lineTo(x - 13 - inc * .24, top + h); g.fill(); borda(-13); borda(13);
    },
    // a chegada é uma placa de legenda, com o lenço preso na haste
    chegada(g, x, y, q) { q('#17131c', -4, 6, 4, 6, 4, -198, -4, -198); q('#fbe3a0', -52, -100, 52, -106, 52, -66, -52, -62); g.fillStyle = '#17131c'; g.font = "23px 'Caveat Brush'"; g.textAlign = 'center'; g.save(); g.translate(x, y - 76); g.rotate(-.045); g.fillText('continua…', 0, 0); g.restore(); },
    // além do último quadro: a margem em branco, com o esboço azul de quem ainda está desenhando a cena
    alem(g, b, top, bot, y) {
      g.fillStyle = '#fffdf6'; g.fillRect(b, top - 10, 1700, bot - top + 40); g.strokeStyle = NANQUIM; g.lineWidth = 11; g.beginPath(); g.moveTo(b + 5, top - 10); g.lineTo(b + 5, bot + 30); g.stroke(); g.strokeStyle = '#a8cbe6'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(b + 30, y + 6); g.lineTo(b + 1200, y + 2); g.moveTo(b + 60, y - 170); g.lineTo(b + 1200, y - 160);
      for (let i = 0; i < 4; i++) { const X = b + 130 + i * 150, Y = y - 6, a = Math.sin(i * 1.7) * 16; g.moveTo(X + 13, Y - 100); g.arc(X, Y - 100, 13, 0, TAU); g.moveTo(X - 2, Y - 86); g.lineTo(X - 10, Y - 46); g.lineTo(X + 22 + a, Y - 26); g.lineTo(X + 14 + a, Y); g.moveTo(X - 10, Y - 46); g.lineTo(X - 30 - a, Y - 22); g.lineTo(X - 52, Y - 12); g.moveTo(X - 4, Y - 74); g.lineTo(X + 24, Y - 60 - a * .5); g.moveTo(X - 4, Y - 74); g.lineTo(X - 28, Y - 58 + a * .5); } g.stroke(); g.lineWidth = 1.4; g.beginPath(); for (let i = 0; i < 4; i++) { const X = b + 130 + i * 150; g.rect(X - 60, y - 134, 112, 140); } g.globalAlpha = .7; g.stroke(); g.globalAlpha = 1;
    },
    // estalo de quadrinhos: estrela irregular, retícula dentro e linhas de ação saindo
    impacto(g, u, z, forte, cor, t) {
      const e = 1 - (1 - Math.min(1, u * 5)) ** 3, r = z * .34 * e, n = forte ? 13 : 9, estrela = (k: number) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n, q = (i & 1 ? .62 : 1 + .28 * hash(i * 3)) * r * k; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); };
      g.lineJoin = 'miter'; g.strokeStyle = t.ink; g.lineWidth = forte ? 3.4 : 2.6; if (forte) { estrela(1.18); g.fillStyle = cor; g.fill(); g.stroke(); } estrela(forte ? .84 : 1); g.fillStyle = forte ? '#ffe27a' : '#fffaf0'; g.fill(); g.stroke(); g.fillStyle = t.accent; g.globalAlpha *= .5; g.beginPath(); for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const X = (i + (j & 1) * .5) * r * .2, Y = j * r * .18, d = Math.hypot(X, Y); if (d < r * .5) { const k = r * .06 * (1 - d / (r * .6)); g.moveTo(X + k, Y); g.arc(X, Y, Math.max(.1, k), 0, TAU); } } g.fill(); g.globalAlpha *= 2;
      if (forte) { g.strokeStyle = t.ink; g.lineCap = 'round'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + .3, q = r * (1.45 + .9 * u + .2 * hash(i)); g.moveTo(Math.cos(a) * q, Math.sin(a) * q); g.lineTo(Math.cos(a) * (q + r * .4 * (1 - u)), Math.sin(a) * (q + r * .4 * (1 - u))); } g.stroke(); } g.lineJoin = 'round';
    },
    // a mesma borracha, impressa: sombra em retícula e respingo de nanquim
    borracha(g) {
      g.fillStyle = NANQUIM; g.globalAlpha = .55; g.beginPath(); for (let j = 0; j < 27; j++) for (let i = 0; i < 6; i++) { const x = 54 - i * 7 - (j & 1) * 3.5, y = -102 + j * 7.4, r = 2.9 - i * .5; if (r > .3) { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } } g.fill(); g.globalAlpha = .85; g.beginPath(); for (let i = 0; i < 11; i++) { const x = -44 + 84 * hash(i + 2), y = 58 + 34 * hash(i * 3), r = 1.4 + 3.6 * hash(i * 7); g.moveTo(x + r, y); g.ellipse(x, y, r * 1.5, r, .4, 0, TAU); } g.fill(); g.globalAlpha = 1;
    },
    // linhas de ação saindo dela quando se aproxima
    rastro(g, d, tempo) { g.strokeStyle = NANQUIM; g.globalAlpha = .7 * d; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 9; i++) { const a = -.85 + i * .2, r = 96 + 16 * hash(i + Math.floor(tempo * 12)), k = 18 + 26 * hash(i * 3 + Math.floor(tempo * 12)); g.moveTo(Math.cos(a) * r, Math.sin(a) * r * 1.1); g.lineTo(Math.cos(a) * (r + k), Math.sin(a) * (r + k) * 1.1); } g.stroke(); g.globalAlpha = 1; },
  },
};
