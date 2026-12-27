import { Animator } from '../skeleton';
import type { Rig } from '../skeleton';
import type { Pista } from '../level';
import { STEP } from '../game';
import { hexOf, type Skin } from '../skins';
import { POSES, corrida as passada, esqueleto, entre, type Pose } from '../historia/atores';
import { AMOSTRA, type Corrida } from './formato';
import { ESTADOS } from './estados';
import { Reprodutor } from './reproducao';
// Quem corre ao lado. O jogo só conhece esta interface: hoje é uma corrida gravada; no multiplayer, poderá ser uma pessoa.
export interface Adversario { readonly cor: string; readonly rig: Rig; readonly base: number; readonly x: number; readonly some: number; avanca(dt: number): void } // x: percorrido desde a largada; base: de onde o rig conta; some: 1 → 0 depois que ele termina
const TETO = .05 + STEP; // o mesmo limite de quadro do jogo: num engasgo, os dois esperam

// O fantasma de sempre: refaz a corrida inteira, então cada gesto do corpo é o da corrida gravada
export class Fantasma implements Adversario {
  private r: Reprodutor; private anim = new Animator(); rig: Rig; cor: string; private depois = 0;
  constructor(c: Corrida, pista: () => Pista) { this.r = new Reprodutor(c, pista, true); this.cor = hexOf(c.meta.skin); this.r.game.aoDeslocar = d => this.anim.desloca(d); this.rig = this.anim.update(this.r.game.v, 0); }
  get base() { return this.r.game.base; } get x() { return this.r.game.base + this.r.game.v.x; } get some() { return Math.max(0, 1 - this.depois / .5); } get fiel() { return this.r.fiel; }
  avanca(dt: number) { const g = this.r.game; if (this.r.terminou) this.depois += dt; if (!this.some) return; this.r.avanca(dt); g.limpa(); this.rig = this.anim.update(g.v, dt * g.scale, 0); }
}
// Quando não dá para refazer igual (outro navegador arredonda diferente, física de outra versão), ele segue a trilha gravada, ponto a ponto, com poses simples
const DESLIZA: Pose = { t: -58, h: -30, aF: 30, eF: 46, aB: -46, eB: 16, cF: 86, kF: 8, cB: 74, kB: 70 }, SOBE: Pose = { t: 8, h: -10, aF: 150, eF: 14, aB: 120, eB: 40, cF: 60, kF: 80, cB: 6, kB: 30 };
const DE: Partial<Record<typeof ESTADOS[number], Pose>> = { air: POSES.voa, salva: POSES.voa, fall: POSES.recua, slide: DESLIZA, wall: SOBE, climb: SOBE, hang: SOBE, vault: POSES.larga, roll: POSES.agacha, stick: POSES.agacha, stumble: POSES.espia, slam: POSES.recua, caught: POSES.recua, idle: POSES.pe };
export const boneco = (x: number, y: number, s: typeof ESTADOS[number], t: number): Rig => esqueleto(x, y, DE[s] ?? passada(x * .037), 1, s === 'roll' ? t * 900 % 360 : 0); // também desenha quem corre ao vivo, no multiplayer
export class Marionete implements Adversario {
  rig: Rig; cor: string; x = 0; readonly base = 0; private t = 0; constructor(private c: Corrida) { this.cor = hexOf(c.meta.skin); this.rig = esqueleto(0, 0, POSES.pe); this.avanca(0); }
  get some() { return Math.max(0, 1 - (this.t - this.c.meta.passos * STEP) / .5); }
  avanca(dt: number) { this.t += Math.min(dt, TETO); const T = this.c.trilha, q = Math.min(T.x.length - 1, this.t / STEP / AMOSTRA), i = Math.floor(q), j = Math.min(i + 1, T.x.length - 1), u = q - i, y = entre(T.y[i], T.y[j], u), s = ESTADOS[T.st[i]] ?? 'run'; this.x = entre(T.x[i], T.x[j], u); this.rig = boneco(this.x, y, s, this.t); }
}
// Escolhe o jeito certo antes da largada: confere se a corrida sai igual neste aparelho. A conferência é feita aos poucos, sem travar a tela
export async function chama(c: Corrida, pista: () => Pista, refaz = true): Promise<Adversario> {
  if (refaz) { const r = new Reprodutor(c, pista, true); for (;;) { const ok = r.confere(9); if (ok === false) break; if (ok) return new Fantasma(c, pista); await new Promise(f => setTimeout(f, 0)); } } return new Marionete(c);
}
export type { Skin };
