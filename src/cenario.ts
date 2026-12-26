import { ALTURA } from './camera';
import urlCaderno from './kit/caderno.webp'; import urlPlanta from './kit/planta.webp'; import urlQuadrinhos from './kit/quadrinhos.webp'; import urlEfeitos from './kit/efeitos.webp';
// Kit visual do Thales: desenhos escolhidos entram nas mesmas faixas, tingidos com a cor da camada. Depois de pronta, a faixa custa o mesmo por quadro.
const KIT: Record<string, HTMLImageElement> = {}, URLS: Record<string, string> = { c: urlCaderno, p: urlPlanta, q: urlQuadrinhos, e: urlEfeitos }, ARTE = ['c', 'p', 'q']; let kitPend = 0; const pedidos = new Set<string>();
function busca(n: string) { if (pedidos.has(n)) return; pedidos.add(n); kitPend++; const i = new Image(); i.onload = () => { KIT[n] = i; kitPend--; }; i.onerror = () => { kitPend--; }; i.src = URLS[n]; } // se a imagem falhar, a página fica só com o desenho por código
// Mundos que chegam por import(): a cena (três camadas) e o estilo (efeitos, virada de página, chegada, borracha) só baixam se uma corrida usar o tema
export interface Estilo {
  farelo: readonly string[]; residuo: string;                                                    // cores do que a borracha solta e do que sobra no papel
  virada(g: CanvasRenderingContext2D, x: number, top: number, vh: number): void;                 // junção entre duas páginas
  chegada(g: CanvasRenderingContext2D, x: number, y: number, q: (cor: string, ...p: number[]) => void): void; // o mastro da linha de chegada
  alem(g: CanvasRenderingContext2D, b: number, top: number, bot: number, y: number, c?: { x: number; y: number; u: number }): void; // o que existe depois da borda da última página. c: o corredor depois da chegada, e há quanto tempo
  impacto(g: CanvasRenderingContext2D, u: number, tam: number, forte: boolean, cor: string, t: { ink: string; accent: string }): void; // acerto, centrado na origem; u vai de 0 a 1
  borracha(g: CanvasRenderingContext2D): void;                                                   // sujeira pintada uma vez sobre o corpo dela
  rastro(g: CanvasRenderingContext2D, perigo: number, tempo: number): void;                      // o que a acompanha quando chega perto, centrado nela
}
export interface Cena { camadas: Camada[]; estilo: Estilo; viva?: (g: CanvasRenderingContext2D, vw: number, x: number, tempo: number) => void } // viva: o que se mexe no fundo, desenhado a cada quadro. Some no Baixo
const CENAS: Record<number, () => Promise<{ CENA: Cena }>> = { 3: () => import('./cenas/tecnico'), 4: () => import('./cenas/gibi'),
  5: () => import('./cenas/dobras'), 6: () => import('./cenas/dobras').then(m => ({ CENA: m.CENA_B })), 7: () => import('./cenas/rasgada'), 8: () => import('./cenas/rasgada').then(m => ({ CENA: m.CENA_B })),
  9: () => import('./cenas/impossivel'), 10: () => import('./cenas/impossivel').then(m => ({ CENA: m.CENA_B })), 11: () => import('./cenas/margens'), 12: () => import('./cenas/margens').then(m => ({ CENA: m.CENA_B })) };
