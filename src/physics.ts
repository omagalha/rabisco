import type { Dir } from './input';
import { subida, type Floor, type Level, type Obs } from './level';
import type { Nota } from './flow';
import { REGRAS, type Faixa } from './regras';
import { Impulso, alcance, saida, type Momento } from './supercorrida';
import { ALTO, CURTA, LARGO, LIVRE, gapMove, vaultMove, wallMove, type Move } from './parkour';

export type State = 'run' | 'prep' | 'air' | 'vault' | 'slide' | 'roll' | 'climb' | 'stick' | 'stumble' | 'slam' | 'wall' | 'fall' | 'salva' | 'hang' | 'caught' | 'idle' | 'balanco' | 'descida' | 'quica' | 'apoio';
// Onde bateu decide a reação. Cada tropeço tem duração, e quanto do embalo sobra ao longo dele (negativo = é jogado para trás).
export type Golpe = 'canela' | 'peito' | 'barriga' | 'testa' | 'pes' | 'duro';
export type Causa = Golpe | 'parede' | 'buraco' | 'beirada' | 'apoio';
const GOLPE: Record<Golpe, { dur: number; livre: number; resto: (u: number) => number }> = {
  canela: { dur: .6, livre: .18, resto: () => 1 },                                          // caixa baixa: catando cavaco
  peito: { dur: .72, livre: .5, resto: u => u < .28 ? -.3 : Math.min(1, (u - .28) * 1.3) }, // caixa alta: para e é jogado para trás
  barriga: { dur: .85, livre: .62, resto: u => u < .6 ? .75 * (1 - u / .75) : .15 + u * .5 }, // caixa larga: mergulha no chão
  testa: { dur: .9, livre: .66, resto: u => u < .5 ? .4 * (1 - u / .5) : (u - .5) },         // régua: cai de costas
  pes: { dur: .7, livre: .48, resto: u => u < .45 ? .05 : u * .8 },                          // deslizou contra a caixa: trava pelos pés
  duro: { dur: .75, livre: .5, resto: u => u < .45 ? .25 : .25 + (u - .45) * 1.2 },          // pouso sem rolar: joelhos no chão
};
const { corpo: C, janelas: J, buffer: B, tolerancia: { beirada: BEIRA, rolamento: ROLA } } = REGRAS;
export const FUNDO = 330; // profundidade do buraco, e a folga para pular logo depois de passar da beirada
export interface Hooks { clean(o: Obs, nota: Nota, move: Move): void; error(why: Causa, cedo: boolean): void; late(): void; fim(): void; act(name: State): void; salto?(m: Momento): void; grampo?(m: 'agarrou' | 'soltou' | 'cedo' | 'volta'): void; tictac?(m: 'apoio' | 'empurrou' | 'saiu' | 'perdeu', nota: number): void; papel?(m: 'estala' | 'rompe'): void }

const { reacao: REAGE, alcance: ALCANCE, segura: SEGURA } = REGRAS.beirada;
export const PENDURA = 118; // com os braços esticados, os pés ficam a esta distância da beirada
export const TUNE = { base: C.base, gravity: C.gravidade, jump: C.pulo, hardFall: C.quedaDura };
const dentro = (t: number, f: Faixa) => t > f[0] && t < f[1];
// A precisão nasce aqui, no instante do gesto, e em nenhum outro lugar
const avalia = (o: Obs, t: number) => { const j = J[o.tipo] ?? J[o.kind]; o.perfect = dentro(t, j.otimo); o.fino = t >= j.perfeito[0] && t <= j.perfeito[1]; };
const { papel: PAPEL, mola: MOLA } = REGRAS.ambiente, G = REGRAS.grampo, LAD = REGRAS.descida, W = REGRAS.paredes;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

// Onde ficam os apoios de uma fresta: o desenho, os testes e a física usam a mesma conta
export function apoiosDe(H: number) { const s = Math.min(W.sobe, (H - W.primeiro - 92) / (H < 330 ? 1 : H <= 510 ? 3 : 5)), L: { lado: 1 | -1; y: number }[] = [{ lado: 1, y: W.primeiro }]; for (let q = L[0]; !(q.lado < 0 && H - q.y <= W.sai) && L.length < 20;) L.push(q = { lado: q.lado < 0 ? 1 : -1, y: q.y + Math.min(W.sobe, s, Math.max(40, H - q.y - 40)) }); return L; }
export class Player {
  base = 0; // modo sem fim: quanto as coordenadas já foram recentradas. A distância de verdade é base + x
  desloca(d: number) { this.base += d; this.x -= d; this.from.x -= d; this.pulso -= d; this.rasgo -= d; this.trincaX -= d; if (this.bal) this.bal.x -= d; if (this.pega) this.pega.x -= d; if (this.tt) { this.tt.bx -= d; this.tt.alvo -= d; } } // também no meio de um balanço ou entre paredes
  x = 0; y = 0; vy = 0; st: State = 'run'; t = 0; dur = 0; serial = 0;
  fi = 0; ritmo = 1; mult = 1; stage = 0; slow = 1; airV = 335; private brake = 0; // mult e stage vêm do Flow
  apex = 0; rollAge = -1; trick = false; u = 0; impact = 0; landed = 0; move: Move = 'jump'; v0 = 620;
  private buf: Dir | '' = ''; private bufT = 0;
  rasgo = -1e9; rasgoFi = -1; private rasgoT = 0; cedeu = false; trinca = 0; trincaX = -1e9; // trinca: errou em cima do papel, e faltam estes segundos para ele romper ali (só na regra 2). papel rasgado: até onde já cedeu, em que piso e há quanto tempo
  get prestes() { return this.armada; } // mola que já tem o gesto e vai disparar no contato
  private armada: Obs | null = null; pulso = -1e9; // mola com o gesto já feito; onde ele foi lançado, para o desenho
  chance = false; // escorregou e ainda dá para se jogar até a beirada
  golpe: Golpe = 'canela'; private tombo: Golpe | '' = ''; private beira = -1; private aguarda = 0; private pend: Obs | null = null; private pesado = false; private errT = 9; private errD: Dir | '' = ''; private sw: { d: Dir; o: Obs | null } = { d: 'up', o: null };
  private from = { x: 0, y: 0 }; cur: Obs | null = null;
  // Supercorrida: o embalo dos gestos para a direita, e a conta do último Long Leap (para dizer o que faltou)
  readonly imp = new Impulso(); fundo = FUNDO; salto = { v: 0, antes: 0, ate: 0, vao: 0, fino: false, voo: 1 };
  // Laboratório 2.0. emb: velocidade ganha na descida de papel, em vezes a corrida normal (0 = desligado). bal: o balanço em andamento; pega: o ponto do ar em que as mãos alcançam o grampo
  emb = 0; private descV = 0; private descY = 0; bal: { x: number; y: number; a: number; w: number; t: number; volta: boolean; pede: boolean; ex: number; ey: number } | null = null; pega: { x: number; y: number; o: Obs } | null = null;
  // Salto entre Paredes: lado 1 = a parede da frente, -1 = a folha pendurada atrás. desvio: a câmera e a borracha seguem o meio do vão, não o vaivém
  tt: { o: Obs; base: number; topo: number; bx: number; sobe: number; lado: 1 | -1; vx: number; alvo: number; soma: number; n: number; pede: number; cai: boolean; t: number } | null = null; private desvio = 0;
  get marco() { return this.tt ? this.tt.bx : this.x; } // distância percorrida: não volta atrás no vaivém
  get cam() { return this.x + this.desvio; }
  constructor(public lv: Level, private hk: Hooks) {}

