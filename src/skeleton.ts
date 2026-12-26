import { Gait, L, D, clamp, ease, ramp, lerp, frac, type Leg } from './gait';
import { subida, type Floor, type Level } from './level';
import type { Move } from './parkour';
import { REGRAS } from './regras';
import type { Golpe, Player, State } from './physics';
// Animação procedural em ÂNGULOS de junta: misturar poses nunca encolhe um osso nem vira um joelho ao contrário.
// A cinemática inversa só entra nos contatos (pé no chão, mão na caixa ou na parede), com peso que sobe e desce suavemente.
// Eixo y para cima. F = lado da frente, B = lado de trás.
export interface Pt { x: number; y: number }
export interface Rig { hip: Pt; mid: Pt; neck: Pt; head: Pt; armF: Pt[]; armB: Pt[]; legF: Pt[]; legB: Pt[]; planted: [boolean, boolean]; vira?: number; entre?: [number, number]; pins: (Pt & { w: number })[] }

// Canais: 0 quadril, 1 tronco, 2 cabeça, 3 braçoF, 4 cotoveloF, 5 braçoB, 6 cotoveloB, 7 coxaF, 8 joelhoF, 9 coxaB, 10 joelhoB, 11 péF, 12 péB, 13 coluna
type Ch = Float64Array; type Key = [number, Ch]; const N = 14;
const pose = (t: number, aF: number, eF: number, aB: number, eB: number, tF: number, kF: number, tB: number, kB: number, hy: number, curve = 0): Ch =>
  Float64Array.of(hy, t, t * .55, aF, eF, aB, eB, tF, kF, tB, kB, tF - kF - 8, tB - kB - 8, curve);
function mix(o: Ch, a: Ch, b: Ch, t: number) { for (let i = 0; i < N; i++) o[i] = a[i] + (b[i] - a[i]) * t; }
// Passa pelas poses-chave com velocidade contínua (Catmull-Rom), sem parar em cada uma
function keys(o: Ch, k: Key[], t: number) {
  let i = 0; while (i < k.length - 2 && t > k[i + 1][0]) i++;
  const [t0, a] = k[i], [t1, b] = k[i + 1], h = t1 - t0, s = clamp((t - t0) / h), s2 = s * s, s3 = s2 * s, p = k[i - 1], q = k[i + 2];
  for (let j = 0; j < N; j++) {
    const m0 = p ? (b[j] - p[1][j]) / (t1 - p[0]) * h : 0, m1 = q ? (q[1][j] - a[j]) / (q[0] - t0) * h : 0;
    o[j] = (2 * s3 - 3 * s2 + 1) * a[j] + (s3 - 2 * s2 + s) * m0 + (3 * s2 - 2 * s3) * b[j] + (s3 - s2) * m1;
  }
}
const SW = [3, 5, 4, 6, 7, 9, 8, 10, 11, 12];
function swapSides(o: Ch) { for (let i = 0; i < SW.length; i += 2) { const t = o[SW[i]]; o[SW[i]] = o[SW[i + 1]]; o[SW[i + 1]] = t; } }

const AIR: Key[] = [
  [0, pose(16, 112, 58, -44, 46, 74, 80, -30, 12, 49, -2)], [.3, pose(20, 100, 48, -58, 40, 78, 64, -40, 44, 50, 1)],
  [.6, pose(18, 78, 44, -46, 46, 64, 46, -22, 60, 49, 3)], [1, pose(9, 54, 52, 48, 46, 42, 24, 10, 38, 48, 1)]];
const TUCK = pose(44, 58, 76, 52, 80, 112, 126, 104, 120, 44, 8);
const V0 = pose(24, 60, 44, 40, 46, 36, 64, -26, 24, 0), V1 = pose(15, -34, 80, 40, 88, 42, 22, -12, 58, 0);
const KONG: Key[] = [
  [0, V0], [.34, pose(72, 14, 10, 6, 12, 14, 70, -30, 60, 0, 2)], [.52, pose(64, -6, 8, -14, 12, 90, 122, 76, 118, 0, 6)], [.74, pose(24, -40, 40, 16, 60, 82, 62, 48, 88, 0, 4)], [1, V1]];
const DASH: Key[] = [
  [0, V0], [.2, pose(4, 46, 44, 26, 52, 92, 126, 66, 128, 0, 3)], [.38, pose(-28, 0, 24, -14, 26, 104, 40, 104, 56, 0, 2)], [.56, pose(-50, -16, 8, -30, 8, 101, 8, 95, 10, 0, 2)], [.8, pose(-4, -34, 36, -24, 56, 74, 14, 54, 30, 0)], [1, V1]];
const SPEEDV: Key[] = [ // uma mão na caixa, pernas passando juntas de lado
  [0, V0], [.2, pose(44, 38, 26, -14, 50, 76, 96, -16, 58, 0, 1)], [.36, pose(62, 12, 8, -46, 40, 100, 56, 20, 112, 0, 2)], [.44, pose(64, 2, 6, -50, 44, 102, 48, 84, 126, 0, 3)], [.54, pose(58, -6, 8, -50, 48, 100, 46, 100, 66, 0, 3)], [.76, pose(26, -40, 42, 10, 66, 74, 40, 50, 80, 0, 2)], [1, V1]];
const LAZY: Key[] = [ // passa sentado: primeiro a mão de trás, depois a da frente
  [0, V0], [.2, pose(8, 56, 44, 12, 34, 82, 88, -8, 50, 0, 1)], [.36, pose(-18, 52, 44, -12, 12, 104, 36, 48, 122, 0, 2)], [.54, pose(-42, 30, 34, -22, 8, 100, 20, 103, 50, 0, 3)], [.76, pose(-12, -18, 18, 24, 56, 64, 16, 78, 48, 0, 2)], [1, V1]];
const VAULTS: Partial<Record<Move, [Key[], number]>> = { speed: [SPEEDV, 22], kong: [KONG, 21], lazy: [LAZY, 16], dash: [DASH, 13] };
const PRECISION: Key[] = [
  [0, AIR[0][1]], [.32, pose(24, 128, 28, 108, 30, 86, 92, 62, 100, 48, 4)], [.7, pose(14, 88, 26, 76, 30, 78, 52, 68, 60, 47, 4)], [1, pose(6, 58, 34, 46, 34, 40, 24, 32, 28, 47, 2)]];
// Long Leap, como no salto em distância: explode com um joelho alto, estica o corpo inteiro no ar, junta as pernas à frente para alcançar o chão
const LEAP: Key[] = [
  [0, pose(26, 148, 36, -72, 30, 104, 92, -52, 6, 50, -3)], [.16, pose(14, 158, 16, -96, 14, 92, 52, -58, 24, 51, -5)], [.4, pose(-4, 172, 10, 140, 18, 18, 58, -34, 66, 50, -7)], [.62, pose(12, 138, 14, 112, 20, 72, 60, 38, 82, 49, -1)],
  [.86, pose(40, 84, 12, 66, 18, 96, 30, 84, 40, 47, 6)], [1, pose(24, 34, 40, -30, 44, 58, 26, 16, 44, 46, 4)]];