export const ESTILO_DO_TEMA = [0, 1, 2, 1, 2, 3, 3, 4, 4, 5, 5, 6, 6], VIVAS: Cena['viva'][] = []; // a que jeito de mundo cada tema pertence
export const ESTILOS: (Estilo | undefined)[] = []; // pelo estilo do mundo: 1 prancha técnica, 2 quadrinhos. 3 dobras, 4 página rasgada. 0 é o desenho de sempre
function traz(t: number) { const c = CENAS[t]; if (!c || CAMADAS[t] || pedidos.has('t' + t)) return; pedidos.add('t' + t); kitPend++; c().then(m => { CAMADAS[t] = m.CENA.camadas; ESTILOS[ESTILO_DO_TEMA[t]] = m.CENA.estilo; VIVAS[t] = m.CENA.viva; }).catch(() => { pedidos.delete('t' + t); }).finally(() => { kitPend--; }); } // sem rede, a página fica só com o papel e tenta de novo na próxima corrida
let temas: number[] = [];
// Diz quais temas a próxima corrida usa: só a arte deles é baixada e desenhada, e as faixas dos outros são soltas da memória
export function usarTemas(l: readonly number[]) { const n = [...new Set(l)]; for (const t of n) traz(t); if (n.join() === temas.join()) return; temas = n; busca('e'); for (const t of n) if (ARTE[t]) busca(ARTE[t]); feitas = 0; for (let i = 0; i < FAIXAS.length; i++) if (!n.includes(Math.floor(i / 3))) delete FAIXAS[i]; }
export const kitPronto = () => kitPend <= 0;
// Efeitos do kit, tingidos uma vez por cor e reaproveitados
const TINTAS = new Map<string, HTMLCanvasElement>();
export function decalque(k: number, cor: string) {
  const id = k + cor; let c = TINTAS.get(id); if (c || !KIT.e) return c; if (TINTAS.size > 48) TINTAS.clear(); c = document.createElement('canvas'); c.width = c.height = 192; const g = c.getContext('2d')!; g.drawImage(KIT.e, (k % 4) * 192, Math.floor(k / 4) * 192, 192, 192, 0, 0, 192, 192);
  g.globalCompositeOperation = 'source-in'; g.fillStyle = cor; g.fillRect(0, 0, 192, 192); TINTAS.set(id, c); return c;
}
// Cenários: cada página é um mundo com três camadas (longe, meio, perto) desenhadas uma única vez em faixas que se repetem.
// Regras: tudo aqui é mais claro que o traço do jogo, fica atrás de plataformas e obstáculos e perde força perto do chão.
const hash = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
type P = [number, number];
const TAU = Math.PI * 2, SOBRA = 40; // folga vertical da faixa, para o movimento da câmera
export class Lapis {
  n = 0; constructor(public g: CanvasRenderingContext2D, public cor: string, public fill: string, public larg = 2.2) { g.lineCap = g.lineJoin = 'round'; }
  private j(a: number) { return (hash(++this.n * 3.7) - .5) * 2 * a; }
  tinta(cor: string, larg = this.larg, al = 1) { this.g.strokeStyle = cor; this.g.lineWidth = larg; this.g.globalAlpha = al; }
  // traço à mão: treme um pouco e passa da ponta
  L(x0: number, y0: number, x1: number, y1: number, a = 1.3) { const g = this.g; g.moveTo(x0 + this.j(a), y0 + this.j(a)); g.quadraticCurveTo((x0 + x1) / 2 + this.j(a * 1.6), (y0 + y1) / 2 + this.j(a * 1.6), x1 + this.j(a), y1 + this.j(a)); }
  linhas(l: number[][], larg = this.larg, cor = this.cor, al = 1) { this.tinta(cor, larg, al); this.g.beginPath(); for (const q of l) this.L(q[0], q[1], q[2], q[3]); this.g.stroke(); this.g.globalAlpha = 1; }
  poli(p: P[], fill: string | null = this.fill, larg = this.larg, cor = this.cor) {
    const g = this.g; if (fill) { g.fillStyle = fill; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.fill(); }
    if (larg) this.linhas(p.map((q, i) => [...q, ...p[(i + 1) % p.length]]), larg, cor);
  }
  ret(x: number, y: number, w: number, h: number, fill: string | null = this.fill, larg = this.larg, cor = this.cor) { this.poli([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, larg, cor); }
  arco(x: number, y: number, r: number, a = 0, b = TAU, fill: string | null = null, ry = r, larg = this.larg, cor = this.cor) { const g = this.g; this.tinta(cor, larg); g.beginPath(); g.ellipse(x + this.j(.8), y + this.j(.8), r, ry, 0, a, b); if (fill) { g.fillStyle = fill; g.fill(); } g.stroke(); }
  // hachura diagonal dentro de um polígono
  hach(p: P[], passo = 7, larg = 1.1, cor = this.cor, al = .8, dir = 1) {
    const g = this.g, X = p.map(q => q[0]), Y = p.map(q => q[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), h = y1 - y0; g.save(); g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.clip();
    this.tinta(cor, larg, al); g.beginPath(); for (let x = x0 - h; x < x1 + h; x += passo) if (dir > 0) this.L(x, y1, x + h, y0, .9); else this.L(x, y0, x + h, y1, .9); g.stroke(); g.restore();
  }
  // desenho do kit: atlas, coluna, linha, posição e tamanho. "fundo" preenche a silhueta antes, para tapar o que está atrás
  kit(a: string, col: number, lin: number, x: number, y: number, t: number, al = 1, cor = this.cor, passadas = 1) {
    const im = KIT[a]; if (!im) return; const c = document.createElement('canvas'); c.width = c.height = 192; const g = c.getContext('2d')!; for (let i = 0; i < passadas; i++) g.drawImage(im, col * 192, lin * 192, 192, 192, 0, 0, 192, 192);
    g.globalCompositeOperation = 'source-in'; g.fillStyle = cor; g.fillRect(0, 0, 192, 192); this.g.globalAlpha = al; this.g.drawImage(c, x, y, t, t); this.g.globalAlpha = 1;
  }
  txt(s: string, x: number, y: number, t: number, cor = this.cor, rot = 0, fonte = 'Patrick Hand', al: CanvasTextAlign = 'left') { const g = this.g; g.save(); g.translate(x, y); g.rotate(rot); g.font = `${t}px '${fonte}'`; g.textAlign = al; g.fillStyle = cor; g.fillText(s, 0, 0); g.restore(); }
  curva(p: P[], larg = this.larg, cor = this.cor, traco: number[] = []) { const g = this.g; this.tinta(cor, larg); g.setLineDash(traco); g.beginPath(); g.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length - 1; i++) g.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); const u = p[p.length - 1]; g.lineTo(u[0], u[1]); g.stroke(); g.setLineDash([]); }
}
export interface Camada { w: number; h: number; q: number; f: number; v: number; cor: string; fill: string; larg: number; pinta(l: Lapis): void }

