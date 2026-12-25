import type { Cena, Lapis } from '../cenario';
// Mundo "Fora das Linhas": uma prancha de projeto heliográfica. Plantas ao longe, obra no meio, cotas e correções à mão perto.
// Só baixa quando uma corrida usa o tema 3. Regra dos cenários: mais apagado que o traço do jogo, e nada com cara de obstáculo.
type P = [number, number];
const hash = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const TAU = Math.PI * 2, LAPIS = '#d9854f'; // o lápis laranja de quem corrige o projeto

// Um apartamento visto de cima: paredes duplas, portas com o arco de abertura, escada, móveis
function planta(l: Lapis, x: number, y: number, w: number, h: number, s: number) {
  const e = 6, k: number[][] = [], fino: number[][] = [], porta = (px: number, py: number, r: number, a: number) => { l.arco(px, py, r, a, a + Math.PI / 2, null, r, 1); fino.push([px, py, px + Math.cos(a) * r, py + Math.sin(a) * r]); };
  for (const d of [0, e]) k.push([x + d, y + d, x + w - d, y + d], [x + w - d, y + d, x + w - d, y + h - d], [x + w - d, y + h - d, x + d, y + h - d], [x + d, y + h - d, x + d, y + d]);
  const u = x + w * (.38 + .2 * hash(s)), v = y + h * (.42 + .18 * hash(s + 3)); for (const d of [0, e]) k.push([u + d, y + e, u + d, v - 26], [u + d, v + 4, u + d, y + h - e], [x + e, v + d, u - 30, v + d], [u + e, v + d + 14, x + w - e, v + d + 14]);
  l.linhas(k, 1.7); porta(u, v - 26, 26, Math.PI / 2); porta(u - 30, v + 3, 28, -Math.PI / 2); porta(x + w - 60, y + h - 3, 30, -Math.PI / 2);
  if (s % 3 === 0) { for (let i = 0; i < 9; i++) fino.push([u + 16 + i * 9, y + e, u + 16 + i * 9, y + 42]); fino.push([u + 16, y + 24, u + 88, y + 24], [u + 80, y + 19, u + 88, y + 24], [u + 80, y + 29, u + 88, y + 24]); } // escada, com a seta de subida
  else if (s % 3 === 1) { l.ret(x + 18, y + 18, 56, 40, null, 1.1); l.ret(x + 22, y + 22, 20, 14, null, 1); l.ret(x + 48, y + 22, 20, 14, null, 1); l.arco(x + w - 46, v - 34, 17, 0, TAU, null, 17, 1.1); for (let i = 0; i < 4; i++) l.arco(x + w - 46 + Math.cos(i * TAU / 4) * 25, v - 34 + Math.sin(i * TAU / 4) * 25, 5, 0, TAU, null, 5, 1); }
  else { l.ret(x + 16, y + h - 46, 74, 26, null, 1.1); l.ret(x + 22, y + h - 40, 62, 14, null, 1); l.arco(x + w - 40, y + h - 40, 12, 0, TAU, null, 16, 1.1); fino.push([u + 20, y + 20, x + w - 18, y + 20], [u + 20, y + 34, x + w - 18, y + 34], [u + 48, y + 6, u + 48, y + 34]); }
  l.linhas(fino, 1); const eixo: number[][] = [[x - 16, y - 24, x - 16, y + h + 10], [u, y - 24, u, y - 4], [x + w, y - 24, x + w, y - 4]]; l.linhas(eixo.slice(1), 1); for (const [i, X] of [u, x + w].entries()) { l.arco(X, y - 34, 10, 0, TAU, null, 10, 1.1); l.txt('ABCDEFGH'[(s * 2 + i) % 8], X, y - 29, 14, l.cor, 0, 'Patrick Hand', 'center'); }
  l.linhas([[x, y + h + 14, x + w, y + h + 14], [x - 4, y + h + 18, x + 4, y + h + 10], [x + w - 4, y + h + 18, x + w + 4, y + h + 10]], 1); l.txt((w / 34).toFixed(2).replace('.', ','), x + w / 2, y + h + 11, 13, l.cor, 0, 'Patrick Hand', 'center');
}
// Prédio cortado ao meio: lajes, pilares e escadas que nem sempre chegam ao andar de cima
function corte(l: Lapis, x: number, y: number, w: number, n: number, s: number) {
  const H = 58, k: number[][] = [], f: number[][] = []; l.g.fillStyle = l.fill; l.g.fillRect(x, y - n * H, w, n * H);
  for (let j = 0; j <= n; j++) { const Y = y - j * H, a = j === n ? w * .62 : w; k.push([x - 8, Y, x + a + 8, Y], [x - 8, Y + 7, x + a + 8, Y + 7]); l.hach([[x - 8, Y], [x + a + 8, Y], [x + a + 8, Y + 7], [x - 8, Y + 7]], 6, 1, l.cor, .9); if (j === n) break;
    for (const q of [0, .5, 1]) k.push([x + w * q - 3, Y, x + w * q - 3, Y - H + 7], [x + w * q + 3, Y, x + w * q + 3, Y - H + 7]);
    const X = x + (j + s & 1 ? w * .56 : w * .08), d = j + s & 1 ? 1 : -1, x0 = d > 0 ? X : X + w * .34, m = (j * 3 + s) % 5 === 4 ? 4 : 7; for (let i = 0; i < m; i++) { const a = x0 + d * i * w * .048, b = Y - i * (H - 7) / 7; f.push([a, b, a, b - (H - 7) / 7], [a, b - (H - 7) / 7, a + d * w * .048, b - (H - 7) / 7]); } // uma delas para no meio
  }
  l.linhas(k, 1.7); l.linhas(f, 1.3); l.linhas([[x + w * .62 + 8, y - n * H, x + w * .62 + 40, y - n * H], [x + w * .8, y - n * H - 26, x + w * .8, y - n * H - 4]], 1.2, l.cor, .7);
}
function andaime(l: Lapis, x: number, y: number, c: number, n: number) {
  const W = 62, H = 74, k: number[][] = [], z: number[][] = [], b: number[][] = []; for (let i = 0; i <= c; i++) k.push([x + i * W, y + 8, x + i * W, y - n * H - 22 + 14 * (i & 1)]);
  for (let j = 1; j <= n; j++) { const Y = y - j * H; b.push([x - 12, Y, x + c * W + 12, Y], [x - 12, Y + 5, x + c * W + 12, Y + 5]); k.push([x, Y - 26, x + c * W, Y - 26]); for (let i = 0; i < c; i++) if ((i + j) % 2) z.push([x + i * W, Y + H, x + i * W + W, Y]); else z.push([x + i * W, Y, x + i * W + W, Y + H]); }
  l.linhas(z, 1, l.cor, .7); l.linhas(k, 1.9); l.linhas(b, 1.6); for (let i = 0; i <= c; i++) for (let j = 1; j <= n; j++) l.arco(x + i * W, y - j * H, 3.4, 0, TAU, l.fill, 3.4, 1.2);
}
function grua(l: Lapis, x: number, y: number, h: number, br: number) {
  const t = y - h, k: number[][] = [[x, y, x, t], [x + 20, y, x + 20, t]], z: number[][] = []; for (let Y = y, i = 0; Y > t + 14; Y -= 24, i++) z.push(i & 1 ? [x, Y, x + 20, Y - 24] : [x + 20, Y, x, Y - 24], [x, Y - 24, x + 20, Y - 24]);
  k.push([x - 86, t, x + br, t], [x - 60, t - 18, x + br - 40, t - 18], [x + 10, t - 66, x + br * .62, t - 18], [x + 10, t - 66, x - 78, t], [x, t - 18, x + 10, t - 66], [x + 20, t - 18, x + 10, t - 66], [x + br - 40, t - 18, x + br, t]); for (let X = x - 60; X < x + br - 50; X += 24) z.push([X, t, X + 12, t - 18], [X + 12, t - 18, X + 24, t]);
  l.linhas(z, 1.1, l.cor, .8); l.linhas(k, 1.9); l.ret(x - 86, t, 34, 26); l.hach([[x - 86, t], [x - 52, t], [x - 52, t + 26], [x - 86, t + 26]], 5);
  const X = x + br * .7; l.linhas([[X, t, X, t + 92], [X, t + 92, X - 26, t + 112], [X, t + 92, X + 26, t + 112]], 1.4); l.ret(X - 34, t + 112, 68, 10, null, 1.4); l.txt('porta', X, t + 142, 17, l.cor, 0, 'Patrick Hand', 'center'); // a carga ainda não foi desenhada
}
// Sólidos em aramado, com as linhas de construção sobrando
function solido(l: Lapis, x: number, y: number, r: number, s: number) {
  if (s === 0) { l.arco(x, y, r, Math.PI, TAU); const V: P[][] = [1, .72, .38].map((q, j) => Array.from({ length: 7 - j }, (_, i) => { const a = Math.PI * (1 + (i + j * .5) / 6); return [x + Math.cos(a) * r * (j ? .98 : 1) * (1 - j * .02), y + Math.sin(a) * r * q - (j ? r * (.2 + j * .2) : 0) * .35] as P; })), k: number[][] = []; for (let j = 0; j < 2; j++) V[j + 1].forEach((p, i) => { k.push([...p, ...V[j][i]], [...p, ...V[j][i + 1]]); if (i) k.push([...p, ...V[j + 1][i - 1]]); }); l.linhas(k, 1.2); l.linhas([[x - r - 20, y, x + r + 20, y]], 1.6); return; }
  const A: P = [x, y - r], B: P = [x + r * .9, y - r * .45], C: P = [x + r * .9, y + r * .5], D: P = [x, y + r], E: P = [x - r * .9, y + r * .5], F: P = [x - r * .9, y - r * .45], O: P = [x, y + r * .05]; l.poli([A, B, C, D, E, F], null, 1.7); l.linhas([[...F, ...O], [...B, ...O], [...D, ...O]], 1.4); l.linhas([[x, y - r - 30, x, y + r + 24], [x - r * 1.2, y - r * .62, x + r * .2, y + r * .16]], .9, l.cor, .6);
  if (s === 2) { const q = (p: P, u: P, k: number): P => [p[0] + (u[0] - p[0]) * k, p[1] + (u[1] - p[1]) * k]; l.poli([q(F, A, .5), q(A, B, .5), q(O, B, .5), q(F, O, .5)], null, 1.2); l.hach([F, O, D, E], 9, 1, l.cor, .6); }
}
function cota(l: Lapis, x0: number, x1: number, y: number, s: string) { l.linhas([[x0, y, x1, y], [x0, y - 9, x0, y + 20], [x1, y - 9, x1, y + 20], [x0 - 5, y + 5, x0 + 5, y - 5], [x1 - 5, y + 5, x1 + 5, y - 5]], 1.5); l.txt(s, (x0 + x1) / 2, y - 7, 20, l.cor, 0, 'Patrick Hand', 'center'); }
const seta = (l: Lapis, p: P[], c = LAPIS) => { l.curva(p, 2.6, c); const [a, b] = [p[p.length - 2], p[p.length - 1]], t = Math.atan2(b[1] - a[1], b[0] - a[0]); l.linhas([[b[0], b[1], b[0] - Math.cos(t - .5) * 14, b[1] - Math.sin(t - .5) * 14], [b[0], b[1], b[0] - Math.cos(t + .5) * 14, b[1] - Math.sin(t + .5) * 14]], 2.6, c); };
function notas(l: Lapis) {
  const M = (s: string, x: number, y: number, t: number, r = 0) => l.txt(s, x, y, t, LAPIS, r, 'Caveat Brush');
  // carimbo da prancha
  l.ret(40, 78, 196, 84, null, 1.8); l.linhas([[40, 106, 236, 106], [40, 134, 236, 134], [138, 134, 138, 162]], 1.2); l.txt('RESIDÊNCIA PARA NINGUÉM', 48, 98, 15); l.txt('desenhista: ______', 48, 126, 15); l.txt('esc. 1:50', 48, 154, 15); l.txt('folha 2/5', 146, 154, 15);
  cota(l, 300, 486, 112, '7,20 m'); l.arco(393, 176, 20, 0, TAU, null, 20, 1.5); l.linhas([[373, 176, 413, 176]], 1); l.txt('A', 393, 171, 15, l.cor, 0, 'Patrick Hand', 'center'); l.txt('04', 393, 190, 14, l.cor, 0, 'Patrick Hand', 'center'); M('conferir', 428, 196, 24, -.05);
  // escada em vista, riscada à mão
  l.linhas(Array.from({ length: 6 }, (_, i) => [[590 + i * 24, 200 - i * 17, 590 + i * 24, 183 - i * 17], [590 + i * 24, 183 - i * 17, 614 + i * 24, 183 - i * 17]]).flat(), 1.8); l.linhas([[584, 206, 742, 92], [590, 92, 744, 200]], 3.4, LAPIS); M('não leva a nada', 610, 232, 24, .02);
  l.txt('N.T. +2,70', 840, 104, 20); l.linhas([[836, 114, 960, 114], [846, 114, 856, 124], [866, 114, 856, 124]], 1.5); l.poli([[846, 114], [856, 124], [856, 114]], l.cor, 1);
  l.arco(1090, 214, 82, Math.PI, TAU, null, 82, 1.7); l.arco(1090, 214, 62, Math.PI, TAU, null, 62, 1.4); l.linhas([[1090, 100, 1090, 226], [990, 214, 1190, 214]], .9); l.linhas(Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (1 + (i + .5) / 11); return [1090 + Math.cos(a) * 62, 214 + Math.sin(a) * 62, 1090 + Math.cos(a) * 82, 214 + Math.sin(a) * 82]; }), 1.1); l.txt('R = 4,10', 1106, 190, 17, l.cor, -.6);
  M('mais alto!', 1200, 112, 30, -.07); seta(l, [[1206, 122], [1190, 150], [1160, 150]]);
  cota(l, 1330, 1470, 96, '5,40 m'); l.arco(1400, 176, 34, 0, TAU, null, 34, 1.4); l.poli([[1400, 136], [1411, 178], [1400, 169], [1389, 178]], l.cor, 1.4); l.txt('N', 1400, 232, 20, l.cor, 0, 'Caveat Brush', 'center');
  // alguém circulou um lugar vazio
  l.curva([[1600, 150], [1610, 104], [1690, 96], [1716, 146], [1690, 196], [1616, 194], [1596, 146], [1622, 108]], 3, LAPIS); M('ele estava aqui', 1574, 232, 25, -.03); l.linhas([[1640, 172, 1652, 146], [1652, 146, 1664, 172], [1652, 146, 1652, 128], [1640, 138, 1664, 138]], 1.6, l.cor, .55); l.arco(1652, 120, 8, 0, TAU, null, 8, 1.4);
  l.txt('CORTE B–B\'', 1760, 104, 21); l.linhas([[1760, 112, 1862, 112]], 1.3); l.txt('ver folha 4', 1764, 134, 16);
}

