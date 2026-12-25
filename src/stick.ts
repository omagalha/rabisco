import { Cloth } from './cloth';
import { drawPresetBack, drawPresetFront } from './skin-decor';
import type { Level } from './level';
import type { Theme } from './render';
import type { Pt, Rig } from './skeleton';
import { hexOf, widthOf, PADRAO, type Skin } from './skins';
// Desenha o personagem a partir do esqueleto já resolvido.
export class Stick {
  skin: Skin = PADRAO; private cloth: Cloth | null = null; private made = ''; private room = 1;
  desloca(d: number) { this.cloth?.desloca(d); }
  reset() { this.cloth = null; this.room = 1; }
  step(r: Rig, lv: Level | null, dt: number) {
    const acc = this.skin.acc; if (!this.cloth || this.made !== acc) { this.made = acc; this.cloth = acc === 'faixa' ? new Cloth(8, 5, 15) : acc === 'capa' ? new Cloth(9, 6.2, 10) : new Cloth(11, 6.2, 13); }
    // Apenas cosmético: diminui acessórios perto de réguas e quinas, sem tocar no rig.
    if (this.skin.preset && lv) {
      let target = 1;
      for (const o of lv.obs) {
        if (o.kind !== 'b' && o.kind !== 'w' && o.kind !== 'h') continue;
        const dx = Math.max(o.x0 - r.head.x, r.head.x - o.x1, 0);
        const dy = o.kind === 'b' ? Math.abs(o.y + o.h - r.head.y) : Math.max(0, r.head.y - (o.y + o.h), o.y - r.head.y);
        const d = Math.max(dx - 11, dy - 11, 0);
        if (d < 24) target = Math.min(target, d / 24);
      }
      if (dt > 0) this.room += (target - this.room) * Math.min(1, dt * 20);
    } else this.room = 1;
    const up = Math.atan2(r.head.x - r.neck.x, r.head.y - r.neck.y);
    this.cloth.update(acc === 'faixa' ? { x: r.head.x - Math.cos(up) * 9 + Math.sin(up) * 3, y: r.head.y + Math.sin(up) * 9 + Math.cos(up) * 3 } : r.neck, r, lv, dt);
  }
  // parte: 1 = corpo, 2 = acessório, 3 = os dois
  draw(g: CanvasRenderingContext2D, r: Rig, t: Theme, parte = 3) {
    const corpo = parte & 1, enfeite = parte & 2;
    const m = widthOf(this.skin), acc = this.skin.acc, cor = hexOf(this.skin), R = 10.5 * (.7 + .3 * m), N = this.cloth?.show ?? [];
    const poly = (p: Pt[], w: number) => { g.lineWidth = w; g.beginPath(); p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q.x, -q.y)); g.stroke(); };
    const leg = (l: Pt[], e: number, w: number) => { poly([l[0], l[1]], w * 1.08 + e); poly([l[1], l[2], l[3]], w * .9 + e); };
    const spine = (e: number) => { g.lineWidth = 11 * m + e; g.beginPath(); g.moveTo(r.hip.x, -r.hip.y); g.quadraticCurveTo(r.mid.x * 2 - (r.hip.x + r.neck.x) / 2, -(r.mid.y * 2 - (r.hip.y + r.neck.y) / 2), r.neck.x, -r.neck.y); g.stroke(); };
    const body = (e: number) => { poly(r.armB, 6.5 * m + e); leg(r.legB, e, 8 * m); spine(e); leg(r.legF, e, 8.5 * m); poly([r.neck, r.head], 7 * m + e); g.beginPath(); g.arc(r.head.x, -r.head.y, R + e / 2, 0, 7); g.fill(); };
    if (enfeite) drawPresetBack(g, r, t, this.skin, this.room);
    if (enfeite && acc === 'capa' && N.length) this.cape(g, t, cor, N);
    // o pano vai atrás do corpo, para nunca cruzar por cima do rosto ou do peito
    if (enfeite && acc !== 'capa' && acc !== 'bone') for (const e of [2.6, 0]) { g.strokeStyle = e ? t.ink : cor; const w = acc === 'faixa' ? 5 : 7.6; for (let i = 1; i < N.length; i++) poly([N[i - 1], N[i]], w * (1 - i * .05) + e); }
    if (corpo) { g.strokeStyle = g.fillStyle = t.paper; body(5); g.strokeStyle = g.fillStyle = t.ink; body(0); }
    if (enfeite && (acc === 'cachecol' || acc === 'capa')) { const a = Math.atan2(r.neck.x - r.hip.x, r.neck.y - r.hip.y), x = Math.cos(a) * 5, y = -Math.sin(a) * 5; g.strokeStyle = cor; poly([{ x: r.neck.x - x, y: r.neck.y - y + 1 }, { x: r.neck.x + x, y: r.neck.y + y + 1 }], 7); }
    if (enfeite && (acc === 'faixa' || acc === 'bone')) {
      g.save(); g.translate(r.head.x, -r.head.y); g.rotate(Math.atan2(r.head.x - r.neck.x, r.head.y - r.neck.y)); g.fillStyle = cor;
      if (acc === 'faixa') { g.beginPath(); g.rect(-R, -6, R * 2, 5.5); g.fill(); }
      else { g.strokeStyle = t.ink; g.lineWidth = 2; g.beginPath(); g.arc(0, -2, R + 1, Math.PI, 0); g.lineTo(R + 11, -1); g.quadraticCurveTo(R + 10, 3, R, 2); g.lineTo(-R - 1, 0); g.closePath(); g.fill(); g.stroke(); }
      g.restore();
    }
    if (corpo) { g.strokeStyle = t.paper; poly(r.armF, 7 * m + 3); g.strokeStyle = t.ink; poly(r.armF, 7 * m); }
    if (enfeite) drawPresetFront(g, r, t, this.skin, this.room);
  }
  private cape(g: CanvasRenderingContext2D, t: Theme, cor: string, N: Pt[]) {
    const up: Pt[] = [], dn: Pt[] = [];
    N.forEach((q, i) => { const p = N[Math.max(0, i - 1)], n = N[Math.min(N.length - 1, i + 1)], dx = n.x - p.x, dy = n.y - p.y, d = Math.hypot(dx, dy) || 1, w = 3 + i * 1.9; up.push({ x: q.x - dy / d * w * .5, y: q.y + dx / d * w * .5 }); dn.unshift({ x: q.x + dy / d * w * 1.3, y: q.y - dx / d * w * 1.3 }); });
    g.beginPath(); [...up, ...dn].forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q.x, -q.y)); g.closePath(); g.fillStyle = cor; g.fill(); g.strokeStyle = t.ink; g.lineWidth = 2.4; g.stroke();
  }
}