// ——— 1. Caderno escolar ———
const VERM = '#ecb9ae';
// Labirinto de pátios vistos de cima, com o caminho em caneta vermelha
function patio(l: Lapis, x: number, y: number, k: number) {
  const A = 190, B = 95, D = 46, q = .8, T: P = [x, y - B], R: P = [x + A, y], F: P = [x, y + B], E: P = [x - A, y], t: P = [x, y - B * q], r: P = [x + A * q, y], f: P = [x, y + B * q], e: P = [x - A * q, y], de = (p: P): P => [p[0], p[1] + D];
  const m1: P[] = [E, F, de(F), de(E)], m2: P[] = [F, R, de(R), de(F)]; l.poli(m1); l.hach(m1, 6); l.poli(m2, l.fill); l.hach(m2, 13, 1, l.cor, .6, -1); l.poli([T, R, F, E]);
  l.g.save(); l.g.beginPath(); for (const [i, p] of [t, r, f, e].entries()) l.g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); l.g.closePath(); l.g.clip();
  const p1: P[] = [e, t, de(t), de(e)], p2: P[] = [t, r, de(r), de(t)]; l.poli(p1); l.hach(p1, 5, 1, l.cor, .9); l.poli(p2);
  const tj: number[][] = []; for (let i = 1; i < 11; i++) { const u = i / 11, X = x + A * q * u, Y = y - B * q * (1 - u); tj.push([X, Y, X, Y + D]); } for (let i = 1; i < 4; i++) tj.push([x, t[1] + D * i / 4, r[0], r[1] + D * i / 4]); l.linhas(tj, 1);
  const c = y + 28; l.curva([[x - A, c - 6], [x - 60, c + 38], [x + 40, c + 26], [x + 60, c - 2], [x - 10, c - 14], [x - 60, c + 4]], 3, '#f2d0c7');
  if (k % 3 === 0) { l.poli([[x + 8, c + 6], [x + 14, c - 62], [x + 20, c - 72], [x + 26, c - 62], [x + 32, c + 6]]); l.hach([[x + 20, c - 72], [x + 26, c - 62], [x + 32, c + 6], [x + 20, c + 6]], 5); }
  else if (k % 3 === 1) for (let i = 0; i < 4; i++) { const X = x - 26 + i * 17, Y = c + 2 + (i & 1) * 9; l.poli([[X, Y], [X - 5, Y - 18], [X, Y - 44], [X + 5, Y - 18]]); l.hach([[X, Y], [X, Y - 44], [X + 5, Y - 18]], 3); }
  else { l.poli([[x - 24, c + 10], [x - 24, c - 14], [x, c - 34], [x + 24, c - 14], [x + 24, c + 10]]); l.arco(x, c - 2, 10, Math.PI, TAU, l.fill); l.linhas([[x - 10, c - 2, x - 10, c + 10], [x + 10, c - 2, x + 10, c + 10]]); }
  l.g.restore(); l.poli([t, r, f, e], null);
}
function lapisGrande(l: Lapis, x: number, y: number, h: number, w = 26, topo = VERM) {
  const c = y - h; l.poli([[x, c + 34], [x + w / 2, c], [x + w, c + 34]]); l.poli([[x + w * .36, c + 10], [x + w / 2, c], [x + w * .64, c + 10]], l.cor, 0); l.ret(x, c + 34, w, h); l.linhas([[x + w / 3, c + 36, x + w / 3, y + 40], [x + w * .67, c + 36, x + w * .67, y + 40]], 1.4); l.hach([[x + w * .67, c + 34], [x + w, c + 34], [x + w, y + 30], [x + w * .67, y + 30]], 6, 1); l.linhas([[x, c + 60, x + w, c + 60]], 5, topo);
}
function livros(l: Lapis, x: number, y: number, n: number) { for (let i = 0; i < n; i++) { const w = 120 - hash(i + x) * 34, d = hash(i * 3 + x) * 18, Y = y - 26 * (i + 1); l.ret(x + d, Y, w, 26); l.linhas([[x + d + 14, Y + 2, x + d + 14, Y + 24], [x + d + 22, Y + 2, x + d + 22, Y + 24]], 1.4); if (i % 2) l.hach([[x + d + 26, Y], [x + d + w, Y], [x + d + w, Y + 26], [x + d + 26, Y + 26]], 8, 1, l.cor, .6); else l.linhas([[x + d + 34, Y + 13, x + d + w - 14, Y + 13]], 3, VERM); } }
function objetos(l: Lapis) {
  const C = 380; livros(l, 40, C, 5); lapisGrande(l, 190, C, 190); lapisGrande(l, 222, C, 150, 24, l.cor);
  // porta-lápis
  for (let i = 0; i < 4; i++) lapisGrande(l, 330 + i * 24, C - 60, 90 + hash(i + 4) * 60, 18, i & 1 ? VERM : l.cor); l.ret(320, C - 100, 114, 160); l.linhas([[320, C - 84, 434, C - 84]], 1.6); l.hach([[396, C - 100], [434, C - 100], [434, C + 40], [396, C + 40]], 8, 1);
  // esquadro
  l.poli([[500, C + 20], [500, C - 170], [660, C + 20]]); l.poli([[524, C - 6], [524, C - 104], [606, C - 6]], l.fill); l.linhas(Array.from({ length: 15 }, (_, i) => [500, C - 150 + i * 11, 500 + (i % 5 ? 7 : 13), C - 150 + i * 11]), 1.2);
  // compasso
  l.linhas([[770, C - 176, 730, C + 20], [776, C - 176, 736, C + 20], [776, C - 176, 830, C + 10], [782, C - 176, 836, C + 10]]); l.arco(776, C - 184, 12, 0, TAU, l.fill); l.linhas([[776, C - 212, 776, C - 196]], 5); l.arco(776, C - 60, 90, .5, 2.2, null, 90, 2, VERM);
  livros(l, 890, C, 3); // globo
  l.arco(952, C - 142, 50, 0, TAU, l.fill); l.arco(952, C - 142, 20, 0, TAU, null, 50, 1.4); l.linhas([[904, C - 150, 1000, C - 150], [914, C - 118, 990, C - 118]], 1.4); l.arco(952, C - 142, 60, -1.2, 1.9); l.linhas([[946, C - 84, 942, C - 78], [926, C - 78, 980, C - 78]], 4);
  l.ret(1160, C - 150, 40, 200); l.linhas(Array.from({ length: 13 }, (_, i) => [1160, C - 138 + i * 14, 1160 + (i % 4 ? 9 : 18), C - 138 + i * 14]), 1.3); // régua curta
  l.poli([[1262, C], [1258, C - 110], [1300, C - 150], [1360, C - 140], [1378, C - 20], [1370, C]], l.fill, 0); l.kit('c', 1, 2, 1222, C - 180, 190, 1, l.cor, 2);
  l.kit('c', 2, 1, 1010, C - 128, 130, 1, l.cor, 2);
  livros(l, 1420, C, 4); lapisGrande(l, 1566, C, 210); lapisGrande(l, 1600, C, 130, 22, l.cor);
}
function aviao(g: { moveTo(x: number, y: number): void; lineTo(x: number, y: number): void }, x: number, y: number, k: number) { const p = (a: number, b: number, m = false) => g[m ? 'moveTo' : 'lineTo'](x + a * k, y + b * k); p(34, 0, true); p(-30, -20); p(-16, 2); p(34, 0); p(-18, 20); p(-16, 2); p(-18, 20); p(-6, 9); }
function rabiscos(l: Lapis) {
  const T = (s: string, x: number, y: number, t: number, r = 0, c = l.cor) => l.txt(s, x, y, t, c, r, 'Caveat Brush');
  T('7 × 8 = 56', 60, 118, 34, -.05); l.curva([[222, 104], [232, 116], [252, 84]], 4, VERM);
  // casa e sol de criança
  l.arco(420, 92, 18, 0, TAU, null, 18, 2.6); l.linhas(Array.from({ length: 9 }, (_, i) => { const a = i * .7; return [420 + Math.cos(a) * 25, 92 + Math.sin(a) * 25, 420 + Math.cos(a) * 37, 92 + Math.sin(a) * 37]; }), 2.4); l.ret(480, 130, 60, 46, null); l.linhas([[472, 130, 510, 98], [510, 98, 548, 130]]); l.ret(502, 148, 15, 28, null, 2);
  T('x² + 2x = 15', 640, 176, 28, .03); T('x = 3', 664, 206, 28, .03); l.arco(686, 198, 36, 0, TAU, null, 17, 2.4, VERM);
  l.kit('c', 0, 2, 800, 66, 128, 1, l.cor, 2);
  // conta armada
  T('348', 1010, 104, 30); T('+ 275', 988, 132, 30); l.linhas([[984, 142, 1056, 142]], 2.6); T('623', 1010, 170, 30);
  // dinossauro
  l.curva([[1160, 170], [1190, 164], [1204, 128], [1212, 92], [1240, 84], [1258, 96], [1238, 108], [1232, 130], [1262, 140], [1300, 158], [1340, 142], [1300, 178], [1262, 176], [1160, 170]], 2.6); l.linhas([[1206, 172, 1204, 192], [1220, 174, 1220, 192], [1252, 176, 1252, 192], [1266, 174, 1268, 192]]); l.arco(1238, 93, 2); l.linhas([[1208, 104, 1198, 96], [1204, 120, 1194, 112], [1200, 138, 1190, 132]], 2, VERM);
  T('√144 = 12', 1400, 122, 30, -.04); l.arco(1480, 176, 20, 0, 5.4); l.arco(1480, 176, 13, .6, 6); l.arco(1480, 176, 7, 1, 7);
  l.kit('c', 0, 1, 318, 96, 82, 1, l.cor, 2); l.kit('c', 3, 2, 1070, 66, 104, 1, l.cor, 2);
  // jogo da velha e estrela
  l.linhas([[1622, 80, 1622, 146], [1644, 80, 1644, 146], [1600, 102, 1666, 102], [1600, 124, 1666, 124]]); l.arco(1633, 113, 7); l.linhas([[1604, 84, 1616, 97], [1616, 84, 1604, 97], [1648, 128, 1660, 141], [1660, 128, 1648, 141]]); l.linhas([[1600, 82, 1668, 146]], 3, VERM);
  T('nota 10!', 1748, 176, 30, -.1, VERM); l.linhas([[1748, 186, 1836, 176], [1752, 192, 1830, 184]], 2.4, VERM);
  // manchas de grafite
  for (const [x, y] of [[300, 176], [780, 92], [1390, 190], [1720, 104]]) for (let i = 0; i < 16; i++) { const a = x + hash(i + x) * 60, b = y + hash(i * 5 + x) * 22; l.linhas([[a, b, a + 20, b - 9]], 5, l.cor, .1); }
}