  get speed() { return TUNE.base * this.ritmo * (this.imp.v || this.emb || this.mult) * this.slow; }
  get vento() { return this.emb ? Math.max(this.imp.e, clamp((this.speed - 440) / 260)) : this.imp.e; } // sensação de velocidade, de 0 a 1: só para desenho e câmera
  get preso() { return this.st === 'wall' || this.st === 'hang' || (this.st === 'balanco' && this.bal!.t > G.folego) || (this.st === 'apoio' && this.t > W.folego); } // parado, à mercê da borracha
  // Quanto do ritmo está perdendo agora, de 0 a 1: é o que a borracha aproveita para chegar
  get perda() { return this.st === 'slam' || this.st === 'wall' || this.st === 'hang' ? .36 : this.st === 'balanco' ? this.bal!.t > G.folego ? .5 : 0 : this.st === 'apoio' ? this.t > W.folego ? .36 : 0 : this.st === 'climb' && this.pesado ? .15 : 1 - this.slow + (this.st === 'stumble' ? .3 * (1 - GOLPE[this.golpe].resto(this.t / this.dur)) : 0); }
  get chao() { const f = this.floor; return f.desce ? f.y + subida(f, this.x) : f.y; } // altura do piso sob os pés; só difere de floor.y na descida de papel
  get floor(): Floor { return this.lv.floors[this.fi]; }
  nextObs(): Obs | null { for (const o of this.lv.obs) if (!o.done && (o.x1 >= this.x - 4 || (o.kind === 'd' && (this.st === 'air' || this.aguarda > 0)))) return o; return null; }
  timeTo(o: Obs) { return (o.x0 - this.x) / this.speed; }

  set(st: State, dur = 0) { this.st = st; this.t = 0; this.dur = dur; this.u = 0; this.serial++; this.hk.act(st); }

  private get busy() {
    return this.st === 'prep' || this.st === 'vault' || this.st === 'climb' || this.st === 'slam'
      || (this.st === 'stick' && this.t < .05) || (this.st === 'roll' && this.t < this.dur * .7) || (this.st === 'stumble' && this.t < GOLPE[this.golpe].livre) || (this.st === 'slide' && this.underBar());
  }
  // só levanta depois que a cabeça, que vem atrás, saiu de baixo da régua
  private underBar() { for (const o of this.lv.bars) if (this.x > o.x0 - 14 && this.x < o.x1 + 26) return true; return false; }

