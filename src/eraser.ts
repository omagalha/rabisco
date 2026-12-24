import type { Player } from './physics';
// A borracha: decide a distância real da perseguição e move o corpo com peso. Todo o equilíbrio fica aqui.
export const FASES = ['Seguro', 'Atenção', 'Perigo', 'Crítico'] as const;
export type Modo = 'segue' | 'apaga' | 'bote' | 'recua' | 'cerca' | 'fim';
export const LONGE = 440, MINIMO = 40;         // folga máxima, e a menor folga possível sem derrota
const LIMITE = [1e9, 330, 200, 90];            // entra em cada fase quando a folga fica abaixo disto
const ERRO = 95, PAREDE = 60, PRESSAO = 335, FOLEGO = 4;    // custo na hora do erro, custo por segundo correndo abaixo do normal, alívio por segundo
const AVISO = 1.2;                             // segundos no Crítico antes de um erro poder ser o último
const FUGA = [1, 1, 1.1, 1.25, 1.5];           // o Flow multiplica o quanto cada acerto afasta a borracha
export const DERROTA = 2.1;                    // duração da cena final
// Jeito de esfregar por fase: vezes por segundo, altura, largura e inclinação
const RUB = [[1.2, 46, 9, 9], [1.75, 58, 14, 12], [2.6, 74, 22, 15], [3.3, 66, 17, 18]];
const clamp = (v: number, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export interface Pose { x: number; y: number; tilt: number; squash: number; wiped: number }

export class Eraser implements Pose {
  on = true; hold = -1; gap = LONGE; dist = LONGE; fase = 0; tFase = 0; danger = 0; modo: Modo = 'segue'; tModo = 9; doomed = false; end = -1; streak = 0;
  room = 330;                                  // espaço visível atrás do jogador: muda com a tela, só afeta o desenho
  x = -320; y = 60; tilt = 9; squash = 0; wiped = -400; private vx = 0; private vy = 0; private vt = 0; private vd = 0;
  private lag = 0; private px = 0; private base = 62; private ph = 0; private f = 1.2; private ay = 46; private ax = 9; private lean = 9; private off = 0; private ov = 0;
  onRub: (força: number) => void = () => {}; onFase: (nova: number, antes: number) => void = () => {};

  // Distância na tela: longe, só a ponta aparece na borda; perto, quase encosta. Vale para qualquer tamanho de tela.
  private seen(d: number) { return 30 + Math.max(60, this.room - 88) * clamp(d / LONGE) ** .85; }
  private mode(m: Modo) { this.modo = m; this.tModo = 0; }

  hit(perfeito: boolean, recuo: number, stage: number) {
    this.streak = perfeito ? this.streak + 1 : 0; let r = recuo * FUGA[stage];
    if (this.fase >= 2 && perfeito) r += 9 * Math.min(4, this.streak); // sequência perfeita tira do sufoco
    this.gap = Math.min(LONGE, this.gap + r); if (perfeito && this.fase > 0) { this.mode('recua'); this.ov -= 70; }
  }
  // Um erro só derrota quem já estava no Crítico e teve tempo de ver o aviso
  miss(parede = false) {
    const avisado = this.fase === 3 && this.tFase >= AVISO; this.streak = 0; this.gap -= parede ? PAREDE : ERRO;
    if (this.gap <= 0 && avisado) this.doomed = true; this.gap = Math.max(this.gap, this.doomed ? 0 : MINIMO); this.mode('bote'); this.ov -= 150;
  }
  catch() { this.end = 0; this.ph = 2.35; this.f = 2.7; /* mesmo compasso sempre: as passadas abrem espaço para ver o corpo e o acessório sumirem */ this.mode('fim'); this.lag = 0; }

  update(p: Player, dt: number) {
    if (!this.on) return; const dx = p.x - this.px; this.px = p.x; if (dx > 20) this.lag += dx; this.lag *= Math.exp(-dt * 5); // renasceu à frente? ela alcança correndo, não teleporta
    this.tModo += dt; this.tFase += dt;
    if (this.end < 0) {
      if (this.hold >= 0) this.gap = this.hold;
      else {
        const preso = p.st === 'wall' && this.fase === 3 && this.tFase >= AVISO; // parado na parede, ela chega: mas só depois do aviso
        if (!this.doomed && p.st !== 'fall') { const min = preso ? 0 : MINIMO; if (this.gap > min) this.gap = Math.max(min, this.gap - p.perda * PRESSAO * dt); if (preso && this.gap <= 0) this.doomed = true; }
        if (!this.doomed && p.st !== 'wall') this.gap = Math.min(LONGE, this.gap + FOLEGO * dt);
      }
      let n = 0; while (n < 3 && this.gap <= LIMITE[n + 1] + (this.fase > n ? 14 : 0)) n++;
      if (n !== this.fase) { const a = this.fase; this.fase = n; this.tFase = 0; this.onFase(n, a); }
      if ((this.modo === 'bote' && this.tModo > .6) || (this.modo === 'recua' && this.tModo > .7) || !['bote', 'recua'].includes(this.modo)) { const m: Modo = n === 3 ? 'cerca' : n === 2 ? 'apaga' : 'segue'; if (m !== this.modo) this.mode(m); }
    } else this.end += dt;
    this.vd += ((this.gap - this.dist) * 20 - this.vd * 9) * dt; this.dist += this.vd * dt;
    this.danger += (clamp((LIMITE[1] - this.dist) / (LIMITE[1] - 60)) - this.danger) * (1 - Math.exp(-dt * 5));

    // Alvo do movimento: vai e volta na diagonal, como uma mão apagando o papel
    const r = RUB[this.fase], fim = this.end >= 0, k = 1 - Math.exp(-dt * 5), bote = this.modo === 'bote', recua = this.modo === 'recua';
    this.f += ((fim ? 2.7 : bote ? 1.1 : recua ? .9 : r[0]) - this.f) * k; this.ay += ((bote ? 22 : recua ? 26 : r[1]) - this.ay) * k; this.ax += ((bote ? 5 : r[2]) - this.ax) * k;
    this.lean += ((fim ? 12 : bote ? 26 : recua ? -12 : r[3]) - this.lean) * (1 - Math.exp(-dt * 8));
    const s0 = Math.cos(this.ph); this.ph += this.f * 2 * Math.PI * dt; const s = Math.sin(this.ph); if (s0 * Math.cos(this.ph) < 0) this.onRub(fim ? 1 : .15 + .85 * this.danger);
    this.ov += (-this.off * 90 - this.ov * 13) * dt; this.off += this.ov * dt; this.base += ((p.st === 'fall' ? p.floor.y : p.y) + 62 - this.base) * (1 - Math.exp(-dt * 6));
    let tx = p.x - this.lag - this.seen(this.dist) + this.off - this.ax * (1 - s), ty = this.base + this.ay * s + 14 * Math.sin(this.ph * .27), w = 22 + 5 * this.f;
    if (fim) { const e = this.end; w = 34; tx = p.x - 62 + 112 * s; ty = p.y + 104 - 46 * clamp((e - .4) / .8) + 16 * s; if (e < .34) { tx = p.x - 96; ty = p.y + 82; } if (e > 1.72) { tx = p.x - 60 - 520 * (e - 1.72); ty = p.y + 90 + 260 * (e - 1.72); w = 14; } }
    // Corpo com massa: mola levemente solta em posição, inclinação e achatamento. O referencial anda junto com o corredor.
    if (dx > 0 && dx < 20 && !fim) this.x += dx; const ox = this.vx, oy = this.vy;
    this.vx += ((tx - this.x) * w * w - this.vx * w * 1.5) * dt; this.x += this.vx * dt; this.vy += ((ty - this.y) * w * w - this.vy * w * 1.35) * dt; this.y += this.vy * dt;
    if (!fim) this.x = Math.min(this.x, p.x - 24); const acc = Math.hypot(this.vx - ox, this.vy - oy) / dt;
    this.vt += ((this.lean + clamp(this.vy * .022 + this.vx * .012, -17, 17) - this.tilt) * 260 - this.vt * 21) * dt; this.tilt += this.vt * dt;
    this.squash += (clamp(acc / 52000) - this.squash) * (1 - Math.exp(-dt * 16));
    this.wiped = Math.max(this.wiped, fim ? Math.min(p.x + 95, this.wiped + 330 * dt) : p.x - this.lag - this.seen(this.dist) - 6);
  }
}
