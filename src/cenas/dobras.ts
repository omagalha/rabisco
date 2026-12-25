import type { Camada, Cena, Estilo, Lapis } from '../cenario';
// Mundo "Dobras e Cortes": origami e colagem. Montanhas dobradas, recortes com sombra, linhas pontilhadas e tesouras.
// Uma cena, duas paletas: tema 5 (manhã de papel azul) e tema 6 (tarde de recortes). Só baixa quando uma corrida usa um deles.
type P = [number, number];
type G = CanvasRenderingContext2D;
const hash = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const TAU = Math.PI * 2, TINTA = '#1f2440', BRANCO = '#fffdf6';
interface Paleta { longe: readonly [string, string, string]; sol: string; raio: string; linha: string; monte: readonly (readonly [luz: string, sombra: string])[]; corte: string; nuvem: string; perto: string; aves: readonly (readonly [string, string])[] }
const MANHA: Paleta = { longe: ['#cfe3e6', '#c0d8dc', '#b4ced4'], sol: '#fbe6a8', raio: '#f6eccb', linha: '#a7c3ca', monte: [['#a9d5cd', '#8cc1b9'], ['#f6cbb4', '#ecb094'], ['#f8e0a2', '#edcb7e'], ['#c4cfe8', '#a9b7da']], corte: '#8fb0ba', nuvem: '#f6fbfa', perto: '#86a8b3', aves: [['#f6a98f', '#df8468'], ['#fff6e4', '#dfe3d8'], ['#f3cf7a', '#d9ad4c']] };
const TARDE: Paleta = { longe: ['#f6d3bc', '#efc3aa', '#e8b299'], sol: '#fff0c4', raio: '#fce3c6', linha: '#d9a489', monte: [['#cdb8e0', '#b39acd'], ['#a5d3cd', '#87bbb5'], ['#f7d88f', '#e9bd63'], ['#f2a9a0', '#dd8b84']], corte: '#c98f77', nuvem: '#fff6ec', perto: '#bd8670', aves: [['#8cc7c0', '#69a9a3'], ['#fffaf0', '#e9ddd0'], ['#c3a7dc', '#a185c0']] };