// Mola: corpo esticado para cima, depois recolhe para pousar. Dobra: salto aberto, longo. Barreira: uma perna na frente, sem mãos
const MOLA: Key[] = [[0, pose(4, 172, 12, 160, 16, 14, 18, -8, 26, 50, -2)], [.34, pose(2, 158, 26, 140, 30, 20, 30, 0, 44, 50, -1)], [.66, pose(16, 96, 40, 70, 44, 66, 70, 34, 86, 48, 3)], [1, pose(10, 56, 48, 40, 46, 42, 26, 14, 36, 48, 1)]];
const DOBRA: Key[] = [[0, pose(22, 128, 30, -58, 34, 82, 60, -44, 16, 49, -3)], [.3, pose(26, 122, 14, -84, 18, 88, 14, -66, 22, 50, -4)], [.62, pose(20, 104, 22, -70, 26, 78, 20, -48, 40, 50, -1)], [1, pose(9, 54, 52, 48, 46, 42, 24, 10, 38, 48, 1)]];
const BARREIRA: Key[] = [[0, pose(20, 96, 50, -48, 50, 88, 72, -30, 20, 48, 0)], [.35, pose(32, 88, 32, -56, 44, 96, 26, -34, 96, 50, 2)], [.65, pose(28, 66, 40, -30, 50, 70, 24, 38, 118, 49, 3)], [1, AIR[3][1]]];
const STICK = pose(28, 60, 32, 44, 36, 30, 44, 26, 48, 38, 5), SLIDE = pose(-60, 30, 46, -46, 16, 86, 8, 74, 70, 16, -5), ROLL = pose(64, 66, 88, 60, 94, 122, 134, 114, 128, 21, 9);
const MANTLE: Key[] = [[0, pose(24, 34, 44, 26, 50, 62, 92, -6, 26, 45, 3)], [.45, pose(52, 12, 20, 4, 26, 104, 110, -16, 30, 41, 5)], [1, pose(20, -22, 78, 38, 86, 34, 26, -22, 30, 46)]];
const IDLE = pose(1, -26, 74, 8, 22, 11, 6, -9, 6, 47, 0);
const FALL = pose(-14, 140, 30, 112, 44, 50, 46, -20, 54, 48), SPAWN = pose(3, 14, 26, -10, 26, 8, 12, -8, 8, 46.6);

// Cenário: chão, caixas e paredes. Busca binária, sem criar objetos.
export function floorAt(lv: Level, x: number): Floor | null {
  const F = lv.floors; let a = 0, b = F.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (F[m].x0 <= x) a = m; else b = m - 1; } return x >= F[a].x0 && x < F[a].x1 ? F[a] : null;
}
export function boxNear(lv: Level, x: number, r: number) {
  const B = lv.boxes; let a = 0, b = B.length - 1; while (a < b) { const m = (a + b) >> 1; if (B[m].x1 + r < x) a = m + 1; else b = m; } const o = B[a]; return o && !o.hit && x > o.x0 - r && x < o.x1 + r ? o : null;
}
export function topAt(lv: Level, x: number) { const o = boxNear(lv, x, 0), f = floorAt(lv, x); return o ? o.y + o.h : f ? f.rampa || f.desce ? f.y + subida(f, x) : f.y : -1e9; }
// Altura mínima para os pés, com rampas antes e depois de cada caixa ou degrau: o pé desvia numa curva, não num salto
const EDGE = 24;
function clear(lv: Level, x: number, fi: number) {
  const f = floorAt(lv, x); let y = f ? f.rampa || f.desce ? f.y + subida(f, x) : f.y : -1e9; const o = boxNear(lv, x, EDGE);
  if (o && x > o.x0 - 1) y = Math.max(y, o.y + o.h * (x > o.x1 ? 1 - ramp(x, o.x1 + 2, o.x1 + EDGE) : 1));
  const p = lv.floors[fi - 1]; if (p && f === lv.floors[fi] && p.x1 === f.x0 && p.y > f.y && x < p.x1 + 6) y = p.y;
  return y;
}

// Reações às batidas: cada uma cai e levanta do seu jeito
const PE = pose(16, -20, 84, 26, 88, 38, 36, -16, 40, 44);
const TOMBO: Record<Exclude<Golpe, 'canela'>, Key[]> = {
  peito: [[0, pose(24, 62, 50, 40, 60, 50, 40, -24, 30, 44)], [.1, pose(34, 74, 92, 66, 96, 44, 62, -6, 40, 40, 5)], [.3, pose(-24, 74, 40, 52, 46, 40, 14, -16, 24, 43, -4)], [.62, pose(42, 26, 96, 18, 100, 30, 52, -6, 34, 40, 6)], [1, PE]],
  barriga: [[0, pose(30, 70, 30, 50, 34, 20, 50, -34, 40, 43)], [.18, pose(66, 124, 14, 108, 20, -34, 26, -62, 24, 28)], [.32, pose(86, 100, 8, 92, 14, -82, 4, -76, 18, 9, -2)], [.6, pose(82, 88, 30, 70, 60, -78, 10, -72, 26, 10, -3)], [.8, pose(46, 24, 18, 6, 24, 84, 122, -48, 40, 27, 4)], [1, PE]],
  testa: [[0, pose(6, 60, 50, 30, 50, 60, 20, 20, 30, 44)], [.14, pose(-46, 128, 24, 104, 30, 84, 14, 62, 20, 34, -4)], [.3, pose(-84, 60, 30, -120, 20, 94, 20, 82, 26, 9, 2)], [.56, pose(-76, 64, 50, -70, 30, 128, 96, 112, 84, 9, 2)], [.8, pose(16, 30, 30, -34, 14, 96, 116, 62, 112, 21, 5)], [1, PE]],
  pes: [[0, pose(-52, 40, 44, -40, 20, 88, 22, 78, 66, 16, -4)], [.16, pose(-8, 84, 34, 62, 40, 116, 116, 104, 112, 17, 4)], [.42, pose(34, 58, 50, 44, 58, 112, 130, 100, 126, 16, 8)], [.74, pose(38, 14, 36, 2, 40, 92, 104, 14, 88, 28, 5)], [1, PE]],
  duro: [[0, pose(20, 90, 34, -70, 30, 40, 50, 14, 46, 38)], [.1, pose(56, 40, 14, 22, 18, 112, 134, 96, 130, 15, 9)], [.42, pose(48, 30, 20, 14, 22, 100, 118, 4, 96, 20, 8)], [.72, pose(34, 6, 44, -4, 50, 84, 92, -10, 74, 30, 4)], [1, PE]],
};
// Laboratório 2.0. Alcançar o grampo; e o voo depois de soltar: sai com os pés na frente, recolhe e se abre para pousar
const ALCANCA: Key[] = [[0, pose(18, 104, 50, -40, 48, 78, 84, -32, 14, 49, -2)], [.45, pose(14, 138, 26, 96, 34, 58, 66, -36, 42, 48, -2)], [1, pose(24, 146, 10, 134, 14, 8, 44, -30, 58, 46, -4)]];
const LACHE: Key[] = [[0, pose(-34, 158, 14, 146, 18, 88, 16, 74, 26, 46, -4)], [.22, pose(-14, 142, 18, 128, 22, 98, 40, 84, 56, 46, 0)], [.5, pose(12, 104, 26, 60, 34, 82, 62, 44, 84, 47, 4)], [.78, pose(14, 74, 36, -20, 46, 58, 34, 4, 58, 48, 3)], [1, AIR[3][1]]];
// Salto entre Paredes. Tudo pensado de frente para a parede: quem vira de lado é o corpo inteiro (Rig.vira). Empurra, recolhe no giro, alcança
const APOIO = pose(10, 82, 50, -34, 58, 84, 92, 46, 78, 46, 3), AGARRA = pose(2, 104, 40, 92, 48, 72, 70, 34, 50, 46, 1);
const QUICA: Key[] = [[0, pose(-6, 96, 40, -70, 40, 74, 34, 40, 40, 46, -3)], [.22, pose(-12, 150, 20, 40, 40, 46, 22, 2, 34, 48, -5)], [.52, pose(6, 138, 44, 84, 56, 66, 92, 30, 98, 48, 3)], [.8, pose(4, 106, 40, 12, 60, 98, 78, 58, 66, 47, 2)], [1, APOIO]];
const CHEGA: Key[] = [[0, pose(16, 112, 58, -44, 46, 74, 80, -30, 12, 49, -2)], [.55, pose(8, 116, 40, -20, 56, 96, 84, 10, 52, 49, 1)], [1, APOIO]];
const GROUND: Partial<Record<State, 1>> = { run: 1, stumble: 1, prep: 1 };
const RATE: Partial<Record<State, number>> = { air: 19, vault: 20, slide: 21, roll: 24, climb: 20, stumble: 17, run: 15, slam: 30, wall: 12, salva: 26, hang: 22, prep: 24, stick: 22, fall: 14, balanco: 19, descida: 15, quica: 26, apoio: 24 };
const pt = (): Pt => ({ x: 0, y: 0 });

