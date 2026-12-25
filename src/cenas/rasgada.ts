import type { Camada, Cena, Estilo, Lapis } from '../cenario';
// Mundo "Página Rasgada": o caderno mais velho da mesa. Papel amassado, rasgos, fita adesiva, manchas e grafite esfregado.
// Uma cena, duas paletas: tema 7 (folha escura, avermelhada) e tema 8 (folha parda). Só baixa quando uma corrida usa um deles.
type P = [number, number];
type G = CanvasRenderingContext2D;
const hash = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const TAU = Math.PI * 2;
interface Paleta { longe: readonly [string, string]; meio: readonly [string, string, string]; fibra: string; linha: string; mancha: string; folha: string; pauta: string; fita: string; perto: string; esfrega: string }
const ESCURA: Paleta = { longe: ['#4b2a26', '#57322c'], meio: ['#63392f', '#704336', '#7d4e3e'], fibra: '#94634f', linha: '#8a5a49', mancha: '#2f1716', folha: '#8d6a53', pauta: '#a27f66', fita: 'rgba(222,190,130,.34)', perto: '#a17360', esfrega: 'rgba(236,206,170,.07)' };
const PARDA: Paleta = { longe: ['#c4ab82', '#b99e73'], meio: ['#b0936a', '#a5875f', '#997a54'], fibra: '#e0cda9', linha: '#97795a', mancha: '#8d5a44', folha: '#dfcda8', pauta: '#bda37c', fita: 'rgba(248,232,176,.62)', perto: '#8f6f50', esfrega: 'rgba(60,52,48,.10)' };
const forma = (g: G, p: readonly P[], cor: string) => { g.fillStyle = cor; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.fill(); };
// Tira de papel rasgada: a borda de cima é irregular e mostra a fibra clara por baixo
function rasgo(l: Lapis, x0: number, x1: number, y: number, amp: number, cor: string, fibra: string, s: number) {
  const p: P[] = []; for (let x = x0; x <= x1; x += 17) p.push([x, y - amp * (.5 + .5 * Math.sin(x * .011 + s)) - 26 * hash(x * .7 + s) + 9 * Math.sin(x * .05 + s * 3)]); forma(l.g, [[x0, 600], ...p.map(q => [q[0], q[1] - 7 - 5 * hash(q[0])] as P), [x1, 600]], fibra); forma(l.g, [[x0, 600], ...p, [x1, 600]], cor);
}
// Página que está se soltando: folha pautada, canto amassado, presa por fita
function folha(l: Lapis, x: number, y: number, w: number, h: number, r: number, c: Paleta, s: number) {
  const g = l.g; g.save(); g.translate(x, y); g.rotate(r); forma(g, [[6, 9], [w + 8, 6], [w + 4, h + 10], [10, h + 14]], 'rgba(20,8,8,.18)'); const b: P[] = [[0, 0], [w, 0], [w, h * .7]]; for (let i = 0; i <= 9; i++) b.push([w - w * i / 9, h * (.86 + .16 * hash(i * 3 + s)) - (i === 0 ? h * .1 : 0)]); forma(g, b, c.folha); g.save(); g.beginPath(); b.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.clip(); g.strokeStyle = c.pauta; g.lineWidth = 1.5; g.beginPath(); for (let i = 1; i < 14; i++) { g.moveTo(0, i * 15); g.lineTo(w, i * 15); } g.stroke(); g.fillStyle = c.esfrega; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(w * hash(s + i), h * hash(s * 3 + i), 38, 17, -.5, 0, TAU); g.fill(); } g.strokeStyle = c.linha; g.lineWidth = 1.7; g.beginPath(); g.moveTo(w * .7, 0); g.lineTo(w * .48, h * .3); g.lineTo(w * .62, h * .62); g.lineTo(w * .4, h); g.stroke(); g.restore(); g.fillStyle = c.fita; g.save(); g.translate(w * .5, -2); g.rotate(-.12); g.fillRect(-26, -9, 52, 18); g.restore(); g.restore();
}
const mancha = (g: G, x: number, y: number, r: number, cor: string, s: number) => { g.fillStyle = cor; g.beginPath(); for (let i = 0; i <= 26; i++) { const a = i * TAU / 26, k = r * (.78 + .34 * hash(i % 26 + s)); g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * k, y + Math.sin(a) * k * .8); } g.fill(); g.beginPath(); for (let i = 0; i < 9; i++) { const a = TAU * hash(i * 3 + s), d = r * (1.15 + .7 * hash(i + s)), q = 2 + 6 * hash(i * 7 + s); g.moveTo(x + Math.cos(a) * d + q, y + Math.sin(a) * d * .8); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * .8, q, 0, TAU); } g.fill(); };
// Lápis quebrado, fincado como um tronco
function toco(l: Lapis, x: number, base: number, h: number, c: Paleta, r: number) { const g = l.g; g.save(); g.translate(x, base); g.rotate(r); forma(g, [[-15, 0], [-15, -h], [-9, -h - 16], [-3, -h + 4], [4, -h - 22], [9, -h - 2], [15, -h - 12], [15, 0]], c.meio[2]); forma(g, [[4, 0], [4, -h - 22], [9, -h - 2], [15, -h - 12], [15, 0]], c.meio[1]); g.strokeStyle = c.linha; g.lineWidth = 1.8; g.beginPath(); g.moveTo(-5, 0); g.lineTo(-5, -h); g.moveTo(5, 0); g.lineTo(5, -h); g.stroke(); g.restore(); }
const rabisca = (l: Lapis, x: number, y: number, w: number, h: number, n: number, cor: string) => { const p: P[] = []; for (let i = 0; i <= n; i++) p.push([x + w * (i / n) + 6 * hash(i), y + (i & 1 ? h : 0) + 9 * hash(i * 3)]); l.curva(p, 3, cor); };
const camadas = (c: Paleta): Camada[] => [
  { w: 1500, h: 560, q: 1.15, f: .1, v: .05, cor: c.linha, fill: c.folha, larg: 2, pinta(l) {
    const g = l.g; for (let i = 0; i < 30; i++) { const x = 60 * i + 80 * hash(i), y = 40 + 380 * hash(i * 3), w = 90 + 130 * hash(i * 5), h = 60 + 120 * hash(i * 7); forma(g, [[x, y], [x + w, y + h * .3], [x + w * .4, y + h]], hash(i * 11) > .5 ? c.longe[0] : c.esfrega); } // facetas do papel amassado
    mancha(g, 1060, 190, 92, c.mancha, 3); g.strokeStyle = c.longe[1]; g.lineWidth = 11; g.globalAlpha = .8; g.beginPath(); g.ellipse(380, 210, 118, 112, 0, .3, 5.9); g.stroke(); g.lineWidth = 3; g.beginPath(); g.ellipse(386, 214, 100, 95, 0, .8, 5); g.stroke(); g.globalAlpha = 1; // marca de copo
    rasgo(l, -20, 1540, 400, 60, c.longe[1], c.meio[0], 1);
  } },
  { w: 1740, h: 560, q: 1.5, f: .27, v: .11, cor: c.linha, fill: c.folha, larg: 2, pinta(l) {
    folha(l, 120, 92, 168, 210, -.09, c, 1); folha(l, 640, 70, 140, 180, .13, c, 5); folha(l, 1150, 104, 190, 200, -.05, c, 9); folha(l, 1490, 66, 132, 176, .18, c, 13); rasgo(l, -20, 1780, 440, 74, c.meio[0], c.fibra, 2); toco(l, 420, 470, 168, c, -.1); toco(l, 474, 480, 96, c, .22); toco(l, 940, 470, 220, c, .07); toco(l, 1420, 480, 130, c, -.18);
    rasgo(l, -20, 1780, 520, 58, c.meio[1], c.fibra, 5); l.g.fillStyle = c.fita; for (const [x, y, r] of [[560, 420, .5], [1060, 440, -.4], [240, 452, -.3]]) { l.g.save(); l.g.translate(x, y); l.g.rotate(r); l.g.fillRect(-60, -13, 120, 26); l.g.restore(); }
  } },
  { w: 1900, h: 270, q: 1.5, f: .5, v: .2, cor: c.perto, fill: c.folha, larg: 2.4, pinta(l) {
    rabisca(l, 70, 82, 190, 34, 17, c.perto); l.txt('ele não devia ter chegado aqui', 330, 96, 26, c.perto, -.03, 'Caveat Brush'); rabisca(l, 420, 80, 96, 15, 11, c.perto); mancha(l.g, 760, 110, 26, c.mancha, 7); l.txt('última folha', 850, 112, 22, c.perto, .04, 'Patrick Hand');
    for (let i = 0; i < 6; i++) l.linhas([[1040 + i * 15, 76 + 4 * hash(i), 1036 + i * 15, 128]], 3); l.linhas([[1026, 118, 1136, 84]], 3); // contagem de quem ficou preso nesta página
    l.txt('quantas vezes?', 1160, 116, 23, c.perto, -.05, 'Caveat Brush'); l.g.fillStyle = c.esfrega; for (let i = 0; i < 16; i++) { l.g.beginPath(); l.g.ellipse(1420 + 20 * i, 110 + 28 * Math.sin(i), 46, 13, -.6, 0, TAU); l.g.fill(); } l.txt('não olhe para baixo', 1500, 100, 25, c.perto, .03, 'Caveat Brush'); rabisca(l, 1770, 86, 90, 30, 9, c.perto);
  } },
];
// Fragmentos caindo devagar, sempre atrás do jogo
const viva = (c: Paleta) => (g: G, vw: number, x: number, tempo: number) => { g.fillStyle = c.folha; g.strokeStyle = c.linha; g.lineWidth = 1.4; for (let n = 0; n < 9; n++) { const V = vw + 200, v = 34 + 26 * hash(n * 3), Y = (tempo * v + 420 * hash(n)) % 420 - 30, X = ((n * 173 + Math.sin(tempo * .8 + n) * 34 - x * (.2 + .2 * hash(n))) % V + V) % V - 90, k = 8 + 13 * hash(n * 7); g.save(); g.translate(X, Y); g.rotate(tempo * (.5 + hash(n)) + n); g.globalAlpha = .75 * Math.min(1, (400 - Y) / 120); g.beginPath(); g.moveTo(-k, -k * .5); g.lineTo(k * .8, -k * .7); g.lineTo(k, k * .4); g.lineTo(k * .1, k * .3); g.lineTo(-k * .7, k * .8); g.closePath(); g.fill(); g.stroke(); g.restore(); } g.globalAlpha = 1; };

