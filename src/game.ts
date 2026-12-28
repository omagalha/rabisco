import { Montador, buildLevel, type Floor, type Fonte, type Level, type Obs, type Pista } from './level';
import { METRO } from './medidas';
import type { Ato } from './atos';
import { FUNDO, Player, type Causa, type State } from './physics';
import type { Dir } from './input';
import { Flow, MAX, NOTAS, type Nota } from './flow';
import { NOME, type Move } from './parkour';
import type { TipoId } from './obstaculos';
import { sfx } from './audio';
import { REGRAS } from './regras';
import { TOPO, type Momento } from './supercorrida';
import { DERROTA, Eraser, type Pose } from './eraser';
import { THEMES } from './render';

export interface Part { x: number; y: number; vx: number; vy: number; r: number; life: number; max: number; c: string }
const MAXP = 120, FX = { poeira: 0, respingo: 1, pincel: 2, arco: 3, giz: 4, linhas: 5, pingos: 6, estrela: 7, anel: 8, vel: 9, risco: 10, ret: 11, mundo: 12, mundinho: 13 }; // os dois últimos são desenhados pelo estilo do mundo (cenas/)
const FARELO = [['#e0758b', '#e0758b'], ['#c3d2dc', '#e0758b'], ['#17131c', '#e0758b'], ['#8cc7c0', '#f0967b'], ['#e8c9a4', '#a8433a'], ['#b9a8ff', '#ff7fb0'], ['#ffe2b8', '#e8604a']]; // o que a borracha solta em cada mundo
export interface Ono { x: number; y: number; s: string; t: number; r: number; n: number; forte: boolean; ruim: boolean }
// Som escrito de cada manobra na página de quadrinhos
const ONO: Record<Move, string> = { speed: 'VUP!', kong: 'TUM!', lazy: 'FLOP!', dash: 'ZUUM!', wallrun: 'TAP TAP!', climb: 'HUP!', flip: 'VUUSH!', roll: 'TUMP!', slide: 'SHHHH!', precision: 'TOC!', jump: 'HOP!', mola: 'BÓIN!', dobra: 'FLAP!', barreira: 'HOP!', longleap: 'VOOOSH!', grampo: 'CLAC!', descida: 'SHHHUP!', tictac: 'TIC TAC!' };
const ONO_ERRO: Record<Causa, string> = { canela: 'TÓIN!', peito: 'POW!', barriga: 'UGH!', pes: 'TAC!', testa: 'BONK!', duro: 'BAM!', parede: 'PAF!', buraco: '', beirada: 'AGH!', apoio: 'IIIH!' };
// O que aconteceu e o que fazer da próxima vez
const ERROS: Record<Causa, [string, string]> = {
  canela: ['tropeçou', 'caixa: deslize ↑'], peito: ['bateu de peito', 'caixa: deslize ↑'], barriga: ['de barriga!', 'caixa: deslize ↑'], pes: ['bateu os pés', 'caixa é por cima ↑'],
  testa: ['bateu a cabeça', 'régua: deslize ↓'], duro: ['caiu duro', 'deslize ↓ antes do chão'], parede: ['deu de cara', ''], buraco: ['escorregou!', ''], beirada: ['agarrou!', ''], apoio: ['perdeu o apoio', 'deslize ↑ a cada parede'],
};
// Modo sem fim: quanto existe pronto à frente, quanto fica guardado atrás (a borracha e a câmera ainda usam) e de quanto em quanto as coordenadas voltam para perto de zero.
// 31200 é múltiplo de todas as tramas do papel (26, 100, 480, 30, 96), então a volta não mexe em nenhum desenho
const FRENTE = 3600, ATRAS = 1700, RECENTRA = 31200;
export const STEP = 1 / 120; // a física anda sempre em passos iguais, em qualquer tela

// O mesmo jogo sem nenhum som: para o fantasma e para adiantar um replay
const MUDO = new Proxy(() => undefined, { get: () => MUDO }) as unknown as typeof sfx;