// ——— 2. Planta arquitetônica ———
// Torre em aramado: várias passadas de lápis levemente fora do lugar
function torre(l: Lapis, x: number, y: number, w: number, h: number, s: number) {
  const d = w * .42, n = Math.max(3, Math.round(h / 34)), k: number[][] = []; for (let i = 0; i < 3; i++) { const j = (hash(s + i) - .5) * 9, X = x + j, t = y - h - i * 7; k.push([X, y, X, t], [X + w, y, X + w, t], [X + w + d, y - d * .5, X + w + d, t - d * .5], [X, t, X + w, t], [X + w, t, X + w + d, t - d * .5], [X, t, X + d, t - d * .5], [X + d, t - d * .5, X + w + d, t - d * .5]); } l.linhas(k, 1.2, l.cor, .8);
  const a: number[][] = []; for (let i = 1; i < n; i++) { const Y = y - h * i / n; a.push([x, Y, x + w, Y], [x + w, Y, x + w + d, Y - d * .5]); } l.linhas(a, 1, l.cor, .7);
  if (s % 3 === 1) { let Y = y - h, W = w; for (let i = 0; i < 3; i++) { W *= .62; const X = x + (w - W) / 2; l.ret(X, Y - 34, W, 34, null, 1.2); Y -= 34; } l.linhas([[x + w / 2, Y, x + w / 2, Y - 46]], 1.8); } else if (s % 3 === 2) { l.arco(x + w / 2, y - h, w / 2, Math.PI, TAU, null, w / 2, 1.4); l.linhas([[x + w / 2, y - h - w / 2, x + w / 2, y - h - w / 2 - 30]], 1.6); }
}
function obra(l: Lapis, x: number, y: number, c: number, n: number, s: number) {
  const W = 44, H = 40, k: number[][] = [], z: number[][] = []; for (let j = 0; j < n; j++) { const cc = c - (j > n - 3 ? 1 + (s & 1) : 0), Y = y - j * H; for (let i = 0; i <= cc; i++) k.push([x + i * W, Y, x + i * W, Y - H], [x + i * W + 5, Y, x + i * W + 5, Y - H]); k.push([x - 8, Y - H, x + cc * W + 14, Y - H], [x - 8, Y - H + 6, x + cc * W + 14, Y - H + 6]); if (j < n - 1) { const q = (j + s) % cc; z.push([x + q * W, Y, x + q * W + W, Y - H], [x + q * W, Y - H, x + q * W + W, Y]); } }
  l.linhas(z, 1.2, l.cor, .75); l.linhas(k, 1.9); const cc = c - 1 - (s & 1); l.linhas(Array.from({ length: cc + 1 }, (_, i) => [x + i * W + 2, y - n * H, x + i * W + 2 + (hash(i) - .5) * 4, y - n * H - 20]), 1.3);
}
function guindaste(l: Lapis, x: number, y: number, h: number, br: number) {
  const k: number[][] = [[x, y, x, y - h], [x + 18, y, x + 18, y - h]], t = y - h; for (let Y = y; Y > t + 10; Y -= 22) k.push([x, Y, x + 18, Y - 22], [x, Y - 22, x + 18, Y - 22]);
  k.push([x - 80, t, x + br, t], [x - 80, t - 14, x + br - 20, t - 14], [x + br, t, x + br - 20, t - 14], [x + 9, t - 62, x + br * .7, t - 14], [x + 9, t - 62, x - 74, t - 14], [x, t - 14, x + 9, t - 62], [x + 18, t - 14, x + 9, t - 62]); for (let X = x - 80; X < x + br - 24; X += 20) k.push([X, t, X + 10, t - 14], [X + 10, t - 14, X + 20, t]);
  l.linhas(k, 1.8); l.ret(x - 80, t, 30, 24); l.hach([[x - 80, t], [x - 50, t], [x - 50, t + 24], [x - 80, t + 24]], 5); l.ret(x + 18, t + 2, 20, 22);
}
function medidas(l: Lapis) {
  const c = l.cor, cota = (x0: number, x1: number, y: number, s: string) => { l.linhas([[x0, y, x1, y], [x0, y - 10, x0, y + 24], [x1, y - 10, x1, y + 24], [x0 - 5, y + 5, x0 + 5, y - 5], [x1 - 5, y + 5, x1 + 5, y - 5]], 1.5); l.txt(s, (x0 + x1) / 2, y - 7, 20, c, 0, 'Patrick Hand', 'center'); };
  cota(40, 250, 112, '12,40 m'); // cúpula geodésica
  l.arco(145, 212, 86, Math.PI, TAU); l.linhas([[59, 212, 231, 212]]); for (const r of [.33, .66]) l.arco(145, 212, 86 * r, Math.PI, TAU, null, 86, 1.2); l.linhas([[74, 164, 216, 164], [100, 140, 190, 140]], 1.2);
  l.txt('CORTE A–A\'', 330, 104, 24); l.txt('esc. 1:50', 332, 126, 18); l.linhas([[330, 132, 440, 132]], 1.4); l.txt('ver detalhe 3', 340, 188, 19, c, -.04); l.arco(470, 176, 22, 0, TAU, null, 22, 1.6); l.txt('3', 470, 183, 20, c, 0, 'Patrick Hand', 'center'); l.linhas([[448, 176, 492, 176]], 0.9);
  l.kit('p', 1, 1, 1330, 86, 92, .9, l.cor, 4);
  // arco com linhas de construção
  l.arco(700, 200, 74, Math.PI, TAU); l.arco(700, 200, 58, Math.PI, TAU); l.linhas([[626, 200, 626, 226], [774, 200, 774, 226], [642, 200, 642, 226], [758, 200, 758, 226]]); const v: number[][] = [[700, 100, 700, 236], [606, 200, 794, 200]]; for (let i = 1; i < 9; i++) { const a = Math.PI * (1 + i / 9); v.push([700 + Math.cos(a) * 58, 200 + Math.sin(a) * 58, 700 + Math.cos(a) * 74, 200 + Math.sin(a) * 74]); } l.linhas(v, 1.1); l.txt('R = 3,20', 712, 176, 18, c, -.6);
  cota(890, 1050, 90, '8,75 m'); l.kit('p', 3, 0, 870, 78, 200, 1, l.cor, 4);
  // transferidor e ângulo
  l.linhas([[1180, 200, 1330, 200], [1180, 200, 1290, 96]], 1.8); l.arco(1180, 200, 70, -.76, 0, null, 70, 1.5); l.txt('43°', 1252, 180, 22); l.arco(1180, 200, 120, -1.1, .05, null, 120, .9);
  l.txt('N', 1450, 98, 26, c, 0, 'Caveat Brush', 'center'); l.arco(1450, 140, 30); l.poli([[1450, 106], [1460, 142], [1450, 134], [1440, 142]], c, 1.4); l.linhas([[1450, 134, 1450, 172], [1418, 140, 1482, 140]], 1.2);
  l.kit('p', 1, 2, 1540, 74, 156, 1, l.cor, 4); l.linhas([[1740, 150, 1850, 150], [1752, 138, 1764, 150], [1776, 138, 1764, 150], [1752, 138, 1776, 138]], 1.6); l.txt('+2,70', 1784, 144, 22);
}