const serra = (g: G, x: number, y0: number, y1: number, s: number, amp = 26, volta = false) => { const n = Math.ceil((y1 - y0) / 24); for (let i = 0; i <= n; i++) { const k = volta ? n - i : i; g.lineTo(x + amp * (hash(k * 1.7 + s) - .5) * 2 + 10 * Math.sin(k * .7 + s), y0 + k * 24); } };
// Um caderno aberto visto de longe, lá embaixo: cada um com a própria luz
function outro(g: G, x: number, y: number, k: number, r: number, capa: string, papel: string, desenho: number, brilho: number) {
  g.save(); g.translate(x, y); g.rotate(r); g.scale(k, k); g.globalAlpha = .16 + .1 * brilho; g.fillStyle = papel; g.beginPath(); g.ellipse(0, 0, 150, 92, 0, 0, TAU); g.fill(); g.globalAlpha = 1; g.fillStyle = capa; g.fillRect(-84, -46, 168, 96); g.fillStyle = papel; g.fillRect(-78, -44, 76, 86); g.fillRect(2, -44, 76, 86); g.strokeStyle = 'rgba(20,12,20,.6)'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath();
  if (desenho === 0) { g.moveTo(-62, 20); g.lineTo(-44, -20); g.lineTo(-30, 8); g.lineTo(-18, -8); g.lineTo(-8, 20); g.moveTo(16, 10); g.quadraticCurveTo(38, -28, 64, 10); } else if (desenho === 1) { g.arc(-40, -4, 20, 0, TAU); g.moveTo(-62, 6); g.quadraticCurveTo(-40, 16, -14, -12); g.moveTo(20, -22); g.lineTo(60, 22); g.moveTo(60, -22); g.lineTo(20, 22); } else if (desenho === 2) { for (let i = 0; i < 4; i++) { g.moveTo(-64, -24 + i * 14); g.quadraticCurveTo(-52, -32 + i * 14, -38, -24 + i * 14); g.quadraticCurveTo(-24, -16 + i * 14, -12, -24 + i * 14); } g.moveTo(24, 24); g.lineTo(24, -20); g.lineTo(56, -6); g.lineTo(24, 4); } else { g.moveTo(-56, 22); g.lineTo(-56, -20); g.lineTo(-22, -20); g.lineTo(-22, 22); g.moveTo(40, -24); g.lineTo(40, 16); g.moveTo(24, -6); g.lineTo(40, -24); g.lineTo(58, -6); } g.stroke(); g.restore();
}
export const VAZIO = ['#1a1020', '#0d0810'] as const;
// O fundo da mesa, com os outros cadernos. Também é o cenário da cena final
export function mesa(g: G, x0: number, y0: number, w: number, h: number, tempo: number) {
  const f = g.createLinearGradient(0, y0, 0, y0 + h); f.addColorStop(0, VAZIO[0]); f.addColorStop(1, VAZIO[1]); g.fillStyle = f; g.fillRect(x0, y0, w, h); const b = (n: number) => .5 + .5 * Math.sin(tempo * 1.6 + n * 1.9);
  for (const [i, [u, v, k, r, capa, papel, d]] of ([[.1, .74, .8, -.2, '#2f6b8a', '#cfe8f2', 0], [.24, .9, .62, .14, '#3f7a4e', '#dcefcf', 1], [.4, .7, .9, .1, '#7a4a9a', '#e8d8f4', 2], [.56, .86, .72, -.12, '#b0672e', '#fbe3c0', 3], [.72, .72, .66, .2, '#a83a4e', '#f8d6dc', 1], [.88, .84, .84, -.08, '#2f7a78', '#d2f0ea', 0]] as const).entries()) outro(g, x0 + w * u, y0 + h * v, k, r, capa, papel, d, b(i));
}
const estilo: Estilo = {
  farelo: ['#e8c9a4', '#a8433a', '#6b4a3c'], residuo: '#c98d74',
  // rasgo de cima a baixo: duas bordas de fibra e, no meio, o escuro que há debaixo da folha
  virada(g, x, top, vh) {
    const h = vh * .62, y = top - 8, faixa = (d: number, cor: string, s: number) => { g.fillStyle = cor; g.beginPath(); g.moveTo(x - d, y); for (let i = 0; i <= 14; i++) { const u = i / 14; g.lineTo(x - d * (1 - u) + 13 * (hash(i + s) - .5), y + h * u); } for (let i = 14; i >= 0; i--) { const u = i / 14; g.lineTo(x + d * (1 - u) + 13 * (hash(i * 3 + s) - .5), y + h * u); } g.fill(); };
    faixa(34, '#ecd9b6', 1); faixa(21, '#1a1020', 4); g.fillStyle = 'rgba(248,226,160,.6)'; for (const [dy, r] of [[.16, .2], [.42, -.16]]) { g.save(); g.translate(x, top + h * dy); g.rotate(r); g.fillRect(-58, -12, 116, 24); g.restore(); }
  },
  // a chegada é um toco de lápis remendado com fita
  chegada(g, x, y, q) { q('#8a3b2c', -9, 6, 9, 6, 9, -176, 4, -186, 0, -172, -5, -192, -9, -180); q('#f0dcae', -14, -84, 14, -90, 14, -68, -14, -62); q('#f0dcae', -13, -40, 13, -36, 13, -20, -13, -24); void x; void y; void g; },
  // além da última folha não há mesa: há um vão, e lá no fundo outros cadernos acesos. Depois do salto, a página inteira cede
  alem(g, b, top, bot, y, c) {
    const H = bot - top + 40, u = c ? Math.max(0, c.u - .1) : 0, avanca = 1150 * Math.min(1, u / 1.3) ** 1.6, X = b - avanca; g.save(); g.beginPath(); g.moveTo(b + 1900, top - 10); g.lineTo(X, top - 10); serra(g, X, top - 10, bot + 30, 2); g.lineTo(b + 1900, bot + 30); g.closePath(); g.save(); g.lineWidth = 15; g.strokeStyle = '#ecd9b6'; g.lineJoin = 'round'; g.stroke(); g.clip(); mesa(g, b - 420, top - 10, 2320, H, c ? c.u * 2 : 0); if (avanca > 1) { g.fillStyle = VAZIO[0]; g.fillRect(X - 60, top - 10, Math.max(0, b - 420 - X + 60), H); } g.restore();
    if (u > 0) for (let i = 0; i < 26; i++) { const t = u - .9 * hash(i * 3) * .9; if (t <= 0) continue; const x = b - 1050 * hash(i * 3) - 40 + 60 * hash(i), Y = y - 190 + 330 * hash(i * 5) + 620 * t * t - 60 * t, k = 24 + 46 * hash(i * 7); if (Y > bot + 80) continue; g.save(); g.translate(x + 50 * t * (hash(i) - .5), Y); g.rotate(t * 3 * (hash(i * 11) - .5) * 2 + i); g.fillStyle = i % 3 ? '#6e4034' : '#dcc297'; g.strokeStyle = '#ecd9b6'; g.lineWidth = 3; g.beginPath(); g.moveTo(-k, -k * .5); g.lineTo(k * .3, -k * .8); g.lineTo(k, -k * .1); g.lineTo(k * .5, k * .6); g.lineTo(-k * .5, k * .7); g.closePath(); g.fill(); g.stroke(); g.restore(); }
    g.restore();
  },
  // acerto: estilhaço de papel velho, com risco de grafite saindo
  impacto(g, u, z, forte, cor, t) {
    const e = 1 - (1 - Math.min(1, u * 5)) ** 3, r = z * .33 * e, n = forte ? 11 : 8, p = (k: number, s: number) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n + .2 * hash(i + s), q = (i & 1 ? .5 + .2 * hash(i * 3 + s) : .9 + .4 * hash(i * 5 + s)) * r * k; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); }; g.lineJoin = 'miter'; g.lineWidth = 2.4; g.strokeStyle = t.ink; if (forte) { p(1.25, 3); g.fillStyle = cor; g.fill(); g.stroke(); } p(.9, 7); g.fillStyle = '#ecd9b6'; g.fill(); g.stroke(); g.lineJoin = 'round';
    g.strokeStyle = t.accent; g.lineCap = 'round'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < (forte ? 11 : 6); i++) { const a = i * TAU / (forte ? 11 : 6) + .4, q = r * (1.3 + .8 * u), k = r * (.25 + .4 * hash(i)) * (1 - u); g.moveTo(Math.cos(a) * q, Math.sin(a) * q); g.lineTo(Math.cos(a + .1) * (q + k), Math.sin(a + .1) * (q + k)); } g.stroke();
  },
  // aqui ela está encardida: grafite nos cantos e um naco faltando
  borracha(g) { g.fillStyle = '#2a1a1a'; for (let i = 0; i < 22; i++) { g.globalAlpha = .1 + .12 * hash(i); g.beginPath(); g.ellipse(-50 + 105 * hash(i * 3), 40 + 66 * hash(i * 5), 12 + 16 * hash(i), 5 + 5 * hash(i * 7), -.6, 0, TAU); g.fill(); } g.globalAlpha = .8; g.strokeStyle = '#17131c'; g.lineWidth = 3; g.beginPath(); g.moveTo(20, 34); g.lineTo(34, 56); g.lineTo(24, 70); g.lineTo(42, 92); g.moveTo(-40, 40); g.lineTo(-28, 62); g.lineTo(-40, 84); g.stroke(); g.globalAlpha = 1; },
  // o papel racha em volta dela
  rastro(g, d, tempo) { const s = Math.floor(tempo * 9); g.strokeStyle = '#ecd9b6'; g.globalAlpha = .75 * d; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 7; i++) { let a = -1 + i * .33, x = Math.cos(a) * 92, y = Math.sin(a) * 112; g.moveTo(x, y); for (let j = 0; j < 3; j++) { a += (hash(i * 7 + j + s) - .5) * .9; x += Math.cos(a) * 17; y += Math.sin(a) * 17; g.lineTo(x, y); } } g.stroke(); g.globalAlpha = 1; },
};
export const CENA: Cena = { camadas: camadas(ESCURA), estilo, viva: viva(ESCURA) }, CENA_B: Cena = { camadas: camadas(PARDA), estilo, viva: viva(PARDA) };