export class Game {
  // Ganchos do gravador e do reprodutor (src/replay). Só observam ou entregam gestos: sem eles, nada muda
  passos = 0; aoPasso: (() => void) | null = null; aoGesto: ((g: Dir | 'retoma' | 'sem-aula') => void) | null = null; antes: (() => void) | null = null; private voz = sfx; private mudo = false;
  cala() { const s = this.voz, m = this.mudo; this.voz = MUDO; this.mudo = true; return () => { this.voz = s; this.mudo = m; }; }
  retoma() { this.scale = .1; this.aoGesto?.('retoma'); } // o tempo reabre suave depois da pausa, em uns 100 ms
  semAula() { if (!this.hints) return; this.hints = false; this.aoGesto?.('sem-aula'); }
  assenta() { const w = this.was, p = this.p, e = this.era, o = this.erWas; w.x = p.x; w.y = p.y; w.t = p.t; w.u = p.u; w.vy = p.vy; w.serial = p.serial; o.x = e.x; o.y = e.y; o.tilt = e.tilt; o.squash = e.squash; o.wiped = e.wiped; this.acc = 0; this.blend(1); } // depois de adiantar em silêncio: nada para interpolar
  limpa() { this.pops.length = this.avisos.length = 0; } // o fantasma não mostra efeitos
  level: Level; tutDone = false; parts: Part[] = Array.from({ length: MAXP }, () => ({ x: 0, y: 0, vx: 0, vy: 0, r: 0, life: 0, max: 1, c: '' })); private nextPart = 0; pops: { x: number; y: number; s: string; sub: string; life: number; big: boolean; bad: boolean; nota: number }[] = [];
  p: Player; v: Player; private acc = 0; private was = { x: 0, y: 0, t: 0, u: 0, vy: 0, serial: 0 }; alpha = 1;
  era: Eraser; er: Pose = { x: -320, y: 60, tilt: 9, squash: 0, wiped: -400 }; private erWas: Pose = { ...this.er }; // borracha: a de verdade e a interpolada para desenhar
  botT = { h: .18, b: .18, g: .09, w: .24 }; flow = new Flow(); sinceMax = 9; notas = [0, 0, 0, 0]; tatil: number[] | null = null; tempo = 0; espera: '' | 'up' | 'down' = ''; errors = 0; score = 0; shake = 0; scale = 1;
  cor = '#e0322c'; over: '' | 'caught' | 'fell' | 'win' = ''; motivo = ''; overT = 0;
  constructor(public demo: boolean, public hints: boolean, pista: Pista | string, private avisa?: (a: Ato) => void, private encerra?: (g: Game) => boolean) {
    if (typeof pista === 'string') pista = { percurso: pista }; this.fonte = pista.fonte ?? null; if (this.fonte) { this.fonte.jogo = this; this.monta = new Montador(); this.level = this.monta.lv; this.level.end = Infinity; while (this.monta.x < FRENTE) this.fonte.alimenta(this.monta, 0); } else this.level = buildLevel(pista); this.level.regra = pista.regra ?? 1; this.era = new Eraser(pista.borracha ? { ...REGRAS.borracha, ...pista.borracha } : undefined); this.era.on = pista.borracha !== false;
    this.p = new Player(this.level, { clean: (o, q, m) => this.clean(o, q, m), error: (w, c) => this.error(w, c), late: () => this.pop('tarde demais', false, true), fim: () => this.caiu(), act: s => this.act(s), salto: m => this.supercorrida(m), grampo: m => this.grampo(m), tictac: (m, n) => this.tictac(m, n), papel: m => this.papel(m) }); this.p.ritmo = pista.velocidade ?? 1; this.v = Object.create(this.p) as Player; this.blend(1);
    this.era.onRub = f => this.rub(f); this.era.onFase = (n, a) => this.fase(n, a); this.era.onBote = () => this.escapou(); this.era.onArma = () => { if (!this.demo) this.voz.arma(); }; this.era.onPancada = f => this.pancada(f);
  }
  // ——— Modo sem fim ———
  private fonte: Fonte | null = null; private monta: Montador | null = null; private faxina = 0; aoDeslocar: ((d: number) => void) | null = null;
  faixaMax = 0; faixa(f: number, nome: string) { this.faixaMax = Math.max(this.faixaMax, f); this.ato({ t: 'faixa', faixa: f }); this.avisos.push({ s: nome, tipo: 'faixa' }); }
  avisos: { s: string; tipo: 'marco' | 'recorde' | 'faixa' | 'caderno' }[] = []; // o painel lê e apaga
  cadernos = 1; private vistos = 0; caderno(e: number, nomes: readonly string[]) { this.vistos ||= 1 << this.level.estilos![0]; this.vistos |= 1 << e; this.cadernos = [0, 1, 2, 3, 4, 5, 6].filter(i => this.vistos >> i & 1).length; this.avisos.push({ s: nomes[e], tipo: 'caderno' }); } // entrou no papel de outro caderno
  marco(m: number) { this.ato({ t: 'marco', metros: m }); this.avisos.push({ s: m < 1000 ? `${m} m` : `${m / 1000} km`, tipo: 'marco' }); }
  bateu(m: number) { this.ato({ t: 'distancia', metros: m }); this.avisos.push({ s: 'Novo recorde!', tipo: 'recorde' }); this.tatil = [22, 45, 22, 45, 60]; }
  get infinito() { return !!this.fonte; } get proximoPapel() { return this.fonte?.proximo; } get base() { return this.p.base; } get percorrido() { return this.p.base + this.p.x; }
  get estilo() { return this.estiloDe(this.folhaAt(this.p.x)); } estiloDe(folha: number) { const l = this.level; return l.estilos ? l.estilos[folha] ?? 0 : l.estilo; }
  // Um trecho por passo, bem antes de aparecer; o que ficou para trás é solto. O tamanho da pista na memória não depende da distância
  private segue() {
    const m = this.monta!, lv = this.level, p = this.p; if (m.x - p.x < FRENTE) { this.fonte!.alimenta(m, p.base); lv.versao++; }
    if (++this.faxina < 60) return; this.faxina = 0; this.fonte!.vive?.(this.percorrido / METRO); const lim = Math.min(p.x, this.era.on ? this.era.wiped : p.x) - ATRAS;
    let n = 0; while (n < p.fi - 1 && lv.floors[n].x1 < lim) n++; if (n) { lv.floors.splice(0, n); p.fi -= n; if (p.rasgoFi >= 0) p.rasgoFi -= n; }
    let k = 0; while (k < lv.obs.length && lv.obs[k].x1 < lim) k++; if (k) { lv.obs.splice(0, k); lv.boxes = lv.boxes.filter(o => o.x1 >= lim); lv.bars = lv.bars.filter(o => o.x1 >= lim); }
    let g = 0; while (g < lv.pages.length - 1 && lv.pages[g + 1] < lim) g++; if (g) { lv.pages.splice(0, g); lv.temas.splice(0, g); lv.estilos?.splice(0, g); this.pag -= g; }
    while (lv.bilhetes.length && lv.bilhetes[0].x < lim) lv.bilhetes.shift(); while (lv.marcas.length && lv.marcas[0].x < lim) lv.marcas.shift(); if (n || k || g) lv.versao++;
    if (p.x > RECENTRA * 2) this.desloca(RECENTRA);
  }
  private desloca(d: number) {
    const lv = this.level; for (const f of lv.floors) { f.x0 -= d; f.x1 -= d; } for (const o of lv.obs) { o.x0 -= d; o.x1 -= d; } lv.pages = lv.pages.map(x => x - d); for (const q of lv.bilhetes) q.x -= d; for (const q of lv.marcas) q.x -= d;
    this.monta!.x -= d; this.p.desloca(d); this.was.x -= d; this.era.desloca(d); this.erWas.x -= d; this.erWas.wiped -= d; this.er.x -= d; this.er.wiped -= d; this.ondaX -= d; for (const l of [this.parts, this.pops, this.fxs, this.onos, this.riscos]) for (const q of l) q.x -= d; lv.versao++; this.aoDeslocar?.(d);
  }
  // Avança o tempo real em passos fixos e devolve o jogador interpolado entre os dois últimos
  // Cada gesto entra no passo da física em que o dedo de fato o fez, e não no começo do próximo quadro: 30 ou 120 quadros dão o mesmo resultado
  private fila: { d: Dir; idade: number; ficou: boolean }[] = []; // idade = há quantos segundos o dedo fez o gesto
  toque(d: Dir, idade: number) { if (!this.over) this.fila.push({ d, idade, ficou: false }); }
  esquece() { this.fila.length = 0; }
  advance(dt: number) {
    for (const q of this.fila) if (q.ficou) q.idade += dt;
    this.acc = Math.min(this.acc + dt, REGRAS.quadroMaximo + STEP); const w = this.was, p = this.p; // travou? descarta o excesso em vez de acelerar o jogo
    while (this.acc >= STEP - 1e-9) { this.antes?.(); while (this.fila.length && this.fila[0].idade > this.acc - STEP + 1e-9) this.swipe(this.fila.shift()!.d); this.acc -= STEP; w.x = p.x; w.y = p.y; w.t = p.t; w.u = p.u; w.vy = p.vy; w.serial = p.serial; const e = this.era, o = this.erWas; o.x = e.x; o.y = e.y; o.tilt = e.tilt; o.squash = e.squash; o.wiped = e.wiped; this.update(STEP); }
    for (const q of this.fila) q.ficou = true; this.blend(Math.max(0, this.acc / STEP));
  }
  private blend(a: number) {
    const w = this.was, p = this.p, v = this.v, same = w.serial === p.serial, near = Math.abs(p.x - w.x) < 40 && Math.abs(p.y - w.y) < 40, k = near ? a : 1; this.alpha = a;
    v.x = w.x + (p.x - w.x) * k; v.y = w.y + (p.y - w.y) * k; v.t = same ? w.t + (p.t - w.t) * a : p.t; v.u = same ? w.u + (p.u - w.u) * a : p.u; v.vy = same ? w.vy + (p.vy - w.vy) * a : p.vy; const e = this.era, o = this.erWas, r = this.er; r.x = o.x + (e.x - o.x) * a; r.y = o.y + (e.y - o.y) * a; r.tilt = o.tilt + (e.tilt - o.tilt) * a; r.squash = e.squash; r.wiped = o.wiped + (e.wiped - o.wiped) * a;
  }
  // Partículas reaproveitadas: nenhuma é criada durante a corrida
  private emit(x: number, y: number, vx: number, vy: number, r: number, life: number, c: string) { if (this.mudo) return; const q = this.parts[this.nextPart]; this.nextPart = (this.nextPart + 1) % MAXP; q.x = x; q.y = y; q.vx = vx; q.vy = vy; q.r = r; q.life = q.max = life; q.c = c; }
  get alive() { let n = 0; for (const q of this.parts) if (q.life > 0) n++; return n; }
  get combo() { return this.flow.combo; } get best() { return this.flow.best; }
  folhaAt(x: number) { let i = 0; while (i < this.level.pages.length - 1 && x >= this.level.pages[i + 1]) i++; return i; }
  pageAt(x: number) { return this.level.temas[this.folhaAt(x)]; } // o tema da página, não o número dela
  swipe(d: Dir) { if (this.over) return; this.aoGesto?.(d); this.level.rotas?.gesto(d, this.p.x); this.p.swipe(d); }
  private pop(s: string, big = false, bad = false, sub = '', nota = 0) { this.pops.push({ x: this.p.x + 30, y: this.p.y + 130, s, sub, life: 1, big, bad, nota }); }
  private burst(n: number, up: number, c = THEMES[this.pageAt(this.p.x)].ink, x = this.p.x) {
    for (let i = 0; i < n; i++) this.emit(x + Math.random() * 16 - 8, this.p.y + 3, this.p.speed * .5 + Math.random() * 180 - 130, Math.random() * up, 1 + Math.random() * 2.4, .3 + Math.random() * .3, c);
  }
  // Pingos de tinta a cada apoio do pé, mais fortes conforme o estágio
  footfall(x: number) { const I = this.p.imp, s = Math.max(this.flow.stage, Math.round(I.e * 4)); if (I.e > .12 && !this.over) { const q = this.riscos[this.riscoN = (this.riscoN + 1) % 26]; q.x = x; q.y = this.p.y; q.f = I.e; q.t = 0; } if (!this.demo && !this.over) this.voz.passo(Math.max(this.flow.level, I.e * 1.3)); if (s) this.burst(s + Math.min(2, Math.floor(this.combo / 20)), 50 + 28 * s, s > 2 && Math.random() < .5 ? this.cor : undefined, x); }
  // Pouso: a poeira abre para os dois lados, rente ao chão, conforme a força da queda
  private poeira(impacto: number) {
    const f = Math.min(1, impacto / 950), n = Math.round(4 + 16 * f * f), t = THEMES[this.pageAt(this.p.x)];
    for (let i = 0; i < n; i++) { const l = i & 1 ? 1 : -1, k = Math.random(); this.emit(this.p.x + l * (4 + 8 * k), this.p.y + 3, this.p.speed * .35 + l * (60 + 210 * f * k), 25 + (40 + 110 * f) * Math.random(), 1.2 + (1 + 2.2 * f) * Math.random(), .28 + .3 * f * Math.random() + .1, i % 3 ? t.soft : t.ink); }
  }
  // Tinta do acerto, na medida da precisão: BOM pinga, ÓTIMO respinga, PERFEITO espirra. Combos altos dão mais força.
  private tinta(nota: Nota, top: boolean) {
    const k = 1 + .5 * Math.min(1, this.combo / 30), n = Math.round([0, 2, 6, 13][nota] * k), quadrinhos = THEMES[this.pageAt(this.p.x)].f === 2, E = this.estilo, ac = THEMES[this.pageAt(this.p.x)].accent;
    for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 1.15 - .25, v = (nota === 3 ? 230 : 150) * (.45 + Math.random() * .8) * k; this.emit(this.p.x - 6, this.p.y + 46, this.p.speed * .5 + Math.cos(a) * v, Math.sin(a) * v, 1 + Math.random() * (nota === 3 ? 3.2 : 1.8), .3 + Math.random() * .3, i % 4 ? this.cor : ac); }
    if (top) this.fx(FX.anel, 0, 66, 230, .6, this.cor); else if (nota === 3 && this.combo % 10 === 0) this.fx(FX.anel, 0, 66, 190, .5, this.cor);
    else if (E && nota > 1) this.fx(nota === 3 ? FX.mundo : FX.mundinho, -34, 88, (nota === 3 ? 104 : 62) * k, nota === 3 ? .46 : .34, this.cor, (this.fxN & 1 ? 1 : -1) * .16, .92);
    else if (nota === 3 && !quadrinhos) this.fx(FX.estrela, -24, 80, 118 * k, .42, this.cor); else if (nota === 2 && !quadrinhos) this.fx(FX.respingo, -26, 74, 78 * k, .34, this.cor, 0, .65);
  }
  // Cada vai e vem solta farelo e som, mais fortes quanto mais perto
  private rub(f: number) {
    const e = this.era; if (!this.demo && e.end < 0 && e.fase >= 2) this.voz.esfrega(e.danger); const n = Math.round(2 + 5 * f);
    for (let i = 0; i < n; i++) this.emit(e.x - Math.random() * 70, e.y - 40 + Math.random() * 60, 120 - Math.random() * 260 + this.p.speed * .3, 90 - Math.random() * 60, 1.6 + Math.random() * 2, .5 + Math.random() * .3, i % 3 ? FARELO[this.estilo][i % 3 - 1] : THEMES[this.pageAt(e.x)].soft);
    if (e.end > .4 && e.end < 1.7) { const c = e.end > 1.25 ? this.cor : THEMES[this.pageAt(this.p.x)].ink; for (let i = 0; i < 7; i++) this.emit(this.p.x + Math.random() * 50 - 25, this.p.y + 15 + Math.random() * 80, Math.random() * 260 - 130, 60 + Math.random() * 160, 1.2 + Math.random() * 2.4, .55, c); }
  }
  // Vida das mecânicas ambientais: o papel solta fiapos enquanto cede, o lápis faz barulho ao se aproximar
  private barulho = 0; private somMola: Obs | null = null; private somMexe: Obs | null = null; private somPara: Obs | null = null; // de quem foi o último som: cada peça faz o seu uma vez só
  private ambiente(dt: number) {
    const p = this.p; this.barulho -= dt; const o = p.nextObs();
    if (this.level.papel && p.rasgoFi >= 0 && p.rasgo < this.level.floors[p.rasgoFi].x1 && p.st !== 'fall' && this.barulho <= 0) { this.barulho = .085; if (!this.demo) this.voz.rasga(); const t = THEMES[this.pageAt(p.rasgo)], y = this.level.floors[p.rasgoFi].y; for (let i = 0; i < 3; i++) this.emit(p.rasgo - 10 * Math.random(), y - 8 * Math.random(), 60 - 160 * Math.random(), 40 + 90 * Math.random(), 1.6 + 2.2 * Math.random(), .5, i ? t.fill : t.ink); }
    if (this.demo) return; const m = p.prestes; if (m && m !== this.somMola) { const t = (m.x0 - p.x) / Math.max(1, p.speed); if (t < .09) { this.somMola = m; if (t > .03) this.voz.comprime(); } } // o pé chega na mola um instante antes de ela soltar
    const { firme, muda } = REGRAS.ambiente.regua; for (const q of this.level.obs) { // a última troca de altura de cada régua: um som quando começa, outro quando trava
      const d = q.x0 - p.x; if (d > firme + muda) break; if (d < firme - 60 || (q.tipo !== 'regua-desce' && q.tipo !== 'regua-sobe')) continue;
      if (d > firme) { if (this.somMexe !== q) { this.somMexe = q; this.voz.regua((d - firme) / Math.max(1, p.speed)); } } else if (this.somPara !== q) { this.somPara = q; this.voz.reguaPara(); }
    }
  }
  // O lápis que se ouve: o mais próximo à frente, ou o que acabou de passar por baixo dele. Quem bateu nele o fez parar
  ouve: { qual: Obs | null; perto: number } = { qual: null, perto: 0 };
  lapisPerto() {
    const p = this.p, r = this.ouve; r.qual = null; if (this.demo || this.over || p.st === 'fall') return r;
    for (const q of this.level.obs) { const d = q.x0 - p.x; if (d > 620) break; if (q.tipo !== 'lapis-rolante' || q.hit || d < -150) continue; const perto = d > 0 ? 1 - d / 620 : 1 + d / 150; if (!r.qual || perto > r.perto) { r.qual = q; r.perto = perto; } }
    return r;
  }
  impX = 0; impY = 0; private lento = 0; private lentoT = 9; // empurrão da câmera e câmera lenta
  // Realça uma manobra perfeita por um instante, só quando não há nada a fazer logo em seguida e a borracha está longe
  private realce() { const p = this.p, o = this.level.obs.find(q => !q.done && q !== p.cur && q.x0 > p.x + 30); if (this.lentoT < 5 || this.era.fase > 1 || this.hints || (o && p.timeTo(o) < 1)) return; this.lento = .13; this.lentoT = 0; }
  private apice = -1;
  kick = 0; alarm = false; // pedidos para a câmera e para a vibração do aparelho
  private fase(n: number, a: number) {
    if (n === 3 && a < 3) { this.alarm = true; this.ato({ t: 'critico' }); if (!this.demo) this.voz.perto(); }
    if (a === 3 && n < 3 && !this.over && this.era.modo !== 'golpe') { this.pop('Por pouco!', true); this.kick = -.22; }
    else if (a === 2 && n < 2 && this.era.streak > 1) this.kick = -.12;
  }
  fugas = 0; resgates = 0; flowMaximo = 0; sequencia = 0; private seguidos = 0; manobras: Partial<Record<Move, number>> = {}; primor: Partial<Record<Move, number>> = {}; parede = 0; certas: Partial<Record<TipoId, number>> = {}; private subindo = false; // conta para objetivos, estrelas e conquistas
  private ato(a: Ato) { if (!this.demo) this.avisa?.(a); }
  private pulsa = 0;
  // PERFEITO no Crítico: ela dá o bote e erra. O tempo prende por um instante, se o próximo obstáculo deixar
  private escapou() {
    this.fugas++; this.ato({ t: 'fuga' }); this.pop('Escapou por um triz!', true); this.pops[this.pops.length - 1].y += 48; this.kick = -.34; this.tatil = [18, 40, 70]; if (!this.demo) this.voz.escapou(); this.fx(FX.anel, 0, 66, 210, .55, this.cor);
    const p = this.p, o = this.level.obs.find(q => !q.done && q !== p.cur && q.x0 > p.x + 30); if (!this.hints && (!o || p.timeTo(o) > .8)) { this.lento = .3; this.lentoT = 0; }
  }
  // Ela bate na página: o papel treme, a poeira de grafite levanta e sobra farelo
  private pancada(f: number) {
    const e = this.era, t = THEMES[this.pageAt(e.x)]; this.shake = Math.max(this.shake, 9 * f); this.impY -= 300 * f; if (!this.demo) this.voz.pancada(f);
    for (let i = 0; i < 8 + 14 * f; i++) { const l = i & 1 ? 1 : -1, k = Math.random(); this.emit(e.x - 20 + l * 34 * k, e.y - 84, this.p.speed * .2 + l * (80 + 260 * k * f), 60 + 210 * Math.random() * f, 1.5 + 2.6 * Math.random(), .35 + .35 * Math.random(), i % 3 ? FARELO[this.estilo][i % 3 - 1] : t.ink); }
  }
  private caiu() { if (this.over) return; this.over = 'fell'; this.fallSom = false; if (this.travessia && this.faltou) this.ato({ t: 'sem-travessia', motivo: this.motivoVao }); this.motivo = this.faltou && this.travessia ? this.faltou : this.p.cedeu ? this.level.regra! >= 2 ? 'Um erro em cima do papel, e ele rasgou' : 'O papel rasgou' : this.soltou === 'cedo' ? 'Soltou cedo demais' : this.agarrou === this.errors ? 'As mãos escorregaram' : this.cedo ? 'Pulou cedo demais' : 'Faltou pular na beirada'; }
  // Regra 2 do papel rasgado: a trinca abre debaixo dos pés e, logo depois, a folha vai embora com ele
  rompeu = 9; // tempo desde a ruptura, para o desenho dos pedaços
  private papel(m: 'estala' | 'rompe') {
    const p = this.p, t = THEMES[this.pageAt(p.x)], n = m === 'rompe' ? 22 : 7; if (m === 'rompe') { this.rompeu = 0; this.shake = Math.max(this.shake, 12); this.impY -= 260; this.kick = .14; this.tatil = [40, 30, 90]; } else this.tatil = [20];
    if (!this.demo) { if (m === 'rompe') this.voz.rompe(); else this.voz.estala(1); }
    for (let i = 0; i < n; i++) this.emit(p.x + (m === 'rompe' ? 130 : 50) * (Math.random() - .5), p.floor.y - 6 * Math.random(), 260 * (Math.random() - .5), (m === 'rompe' ? 240 : 90) * Math.random(), 1.6 + 2.8 * Math.random(), .4 + .5 * Math.random(), i % 3 ? t.fill : t.ink);
  }
  private aviso = 0; // o papel range antes do primeiro passo em cima dele, e a cada tanto enquanto aguenta
  private range(dt: number) {
    const p = this.p, F = this.level.floors; this.aviso -= dt; if (this.aviso > 0) return; const f = p.floor.papel ? p.floor : F.slice(p.fi + 1, p.fi + 3).find(q => q.papel); if (!f) return; const d = f.x0 - p.x; if (d > p.speed * .8) return;
    this.aviso = d > 0 ? d / Math.max(1, p.speed) + .25 : .42 + .2 * Math.random(); if (!this.demo) this.voz.estala(d > 0 ? .55 : .35 + .3 * Math.min(1, (p.x - f.x0) / 900));
  }
  private agarrou = -1; private cedo = false;
  // Cada movimento tem um som só. O vault espera a mão encostar (contato) e os passos esperam o pé (footfall).
  private som(s: State, pousou: boolean) {
    const p = this.p;
    if (s === 'slide' || s === 'roll') this.voz.mover(s); else if (s === 'climb') this.voz.mover(p.move === 'wallrun' ? 'wall_run' : 'wall_climb');
    else if (s === 'air') { if (p.move === 'mola' || p.move === 'longleap' || (p.move === 'grampo' && !p.pega) || p.move === 'tictac') return; if (p.move === 'descida') { this.voz.ponta(this.embalo(620)); return; } if (p.vy > 0) { if (p.trick) this.voz.mortal(); else this.voz.pulo(p.move === 'wallrun'); } } // sair andando da beirada não é pulo
    else if (pousou && s !== 'stumble' && p.move !== 'longleap') this.voz.pouso(p.impact);
  }
  // ——— Laboratório 2.0 ———
  private soltou = ''; private chiado = 0; private tocou = 0; private raspou = 0; private soltouPe = false; // tocou: em qual apoio o som do pé já saiu; raspou: em qual os pés já cederam
  private embalo(teto = 330) { return Math.min(1, Math.max(0, this.p.speed - 335) / teto); }
  // Quanto ele desliza no papel agora, de 0 a 1 (no Flow Máximo, a descida chega perto de 1.000), para o laço de grafite; nulo = não está deslizando
  noPapel() { const p = this.p; return !this.demo && !this.over && p.floor.desce && (p.st === 'descida' || (p.st === 'prep' && p.emb)) ? this.embalo(620) : null; }
  // O pé encosta no desenho uns 25 ms antes de o corpo assentar: o som sai nesse instante. E, quando os pés cedem de verdade, vem a raspada
  private pes() {
    const p = this.p, q = p.tt; if (!q) { this.tocou = this.raspou = 0; return; } if (q.cai) return;
    if (p.st === 'quica' && q.t - p.t <= .025 && this.tocou !== q.n) { this.tocou = q.n; this.voz.apoio(q.n); } else if (p.st === 'apoio' && p.t > .3 && this.raspou !== q.n) { this.raspou = q.n; this.voz.escorrega(); }
  }
  private grampo(m: 'agarrou' | 'soltou' | 'cedo' | 'volta') {
    if (m === 'agarrou') { this.soltou = 'esperou'; if (!this.demo) this.voz.grampo(); this.shake = Math.max(this.shake, 3); this.impY -= 120; this.kick -= .05; this.tatil = [12]; const b = this.p.bal!; for (let i = 0; i < 9; i++) this.emit(b.x + 14 - 28 * Math.random(), b.y, 160 * (Math.random() - .3), 60 * Math.random(), 1 + 1.8 * Math.random(), .4, THEMES[this.pageAt(b.x)].ink); }
    else if (m === 'volta') { if (this.lentoT > .5) { this.lentoT = Math.min(this.lentoT, 9); this.pop('espera voltar', false, true); } }
    else { this.soltou = m; if (!this.demo) this.voz.solta(m === 'soltou'); if (m === 'soltou') { this.burst(6, 160); this.fx(FX.arco, -30, 70, 140, .45, this.cor, -.7); } }
  }
  private tictac(m: 'apoio' | 'empurrou' | 'saiu' | 'perdeu', nota: number) {
    const p = this.p, q = p.tt; if (!q) return; const l = q.lado * (m === 'empurrou' ? -1 : 1), x = p.x + 13 * l, t = THEMES[this.pageAt(p.x)];
    if (m === 'apoio') { if (!this.demo && this.tocou !== q.n) { this.tocou = q.n; this.voz.apoio(q.n); } this.impX += 46 * l; this.shake = Math.max(this.shake, 1.6); for (let i = 0; i < 6; i++) this.emit(x, p.y + 4 + 22 * Math.random(), -l * (30 + 90 * Math.random()), 70 * (Math.random() - .4), 1 + 1.8 * Math.random(), .3 + .2 * Math.random(), i % 3 ? t.soft : t.ink); this.tatil = [8]; }
    else if (m === 'perdeu') { if (!this.demo && this.raspou !== q.n) this.voz.escorrega(); this.soltouPe = true; this.shake = 5; }
    else { if (!this.demo) { this.voz.firmou(); this.voz.empurra(q.n, nota === 3); } const n = 4 + 3 * nota; for (let i = 0; i < n; i++) this.emit(x, p.y + 6 + 18 * Math.random(), -l * (60 + 190 * Math.random()), -40 + 170 * Math.random(), 1.2 + 2.2 * Math.random(), .3 + .25 * Math.random(), i % 2 && nota === 3 ? this.cor : t.ink); if (nota === 3) this.fx(FX.vel, 0, 40, 96, .28, this.cor, -l * 1.2, .6); this.impY += 70; if (m === 'saiu') { this.impY += 120; this.kick -= .06; this.fx(FX.arco, -20, 60, 140, .45, this.cor, -.5); } }
  }
  // Grafite que levanta atrás dos pés na descida, mais alto quanto mais rápido
  private raspa(dt: number) {
    const p = this.p, f = this.embalo(); this.chiado -= dt; if (this.chiado <= 0) { this.chiado = .11; if (!this.demo) this.voz.raspa(f); }
    if (Math.random() < dt * (40 + 70 * f)) this.emit(p.x - 18 - 12 * Math.random(), p.y + 4, p.speed * .25 - 120 * Math.random(), (90 + 190 * f) * (.4 + .6 * Math.random()), 1.2 + 2.6 * Math.random(), .3 + .3 * Math.random(), Math.random() < .3 ? this.cor : THEMES[this.pageAt(p.x)].ink);
  }
  // ——— Caminhos ——— a regra está em rotas.ts; aqui, só o que se ouve e se vê
  aoAchar: ((id: string) => void) | null = null; get rota() { return this.level.rotas?.rota ?? ''; }
  private percorre(dt: number) {
    const R = this.level.rotas!, p = this.p, n = R.achados.length; if (R.passo(p.x, p.y, dt, p.st !== 'fall' && p.st !== 'caught')) { this.kick -= .05; this.tatil = [14]; if (!this.demo) this.voz.escolheu(); }
    for (const id of R.achados.slice(n)) { this.tatil = [12, 30, 24]; if (!this.demo) this.voz.fragmento(); this.pop('Fragmento!', true); this.fx(FX.anel, 0, 66, 190, .5, this.cor); this.burst(14, 260, this.cor); this.aoAchar?.(id); }
  }
  private abriuSecreto() { this.pop('Um traço novo apareceu…', true); this.pops[this.pops.length - 1].y += 48; this.tatil = [10, 40, 10, 40, 30]; if (!this.demo) this.voz.segredo(); }
  // ——— Supercorrida ———
  riscos: { x: number; y: number; f: number; t: number }[] = Array.from({ length: 26 }, () => ({ x: 0, y: 0, f: 0, t: 9 })); private riscoN = 0; // marcas de grafite que os pés deixam no chão
  pulso = 9; espetaculo = 9; private sufoco = false; private travessia: Obs | null = null; // tempo desde o último impulso e desde a última travessia espetacular
  private naBeirada = false; private noTopo = false; private voou = false; private piso: Floor | null = null; private errosPiso = 0;
  readonly feitos = { travessias: 0, perfeitas: 0, maximo: 0, rolou: 0, rasgos: 0 }; // para estrelas e desafios das fases: travessias sem se pendurar, perfeitas, no impulso máximo, com rolamento na chegada; trechos de papel rasgado sem errar
  private supercorrida(m: Momento) {
    const p = this.p, I = p.imp, S = p.salto;
    if (m === 'entrou') { this.sufoco = this.noTopo = false; this.naBeirada = false; this.faltou = ''; this.travessia = p.nextObs(); this.ato({ t: 'supercorrida' }); if (!this.demo) this.voz.corrida.pronto(); this.tatil = [14]; }
    else if (m === 'impulso') { this.pulso = 0; if (!this.demo) this.voz.corrida.impulso(I.e); this.kick -= .02 + .03 * I.e; this.burst(3 + Math.round(5 * I.e), 90 + 90 * I.e); if (I.toques % 2) this.fx(FX.vel, -78, 46, 110 + 70 * I.e, .3, '', 0, .5); this.tatil = [6]; }
    else if (m === 'estagio') this.ato({ t: 'impulso', estagio: I.estagio, toques: I.toques });
    else if (m === 'maximo') { this.noTopo = true; this.ato({ t: 'impulso', estagio: I.estagio, toques: I.toques }); if (!this.demo) this.voz.corrida.maximo(); this.pop('No limite!', true); this.shake = Math.max(this.shake, 4); this.fx(FX.anel, 0, 60, 200, .45, this.cor); this.tatil = [14, 30, 20]; }
    else if (m === 'lancou') { const o = this.travessia, nota: Nota = !o?.perfect ? 1 : o.fino ? 3 : 2; this.ato({ t: 'salto-longo', nota, impulso: I.v, vao: S.vao }); this.sufoco = this.era.on && this.era.fase === 3; if (!this.demo) { this.voz.corrida.salto(I.e); this.voz.corrida.ar(Math.max(.4, S.voo)); } this.kick -= .1; this.impY += 160 + 160 * I.e; this.burst(8 + Math.round(12 * I.e), 260); this.fx(FX.arco, -34, 52, 150 + 70 * I.e, .5, this.cor, -.5); this.fx(FX.pincel, -50, 34, 120 + 60 * I.e, .45, '', -.35, .5); }
    else if (m === 'beirada') this.naBeirada = !!this.travessia;
    else if (m === 'cruzou') this.cruzou(false);
    else if (m === 'faltou') { const mt = this.motivoVao = this.porque(); this.faltou = { parado: 'Faltou correr', impulso: 'Faltou impulso', cedo: 'Pulou cedo demais', tarde: 'Faltou pular na beirada' }[mt]; if (!this.demo) this.voz.corrida.falha(); }
  }
  private faltou = ''; private motivoVao: 'parado' | 'impulso' | 'cedo' | 'tarde' = 'parado';
  private porque(): 'parado' | 'impulso' | 'cedo' | 'tarde' { const p = this.p, I = p.imp, S = p.salto; if (p.move !== 'longleap' || p.st !== 'air') return I.toques < 3 ? 'parado' : 'tarde'; return S.ate < S.vao - 13 ? I.toques < 3 ? 'parado' : 'impulso' : 'cedo'; }
  // Do outro lado. A festa é do tamanho do desempenho: quanto embalo, e que nota teve o salto
  private cruzou(beirada: boolean) {
    const o = this.travessia, p = this.p, S = p.salto; if (!o) return; this.travessia = null; const nota: Nota = beirada || !o.perfect ? 1 : o.fino ? 3 : 2, q = Math.min(1, Math.max(0, (S.v - 1.4) / (TOPO - 1.4))), perfeita = nota === 3 && S.v >= 2.2;
    this.ato({ t: 'travessia', tipo: o.tipo, nota, impulso: S.v, perfeita, beirada, critico: this.sufoco }); if (beirada) { if (this.era.on && !this.era.doomed) this.era.gap = Math.max(this.era.gap, 170); return; } // subiu de volta: um respiro antes do próximo obstáculo
    this.feitos.travessias++; if (perfeita) this.feitos.perfeitas++; if (this.noTopo) this.feitos.maximo++; this.voou = true;
    if (!this.demo) this.voz.corrida.pouso(q); this.shake = Math.max(this.shake, 5 + 5 * q); this.impY -= 260 + 300 * q; this.kick += .05; this.tatil = perfeita ? [30, 40, 60] : [26];
    const n = Math.round(8 + 26 * q * (nota / 3)); for (let i = 0; i < n; i++) { const a = Math.PI * (.08 + .84 * Math.random()), v = (170 + 330 * Math.random()) * (.6 + .5 * q); this.emit(p.x + 20 * Math.cos(a), p.y + 5, p.speed * .45 + Math.cos(a) * v, Math.sin(a) * v, 1.5 + 3.4 * Math.random(), .4 + .4 * Math.random(), i % 3 ? this.cor : THEMES[this.pageAt(p.x)].ink); }
    this.fx(FX.poeira, -20, 26, 150 + 60 * q, .6, '', 0, .5); this.fx(FX.linhas, 0, 44, 130 + 50 * q, .4); if (q > .4) this.fx(FX.anel, 0, 40, 190 + 90 * q, .55, this.cor);
    if (perfeita) { this.espetaculo = 0; this.pop('Travessia perfeita!', true); this.pops[this.pops.length - 1].y += 56; }
  }
  private vaultN = -1;
  contato() { if (!this.demo && this.p.st === 'vault' && this.vaultN !== this.p.serial) { this.vaultN = this.p.serial; this.voz.mover('vault'); } }
  private pag = 0;
  // Efeitos de tinta reaproveitados. k = desenho no atlas; cor vazia = tinta da página
  fxs = Array.from({ length: 12 }, () => ({ x: 0, y: 0, k: 0, tam: 0, t: 9, dur: 1, r: 0, cor: '', al: 1 })); private fxN = 0;
  private fx(k: number, dx: number, dy: number, tam: number, dur: number, cor = '', r = 0, al = .8) { const q = this.fxs[this.fxN = (this.fxN + 1) % 12]; q.k = k; q.x = this.p.x + dx; q.y = this.p.y + dy; q.tam = tam; q.dur = dur; q.t = 0; q.cor = cor; q.r = r; q.al = al; }
  private efeito(s: State, pouso: boolean) {
    const p = this.p; if (pouso && (s === 'roll' || p.impact > 650)) { this.fx(FX.poeira, -26, 26, 120, .6, '', 0, .5); this.fx(FX.linhas, -4, 44, 104, .34); }
    if (s === 'slide') this.fx(THEMES[this.pageAt(p.x)].f === 1 ? FX.giz : FX.vel, -78, 24, 130, .4, '', 0, .6);
    else if (s === 'vault') { if (p.move === 'dash') this.fx(FX.vel, -80, 74, 140, .42, '', 0, .7); else if (p.move === 'kong') this.fx(FX.poeira, -30, 40, 90, .4, '', 0, .4); }
    else if (s === 'climb' && p.move === 'wallrun') this.fx(FX.pincel, -34, 60, 130, .45, this.cor, -.95, .7);
    else if (s === 'air' && p.vy > 0) { if (p.trick) this.fx(FX.arco, -34, 62, 140, .5, this.cor, -.2); else if (p.nextObs()?.kind !== 'd') this.fx(FX.pingos, -30, 26, 80, .4, '', 0, .6); }
  }
  onos: Ono[] = Array.from({ length: 7 }, () => ({ x: 0, y: 0, s: '', t: 0, r: 0, n: 0, forte: false, ruim: false })); private onoN = 0; private quieto = 0; // no gibi, um som comum sim, outro não: a página já tem bastante coisa escrita
  // Fica um pouco atrás do corredor: nunca na frente do próximo obstáculo
  private ono(s: string, forte: boolean, ruim = false) { if (!s || THEMES[this.pageAt(this.p.x)].f !== 2) return; if (this.estilo === 2 && !forte && ++this.quieto % 2) return; const u = this.onos[(this.onoN + 6) % 7]; if (u.s === s && u.t < .45) return; const q = this.onos[this.onoN % 7]; q.n = ++this.onoN; q.s = s; q.t = 0; q.forte = forte; q.ruim = ruim; q.x = this.p.x - 46; q.y = this.p.y + (this.p.st === 'climb' ? 150 : 96); q.r = (q.n & 1 ? -1 : 1) * .1; }
  private lands = 0;
  private act(s: State) {
    if (this.voou) { this.voou = false; if (s === 'roll') this.feitos.rolou++; }
    if (s === 'fall') { if (this.p.landed < 0) { this.shake = 8; this.impY = -430; this.burst(34, 330); this.burst(12, 260, this.cor); } return; } // bateu no fundo
    if (s === 'air' && this.p.move === 'mola') { if (!this.demo) this.voz.mola(); this.kick = -.16; this.burst(10, 260); this.fx(FX.arco, -20, 40, 130, .4, this.cor, -1.2); } else if (s === 'air' && this.p.move === 'dobra') { if (!this.demo) this.voz.dobra(); this.kick = -.2; }
    if (s === 'salva') { if (!this.demo) this.voz.mover('wall_run'); this.burst(8, 160); return; }
    if (s === 'hang') { this.agarrou = this.errors; this.subindo = true; this.ato({ t: 'agarrou' }); this.shake = 5; this.impX += 150; this.era.miss(false, true); if (!this.demo) this.voz.batida('parede'); this.burst(10, 120); if (!this.era.doomed) { this.pop('agarrou!', false, true); const q = this.pops[this.pops.length - 1]; q.x -= 150; q.y += 10; } return; }
    if (s === 'wall' && this.soltouPe) { this.soltouPe = false; if (!this.demo) this.voz.pouso(560); } // escorregou da folha: a batida é a dos pés no chão, na hora em que chegam
    const novo = this.p.landed !== this.lands;
    if (!this.demo) this.som(s, novo);
    if (this.p.landed !== this.lands) { this.lands = this.p.landed; if (s === 'roll') this.impY -= 190; else if (this.p.impact > 650) this.impY -= 260; this.poeira(this.p.impact); if (this.p.impact > 650) this.tatil = [16]; }
    if (s === 'slide' || s === 'roll') this.ono(ONO[s], false); else if (s === 'vault' || s === 'climb' || (s === 'air' && this.p.vy > 0 && this.p.nextObs()?.kind !== 'd')) this.ono(ONO[this.p.move], (q => !!q && q.perfect && q.fino)(this.p.cur ?? this.p.nextObs()));
    this.efeito(s, novo);
    if (s === 'run') { this.burst(4, 70); if (this.naBeirada) { this.naBeirada = false; this.cruzou(true); } if (this.subindo) { this.subindo = false; if (!this.era.doomed) { this.resgates++; this.ato({ t: 'resgate' }); } } }
    if (s === 'air' || s === 'roll') this.burst(5, 120);
  }
  private clean(o: Obs, nota: Nota, move: Move) {
    this.soltou = ''; const r = this.flow.hit(nota), top = r.subiu && this.flow.stage === MAX; this.notas[nota]++; this.seguidos = nota === 3 ? this.seguidos + 1 : 0; this.sequencia = Math.max(this.sequencia, this.seguidos); this.manobras[move] = (this.manobras[move] ?? 0) + 1; if (nota === 3) this.primor[move] = (this.primor[move] ?? 0) + 1; if (o.tipo === 'fresta' || o.tipo === 'chamine') this.parede = Math.max(this.parede, o.h); this.certas[o.tipo] = (this.certas[o.tipo] ?? 0) + 1; this.ato({ t: 'manobra', manobra: move, nota, obstaculo: o.kind, combo: this.combo }); if (r.subiu) this.ato({ t: 'flow', estagio: this.flow.stage });
    this.score += r.pontos; this.era.hit(nota, this.flow.stage); if (this.level.rotas?.manobra(move, nota)) this.abriuSecreto();
    if (!top) this.pop(NOTAS[nota], false, false, r.subiu ? '' : NOME[move], nota); this.tinta(nota, top); // ao subir de estágio, o anúncio do Flow já ocupa a tela
    if (nota === 3) this.tatil = [11]; if (top) this.maximo();
    if (!this.demo) { if (r.subiu) this.voz.flow(this.flow.stage); if (nota > 1 && !top) this.voz.perfeito(this.combo, nota === 3 ? r.subiu ? .6 : 1 : .5, nota === 3 ? this.estilo : 0); if (o.hint && o.kind === 'd') this.tutDone = true; }
  }
  // Entrada no Flow Máximo: o tempo prende por um instante, uma onda de tinta varre a página e a trilha abre um acorde
  private maximo() {
    this.sinceMax = 0; this.ondaX = this.p.x; this.ondaY = this.p.y + 60; this.kick = -.3; this.tatil = [22, 45, 22, 45, 60]; if (!this.demo) this.voz.maximo();
    const p = this.p, o = this.level.obs.find(q => !q.done && q.x0 > p.x + 30); if (!this.hints && (!o || p.timeTo(o) > .75)) { this.lento = .16; this.lentoT = 0; }
  }
  ondaX = 0; ondaY = 0;
  // Troca de personagem no catálogo: um respingo da cor nova
  troca(cor: string) { for (let i = 0; i < 16; i++) { const a = i * .39; this.emit(this.p.x, this.p.y + 55, this.p.speed * .9 + Math.cos(a) * 190, Math.sin(a) * 190 + 60, 1.4 + 2.4 * Math.random(), .45, cor); } }
  private error(why: Causa, cedo: boolean) {
    this.ato(why === 'buraco' ? { t: 'escorregou' } : { t: 'colisao', causa: why });
    if (!this.demo) { if (why !== 'buraco' && why !== 'beirada' && why !== 'apoio') this.voz.batida(why === 'duro' ? 'queda' : why === 'parede' ? 'parede' : 'obstaculo'); if (this.combo > 1) this.voz.perdeu(); }
    if (why !== 'buraco' && why !== 'beirada') { const b = why === 'duro' ? 14 : why === 'canela' ? 30 : 74, f = why === 'duro' ? 0 : why === 'parede' ? -4 : 20; this.fx(FX.ret, f - 20, b, 150, .5, '', 0, .55); this.fx(FX.risco, f, b, 120, .5); }
    this.ono(ONO_ERRO[why], true, true); this.flow.fail(); this.errors++; this.seguidos = 0; const [txt, dica] = ERROS[why], [a, b] = cedo ? ['cedo demais', ''] : [dica, ''];
    if (why === 'beirada') return; this.pop(txt, false, true, a || b); if (why === 'parede') { const q = this.pops[this.pops.length - 1]; q.x -= 88; q.y += 34; } if (why === 'buraco') { this.cedo = cedo; if (this.travessia) { const q = this.pops[this.pops.length - 1]; q.s = this.faltou.toLowerCase() + '!'; q.sub = ''; } return; } 
    this.era.miss(why === 'parede'); this.shake = 7; const [ix, iy] = why === 'parede' ? [420, 0] : why === 'peito' || why === 'pes' ? [300, 0] : why === 'testa' ? [150, 190] : why === 'duro' ? [0, -400] : [190, -120]; this.impX += ix; this.impY += iy; this.burst(12, 240); if (why === 'parede') { this.flow.mult = 1; this.kick = .16; }
  }
  // Joga sozinho: usado no fundo da tela inicial e nos testes.
  private bot() {
    const p = this.p, o = p.nextObs(), B = this.botT; if (p.naPista && o?.pista && p.st === 'run') { if (p.timeTo(o) < .05) p.swipe('up'); else if (p.imp.desde > .17 && p.imp.t > .5) p.swipe('right'); return; } if (p.st === 'air' && p.move === 'longleap' && o?.tipo === 'precipicio-baixo' && p.vy < -500) p.swipe('down'); if (p.st === 'hang' && p.t > .3) p.swipe('up'); if (!o) return; const t = p.timeTo(o);
    if (p.st === 'air') { if (p.vy < -260 && p.rollAge < 0 && o.kind === 'd' && p.x > o.x0) p.swipe('down'); return; }
    if ((p.st === 'wall' || p.st === 'hang') && B.w > 0 && p.t > .3) { p.swipe('up'); return; }
    if (p.st !== 'run') return;
    if (o.kind === 'b' ? t < B.b : false) p.swipe('down');
    else if ((o.kind === 'h' && t < (o.tipo === 'lapis-rolante' ? .145 : B.h)) || (o.kind === 'g' && t < B.g) || (o.kind === 'w' && t < B.w) || (o.kind === 'm' && t < .1)) p.swipe('up');
  }
  private waiting() { // câmera lenta na primeira vez de cada movimento
    const p = this.p, o = p.nextObs(); if (!this.hints || !o?.hint) return false;
    if (o.kind === 'd') return p.st === 'air' && p.x > o.x0 && p.rollAge < 0 && p.vy < -200;
    return p.st === 'run' && p.timeTo(o) < (o.kind === 'g' ? .13 : .22);
  }
  private fallSom = true;
  lose() { this.over = 'caught'; this.era.doomed = true; this.p.set('caught'); this.era.catch(); if (!this.demo) this.voz.apagado(); }
  // Linha de chegada: tinta para todo lado. Na última fase do caderno, ele salta para fora do papel
  // No Caderno 7 ele não salta: continua correndo, e o chão aparece debaixo dos pés
  private chegada() { if (this.demo) return; for (let i = 0; i < 26; i++) { const a = Math.random() * Math.PI, v = 160 + 260 * Math.random(); this.emit(this.p.x + 20, this.p.y + 50, this.p.speed * .6 + Math.cos(a) * v, Math.sin(a) * v, 1.4 + 3 * Math.random(), .5 + .4 * Math.random(), i % 3 ? this.cor : THEMES[this.pageAt(this.p.x)].ink); } this.fx(FX.anel, 0, 66, 230, .6, this.cor); if (this.level.final) { if (this.level.estilo === 6) return; if (this.level.estilo > 2) this.p.despede(this.level.estilo === 3); else this.p.salta(); } }
  get done() { return this.overT > (this.over === 'fell' && this.p.fundo > FUNDO ? 1.8 : this.over === 'win' && this.level.final ? this.level.estilo === 6 ? 3 : this.level.estilo > 2 ? 2.3 : 1.5 : this.over === 'caught' ? DERROTA : this.over === 'fell' ? 1.45 : 1.1); }
  update(real: number) {
    if (!this.over) this.tempo += real; const wait = this.waiting(); this.espera = wait ? this.p.nextObs()!.kind === 'd' || this.p.nextObs()!.kind === 'b' ? 'down' : 'up' : '';
    const want = wait ? .1 : this.p.st === 'fall' && this.p.chance ? REGRAS.beirada.camera : this.lento > 0 ? .5 : 1; this.lento -= real; this.lentoT += real; this.scale += (want - this.scale) * Math.min(1, real * 22);
    const dt = real * this.scale, p = this.p;
    if (this.demo) this.bot();
    this.flow.update(dt); this.sinceMax += dt; p.mult = this.flow.mult; p.stage = this.flow.stage; p.update(dt);
    if (this.level.rotas && !this.over) this.percorre(dt);
    if (!this.over) {
      if (this.era.doomed && !(p.trinca > 0) && p.st !== 'fall' && p.st !== 'air' && p.st !== 'climb' && p.st !== 'salva') this.lose();
      else if (p.x > this.level.end || this.encerra?.(this)) { this.over = 'win'; if (!this.demo) this.voz.vitoria(); this.chegada(); }
      else if (this.flow.stage === MAX) this.flowMaximo += dt; if (this.over) this.ato({ t: 'fim', fim: this.over, tempo: this.tempo });
    } else { if (!this.overT && this.over === 'fell') this.ato({ t: 'fim', fim: 'fell', tempo: this.tempo }); this.overT += dt; }
    // Auge de um salto perfeito: o tempo prende, com a chegada à vista. O gesto continua valendo, porque a física só anda mais devagar
    if (!this.over && p.st === 'air' && p.move === 'longleap' && this.apice !== p.serial && p.vy < 150 && p.salto.fino && p.salto.v >= 2 && p.salto.ate - p.salto.antes >= p.salto.vao) { this.apice = p.serial; this.lento = .3; this.lentoT = 0; }
    // Momento do realce: ponto mais alto do mortal, meio do dash, topo da corrida na parede
    if (!this.over && this.apice !== p.serial && (!p.cur || (p.cur.perfect && p.cur.fino)) && ((p.st === 'air' && p.move === 'flip' && p.vy < 60 && p.nextObs()?.perfect && p.nextObs()?.fino) || (p.st === 'vault' && p.move === 'dash' && p.u > .42) || (p.st === 'climb' && p.move === 'wallrun' && p.u > .5))) { this.apice = p.serial; this.realce(); }
    if (!this.fallSom && p.t > .02) { const v = -p.vy, h = p.y - p.floor.y + p.fundo; if ((Math.sqrt(v * v + 1800 * h) - v) / 900 <= .61) { this.fallSom = true; if (!this.demo) this.voz.batida('buraco'); } } // o baque do áudio cai junto com o corpo no fundo
    if (this.fonte && !this.over) this.segue(); if (!this.fonte) this.era.progresso(p.x / this.level.end); if (this.over !== 'win') this.era.update(p, dt);
    const pg = this.folhaAt(p.x); if (pg !== this.pag) { if (pg > this.pag && !this.over) { this.kick -= .16; if (!this.demo) this.voz.pagina(this.estiloDe(pg)); } this.pag = pg; }
    for (const o of this.level.obs) if (o.hit) o.hit += dt;
    if (!this.over) { this.ambiente(dt); if (this.level.papel && this.level.regra! >= 2) this.range(dt); if (this.level.papel && p.floor !== this.piso) { if (this.piso?.papel && !p.floor.papel && this.errors === this.errosPiso) this.feitos.rasgos++; if (p.floor.papel) this.errosPiso = this.errors; this.piso = p.floor; } }
    if (p.st === 'slide' && Math.random() < dt * 50) this.burst(1, 90); if (p.st === 'descida' && !this.over) this.raspa(dt); if (!this.demo && !this.over) this.pes();
    this.pulso += dt; this.espetaculo += dt; this.rompeu += dt; if (this.level.corrida) for (const q of this.riscos) q.t += dt;
    for (const q of this.onos) q.t += dt; for (const q of this.fxs) q.t += dt;
    if (!this.over && this.era.on && this.era.fase === 3) { this.pulsa -= dt; if (this.pulsa <= 0) { this.pulsa = this.era.modo === 'arma' ? .46 : .62; if (!this.demo) this.voz.coracao(this.era.modo === 'arma' ? 1 : .7); } } else this.pulsa = 0;
    this.shake *= Math.exp(-dt * 9);
    for (const q of this.parts) if (q.life > 0) { q.life -= dt; q.vy -= 700 * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
    for (const q of this.pops) { q.life -= dt * 1.3; q.x += p.speed * .6 * dt; } if (this.pops.length && this.pops[0].life <= 0) this.pops.shift(); this.passos++; this.aoPasso?.();
  }
}
