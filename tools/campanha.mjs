// npm run campanha [partidas] [fase]   — as fases lado a lado: conclusão, causas de derrota, estrelas e desafios por perfil
import { carrega } from './carrega.mjs';
// As sementes são espalhadas de propósito: em sequência (1, 2, 3…), o gerador repete padrões e um obstáculo qualquer parece mais difícil do que é
const M = await carrega(), n = +(process.argv[2] ?? 200), so = process.argv[3], F = (so?.startsWith('lab') ? M.EXPERIMENTOS : await M.todasAsFases()).filter(f => !so || so === 'lab' || f.id.includes(so)), pc = v => (v * 100).toFixed(0).padStart(3);
for (const f of F) {
  const pista = M.pista(f); console.log(`\n${f.ordem}. ${f.nome} (${f.distancia} m)   desafios: ${f.desafios.map(d => d.id).join(', ')}`);
  for (const pf of M.PERFIS) { let g; class G extends M.Game { constructor(...a) { super(...a); g = this; } } const R = []; for (let s = 1; s <= n; s++) { const c = M.jogar(G, pf, 1e6 + s * 7919, pista), r = M.resultado(g); R.push({ c, r, e: r.fim === 'win' ? f.estrelas.map(l => M.cumpreTudo(l, r)) : [0, 0, 0], d: f.desafios.map(d => M.cumpreTudo(d.condicoes, r)) }); }
    const m = q => R.reduce((a, x) => a + +q(x), 0) / n, V = R.filter(x => x.r.fim === 'win'), md = l => l.length ? l.sort((a, b) => a - b)[l.length >> 1] : 0;
    const FS = [0, 1, 2, 3].map(i => m(x => x.c.fases[i])), T = FS.reduce((a, b) => a + b);
    console.log(`  ${pf.nome.padEnd(13)} conclui ${pc(m(x => x.r.fim === 'win'))}%  buraco ${pc(m(x => x.c.causa === 'buraco'))}  borracha ${pc(m(x => x.c.causa === 'borracha'))} | erros ${m(x => x.r.erros).toFixed(1)}  ${md(V.map(x => x.r.tempo)).toFixed(0)} s  precisão ${md(V.map(x => x.r.precisao))}% | estrelas ${[0, 1, 2].map(i => pc(m(x => x.e[i]))).join(' ')} | desafios ${f.desafios.map((_, i) => pc(m(x => x.d[i]))).join(' ')} | borracha ${FS.map(v => pc(v / T)).join('/')}`); }
}