// ——— 3. Quadrinhos ———
function nuvemPontos(l: Lapis, x: number, y: number, w: number, h: number) { const g = l.g; g.fillStyle = l.cor; g.beginPath(); for (let j = 0; j * 11 < h; j++) for (let i = 0; i * 12 < w; i++) { const X = x + i * 12 + (j & 1) * 6, Y = y + j * 11, u = (X - x) / w * 2 - 1, v = (Y - y) / h * 2 - 1, k = 1 - u * u - v * v * (v > 0 ? 1.6 : 1) + .18 * Math.sin(u * 9); if (k > 0) { const r = Math.min(5.6, 1 + 6 * k); g.moveTo(X + r, Y); g.arc(X, Y, r, 0, TAU); } } g.fill(); }
// Casinhas empilhadas no morro
function morro(l: Lapis, x0: number, x1: number, base: number, alt: number, s: number) {
  for (let f = 6; f >= 0; f--) { const y = base - f * alt / 7; for (let x = x0 + (hash(s + f) * 30); x < x1; x += 46 + hash(x + f) * 24) { const u = (x - x0) / (x1 - x0), lim = Math.sin(Math.PI * Math.min(1, Math.max(0, u))) * 7; if (f > lim) continue; const w = 44 + hash(x * 3 + s) * 26, h = 40 + hash(x * 7 + f) * 16, Y = y - h + hash(x) * 8; l.ret(x, Y, w, base - Y + 90); l.linhas([[x - 4, Y, x + w + 4, Y]], 2.6); const j = 2 + Math.floor(hash(x * 5) * 2); for (let i = 0; i < j; i++) l.ret(x + 8 + i * 17, Y + 11, 9, 11, i % 2 ? l.cor : null, 1.2); if (hash(x * 11 + f) > .6) { l.ret(x + 8, Y - 14, 17, 14, l.fill, 1.4); l.linhas([[x + 6, Y - 14, x + 27, Y - 14]], 2); } if (hash(x * 13 + f) > .5) l.hach([[x + w * .68, Y], [x + w, Y], [x + w, Y + 44], [x + w * .68, Y + 44]], 5, 1); } }
}
function predio(l: Lapis, x: number, y: number, w: number, h: number, s: number) {
  const t = y - h, d = 24; l.poli([[x + w, t], [x + w + d, t - 13], [x + w + d, y], [x + w, y]], l.cor); l.poli([[x, t], [x + d, t - 13], [x + w + d, t - 13], [x + w, t]]); l.ret(x, t, w, h); l.linhas([[x - 5, t + 9, x + w, t + 9]], 1.6);
  for (let Y = t + 26, j = 0; Y < y - 10; Y += 38, j++) for (let X = x + 13, i = 0; X < x + w - 18; X += 29, i++) { const k = hash(s + i * 7 + j * 13); l.ret(X, Y, 16, 21, k > .55 ? l.cor : l.fill, 1.5); if (k < .25) l.linhas([[X + 8, Y, X + 8, Y + 21], [X, Y + 10, X + 16, Y + 10]], 1.1); }
  l.hach([[x, t], [x + w * .3, t], [x, t + h * .5]], 6, 1.1);
  if (s % 3 === 0) { l.linhas([[x + 20, t - 6, x + 24, t - 30], [x + 56, t - 6, x + 52, t - 30]]); l.ret(x + 14, t - 66, 48, 36); l.poli([[x + 9, t - 66], [x + 38, t - 84], [x + 67, t - 66]]); l.hach([[x + 44, t - 66], [x + 62, t - 66], [x + 62, t - 30], [x + 44, t - 30]], 5); } // caixa d'água
  else if (s % 3 === 1) l.linhas([[x + 30, t - 6, x + 30, t - 58], [x + 16, t - 50, x + 44, t - 50], [x + 20, t - 40, x + 40, t - 40], [x + 24, t - 30, x + 36, t - 30]], 2); else { l.ret(x + w - 46, t - 40, 38, 34); l.ret(x + w - 34, t - 28, 14, 22, l.cor, 1.2); }
}
function balao(l: Lapis, x: number, y: number, rx: number, ry: number, s: string, t: number, grito = false, rabo = 1) {
  const g = l.g, cl = '#ffe98f'; if (grito) l.poli(Array.from({ length: 22 }, (_, i) => { const a = i * TAU / 22, r = i & 1 ? .8 : 1.12 + .12 * hash(i + x); return [x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r] as P; }), cl, 2.6); else { l.poli([[x - 6 * rabo, y + ry * .8], [x + 20 * rabo, y + ry + 26], [x + 18 * rabo, y + ry * .7]], cl, 2.4); l.arco(x, y, rx, 0, TAU, null, ry, 2.6); g.fillStyle = cl; g.beginPath(); g.ellipse(x, y, rx - 1, ry - 1, 0, 0, TAU); g.fill(); }
  l.txt(s, x, y + t * .34, t, l.cor, -.04, 'Caveat Brush', 'center');
}
function rua(l: Lapis) {
  const X = [120, 700, 1240]; // postes e fios que atravessam a faixa inteira
  for (const x of X) { l.linhas([[x, 96, x, 570], [x + 7, 96, x + 7, 570], [x - 32, 108, x + 40, 108], [x - 24, 126, x + 32, 126]], 2.4); l.ret(x + 9, 136, 18, 28, l.fill, 1.8); }
  for (const [i, x] of X.entries()) { const b = i < 2 ? X[i + 1] : X[0] + 1840; for (const [d, y, q] of [[-28, 108, 46], [36, 108, 60], [28, 126, 52]]) l.curva([[x + d, y], [(x + b) / 2 + d, y + q], [b + d, y]], 1.6); }
  l.linhas([[380, 150, 392, 168], [392, 168, 388, 190], [388, 190, 372, 168], [372, 168, 380, 150]], 2); l.curva([[388, 190], [380, 206], [394, 216], [386, 232]], 1.8); // pipa presa no fio
  balao(l, 300, 92, 62, 26, 'ei, volta aqui!', 19); balao(l, 560, 196, 34, 24, '?!', 30, false, -1); balao(l, 960, 92, 54, 32, 'CORRE!', 27, true); balao(l, 1130, 200, 40, 22, 'de novo?', 18); balao(l, 1490, 104, 66, 27, 'ele não cansa…', 19, false, -1); balao(l, 1720, 190, 40, 28, 'UAU!', 27, true);
}
function cidade(l: Lapis) {
  const b = [[20, 130, 170], [190, 96, 120], [330, 120, 200], [540, 100, 100], [700, 140, 90], [890, 120, 214], [1200, 130, 160], [1420, 110, 230]]; for (const [i, [x, w, h]] of b.entries()) predio(l, x, 440, w, h + 60, i + 3);
  l.poli([[1100, 222], [1140, 204], [1180, 222], [1180, 296], [1100, 296]], l.fill, 0); l.ret(1066, 340, 146, 120, l.fill, 0); l.kit('q', 1, 2, 1038, 184, 200, 1, '#d9921b');
  l.poli([[1582, 335], [1635, 335], [1635, 290], [1686, 290], [1686, 318], [1736, 318], [1736, 460], [1582, 460]], l.fill, 0); l.kit('q', 0, 0, 1560, 206, 190, 1, '#d9921b');
  // muro grafitado
  const y = 322; l.poli([[690, y - 34], [880, y - 50], [880, 440], [690, 440]]); l.curva([[712, y + 8], [724, y - 22], [742, y - 14], [728, y + 4], [752, y + 10], [764, y - 28], [782, y - 26], [772, y + 6], [800, y + 6], [806, y - 34], [832, y - 30], [826, y + 2], [858, y - 4]], 6); l.curva([[706, y + 20], [780, y + 26], [866, y + 6]], 3);
}

