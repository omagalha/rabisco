// npm run papel [partidas]   — o papel rasgado em todas as fases que o usam: dá para vencer, e quanto a regra nova pesa. Física de verdade, jogadores simulados
// Uma fase por processo, todas ao mesmo tempo. npm run papel 300 caderno-5-fase-01 mede só uma
import { spawn } from 'node:child_process'; import { availableParallelism } from 'node:os';
import { carrega } from './carrega.mjs';
const M = await carrega(), n = +(process.argv[2] ?? 300), so = process.argv[3], F = (await M.todasAsFases()).filter(f => M.regraDe(f.percurso) === M.REGRA_PAPEL && (!so || f.id === so));
if (!so) { const fila = F.map(f => f.id), saida = {}; await Promise.all(Array.from({ length: Math.max(1, availableParallelism() - 1) }, async () => { for (let id; (id = fila.shift());) await new Promise(ok => { const c = spawn(process.execPath, [import.meta.filename, String(n), id], { stdio: ['ignore', 'pipe', 'inherit'] }); saida[id] = ''; c.stdout.on('data', d => { saida[id] += d; }); c.on('close', ok); }); })); for (const f of F) process.stdout.write(saida[f.id]); process.exit(0); }
const p = v => (v * 100).toFixed(0).padStart(3) + '%', ROBO = { nome: 'Robô', ruido: 0, vies: 0, esquece: 0, troca: 0, susto: 1, reacao: .3, taxa: 7 };
for (const f of F) { const P = M.pista(f), g = new M.Game(false, false, P), papel = g.level.floors.filter(q => q.papel); console.log(`\n${f.id}: ${f.nome} — ${papel.length} folhas, ${papel.reduce((a, q) => a + (q.x1 - q.x0) / 60, 0).toFixed(0)} m, ${g.level.obs.filter(o => papel.some(q => o.x0 >= q.x0 && o.x1 <= q.x1)).length} obstáculos em cima delas`);
  const r = M.jogar(M.Game, ROBO, 1, P); console.log(`  sem erro: ${r.fim}, ${r.erros} erros`);
  for (const pf of M.PERFIS) { const L = [1, 2].map(k => Array.from({ length: n }, (_, i) => M.jogar(M.Game, pf, i + 1, { ...P, regra: k }))), v = l => l.filter(c => c.fim === 'win').length / n, m = l => l.reduce((a, c) => a + c.pontos, 0) / n; let caiu = 0; for (const c of L[1]) if (c.causa === 'papel') caiu++; console.log(`  ${pf.nome.padEnd(14)} conclui ${p(v(L[0]))} → ${p(v(L[1]))}   caiu com o papel ${p(caiu / n)}   pontos ${m(L[0]).toFixed(0)} → ${m(L[1]).toFixed(0)}`); }
}
