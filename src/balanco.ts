import { STEP } from './game';
import { REGRAS } from './regras';
import { metros } from './medidas';
import { STAGES } from './flow';
import type { Obs, Pista } from './level';
import type { Game } from './game';
import type { Dir } from './input';
// Laboratório de dificuldade. Joga a fase com a física de verdade, sem tela, com jogadores simulados e sorteio reproduzível.
// Só carrega no modo de desenvolvimento (?dev=balanco) e no terminal (npm run balanco). Nada sai do aparelho.
export type Fabrica = new (demo: boolean, hints: boolean, pista: Pista | string) => Game;
export const TIPO: Record<string, string> = { h: 'caixa', b: 'régua', g: 'buraco', w: 'parede', d: 'queda', m: 'mola' };
// Momento em que um bom jogador mira o gesto, em segundos antes do obstáculo (na queda, antes do chão)
export const ALVO: Record<string, number> = { h: .142, b: .185, w: .2, g: .05, d: .08, m: .075, 'lapis-rolante': .145, grampo: .17, ladeira: .05, fresta: .2, chamine: .2 };
const alvoDe = (o: Obs) => ALVO[o.tipo] ?? ALVO[o.kind];

export interface Perfil { nome: string; ruido: number; vies: number; esquece: number; troca: number; susto: number; reacao: number; taxa?: number }
// ruido = variação do momento do gesto (desvio, em s); vies = tendência de adiantar; esquece = chance de não fazer o gesto;
// troca = chance de deslizar para o lado errado; susto = quanto o ruído cresce depois de um erro; reacao = tempo para reagir parado na parede; taxa = impulsos por segundo que a mão consegue na Supercorrida
export const PERFIS: Perfil[] = [
  { nome: 'Iniciante', ruido: .1, vies: .035, esquece: .05, troca: .03, susto: 1.5, reacao: .6, taxa: 3.3 },
  { nome: 'Casual', ruido: .07, vies: .02, esquece: .02, troca: .012, susto: 1.35, reacao: .5, taxa: 4.4 },
  { nome: 'Intermediário', ruido: .048, vies: .01, esquece: .008, troca: .004, susto: 1.2, reacao: .4, taxa: 5.4 },
  { nome: 'Experiente', ruido: .032, vies: .004, esquece: .002, troca: .001, susto: 1.1, reacao: .32, taxa: 6.3 },
  { nome: 'Especialista', ruido: .02, vies: 0, esquece: 0, troca: 0, susto: 1, reacao: .27, taxa: 7.2 },
  { nome: 'Distraído', ruido: .06, vies: .01, esquece: .07, troca: .01, susto: 1.1, reacao: .75, taxa: 3.6 },
];
export function dado(semente: number) { let s = (semente * 48271 + 11) % 2147483647 || 1; const u = () => (s = s * 16807 % 2147483647) / 2147483647; return { u, n: () => Math.sqrt(-2 * Math.log(u())) * Math.cos(6.283185 * u()) }; }

export interface Passagem { i: number; vel: number; estagio: number; reacao: number; gestos: string[]; res: string }
export interface Corrida { fim: string; causa: string; onde: number; x: number; tempo: number; pontos: number; combo: number; erros: number; notas: number[]; fases: number[]; sufocos: number; escapes: number; escorregou: number; agarrou: number; fugas: number; passagens: Passagem[]; ignorados: number; gestos: number }
// Comandos colados pesam: a variação cresce até 50% quando há menos de 1,2 s entre dois gestos, e mais 15% se a direção muda.
// É uma hipótese de modelo, igual para todos os perfis, e não um dado medido em pessoas.
const carga = (dt: number, muda: boolean) => { const k = Math.max(0, Math.min(1, (1.2 - dt) / .6)); return 1 + k * (.5 + (muda ? .15 : 0)); };
const T_ATE = (g: Game, o: Obs) => { const p = g.p, n = g.level.floors.find(f => f.x0 === o.x1), h = p.y - (n?.y ?? o.y), v = p.vy; return (v + Math.sqrt(Math.max(0, v * v + 3400 * h))) / 1700; };
const T_CHAO = (g: Game, o: Obs) => { const p = g.p, h = p.y - (o.y - o.h), v = p.vy; return (v + Math.sqrt(Math.max(0, v * v + 3400 * h))) / 1700; }; // segundos até tocar o piso de baixo

