import { REGRAS, type Borracha } from './regras';
import type { Player } from './physics';
// A borracha: decide a distância real da perseguição e move o corpo com peso. Todo o equilíbrio fica aqui.
export const FASES = ['Seguro', 'Atenção', 'Perigo', 'Crítico'] as const;
export type Modo = 'segue' | 'apaga' | 'bote' | 'recua' | 'cerca' | 'arma' | 'golpe' | 'hesita' | 'bate' | 'fim';
export const DERROTA = 2.1;                    // duração da cena final
// Jeito de esfregar por fase: vezes por segundo, altura, largura e inclinação
const RUB = [[1.2, 46, 9, 9], [1.75, 58, 14, 12], [2.6, 74, 22, 15], [3.3, 66, 17, 18]];
// Quanto dura cada gesto dela; os que não estão aqui seguem até a fase mudar
const DURA: Partial<Record<Modo, number>> = { bote: .6, recua: .7, golpe: .72, hesita: .95, bate: .62 };
const clamp = (v: number, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export interface Pose { x: number; y: number; tilt: number; squash: number; wiped: number }

export class Eraser implements Pose {
  on = true; hold = -1; gap: number; dist: number; fase = 0; tFase = 0; danger = 0; modo: Modo = 'segue'; tModo = 9; doomed = false; end = -1; streak = 0;
  room = 330;                                  // espaço visível atrás do jogador: muda com a tela, só afeta o desenho
  x = -320; y = 60; tilt = 9; squash = 0; wiped = -400; private vx = 0; private vy = 0; private vt = 0; private vd = 0;
  private lag = 0; private px = 0; private base = 62; private ph = 0; private f = 1.2; private ay = 46; private ax = 9; private lean = 9; private off = 0; private ov = 0;
  seguidos = 0; sombra = 0; private alto = 0; private gx = 0; private bateu = true; private folga = 0; // erros em sequência; sombra sobre o corredor; quanto está erguida; onde o bote cai
  onBote: (certeiro: boolean) => void = () => {}; onArma: () => void = () => {}; onPancada: (forca: number) => void = () => {};
  onRub: (força: number) => void = () => {}; onFase: (nova: number, antes: number) => void = () => {};

  constructor(private R: Borracha = REGRAS.borracha) { this.gap = this.dist = this.teto = R.longe; }
  // Distância na tela: longe, só a ponta aparece na borda; perto, quase encosta. Vale para qualquer tamanho de tela.
  private seen(d: number) { return 30 + Math.max(60, this.room - 88) * clamp(d / this.R.longe) ** .85; }
  private mode(m: Modo) { this.modo = m; this.tModo = 0; }

  teto: number; // folga máxima neste ponto da fase
  progresso(k: number) { this.teto = this.R.longe + (this.R.climax.longe - this.R.longe) * clamp((k - this.R.climax.de) / (this.R.climax.ate - this.R.climax.de)); }
  // Supercorrida: ela encosta enquanto ele se prepara, tenta acompanhar e perde terreno conforme ele acelera. Aqui ela só assusta: quem derrota é o vão
  private persegue(v: number, t: number, voando: boolean, dt: number) {
    this.tFase = Math.min(this.tFase, 0); // o aviso antes de poder perder só começa a contar depois do salto: ninguém é apagado por agarrar a beirada
    const C = this.R.corrida, chega = this.gap > C.perto && t < 1.6 && v < C.empate; if (voando) return;
    this.gap = chega ? Math.max(C.perto, this.gap - C.chega * dt) : Math.max(Math.min(C.minimo, this.gap), Math.min(Math.max(this.teto, this.gap), this.gap + (v - C.empate) * C.ganho * dt));
  }
  // nota: 1 BOM, 2 ÓTIMO, 3 PERFEITO
  hit(nota: number, stage: number) {
    const perfeito = nota > 1; this.streak = perfeito ? this.streak + 1 : 0; if (perfeito) this.seguidos = 0;
    if (this.on && this.fase === 3 && !this.doomed) { // no Crítico, só um PERFEITO abre distância de verdade: ela dá o bote e acerta o papel
      if (nota === 3) { this.gap = Math.min(this.teto, Math.max(this.gap, this.R.escapa)); this.mode('golpe'); this.gx = this.px - 6; this.bateu = false; this.onBote(false); return; }
      if (nota === 1) { this.gap -= this.R.raspa; if (this.gap <= 0 && this.tFase >= this.R.aviso) this.doomed = true; this.gap = Math.max(this.gap, this.doomed ? 0 : this.R.minimo); return; } // de raspão: o primeiro BOM ainda passa, o segundo não
    } let r = this.R.recuo[nota] * this.R.fuga[stage];
    if (this.fase >= 2 && perfeito) r += 9 * Math.min(4, this.streak); // sequência perfeita tira do sufoco
    this.gap = Math.min(this.teto, this.gap + r); if (perfeito && this.fase > 0) { if (this.fase < 2 && this.streak > 0 && this.streak % 6 === 0) this.mode('hesita'); else if (this.modo !== 'hesita' && this.modo !== 'golpe') { this.mode('recua'); this.ov -= 70; } }
  }
  // Um erro só derrota quem já estava no Crítico e teve tempo de ver o aviso
  miss(parede = false, beirada = false) {
    const avisado = this.fase === 3 && this.tFase >= this.R.aviso; this.streak = 0; this.gap -= (parede ? this.R.parede : this.R.erro) + this.R.repetido * Math.min(2, this.seguidos++); if (beirada) this.gap = Math.min(this.gap, this.R.beirada);
    if (this.gap <= 0 && avisado) this.doomed = true; this.gap = Math.max(this.gap, this.doomed ? 0 : this.R.minimo); this.mode('bote'); this.ov -= 150;
  }
  desloca(d: number) { this.x -= d; this.px -= d; this.wiped -= d; this.gx -= d; }
  ajusta(r: Partial<Borracha>) { this.R = { ...this.R, ...r }; } // o modo sem fim aperta aos poucos; a folga máxima encolhe devagar, nunca num salto
  catch() { this.end = 0; this.ph = 2.35; this.f = 2.7; /* mesmo compasso sempre: as passadas abrem espaço para ver o corpo e o acessório sumirem */ this.mode('fim'); this.lag = 0; }

  update(p: Player, dt: number) {
    if (!this.on) return; const dx = p.x - this.px; this.px = p.x; if (dx > 20) this.lag += dx; this.lag *= Math.exp(-dt * 5); // renasceu à frente? ela alcança correndo, não teleporta
    this.tModo += dt; this.tFase += dt;
    if (this.end < 0) {
      if (this.hold >= 0) this.gap = this.hold;
      else {
        const I = p.imp; if (I.ativo && !this.doomed) { this.persegue(I.v, I.t, I.voando, dt); } else {
        const preso = (p.st === 'wall' || p.st === 'hang') && this.fase === 3 && this.tFase >= this.R.aviso; // parado na parede, ela chega: mas só depois do aviso
        if (!this.doomed && p.st !== 'fall') { const min = preso ? 0 : this.R.minimo; if (this.gap > min) this.gap = Math.max(min, this.gap - p.perda * this.R.pressao * dt); if (preso && this.gap <= 0) this.doomed = true; }
        if (!this.doomed && p.st !== 'wall' && p.st !== 'hang' && this.fase < 3) this.gap = this.gap > this.teto ? Math.max(this.teto, this.gap - 14 * dt) : Math.min(this.teto, this.gap + this.R.folego * dt); // encosta devagar, nunca num salto
        }
      }
      let n = 0; while (n < 3 && this.gap <= this.R.limites[n + 1] + (this.fase > n ? 14 : 0)) n++;
      if (n !== this.fase) { const a = this.fase; this.fase = n; this.tFase = 0; this.onFase(n, a); }
      const D = DURA[this.modo]; if (!D || this.tModo > D) {
        this.folga -= D ? 0 : dt; let m: Modo = n === 3 ? this.tFase > this.R.aviso ? 'arma' : 'cerca' : n === 2 ? 'apaga' : 'segue';
        if (this.modo === 'golpe') m = 'recua'; else if (n === 2 && this.modo === 'apaga' && this.folga <= 0) { m = 'bate'; this.bateu = false; this.folga = 1.5 + 1.1 * ((Math.sin(this.ph * 7.3) + 1) / 2); } // no Perigo ela esmurra a página de vez em quando
        if (m !== this.modo) { this.mode(m); if (m === 'arma') this.onArma(); }
      }
    } else this.end += dt;
    this.vd += ((this.gap - this.dist) * 20 - this.vd * 9) * dt; this.dist += this.vd * dt;
    this.danger += (clamp((this.R.limites[1] - this.dist) / (this.R.limites[1] - 60)) - this.danger) * (1 - Math.exp(-dt * 5));

    // Alvo do movimento: vai e volta na diagonal, como uma mão apagando o papel
    const r = RUB[this.fase], fim = this.end >= 0, k = 1 - Math.exp(-dt * 5), bote = this.modo === 'bote', recua = this.modo === 'recua', arma = !fim && this.modo === 'arma', golpe = !fim && this.modo === 'golpe', hes = !fim && this.modo === 'hesita', bate = !fim && this.modo === 'bate', T = this.tModo;
    this.f += ((fim ? 2.7 : bote ? 1.1 : arma || golpe ? .5 : hes || bate ? .35 : recua ? .9 : r[0]) - this.f) * k; this.ay += ((bote ? 22 : arma || golpe || hes || bate ? 6 : recua ? 26 : r[1]) - this.ay) * k; this.ax += ((bote || arma || golpe || hes || bate ? 4 : r[2]) - this.ax) * k;
    this.lean += ((fim ? 12 : bote ? 26 : arma ? 34 : golpe ? T < .13 ? 40 : -4 : bate ? T < .3 ? 30 : 2 : hes ? -16 : recua ? -12 : r[3]) - this.lean) * (1 - Math.exp(-dt * 8));
    const s0 = Math.cos(this.ph); this.ph += this.f * 2 * Math.PI * dt; const s = Math.sin(this.ph); if (s0 * Math.cos(this.ph) < 0) this.onRub(fim ? 1 : .15 + .85 * this.danger);
    this.ov += (-this.off * 90 - this.ov * 13) * dt; this.off += this.ov * dt; this.base += ((p.st === 'fall' ? p.floor.y : p.y) + 62 - this.base) * (1 - Math.exp(-dt * 6));
    let tx = p.x - this.lag - this.seen(this.dist) + this.off - this.ax * (1 - s), ty = this.base + this.ay * s + 14 * Math.sin(this.ph * .27), w = 22 + 5 * this.f;
    // Ergue-se antes de bater, e desce de uma vez: o tempo parado no alto é o aviso
    const alvo = arma ? 74 + 6 * Math.sin(T * 5) : golpe && T < .13 ? 96 : bate && T < .3 ? 58 : 0; this.alto += (alvo - this.alto) * (1 - Math.exp(-dt * (alvo ? 9 : 34))); ty += this.alto;
    this.sombra += ((arma ? 1 : golpe && T < .2 ? 1 : 0) - this.sombra) * (1 - Math.exp(-dt * (arma ? 4 : 12)));
    if (arma) tx += 26 + 2.4 * Math.sin(T * 71); if (hes) tx -= 34; if (bote || arma) w += 5;
    if (golpe) { w = 40; tx = this.gx + (T > .5 ? Math.sin(T * 46) * 4 : 0); ty = this.base + (T < .13 ? 96 : -14); }
    if (!this.bateu && ((golpe && T > .2) || (bate && T > .4))) { this.bateu = true; this.squash = 1; this.onPancada(golpe ? 1 : .4); }
    if (fim) { const e = this.end; w = 34; tx = p.x - 62 + 112 * s; ty = p.y + 104 - 46 * clamp((e - .4) / .8) + 16 * s; if (e < .34) { tx = p.x - 96; ty = p.y + 82; } if (e > 1.72) { tx = p.x - 60 - 520 * (e - 1.72); ty = p.y + 90 + 260 * (e - 1.72); w = 14; } }
    // Corpo com massa: mola levemente solta em posição, inclinação e achatamento. O referencial anda junto com o corredor.
    if (dx > 0 && dx < 20 && !fim && !golpe) this.x += dx; const ox = this.vx, oy = this.vy;
    this.vx += ((tx - this.x) * w * w - this.vx * w * 1.5) * dt; this.x += this.vx * dt; this.vy += ((ty - this.y) * w * w - this.vy * w * 1.35) * dt; this.y += this.vy * dt;
    if (!fim) this.x = Math.min(this.x, p.x - 24); const acc = Math.hypot(this.vx - ox, this.vy - oy) / dt;
    this.vt += ((this.lean + clamp(this.vy * .022 + this.vx * .012, -17, 17) - this.tilt) * 260 - this.vt * 21) * dt; this.tilt += this.vt * dt;
    this.squash += (clamp(acc / 52000) - this.squash) * (1 - Math.exp(-dt * 16));
    this.wiped = Math.max(this.wiped, fim ? Math.min(p.x + 95, this.wiped + 330 * dt) : p.x - this.lag - this.seen(this.dist) - 6);
  }
}