// ——— Como este mundo reage ———
const INK = '#f4f9ff';
export const CENA: Cena = {
  camadas: [
    { w: 1500, h: 560, q: 1.15, f: .1, v: .05, cor: '#1c5a83', fill: '#0f3f63', larg: 1.5, pinta(l) { planta(l, 40, 108, 250, 150, 0); planta(l, 400, 80, 190, 170, 1); planta(l, 700, 116, 290, 140, 2); planta(l, 1110, 84, 230, 160, 3); planta(l, 170, 330, 230, 130, 4); planta(l, 520, 320, 270, 140, 5); planta(l, 900, 330, 220, 130, 6); planta(l, 1220, 320, 210, 150, 7); } },
    { w: 1720, h: 560, q: 1.5, f: .27, v: .11, cor: '#2c709c', fill: '#114468', larg: 1.8, pinta(l) { corte(l, 50, 460, 220, 5, 1); andaime(l, 330, 460, 3, 3); solido(l, 620, 250, 58, 2); grua(l, 760, 470, 350, 230); corte(l, 1080, 470, 170, 4, 2); solido(l, 1400, 330, 96, 0); andaime(l, 1540, 460, 2, 4); solido(l, 1470, 150, 40, 1); } },
    { w: 1900, h: 270, q: 1.5, f: .5, v: .2, cor: '#5b97bb', fill: '#0f3f63', larg: 1.8, pinta: notas },
  ],
  estilo: {
    farelo: ['#c3d2dc', '#7f98a8', '#e0758b'], residuo: '#a9c0cf',
    // a prancha foi dobrada para caber na pasta: vinco claro de um lado, sombra do outro, e marcas de corte nas pontas
    virada(g, x, top, vh) {
      const c = g.createLinearGradient(x - 46, 0, x + 46, 0); for (const [p, v] of [[0, 'rgba(255,255,255,0)'], [.42, 'rgba(255,255,255,.07)'], [.495, 'rgba(255,255,255,.2)'], [.505, 'rgba(0,14,30,.34)'], [.7, 'rgba(0,14,30,.1)'], [1, 'rgba(0,14,30,0)']] as const) c.addColorStop(p, v); g.fillStyle = c; g.fillRect(x - 46, top, 92, vh);
      g.strokeStyle = INK; g.globalAlpha = .5; g.lineWidth = 1.6; g.setLineDash([12, 6, 3, 6]); g.beginPath(); g.moveTo(x, top); g.lineTo(x, top + vh * .42); g.stroke(); g.setLineDash([]); g.beginPath(); g.moveTo(x - 9, top + vh * .42 + 9); g.lineTo(x + 9, top + vh * .42 - 9); g.stroke(); g.globalAlpha = 1;
    },
    // baliza de topógrafo com o lenço amarrado
    chegada(g, x, y, q) { for (let i = 0; i < 7; i++) q(i & 1 ? '#fffdf6' : '#ff8f4a', -7, -14 - i * 25, 7, -14 - i * 25, 7, -39 - i * 25, -7, -39 - i * 25); q('#c3d2dc', 0, 8, -7, -14, 7, -14); q('#c3d2dc', -9, -189, 9, -189, 5, -199, -5, -199); g.lineWidth = 1.8; g.globalAlpha = .7; g.beginPath(); g.moveTo(x + 24, y - 4); g.lineTo(x + 24, y - 188); g.moveTo(x + 17, y - 4); g.lineTo(x + 31, y - 4); g.moveTo(x + 17, y - 188); g.lineTo(x + 31, y - 188); g.stroke(); g.globalAlpha = 1; },
    // além da borda: a mesa de desenho, com o tapete de corte verde
    alem(g, b, top, bot) {
      g.fillStyle = '#2c6a58'; g.fillRect(b, top - 10, 1700, bot - top + 40); g.strokeStyle = '#4b8d78'; g.lineWidth = 1.4; g.beginPath(); for (let i = 1; i < 34; i++) { g.moveTo(b + i * 48, top - 10); g.lineTo(b + i * 48, bot + 20); } for (let q = Math.ceil(top / 48) * 48; q < bot; q += 48) { g.moveTo(b, q); g.lineTo(b + 1700, q); } g.stroke();
      const c = g.createLinearGradient(b - 40, 0, b + 34, 0); c.addColorStop(0, 'rgba(255,255,255,0)'); c.addColorStop(.45, 'rgba(255,255,255,.3)'); c.addColorStop(.54, 'rgba(0,10,20,.5)'); c.addColorStop(1, 'rgba(0,10,20,0)'); g.fillStyle = c; g.fillRect(b - 40, top - 10, 74, bot - top + 40);
    },
    // PERFEITO: compasso com a mira cravada. ÓTIMO: uma cruz de medida
    impacto(g, u, z, forte, cor, t) {
      const r = z * .42 * (1 - (1 - Math.min(1, u * 4)) ** 3), gira = forte ? u * .5 : 0; g.lineCap = 'round'; g.strokeStyle = t.ink; g.lineWidth = forte ? 2.6 : 2; g.beginPath(); g.moveTo(-r * 1.35, 0); g.lineTo(-r * .55, 0); g.moveTo(r * .55, 0); g.lineTo(r * 1.35, 0); g.moveTo(0, -r * 1.35); g.lineTo(0, -r * .55); g.moveTo(0, r * .55); g.lineTo(0, r * 1.35); g.stroke();
      if (!forte) return; g.strokeStyle = cor; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, r, gira - 1.2, gira - 1.2 + TAU * Math.min(1, u * 3.4)); g.stroke(); g.strokeStyle = t.ink; g.lineWidth = 1.4; g.setLineDash([5, 5]); g.beginPath(); g.arc(0, 0, r * 1.22, 0, 7); g.stroke(); g.setLineDash([]); g.beginPath(); for (let i = 0; i < 24; i++) { const a = i * TAU / 24 + gira, k = i % 6 ? .9 : .78; g.moveTo(Math.cos(a) * r, Math.sin(a) * r); g.lineTo(Math.cos(a) * r * k, Math.sin(a) * r * k); } g.stroke();
      g.font = "19px 'Patrick Hand'"; g.fillStyle = t.ink; g.textAlign = 'center'; g.fillText('±0,00', 0, -r * 1.42);
    },
    // borracha de mesa de desenho: ponta cinza de grafite, giz nas beiradas
    borracha(g) {
      for (let i = 0; i < 40; i++) { g.globalAlpha = .12 + .2 * hash(i * 3); g.strokeStyle = i % 5 ? '#39434d' : '#e8f1f7'; g.lineWidth = 3 + 8 * hash(i + 11); const x = -52 + 96 * hash(i + 5), y = 46 + 50 * hash(i + 7); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 24, y - 11); g.stroke(); }
      g.globalAlpha = .9; g.fillStyle = '#fffdf6'; g.font = "15px 'Patrick Hand'"; g.textAlign = 'center'; g.fillText('TÉCNICA', 6, -30 - 58); g.globalAlpha = 1;
    },
    rastro(g, d, tempo) { g.strokeStyle = INK; g.globalAlpha = .34 * d; g.lineWidth = 1.8; g.setLineDash([9, 7]); g.beginPath(); for (let i = 0; i < 3; i++) { const r = 92 + i * 22 + 5 * Math.sin(tempo * 7 + i); g.moveTo(Math.cos(-.5) * r, Math.sin(-.5) * r); g.arc(0, 0, r, -.5, .75); } g.stroke(); g.setLineDash([]); g.globalAlpha = 1; },
  },
};