// Tempo até o chão numa queda; depois de tocar, segue contando para trás (gesto atrasado)
export const caindo = (g: Game, o: Obs) => { const p = g.p; if (p.x <= o.x0) return 9; return p.st === 'air' ? T_CHAO(g, o) : p.st === 'stick' && p.floor.y < o.y ? -p.t : 9; };

// Segundo gesto do grampo, ↓ antes da descida e os saltos entre paredes. Sorteio à parte: as fases antigas continuam com exatamente os mesmos dados
export const NOVAS = new Set<string>(['grampo', 'ladeira', 'fresta', 'chamine']);
export class Maos {
  private r; private o: Obs | null = null; private solta = 0; private falta = false; private desce = false; private solto = false; private t = 0; private n = -1; private tt: unknown = null; private erros = 0;
  constructor(private pf: Perfil, semente: number, private vai: (d: Dir) => void) { this.r = dado(semente * 31 + 5); }
  passo(g: Game) {
    const p = g.p, { pf, r } = this, o = p.nextObs(), e = () => pf.vies + r.n() * pf.ruido * (g.errors > this.erros ? pf.susto : 1), G = REGRAS.grampo;
    if (o && o !== this.o && (o.tipo === 'grampo' || o.tipo === 'ladeira')) { this.solta = e(); this.falta = r.u() < pf.esquece; this.desce = this.solto = false; } this.o = o;
    if (o?.tipo === 'ladeira' && !this.desce && !this.falta && (o.x0 - REGRAS.descida.largura - p.x) / p.speed < .15 + this.solta * 1.5) { this.desce = true; this.vai('down'); }
    if (p.st === 'balanco' && p.bal) { const b = p.bal, m = (G.perfeito[0] + G.perfeito[1]) / 2; if (!b.volta ? !this.solto && !this.falta && b.w > 0 && (m - b.a) / Math.max(1.5, b.w) < this.solta : b.w > 0 && b.a > .3) { if (!this.solto || b.volta) this.vai('up'); this.solto = true; } }
    const q = p.tt; if (q && !q.cai && (p.st === 'quica' || p.st === 'apoio')) {
      if (q.n !== this.n || q !== this.tt) { this.n = q.n; this.tt = q; this.t = r.u() < pf.esquece ? 9 : .03 - e(); this.erros = g.errors; }
      const desde = p.st === 'quica' ? p.t - q.t : p.t; if (this.t < 9 ? desde >= this.t : p.st === 'apoio' && p.t > (this.t > 50 ? .1 : .3) + pf.reacao * .7) { this.vai('up'); this.t = 99; }
    }
  }
}
export function jogar(G: Fabrica, pf: Perfil, semente: number, src: Pista | string): Corrida {
  const g = new G(false, false, src), p = g.p, r = dado(semente), obs = g.level.obs, idx = new Map(obs.map((o, i) => [o, i])); let vao: Obs | null = null, rolou = false, r1 = 0, r2 = 1, queda = 0, pend = 0, alvo: Obs | null = null, tira = 0, falta = false, errado = false, feito = false, parado = 0, tGesto = -9, dirA = '', errosAntes = 0, ult = -1;
  const P: Passagem[] = [], C: Corrida = { fim: '', causa: '', onde: -1, x: 0, tempo: 0, pontos: 0, combo: 0, erros: 0, notas: [], fases: [0, 0, 0, 0], sufocos: 0, escapes: 0, escorregou: 0, agarrou: 0, fugas: 0, passagens: P, ignorados: 0, gestos: 0 }; let faseA = 0, cur: Passagem | null = null;
  const vai = (d: Dir) => { const s = p.serial, b = (p as unknown as { buf: string }).buf, a = p.rollAge; C.gestos++; g.swipe(d); cur?.gestos.push(`${d === 'up' ? '↑' : '↓'}${alvo ? p.timeTo(alvo).toFixed(2) : ''}`); if (s === p.serial && (p as unknown as { buf: string }).buf === b && a === p.rollAge) C.ignorados++; };
  const maos = obs.some(q => NOVAS.has(q.tipo)) ? new Maos(pf, semente, vai) : null;
  let prox = 0; // Supercorrida: quando sai o próximo impulso
  for (let k = 0; k < 400 / STEP && !g.over; k++) {
    const o = p.nextObs(), agora = k * STEP, n = g.notas[1] + g.notas[2] + g.notas[3], e = g.errors, antes = [...g.notas]; if (o !== alvo) { alvo = o; if (o) { const cansa = g.errors > errosAntes ? pf.susto : 1; errosAntes = g.errors; const d = o.kind === 'b' || o.kind === 'd' ? 'down' : 'up'; tira = pf.vies + r.n() * pf.ruido * cansa * carga(agora + Math.min(3, Math.max(0, p.timeTo(o))) - tGesto, d !== dirA); falta = r.u() < pf.esquece; errado = r.u() < pf.troca; if (o.pista) { vao = o; rolou = false; falta = falta && r.u() < .3; errado = false; r1 = r.n(); r2 = r.u(); } feito = false; cur = { i: idx.get(o)!, vel: 0, estagio: g.flow.stage, reacao: 0, gestos: [], res: '' }; P.push(cur); } }
    if (o && cur) {
      const t = p.timeTo(o); if (t > .5) { cur.vel = Math.round(p.speed); cur.estagio = g.flow.stage; } cur.reacao = Math.max(cur.reacao, Math.round(t * 100) / 100);
      if (o.pista && p.naPista) { // impulso atrás de impulso, no compasso da mão, até a hora de pular; ninguém troca de gesto sem um respiro
        if (p.imp.t < STEP * 1.5) prox = agora + pf.reacao + .3 + .12 * Math.abs(r.n()); if (!feito && agora >= prox && t > ALVO.g + tira + .11) { g.swipe('right'); C.gestos++; prox = agora + Math.max(.06, (1 + .2 * r.n()) / (pf.taxa ?? 4.5)); }
      }
      if (!feito && !falta) {
        if (o.kind === 'd') { if (caindo(g, o) < ALVO.d + tira) { feito = true; tGesto = agora; dirA = 'down'; vai(errado ? 'up' : 'down'); } }
        else if (p.st !== 'wall' && p.st !== 'slam' && p.st !== 'balanco' && !p.tt && t < Math.max(.005, alvoDe(o) + tira)) { feito = true; tGesto = agora; dirA = o.kind === 'b' ? 'down' : 'up'; vai((o.kind === 'b') !== errado ? 'down' : 'up'); }
      }
    }
    if (vao && p.st === 'air' && p.move === 'longleap' && vao.tipo === 'precipicio-baixo' && !rolou && p.vy < 0 && T_ATE(g, vao) < Math.max(.03, .26 + pf.vies + r1 * pf.ruido * 1.4)) { rolou = true; if (r2 >= pf.esquece) vai('down'); }
    maos?.passo(g); if (p.st === 'wall') { if (parado <= 0) parado = Math.max(.15, pf.reacao * (1 + .3 * r.n())); if (p.t > parado) { vai('up'); parado = 0; } }
    // Escorregou ou se pendurou: ninguém reage na hora. O tempo de reação é o mesmo da parede, com o mesmo sorteio.
    if (p.st === 'fall' && p.chance) { if (!queda) { C.escorregou++; queda = Math.max(.15, pf.reacao * (1 + .3 * r.n())); } if ((queda -= STEP) <= 0) { queda = 9; vai('up'); } } else queda = 0;
    if (p.st === 'hang') { if (!pend) { C.agarrou++; pend = Math.max(.15, pf.reacao * (1 + .3 * r.n())); } if (p.t > pend) { pend = 9; vai('up'); } } else pend = 0;
    g.update(STEP); C.fases[g.era.fase]++; if (g.era.fase === 3 && faseA < 3) C.sufocos++; if (faseA === 3 && g.era.fase < 3) C.escapes++; faseA = g.era.fase;
    const quem = (q: Obs | undefined) => q && P.find(z => z.i === idx.get(q) && !z.res); if (g.notas[1] + g.notas[2] + g.notas[3] > n) { const nota = g.notas[3] > antes[3] ? 'P' : g.notas[2] > antes[2] ? 'O' : 'B', z = quem(obs.filter(q => q.done && !q.hit).pop()); if (z) z.res = nota; }
    if (g.errors > e) { const q = obs.filter(q => q.hit).sort((a, b) => a.hit - b.hit)[0], z = quem(q); if (z) z.res = 'X'; ult = q ? idx.get(q)! : ult; }
  }
  C.fim = g.over; C.causa = g.over === 'fell' ? p.cedeu ? 'papel' : 'buraco' : g.over === 'caught' ? 'borracha' : ''; C.onde = g.over === 'win' ? -1 : ult; C.x = Math.min(1, p.x / g.level.end); C.tempo = g.tempo; C.pontos = g.score; C.combo = g.flow.best; C.erros = g.errors; C.notas = [...g.notas]; C.fugas = g.fugas; return C;
}