  get naPista() { return this.imp.ativo && !this.imp.voando; }
  // O gesto para a direita já vale um instante antes de a pista começar
  get pedeCorrida() { if (this.imp.ativo) return true; if (!this.lv.corrida) return false; const o = this.nextObs(); return !!o?.pista && this.x > o.x0 - o.pista - 170; }
  swipe(d: Dir) {
    if (this.trinca > 0) return; // o papel já está rompendo
    if (d === 'right') { const I = this.imp; if (I.ativo ? this.st !== 'air' && this.st !== 'prep' && I.toca() : false) this.hk.salto?.('impulso'); else if (!I.ativo && this.pedeCorrida) I.guarda(); return; }
    if (this.naPista && this.st !== 'air' && this.st !== 'fall' && this.st !== 'salva' && this.st !== 'hang' && this.st !== 'climb') { if (d === 'up') this.arranca(); return; } // correndo para o vão, para baixo não faz nada: pode ser só o dedo voltando
    if (this.st === 'balanco') { if (d === 'up') this.solta(); return; }
    if (this.st === 'apoio') { if (d === 'up') this.empurra(this.t); return; }
    if (this.st === 'quica') { const q = this.tt!; if (d === 'up' && !q.cai && q.pede < 0) { const falta = (q.alvo - this.x) / (q.vx || 1); if (falta < -W.otimo[0] || this.t > .1) q.pede = Math.max(.001, falta); } return; }
    if (this.st === 'fall' && this.chance && d === 'up') { this.chance = false; this.from = { x: this.x, y: this.y }; this.set('salva', .26); return; } // uma única tentativa
    if (this.st === 'fall' || this.st === 'caught') return; if (this.st === 'salva') { if (d === 'up') { this.buf = d; this.bufT = B.parede; } return; }
    if (this.st === 'hang') { if (d === 'up') { this.cur = null; this.move = 'climb'; this.pesado = true; this.startClimb(.62); } return; }
    if (this.errT < .2 && d === this.errD) { this.errT = 9; this.hk.late(); if (this.st !== 'slam') return; } // chegou atrasado: avisa, e não transforma o gesto num pulo perdido
    if (this.aguarda > 0) { // chegou ao chão agora mesmo: o rolamento ainda sai, valendo BOM
      if (d === 'down') { this.aguarda = 0; const o = this.pend; if (o) { o.perfect = false; this.ok(o, 'roll'); } this.set('roll', .42); } else { this.buf = d; this.bufT = B.ocupado; } return;
    }
    if (this.busy) { this.buf = d; this.bufT = this.st === 'slam' ? B.parede : B.ocupado; return; }
    if (this.st === 'wall') { const alta = this.fresta(); if (alta) { if (d === 'up') this.sobe(alta, 1); return; } if (d === 'up') { this.cur = null; this.move = 'climb'; this.pesado = true; this.startClimb(.6 + Math.max(0, this.lv.floors[this.fi + 1].y - this.y - 200) * .002); } return; } // sair da parede é decisão do jogador
    const o = this.nextObs(), tt = o ? this.timeTo(o) : 9; this.sw.d = d; this.sw.o = o;
    if (this.st === 'air' && d === 'up' && this.beira >= 0 && (o?.tipo === 'grampo' || o?.tipo === 'ladeira')) { o.perfect = o.fino = false; this.y = this.chao; this.trick = false; this.move = o.tipo === 'grampo' ? 'grampo' : 'descida'; this.launch(); return; }
    if (this.st === 'air' && d === 'up' && this.beira >= 0 && o?.pista) { o.perfect = o.fino = false; this.y = this.floor.y; this.trick = false; this.mira(o); this.launch(); return; }
    if (this.st === 'air' && d === 'up' && this.beira >= 0 && o) { o.perfect = false; this.y = this.floor.y; this.trick = false; this.move = this.floor.rampa ? 'dobra' : gapMove(this.lv.floors[this.fi + 1], this.speed, false, 0); this.launch(); return; } // passou um triz da beirada: ainda vale
    if (this.st === 'air') {
      if (d === 'down' && this.move === 'longleap') { if (this.vy < 60 && this.rollAge < 0) this.rollAge = 0; } // só se prepara para rolar: não corta o voo
      else if (d === 'down') { if (this.rollAge < 0) { this.rollAge = 0; this.vy = Math.min(this.vy, 0) - 120; } }
      else { this.buf = d; this.bufT = B.ar; }
      return;
    }
    if (d === 'down') {
      if (o?.kind === 'b') { if (this.st === 'slide') o.perfect = false; else avalia(o, tt); } // emendar um deslize no outro salva, mas não refaz a nota
      if (this.floor.desce) { if (this.st !== 'descida') this.desliza(); return; }
      const nf = this.lv.floors[this.fi + 1], ate = nf?.desce ? (nf.x0 - this.x) / this.speed : 9; this.set('slide', ate < LAD.antes ? ate + .1 : .55); return; // quem se abaixa pouco antes da descida entra nela deslizando
    }
    if (o?.kind === 'm' && tt < .4) { // o salto sai da mola, não do dedo: o gesto arma, a mola dispara. Vale o primeiro: repetir não piora a nota
      if (tt > -.12 && this.armada !== o) { avalia(o, tt); if (tt <= 0) o.perfect = false; this.armada = o; } return;
    }
    if (o && (o.tipo === 'fresta' || o.tipo === 'chamine') && tt < W.cedo) { avalia(o, tt); this.move = 'tictac'; this.jump(false); return; }
    if (o?.tipo === 'grampo' && tt < G.cedo) { o.perfect = o.fino = false; this.move = 'grampo'; this.jump(false); return; }
    if (this.st === 'descida' && o) { // na ponta é o salto; antes, um pulinho que custa embalo e volta para o papel
      if (tt > LAD.cedo) { this.descV = this.speed * .9; this.descY = this.y; this.move = 'jump'; this.pulinho = Math.min(300, Math.max(180, (tt - .12) * TUNE.gravity / 2)); this.jump(false); return; }
      avalia(o, tt); this.move = 'descida'; this.jump(false); return;
    }
    if (o?.tipo === 'lapis-rolante' && tt < .6 && tt > 0) { avalia(o, tt); this.move = 'barreira'; this.trick = false; this.launch(); return; }
    if (o?.kind === 'h' && tt < .36 && tt > 0) {
      avalia(o, tt); this.cur = o; this.from = { x: this.x, y: this.y }; this.move = vaultMove(o, this.speed, o.perfect, tt, this.stage);
      this.set('vault'); return;
    }
    if (o?.kind === 'g' || o?.kind === 'w') avalia(o, tt);
    this.move = o?.tipo === 'pagina-dobrada' && tt < .45 ? 'dobra' : o?.kind === 'g' ? gapMove(this.lv.floors[this.fi + 1], this.speed, o.perfect, this.stage) : o?.kind === 'w' && tt < .5 ? wallMove(this.speed, o.perfect, tt, this.stage)
      : this.stage >= 3 && tt > LIVRE ? 'flip' : 'jump'; // pista livre no Flow: pulo vira mortal
    this.jump(this.move === 'flip');
  }
  // Para cima na pista de impulso. Perto da beirada é o Long Leap; longe dela, só um pulinho que custa embalo e nunca cai no vão
  private arranca() {
    const o = this.nextObs(); if (!o || this.st === 'prep') return; const tt = this.timeTo(o), L = REGRAS.supercorrida.salto; this.sw.d = 'up'; this.sw.o = o;
    if (tt > L.cedo) { this.imp.perde(.2); this.move = 'jump'; this.pulinho = Math.min(TUNE.jump * .8, Math.max(240, (tt - .14) * TUNE.gravity / 2)); this.jump(false); return; }
    avalia(o, tt); this.mira(o); this.trick = false; this.set('prep', L.compressao);
  }
  private pulinho = 0;
  private mira(o: Obs) { this.move = 'longleap'; this.salto.vao = o.x1 - o.x0; this.salto.fino = o.perfect && o.fino; }
  // O salto começa com uma flexão curtinha dos joelhos (50 ms) e só então sai do chão
  private jump(trick: boolean) { this.trick = trick; this.set('prep', .05); }
  salta() { if (this.st === 'fall' || this.st === 'caught') return; this.move = 'flip'; this.trick = true; this.launch(); }
  // Despedida dos cadernos 4 e 5: a corrida já acabou e está contada. Montado no avião, ele sobe; saltando da página, o voo dura a cena inteira
  voo: '' | 'aviao' | 'vazio' = ''; despede(aviao: boolean) { if (this.st === 'fall' || this.st === 'caught') return; this.voo = aviao ? 'aviao' : 'vazio'; this.move = aviao ? 'jump' : 'longleap'; this.trick = false; this.launch(); this.vy = aviao ? 430 : 580; this.airV = Math.max(this.speed, aviao ? 400 : 480); }
  private launch() {
    this.vy = this.move === 'wallrun' ? 430 : TUNE.jump; // na corrida de parede o pulo é baixo: quem sobe são as pernas
    const n = this.lv.floors[this.fi + 1];
    // No ar o embalo fica guardado: ganhar ou perder Flow no meio do pulo não muda onde ele cai
    this.airV = this.speed;
    if (this.move === 'barreira') this.vy = 520;
    if (this.move === 'tictac') { const o = this.fresta(); if (o) { this.sobe(o, !o.perfect ? 1 : o.fino ? 3 : 2); return; } }
    if (this.move === 'grampo' && this.miraGrampo()) { /* o arco leva as mãos até o grampo */ }
    else if (this.pulinho) { this.vy = this.pulinho; this.pulinho = 0; }
    else if (this.move === 'longleap' && n) { // tudo sai do embalo: ele decide a altura e a distância, e o que falta não é inventado no ar
      const I = this.imp, S = this.salto; this.vy = saida(I.v, S.fino); S.v = I.v; S.antes = Math.max(0, this.floor.x1 - this.x); S.ate = alcance(I.v, this.ritmo, n.y - this.y, S.fino); S.voo = S.ate / Math.max(1, this.airV); if (S.voo < .2) S.voo = 2 * this.vy / TUNE.gravity; I.voa(); this.hk.salto?.('lancou');
    } else if (this.move === 'mola' && n) { // sobe o bastante para passar da quina, e anda só o que dá para não bater nela
      const H = n.y - this.y; this.vy = Math.sqrt(2 * TUNE.gravity * (H + MOLA.sobra)); const t1 = (this.vy - Math.sqrt(this.vy ** 2 - 2 * TUNE.gravity * H)) / TUNE.gravity; this.airV = Math.min(this.airV, (n.x0 - 13 - this.x) / (t1 + .025));
    } else if (this.move === 'dobra' && n) { const X = n.x0 + 60 - this.x; this.airV = Math.max(this.airV, clamp(X / .74, 420, 640)); const T = X / this.airV; this.vy = clamp((n.y - this.y) / T + TUNE.gravity * T / 2, 500, 980); }
    else if (this.move === 'precision' && n) { const T = clamp((n.x0 + 48 - this.x) / (this.airV = Math.max(this.airV, 250)), .3, .85); this.vy = clamp((n.y - this.y) / T + TUNE.gravity * T / 2, 340, 760); } // calcula o arco para cair no ponto
    else if (n && n.x0 > this.floor.x1) this.airV = Math.max(this.airV, Math.min(TUNE.base, (n.x0 + 24 - this.x) / (2 * this.vy / TUNE.gravity))); // logo após um erro, ainda dá para atravessar
    this.v0 = this.vy; this.apex = this.y; this.rollAge = -1; this.beira = -1; this.tombo = ''; this.set('air');
  }