const forma = (g: G, p: readonly P[], fill: string, dx = 0, dy = 0) => { g.fillStyle = fill; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0] + dx, q[1] + dy) : g.moveTo(q[0] + dx, q[1] + dy)); g.fill(); };
const SOMBRA = 'rgba(31,36,64,.10)';
// Recorte colado: a sombra do papel vem antes, deslocada
const cola = (l: Lapis, p: readonly P[], cor: string, borda = true) => { forma(l.g, p, SOMBRA, 7, 8); forma(l.g, p, cor); if (borda) { l.g.strokeStyle = 'rgba(255,253,246,.7)'; l.g.lineWidth = 2.6; l.g.beginPath(); p.forEach((q, i) => i ? l.g.lineTo(q[0], q[1]) : l.g.moveTo(q[0], q[1])); l.g.closePath(); l.g.stroke(); } };
// Montanha dobrada: face de luz, face de sombra e o vinco que desce do pico
function monte(l: Lapis, x: number, base: number, w: number, h: number, c: readonly [string, string], s: number) {
  const px = x + w * (.42 + .16 * hash(s)), py = base - h, k = base - h * (.42 + .12 * hash(s + 3)), kx = px + w * .1; forma(l.g, [[x, base], [px, py], [x + w, base]], SOMBRA, 9, 9);
  forma(l.g, [[x, base], [px, py], [kx, k], [px - w * .06, base]], c[0]); forma(l.g, [[px - w * .06, base], [kx, k], [px, py], [x + w, base]], c[1]); forma(l.g, [[px, py], [kx, k], [px + w * .27, k + h * .12]], c[0]);
  l.g.strokeStyle = 'rgba(255,253,246,.75)'; l.g.lineWidth = 2; l.g.beginPath(); l.g.moveTo(x, base); l.g.lineTo(px, py); l.g.lineTo(x + w, base); l.g.moveTo(px, py); l.g.lineTo(kx, k); l.g.lineTo(px - w * .06, base); l.g.stroke();
}
// Nuvem de papel: três recortes sobrepostos
const nuvem = (l: Lapis, x: number, y: number, k: number, cor: string) => { const p: P[] = [[0, 0], [16, -22], [42, -26], [58, -48], [96, -52], [116, -28], [146, -24], [164, 0]]; cola(l, p.map(q => [x + q[0] * k, y + q[1] * k] as P), cor); l.linhas([[x + 58 * k, y - 46 * k, x + 72 * k, y - 4 * k], [x + 116 * k, y - 26 * k, x + 104 * k, y - 4 * k]], 1.4, 'rgba(31,36,64,.12)'); };
// Tsuru: corpo, pescoço, cauda e duas asas que abrem com a (−1 a 1)
export function tsuru(g: G, x: number, y: number, k: number, c: readonly [string, string], a: number, borda = 'rgba(31,36,64,.35)') {
  g.save(); g.translate(x, y); g.scale(k, k); g.lineJoin = 'round'; g.lineWidth = 1.6 / k; g.strokeStyle = borda; const z = -34 * a, f = (cor: string, ...p: number[]) => { g.fillStyle = cor; g.beginPath(); for (let i = 0; i < p.length; i += 2) g[i ? 'lineTo' : 'moveTo'](p[i], p[i + 1]); g.closePath(); g.fill(); g.stroke(); };
  f(c[1], -6, 0, 12, 2, -14, z * .9 - 4); f(c[1], -10, 4, -44, -16, -2, 10); f(c[0], 6, 4, 30, -20, 26, -4, 12, 10); f(c[1], 30, -20, 42, -15, 28, -12); f(c[0], -12, 2, 12, 0, 8, 15, -4, 15); f(c[0], -10, 2, 12, 1, 22, z - 2); g.restore();
}
// Tesoura aberta, de lado, vinda da esquerda
function tesoura(l: Lapis, x: number, y: number, k: number, cor: string) {
  const g = l.g; g.save(); g.translate(x, y); g.scale(k, k); g.strokeStyle = cor; g.fillStyle = l.fill; g.lineWidth = 4; g.lineJoin = 'round'; for (const s of [-1, 1]) { g.save(); g.rotate(s * .2); g.beginPath(); g.moveTo(0, -4 * s); g.lineTo(74, -2 * s); g.lineTo(80, 2 * s); g.lineTo(0, 6 * s); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(0, 0); g.lineTo(-22, 4 * s); g.stroke(); g.beginPath(); g.ellipse(-40, 7 * s, 20, 12, s * .2, 0, TAU); g.stroke(); g.restore(); } g.beginPath(); g.arc(3, 0, 3.4, 0, TAU); g.fillStyle = cor; g.fill(); g.restore();
}
// Árvore recortada: triângulos encaixados num palito
function arvore(l: Lapis, x: number, base: number, h: number, c: readonly [string, string]) { l.ret(x - 3, base - h * .3, 6, h * .3, c[1], 0); for (let i = 0; i < 3; i++) { const y = base - h * (.18 + i * .24), w = h * (.34 - i * .07); forma(l.g, [[x - w, y], [x, y - h * .36], [x + w, y]], SOMBRA, 5, 5); forma(l.g, [[x - w, y], [x, y - h * .36], [x, y]], c[0]); forma(l.g, [[x, y], [x, y - h * .36], [x + w, y]], c[1]); } }
// Casa dobrada numa folha só
function casa(l: Lapis, x: number, base: number, w: number, h: number, c: readonly [string, string], t: string) { const y = base - h; cola(l, [[x, base], [x, y], [x + w * .5, y - h * .42], [x + w, y], [x + w, base]], c[0], false); forma(l.g, [[x + w * .5, base], [x + w * .5, y - h * .42], [x + w, y], [x + w, base]], c[1]); forma(l.g, [[x - 8, y + 5], [x + w * .5, y - h * .5], [x + w + 8, y + 5], [x + w * .5, y - h * .28]], t); l.ret(x + w * .16, y + h * .3, w * .2, h * .28, BRANCO, 0); l.ret(x + w * .64, y + h * .3, w * .2, h * .28, BRANCO, 0); }
const pontilha = (l: Lapis, p: P[], cor: string, larg = 2.6) => l.curva(p, larg, cor, [12, 9]);

