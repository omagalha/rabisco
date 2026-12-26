// npm run visao                    — quanto tempo antes cada obstáculo aparece na tela, com a câmera de verdade, nas 45 fases e no sem fim
// npm run visao -- fases | infinito [sementes]
// A conta: do primeiro quadro em que a frente do obstáculo (e o chão dele) está inteira na tela até o instante em que um bom jogador faz o gesto.
import { carrega } from './carrega.mjs';
export const TELAS = [['16:9', 568 / 320], ['celular comprido', 844 / 390], ['tablet 4:3', 4 / 3]];
// Joga com o robô e devolve uma linha por obstáculo: { peca, onde, vel, aviso }. aviso em segundos; negativo = o gesto era preciso antes de ver
export function olha(M, pista, proporcao, { metros = 1e9, flow, ruido = null, semente = 1 } = {}) {
  const g = new M.Game(false, false, pista), p = g.p, cam = new M.Camera(), dt = 1 / 60, alvo = o => M.ALVO[o.tipo] ?? M.ALVO[o.kind], maos = new M.Maos(M.ROBO, semente, d => g.swipe(d)), visto = new Map(), saiu = [], feito = new Set(), quadros = { n: 0, corta: 0, placar: 0, rapido: 0, menor: 9 }; if (flow !== undefined) M.travar(g, flow);
  cam.snap(0, 0); let prox = 0, zA = 1;
  for (let q = 0; q < 400 * 60 && !g.over && g.percorrido < metros * 60; q++) {
    for (let k = 0; k < 2; k++) { // dois passos de física por quadro
      const o = p.nextObs(), t = g.tempo; if (o?.pista && p.naPista && t >= prox && p.timeTo(o) > .2) { g.swipe('right'); prox = t + .14; } if (o && !feito.has(o)) { if (o.kind === 'd' ? M.caindo(g, o) < M.ALVO.d : p.st !== 'wall' && p.st !== 'slam' && p.st !== 'balanco' && !p.tt && p.timeTo(o) < alvo(o)) { feito.add(o); const V = visto.get(o), x = o.x0 + p.base; saiu.push({ peca: o.tipo, metro: Math.round(x / 60), vel: Math.round(p.speed), aviso: V === undefined ? -.01 : t - V, st: p.st, emb: p.emb, chao: p.floor }); g.swipe(o.kind === 'b' || o.kind === 'd' ? 'down' : 'up'); } }
      if (p.st === 'wall' && p.t > .3) g.swipe('up'); if (p.st === 'hang' && p.t > .3) g.swipe('up'); if (p.st === 'air' && p.move === 'longleap' && p.vy < -450 && p.rollAge < 0 && (g.level.floors[p.fi + 1]?.y ?? 0) < p.floor.y - 100) g.swipe('down'); maos.passo(g); const b0 = p.base; g.update(M.STEP); if (p.base !== b0) cam.desloca(p.base - b0);
    }
    cam.update(g, p, proporcao, true, dt); const z = cam.zoom, L = M.ALTURA * proporcao, dir = cam.x + L * (1 - cam.focus) / z, cima = cam.y + M.CHAO / z, baixo = cam.y - (M.ALTURA - M.CHAO) / z; if (p.st !== 'fall' && p.st !== 'caught') { quadros.n++; if (p.y + 84 > cima || p.y < baixo) quadros.corta++; if (p.y + 84 > cima - 70 / z && (p.st === 'run' || p.st === 'roll')) quadros.placar++; if (q > 30) quadros.rapido = Math.max(quadros.rapido, Math.abs(z - zA) * 60); quadros.menor = Math.min(quadros.menor, z); } zA = z;
    for (const o of g.level.obs) { if (visto.has(o) || o.done || o.x0 > dir - 12) continue; const chao = o.kind === 'd' ? o.y - o.h : o.y; if (chao > baixo && (o.kind === 'd' ? chao : o.y + Math.min(o.h ?? 0, 60)) < cima) visto.set(o, g.tempo); }
  } return { linhas: saiu, erros: g.errors, fim: g.over, quadros };
}
if (process.argv[1].endsWith('visao.mjs')) {
  const M = await carrega(), so = process.argv[2], n = +(process.argv[3] ?? 12), q = (l, k) => [...l].sort((a, b) => a - b)[Math.floor((l.length - 1) * k)] ?? NaN;
  const conta = (nome, L) => { const A = L.map(l => l.aviso); console.log(`${nome.padEnd(34)} ${String(L.length).padStart(5)} peças | aviso: pior ${q(A, 0).toFixed(2)}  1% ${q(A, .01).toFixed(2)}  5% ${q(A, .05).toFixed(2)}  mediana ${q(A, .5).toFixed(2)} s | abaixo de 0,8 s: ${A.filter(a => a < .8).length}`); };
  for (const [tela, R] of TELAS) { console.log(`\n${tela}`); const ruins = [], Q = { n: 0, corta: 0, placar: 0, rapido: 0, menor: 9 }, junta = r => { Q.n += r.quadros.n; Q.corta += r.quadros.corta; Q.placar += r.quadros.placar; Q.rapido = Math.max(Q.rapido, r.quadros.rapido); Q.menor = Math.min(Q.menor, r.quadros.menor); };
    if (so !== 'infinito') { const F = await M.todasAsFases(), P = {}; for (const f of F) for (const flow of [undefined, 4]) { const r = olha(M, M.pista(f), R, { flow }); junta(r); if (r.erros) console.log('  o robô errou em', f.id, r.erros, r.fim); for (const l of r.linhas) { (P[f.mundo] ??= []).push(l); if (l.aviso < .8) ruins.push([f.id, l]); } } for (const m in P) conta(m, P[m]); }
    if (so !== 'fases') { const L = []; for (let s = 1; s <= n; s++) for (const flow of [undefined, 4]) { const G = new M.Gerador2(`visao-${s}`), r = olha(M, { percurso: '', fonte: G, borracha: false }, R, { metros: 3000, flow }); junta(r); L.push(...r.linhas); for (const l of r.linhas) if (l.aviso < .8) ruins.push([`sem fim ${s}`, l]); } conta('sem fim, edição 2', L); }
    console.log(`   corredor cortado em ${(100 * Q.corta / Q.n).toFixed(2)}% dos quadros, atrás do placar em ${(100 * Q.placar / Q.n).toFixed(2)}%; zoom mais rápido ${Q.rapido.toFixed(2)} por segundo; mais aberto ${Q.menor.toFixed(2)}`); const J = {}; for (const [, l] of ruins) { const k = `${l.peca} ${l.emb ? 'embalado' : ''}`; (J[k] ??= []).push(l.aviso); } for (const k in J) console.log(`   ${k}: ${J[k].length}, pior ${Math.min(...J[k]).toFixed(2)}`); for (const [o, l] of ruins.sort((a, b) => a[1].aviso - b[1].aviso).slice(0, 12)) console.log(`   ${o} ${l.metro} m  ${l.peca}  ${l.aviso.toFixed(2)} s  a ${l.vel} un/s  ${l.st}${l.emb ? ' embalado' : ''}`);
  }
}