// Varre o momento do gesto num obstáculo, com o Flow travado num estágio, e devolve a faixa que passa e a nota de cada instante
export interface Janela { i: number; tipo: string; estagio: number; passa: number; otimo: number; perfeito: number; de: number; ate: number; vizinho: string }
export function janela(G: Fabrica, i: number, estagio: number, base: Game | undefined, src: Pista | string): Janela {
  const passo = 1 / 120, res: [number, number][] = []; let seg = 0; const kind = (base ?? new G(false, false, src)).level.obs[i].kind;
  const calmo: Perfil = { nome: '', ruido: 0, vies: 0, esquece: 0, troca: 0, susto: 1, reacao: .3 }; for (let t = kind === 'g' ? -.12 : kind === 'd' ? -.1 : -.02; t < .56; t += passo) {
    const g = new G(false, false, src), p = g.p, o = g.level.obs[i]; g.era.on = false; travar(g, estagio); partir(g, i); let feito = false; const maos = NOVAS.has(o.tipo) ? new Maos(calmo, 1, d => g.swipe(d)) : null;
    for (let k = 0; k < (o.pista ? 1500 : 900) && !o.done && !g.over; k++) { if (o.pista && !feito && k > 40 && k % 20 === 0) g.swipe('right'); if (o.tipo === 'precipicio-baixo' && feito && p.st === 'air' && p.vy < -500) g.swipe('down'); // na Supercorrida, seis impulsos por segundo até a hora de pular; do outro lado mais baixo, rola
      const d = o.kind === 'd' ? caindo(g, o) : p.timeTo(o); if (!feito && d <= t && p.nextObs() === o) { feito = true; g.swipe(o.kind === 'b' || o.kind === 'd' ? 'down' : 'up'); } maos?.passo(g); g.update(STEP); }
    const nota = g.errors || g.over ? 0 : g.notas[3] ? 3 : g.notas[2] ? 2 : g.notas[1] ? 1 : 0; res.push([t, nota]); if (!nota) seg = 0; else seg++;
  }
  const ok = res.filter(q => q[1]), soma = (n: number) => Math.round(res.filter(q => q[1] >= n).length * passo * 1000); void seg;
  return { i, tipo: kind, estagio, passa: soma(1), otimo: soma(2), perfeito: soma(3), de: ok.length ? Math.round(ok[0][0] * 1000) : 0, ate: ok.length ? Math.round(ok[ok.length - 1][0] * 1000) : 0, vizinho: '' };
}
export function travar(g: Game, e: number) { const f = g.flow; f.stage = e; f.mult = STAGES[e].vel; f.update = () => { f.stage = e; f.mult = STAGES[e].vel; }; g.p.mult = f.mult; g.p.stage = e; }
// Coloca o corredor num trecho livre antes do obstáculo, com os anteriores já resolvidos
export function partir(g: Game, i: number) {
  const o = g.level.obs[i], p = g.p, F = g.level.floors; for (let k = 0; k < i; k++) g.level.obs[k].done = true; const x = Math.max(o.x0 - 330 - (o.pista ?? 0), i ? g.level.obs[i - 1].x1 + 30 : 0); p.x = x; let fi = 0; F.forEach((f, k) => { if (f.x0 <= x) fi = k; }); p.fi = fi; p.y = F[fi].y; p.st = 'run';
}