export class Animator {
  phase = 0; rot = 0; readonly gait = new Gait();
  readonly rig: Rig = { hip: pt(), mid: pt(), neck: pt(), head: pt(), armF: [pt(), pt(), pt()], armB: [pt(), pt(), pt()], legF: [pt(), pt(), pt(), pt()], legB: [pt(), pt(), pt(), pt()], planted: [false, false], pins: [0, 1, 2, 3].map(() => ({ x: 0, y: 0, w: 0 })) };
  private T: Ch = SPAWN.slice(); private Q: Ch = SPAWN.slice(); private tmp: Ch = new Float64Array(N);
  private out: Ch = SPAWN.slice(); private vel: Ch = new Float64Array(N); private off: Ch = new Float64Array(N); private ov: Ch = new Float64Array(N);
  private st: State = 'run'; private serial = -1; private landed = 0; private px = NaN; private v0 = 0; private acc = 0;
  private residual = 0; private resT = 1; private hipX = 0; private hx = 0; private hv = 0;
  private lock = [0, 0]; private lift = [0, 0]; private stance = [false, false]; private swap = false; private pushT = 1; private pe = true; private y0 = 0; private low = [0, 0];
  private c = 0; private cv = 0; private lean = 12; private lv2 = 0; // molas: flexão das pernas e tronco
  private vira = 1; private medo = 0; private esforco = 0; private lg: Leg = { thigh: 0, knee: 0, foot: 0, toeX: 0, toeY: 0 };

  desloca(d: number) { this.px -= d; this.hipX -= d; this.lock[0] -= d; this.lock[1] -= d; }
  // p é o jogador já interpolado entre dois passos da física; medo vai de 0 a 1 conforme a borracha chega perto
  update(p: Player, dt: number, medo = 0): Rig {
    if (Number.isNaN(this.px)) { this.px = p.x; this.v0 = p.speed; this.hipX = p.x; }
    const dx = clamp(p.x - this.px, 0, 60), ground = !!GROUND[p.st] && (p.st !== 'stumble' || p.golpe === 'canela'), was = this.pe, changed = p.serial !== this.serial, prev = this.st, T = this.T, Q = this.Q; this.px = p.x; this.pushT += dt;
    this.pe = ground; const fast = clamp((p.speed - 330) / 122); const I = p.imp, es = I.e; this.gait.set(p.speed, fast + .8 * es, 120 * es);

    if (changed) {
      if (was && !ground) { this.swap = p.st === 'air' && this.out[7] < this.out[9]; this.pushT = p.st === 'air' && prev === 'prep' && this.stance[this.swap ? 0 : 1] ? 0 : 1; }
      if (p.st === 'climb') { this.y0 = p.y; if (this.out[7] < this.out[9]) this.y0 += 40; }
      if (!was && ground) { // retoma a passada pelo pé que já está na posição certa
        const lead = this.out[7] >= this.out[9] ? 0 : .5; this.phase = prev === 'stick' ? this.gait.duty * .95 : lead; this.stance[0] = this.stance[1] = false; this.swap = false;
      }
      if (p.landed !== this.landed) { this.landed = p.landed; const i = p.impact; this.cv += i < 640 ? i * .72 : 460 + (i - 640) * 1.5; } // queda alta dobra muito mais que um pulinho
      if (p.st === 'stumble') { this.cv += 260; this.lv2 += 330; } if (p.st === 'slam') this.cv += 260;
      this.residual = frac((this.rot + 180) / 360) * 360 - 180; this.resT = 0; this.st = p.st; this.serial = p.serial;
    }
    if (ground) this.phase += dx / this.gait.cycle;

    if (dt > 0) { const a = clamp((p.speed - this.v0) / dt, -900, 900); this.acc += (a - this.acc) * (1 - Math.exp(-dt * 14)); } this.v0 = p.speed;
    const prep = p.st === 'prep', leanT = 18 + 12 * fast + this.acc * .02 + this.c * .7 + (prep ? 9 : 0) + 17 * es + 19 * I.prep, n = Math.max(1, Math.ceil(dt * 240)), h = dt / n;
    for (let i = 0; i < n; i++) {
      this.cv += ((prep ? (p.move === 'longleap' ? 21 : 13) - this.c : 11 * I.prep - this.c) * (prep ? 1500 : 330) - this.cv * (prep ? 60 : 27)) * h; this.c = clamp(this.c + this.cv * h, -2, 24);
      this.lv2 += ((leanT - this.lean) * 150 - this.lv2 * 20) * h; this.lean += this.lv2 * h;
    }
    if (p.st === 'air' || p.st === 'vault' || p.st === 'climb') { this.c *= Math.exp(-dt * 18); this.cv = 0; }

    this.medo = medo; this.esforco = es; this.target(p, fast); let rot = 0;
    if (es > .01 && ground) { const q = Math.sin(this.phase * 4 * Math.PI); T[2] -= (13 + 4 * q) * es; T[3] += 6 * es; T[4] += 4 * es; T[6] += 4 * es; } if (I.prep > .01 && ground) { T[2] -= 30 * I.prep; T[4] += 16 * I.prep; T[6] += 16 * I.prep; } // no limite, o queixo sobe e a cabeça sacode
    if (medo > .01 && ground && !es) { const olha = ramp(Math.sin((p.x + p.base) * .0085), .55, .85) * medo; T[2] -= 30 * olha; T[1] += 5 * medo; T[4] += 9 * medo; T[6] += 9 * medo; } // corre mais fechado e dá olhadas para trás
    if (p.st === 'air' && p.trick) rot = 360 * ease(clamp((p.t - .04) / .56));
    if (p.st === 'fall') rot = 205 * ease(clamp((p.t - .1) / .75));
    if (p.st === 'roll') { const f = clamp(p.t / p.dur); rot = 360 * (f * 1.35 - .35 * f * f * f); }

    // Transição por inércia: a pose anterior continua com a velocidade que tinha e se dissolve na nova
    if (changed) for (let i = 0; i < N; i++) { this.off[i] = this.out[i] - T[i]; this.ov[i] = clamp(this.vel[i], -700, 700) * .55; }
    for (let i = 0; i < 2; i++) { // ao soltar o pé do chão, o balanço começa exatamente de onde ele estava
      const on = p.st === 'stick' || (ground && frac(this.phase + i * .5) < this.gait.duty); if (on || !this.stance[i]) continue; this.stance[i] = false;
      if (ground && !changed) for (const j of [7 + i * 2, 8 + i * 2, 11 + i]) { this.off[j] = this.out[j] - T[j]; this.ov[j] = 0; }
    }
    const w = RATE[p.st] ?? 18, e = Math.exp(-w * dt);
    for (let i = 0; i < N; i++) { const j = this.ov[i] + this.off[i] * w; this.off[i] = (this.off[i] + j * dt) * e; this.ov[i] = (this.ov[i] - j * w * dt) * e; Q[i] = T[i] + this.off[i]; }
    this.resT += dt; this.rot = rot + this.residual * (1 - ease(clamp(this.resT / .16)));
    { const q = p.tt, s = p.st, k = (a: number, b: number, t: number) => -Math.cos(Math.PI * ease(ramp(t, a, b))); this.rig.entre = q ? [q.o.x0 - REGRAS.paredes.vao, s === 'air' ? 1e9 : q.o.x0] : s === 'wall' || s === 'slam' ? [-1e9, p.floor.x1] : undefined; if (!q) this.vira = 1; else if (s === 'apoio') this.vira = q.lado; else if (s === 'quica') { const u = p.t / q.t; if (q.n === 1 && !q.cai) this.vira = 1; else if (q.cai) this.vira = q.lado > 0 ? 1 : k(0, .7, u); else this.vira = q.lado * k(.14, .62, u); } else if (s === 'air') this.vira = k(.02, .2, p.t); else if (s !== 'caught') this.vira = 1; }
    this.solve(p, ground, changed, dt); return this.rig;
  }

