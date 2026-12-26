import { Cloth } from './cloth';
import { drawPresetBack, drawPresetFront, head, torso } from './skin-decor';
import { pintor } from './cosmeticos/pintor';
import type { Level } from './level';
import type { Theme } from './render';
import { topAt, type Pt, type Rig } from './skeleton';
import { corDaPeca, hexOf, widthOf, PADRAO, type Skin } from './skins';
// O pano que ele usa de fato: chapéu toma o lugar da faixa e do boné; um lenço equipado volta a ser lenço
const panoDe = (s: Skin) => s.cabeca && (s.acc === 'faixa' || s.acc === 'bone') ? s.lenco || s.acc === 'faixa' ? 'cachecol' : 'nenhum' : s.acc;
// Desenha o personagem a partir do esqueleto já resolvido.
export class Stick {
  skin: Skin = PADRAO; private cloth: Cloth | null = null; private made = ''; private room = 1; private t = 0; calmo = false; vento = 1.5; estica = 1;
  desloca(d: number) { this.cloth?.desloca(d); }
  reset() { this.cloth = null; this.room = 1; }
  step(r: Rig, lv: Level | null, dt: number) {
    const S = this.skin, acc = panoDe(S); this.t += dt; if (!this.cloth || this.made !== acc) { this.made = acc; this.cloth = acc === 'faixa' ? new Cloth(8, 5, 15) : acc === 'capa' ? new Cloth(9, 6.2, 10) : new Cloth(11, 6.2, 13); }
    // Apenas cosmético: diminui acessórios perto de réguas e quinas, sem tocar no rig.
    if ((S.preset || S.cabeca || S.rosto || S.costas) && lv) {
      let target = 1;
      for (const o of lv.obs) {
        if (o.kind !== 'b' && o.kind !== 'w' && o.kind !== 'h') continue;
        const dx = Math.max(o.x0 - r.head.x, r.head.x - o.x1, 0);
        const dy = o.kind === 'b' ? Math.abs(o.y + o.h - r.head.y) : Math.max(0, r.head.y - (o.y + o.h), o.y - r.head.y);
        const d = Math.max(dx - 11, dy - 11, 0);
        if (d < 24) target = Math.min(target, d / 24);
      }
      const pe = Math.atan2(r.head.x - r.neck.x, r.head.y - r.neck.y), c = Math.cos(pe); if (c < .15) target = Math.min(target, Math.max(0, r.head.y - 11 - topAt(lv, r.head.x + Math.sin(pe) * 20)) / (20 * Math.max(.3, -c))); // de cabeça para baixo, o chapéu amassa no chão em vez de entrar nele
      if (dt > 0) this.room += (target - this.room) * Math.min(1, dt * 20);
    } else this.room = 1;
    const up = Math.atan2(r.head.x - r.neck.x, r.head.y - r.neck.y);
    this.cloth.vento = this.vento; this.cloth.estica = this.estica; this.cloth.update(acc === 'faixa' ? { x: r.head.x - Math.cos(up) * 9 * (r.vira ?? 1) + Math.sin(up) * 3, y: r.head.y + Math.sin(up) * 9 + Math.cos(up) * 3 } : r.neck, r, lv, dt);
  }
  // O fantasma: o mesmo corpo, vazado, como um traço a lápis que ninguém pintou. Sem pano no nível mais leve
  silhueta(g: CanvasRenderingContext2D, r: Rig, tinta: string, papel: string, cor: string, pano: boolean) {
    const poly = (p: Pt[], w: number) => { g.lineWidth = w; g.beginPath(); p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q.x, -q.y)); g.stroke(); }, corpo = (e: number) => { poly(r.armB, 6.5 + e); poly(r.legB, 7.6 + e); poly([r.hip, r.mid, r.neck, r.head], 9 + e); poly(r.legF, 8 + e); g.beginPath(); g.arc(r.head.x, -r.head.y, 10.5 + e / 2, 0, 7); g.fill(); poly(r.armF, 7 + e); };
    const N = pano ? this.cloth?.show ?? [] : []; for (const e of N.length ? [3.4, 0] : []) { g.strokeStyle = e ? tinta : cor; for (let i = 1; i < N.length; i++) poly([N[i - 1], N[i]], 7.4 * (1 - i * .05) + e); }
    g.strokeStyle = g.fillStyle = tinta; corpo(4.4); g.strokeStyle = g.fillStyle = papel; corpo(0); const a = Math.atan2(r.neck.x - r.hip.x, r.neck.y - r.hip.y), x = Math.cos(a) * 5, y = -Math.sin(a) * 5; g.strokeStyle = cor; poly([{ x: r.neck.x - x, y: r.neck.y - y + 1 }, { x: r.neck.x + x, y: r.neck.y + y + 1 }], 6.4);
  }
  // parte: 1 = corpo, 2 = acessório, 3 = os dois
  draw(g: CanvasRenderingContext2D, r: Rig, t: Theme, parte = 3) {
    const corpo = parte & 1, enfeite = parte & 2;
    const S = this.skin, D = pintor.d, m = widthOf(S), acc = panoDe(S), cor = S.lenco && acc !== 'bone' ? hexOf(S) : corDaPeca(S), tecido = D && S.lenco, R = 10.5 * (.7 + .3 * m), N = this.cloth?.show ?? [];
    const poly = (p: Pt[], w: number) => { g.lineWidth = w; g.beginPath(); p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q.x, -q.y)); g.stroke(); };
    const leg = (l: Pt[], e: number, w: number) => { poly([l[0], l[1]], w * 1.08 + e); poly([l[1], l[2], l[3]], w * .9 + e); };
    const spine = (e: number) => { g.lineWidth = 11 * m + e; g.beginPath(); g.moveTo(r.hip.x, -r.hip.y); g.quadraticCurveTo(r.mid.x * 2 - (r.hip.x + r.neck.x) / 2, -(r.mid.y * 2 - (r.hip.y + r.neck.y) / 2), r.neck.x, -r.neck.y); g.stroke(); };
    const body = (e: number) => { poly(r.armB, 6.5 * m + e); leg(r.legB, e, 8 * m); spine(e); leg(r.legF, e, 8.5 * m); poly([r.neck, r.head], 7 * m + e); g.beginPath(); g.arc(r.head.x, -r.head.y, R + e / 2, 0, 7); g.fill(); };
    if (enfeite) drawPresetBack(g, r, t, this.skin, this.room);
    if (enfeite) this.acessorios(g, r, t, true);
    if (enfeite && acc === 'capa' && N.length) { this.cape(g, t, cor, N); if (tecido) { g.save(); g.clip(); D.TECIDOS[tecido]?.sobre?.(g, N, 24, this.t); g.restore(); } }
    // o pano vai atrás do corpo, para nunca cruzar por cima do rosto ou do peito
    if (enfeite && acc !== 'capa' && acc !== 'nenhum' && (acc !== 'bone' || S.lenco) && !(tecido && N.length && D.pano(g, tecido, N, acc === 'faixa' ? 5.4 : 7.6, t.ink, this.t))) for (const e of [2.6, 0]) { g.strokeStyle = e ? t.ink : cor; const w = acc === 'faixa' ? 5 : 7.6; for (let i = 1; i < N.length; i++) poly([N[i - 1], N[i]], w * (1 - i * .05) + e); }
    if (corpo) { g.strokeStyle = g.fillStyle = t.paper; body(5); g.strokeStyle = g.fillStyle = t.ink; body(0); }
    if (enfeite && (acc === 'cachecol' || acc === 'capa' || (acc === 'bone' && S.lenco))) { const a = Math.atan2(r.neck.x - r.hip.x, r.neck.y - r.hip.y), x = Math.cos(a) * 5, y = -Math.sin(a) * 5; g.strokeStyle = S.lenco ? hexOf(S) : cor; poly([{ x: r.neck.x - x, y: r.neck.y - y + 1 }, { x: r.neck.x + x, y: r.neck.y + y + 1 }], 7); }
    if (enfeite && (acc === 'faixa' || acc === 'bone')) {
      g.save(); g.translate(r.head.x, -r.head.y); g.rotate(Math.atan2(r.head.x - r.neck.x, r.head.y - r.neck.y)); if ((r.vira ?? 1) !== 1) g.scale(r.vira!, 1); g.fillStyle = cor;
      if (acc === 'faixa') { g.beginPath(); g.rect(-R, -6, R * 2, 5.5); g.fill(); }
      else { g.strokeStyle = t.ink; g.lineWidth = 2; g.beginPath(); g.arc(0, -2, R + 1, Math.PI, 0); g.lineTo(R + 11, -1); g.quadraticCurveTo(R + 10, 3, R, 2); g.lineTo(-R - 1, 0); g.closePath(); g.fill(); g.stroke(); }
      g.restore();
    }
    if (enfeite) this.acessorios(g, r, t, false, true);
    if (corpo) { g.strokeStyle = t.paper; poly(r.armF, 7 * m + 3); g.strokeStyle = t.ink; poly(r.armF, 7 * m); }
    if (enfeite) { drawPresetFront(g, r, t, this.skin, this.room); this.acessorios(g, r, t, false); }
  }
  // Acessórios equipados. tras: antes do corpo. peito: alças, broche e gravata, por baixo do braço da frente. Sem nenhum dos dois: chapéu e rosto
  private acessorios(g: CanvasRenderingContext2D, r: Rig, t: Theme, tras: boolean, peito = false) {
    const D = pintor.d, S = this.skin; if (!D || !(S.cabeca || S.rosto || S.costas || S.tronco)) return; const p = { g, ink: t.ink, papel: t.paper, t: this.t, calmo: this.calmo }, k = this.room;
    for (const v of tras ? ['costas', 'cabeca', 'rosto'] as const : peito ? ['costas', 'tronco'] as const : ['rosto', 'cabeca'] as const) {
      const a = S[v] && D.ACESSORIOS[S[v]]; if (!a || a.lugar !== v) continue; const l = tras ? a.tras : a.frente; if (!l && !a.vivo) continue; if (tras && !a.tras && v !== 'costas') continue;
      g.save(); g.lineCap = g.lineJoin = 'round'; if (v === 'cabeca' || v === 'rosto') { head(g, r, S, k); if (a.alto && k < 1) { g.translate(0, -5); g.scale(1, 1 - (1 - k) * Math.min(.68, a.alto / 20)); g.translate(0, 5); } } else { torso(g, r); if (v === 'costas') { const z = .6 + .4 * k; g.scale(z, z); if (tras) g.globalAlpha *= .3 + .7 * k; } } // passando rente a uma régua, o chapéu amassa e a mochila encolhe
      if (l) D.camadas(p, l); if (a.vivo && (v === 'costas' ? tras : !tras)) a.vivo(p, tras); g.restore();
    }
  }
  private cape(g: CanvasRenderingContext2D, t: Theme, cor: string, N: Pt[]) {
    const up: Pt[] = [], dn: Pt[] = [];
    N.forEach((q, i) => { const p = N[Math.max(0, i - 1)], n = N[Math.min(N.length - 1, i + 1)], dx = n.x - p.x, dy = n.y - p.y, d = Math.hypot(dx, dy) || 1, w = 3 + i * 1.9; up.push({ x: q.x - dy / d * w * .5, y: q.y + dx / d * w * .5 }); dn.unshift({ x: q.x + dy / d * w * 1.3, y: q.y - dx / d * w * 1.3 }); });
    g.beginPath(); [...up, ...dn].forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q.x, -q.y)); g.closePath(); g.fillStyle = cor; g.fill(); g.strokeStyle = t.ink; g.lineWidth = 2.4; g.stroke();
  }
}
