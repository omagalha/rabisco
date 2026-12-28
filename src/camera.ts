import type { Game } from './game';
import type { Player } from './physics';
import { subida, type Floor } from './level';
import { REGRAS } from './regras';
import { clamp, lerp, ramp } from './gait';
// Diretor de câmera. Regra que vale mais que qualquer efeito: o próximo obstáculo precisa caber na tela com folga.
export const CHAO = 338, ALTURA = 480;     // linha do chão e altura da vista com zoom 1
const VISAO = 1.55;                        // segundos de caminho à frente que nunca podem faltar
const ZOOM_MIN = .7, ZOOM_VELOZ = .52, ZOOM_FUNDO = .62; // o normal; embalado por descidas; e à beira de uma queda funda
const PAINEL = 78, CORPO = 84, CABE = CORPO + 46; // o placar do alto (medida de tela), o corredor inteiro, e o que precisa caber além da altura da queda: ele e o chão de baixo
const alt = (f: Floor, x: number) => f.desce ? f.y + subida(f, x) : f.y, saida = (f: Floor) => f.y - (f.desce ?? 0); // altura do piso num ponto, e na ponta dele
export class Camera {
  x = 0; y = 0; zoom = 1; focus = .33; ix = 0; iy = 0; private vx = 0; private vy = 0; private vz = 0; private vix = 0; private viy = 0; private vf = 0; private lastX = 0; private novo = true;
  snap(x: number, y: number) { this.x = this.lastX = x; this.y = y; this.vx = this.vy = this.vf = this.vz = this.ix = this.iy = this.vix = this.viy = 0; this.novo = true; this.zoom = 1; this.focus = .33; }
  desloca(d: number) { this.x -= d; this.lastX -= d; }
  // proporcao = largura / altura da tela
  update(gm: Game, p: Player, proporcao: number, livre: boolean, dt: number) {
    if (dt <= 0) return; const dx = p.cam - this.lastX; if (Math.abs(dx) > 150) { this.lastX = p.cam; return; }
    const fl = gm.flow.level, medo = gm.era.on ? gm.era.danger : 0, preso = p.st === 'hang' || p.st === 'salva' || p.st === 'wall' || p.st === 'slam' || !!p.tt, v = Math.max(335 * p.ritmo * gm.flow.mult, p.emb ? p.speed : 0);
    // Enquadramento: quanto mais rápido, mais espaço à frente e mais campo de visão. No perigo chega perto, mas só até onde o caminho permite.
    let foco = .33 - .055 * fl - (p.emb ? (proporcao < 1.6 ? .085 : .05) * p.vento : 0) + (preso ? .1 : 0), z = 1 - .15 * fl + .075 * medo;
    const I = gm.p.imp, o = I.ativo ? gm.level.obs.find(q => q.pista && q.x1 > p.x) : undefined; if (I.v || I.e) { foco -= .07 * Math.max(I.e, I.prep * .6); z -= .1 * I.prep + .2 * I.e; } // Supercorrida: abre o quadro aos poucos, para caber o vão e o outro lado
    if (p.st === 'caught') z = 1.17; else if (p.st === 'fall') z = 1.04; else if (I.v || I.e) { z = Math.min(z, ALTURA * proporcao * (1 - foco) / (Math.max(v, p.speed) * 1.45)); if (o && o.x0 - p.x < p.speed * 1.5) z = Math.min(z, ALTURA * proporcao * (1 - foco) / (o.x1 + 170 - p.x)); z = Math.max(.5, z); } else z = Math.max(p.emb ? lerp(ZOOM_MIN, ZOOM_VELOZ, p.vento) : ZOOM_MIN, Math.min(z, ALTURA * proporcao * (1 - foco) / (Math.max(v, this.ladeira(gm, p)) * VISAO)));
    const funda = livre && p.st !== 'caught' && p.st !== 'fall' && !I.v ? this.queda(gm, p) : 0; if (funda) z = Math.min(z, Math.max(ZOOM_FUNDO, (ALTURA - PAINEL) / (funda + CABE))); // abre antes da beirada, para o chão de baixo já estar na tela quando ele cair
    if (livre && gm.level.rotas?.perto(p.x) && p.st !== 'caught' && p.st !== 'fall') z = Math.min(z, .74); // bifurcação à vista: os dois caminhos precisam caber
    if (!livre) { z = 1 - .12 * fl; foco = .33; }
    if (this.novo) { this.novo = false; this.zoom = z; this.focus = foco; }
    if (gm.kick) { this.vz += gm.kick; gm.kick = 0; } if (gm.impX || gm.impY) { this.vix += gm.impX; this.viy += gm.impY; gm.impX = gm.impY = 0; }
    const pressa = z < this.zoom && (funda || p.emb) ? 2.2 : 1, y = this.alvoY(gm, p, z), n = Math.max(1, Math.ceil(dt * 240)), h = dt / n;
    for (let i = 1; i <= n; i++) { // molas amortecidas em passos curtos: iguais a 30, 60 ou 120 quadros
      this.vf += (dx / dt - this.vf) * (1 - Math.exp(-h * 9)); const px = this.lastX + dx * i / n;
      this.vx += ((px - this.x) * 70 + (this.vf - this.vx) * 17) * h; this.x += this.vx * h;
      this.vy += ((y - this.y) * 40 - this.vy * 12.6) * h; this.y += this.vy * h;
      this.vz += ((z - this.zoom) * 3.6 * pressa * pressa - this.vz * 3.8 * pressa) * h; this.zoom += this.vz * h; this.focus += (foco - this.focus) * (1 - Math.exp(-h * 1.5));
      this.vix += (-this.ix * 420 - this.vix * 27) * h; this.ix += this.vix * h; this.viy += (-this.iy * 420 - this.viy * 27) * h; this.iy += this.viy * h; // um empurrão curto, não um tremor
    }
    this.lastX = p.cam;
  }
  // A velocidade que a descida vai dar: quem abre o quadro só depois de acelerar mostra o próximo obstáculo tarde demais
  private ladeira(gm: Game, p: Player) { const f = gm.level.floors[p.fi]; return f?.desce && (p.st === 'descida' || p.emb) ? Math.sqrt(p.speed ** 2 + 2 * REGRAS.descida.embalo * Math.max(0, p.y - saida(f))) : 0; }
  // Quanto falta descer na queda que vem vindo, ou em que ele já está. 0 = nenhuma por perto
  private queda(gm: Game, p: Player) {
    const F = gm.level.floors, f = F[p.fi], n = F[p.fi + 1]; if (!f || !n) return 0; if (p.st === 'air' && p.x > n.x0) return n.y < f.y ? Math.max(0, f.y - n.y) : 0; const b = p.st === 'climb' ? n : f, q = p.st === 'climb' ? F[p.fi + 2] : n;
    return q && !b.desce && q.x0 === b.x1 && q.y < b.y && (q.x0 - p.x) / Math.max(200, p.speed) < 2.4 ? b.y - q.y : 0;
  }
  // Altura: acompanha saltos e escaladas e desce ou sobe antes do degrau, para mostrar onde ele vai pisar
  private alvoY(gm: Game, p: Player, z: number) {
    const F = gm.level.floors, f = F[p.fi]; if (p.st === 'fall') return p.chance ? f.y - 40 : f.y - p.fundo + 98; if (p.st === 'caught') return f.y; if (p.st === 'salva' || p.st === 'hang') return (F[p.fi + 1] ?? f).y - 40;
    // "base" é o piso onde ele está ou está prestes a pisar: assim a vista já se prepara durante a escalada ou o salto
    if (p.tt && F[p.fi + 1]) return Math.max(f.y + (p.y - f.y) * .3, Math.min(F[p.fi + 1].y - 10, p.y - 34)); // no vão entre paredes, sobe junto com ele
    const sobe = p.st === 'climb', passou = p.x > f.x1 + 2 && !!F[p.fi + 1], base = sobe || passou ? F[p.fi + 1] ?? f : f, nf = F[F.indexOf(base) + 1];
    let y = sobe ? p.y + 8 : passou && base.y < f.y ? base.y + Math.max(0, p.y - base.y) * .3 : base.y + (p.y - base.y) * (p.st === 'air' ? .32 : .25);
    // Descida de papel: a vista desce junto com a folha, um pouco à frente dele, e já mostra a ponta antes de ele entrar
    const S = base.desce ? base : nf?.desce && nf.x0 === base.x1 ? nf : null; if (S && !sobe) { const px = p.x + p.speed * .3, q = S === base ? alt(S, px) : base.y, falta = q - saida(S), k = S === base ? 1 : ramp(1.75 - (S.x0 + 140 - p.x) / Math.max(200, p.speed), 0, .5); return q + (p.y - (S === base ? alt(S, p.x) : base.y)) * .3 - Math.min(Math.max(0, falta + 58 - (ALTURA - CHAO) / z), CHAO / z - 150) * k; }
    if (!nf) return y; const d = Math.min(nf.y - base.y, 270), t = (nf.x0 - p.x) / Math.max(200, p.speed), pronto = sobe ? ramp(p.u, .1, .5) : 1;
    if (d < 0) y -= Math.min(Math.max(0, -d + 58 - (ALTURA - CHAO) / z), (CHAO - PAINEL) / Math.max(z, this.zoom) - CORPO) * ramp(1.75 - t, 0, .5) * pronto; // desce até o chão de baixo aparecer, sem pôr o corredor atrás do placar
    else if (!sobe && d > 0 && nf.x0 === base.x1) y += Math.max(0, d + 144 - CHAO / z) * ramp(1.7 - t, 0, .8) + d * .22 * ramp(.9 - t, 0, .6);
    return y;
  }
}