const camadas = (c: Paleta): Camada[] => [
  { w: 1500, h: 560, q: 1.15, f: .1, v: .05, cor: c.linha, fill: BRANCO, larg: 2, pinta(l) {
    const g = l.g; for (let i = 0; i < 14; i++) { const a = Math.PI + i * Math.PI / 14, b = a + Math.PI / 14; forma(g, [[430, 330], [430 + Math.cos(a) * 520, 330 + Math.sin(a) * 420], [430 + Math.cos(b) * 520, 330 + Math.sin(b) * 420]], i & 1 ? c.raio : 'rgba(255,253,246,.0)'); } // leque dobrado atrás do sol
    const sol: P[] = Array.from({ length: 10 }, (_, i) => { const a = i * TAU / 10; return [430 + Math.cos(a) * 74, 250 + Math.sin(a) * 74]; }); cola(l, sol, c.sol); for (let i = 0; i < 10; i += 2) forma(g, [[430, 250], sol[i], sol[(i + 1) % 10]], 'rgba(255,255,255,.35)');
    for (let i = 0; i < 7; i++) monte(l, i * 214 - 70 + 30 * hash(i), 600, 380 + 60 * hash(i * 3), 280 + 90 * hash(i * 5 + 1), [c.longe[0], c.longe[1]], i); nuvem(l, 700, 150, 1.1, c.nuvem); nuvem(l, 1120, 210, .8, c.nuvem); nuvem(l, 90, 170, .7, c.nuvem);
  } },
  { w: 1740, h: 560, q: 1.5, f: .27, v: .11, cor: c.linha, fill: BRANCO, larg: 2, pinta(l) {
    const M = c.monte; monte(l, -60, 600, 470, 320, M[0], 2); monte(l, 640, 600, 520, 360, M[3], 5); monte(l, 300, 600, 440, 250, M[1], 7); monte(l, 1230, 600, 510, 310, M[2], 9); monte(l, 1010, 600, 390, 230, M[0], 4);
    const colina: P[] = [[-20, 620]]; for (let i = 0; i <= 24; i++) colina.push([-20 + i * 74, 474 - 16 * Math.sin(i * TAU / 24 * 3) - (i & 1 ? 9 : 0)]); colina.push([1760, 620]); cola(l, colina, c.longe[1]); // a barra de papel onde casas e árvores estão coladas
    casa(l, 452, 476, 78, 74, M[2], M[3][1]); casa(l, 548, 478, 62, 104, M[3], M[1][1]); arvore(l, 214, 480, 150, M[3]); arvore(l, 268, 480, 108, M[3]); arvore(l, 958, 480, 132, M[1]); arvore(l, 1190, 480, 160, M[3]); arvore(l, 1650, 480, 120, M[0]);
    pontilha(l, [[360, 300], [520, 236], [700, 280], [820, 214]], c.corte); tesoura(l, 340, 306, .8, c.corte); nuvem(l, 930, 168, .9, c.nuvem); nuvem(l, 1430, 200, .75, c.nuvem);
  } },
  { w: 1900, h: 270, q: 1.5, f: .5, v: .2, cor: c.perto, fill: BRANCO, larg: 2.2, pinta(l) {
    pontilha(l, [[60, 150], [180, 96], [330, 128], [470, 84], [560, 112]], c.perto); tesoura(l, 44, 158, .9, c.perto); l.txt('recorte aqui', 236, 88, 22, c.perto, -.05, 'Patrick Hand');
    l.txt('dobra de montanha', 720, 78, 20, c.perto, 0, 'Patrick Hand'); l.linhas([[700, 96, 920, 90]], 2); pontilha(l, [[700, 122], [810, 118], [920, 116]], c.perto, 2.2); l.txt('dobra de vale', 742, 146, 20, c.perto, 0, 'Patrick Hand'); l.curva([[936, 146], [972, 110], [940, 78]], 2.4); l.linhas([[940, 78, 954, 82], [940, 78, 942, 93]], 2.4);
    for (const [x, y, h] of [[1130, 0, 118], [1230, 0, 78], [1310, 0, 146]] as const) { l.linhas([[x, y, x + 3, y + h - 26]], 1.4); tsuru(l.g, x + 4, y + h, .82, c.aves[Math.floor(hash(x) * 3)], .7, c.perto); } // móbile
    l.txt('1', 1500, 122, 40, c.perto, 0, 'Caveat Brush'); l.poli([[1530, 74], [1590, 74], [1590, 134], [1530, 134]], BRANCO, 2); l.linhas([[1530, 74, 1590, 134]], 1.6); l.txt('2', 1620, 122, 40, c.perto, 0, 'Caveat Brush'); l.poli([[1650, 134], [1710, 134], [1710, 74]], BRANCO, 2); l.txt('3', 1734, 122, 40, c.perto, 0, 'Caveat Brush'); l.poli([[1764, 104], [1846, 74], [1800, 134], [1796, 112]], BRANCO, 2); l.linhas([[1846, 74, 1796, 112]], 1.6);
  } },
];
// Pássaros de origami cruzando a página. W em unidades da faixa; x acompanha a câmera
const viva = (c: Paleta) => (g: G, vw: number, x: number, tempo: number) => { for (let n = 0; n < 3; n++) { const V = vw + 340, u = (tempo * (30 + n * 13) - x * (.3 + n * .09) + n * 430) % V, X = (u + V) % V - 120, Y = 78 + n * 50 + Math.sin(tempo * .9 + n * 2.2) * 14; tsuru(g, X, Y, .78 + n * .16, c.aves[n], Math.sin(tempo * (4.2 + n) + n * 2)); } };

