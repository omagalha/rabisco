// npm run conquistas [horas] [vidas]  — joga de verdade, sem tela, e mostra quando cada conquista sai
//   vida: um jogador simulado por perfil atravessa a campanha e o modo sem fim com um salvamento só, por tantas horas de jogo
//   jeitos: corridas com um propósito (errar tudo, não usar as mãos, nunca entrar no Flow…), para as que só saem de propósito
import { carrega } from './carrega.mjs';
const M = await carrega(), F = await M.todasAsFases(), horas = +(process.argv[2] ?? 12), vidas = +(process.argv[3] ?? 2);
let g, onde = () => 0; const provar = M.provas(() => onde()); class G extends M.Game { constructor(a, b, c) { super(a, b, c, M.avisa); g = this; } }
const metros = () => Math.max(0, Math.floor(g.percorrido / 60)), comeca = () => { onde = metros; M.avisa({ t: 'inicio', fase: '', modo: '' }); };
const novo = () => ({ fases: {}, total: M.novoTotal(), semFim: undefined, conquistas: undefined });
const infinita = s => { const r = M.fimSemFim(g, 'x'); M.registraSemFim(s.semFim ??= M.novoSemFim(), r); return { modo: 'infinito', registrada: true, resultado: { ...r, sequencia: g.sequencia, ...provar(r.metros) } }; };
const campanha = (s, f, skin) => { const r = M.resultado(g), reg = M.registra(s.fases, s.total, f, r); return { modo: 'campanha', registrada: true, fase: f.id, concluiu: reg.concluiu, resultado: r, skin }; };
const saiu = new Map(), marca = (id, quem, h) => { const l = saiu.get(id) ?? saiu.set(id, {}).get(id); l[quem] = Math.min(l[quem] ?? Infinity, h); };
const premia = (s, c, quem, h) => { const a = M.avaliarConquistas(s, c); s.conquistas = a.estado; for (const id of a.novas) marca(id, quem, h); };

// ——— Vidas ———
const P = M.PERFIS.filter(p => p.nome !== 'Distraído'), t0 = Date.now();
for (const pf of P) for (let v = 0; v < vidas; v++) {
  const s = novo(); let t = 0, n = 0, presa = 0;
  while (t < horas * 3600) { n++; const sorte = 1e6 + v * 1e5 + n * 7919;
    const falta = F.filter(f => M.faseAberta(f, s.fases)), px = M.proxima(F, s.fases), pend = falta.filter(f => (s.fases[f.id]?.estrelas ?? 0) < 3 || (s.fases[f.id]?.desafios.length ?? 0) < f.desafios.length);
    if (n % 3 === 0 || presa > 7) { presa = 0; comeca0(); M.correr(G, pf, `v${v}-${n}`, sorte, { segundos: 1800 }); premia(s, infinita(s), pf.nome, (t += g.tempo) / 3600); }
    else { const f = px ?? (pend.length ? pend[n % pend.length] : F[n % F.length]); comeca0(); M.jogar(G, pf, sorte, M.pista(f)); const c = campanha(s, f, { acc: 'cachecol', cor: 'vermelho', traco: 'caneta' }); presa = c.concluiu ? 0 : presa + 1; premia(s, c, pf.nome, (t += g.tempo) / 3600); } }
  const r = M.resumo(s.conquistas); console.log(`${pf.nome.padEnd(13)} vida ${v + 1}: ${r.obtidas} de ${r.total} em ${horas} h  (${n} corridas, ${s.total.vitorias} vitórias, ${(s.semFim?.distancia ?? 0)} m, ${s.semFim?.pontos ?? 0} pontos)`);
}
function comeca0() { onde = () => g ? metros() : 0; g = null; M.avisa({ t: 'inicio', fase: '', modo: '' }); }