  private run(o: Ch, fast: number) {
    const g = this.gait, ph = this.phase, l = this.lg, c = this.c; o[0] = g.hip(ph) - c;
    g.leg(ph, 0, l); o[7] = l.thigh; o[8] = l.knee; o[11] = l.foot; g.leg(ph, .5, l); o[9] = l.thigh; o[10] = l.knee; o[12] = l.foot;
    // braços: opostos às pernas, cotovelo fecha na frente e abre atrás; ao pousar, abrem e descem para equilibrar
    const s = Math.cos((ph - .84) * 2 * Math.PI), amp = 42 + 15 * fast + 20 * this.esforco;
    o[3] = -3 - amp * s + c * .8; o[4] = 90 - 17 * s - c * 1.2; o[5] = -3 + amp * s - c * .8; o[6] = 90 + 17 * s - c * 1.2;
    o[1] = this.lean + 1.4 * Math.sin(ph * 4 * Math.PI - 1); o[2] = this.lean * .4 + c * .4; o[13] = 1.5 + c * .3 - this.acc * .004;
  }

  private target(p: Player, fast: number) {
    const o = this.T;
    switch (p.st) {
      case 'run': this.run(o, fast); return;
      case 'idle': { // em pé, respirando, com uma olhada de vez em quando: só aparece na personalização
        o.set(IDLE); const b = Math.sin(p.t * 2.3), v = ramp(Math.sin(p.t * .9 - 1), .5, .95); o[0] += b * .5; o[1] += b * 1.1; o[2] -= 16 * v; o[3] += b * 2.2; o[5] -= b * 2.2; return; }
      case 'prep': this.run(o, fast); o[3] = lerp(o[3], -50, .7); o[4] = 40; o[5] = lerp(o[5], -44, .7); o[6] = 46; return;
      case 'stumble': {
        if (p.golpe !== 'canela') { keys(o, TOMBO[p.golpe], clamp(p.t / p.dur)); return; }
        this.run(o, fast); const k = 1 - ramp(p.t / p.dur, .4, 1), q = p.t * 13; o[1] += 20 * k; o[2] += 6 * k; // braços abrem e giram para recuperar o equilíbrio
        o[3] = lerp(o[3], 70 + 62 * Math.sin(q), k); o[4] = lerp(o[4], 34, k); o[5] = lerp(o[5], -52 + 58 * Math.sin(q + 2), k); o[6] = lerp(o[6], 34, k); return;
      }
      case 'air': {
        if (p.move === 'grampo') { if (p.pega) keys(o, ALCANCA, clamp(1 - (p.pega.x - p.x) / Math.max(60, p.pega.x - p.pega.o.x0 + 60))); else keys(o, LACHE, clamp((p.v0 - p.vy) / (2 * p.v0))); if (p.trick) mix(o, o, TUCK, Math.sin(Math.PI * clamp((p.t - .04) / .56)) ** .8 * .9); return; }
        keys(o, p.move === 'longleap' ? LEAP : p.move === 'precision' ? PRECISION : p.move === 'mola' ? MOLA : p.move === 'dobra' ? DOBRA : p.move === 'barreira' ? BARREIRA : AIR, p.move === 'longleap' ? clamp(p.t / p.salto.voo) : clamp((p.v0 - p.vy) / (2 * p.v0))); if (this.swap) swapSides(o);
        const k = p.move === 'longleap' ? 0 : ramp(-p.vy, 480, 860); o[3] += 44 * k; o[5] += 62 * k; o[1] -= 5 * k; // queda longa levanta os braços
        const wl = p.lv.floors[p.fi + 1]; if (wl && wl.x0 === p.floor.x1 && wl.y > p.y && p.move !== 'mola' && !p.tt) mix(o, o, POSES.wall, ramp(p.x, wl.x0 - 105, wl.x0 - 22)); // prepara pernas e braços para receber a parede
        const tuck = p.trick ? Math.sin(Math.PI * clamp((p.t - .04) / .56)) ** .8 : p.rollAge >= 0 ? ramp(p.rollAge, 0, .24) * .62 : 0; if (tuck) mix(o, o, TUCK, tuck); return;
      }
      case 'vault': {
        const [k, above] = VAULTS[p.move] ?? [KONG, 21], b = p.cur!, u = p.u, top = b.h + above; keys(o, k, u);
        const s = u < .34 ? ramp(u, 0, p.move === 'dash' ? .28 : .34) : u > .64 ? 1 - ramp(u, .64, 1) : 1; o[0] = lerp(46.4, top + 3 * Math.sin(Math.PI * clamp((u - .3) / .45)), s) - (p.y - b.y); return;
      }
      case 'balanco': { // o corpo inteiro é o pêndulo: os braços puxam para o grampo, as pernas ficam para trás na descida e chutam para a frente na subida
        const b = p.bal; o.set(FALL); if (!b) return; const a = Math.atan2(p.x - b.x, b.y - p.y - 46) / D, s = (clamp(b.w / 3, -1, 1) + 1) / 2, f = lerp(lerp(26, -14, ramp(b.a, -.5, .5)), lerp(-34, 46, ramp(b.a, -.6, .7)), s), k = lerp(30, lerp(58, 14, ramp(b.a, -.5, .55)), s), nx = 35 * Math.sin(-a * D), ny = 46 + 35 * Math.cos(a * D);
        o[0] = 46; o[1] = -a - 3 * (2 * s - 1); o[2] = -a * .4 + 16; o[13] = -5 * (2 * s - 1); this.armTo(o, 0, b.x + 6 - p.x - nx, b.y - p.y - ny); this.armTo(o, 1, b.x - 6 - p.x - nx, b.y - p.y - ny);
        o[7] = a + f; o[8] = k; o[9] = a + f * .72 - 9; o[10] = k + 14; o[11] = o[7] - o[8] - 48; o[12] = o[9] - o[10] - 48; return;
      }
      case 'descida': { // surfa a folha agachado: um pé na frente, outro atrás, o braço de trás solto para equilibrar
        const f = p.floor, g = (x: number) => subida(f, p.x + x) - subida(f, p.x), s = Math.atan2(g(-12) - g(12), 24) / D, v = clamp((p.speed - 335) / 300), q = Math.sin(p.t * 11) * (1 - v * .4), h = 31 - 5 * v; o.set(SLIDE);
        o[0] = h - this.c * .5; o[1] = s * .75 + 24 + 9 * v + 1.5 * q; o[2] = -6 - s * .3; o[3] = 62 - s * .5 + 7 * q; o[4] = 24; o[5] = -88 - 22 * v - 9 * q; o[6] = 22 + 6 * q; o[7] = 60; o[9] = 10; o[13] = 5;
        this.legTo(o, 0, 25, g(25) - h + 7); this.legTo(o, 1, -17, g(-17) - h + 8); o[11] = -s; o[12] = -s - 12; return;
      }
      case 'quica': { const q = p.tt!, u = clamp(p.t / q.t); if (q.cai) { o.set(FALL); o[1] = -6; return; } keys(o, q.n === 1 ? CHEGA : QUICA, u); return; }
      case 'apoio': { // encolhe com a pancada, arma o próximo salto; se demora, agarra com as duas mãos e escorrega
        const t = p.t, k = ramp(t, REGRAS.paredes.firme, REGRAS.paredes.firme + .16), z = Math.sin(t * 46) * k; mix(o, APOIO, AGARRA, k); o[1] += 7 * Math.exp(-t * 13) - 22 * k * ramp(this.medo, .2, .7) + z; o[2] -= 30 * k * ramp(this.medo, .2, .7); o[3] += 2 * z; o[5] -= 3 * z - 26 * ramp(t, .02, .2) * (1 - k) * -1; return;
      }
      case 'slide': o.set(SLIDE); return;
      case 'roll': { const f = clamp(p.t / p.dur); o.set(ROLL); if (f > .62) { this.run(this.tmp, fast); mix(o, o, this.tmp, ramp(f, .62, 1)); } return; }
      case 'climb': {
        const top = p.lv.floors[p.fi + 1].y, run = p.move === 'wallrun', g = clamp((p.y + 46 - top + 26) / 34), wx = run ? 24 : 18, len = run ? 104 : 78, du = run ? .32 : .4, climbing = p.y - this.y0;
        if (run) { const k = ease(clamp(p.u / .6)), s = Math.sin(climbing / len * 2 * Math.PI); o[0] = 46; o[1] = lerp(-8, 24, k); o[2] = 4; o[3] = lerp(70, 128, k) + 14 * s; o[4] = lerp(70, 30, k); o[5] = lerp(20, -24, k) - 22 * s; o[6] = 70; o[13] = -1; }
        else { o[0] = 46 - 10 * g; o[1] = 5 + 45 * g; o[2] = -8 + 20 * g; o[3] = 90; o[5] = 80; this.armTo(o, 0, 13 + 6 * g, 28 - 55 * g); this.armTo(o, 1, 9 + 4 * g, 29 - 56 * g); o[13] = -1 + 4 * g; }
        o[7] = 60; o[9] = 20;
        for (let i = 0; i < 2; i++) { // passos na parede: o apoio desce na mesma medida em que o corpo sobe, e o balanço volta em curva
          const q = frac(climbing / len + i * .5), y0 = -11, y1 = y0 - len * du, s = clamp((q - du) / (1 - du)), m = -len * (1 - du), s2 = s * s, s3 = s2 * s;
          const y = q < du ? y0 - len * q : (2 * s3 - 3 * s2 + 1) * y1 + (s3 - 2 * s2 + s) * m * .5 + (3 * s2 - 2 * s3) * y0 + (s3 - s2) * m * .5, out = Math.sin(Math.PI * s) ** 2; this.legTo(o, i, wx - (run ? 16 : 10) * out, Math.max(-44, y)); o[11 + i] = lerp(64, 26, out);
        }
        const over = ramp(p.u, .46, .76); if (over > 0) { keys(this.tmp, MANTLE, (p.u - .62) / .38); mix(o, o, this.tmp, over); } return;
      }
      case 'stick': o.set(STICK); o[0] -= this.c; o[1] += this.c; return;
      case 'slam': { const k = Math.exp(-p.t * 9) * Math.sin(p.t * 21 + .5) * 1.7; mix(o, POSES.slamA, POSES.slamB, k); o[0] -= this.c * .5; return; } // espreme contra a parede e volta
      case 'wall': { // mãos na parede, ofegante, olhando para trás quando a borracha chega
        const f = Math.sin(p.t * 7.5); o.set(POSES.slamA); o[1] = 25 + 2.5 * f; o[2] = 24 - 58 * ramp(this.medo, .15, .7) * ramp(Math.sin(p.t * 3.2), -.1, .4); o[0] = 43 + 1.2 * f; o[13] = 4 + f; return;
      }
      case 'caught': { // puxado para trás, ainda tenta correr
        const t = p.t, k = Math.exp(-2.2 * t), q = Math.sin(t * 19), z = ramp(t, 0, .3); o.set(FALL); o[0] = 45 - 5 * z; o[1] = lerp(26, -20, z) + 5 * k * q; o[2] = lerp(12, 8, z);
        o[3] = 96 + 34 * k * q; o[4] = 24; o[5] = 74 - 40 * k * q; o[6] = 30; o[7] = 34 + 34 * k * q; o[8] = 40 + 22 * k * q; o[9] = 6 - 34 * k * q; o[10] = 34 - 20 * k * q; o[11] = o[7] - o[8] - 4; o[12] = o[9] - o[10] - 4; return;
      }
      case 'salva': { const u = ramp(p.u, 0, 1); o.set(FALL); o[0] = 46; o[1] = lerp(48, 6, u); o[2] = -14; this.armTo(o, 0, lerp(34, 13, u), lerp(16, 40, u)); this.armTo(o, 1, lerp(30, 10, u), lerp(20, 41, u)); o[7] = lerp(52, 24, u); o[8] = lerp(70, 40, u); o[9] = lerp(-46, -8, u); o[10] = lerp(20, 30, u); return; } // se joga inteiro, braços na frente
      case 'hang': { // pendurado pelas mãos: balança com o embalo, pedala e olha para trás
        const t = p.t, b = Math.exp(-t * 2.6) * Math.sin(t * 9 + .6), q = Math.sin(t * 11); o.set(FALL); o[0] = 46; o[1] = 3 - 9 * b; o[2] = -12 - 40 * ramp(this.medo, .3, .8) * ramp(Math.sin(t * 5), 0, .5); this.armTo(o, 0, 13, 41); this.armTo(o, 1, 9, 42);
        o[7] = 16 + 24 * b + 17 * q; o[8] = 26 + 20 * q; o[9] = 4 + 24 * b - 17 * q; o[10] = 26 - 20 * q; o[11] = o[7] - o[8] + 30; o[12] = o[9] - o[10] + 30; o[13] = 3; return;
      }
      case 'fall': o.set(FALL); o[1] = lerp(34, 6, ramp(p.t, .05, .3)); for (let i = 3; i < 11; i++) o[i] += Math.sin(p.t * 17 + i * 2) * 16; return;
      default: o.set(SPAWN);
    }
  }

