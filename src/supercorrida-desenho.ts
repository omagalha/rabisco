import type { Game } from './game';
import type { Obs } from './level';
import type { Theme } from './render';
// Desenhos da Supercorrida: a pista de impulso, a beirada, o outro lado e o que o esforço deixa no ar e no chão. Tudo por código, em coordenadas do mundo (y para baixo).
type G = CanvasRenderingContext2D; const hash = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const letra = (g: G, s: string, x: number, y: number, z: number, r: number, cor: string, papel: string, al: number) => { g.save(); g.translate(x, y); g.rotate(r); g.font = `${z}px 'Caveat Brush'`; g.lineWidth = z * .16; g.strokeStyle = papel; g.globalAlpha = al; g.strokeText(s, 0, 0); g.fillStyle = cor; g.fillText(s, 0, 0); g.restore(); };
// A pista: linha de largada, setas no chão que acendem em onda, CORRE! cada vez maior, e a beirada riscada de vermelho
export function pista(g: G, o: Obs, t: Theme, gm: Game, tempo: number, a: number, b: number, leve: boolean) {
  const y = -o.y, L = o.pista!, s = o.x0 - L, x = gm.v.x, I = gm.p.imp, viva = I.ativo && x < o.x1 ? 1 : .55, onda = leve ? 0 : tempo * 7; g.save(); g.lineCap = g.lineJoin = 'round'; g.textAlign = 'center';
  // Largada
  g.strokeStyle = t.accent; g.lineWidth = 5; g.globalAlpha = .9; g.beginPath(); g.moveTo(s, y + 3); g.lineTo(s + 3, y + 40); g.stroke(); g.lineWidth = 3.4; g.setLineDash([9, 10]); g.beginPath(); g.moveTo(s, y - 6); g.lineTo(s - 3, y - 150); g.stroke(); g.setLineDash([]);
  // Palavras: três vezes, crescendo com a pressa
  for (const [d, z, w] of [[190, 58, 'CORRE!'], [640, 76, 'CORRE!'], [1080, 98, 'CORRE!']] as const) { const q = s + d; if (q > a - 260 && q < b + 260) { const pulo = leve || !I.ativo ? 0 : 4 * Math.abs(Math.sin(tempo * 9 + d)); letra(g, w, q, y - 176 - z * .3 - pulo, z, -.06, t.accent, t.paper, .5 + .35 * viva); g.globalAlpha = .7 * viva; g.strokeStyle = t.ink; g.lineWidth = 4; g.beginPath(); g.moveTo(q - z * 1.2, y - 160 - pulo); g.quadraticCurveTo(q, y - 172 - pulo, q + z * 1.25, y - 164 - pulo); g.stroke(); } }
  // Setas rabiscadas no chão
  g.lineWidth = 6; for (let i = 0, q = s + 60; q < o.x0 - 170; i++, q += leve ? 140 : 100) { if (q < a - 50 || q > b + 20) continue; const k = .5 + .5 * Math.sin(onda - i * .9), h = 3 * (hash(i + 3) - .5); g.globalAlpha = .3 + .6 * k * viva; g.strokeStyle = t.accent; g.beginPath(); for (const e of [0, 19]) { g.moveTo(q + e, y + 13 + h); g.lineTo(q + e + 15, y + 25); g.lineTo(q + e, y + 37 - h); } g.stroke(); }
  // Beirada: faixa de perigo, e a hora de pular
  g.globalAlpha = .95; g.strokeStyle = t.accent; g.lineWidth = 5; g.beginPath(); for (let q = o.x0 - 150; q < o.x0 - 8; q += 21) { g.moveTo(q, y + 38); g.lineTo(q + 15, y + 9); } g.stroke();
  const perto = I.ativo && !I.voando && o.x0 - x < gm.p.speed * .36 && x < o.x0 ? 1 : 0, bate = perto && !leve ? 1 + .12 * Math.sin(tempo * 26) : 1, u = o.x0 - 46, z = 46 * bate; letra(g, 'PULA!', u, y - 214, z, .05, perto ? t.accent : t.ink, t.paper, perto ? 1 : .8);
  g.globalAlpha = perto ? 1 : .75; g.save(); g.translate(u, y - 196); g.scale(bate, bate); g.beginPath(); g.moveTo(0, 0); g.lineTo(26, 29); g.lineTo(10, 27); g.lineTo(11, 58); g.lineTo(-11, 58); g.lineTo(-10, 27); g.lineTo(-26, 29); g.closePath(); g.fillStyle = perto ? t.accent : t.paper; g.strokeStyle = t.ink; g.lineWidth = 3.6; g.fill(); g.stroke(); g.restore();
  g.restore();
}
// O caminho do salto, pontilhado, e a bandeira do outro lado: ele vê aonde precisa chegar
export function destino(g: G, o: Obs, y2: number, t: Theme, tempo: number, leve: boolean) {
  const y = -o.y, w = o.x1 - o.x0, topo = Math.min(y, y2) - 150; g.save(); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = t.ink; g.globalAlpha = .3; g.lineWidth = 4; g.setLineDash([3, 17]); g.lineDashOffset = leve ? 0 : -tempo * 46; g.beginPath(); g.moveTo(o.x0 + 6, y - 20); g.quadraticCurveTo(o.x0 + w * .5, topo * 2 - (y + y2) / 2 + 20, o.x1 + 40, y2 - 12); g.stroke(); g.setLineDash([]);
  const x = o.x1 + 74, v = leve ? 0 : tempo * 5; g.globalAlpha = 1; g.strokeStyle = t.ink; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y2); g.lineTo(x + 2, y2 - 96); g.stroke(); g.fillStyle = t.accent; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 2, y2 - 96); g.quadraticCurveTo(x + 26, y2 - 104 + 4 * Math.sin(v), x + 52, y2 - 82 + 4 * Math.sin(v - 1)); g.quadraticCurveTo(x + 26, y2 - 76 + 4 * Math.sin(v - .6), x + 2, y2 - 66); g.closePath(); g.fill(); g.stroke();
  if (o.tipo === 'precipicio-baixo') { const q = o.x1 + 250, k = leve ? 0 : 5 * Math.sin(tempo * 8); g.textAlign = 'center'; letra(g, 'ROLA!', q, y2 - 190, 46, -.04, t.accent, t.paper, .95); g.globalAlpha = .95; g.strokeStyle = t.ink; g.lineWidth = 3.6; g.fillStyle = t.accent; g.save(); g.translate(q, y2 - 118 + k); g.beginPath(); g.moveTo(0, 0); g.lineTo(26, -29); g.lineTo(10, -27); g.lineTo(11, -58); g.lineTo(-11, -58); g.lineTo(-10, -27); g.lineTo(-26, -29); g.closePath(); g.fill(); g.stroke(); g.restore(); } // quem cai de alto, rola
  g.strokeStyle = t.accent; g.lineWidth = 5; g.beginPath(); g.moveTo(o.x1 + 6, y2 + 11); g.lineTo(o.x1 + 150, y2 + 9); g.stroke(); g.restore();
}
// Convite: um dedo riscando para a direita, à frente dele, até os primeiros impulsos
export function convite(g: G, gm: Game, t: Theme, tempo: number, parado: boolean) {
  const I = gm.p.imp, p = gm.v, al = Math.min(1, I.t * 5) * (I.toques ? .5 : 1), u = parado ? .6 : (tempo * 1.9) % 1, k = 1 - (1 - Math.min(1, u * 1.35)) ** 3, x = p.x + 62, y = -p.y - 122, w = 150; g.save(); g.lineCap = g.lineJoin = 'round'; g.globalAlpha = al;
  for (const [c, l] of [[t.paper, 17], [t.accent, 8]] as const) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w * k, y - 2); g.stroke(); } g.lineWidth = 7; for (const d of [0, 20]) { g.strokeStyle = t.accent; g.globalAlpha = al * (u > .55 ? 1 : .35); g.beginPath(); g.moveTo(x + w + 18 + d, y - 16); g.lineTo(x + w + 33 + d, y - 2); g.lineTo(x + w + 18 + d, y + 12); g.stroke(); }
  g.globalAlpha = al * (u > .85 ? (1 - u) / .15 : 1); g.translate(x + w * k, y + 4); g.rotate(-.2); g.fillStyle = t.fill; g.strokeStyle = t.ink; g.lineWidth = 3.6; g.beginPath(); g.moveTo(-9, 40); g.quadraticCurveTo(-12, 8, -8, -2); g.quadraticCurveTo(0, -13, 8, -2); g.quadraticCurveTo(10, 14, 11, 18); g.quadraticCurveTo(26, 16, 30, 28); g.quadraticCurveTo(32, 48, 20, 60); g.lineTo(-6, 60); g.quadraticCurveTo(-24, 44, -28, 30); g.quadraticCurveTo(-20, 22, -9, 36); g.closePath(); g.fill(); g.stroke(); g.restore();
}
// Marcas de grafite que os pés deixam enquanto ele acelera
export function marcas(g: G, gm: Game, t: Theme, a: number, b: number) { g.save(); g.lineCap = 'round'; g.strokeStyle = t.ink; for (const q of gm.riscos) { if (q.t > 2.4 || q.x < a - 90 || q.x > b + 20) continue; const l = 16 + 46 * q.f, k = Math.min(1, (2.4 - q.t) * 1.2); g.globalAlpha = .6 * k; for (const [d, h, w] of [[0, 2, 3.4], [7, 7, 2.2], [-5, 11, 1.6]] as const) { g.lineWidth = w; g.beginPath(); g.moveTo(q.x + 4, -q.y + h); g.lineTo(q.x - l + d, -q.y + h + 1.5); g.stroke(); } } g.restore(); }
// Esforço no ar: riscos que passam rente ao corpo, mais longos e mais numerosos com a velocidade. n = quantos o nível gráfico permite
export function vento(g: G, gm: Game, cor: string, t: Theme, tempo: number, n: number, parado: boolean) {
  const I = gm.p.imp, e = I.e, p = gm.v; if (e < .06) return; g.save(); g.lineCap = 'round'; const voa = p.st === 'air' && p.move === 'longleap', N = Math.round(n * e); 
  for (let i = 0; i < N; i++) { const v = 1.7 + 1.5 * hash(i + 4), u = parado ? hash(i) : (hash(i) + tempo * v) % 1, c = Math.floor(parado ? i : hash(i) + tempo * v), x = p.x + 330 - 820 * u, l = (70 + 190 * hash(i + 9)) * e, y = -p.y - 8 - (voa ? 190 : 150) * hash(i * 3 + c * 7); g.globalAlpha = (.16 + .5 * e) * Math.sin(Math.PI * u); g.strokeStyle = i % 4 ? t.ink : cor; g.lineWidth = 1.6 + 2.2 * hash(i + 2) * e; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y - (voa ? p.vy * .05 : 0)); g.stroke(); }
  // Suor de tinta: no limite, gotas voam da cabeça
  if (e > .55 && !parado && n > 6) { g.fillStyle = cor; for (let i = 0; i < 4; i++) { const u = (tempo * 2.6 + i * .25) % 1; g.globalAlpha = (1 - u) * (e - .55) * 2; g.beginPath(); g.ellipse(p.x - 4 - 74 * u, -p.y - 104 - 20 * Math.sin(i * 2) - 22 * u + 40 * u * u, 4.4 - 2 * u, 2.4, -.4, 0, 7); g.fill(); } }
  g.restore();
}