const CAMADAS: Camada[][] = [
  [
    { w: 1520, h: 560, q: 1.15, f: .1, v: .05, cor: '#e0dccf', fill: '#f8f5ea', larg: 1.8, pinta(l) { for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) patio(l, i * 380 + (r & 1) * 190 + 95, 262 + r * 95, i * 5 + r * 2); l.kit('c', 2, 2, 120, 60, 190, 1, '#d6d1c3', 2); l.kit('c', 2, 2, 860, 84, 160, 1, '#d6d1c3', 2); } },
    { w: 1660, h: 560, q: 1.5, f: .27, v: .11, cor: '#cbc6b7', fill: '#faf7ec', larg: 2.2, pinta: objetos },
    { w: 1900, h: 260, q: 1.5, f: .5, v: .2, cor: '#b9b4a6', fill: '#f7f3e6', larg: 2.4, pinta: rabiscos },
  ], [
    { w: 1500, h: 560, q: 1.15, f: .1, v: .05, cor: '#326aa8', fill: '#1b4b86', larg: 1.4, pinta(l) { for (let i = 0; i < 15; i++) torre(l, i * 100 + hash(i + 2) * 30, 430, 38 + hash(i * 3) * 34, 120 + 190 * hash(i * 7 + 1), i); const k: number[][] = []; for (let i = 0; i < 9; i++) k.push([0, 330 + i * 17, 1500, 330 + i * 17]); l.linhas(k, 1, l.cor, .7); } },
    { w: 1720, h: 560, q: 1.5, f: .27, v: .11, cor: '#4279b6', fill: '#1f528f', larg: 1.9, pinta(l) { obra(l, 60, 450, 4, 6, 1); guindaste(l, 330, 450, 330, 190); obra(l, 590, 520, 3, 5, 2); torre(l, 800, 450, 80, 210, 2); guindaste(l, 1260, 450, 290, 220); l.kit('p', 1, 0, 570, 196, 150, 1, l.cor, 4); l.kit('p', 0, 1, 1006, 160, 215, 1, l.cor, 4); l.kit('p', 2, 2, 1500, 170, 220, 1, l.cor, 4); } },
    { w: 1900, h: 270, q: 1.5, f: .5, v: .2, cor: '#6594c9', fill: '#1b4b86', larg: 1.9, pinta: medidas },
  ], [
    { w: 1500, h: 560, q: 1.15, f: .1, v: .05, cor: '#f2b52b', fill: '#fdd24a', larg: 1.8, pinta(l) { const k: number[][] = []; for (let i = 0; i < 40; i++) { const a = Math.PI * (1 + (i + hash(i) * .6) / 40), r = 150 + 90 * hash(i * 3); k.push([500 + Math.cos(a) * r, 330 + Math.sin(a) * r, 500 + Math.cos(a) * 620, 330 + Math.sin(a) * 620]); } l.linhas(k, 3); nuvemPontos(l, 880, 70, 300, 110); nuvemPontos(l, 1160, 120, 240, 80); nuvemPontos(l, 90, 80, 240, 90); morro(l, 180, 980, 470, 250, 1); morro(l, 960, 1660, 470, 190, 5); } },
    { w: 1740, h: 560, q: 1.5, f: .27, v: .11, cor: '#eba825', fill: '#ffd95e', larg: 2.2, pinta: cidade },
    { w: 1840, h: 560, q: 1.5, f: .5, v: .2, cor: '#d98e1a', fill: '#ffd95e', larg: 2.4, pinta: rua },
  ],
];

