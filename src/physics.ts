import type { Dir } from './input';
import type { Floor, Level, Obs } from './level';
import { CURTA, LIVRE, gapMove, vaultMove, wallMove, type Move } from './parkour';

export type State = 'run' | 'prep' | 'air' | 'vault' | 'slide' | 'roll' | 'climb' | 'stick' | 'stumble' | 'slam' | 'fall' | 'spawn' | 'caught';
export interface Hooks { clean(o: Obs, perfect: boolean, move: Move): void; error(why: string): void; act(name: State): void }

export const TUNE = { base: 335, gravity: 1700, jump: 620, hardFall: 135 };
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

export class Player {
  x = 0; y = 0; vy = 0; st: State = 'run'; t = 0; dur = 0; serial = 0;
  fi = 0; mult = 1; stage = 0; slow = 1; airV = 335; private brake = 0; // mult e stage vêm do Flow
  apex = 0; rollAge = -1; trick = false; u = 0; impact = 0; landed = 0; move: Move = 'jump'; v0 = 620;
  private buf: Dir | '' = ''; private bufT = 0;
  private from = { x: 0, y: 0 }; cur: Obs | null = null;
  constructor(public lv: Level, private hk: Hooks) {}

  get speed() { return TUNE.base * this.mult * this.slow; }
  get floor(): Floor { return this.lv.floors[this.fi]; }
  nextObs(): Obs | null { for (const o of this.lv.obs) if (!o.done && (o.x1 >= this.x - 4 || (o.kind === 'd' && this.st === 'air'))) return o; return null; }
  timeTo(o: Obs) { return (o.x0 - this.x) / this.speed; }

  set(st: State, dur = 0) { this.st = st; this.t = 0; this.dur = dur; this.u = 0; this.serial++; this.hk.act(st); }

  private get busy() {
    return this.st === 'prep' || this.st === 'vault' || this.st === 'climb' || this.st === 'slam' || this.st === 'spawn'
      || (this.st === 'stick' && this.t < .05) || (this.st === 'roll' && this.t < this.dur * .7) || (this.st === 'stumble' && this.t < .18) || (this.st === 'slide' && this.underBar());
  }
  // só levanta depois que a cabeça, que vem atrás, saiu de baixo da régua
  private underBar() { for (const o of this.lv.bars) if (this.x > o.x0 - 14 && this.x < o.x1 + 26) return true; return false; }

  swipe(d: Dir) {
    if (this.st === 'fall' || this.st === 'caught') return;
    if (this.busy) { this.buf = d; this.bufT = .3; return; }
    const o = this.nextObs(), tt = o ? this.timeTo(o) : 9;
    if (this.st === 'air') {
      if (d === 'down') { if (this.rollAge < 0) { this.rollAge = 0; this.vy = Math.min(this.vy, 0) - 120; } }
      else { this.buf = d; this.bufT = .16; }
      return;
    }
    if (d === 'down') {
      if (o?.kind === 'b') o.perfect = tt > .08 && tt < .3;
      this.set('slide', .55); return;
    }
    if (o?.kind === 'h' && tt < .36 && tt > 0) {
      o.perfect = tt > .05 && tt < .23; this.cur = o; this.from = { x: this.x, y: this.y }; this.move = vaultMove(o, this.speed, o.perfect, tt, this.stage);
      this.set('vault'); return;
    }
    if (o?.kind === 'g') o.perfect = tt < .15;
    if (o?.kind === 'w') o.perfect = tt > .08 && tt < .32;
    this.move = o?.kind === 'g' ? gapMove(this.lv.floors[this.fi + 1], this.speed, o.perfect, this.stage) : o?.kind === 'w' && tt < .5 ? wallMove(this.speed, o.perfect, tt, this.stage)
      : this.stage >= 3 && tt > LIVRE ? 'flip' : 'jump'; // pista livre no Flow: pulo vira mortal
    this.jump(this.move === 'flip');
  }
  // O salto começa com uma flexão curtinha dos joelhos (50 ms) e só então sai do chão
  private jump(trick: boolean) { this.trick = trick; this.set('prep', .05); }
  private launch() {
    this.vy = this.move === 'wallrun' ? 430 : TUNE.jump; // na corrida de parede o pulo é baixo: quem sobe são as pernas
    const n = this.lv.floors[this.fi + 1];
    // No ar o embalo fica guardado: ganhar ou perder Flow no meio do pulo não muda onde ele cai
    this.airV = this.speed;
    if (this.move === 'precision' && n) { const T = clamp((n.x0 + 48 - this.x) / (this.airV = Math.max(this.airV, 250)), .3, .85); this.vy = clamp((n.y - this.y) / T + TUNE.gravity * T / 2, 340, 760); } // calcula o arco para cair no ponto
    else if (n && n.x0 > this.floor.x1) this.airV = Math.max(this.airV, Math.min(TUNE.base, (n.x0 + 24 - this.x) / (2 * this.vy / TUNE.gravity))); // logo após um erro, ainda dá para atravessar
    this.v0 = this.vy; this.apex = this.y; this.rollAge = -1; this.set('air');
  }