  // ——— Salto entre Paredes ———
  private fresta() { const n = this.lv.floors[this.fi + 1]; return n && n.x0 === this.floor.x1 && n.y > this.y ? this.lv.obs.find(q => q.x0 === n.x0 && (q.tipo === 'fresta' || q.tipo === 'chamine')) ?? null : null; }
  private comeca(o: Obs, nota: number) {
    const H = o.h, saltos = H < 330 ? 1 : H <= 510 ? 3 : 5; this.emb = 0; this.cur = null; this.move = 'tictac'; this.trick = false; this.rollAge = -1; this.beira = -1; this.tombo = ''; this.buf = '';
    this.tt = { o, base: o.y, topo: o.y + H, bx: o.x0 - W.pe, sobe: Math.min(W.sobe, (H - W.primeiro - 92) / saltos), lado: 1, vx: 0, alvo: 0, soma: nota, n: 1, pede: -1, cai: false, t: 0 };
  }
  private sobe(o: Obs, nota: number) { this.comeca(o, nota); const q = this.tt!; this.atira(q.bx, q.base + W.primeiro, clamp((q.bx - this.x) / this.speed, .17, W.cedo)); }
  // Arco exato até o próximo apoio, com a mesma gravidade de todo o resto
  private atira(x: number, y: number, T: number) { const q = this.tt!; T = Math.round(T * 120) / 120; // passos inteiros: chega exatamente no apoio desenhado
    q.alvo = x; q.vx = (x - this.x) / T; q.t = T; q.pede = -1; this.vy = (y - this.y) / T + TUNE.gravity * (T / 2 + 1 / 240); this.v0 = this.vy; this.apex = this.y; this.set('quica'); }
  private empurra(quando: number) {
    const q = this.tt!, nota = quando > W.perfeito[0] && quando < W.perfeito[1] ? 3 : quando > W.otimo[0] && quando < W.otimo[1] ? 2 : 1, T = W.tempo / clamp(this.mult, 1, 1.22), alto = q.topo - this.y; q.soma += nota; q.n++;
    if (q.lado < 0 && alto <= W.sai) { // do lado de trás e perto do topo: sai por cima da quina
      const m = q.soma / q.n; q.o.perfect = m >= 1.9; q.o.fino = m >= 2.7; const n = this.lv.floors[this.fi + 1]; this.vy = Math.sqrt(2 * TUNE.gravity * (Math.max(20, alto) + W.sobra)); const v = (this.vy + Math.sqrt(Math.max(0, this.vy ** 2 - 2 * TUNE.gravity * alto))) / TUNE.gravity;
      this.airV = clamp((n.x0 + 62 - this.x) / v, 285, 470); this.move = 'tictac'; this.trick = q.o.fino && this.stage >= 3; this.v0 = this.vy; this.apex = this.y; this.set('air'); this.hk.tictac?.('saiu', nota); return;
    }
    q.lado = q.lado < 0 ? 1 : -1; this.atira(q.lado < 0 ? q.bx - W.vao + 2 * W.pe : q.bx, this.y + Math.min(W.sobe, q.sobe, Math.max(40, alto - 40)), T); this.hk.tictac?.('empurrou', nota);
  }
  private paredes(dt: number) {
    const q = this.tt!; if (this.st === 'quica') {
      this.x += q.vx * dt; this.vy -= TUNE.gravity * dt; this.y += this.vy * dt; const chega = this.t >= q.t - 1e-6;
      if (q.cai) { if (chega) { this.x = q.alvo; q.vx = 0; } if (this.y <= q.base) { this.x = q.bx; this.y = q.base; this.vy = 0; this.tt = null; this.set('wall'); } return; }
      if (chega) { this.x = q.alvo; this.vy = 0; this.set('apoio'); this.hk.tictac?.('apoio', 0); } return;
    }
    if (q.pede > 0 && this.t >= .045) { this.empurra(-q.pede); return; }
    if (this.t > W.firme) this.y = Math.max(q.base, this.y - Math.min(300, (this.t - W.firme) * W.escorre) * dt);
    if (this.t > W.larga || (q.lado < 0 && this.y < q.base + W.barra - 30)) { this.err('apoio', q.o); q.cai = true; q.alvo = q.bx; q.t = .2; q.vx = (q.bx - this.x) / .2; this.vy = -60; this.hk.tictac?.('perdeu', 0); this.set('quica'); } // volta para o chão, de cara para a parede: dá para tentar de novo
  }
  // ——— Balanço no Grampo ———
  private miraGrampo() {
    const o = this.lv.obs.find(q => !q.done && q.tipo === 'grampo' && q.x1 > this.x); if (!o) return false; const x = o.x0 + G.apoio + G.raio * Math.sin(G.entrada), y = o.y + G.altura - G.raio * Math.cos(G.entrada) - G.quadril, T = clamp((x - this.x) / Math.max(this.speed, 300), .2, .72);
    this.airV = (x - this.x) / T; this.vy = (y - this.y) / T + TUNE.gravity * (T / 2 + 1 / 240); this.pega = { x, y, o }; return true;
  }
  private agarra(o: Obs) {
    const a = G.entrada, x = o.x0 + G.apoio, y = o.y + G.altura; this.bal = { x, y, a, w: clamp(this.speed / 136, G.giro[0], G.giro[1]), t: 0, volta: false, pede: false, ex: this.x - x - G.raio * Math.sin(a), ey: this.y - (y - G.raio * Math.cos(a) - G.quadril) };
    this.vy = 0; this.rollAge = -1; this.buf = ''; this.set('balanco'); this.hk.grampo?.('agarrou');
  }
  // Pêndulo com o corpo inteiro. As pernas repõem só o que falta para continuar balançando: soltar tarde é sempre possível, e a borracha é quem cobra
  private balanca(dt: number) {
    const b = this.bal!, k = G.peso / G.raio; b.t += dt; const falta = k * (Math.cos(b.a) - Math.cos(G.embala)) - b.w * b.w / 2; b.w += (-k * Math.sin(b.a) + (falta > 0 && b.volta ? Math.sign(b.w) * Math.min(6, falta) : 0)) * dt; b.a += b.w * dt; if (b.w < 0) b.volta = true;
    const e = Math.exp(-b.t * 22); this.x = b.x + G.raio * Math.sin(b.a) + b.ex * e; this.y = b.y - G.raio * Math.cos(b.a) - G.quadril + b.ey * e; if (b.pede && b.a > G.bom[0] && b.w > 0) this.solta();
  }
  private solta() {
    const b = this.bal!, o = this.lv.obs.find(q => !q.done && q.tipo === 'grampo' && q.x1 > this.x), n = this.lv.floors[this.fi + 1]; if (!o || !n || b.a < G.duplo && !b.volta) return; if (b.w <= 0 || b.a < G.duplo) { this.hk.grampo?.('volta'); return; } // indo para trás: espera voltar
    if (b.a <= G.bom[0] && b.a > G.adianta) { b.pede = true; return; } // um triz adiantado: sai assim que der
    this.sw.d = 'up'; this.sw.o = o; const vale = dentro(b.a, G.bom as unknown as Faixa); o.perfect = vale && !b.volta && !b.pede && dentro(b.a, G.otimo as unknown as Faixa); o.fino = o.perfect && dentro(b.a, G.perfeito as unknown as Faixa); this.move = 'grampo'; this.trick = o.fino && this.stage >= 3; this.bal = null;
    if (vale) { const q = !o.perfect ? 1 : o.fino ? 3 : 2; this.vy = G.salto[q]; const T = (this.vy + Math.sqrt(this.vy ** 2 + 2 * TUNE.gravity * Math.max(0, this.y - n.y))) / TUNE.gravity; this.airV = clamp((n.x0 + G.cai[q] - this.x) / T, G.vel[0], G.vel[1]); }
    else { this.vy = G.raio * b.w * Math.sin(b.a) + 190; this.airV = G.raio * b.w * Math.cos(b.a) + 90; } // cedo: sai só com o que o corpo tinha, e isso não atravessa
    this.v0 = this.vy; this.apex = this.y; this.rollAge = -1; this.beira = -1; this.tombo = ''; this.set('air'); this.hk.grampo?.(vale ? 'soltou' : 'cedo');
  }
  // ——— Descida de Papel ——— quem começa mais cedo desce mais alto, e por isso chega mais rápido na ponta
  private desliza() { this.descV = TUNE.base * this.ritmo * (this.emb || this.mult); this.descY = this.y; this.set('descida'); }

