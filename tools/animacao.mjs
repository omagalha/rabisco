// npm run animacao   — anda com o boneco por todas as fases, manobra por manobra, e mede o que o olho estranha:
// pé que escorrega apoiado, membro dentro do chão, da caixa ou da parede, osso esticado e tranco de um quadro para o outro
import { carrega } from './carrega.mjs';
export const OSSOS = [['legF', 24, 24, 9], ['legB', 24, 24, 9], ['armF', 17, 17], ['armB', 17, 17]];
export function assiste(M, pista, { flow, metros = 1e9, fps = 60, erra = 0, perto = 0, aCada = null } = {}) {
  const g = new M.Game(false, false, pista), p = g.p, an = new M.Animator(), feito = new Set(), maos = new M.Maos(M.ROBO, 7, d => g.swipe(d)), R = {}, soma = (st, k, v, onde) => { const q = (R[st] ??= {})[k] ??= { n: 0, pior: 0, onde: '' }; q.n++; if (v > q.pior) { q.pior = v; q.onde = onde; } }; if (flow !== undefined) M.travar(g, flow); let prox = 0, ant = null, antS = '', quadros = {}, i = 0; an.update(g.v, 0);
  const alvo = o => M.ALVO[o.tipo] ?? M.ALVO[o.kind];
  for (let q = 0; q < 400 * fps && !g.over && g.percorrido < metros * 60; q++) {
    const o = p.nextObs(), t = g.tempo; if (o?.pista && p.naPista && t >= prox && p.timeTo(o) > .2) { g.swipe('right'); prox = t + .14; }
    if (o && !feito.has(o) && (o.kind === 'd' ? M.caindo(g, o) < .08 : p.st !== 'wall' && p.st !== 'slam' && p.st !== 'balanco' && !p.tt && p.timeTo(o) < alvo(o))) { feito.add(o); i++; if (!(erra && i % erra === 0)) g.swipe(o.kind === 'b' || o.kind === 'd' ? 'down' : 'up'); }
    if (p.st === 'wall' && p.t > .3 || p.st === 'hang' && p.t > .3 || p.st === 'fall' && p.chance && p.t > .1) g.swipe('up'); maos.passo(g); const b0 = p.base; g.advance(1 / fps); if (p.base !== b0) { an.desloca(p.base - b0); ant = null; }
    const r = an.update(g.v, 1 / fps * g.scale, perto), st = p.st === 'air' || p.st === 'vault' ? `${p.st}:${p.move}` : p.st === 'stumble' ? `stumble:${p.golpe}` : p.st, onde = `${Math.round((p.base + p.x) / 60)} m t${p.t.toFixed(2)}`; quadros[st] = (quadros[st] ?? 0) + 1; aCada?.(g, r, st);
    const membros = { legF: r.legF, legB: r.legB, armF: r.armF, armB: r.armB };
    if (!r.vira || Math.abs(r.vira) === 1) for (const [k, ...c] of OSSOS) for (let j = 0; j < c.length; j++) { const l = membros[k], e = Math.abs(Math.hypot(l[j + 1].x - l[j].x, l[j + 1].y - l[j].y) - c[j]); if (e > .6) soma(st, 'osso ' + k + j, e, onde); }
    for (const k in membros) for (let j = 1; j < membros[k].length; j++) { const a = membros[k][j], y = M.topAt(g.level, a.x), fundo = y - a.y; if (p.st !== 'fall' && p.st !== 'caught' && fundo > 1.5 && fundo < 600) soma(st, `dentro ${k}${j}`, Math.min(fundo, Math.min(...g.level.floors.flatMap(f => [Math.abs(a.x - f.x0), Math.abs(a.x - f.x1)]), ...g.level.obs.filter(o => o.kind === 'h').flatMap(o => [Math.abs(a.x - o.x0), Math.abs(a.x - o.x1)]), fundo)), onde); }
    { const y = M.topAt(g.level, r.head.x); if (p.st !== 'fall' && y - (r.head.y - 11) > 2) soma(st, 'dentro cabeça', Math.min(y - r.head.y + 11, Math.min(...g.level.floors.map(f => Math.abs(r.head.x + 11 - f.x0)))), onde); }
    const agora = { p: [...r.legF, ...r.legB, ...r.armF, ...r.armB, r.head, r.hip, r.neck].map(a => [a.x - p.x, a.y - p.y]), pl: [...r.planted], pe: [r.legF[3].x, r.legB[3].x], v: null };
    if (ant) { for (const z of [0, 1]) if (r.planted[z] && ant.pl[z]) { const s = Math.abs(agora.pe[z] - ant.pe[z]); if (s > .8) soma(st, 'escorrega', s, onde); } agora.v = agora.p.map((a, n) => [(a[0] - ant.p[n][0]) * fps, (a[1] - ant.p[n][1]) * fps]); if (ant.v) agora.v.forEach((a, n) => { const d = Math.hypot(a[0] - ant.v[n][0], a[1] - ant.v[n][1]) / fps; if (d > 9) soma(antS === st ? st : `${antS} → ${st}`, 'tranco', d, onde + ` #${n}`); }); } ant = agora; antS = st;
  } return { R, quadros, erros: g.errors, fim: g.over };
}
if (process.argv[1].endsWith('animacao.mjs')) {
  const M = await carrega(), F = [...await M.todasAsFases(), ...M.LAB2], T = {}, Q = {}; for (const f of F) for (const op of [{}, { flow: 4 }, { erra: 4 }]) { const { R, quadros } = assiste(M, M.pista(f), op); for (const s in quadros) Q[s] = (Q[s] ?? 0) + quadros[s]; for (const s in R) for (const k in R[s]) { const a = (T[s] ??= {})[k] ??= { n: 0, pior: 0, onde: '' }, b = R[s][k]; a.n += b.n; if (b.pior > a.pior) { a.pior = b.pior; a.onde = `${f.id} ${JSON.stringify(op)} ${b.onde}`; } } }
  const L = Object.entries(T).flatMap(([s, r]) => Object.entries(r).map(([k, v]) => [s, k, v])).sort((a, b) => b[2].pior - a[2].pior); console.log('quadros por estado', Q); for (const [s, k, v] of L.slice(0, +(process.argv[2] ?? 70))) console.log(k.padEnd(16), s.padEnd(34), `pior ${v.pior.toFixed(1).padStart(5)}  em ${String(v.n).padStart(5)} quadros  ${v.onde}`);
}
