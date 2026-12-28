import type { Game } from './game';
import { ZONA, type Esboco, type Ramo } from './rotas';
// O desenho das bifurcações: os caminhos que vêm ficam a lápis, tracejados, até ele decidir; as placas dizem o gesto; e os fragmentos.
type G = CanvasRenderingContext2D; interface Papel { paper: string; ink: string; soft: string; accent: string; fill: string }
const GIRO: Record<Ramo, number> = { cima: -Math.PI / 2, baixo: Math.PI / 2, secreto: 0 };
const suave = (v: number) => { const t = Math.max(0, Math.min(1, v)); return t * t * (3 - 2 * t); };
// Um caminho a lápis: a linha do chão com os desníveis, e o contorno de cada obstáculo
export function esboco(g: G, e: Esboco, a: number, b: number, bot: number) {
  g.beginPath(); let pena = false; for (const [i, f] of e.lv.floors.entries()) { if (f.x1 < a - 40 || f.x0 > b + 40) { pena = false; continue; } const y = -f.y, q = e.lv.floors[i - 1]; if (f.desce) { g[pena ? 'lineTo' : 'moveTo'](f.x0, y); for (let k = 1; k <= 12; k++) { const u = k / 12; g.lineTo(f.x0 + (f.x1 - f.x0) * u, y + f.desce * u * u * (3 - 2 * u)); } pena = true; continue; } if (pena && q && q.x1 === f.x0) g.lineTo(f.x0, y); else { g.moveTo(f.x0, q ? Math.min(bot, y + 120) : y); g.lineTo(f.x0, y); } g.lineTo(f.x1, y); const s = e.lv.floors[i + 1]; pena = !!s && s.x0 === f.x1; if (s && !pena) g.lineTo(f.x1, Math.min(bot, y + 120)); } g.stroke();
  g.beginPath(); for (const o of e.lv.obs) { if (o.x1 < a - 40 || o.x0 > b + 40) continue; const y = -o.y; if (o.kind === 'h') g.rect(o.x0, y - o.h, o.x1 - o.x0, o.h); else if (o.kind === 'b') g.rect(o.x0, y - 150, o.x1 - o.x0, 88); else if (o.tipo === 'mola') { for (let i = 0; i <= 6; i++) g[i ? 'lineTo' : 'moveTo'](o.x0 + 24 + (i & 1) * 34, y - i * 5); } else if (o.tipo === 'grampo') { const m = (o.x0 + o.x1) / 2; g.moveTo(m, y - 260); g.lineTo(m, y - 150); g.arc(m + 11, y - 150, 11, Math.PI, 0, true); g.lineTo(m + 22, y - 205); } } g.stroke();
}
// Atrás do chão: o que ainda é só ideia
export function caminhos(g: G, gm: Game, t: Papel, a: number, b: number, bot: number) {
  const R = gm.level.rotas!, risca = (e: Esboco, al: number, w: number, cor: string) => { g.globalAlpha = al; g.lineWidth = w; g.strokeStyle = cor; esboco(g, e, a, b, bot); }; g.save(); g.setLineDash([15, 11]);
  if (!R.ultima && R.marca < b + 60) { const v = R.vai; for (const e of R.esbocos) if (e.ramo !== v && (e.ramo !== 'secreto' || R.aberto)) risca(e, .34, 3.4, t.ink); for (const e of R.esbocos) if (e.ramo === v) risca(e, R.naZona(gm.p.x) ? .95 : .6, 4.6, R.naZona(gm.p.x) ? t.accent : t.ink); }
  const some = 1 - suave((R.decidiu - .1) / 2.2); if (some > 0) for (const e of R.antigos) if (e.ramo !== 'secreto') risca(e, .28 * some, 3, t.ink); g.restore();
}
// Na frente do chão: placas e fragmentos. tidos = os que ele já tinha antes desta corrida, que aparecem só como marca
export function placas(g: G, gm: Game, t: Papel, a: number, b: number, tempo: number, calmo: boolean, tidos: ReadonlySet<string>) {
  const R = gm.level.rotas!, p = gm.p; g.save(); g.lineCap = g.lineJoin = 'round'; g.textAlign = 'left';
  for (const f of R.fragmentos) { if (f.x < a - 60 || f.x > b + 60 || f.t > .5) continue; const k = f.t < 0 ? 0 : f.t / .5, ja = tidos.has(f.id), y = -f.y + (calmo ? 0 : 5 * Math.sin(tempo * 3 + f.x)); g.save(); g.translate(f.x, y - 70 * k); g.rotate(-.12 + (calmo ? 0 : .07 * Math.sin(tempo * 2.2 + f.x))); g.globalAlpha = (ja ? .4 : 1) * (1 - k); g.scale(1 + k * .5, 1 + k * .5);
    if (!ja) { g.strokeStyle = t.accent; g.lineWidth = 2.6; g.beginPath(); for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4 + (calmo ? 0 : tempo * .5); g.moveTo(Math.cos(q) * 30, Math.sin(q) * 30); g.lineTo(Math.cos(q) * 38, Math.sin(q) * 38); } g.stroke(); }
    if (ja) g.setLineDash([5, 5]); g.beginPath(); g.moveTo(-17, -20); g.lineTo(12, -21); g.lineTo(19, -12); g.lineTo(16, 4); g.lineTo(20, 20); g.lineTo(3, 17); g.lineTo(-9, 22); g.lineTo(-19, 18); g.lineTo(-16, 1); g.closePath(); if (!ja) { g.fillStyle = '#fffdf6'; g.fill(); } g.strokeStyle = ja ? t.ink : '#1c1c22'; g.lineWidth = 3; g.stroke(); g.setLineDash([]); if (!ja) { g.strokeStyle = '#d6322c'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-10, 8); g.quadraticCurveTo(-4, -14, 2, -2); g.quadraticCurveTo(6, 8, 11, -8); g.stroke(); } g.restore(); }
  const x = R.marca; if (!R.ultima && x - ZONA < b && x + 400 > a) {
    const y = -(gm.level.floors[gm.level.floors.length - 1].y), zona = R.naZona(p.x), v = R.vai, u = suave((p.x - (x - ZONA - 420)) / 260);
    // A faixa em que o gesto escolhe: um traço no chão que vai se enchendo
    g.globalAlpha = .9 * u; g.lineWidth = 7; g.strokeStyle = t.soft; g.beginPath(); g.moveTo(x - ZONA, y + 16); g.lineTo(x - 30, y + 16); g.stroke(); if (zona) { g.strokeStyle = t.accent; g.beginPath(); g.moveTo(x - ZONA, y + 16); g.lineTo(p.x, y + 16); g.stroke(); }
    const placa = (r: Ramo, px: number, py: number, nome: string, nota: string) => {
      const sim = v === r && (zona || r === 'secreto'), z = sim ? 1.08 : 1; g.save(); g.globalAlpha = u * (sim ? 1 : zona ? .72 : .95); g.translate(px, py); g.scale(z, z); g.font = "34px 'Caveat Brush'"; const l = Math.max(g.measureText(nome).width, (g.font = "24px 'Patrick Hand'", g.measureText(nota).width)) + 76;
      g.beginPath(); g.moveTo(-8, -34); g.lineTo(l, -37); g.lineTo(l + 9, -2); g.lineTo(l - 2, 33); g.lineTo(-6, 35); g.lineTo(-11, 2); g.closePath(); g.fillStyle = sim ? '#d6322c' : '#fffdf6'; g.fill(); g.strokeStyle = '#1c1c22'; g.lineWidth = 3.4; g.stroke(); g.fillStyle = sim ? '#fffdf6' : '#1c1c22';
      g.save(); g.translate(23, 0); g.rotate(GIRO[r]); g.strokeStyle = g.fillStyle; g.lineWidth = 6; g.beginPath(); g.moveTo(-19, 1); g.quadraticCurveTo(-4, -3, 17, 0); g.moveTo(4, -12); g.lineTo(18, 0); g.lineTo(5, 13); g.stroke(); g.restore(); g.font = "34px 'Caveat Brush'"; g.fillText(nome, 52, 0); g.font = "24px 'Patrick Hand'"; g.fillText(nota, 53, 24); g.restore(); };
    for (const e of R.esbocos) if (e.ramo === 'cima') placa('cima', x - 150, y - 232, 'Por cima', e.placa); else if (e.ramo === 'baixo') placa('baixo', x - 150, y + 72, 'Por baixo', e.placa); else if (R.aberto) placa('secreto', x + 60, y - 96, 'Siga em frente', 'um traço que não estava aqui');
  }
  g.restore();
}