  private err(why: Causa, o?: Obs | null) {
    const d: Dir = why === 'testa' || why === 'duro' ? 'down' : 'up', cedo = why !== 'apoio' && !!o && this.sw.o === o && this.sw.d === d;
    if (o) { o.done = true; o.hit = 1; } this.brake = .14; this.airV *= .85; this.errT = 0; this.errD = d; this.buf = ''; this.hk.error(why, cedo);
    if (this.st !== 'air') this.estala(); // no ar, quem decide é o chão em que ele cair
  }
  private cai(g: Golpe) { this.golpe = g; this.set('stumble', GOLPE[g].dur); }
  private ok(o: Obs, move = this.move) { o.done = true; this.hk.clean(o, !o.perfect ? 1 : o.fino ? 3 : 2, move); }
  // Na pista de impulso, o embalo anda junto com a física: mesmo passo, mesmo resultado em qualquer tela
  private embala(dt: number) {
    const I = this.imp; if (!I.ativo && this.st !== 'air' && this.st !== 'fall' && this.st !== 'caught') { const o = this.nextObs(); if (o?.pista && this.x >= o.x0 - o.pista && this.x < o.x0) { I.entra(I.v || this.mult); this.hk.salto?.('entrou'); } }
    const q = I.update(dt, this.mult); if (q) this.hk.salto?.(q);
  }
  private startClimb(dur: number) { this.tt = null; if (this.imp.v) this.imp.zera(); this.from = { x: this.x, y: this.y }; this.set('climb', dur); }

