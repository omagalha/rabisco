import type { Game } from './game';
import { REGRAS } from './regras';
import { TIPOS } from './obstaculos';
// Sobreposição do playground (?dev=play): caixas de colisão, número de cada obstáculo e onde o gesto vale BOM, ÓTIMO e PERFEITO na velocidade atual.
export function mapa(g: CanvasRenderingContext2D, gm: Game, caixas: boolean, janelas: boolean) {
  const p = gm.v, v = gm.p.speed; g.lineWidth = 1.5; g.font = '15px ui-monospace,monospace'; g.textAlign = 'left';
  const ret = (x: number, y: number, w: number, h: number, c: string) => { g.strokeStyle = c; g.strokeRect(x, -y - h, w, h); };
  for (const [i, o] of gm.level.obs.entries()) {
    if (o.x1 < p.x - 500 || o.x0 > p.x + 1100) continue; const t = TIPOS.find(q => q.familia === o.kind && (q.medida || (q.largura === o.x1 - o.x0 && q.altura === o.h)));
    if (caixas) { if (o.kind === 'h') ret(o.x0, o.y, o.x1 - o.x0, o.h, '#e0322c'); else if (o.kind === 'b') ret(o.x0, o.y + o.h, o.x1 - o.x0, 240, '#e0322c'); else if (o.kind === 'g') ret(o.x0, o.y - 90, o.x1 - o.x0, 90, '#e0322c'); else ret(o.x0 - 3, o.kind === 'w' ? o.y : o.y - o.h, 6, o.h, '#e0322c'); g.fillStyle = '#e0322c'; g.fillText(`#${i} ${t?.id ?? o.kind}`, o.x0, -o.y - (o.kind === 'b' ? 40 : 100)); }
    if (janelas && !o.done && o.kind !== 'd') { const J = REGRAS.janelas[o.kind], y = -o.y + 12, faixa = (a: number, b: number, c: string) => { const x0 = o.x0 - Math.min(b, 1) * v, x1 = o.x0 - Math.max(a, -.09) * v; g.fillStyle = c; g.fillRect(x0, y, x1 - x0, 9); }; faixa(...J.otimo, 'rgba(255,183,3,.8)'); faixa(...J.perfeito, 'rgba(25,195,125,.95)'); }
  }
  if (caixas) ret(p.x - 13, p.y, 26, p.st === 'slide' || p.st === 'roll' ? 40 : 92, '#19c37d');
}