  // Ângulos que levam o tornozelo (ou a mão) até um ponto relativo ao quadril (ou ombro), no referencial do corpo
  private legTo(o: Ch, i: number, x: number, y: number, w = 1) {
    const half = Math.acos(clamp(Math.hypot(x, y), 9, 47.8) / 48) / D, j = 7 + i * 2; let a = Math.atan2(x, -y) / D + half; a += 360 * Math.round((o[j] - a) / 360); o[j] += (a - o[j]) * w; o[j + 1] += (2 * half - o[j + 1]) * w;
  }
  private armTo(o: Ch, i: number, x: number, y: number, w = 1) {
    const half = Math.acos(clamp(Math.hypot(x, y), 9, 33.7) / 34) / D, j = 3 + i * 2; let a = Math.atan2(x, -y) / D - half; a += 360 * Math.round((o[j] - a) / 360); o[j] += (a - o[j]) * w; o[j + 1] += (2 * half - o[j + 1]) * w;
  }

  private solve(p: Player, ground: boolean, changed: boolean, dt: number) {
    const Q = this.Q, r = this.rig, lv = p.lv, R = this.rot, sn = Math.sin(R * D), cs = Math.cos(R * D), hip = r.hip, neck = r.neck, st = p.st, legs = [r.legF, r.legB], arms = [r.armF, r.armB];
    const next = lv.floors[p.fi + 1], cur = lv.floors[p.fi], ahead = st === 'climb' ? null : boxNear(lv, p.x + 34, 44), wall = next && (st === 'climb' || st === 'hang' || st === 'salva' || (next.x0 === cur.x1 && next.y > cur.y && !ahead && !(st === 'air' && p.y >= next.y && p.x > next.x0 - 26))) ? next : null; // pendurado na beirada, a folha à frente é parede: a perna não sobe por dentro dela. Quem já passou por cima da beirada não tem mais parede, tem chão. Caixa logo à frente vem antes da parede
    // Quadril: gira em torno do centro do corpo e carrega o embalo horizontal quando o movimento muda
    let hx = p.x - 9 * sn, hy = p.y + Q[0] + 9 - 9 * cs; const near = st === 'air' && wall && p.y < wall.y ? ramp(p.x, wall.x0 - 95, wall.x0 - 16) : 0; hx -= (p.move === 'wallrun' ? 15 : 9) * (st === 'climb' ? 1 - ramp(p.u, .62, .92) : st === 'wall' ? 2.8 : near);
    if (changed) { this.hx = clamp(this.hipX - hx, -26, 26); this.hv = 0; } { const j = this.hv + this.hx * 17, e = Math.exp(-17 * dt); this.hx = (this.hx + j * dt) * e; this.hv = (this.hv - j * 17 * dt) * e; } hx += this.hx;
    const sw = ground || st === 'vault' ? Math.cos(this.phase * 2 * Math.PI) * 3.2 : 0; // ombros e quadril giram em sentidos opostos

    const torso = () => { const a = (Q[1] + R) * D, b = (Q[2] + R) * D; hip.x = hx; hip.y = hy; neck.x = hx + Math.sin(a) * L.torso; neck.y = hy + Math.cos(a) * L.torso; r.head.x = neck.x + Math.sin(b) * L.head; r.head.y = neck.y + Math.cos(b) * L.head; };
    const fkLeg = (i: number) => { const l = legs[i], a = (Q[7 + i * 2] - R) * D, b = (Q[7 + i * 2] - Q[8 + i * 2] - R) * D, f = (Q[11 + i] - R) * D; l[0].x = hip.x + (i ? sw : -sw) * .6; l[0].y = hip.y; l[1].x = l[0].x + Math.sin(a) * L.leg; l[1].y = l[0].y - Math.cos(a) * L.leg; l[2].x = l[1].x + Math.sin(b) * L.leg; l[2].y = l[1].y - Math.cos(b) * L.leg; l[3].x = l[2].x + Math.cos(f) * L.foot; l[3].y = l[2].y + Math.sin(f) * L.foot; };
    const fkArm = (i: number) => { const l = arms[i], a = (Q[3 + i * 2] - R) * D, b = (Q[3 + i * 2] + Q[4 + i * 2] - R) * D; l[0].x = neck.x + (i ? -sw : sw); l[0].y = neck.y; l[1].x = l[0].x + Math.sin(a) * L.arm; l[1].y = l[0].y - Math.cos(a) * L.arm; l[2].x = l[1].x + Math.sin(b) * L.arm; l[2].y = l[1].y - Math.cos(b) * L.arm; };
    const footTo = (i: number, x: number, y: number, w: number) => { const l = legs[i][0], dx = x - l.x, dy = y - l.y; this.legTo(Q, i, dx * cs - dy * sn, dy * cs + dx * sn, w); fkLeg(i); };
    const handTo = (i: number, x: number, y: number, w: number) => { const l = arms[i][0], dx = x - l.x, dy = y - l.y; this.armTo(Q, i, dx * cs - dy * sn, dy * cs + dx * sn, w); fkArm(i); };
    const pin = (i: number, x: number, y: number, w: number) => { const l = arms[i][0], k = w * (1 - ramp(Math.hypot(x - l.x, y - l.y), 34, 66)); if (k > .001) { handTo(i, x, y, k); const q = r.pins[i]; q.x = x; q.y = y; q.w = k; } };
    if (st === 'quica' || st === 'apoio') { // de frente para a face mais perto: a de onde saiu, até a metade do voo; depois, a de chegada
      const q = p.tt!, w = REGRAS.paredes, u = clamp(p.t / q.t), F = q.o.x0, B = F - w.vao, alvo = q.lado > 0 ? F : B, de = q.n === 1 || q.cai && q.lado > 0 ? F : q.lado > 0 ? B : F, tenta = st === 'quica', X = p.x + Math.abs((tenta && u < .5 && !q.cai ? de : alvo) - p.x), k = tenta ? 0 : ramp(p.t, w.firme, w.firme + .16);
      const c = tenta ? 0 : Math.exp(-p.t * 15) * Math.sin(Math.min(1, p.t * 14) * Math.PI) * 8, perto = tenta ? q.n === 1 ? ramp(u, .4, 1) : Math.max(1 - ramp(u, 0, .32), ramp(u, .68, 1)) : 1; hx = p.x - 9 * sn + (X - (35 - c - 5 * k) - p.x) * perto + (changed ? 0 : 0); if (changed) { this.hx = clamp(this.hipX - hx, -26, 26); this.hv = 0; } hx += this.hx; hx = Math.min(hx, X - 12); torso(); fkLeg(0); fkLeg(1); fkArm(0); fkArm(1); for (let i = 0; i < 4; i++) r.pins[i].w = 0; this.stance[0] = this.stance[1] = r.planted[0] = r.planted[1] = false;
      const pes = tenta ? q.cai ? 0 : q.n === 1 ? ramp(u, .8, 1) : Math.max(1 - ramp(u, .02, .2), ramp(u, .84, 1)) : 1; if (pes > .001) for (let i = 0; i < 2; i++) { const y = p.y + (i ? 11 : 33) - (tenta && u < .5 ? (p.y - (this.y0 || p.y)) * 1 : 0); footTo(i, X - 6, y, pes); Q[11 + i] = lerp(Q[11 + i], i ? 58 : 66, pes); fkLeg(i); const z = r.pins[2 + i]; z.x = X; z.y = y; z.w = pes; }
      if (!tenta) { this.y0 = p.y; pin(0, X - 3, neck.y + 4 + 8 * k, ramp(p.t, 0, .05)); if (k > .01) pin(1, X - 3, neck.y - 9, k); } else if (u > .5 && !q.cai) pin(0, X - 3, neck.y + 4, ramp(u, .86, 1));
      for (const l of [...legs, ...arms]) for (let j = 1; j < l.length; j++) if (l[j].x > X - 2) l[j].x = X - 2; r.head.x = Math.min(r.head.x, X - 12);
      this.fecha(p, hip, neck, R, cs, dt); return;
    }
    if (st === 'air' && p.tt && p.t < .11) { const l = REGRAS.paredes, X = p.x + Math.abs(p.x - (p.tt.o.x0 - l.vao)), k = 1 - ramp(p.t, .01, .11); torso(); fkLeg(0); fkLeg(1); if (this.vira < 0) for (let i = 0; i < 2; i++) footTo(i, X - 6, p.y + (i ? 11 : 33) - (p.y - this.y0), k); }
    const box = ahead, desnivel = (x: number) => cur.rampa || cur.desce ? subida(cur, x) - subida(cur, p.x) : 0; // na página dobrada, cada pé pisa na altura do seu ponto
    // Limite horizontal: parede à frente ou frente da caixa. Some aos poucos quando o membro passa da altura do topo.
    const wallX = (y: number, rad: number) => wall ? wall.x0 - rad + 70 * ramp(y, wall.y - 7, wall.y + 5) : box && hx < box.x0 + 30 ? box.x0 - rad + (ground ? 0 : 90 * ramp(y, box.y + box.h - 14, box.y + box.h + 3)) : 1e9;

    // Régua baixa: o tronco deita só o quanto falta para a cabeça passar
    const bar = lv.bars.length ? this.bar(lv, p.x) : null; torso();
    if (bar && st === 'slide') for (let k = 0; k < 4; k++) { const near = ramp(r.head.x, bar.x0 - 34, bar.x0 - 8) * (1 - ramp(r.head.x, bar.x1 + 8, bar.x1 + 34)), over = (r.head.y + 11.5 - bar.y - bar.h) * near; if (over < .1) break; Q[1] -= over * 1.7; torso(); }

    // Altura livre num ponto; quem ainda está abaixo do topo e na frente do obstáculo conta como do lado de fora
    const free = (x: number, y: number) => { const o = wall ?? box; if (o && x >= o.x0 - 1 && hx < o.x0 + 30) { const t = wall ? wall.y : box!.y + box!.h, k = ground ? 0 : ramp(y, t - 24, t - 5); if (y < t || ground) return k > 0 ? Math.max(clear(lv, o.x0 - 2, p.fi), y - 3 + (t + 3 - y) * k) : clear(lv, o.x0 - 2, p.fi); } return clear(lv, x, p.fi); };
    for (let i = 0; i < 4; i++) r.pins[i].w = 0;
    // Pés no chão
    fkLeg(0); fkLeg(1);
    for (let round = 0; round < (st === 'stick' ? 2 : 1); round++) for (let i = 0; i < 2; i++) {
      const g = this.gait, ph = frac(this.phase + i * .5), on = (ground && ph < g.duty) || st === 'stick'; if (!on) { if (!ground) this.stance[i] = false; continue; }
      const s = st === 'stick' ? 0 : ph / g.duty, toe = legs[i][3], ideal = st === 'stick' ? p.x + 17 + (i ? -5 : 5) : p.x + g.x0 - g.travel * s;
      if (!this.stance[i]) { this.stance[i] = true; this.lock[i] = Math.min(clamp(toe.x, ideal - 16, ideal + 14), ahead && hx < ahead.x0 + 30 ? ahead.x0 - 3 : wall ? wall.x0 - 3 : 1e9); this.lift[i] = Math.max(0, toe.y - p.y - 3); }
      if (!round) this.lift[i] *= Math.exp(-dt * 26); const a = Q[11 + i] = st === 'stick' ? -44 * ramp(p.t, .08, .2) : Math.max(-70, Q[11 + i]), y = p.y + 3 + desnivel(this.lock[i]) + this.lift[i] + Math.max(0, Math.sin(a * D) * L.foot);
      let ax = this.lock[i] - Math.cos(a * D) * L.foot; const ay = y - Math.sin(a * D) * L.foot, alto = Q[0] + p.y + 9 - 9 * cs - 10, pode = Math.sqrt(Math.max(0, 47.6 * 47.6 - Math.max(0, alto - ay) ** 2)), atras = legs[i][0].x - pode - ax; // pé que ficou para trás demais arrasta a ponta: antes, era o corpo inteiro que afundava até alcançá-lo
      if (atras > 0 && st !== 'stick') { ax += atras; this.lock[i] += atras; } const reach = Math.sqrt(Math.max(400, 47.6 * 47.6 - (ax - legs[i][0].x) ** 2)); if (hy > ay + reach) { hy = ay + reach; torso(); fkLeg(1 - i); fkLeg(i); }
      footTo(i, ax, ay, 1); const q = r.pins[2 + i]; q.x = this.lock[i]; q.y = p.y + desnivel(this.lock[i]); q.w = 1;
    }
    r.planted[0] = this.stance[0]; r.planted[1] = this.stance[1];
    // Impulso: o pé de trás ainda empurra o chão no começo do salto
    if (st === 'air' && this.pushT < .075) { const i = this.swap ? 0 : 1, a = -70, x = this.lock[i] - Math.cos(a * D) * L.foot; footTo(i, x, cur.y + 3 - Math.sin(a * D) * L.foot, 1 - ramp(this.pushT, .01, .075)); }
    if (st === 'climb' && p.u > .62) footTo(0, next.x0 + 13, next.y + 3, ramp(p.u, .66, .82)), Q[11] = lerp(Q[11], 0, ramp(p.u, .66, .82)), fkLeg(0);

    // Mãos: cada contato entra e sai com peso suave
    const hands = () => {
      fkArm(0); fkArm(1);
      if (st === 'vault' && p.cur) {
        const o = p.cur, u = p.u, y = o.y + o.h + 3, wd = o.x1 - o.x0, w = ramp(u, .1, .33) * (1 - ramp(u, .55, .78));
        if (p.move === 'speed') pin(0, o.x0 + wd * .5, y, w);
        else if (p.move === 'lazy') { pin(1, o.x0 + wd * .3, y, w); pin(0, o.x0 + wd * .75, y, ramp(u, .44, .56) * (1 - ramp(u, .64, .8))); }
        else if (p.move === 'dash') { const d = ramp(u, .3, .44) * (1 - ramp(u, .58, .76)); pin(0, o.x0 + wd * .55, y, d); pin(1, o.x0 + wd * .25, y, d); }
        else { pin(0, o.x0 + wd * .5 + 7, y, w); pin(1, o.x0 + wd * .5 - 6, y, w); }
      } else if (st === 'climb') { const w = ramp(p.t, 0, .1) * (1 - ramp(p.u, .72, .98)), run = p.move === 'wallrun'; pin(0, next.x0 + 14, next.y + 3, run ? w * ramp(p.u, .28, .62) : w); if (!run) pin(1, next.x0 + 6, next.y + 3, w); }
      else if (st === 'slam' || st === 'wall') { const w = st === 'wall' ? 1 : ramp(p.t, 0, .05); pin(0, next.x0 - 3, neck.y + 5, w); pin(1, next.x0 - 3, neck.y - 7, w); }
      else if (st === 'balanco' && p.bal) { const b = p.bal; pin(0, b.x + 6, b.y, 1); pin(1, b.x - 6, b.y, 1); }
      else if (st === 'air' && p.move === 'grampo') { const k = p.pega; if (k) { const o = k.o, w = ramp(p.x, k.x - 46, k.x - 4), x = o.x0 + REGRAS.grampo.apoio, y = o.y + REGRAS.grampo.altura; pin(0, x + 6, y, w); pin(1, x - 6, y, w); } }
      else if (st === 'slide') pin(1, hip.x - 29, p.y + 3, ramp(p.t, .03, .16));
    };
    hands();

    // Folga do cenário: pés contornam caixas e degraus, joelhos empurram o quadril só o necessário
    if (st === 'roll') {
      let low = 1e9; for (const l of [...legs, ...arms]) for (const a of l) low = Math.min(low, a.y - 3.5); low = Math.min(low, r.head.y - 11, neck.y - 5, hip.y - 5);
      const f = p.t / p.dur, w = ramp(p.t, 0, .05) * (1 - ramp(f, .72, 1)), gap = p.y - low; hy += gap > 0 ? gap : gap * w; torso(); fkLeg(0); fkLeg(1); fkArm(0); fkArm(1);
    } else for (let pass = 0; pass < 2; pass++) {
      let up = 0, back = 0;
      for (let i = 0; i < 2; i++) {
        const l = legs[i]; if (!this.stance[i]) {
          const an = l[2], y = pass ? this.low[i] : this.low[i] = Math.max(free(an.x, an.y), free(l[3].x, l[3].y)) + 3, x = Math.min(an.x, wallX(an.y, st === 'climb' ? 4 : wall ? 10 : 7)), low = st === 'fall' ? an.y : Math.max(an.y, y);
          if (low > an.y + .01 || x < an.x - .01) footTo(i, x, low, 1);
          const t = l[3].y; if (t < y && st !== 'fall') { Q[11 + i] = Math.asin(clamp((y - l[2].y) / L.foot, -1, 1)) / D + R; fkLeg(i); }
          if ((wall || box) && l[3].x > wallX(l[3].y, 2)) { Q[11 + i] = Math.max(Q[11 + i], Math.acos(clamp((wallX(l[3].y, 2) - l[2].x) / L.foot, 0, 1)) / D + R); fkLeg(i); }
        }
        const k = l[1]; if (st !== 'fall') up = Math.max(up, (free(k.x, k.y) + 4 - k.y) * (box ? ramp(k.x, box.x0 - 2, box.x0 + 14) : 1)); if (wall || (box && ground)) back = Math.max(back, k.x - wallX(k.y, 4));
      }
      if (wall) back = Math.max(back, r.head.x - wallX(r.head.y, 12)); up = Math.min(up, 30); back = Math.min(back, 24); if (up < .05 && back < .05) break;
      hy += up; hx -= back; torso(); fkLeg(0); fkLeg(1);
      for (let i = 0; i < 2; i++) if (this.stance[i]) { const a = Q[11 + i], y = p.y + 3 + desnivel(this.lock[i]) + this.lift[i] + Math.max(0, Math.sin(a * D) * L.foot); footTo(i, this.lock[i] - Math.cos(a * D) * L.foot, y - Math.sin(a * D) * L.foot, 1); }
      hands();
    }
    for (let i = 0; i < 2; i++) { // ponta do pé nunca entra na quina: aponta para cima ou para trás
      const t = legs[i][3], an = legs[i][2]; if (this.stance[i] || st === 'fall') continue; const y = topAt(lv, t.x); if (t.y >= y + 1 || y - t.y > 90) continue;
      const up = (y + 3 - an.y) / L.foot, edge = wall ? wall.x0 : box ? box.x0 : t.x; if (up <= 1) { t.y = y + 2; t.x = an.x + Math.sqrt(Math.max(4, 81 - (t.y - an.y) ** 2)); } else { t.x = Math.min(t.x, edge - 2); t.y = an.y + Math.sqrt(Math.max(4, 81 - Math.min(80, (t.x - an.x) ** 2))) * (t.y >= an.y ? 1 : -1); }
    }
    for (let i = 0; i < 2; i++) { // mãos fora da parede, da régua e do chão
      const a = arms[i][2]; let x = Math.min(a.x, wallX(a.y, 3)), y = st === 'fall' ? a.y : Math.max(a.y, topAt(lv, x) + 3);
      if (bar && y + 4 > bar.y + bar.h) { if (p.x < bar.x0 - 8) x = Math.min(x, bar.x0 - 5); else if (x > bar.x0 - 5 && x < bar.x1 + 5) y = bar.y + bar.h - 4; } if (x !== a.x || y !== a.y) handTo(i, x, y, 1);
    }

    this.fecha(p, hip, neck, R, cs, dt);
  }
  private fecha(p: Player, hip: Pt, neck: Pt, R: number, cs: number, dt: number) {
    const Q = this.Q, r = this.rig, la = (Q[1] + R) * D, m = r.mid; m.x = (hip.x + neck.x) / 2 - Q[13] * Math.cos(la); m.y = (hip.y + neck.y) / 2 + Q[13] * Math.sin(la);
    // Guarda o resultado real, já com contatos, para a próxima transição partir dele
    const o = this.out; Q[0] = hip.y - p.y - 9 + 9 * cs; if (dt > 0) for (let i = 0; i < N; i++) { this.vel[i] = (Q[i] - o[i]) / dt; } o.set(Q); this.hipX = hip.x;
    const s = r.vira = this.vira; if (s === 1) return; const c = p.x; for (const l of [r.armF, r.armB, r.legF, r.legB, r.pins]) for (const a of l) a.x = c + (a.x - c) * s; for (const a of [hip, m, neck, r.head]) a.x = c + (a.x - c) * s; // meia-volta: o corpo gira em torno do próprio eixo
  }
  private bar(lv: Level, x: number) { for (const o of lv.bars) if (!o.hit && x > o.x0 - 70 && x < o.x1 + 70) return o; return null; }
}
const POSES = { wall: pose(-2, 104, 46, 74, 60, 66, 92, 22, 52, 46, 0), slamA: pose(4, 80, 44, 66, 52, 26, 44, -10, 28, 45, 2), slamB: pose(-8, 80, 44, 66, 52, 28, 62, -6, 44, 40, 2) };