  private err(why: string, o?: Obs | null) { if (o) { o.done = true; o.hit = 1; } this.brake = .14; this.airV *= .85; this.hk.error(why); }
  private ok(o: Obs, move = this.move) { o.done = true; this.hk.clean(o, o.perfect, move); }
  private startClimb(dur: number) { this.from = { x: this.x, y: this.y }; this.set('climb', dur); }

  update(dt: number) {
    this.t += dt; if (this.brake > 0) { this.brake -= dt; this.slow = Math.max(.58, this.slow - dt * 3.2); } else this.slow = Math.min(1, this.slow + dt * .9);
    if (this.buf) {
      this.bufT -= dt;
      if (this.bufT <= 0) this.buf = '';
      else if (!this.busy && this.st !== 'air') { const b = this.buf; this.buf = ''; this.swipe(b); }
    }
    const { floors, obs } = this.lv, nf = floors[this.fi + 1], v = this.speed;
    switch (this.st) {
      case 'run': case 'prep': case 'stick': case 'stumble': case 'slide': case 'roll': {
        this.x += v * dt * (this.st === 'stick' ? 1 - .5 * Math.sin(Math.PI * Math.min(1, this.t / this.dur)) : 1); // crava os pés sem parar de repente
        if (this.st === 'prep') { if (this.t > this.dur || this.x > this.floor.x1 - 8) { this.launch(); break; } }
        else if (this.st !== 'run' && this.t > this.dur && !(this.st === 'slide' && this.underBar())) this.set('run');
        for (const o of obs) {
          if (o.done || o.x0 > this.x + 30) continue;
          if (o.kind === 'h' && this.x > o.x0 - 8) { this.err('tropeçou', o); this.set('stumble', .6); }
          if (o.kind === 'b' && this.x > o.x0 - 26) { // a cabeça vai na frente do corpo
            const low = this.st === 'slide' || this.st === 'roll';
            if (!low) { this.err('bateu', o); this.set('stumble', .6); }
            else if (this.x > o.x1) this.ok(o, 'slide');
          }
        }
        if (nf && this.x >= this.floor.x1) {
          if (nf.x0 === this.floor.x1 && nf.y > this.y) {
            this.x = nf.x0 - 14; this.err('bateu', obs.find(o => o.kind === 'w' && o.x0 === nf.x0)); this.set('slam', .32);
          } else {
            const slid = this.st === 'slide' || this.st === 'roll';
            this.vy = 0; this.apex = this.y; this.trick = false; this.rollAge = slid ? 0 : -1; this.move = 'jump'; this.v0 = TUNE.jump; this.airV = v; this.set('air');
          }
        }
        break;
      }
      case 'air': {
        const py = this.y;
        this.x += this.airV * dt; this.vy -= TUNE.gravity * dt; this.y += this.vy * dt;
        this.apex = Math.max(this.apex, this.y);
        if (this.rollAge >= 0) this.rollAge += dt;
        for (const o of obs) {
          if (o.done || o.x0 > this.x || (o.kind !== 'h' && o.kind !== 'b')) continue;
          if (o.x1 < this.x) { if (o.kind === 'h') { o.perfect = false; this.ok(o, 'jump'); } continue; }
          if (o.kind === 'h' && this.y < o.y + o.h) { this.err('tropeçou', o); this.vy = Math.max(this.vy, 120); }
          if (o.kind === 'b' && this.y + 92 > o.y + o.h) { this.err('bateu', o); this.vy = Math.min(this.vy, -200); }
        }
        if (nf && this.x + 13 >= nf.x0 && this.y < nf.y - 8 && py < nf.y) {
          const wall = nf.x0 === this.floor.x1, up = nf.y - this.y;
          if (wall ? up < 200 : up < 48) {
            this.x = nf.x0 - 13;
            const o = obs.find(k => k.x1 === nf.x0 && !k.done && (k.kind === 'w' || k.kind === 'g'));
            if (o && !wall) o.perfect = false;
            this.cur = o ?? null; if (!wall || this.move !== 'wallrun') this.move = 'climb';
            this.startClimb(this.move === 'wallrun' ? .17 + up * .0019 : .22 + up * .0024); break;
          }
          this.x = nf.x0 - 13; this.fallIn(); break;
        }
        let i = -1; for (let k = Math.max(0, this.fi - 1); k < floors.length && floors[k].x0 <= this.x; k++) if (this.x < floors[k].x1) i = k;
        if (i >= 0 && this.vy <= 0 && this.y <= floors[i].y) this.land(i);
        else if (this.y < Math.min(this.floor.y, nf?.y ?? 0) - 70) this.fallIn();
        break;
      }
      case 'vault': {
        const o = this.cur!, a = o.x0 - 6, b = o.x1 + 4, e = b + 62;
        this.x += v * dt * (this.move === 'lazy' ? .92 : 1);
        this.u = this.x < a ? .36 * clamp((this.x - this.from.x) / Math.max(1, a - this.from.x))
          : this.x < b ? .36 + .32 * (this.x - a) / (b - a) : .68 + .32 * clamp((this.x - b) / (e - b));
        this.y = o.y + Math.sin(Math.PI * this.u) * (o.h + 4);
        if (this.x >= e) { this.y = o.y; this.ok(o); this.set('run'); }
        break;
      }
      case 'climb': {
        this.u = clamp(this.t / this.dur);
        const f = nf!, k = clamp(this.u / .62), m = clamp((this.u - .62) / .38);
        const hang = Math.max(this.from.y, f.y - 46); this.y = this.from.y + (hang - this.from.y) * (this.move === 'wallrun' ? k : 1 - (1 - k) ** 2) + (f.y - hang) * m * (2 - m);
        this.x = f.x0 - 13 + 31 * m * m;
        if (this.u >= 1) { this.fi++; this.y = f.y; if (this.cur) this.ok(this.cur); this.cur = null; this.set('run'); }
        break;
      }
      case 'slam': if (this.t > this.dur) { this.cur = null; this.move = 'climb'; this.startClimb(.62); } break;
      case 'fall':
        this.vy -= TUNE.gravity * dt; this.y += this.vy * dt;
        if (this.t > .5) { this.fi++; this.x = this.floor.x0 + 60; this.y = this.floor.y; this.vy = 0; this.slow = 1; this.brake = 0; this.set('spawn', .5); }
        break;
      case 'spawn': if (this.t > this.dur) { this.slow = .45; this.set('run'); } break; // volta a correr ganhando velocidade
      case 'caught': this.x = Math.max(this.x, Math.min(this.floor.x1 - 12, this.x + 150 * Math.exp(-3.4 * this.t) * dt)); // ainda tenta correr
        this.y += (this.floor.y - this.y) * Math.min(1, dt * 10); break;
    }
  }
  private fallIn() {
    const o = this.lv.obs.find(k => k.kind === 'g' && k.x1 === this.lv.floors[this.fi + 1].x0);
    this.set('fall'); this.err('caiu', o);
  }
  private land(i: number) {
    const fell = this.apex - this.lv.floors[i].y, armed = this.rollAge >= 0, age = this.rollAge;
    this.fi = i; this.y = this.floor.y; this.impact = -this.vy; this.landed++; this.vy = 0; this.rollAge = -1; this.trick = false;
    const o = this.lv.obs.find(k => !k.done && (k.kind === 'g' || k.kind === 'd') && k.x1 <= this.x);
    if (fell > TUNE.hardFall) {
      if (!armed) { this.err('caiu duro', o); this.set('stumble', .7); return; }
      if (o) { if (o.kind === 'd') o.perfect = age < .26; this.ok(o, 'roll'); }
      this.set('roll', .42);
    } else { if (o) this.ok(o); if (armed) this.set('slide', .45); else if (this.move === 'precision' && this.floor.x1 - this.floor.x0 < CURTA) this.set('stick', .2); else this.set('run'); }
  }
}