// ——— Relatório: junta muitas partidas e aponta onde a fase pesa ———
export interface LinhaObs { i: number; tipo: string; pct: number; metro: number; folga: number; vel: number; reacao: number; passa: number; perfeito: number; chegadas: number; falhas: number; derrotas: number; notas: number[]; gestos: string }
export interface Resumo { nome: string; n: number; vence: number; buraco: number; borracha: number; dist: number; tempo: number; pontos: number; combo: number; erros: number; escapes: number; sufocos: number; fases: number[]; notas: number[]; obs: LinhaObs[]; alertas: string[] }
export function resume(G: Fabrica, nome: string, R: Corrida[], src: Pista | string): Resumo {
  const g = new G(false, false, src), O = g.level.obs, fim = g.level.end, n = Math.max(1, R.length), m = (f: (c: Corrida) => number) => R.reduce((a, c) => a + f(c), 0) / n;
  const obs = O.map((o, i): LinhaObs => {
    const P = R.flatMap(c => c.passagens.filter(q => q.i === i && q.res)), j = janela(G, i, 2, g, src), med = (f: (q: Passagem) => number) => P.length ? P.reduce((a, q) => a + f(q), 0) / P.length : 0;
    return { i, tipo: o.kind, pct: Math.round(o.x0 / fim * 100), metro: metros(o.x0), folga: Math.round(o.x0 - (i ? O[i - 1].x1 : 0)), vel: Math.round(med(q => q.vel)), reacao: med(q => q.reacao), passa: j.passa, perfeito: j.perfeito, chegadas: P.length, falhas: P.filter(q => q.res === 'X').length, derrotas: R.filter(c => c.onde === i).length, notas: ['B', 'O', 'P'].map(k => P.filter(q => q.res === k).length), gestos: P.find(q => q.res === 'X')?.gestos.join(' ') || '–' };
  });
  const tx = (o: LinhaObs) => o.chegadas ? o.falhas / o.chegadas : 0, media = obs.reduce((a, o) => a + tx(o), 0) / obs.length, alertas: string[] = [], id = (o: LinhaObs) => `#${o.i} ${TIPO[o.tipo]} (${o.pct}%)`;
  for (const o of obs) { if (o.chegadas > 30 && tx(o) > Math.max(.06, media * 2)) alertas.push(`${id(o)}: falha ${(tx(o) * 100).toFixed(0)}%, ${(tx(o) / media).toFixed(1)}× a média da fase`); if (o.derrotas > n * .06) alertas.push(`${id(o)}: concentra ${(o.derrotas / n * 100).toFixed(0)}% das derrotas`); if (o.passa < 150) alertas.push(`${id(o)}: só ${o.passa} ms para passar, apertado demais`); }
  const soma = (f: (c: Corrida) => number[], k: number) => Array.from({ length: k }, (_, i) => R.reduce((a, c) => a + f(c)[i], 0)), fr = soma(c => c.fases, 4), ft = fr.reduce((a, b) => a + b, 0) || 1, nt = soma(c => c.notas, 4), nn = nt[1] + nt[2] + nt[3] || 1;
  return { nome, n: R.length, vence: m(c => +(c.fim === 'win')), buraco: m(c => +(c.causa === 'buraco')), borracha: m(c => +(c.causa === 'borracha')), dist: m(c => c.x), tempo: m(c => c.tempo), pontos: m(c => c.pontos), combo: m(c => c.combo), erros: m(c => c.erros), escapes: m(c => c.escapes), sufocos: m(c => c.sufocos), fases: fr.map(v => v / ft), notas: nt.slice(1).map(v => v / nn), obs, alertas };
}
export const csv = (r: Resumo) => ['id;tipo;posicao_%;metro;folga_un;vel_entrada;reacao_s;janela_ms;perfeito_ms;chegadas;falhas;falha_%;derrotas;bom;otimo;perfeito;exemplo_de_gestos_na_falha', ...r.obs.map(o => [o.i, TIPO[o.tipo], o.pct, o.metro, o.folga, o.vel, o.reacao.toFixed(2), o.passa, o.perfeito, o.chegadas, o.falhas, (o.chegadas ? o.falhas / o.chegadas * 100 : 0).toFixed(1), o.derrotas, ...o.notas, o.gestos].join(';'))].join('\n').replace(/(\d)\.(\d)/g, '$1,$2');