  update(dt: number) {
    this.t += dt; this.errT += dt; if (this.pesado) this.slow = .5; else if (this.brake > 0) { this.brake -= dt; this.slow = Math.max(.58, this.slow - dt * 3.2); } else this.slow = Math.min(1, this.slow + dt * .9);
    if (this.buf) {
      this.bufT -= dt;
      if (this.bufT <= 0) this.buf = '';
      else if (!this.busy && this.st !== 'air' && this.st !== 'salva') { const b = this.buf; this.buf = ''; this.swipe(b); }
    }
    if (this.trinca > 0 && ((this.trinca -= dt) <= 0 || this.x > this.floor.x1 - 10)) this.rompe();
    if (this.lv.papel) this.rasga(dt); if (this.lv.corrida) this.embala(dt);
    if (this.aguarda > 0 && (this.aguarda -= dt) <= 0) { this.err('duro', this.pend); this.cai('duro'); }
    if (this.emb && this.st !== 'air' && !this.floor.desce) { this.emb += (this.mult - this.emb) * (1 - Math.exp(-dt * LAD.inercia)); if (this.emb - this.mult < .02 || this.st === 'stumble' || this.st === 'fall' || this.st === 'hang') this.emb = 0; }
    if (this.tt && (this.st === 'quica' || this.st === 'apoio')) this.desvio += (this.tt.bx - W.vao / 2 + W.pe - this.x - this.desvio) * Math.min(1, dt * 9) - (this.st === 'quica' ? this.tt.vx * dt * (1 - Math.min(1, dt * 9)) : 0); else if (this.desvio) { this.desvio *= Math.exp(-dt * 4); if (Math.abs(this.desvio) < .05) this.desvio = 0; }
    const { floors, obs } = this.lv, nf = floors[this.fi + 1], v = this.speed;
    switch (this.st) {
      case 'run': case 'prep': case 'stick': case 'stumble': case 'slide': case 'roll': case 'descida': {
        if (this.armada && this.x >= this.armada.x0) { const o = this.armada; this.armada = null; this.pulso = this.x; this.move = 'mola'; this.cur = null; this.launch(); void o; break; }
        this.x += v * dt * (this.st === 'stick' ? 1 - .5 * Math.sin(Math.PI * Math.min(1, this.t / this.dur)) : this.st === 'stumble' ? GOLPE[this.golpe].resto(Math.min(1, this.t / this.dur)) : 1); // crava os pés sem parar de repente
        if (this.floor.rampa || this.floor.desce) this.y = this.floor.y + subida(this.floor, this.x);
        if (this.floor.desce) { if (this.st === 'slide' || (this.emb && this.st === 'run')) { if (this.emb) this.set('descida'); else this.desliza(); } if (this.st === 'descida' || (this.st === 'prep' && this.emb)) this.emb = Math.sqrt(this.descV ** 2 + 2 * LAD.embalo * Math.max(0, this.descY - this.y)) / (TUNE.base * this.ritmo); }
        if (this.st === 'prep') { if (this.t > this.dur || this.x > this.floor.x1 - 8) { this.launch(); break; } }
        else if (this.st !== 'run' && this.st !== 'descida' && this.t > this.dur && !(this.st === 'slide' && this.underBar())) this.set('run');
        for (const o of obs) {
          if (o.done || o.x0 > this.x + 30) continue;
          if (o.kind === 'h' && this.x > o.x0 - 8) { const g: Golpe = this.st === 'slide' || this.st === 'roll' ? 'pes' : o.h >= ALTO ? 'peito' : o.x1 - o.x0 >= LARGO ? 'barriga' : 'canela'; this.err(g, o); this.cai(g); }
          if (o.kind === 'b' && this.x > o.x0 - 26) { // a cabeça vai na frente do corpo
            const low = this.st === 'slide' || this.st === 'roll';
            if (!low) { this.err('testa', o); this.cai('testa'); }
            else if (this.x > o.x1) this.ok(o, 'slide');
          }
        }
        if (nf && this.x >= this.floor.x1) {
          if (nf.x0 === this.floor.x1 && nf.y === this.floor.y) this.fi++;
          else if (nf.x0 === this.floor.x1 && nf.y > this.y) {
            this.armada = null;
            this.x = nf.x0 - 14; this.err('parede', obs.find(o => (o.kind === 'w' && o.x0 === nf.x0) || (o.kind === 'm' && o.x1 === nf.x0))); this.set('slam', .34);
          } else {
            const slid = this.st === 'slide' || this.st === 'roll';
            this.vy = 0; this.apex = this.y; this.trick = false; this.rollAge = slid ? 0 : -1; this.move = 'jump'; this.v0 = TUNE.jump; this.airV = v; this.tombo = ''; this.beira = nf.x0 > this.floor.x1 ? 0 : -1; this.set('air');
          }
        }
        break;
      }
      case 'air': {
        const py = this.y;
        if (this.voo) { if (this.voo === 'aviao') this.vy = Math.max(this.vy, 62 + TUNE.gravity * dt); else this.vy += (TUNE.gravity - 480) * dt; }
        this.x += this.airV * dt; this.vy -= TUNE.gravity * dt; this.y += this.vy * dt;
        this.apex = Math.max(this.apex, this.y);
        if (this.rollAge >= 0) this.rollAge += dt;
        if (this.pega && this.x >= this.pega.x) { const P = this.pega; this.pega = null; if (Math.abs(this.y - P.y) < 46) { this.agarra(P.o); break; } }
        if (this.beira >= 0 && (this.beira += dt) > BEIRA) { this.fallIn(); break; } // pisou no vazio: perde o equilíbrio
        for (const o of obs) {
          if (o.done || o.x0 > this.x || (o.kind !== 'h' && o.kind !== 'b')) continue;
          if (o.x1 < this.x) { if (o.kind === 'h') { if (this.move !== 'barreira' || o.tipo !== 'lapis-rolante') o.perfect = false; this.ok(o, o.tipo === 'lapis-rolante' ? 'barreira' : 'jump'); } continue; }
          if (o.kind === 'h' && this.y < o.y + o.h) { this.err('canela', o); this.tombo = 'barriga'; this.vy = Math.max(this.vy, 120); }
          if (o.kind === 'b' && this.y + 92 > o.y + o.h) { this.err('testa', o); this.tombo = 'testa'; this.trick = false; this.vy = Math.min(this.vy, -200); }
        }
        if (nf && this.x + 13 >= nf.x0 && this.y < nf.y - 8 && py < nf.y) {
          const wall = nf.x0 === this.floor.x1, up = nf.y - this.y;
          const alta = wall && this.move !== 'tictac' && !this.tt ? this.fresta() : null; if (alta && this.y > this.floor.y + 24) { this.comeca(alta, 1); this.x = this.tt!.bx; this.vy = 0; this.set('apoio'); this.hk.tictac?.('apoio', 0); break; } // pulou cedo e bateu no ar: já é o primeiro apoio
          if (wall ? up < 200 : up < 48) {
            this.x = nf.x0 - 13;
            const o = obs.find(k => k.x1 === nf.x0 && !k.done && (k.kind === 'w' || k.kind === 'g'));
            if (o && !wall) o.perfect = false;
            this.cur = o ?? null; if (!wall || this.move !== 'wallrun') this.move = 'climb';
            this.startClimb(this.move === 'wallrun' ? .17 + up * .0019 : .22 + up * .0024); break;
          }
          if (wall) { this.x = nf.x0 - 14.5; this.airV = 0; break; } // alto demais para agarrar: escorrega até o pé da parede
          this.x = nf.x0 - 13; if (!wall && up < ALCANCE) { this.pendura(obs.find(k => k.kind === 'g' && k.x1 === nf.x0)); break; } this.fallIn(); break;
        }
        let i = -1; for (let k = Math.max(0, this.fi - 1); k < floors.length && floors[k].x0 <= this.x; k++) if (this.x < floors[k].x1) i = k;
        if (i >= 0 && this.vy <= 0 && this.y <= (floors[i].desce ? floors[i].y + subida(floors[i], this.x) : floors[i].y)) this.land(i);
        else if (this.y < Math.min(this.floor.y, nf?.y ?? 0) - (this.move === 'longleap' ? 130 : 70)) this.fallIn();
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
        if (this.u >= 1) { this.fi++; this.y = f.y; if (this.cur) this.ok(this.cur); this.cur = null; this.pesado = false; this.set('run'); }
        break;
      }
      case 'balanco': this.balanca(dt); break;
      case 'quica': case 'apoio': this.paredes(dt); break;
      case 'slam': if (this.t > this.dur) this.set('wall'); break; // fica com as mãos na parede até um novo gesto para cima
      case 'wall': break;
      case 'salva': { const u = this.u = clamp(this.t / this.dur), f = nf!, e = u * (2 - u); this.x = this.from.x + (f.x0 - 13 - this.from.x) * u; this.y = this.from.y + (f.y - PENDURA - this.from.y) * e + 26 * Math.sin(Math.PI * u); if (u >= 1) this.pendura(null); break; }
      case 'hang': this.u = clamp(this.t / SEGURA); this.x = nf!.x0 - 13; this.y += (nf!.y - PENDURA - 9 * this.u ** 3 - this.y) * Math.min(1, dt * 22); if (this.t > SEGURA) { this.vy = -60; this.airV = 0; this.set('fall'); this.hk.fim(); } break; // as mãos vão escorregando
      case 'fall':
        if (this.chance && this.t > REAGE) { this.chance = false; this.hk.fim(); }
        if (this.landed < 0) break; this.vy -= 900 * dt; this.y += this.vy * dt; this.x += this.airV * dt; this.airV *= Math.exp(-dt * 1.6);
        const solto = this.floor.papel, vao = 15 + 33 * clamp((this.t - .1) * 3.4); if (nf && this.x > nf.x0 - vao) { this.x = nf.x0 - vao; this.airV = -45; } if (!solto) this.x = Math.max(this.x, this.floor.x1 + Math.min(vao, 36)); // raspa nas bordas; girando, o corpo ocupa mais espaço
        if (this.y < this.floor.y - this.fundo) { this.y = this.floor.y - this.fundo; this.landed = -1; this.hk.act('fall'); }
        break;
      case 'caught': if (this.x > this.floor.x1 || this.tt) break; // apagado ainda pendurado
        this.x = Math.max(this.x, Math.min(this.floor.x1 - 12, this.x + 150 * Math.exp(-3.4 * this.t) * dt)); // ainda tenta correr
        this.y += (this.chao - this.y) * Math.min(1, dt * 10); break;
    }
  }
  // O rasgo começa pouco depois do primeiro contato e vem quase na velocidade da corrida: quem não erra nunca é alcançado
  private rasga(dt: number) {
    const f = this.floor, pisa = this.st !== 'air' && this.st !== 'vault' && this.st !== 'climb' && this.st !== 'fall' && this.st !== 'salva' && this.st !== 'hang' && this.st !== 'caught';
    if (f.papel && pisa && this.rasgoFi !== this.fi) { this.rasgoFi = this.fi; this.rasgoT = 0; this.rasgo = Math.max(f.x0, this.x - 30); }
    if (this.rasgoFi < 0) return; if ((this.rasgoT += dt) > PAPEL.espera) this.rasgo = Math.min(this.lv.floors[this.rasgoFi].x1, this.rasgo + TUNE.base * this.ritmo * PAPEL.avanco * dt);
    if (this.lv.regra! >= 2) { if (this.fi === this.rasgoFi) this.rasgo = Math.min(this.rasgo, Math.max(f.x0, this.x - PAPEL.perto)); return; } // regra 2: o rasgo vem colado, mas quem derruba é o erro, nunca a demora
    if (pisa && this.fi === this.rasgoFi && f.papel && this.x < this.rasgo) { this.cedeu = true; this.vy = 0; this.airV = this.speed; this.fallIn(); }
  }
  // Regra 2: papel rasgado não perdoa. Um erro em cima dele abre uma trinca debaixo dos pés e, um instante depois, a folha cede. Não há beirada para agarrar.
  // Só o erro de verdade chega aqui, o mesmo que zera o combo: gesto a mais, adiantado ou repetido que ainda acerta não conta
  private estala() { if (!(this.lv.regra! >= 2) || !this.floor.papel || this.trinca > 0 || this.cedeu) return; this.trinca = PAPEL.estala; this.trincaX = this.x; this.hk.papel?.('estala'); }
  private rompe() {
    this.trinca = 0; this.trincaX = this.x; this.cedeu = true; this.chance = false; this.fundo = FUNDO; this.aguarda = 0; this.armada = null; this.pega = null; this.buf = ''; this.tombo = ''; this.rollAge = -1; this.trick = false; if (this.imp.v) this.imp.zera();
    this.vy = 0; this.airV = this.speed * .55; this.set('fall'); this.hk.papel?.('rompe'); this.hk.fim();
  }
  private fallIn() {
    const o = this.lv.obs.find(k => k.kind === 'g' && k.x1 === this.lv.floors[this.fi + 1].x0);
    this.fundo = (o?.fundo ?? FUNDO) + (this.floor.desce ?? 0); this.pega = null; if (o?.pista) { this.hk.salto?.('faltou'); this.imp.zera(); }
    this.vy = Math.max(this.vy, -120); this.rollAge = -1; this.trick = false; this.chance = this.lv.floors[this.fi + 1].x0 - this.x < (this.move === 'longleap' ? 160 : 235); this.err('buraco', o); this.set('fall'); if (!this.chance) this.hk.fim(); // longe demais da beirada: não há o que agarrar
  }
  private pendura(o?: Obs | null) { if (this.lv.corrida) { this.imp.zera(); this.hk.salto?.('beirada'); } this.vy = 0; this.rollAge = -1; this.trick = false; if (o !== null) this.err('beirada', o); this.set('hang'); }
  private land(i: number) {
    if (this.tt) { const q = this.tt.o; this.tt = null; this.pega = null; this.fi = i; this.y = this.floor.y; this.impact = -this.vy; this.landed++; this.vy = 0; this.trick = false; const armado = this.rollAge >= 0; this.rollAge = -1; if (!q.done) this.ok(q, 'tictac'); this.set(armado ? 'roll' : 'run', armado ? .42 : 0); return; }
    this.pega = null; if (this.lv.floors[i].desce) { this.fi = i; this.y = this.chao; this.impact = -this.vy; this.landed++; this.vy = 0; const armado = this.rollAge >= 0; this.rollAge = -1; this.trick = false; for (const q of this.lv.obs) if (!q.done && q.x1 <= this.x) this.ok(q); if (armado && !this.emb) this.desliza(); else this.set(this.emb ? 'descida' : 'run'); return; } // na ladeira o chão acompanha a queda: ninguém se machuca
    const fell = this.apex - this.lv.floors[i].y, armed = this.rollAge >= 0, age = this.rollAge;
    this.fi = i; this.y = this.floor.y; this.impact = -this.vy; this.landed++; this.vy = 0; this.rollAge = -1; this.trick = false;
    const o = this.lv.obs.find(k => !k.done && (k.kind === 'g' || k.kind === 'd' || k.kind === 'm') && k.x1 <= this.x);
    if (this.move === 'longleap' && o?.pista) { // depois do voo o embalo continua no chão. Do outro lado mais baixo, sem rolar, dói
      this.imp.solta(); this.hk.salto?.('cruzou'); if (o.tipo !== 'precipicio-baixo') { this.ok(o); if (armed) this.set('roll', .42); else this.set('run'); return; }
      if (armed) { this.ok(o); this.set('roll', .5); return; }
    }
    if (fell > TUNE.hardFall && this.move !== 'dobra' && this.move !== 'grampo') { // a dobra lança para a frente, não para baixo: não pede rolamento
      if (!armed) { this.pend = o ?? null; this.aguarda = ROLA; this.set('stick', .2); return; } // agacha com o impacto; só vira erro se o gesto não vier logo
      if (o) { if (o.kind === 'd') avalia(o, age); this.ok(o, 'roll'); }
      this.set('roll', .42);
    } else if (this.tombo) { if (o) this.ok(o); const g = this.tombo; this.tombo = ''; this.cai(g); this.estala(); }
    else { if (o) this.ok(o); if (armed) this.set('slide', .45); else if (this.move === 'precision' && this.floor.x1 - this.floor.x0 < CURTA) this.set('stick', .2); else this.set('run'); }
  }
}