// Aviãozinho grande, de perfil, com o bico para a direita e a origem no assento
export function aviaozinho(g: G, x: number, y: number, k: number, r: number, borda = TINTA) {
  g.save(); g.translate(x, y); g.rotate(r); g.scale(k, k); g.lineJoin = 'round'; g.lineWidth = 3.4 / k; g.strokeStyle = borda; const f = (cor: string, ...p: number[]) => { g.fillStyle = cor; g.beginPath(); for (let i = 0; i < p.length; i += 2) g[i ? 'lineTo' : 'moveTo'](p[i], p[i + 1]); g.closePath(); g.fill(); g.stroke(); };
  f('#cfdde0', -92, -16, 118, 4, -58, 2); f('#fffdf6', -112, 0, 118, 4, -70, 26); f('#e4ecec', -84, 12, 118, 4, -44, 44); g.lineWidth = 1.6 / k; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(-66, 9); g.lineTo(84, 5); g.stroke(); g.setLineDash([]); g.restore();
}
const estilo: Estilo = {
  farelo: ['#f0967b', '#8cc7c0', '#f0c868'], residuo: '#e08a73',
  // a página dobra: a aba vira para a frente, com a sombra dela, e some antes do chão
  virada(g, x, top, vh) {
    const h = vh * .6, y = top - 6, S = g.createLinearGradient(x - 60, 0, x + 6, 0); S.addColorStop(0, 'rgba(31,36,64,0)'); S.addColorStop(1, 'rgba(31,36,64,.22)'); g.save(); const M = g.createLinearGradient(0, top, 0, top + h); M.addColorStop(0, '#fffdf6'); M.addColorStop(.6, 'rgba(255,253,246,.8)'); M.addColorStop(1, 'rgba(255,253,246,0)');
    g.fillStyle = S; g.beginPath(); g.moveTo(x - 60, y); g.lineTo(x + 6, y); g.lineTo(x, y + h * .8); g.fill(); g.fillStyle = M; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 74, y); g.lineTo(x, y + h); g.fill(); g.strokeStyle = 'rgba(31,36,64,.4)'; g.lineWidth = 2.4; g.setLineDash([11, 9]); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + h * .9); g.stroke(); g.setLineDash([]); g.strokeStyle = 'rgba(31,36,64,.3)'; g.beginPath(); g.moveTo(x + 74, y); g.lineTo(x + 20, y + h * .73); g.stroke(); g.restore();
  },
  // a chegada é um cata-vento espetado num canudo de papel
  chegada(g, x, y, q) { q('#f0967b', -5, 6, 5, 6, 5, -192, -5, -192); g.save(); g.translate(x, y - 196); for (let i = 0; i < 4; i++) { g.rotate(TAU / 4); g.fillStyle = ['#8cc7c0', '#f3cf7a', '#c3a7dc', '#fffdf6'][i]; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -40); g.lineTo(30, -28); g.closePath(); g.fill(); g.stroke(); } g.fillStyle = TINTA; g.beginPath(); g.arc(0, 0, 5, 0, TAU); g.fill(); g.restore(); },
  // além da margem picotada: a base de corte, com a régua e a tesoura de quem recortou tudo isto. O avião espera na beira
  alem(g, b, top, bot, y, c) {
    g.fillStyle = '#2c6a60'; g.fillRect(b, top - 10, 1900, bot - top + 40); g.strokeStyle = 'rgba(214,240,230,.28)'; g.lineWidth = 1.4; g.beginPath(); for (let i = 0; i < 48; i++) { g.moveTo(b + i * 40, top - 10); g.lineTo(b + i * 40, bot + 30); } for (let Y = Math.ceil(top / 40) * 40; Y < bot + 30; Y += 40) { g.moveTo(b, Y); g.lineTo(b + 1900, Y); } g.stroke(); g.lineWidth = 2.6; g.beginPath(); for (let i = 0; i < 10; i++) { g.moveTo(b + i * 200, top - 10); g.lineTo(b + i * 200, bot + 30); } g.stroke();
    g.fillStyle = 'rgba(12,30,28,.3)'; g.fillRect(b, top - 10, 16, bot - top + 40); g.fillStyle = 'rgba(214,240,230,.7)'; g.font = "20px 'Patrick Hand'"; g.textAlign = 'left'; for (let i = 1; i < 10; i++) g.fillText(String(i), b + i * 200 + 6, y - 8);
    g.fillStyle = '#fffdf6'; g.beginPath(); g.moveTo(b - 16, top - 10); for (let q = top - 10, i = 0; q < bot + 30; q += 16, i++) g.lineTo(b + (i & 1 ? 9 : 0), q); g.lineTo(b - 16, bot + 30); g.fill(); g.strokeStyle = TINTA; g.lineWidth = 2.6; g.setLineDash([12, 10]); g.beginPath(); g.moveTo(b - 24, top - 10); g.lineTo(b - 24, bot + 30); g.stroke(); g.setLineDash([]);
    g.save(); g.translate(b + 560, y - 230); g.rotate(.5); g.fillStyle = '#f0c868'; g.strokeStyle = TINTA; g.lineWidth = 3; g.fillRect(-20, -16, 420, 34); g.strokeRect(-20, -16, 420, 34); g.beginPath(); for (let i = 0; i < 27; i++) { g.moveTo(-8 + i * 15, -16); g.lineTo(-8 + i * 15, i % 5 ? -7 : 0); } g.stroke(); g.restore();
    const x0 = b - 292; // espera antes da margem; depois do salto, passa por baixo dele e os dois sobem
    if (!c || c.u < .12) aviaozinho(g, x0, y - 34, 1, -.1); else { const k = Math.min(1, (c.u - .12) / .3), e = k * k * (3 - 2 * k); aviaozinho(g, x0 + (c.x + 4 - x0) * e, (y - 34) + (c.y - 6 - (y - 34)) * e, 1, -.1 - .1 * e); g.strokeStyle = BRANCO; g.globalAlpha = .7 * e; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 5; i++) { const Y = c.y - 22 + i * 12; g.moveTo(c.x - 128 - i * 18, Y); g.lineTo(c.x - 210 - 60 * hash(i + Math.floor(c.u * 14)), Y + 5); } g.stroke(); g.globalAlpha = 1; }
  },
  // acerto: um papelzinho dobrado que abre em pontas, cada face de um tom
  impacto(g, u, z, forte, cor, t) {
    const e = 1 - (1 - Math.min(1, u * 5)) ** 3, r = z * .34 * e, n = forte ? 8 : 6; g.lineJoin = 'miter'; g.strokeStyle = t.ink; g.lineWidth = forte ? 2.8 : 2.2; for (let i = 0; i < n; i++) { const a = i * TAU / n, b = a + TAU / n / 2, c = b + TAU / n / 2, R = r * (forte && i % 2 ? 1.28 : 1); for (const [p, q, f] of [[a, b, i % 2 ? cor : '#fffdf6'], [b, c, i % 2 ? '#fffdf6' : t.accent]] as const) { g.fillStyle = f; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(p) * r * .55, Math.sin(p) * r * .55); g.lineTo(Math.cos(b) * R, Math.sin(b) * R); g.lineTo(Math.cos(q) * r * .55, Math.sin(q) * r * .55); g.closePath(); g.fill(); g.stroke(); } } g.lineJoin = 'round';
    if (forte) for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + .3, q = r * (1.4 + 1.1 * u), k = 7 * (1 - u); g.save(); g.translate(Math.cos(a) * q, Math.sin(a) * q); g.rotate(a + u * 5); g.fillStyle = estilo.farelo[i % 3]; g.fillRect(-k, -k * .5, k * 2, k); g.restore(); }
  },
  // aqui ela anda com tiras de papel coladas
  borracha(g) { const f = (cor: string, x: number, y: number, r: number, w: number) => { g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = cor; g.strokeStyle = '#17131c'; g.lineWidth = 2; g.beginPath(); g.moveTo(-w, -7); g.lineTo(w, -8); g.lineTo(w - 6, 0); g.lineTo(w, 7); g.lineTo(-w, 8); g.lineTo(-w + 6, 0); g.closePath(); g.fill(); g.stroke(); g.restore(); }; f('#8cc7c0', -18, 74, .3, 24); f('#f3cf7a', 26, 60, -.5, 18); f('#fffdf6', 34, 88, .2, 16); },
  rastro(g, d, tempo) { g.globalAlpha = .85 * d; for (let i = 0; i < 9; i++) { const u = (tempo * (.9 + .5 * hash(i)) + hash(i * 3)) % 1, x = -40 - 150 * u, y = -70 + 150 * hash(i * 7) - 40 * u, k = 5 + 5 * hash(i); g.save(); g.translate(x, y); g.rotate(tempo * 5 + i); g.fillStyle = estilo.farelo[i % 3]; g.fillRect(-k, -k * .5, k * 2, k); g.restore(); } g.globalAlpha = 1; },
};
export const CENA: Cena = { camadas: camadas(MANHA), estilo, viva: viva(MANHA) }, CENA_B: Cena = { camadas: camadas(TARDE), estilo, viva: viva(TARDE) };