// As faixas são pintadas uma por quadro na tela de carregamento e servem a todas as corridas
let FAIXAS: HTMLCanvasElement[] = [], nivel = 0, feitas = 0;
// Níveis de gráficos: 0 alto (três camadas), 1 médio (sem a mais distante), 2 baixo (só a do meio, em faixas menores)
const usa = (c: number) => nivel === 0 || (nivel === 1 ? c > 0 : c === 1);
export function graficos(n: number) { if (n === nivel) return; if ((n === 2) !== (nivel === 2)) FAIXAS = []; nivel = n; feitas = 0; for (let i = 0; i < FAIXAS.length; i++) if (!usa(i % 3)) delete FAIXAS[i]; }
function faixa(i: number, c: number) {
  const n = i * 3 + c; if (FAIXAS[n]) return FAIXAS[n]; const K = CAMADAS[i][c], Q = K.q * (nivel === 2 ? .6 : 1), cv = document.createElement('canvas'); cv.width = Math.round(K.w * Q); cv.height = Math.round(K.h * Q); const g = cv.getContext('2d')!, l = new Lapis(g, K.cor, K.fill, K.larg);
  for (const d of [-K.w, K.w, 0]) { g.setTransform(cv.width / K.w, 0, 0, Q, d * cv.width / K.w, 0); l.n = 0; K.pinta(l); } // o que sai de um lado entra pelo outro
  desbota(g, K, cv, Q); return FAIXAS[n] = cv;
}
function desbota(g: CanvasRenderingContext2D, K: Camada, cv: HTMLCanvasElement, Q: number) { g.setTransform(1, 0, 0, Q, 0, 0); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1; const G = g.createLinearGradient(0, 215, 0, 350); G.addColorStop(0, 'rgba(0,0,0,0)'); G.addColorStop(1, 'rgba(0,0,0,.5)'); g.fillStyle = G; g.fillRect(0, 0, cv.width, K.h); } // perde força perto do chão
// ——— Aos poucos ——— no modo sem fim, o cenário do próximo caderno é desenhado enquanto se corre neste, alguns traços por quadro.
// A pintura de sempre roda uma vez sobre uma folha de mentira, que só anota os comandos; depois eles são repetidos na folha de verdade, em fatias de poucos milissegundos. O resultado é o mesmo, ponto por ponto
type Comando = [string, unknown, boolean]; // nome, argumentos ou valor, é propriedade?
const NA_HORA = new Set(['createLinearGradient', 'createRadialGradient', 'createPattern', 'measureText', 'getTransform', 'isPointInPath']);
export function anotador(g: CanvasRenderingContext2D, fita: Comando[]): CanvasRenderingContext2D {
  let est: Record<string, unknown> = {}; const pilha: Record<string, unknown>[] = []; return new Proxy({} as CanvasRenderingContext2D, {
    get(_, k: string) { if (k === 'canvas') return g.canvas; if (k in est) return est[k]; const v = (g as unknown as Record<string, unknown>)[k]; if (typeof v !== 'function') return v; if (NA_HORA.has(k)) return v.bind(g); return (...a: unknown[]) => { if (k === 'save') pilha.push({ ...est }); else if (k === 'restore') est = pilha.pop() ?? {}; fita.push([k, a, false]); }; },
    set(_, k: string, v) { est[k] = v; fita.push([k, v, true]); return true; } });
}
export function repete(g: CanvasRenderingContext2D, fita: readonly Comando[], i: number, ate: () => boolean): number { const q = g as unknown as Record<string, unknown>; for (; i < fita.length; i++) { const [k, a, p] = fita[i]; if (p) q[k] = a; else (q[k] as (...x: unknown[]) => void).apply(g, a as unknown[]); if ((i & 15) === 15 && ate()) return i + 1; } return i; }
interface Obra { n: number; cv: HTMLCanvasElement; g: CanvasRenderingContext2D; fita: Comando[]; i: number; volta: number; Q: number; K: Camada }
let tarefa: Obra | null = null; const nasceu: number[] = []; let devagar = false;
export const aosPoucos = (v: boolean) => { devagar = v; if (!v) { tarefa = null; nasceu.length = 0; } }; // ligado, uma camada que falta é pulada e depois surge, em vez de ser desenhada inteira no meio de um quadro
export const faixasDe = (i: number) => [0, 1, 2].map(c => FAIXAS[i * 3 + c]).filter(Boolean); // para os testes
export const falta = (i: number) => !!CAMADAS[i] && !paginaPronta(i);
// Trabalha até o prazo. Devolve falso quando não há mais nada a fazer
export function adianta(ms: number): boolean {
  if (!kitPronto()) return true; const fim = performance.now() + ms, acabou = () => performance.now() >= fim;
  if (tarefa && (FAIXAS[tarefa.n] || !temas.includes(Math.floor(tarefa.n / 3)) || !usa(tarefa.n % 3))) tarefa = null;
  while (!acabou()) {
    if (!tarefa) { let n = -1; for (const t of temas) { if (!CAMADAS[t]) continue; for (const c of [1, 2, 0]) if (n < 0 && usa(c) && !FAIXAS[t * 3 + c]) n = t * 3 + c; if (n >= 0) break; } if (n < 0) return temas.some(t => !CAMADAS[t]);
      const K = CAMADAS[Math.floor(n / 3)][n % 3], Q = K.q * (nivel === 2 ? .6 : 1), cv = document.createElement('canvas'); cv.width = Math.round(K.w * Q); cv.height = Math.round(K.h * Q); const g = cv.getContext('2d')!, fita: Comando[] = []; K.pinta(new Lapis(anotador(g, fita), K.cor, K.fill, K.larg)); g.lineCap = g.lineJoin = 'round'; tarefa = { n, cv, g, fita, i: 0, volta: 0, Q, K }; continue; } // a do meio primeiro: é a que mais aparece
    const o = tarefa, { g, K, cv } = o; if (!o.i) g.setTransform(cv.width / K.w, 0, 0, o.Q, [-K.w, K.w, 0][o.volta] * cv.width / K.w, 0); o.i = repete(g, o.fita, o.i, acabou); if (o.i < o.fita.length) return true;
    o.i = 0; if (++o.volta < 3) continue; desbota(g, K, cv, o.Q); FAIXAS[o.n] = cv; tarefa = null;
  } return true;
}
export const paginaPronta = (i: number) => !CAMADAS[i] || [0, 1, 2].every(c => !usa(c) || FAIXAS[i * 3 + c]);
export const temaPronto = (i: number) => !!CAMADAS[i] && paginaPronta(i);
export const preparar = () => { const T = temas.length * 3; while (feitas < T && !usa(feitas % 3)) feitas++; if (feitas < T && kitPronto()) { const t = temas[Math.floor(feitas / 3)]; if (CAMADAS[t]) faixa(t, feitas % 3); feitas++; } return T ? feitas / T : 1; };

