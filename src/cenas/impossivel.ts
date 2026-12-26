import type { Camada, Cena, Estilo, Lapis } from '../cenario';
// Mundo "Traços Impossíveis": papel isométrico, escadas que voltam ao começo, sólidos que só existem no desenho.
// Uma cena, duas paletas: tema 9 (papel claro) e tema 10 (papel escuro). Só baixa quando uma corrida usa um deles.
type P = [number, number]; type G = CanvasRenderingContext2D;
const hash = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); }, TAU = Math.PI * 2, CX = .866, CY = .5;
type Tons = readonly [topo: string, claro: string, escuro: string];
interface Paleta { longe: Tons; meio: Tons; vivo: Tons; linha: string; perto: string; luz: string }
const CLARA: Paleta = { longe: ['#e4def3', '#d9d1ee', '#cdc3e7'], meio: ['#ddd5f0', '#cabfe6', '#b5a7da'], vivo: ['#f8d3e2', '#efb3cb', '#dd90b1'], linha: '#a899cf', perto: '#a99bcc', luz: '#ef9dbd' };
const ESCURA: Paleta = { longe: ['#3b306d', '#342a62', '#2f2559'], meio: ['#4d418a', '#42367a', '#372c69'], vivo: ['#c99a43', '#a97a35', '#83592d'], linha: '#6457a3', perto: '#7467b4', luz: '#ffd46b' };
const forma = (g: G, p: readonly P[], cor: string, borda = '', w = 1.6) => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fillStyle = cor; g.fill(); if (borda) { g.strokeStyle = borda; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); } };
// Projeção isométrica: x para a direita, y para a esquerda, z para cima
const iso = (X: number, Y: number, u: number) => (x: number, y: number, z: number): P => [X + (x - y) * CX * u, Y + (x + y) * CY * u - z * u];
function bloco(g: G, X: number, Y: number, u: number, x: number, y: number, z: number, a: number, b: number, c: number, t: Tons, linha: string) {
  const q = iso(X, Y, u); forma(g, [q(x, y, z + c), q(x + a, y, z + c), q(x + a, y + b, z + c), q(x, y + b, z + c)], t[0], linha); forma(g, [q(x, y + b, z + c), q(x + a, y + b, z + c), q(x + a, y + b, z), q(x, y + b, z)], t[1], linha); forma(g, [q(x + a, y, z + c), q(x + a, y + b, z + c), q(x + a, y + b, z), q(x + a, y, z)], t[2], linha);
}
// Três peças iguais, giradas: cada uma é a face de fora de um lado e a de dentro do lado seguinte. Medido em faixas paralelas aos lados. e: quanto cada barra se afastou do centro
export function triangulo(g: G, X: number, Y: number, R: number, t: Tons, linha: string, w: number, e = 0, giro = 0) {
  const H = 9, k = 1.5 * R / H, n = (i: number): P => { const a = giro + Math.PI / 2 + i * TAU / 3; return [Math.cos(a), Math.sin(a)]; }, em = (a: number, da: number, b: number, db: number, d: P): P => { const A = R / 2 - da * k, B = R / 2 - db * k, p = (A + B / 2) / .75, q = (B + A / 2) / .75, u = n(a), v = n(b); return [X + u[0] * p + v[0] * q + d[0], Y + u[1] * p + v[1] * q + d[1]]; };
  for (let i = 0; i < 3; i++) { const a = i, b = i + 1, c = i + 2, m = n(i + .5), d: P = [m[0] * e, m[1] * e]; forma(g, [em(a, 0, c, 1, d), em(a, 0, b, 1, d), em(b, 1, c, 2, d), em(b, 2, c, 2, d), em(b, 2, a, 1, d), em(a, 1, c, 0, d)], t[i], linha, w); }
}
// Escada quadrada que sobe sempre e volta ao mesmo lugar: a altura do último degrau é escondida pelo desenho
function escada(g: G, X: number, Y: number, u: number, t: Tons, v: Tons, linha: string) {
  const N = 6, caminho: [number, number][] = []; for (let i = 0; i < N; i++) caminho.push([i, 0]); for (let i = 1; i < N; i++) caminho.push([N - 1, i]); for (let i = N - 2; i >= 0; i--) caminho.push([i, N - 1]); for (let i = N - 2; i > 0; i--) caminho.push([0, i]);
  bloco(g, X, Y, u, 0, 0, -5, N, N, 5, t, linha); const l = caminho.map(([x, y], i) => ({ x, y, z: .5 + .22 * (i < caminho.length / 2 ? i : caminho.length - i) })).sort((a, b) => a.x + a.y - b.x - b.y); for (const c of l) bloco(g, X, Y, u, c.x, c.y, 0, 1, 1, c.z, (c.x + c.y) % 5 === 0 ? v : t, linha);
}
function torre(g: G, X: number, Y: number, u: number, n: number, t: Tons, v: Tons, linha: string, s: number) {
  let z = 0, w = 3; for (let i = 0; i < n; i++) { const h = 2.4 + 2.4 * hash(i + s), d = (3 - w) / 2; bloco(g, X, Y, u, d, d, z, w, w, h, t, linha); const q = iso(X, Y, u); // porta e janela, uma em cada face
    if (hash(i * 3 + s) > .35) { const c = d + w * .5; forma(g, [q(c - .4, d + w, z), q(c - .4, d + w, z + 1.3), q(c, d + w, z + 1.7), q(c + .4, d + w, z + 1.3), q(c + .4, d + w, z)], t[2], linha, 1.2); } if (hash(i * 7 + s) > .4) { const c = d + w * .5, y = z + h * .5; forma(g, [q(d + w, c - .35, y), q(d + w, c - .35, y + .8), q(d + w, c + .35, y + .8), q(d + w, c + .35, y)], v[0], linha, 1.2); }
    z += h; bloco(g, X, Y, u, d - .25, d - .25, z, w + .5, w + .5, .3, i % 2 ? v : t, linha); z += .3; w = Math.max(1.2, w - .5); }
}
// Degraus presos na parede de cabeça para baixo e de pé, no mesmo bloco
function degraus(g: G, X: number, Y: number, u: number, n: number, t: Tons, linha: string, inverso = false) { for (let i = 0; i < n; i++) { const k = inverso ? n - 1 - i : i; bloco(g, X, Y, u, k, 0, inverso ? -k - 1 : 0, 1, 2.2, inverso ? k + 1 : n - k, t, linha); } }
const camadas = (c: Paleta): Camada[] => [
  { w: 1520, h: 560, q: 1.15, f: .1, v: .05, cor: c.linha, fill: c.meio[0], larg: 1.8, pinta(l) {
    const g = l.g; triangulo(g, 330, 210, 150, c.longe, c.linha, 1.6); triangulo(g, 1130, 180, 104, c.longe, c.linha, 1.4, 0, Math.PI); for (const [x, y, u, n, s] of [[640, 470, 22, 5, 1], [850, 500, 17, 4, 5], [60, 520, 18, 4, 9], [1390, 500, 21, 5, 13]]) torre(g, x, y, u, n, c.longe, c.longe, c.linha, s);
    for (let i = 0; i < 9; i++) bloco(g, 90 + 170 * i, 60 + 60 * hash(i), 7 + 5 * hash(i * 3), 0, 0, 0, 2, 2, 2, c.longe, c.linha);
  } },
  { w: 1780, h: 560, q: 1.5, f: .27, v: .11, cor: c.linha, fill: c.meio[0], larg: 2, pinta(l) {
    const g = l.g; escada(g, 300, 250, 22, c.meio, c.vivo, c.linha); torre(g, 640, 500, 26, 4, c.meio, c.vivo, c.linha, 3); degraus(g, 850, 330, 22, 6, c.meio, c.linha); degraus(g, 1000, 300, 18, 5, c.vivo, c.linha, true); escada(g, 1330, 300, 18, c.meio, c.vivo, c.linha); torre(g, 1600, 490, 22, 5, c.meio, c.vivo, c.linha, 8); torre(g, 60, 500, 20, 4, c.meio, c.vivo, c.linha, 21);
    for (const [x, y, u] of [[560, 120, 13], [1160, 90, 16], [1500, 130, 11]]) { bloco(g, x, y, u, 0, 0, 0, 2, 2, 2, c.vivo, c.linha); l.linhas([[x, y + u * 2, x, y + u * 2 + 90]], 1.2, c.linha, .5); }
  } },
  { w: 1900, h: 270, q: 1.5, f: .5, v: .2, cor: c.perto, fill: c.meio[0], larg: 2.4, pinta(l) {
    const p = c.perto; l.txt('sobe  =  desce ?', 60, 104, 27, p, -.03, 'Caveat Brush'); l.linhas([[330, 60, 330, 136], [330, 136, 470, 136], [362, 60, 362, 112], [394, 60, 394, 112], [362, 112, 470, 112]], 2.4); for (const x of [330, 362, 394]) l.arco(x + 8, 60, 9, 0, TAU, null, 4, 2); // garfo de três pontas e duas hastes
    l.txt('por onde começa?', 540, 118, 23, p, .03, 'Patrick Hand'); l.arco(820, 104, 36, 0, TAU, null, 14); l.arco(820, 88, 36, .2, 2.9, null, 14); l.linhas([[784, 90, 784, 104], [856, 90, 856, 104]]); l.txt('não fecha', 890, 112, 25, p, -.05, 'Caveat Brush'); l.linhas([[890, 122, 984, 116]], 2.4, c.luz);
    l.linhas([[1080, 130, 1130, 60], [1130, 60, 1180, 130], [1180, 130, 1080, 130], [1096, 122, 1130, 76], [1130, 76, 1163, 122]], 2.2); l.txt('60°', 1190, 126, 19); l.txt('60°', 1066, 74, 19); l.txt('90° ???', 1210, 80, 24, c.luz, .05, 'Caveat Brush'); l.txt('desenhei de olhos abertos', 1390, 104, 24, p, -.03, 'Caveat Brush'); l.linhas(Array.from({ length: 7 }, (_, i) => [1740 + i * 15, 132 - i * 10, 1755 + i * 15, 132 - i * 10]).concat(Array.from({ length: 6 }, (_, i) => [1755 + i * 15, 132 - i * 10, 1755 + i * 15, 122 - i * 10])), 2.4);
  } },
];
// Cubos que flutuam, e um ponto de luz que sobe uma escada sem nunca chegar
const viva = (c: Paleta) => (g: G, vw: number, x: number, tempo: number) => { for (let n = 0; n < 6; n++) { const V = vw + 260, X = ((n * 241 - x * (.16 + .08 * (n % 3))) % V + V) % V - 120, Y = 70 + 150 * hash(n * 3) + 10 * Math.sin(tempo * .9 + n * 2), u = 6 + 5 * hash(n * 7); g.globalAlpha = .8; bloco(g, X, Y, u, -1, -1, -1, 2, 2, 2, n % 3 ? c.meio : c.vivo, c.linha); const k = (tempo * .55 + n * .37) % 1, i = Math.floor((tempo * .55 + n * .37) % 4), q = iso(X, Y, u * 1.9), v = [[1, -1], [1, 1], [-1, 1], [-1, -1]] as const, a = v[i], b = v[(i + 1) % 4], z = -.2 + .3 * Math.sin(k * Math.PI), p = q(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, z); g.fillStyle = c.luz; g.beginPath(); g.arc(p[0], p[1], 2.6, 0, TAU); g.fill(); } g.globalAlpha = 1; };
const FUNDO = ['#1b1440', '#120c2c'] as const, NOITE: Tons = ['#8b7fd0', '#6a5db4', '#4a3e90'], OURO: Tons = ['#ffe09a', '#f0b445', '#b97a2c'];
const estilo: Estilo = {
  farelo: ['#b9a8ff', '#ff7fb0'], residuo: '#b98fd6',
  // a página vira por dentro de uma coluna de blocos: a face da esquerda é de um papel, a da direita é do outro
  virada(g, x, top, vh) { const u = 17, n = Math.ceil(vh * .66 / (u * 2)); for (let i = n; i >= 0; i--) { const k = i % 3 === 1 ? OURO : NOITE; bloco(g, x, top + 6 + i * u * 2, u, 0, 0, 0, 1.5, 1.5, 2, k, '#1d1740'); } },
  // chegada: o mastro é uma pilha de blocos torcida
  chegada(g, x, y) { for (let i = 0; i < 6; i++) bloco(g, x + (i % 2 ? 2 : -2), y - 10 - i * 30, 9, -.7, -.7, 0, 1.4, 1.4, 3.3, i % 2 ? OURO : NOITE, '#1d1740'); },
  // além da folha não há chão nem céu: só a malha, e no meio dela a figura que não fecha. Depois do salto as três barras se abrem, e pelo erro do desenho entra luz
  alem(g, b, top, bot, y, c) {
    const W = 2320, u = c ? Math.max(0, c.u) : 0, ab = Math.min(1, Math.max(0, (u - .35) / 1.1)), e = ab * ab * (3 - 2 * ab), X = b + 470, Y = y - 330; g.save(); g.beginPath(); g.rect(b, top - 10, W, bot - top + 40); g.clip(); const f = g.createLinearGradient(0, top, 0, bot); f.addColorStop(0, FUNDO[0]); f.addColorStop(1, FUNDO[1]); g.fillStyle = f; g.fillRect(b, top - 10, W, bot - top + 40);
    g.strokeStyle = 'rgba(160,145,230,.2)'; g.lineWidth = 1.6; g.beginPath(); for (let i = -30; i < 60; i++) { g.moveTo(b, top + i * 60); g.lineTo(b + W, top + i * 60 + W * .577); g.moveTo(b, top + i * 60); g.lineTo(b + W, top + i * 60 - W * .577); } g.stroke();
    for (let i = 0; i < 14; i++) { const px = b + 90 + 150 * i + 60 * hash(i), py = top + 60 + (bot - top) * hash(i * 3) + 9 * Math.sin(u * 2 + i); bloco(g, px, py, 7 + 9 * hash(i * 5), -1, -1, -1, 2, 2, 2, i % 4 ? NOITE : OURO, '#120c2c'); }
    if (e > 0) { const r = 40 + 900 * e * e, l = g.createRadialGradient(X, Y, 0, X, Y, r); l.addColorStop(0, `rgba(255,250,235,${(.95 * e).toFixed(3)})`); l.addColorStop(.45, `rgba(255,236,190,${(.5 * e).toFixed(3)})`); l.addColorStop(1, 'rgba(255,236,190,0)'); g.fillStyle = l; g.fillRect(X - r, Y - r, r * 2, r * 2); }
    triangulo(g, X, Y, 190, [OURO[0], OURO[1], OURO[2]], '#1d1740', 4, 150 * e, .5 * e); g.restore();
    g.strokeStyle = '#1d1740'; g.lineWidth = 5; g.beginPath(); g.moveTo(b, top - 10); g.lineTo(b, bot + 30); g.stroke();
  },
  // acerto: triângulos um dentro do outro, cada um virado para um lado
  impacto(g, u, z, forte, cor, t) { const e = 1 - (1 - Math.min(1, u * 5)) ** 3, r = z * .36 * e; g.lineJoin = 'round'; const tri = (k: number, a: number, f: string, w: number) => { g.beginPath(); for (let i = 0; i < 3; i++) { const q = a + i * TAU / 3; g[i ? 'lineTo' : 'moveTo'](Math.cos(q) * r * k, Math.sin(q) * r * k); } g.closePath(); if (f) { g.fillStyle = f; g.fill(); } g.lineWidth = w; g.strokeStyle = t.ink; g.stroke(); }; if (forte) tri(1.42, -Math.PI / 2 + u * .7, cor, 2.6); tri(1.05, Math.PI / 2 - u * .9, '#fdfbff', 2.6); tri(.56, -Math.PI / 2 + u * 1.4, t.accent, 2.4); g.strokeStyle = t.accent; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < (forte ? 6 : 3); i++) { const a = -Math.PI / 2 + i * TAU / (forte ? 6 : 3), q = r * (1.6 + u), k = r * .45 * (1 - u); g.moveTo(Math.cos(a) * q, Math.sin(a) * q); g.lineTo(Math.cos(a) * (q + k), Math.sin(a) * (q + k)); } g.stroke(); },
  // riscada pela malha: três direções de lápis no corpo dela
  borracha(g) { g.strokeStyle = '#3a2f6b'; g.lineWidth = 2; g.globalAlpha = .4; g.beginPath(); for (let i = 0; i < 7; i++) { g.moveTo(-48, 34 + i * 12); g.lineTo(46, 34 + i * 12 - 54); g.moveTo(-48, -8 + i * 13); g.lineTo(46, -8 + i * 13 + 54); } g.stroke(); g.globalAlpha = 1; },
  rastro(g, d, tempo) { g.strokeStyle = '#c9b6ff'; g.lineWidth = 3.2; g.lineJoin = 'round'; for (let i = 0; i < 4; i++) { const a = -.9 + i * .6, q = 104 + 12 * Math.sin(tempo * 12 + i * 2), x = Math.cos(a) * q, y = Math.sin(a) * q, k = 11 + 7 * hash(i + Math.floor(tempo * 8)); g.globalAlpha = .75 * d; g.beginPath(); for (let j = 0; j < 3; j++) { const b = tempo * 5 + i + j * TAU / 3; g[j ? 'lineTo' : 'moveTo'](x + Math.cos(b) * k, y + Math.sin(b) * k); } g.closePath(); g.stroke(); } g.globalAlpha = 1; },
};
export const CENA: Cena = { camadas: camadas(CLARA), estilo, viva: viva(CLARA) }, CENA_B: Cena = { camadas: camadas(ESCURA), estilo, viva: viva(ESCURA) };