// ——— Jeitos ——— cada um decide, por obstáculo, quantos segundos antes faz o gesto; null = não faz
const A = o => M.ALVO[o.tipo] ?? M.ALVO[o.kind], bom = o => o.kind === 'd' ? .24 : o.kind === 'g' ? .3 : A(o) + .16, otimo = o => o.kind === 'g' ? .12 : o.kind === 'd' ? .16 : A(o) + (o.tipo === 'lapis-rolante' ? .075 : .058);
const JEITOS = {
  'não faz nada': { h: () => null, sobe: false }, 'não faz nada, mas escala': { h: () => null, sobe: true }, 'só BOM': { h: bom, sobe: true }, 'só ÓTIMO': { h: otimo, sobe: true },
  'sem as mãos': { h: o => o.kind === 'h' && o.tipo !== 'lapis-rolante' ? null : A(o), sobe: true }, 'perfeito e cai no fim': { h: o => o._n > 14 ? null : A(o), sobe: false },
  'nunca engrena': { h: (o, g) => g.combo >= 13 && o.kind === 'h' ? null : A(o), sobe: true }, 'devagar': { h: (o, g) => g.combo >= 2 && o.kind === 'h' && o.tipo === 'caixa-larga' ? null : A(o), sobe: true },
  'cai uma vez e segura': { h: (o, g) => o.kind === 'g' && !g.resgates && o._n > 3 ? null : A(o), sobe: true, segura: true }, 'cai, segura e depois erra': { h: (o, g) => (o.kind === 'g' && !g.resgates && o._n > 3) || (g.resgates && o._n > 14) ? null : A(o), sobe: true, segura: true },
  'chega na borracha e foge': { h: (o, g) => g.era.fase < 3 && !g.fugas && o.kind !== 'g' && o._n > 6 ? null : A(o), sobe: true, segura: true }, 'foge e para de tentar': { h: (o, g) => g.fugas || (g.era.fase < 3 && o.kind !== 'g') ? null : A(o), sobe: false },
  'cai, foge e vence': { h: (o, g) => (o.kind === 'g' && !g.resgates && o._n > 2) || (g.resgates && !g.fugas && g.era.fase < 3 && o.kind !== 'g') ? null : A(o), sobe: true, segura: true }, 'nenhum speed': { h: (o, g) => o.tipo === 'caixa-baixa' && g.p.speed >= 348 ? null : A(o), sobe: true },
  'erra a última': { h: (o, g) => o === g.level.obs.at(-1) ? null : A(o), sobe: false }, 'erra muito e cai na última': { h: (o, g) => o === g.level.obs.at(-1) ? null : bom(o), sobe: false }, 'um erro': { h: (o, g) => !g.errors && o.kind === 'h' && o._n > 5 ? null : A(o), sobe: true }, 'dois erros': { h: (o, g) => g.errors < 2 && o.kind === 'h' ? null : A(o), sobe: true },
};
function corre(pista, j, max = 1e9) {
  comeca0(); g = new G(false, false, pista); let n = 0, solto = 0; const visto = new Set();
  for (let k = 0; k < 1800 / M.STEP && !g.over && g.percorrido < max * 60; k++) { const p = g.p, o = p.nextObs(); if (o && !visto.has(o)) { visto.add(o); o._n = n++; }
    if (o && !o._f && p.st !== 'wall' && p.st !== 'slam') { const q = j.h(o, g); if (q !== null && (o.kind === 'd' ? M.caindo(g, o) : p.timeTo(o)) < q) { o._f = 1; g.swipe(o.kind === 'b' || o.kind === 'd' ? 'down' : 'up'); } }
    if (p.st === 'wall' && j.sobe && p.t > .3) g.swipe('up'); if (j.segura && ((p.st === 'fall' && p.chance && (solto += M.STEP) > .2) || (p.st === 'hang' && p.t > .3))) { g.swipe('up'); solto = 0; }
    g.update(M.STEP); }
}
const jeito = new Map();
for (const [nome, j] of Object.entries(JEITOS)) {
  const conta = c => { const s = novo(), a = M.avaliarConquistas(s, c); for (const id of a.novas) (jeito.get(id) ?? jeito.set(id, new Set()).get(id)).add(nome); };
  for (const f of F) { corre(M.pista(f), j); conta(campanha(novo(), f)); }
  for (let i = 0; i < 24; i++) { corre({ percurso: '', fonte: new M.Gerador('jeito' + i) }, j, 2500); conta(infinita(novo())); }
}

// ——— Relatório ———
const h = v => v === undefined ? '   –' : v < 1 ? `${Math.round(v * 60)}m`.padStart(4) : `${v.toFixed(1)}h`.padStart(4); let nunca = 0;
console.log(`\n${'conquista'.padEnd(36)} ${'raridade'.padEnd(9)} ${P.map(p => p.nome.slice(0, 6).padStart(6)).join(' ')}   jeito`);
for (const c of M.CONQUISTAS) { const l = saiu.get(c.id) ?? {}, q = [...(jeito.get(c.id) ?? [])]; const some = !Object.keys(l).length && !q.length; if (some) nunca++; console.log(`${(some ? '!! ' : '') + c.id}`.padEnd(36), c.raridade.padEnd(9), P.map(p => h(l[p.nome]).padStart(6)).join(' '), ' ', q.slice(0, 2).join(', ')); }
console.log(`\n${M.CONQUISTAS.length} disponíveis, ${M.RESERVADAS.length} reservadas. Nunca saíram nesta medida: ${nunca}. ${((Date.now() - t0) / 1000).toFixed(0)} s`);