// s = pixels por unidade; x, y = centro da câmera. Longe quase não anda; perto anda metade do chão. O zoom da câmera não afeta o fundo.
export function fundo(g: CanvasRenderingContext2D, i: number, W: number, H: number, x: number, y: number, tempo: number, menu: boolean, corte: number) {
  if (!CAMADAS[i]) return; const s = H / ALTURA, vw = W / s, fim = corte / s; // abaixo do corte só há chão: não vale a pena pintar
  g.save(); g.setTransform(s, 0, 0, s, 0, 0);
  CAMADAS[i].forEach((K, c) => {
    if (!usa(c) || (menu && c === 2)) return; // no menu, nada atrás do título
    const n = i * 3 + c; if (devagar && !FAIXAS[n]) { nasceu[n] = tempo; return; } g.globalAlpha = nasceu[n] === undefined ? 1 : Math.min(1, (tempo - nasceu[n]) / .7);
    const im = faixa(i, c), o = x * K.f + c * 370, dy = Math.tanh(y / 420) * SOBRA * (.3 + .35 * c) - SOBRA + (c === 2 ? 20 : 0); let k = Math.floor(o / K.w); for (let X = k * K.w - o; X < vw; X += K.w) { const x0 = Math.max(0, X), x1 = Math.min(vw, X + K.w); const y0 = Math.max(0, -dy), y1 = Math.min(K.h, fim - dy); if (x1 > x0 && y1 > y0) g.drawImage(im, (x0 - X) / K.w * im.width, y0 * im.height / K.h, (x1 - x0) / K.w * im.width, (y1 - y0) * im.height / K.h, x0, dy + y0, x1 - x0, y1 - y0); }
    if (i === 1 && c === 1 && nivel < 2) for (const [gx, gy, br] of [[330, 120, 190], [1260, 160, 220]]) for (let r = -1; r < 2; r++) { // o gancho dos guindastes balança
      const X = gx + br * .62 + (k + r) * K.w - o; if (X < -40 || X > vw + 40) continue; const Y = gy + dy, a = Math.sin(tempo * .9 + gx) * .12, q = 74, hx = X + Math.sin(a) * q, hy = Y + Math.cos(a) * q; g.strokeStyle = K.cor; g.lineWidth = 1.8; g.beginPath(); g.moveTo(X, Y); g.lineTo(hx, hy); g.lineTo(hx - 22, hy + 14); g.moveTo(hx, hy); g.lineTo(hx + 22, hy + 14); g.rect(hx - 26, hy + 14, 52, 9); g.stroke();
    }
  });
  g.globalAlpha = 1; if (nivel < 2) VIVAS[i]?.(g, vw, x, tempo);
  if (i === 0 && nivel < 2) for (let n = 0; n < 2; n++) { // aviões de papel planando
    const V = vw + 420, u = (tempo * (34 + n * 15) - x * (.34 + n * .1) + n * 560) % V, X = (u + V) % V - 150, Y = 84 + n * 62 + Math.sin(tempo * .8 + n * 2) * 16, r = Math.cos(tempo * .8 + n * 2) * .16; g.strokeStyle = '#a9a495'; g.lineWidth = 2; g.fillStyle = '#fffdf6';
    g.save(); g.translate(X, Y); g.rotate(r); g.beginPath(); aviao(g, 0, 0, .95 + n * .25); g.fill(); g.stroke(); g.setLineDash([7, 9]); g.globalAlpha = .6; g.beginPath(); g.moveTo(-40, 2); g.quadraticCurveTo(-80, 16, -124, 2); g.stroke(); g.restore();
  }
  g.restore();
}
