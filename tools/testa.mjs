// npm test: roda tools/testes.mjs inteiro, com os blocos divididos entre processos. São os mesmos testes; cada bloco já era independente dos outros.
// npm test -- grava   passa adiante (aí roda num processo só) · node tools/testes.mjs roda tudo em fila
import { fork, spawnSync } from 'node:child_process'; import { readFileSync, unlinkSync, writeFileSync } from 'node:fs'; import { availableParallelism } from 'node:os'; import { join } from 'node:path';
const arq = join(import.meta.dirname, 'testes.mjs'), N = Math.max(1, Math.min(4, availableParallelism()));
if (process.argv.length > 2 || N === 1) process.exit(spawnSync(process.execPath, [arq, ...process.argv.slice(2)], { stdio: 'inherit' }).status ?? 1);
const L = readFileSync(arq, 'utf8').split('\n'), i0 = L.findIndex(l => l.startsWith('{')), fim = L.findIndex(l => l.startsWith('console.log(falhas ?')), blocos = []; if (i0 < 0 || fim < 0) throw new Error('testes.mjs mudou de forma: não achei os blocos');
for (const l of L.slice(i0, fim)) if (l.startsWith('{')) blocos.push([l]); else if (l && !l.startsWith('//')) { if (!/^[ }]/.test(l)) throw new Error(`linha solta entre os blocos, que os outros processos não veriam: ${l.slice(0, 80)}`); blocos.at(-1).push(l); }
const PESADOS = [5, 6, 17, 19, 7], ordem = [...PESADOS.filter(i => i < blocos.length), ...blocos.keys().filter(i => !PESADOS.includes(i))]; // os demorados saem na frente: só muda a pressa (TEMPOS=1 mostra quais são)
const tmp = join(import.meta.dirname, `.testes-${process.pid}.mjs`), t0 = Date.now(); let prox = 0, falhas = 0, feitos = 0; const saida = [], tempos = [];
writeFileSync(tmp, L.slice(0, i0).join('\n') + `\nconst BLOCOS = [\n${blocos.map(b => `async () => {\n${b.join('\n')}\n}`).join(',\n')}\n], linhas = []; console.log = (...a) => linhas.push(a.join(' '));\nprocess.on('message', async i => { if (i < 0) process.exit(0); const t = Date.now(); linhas.length = 0; falhas = 0; try { await BLOCOS[i](); } catch (e) { falhas++; linhas.push('FALHA bloco ' + i + ' parou: ' + (e?.stack ?? e)); } process.send({ i, falhas, linhas: [...linhas], ms: Date.now() - t }); });\nprocess.send({ i: -1 });\n`);
process.on('exit', () => { try { unlinkSync(tmp); } catch { /* já foi */ } }); for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(1));
await Promise.all(Array.from({ length: Math.min(N, blocos.length) }, () => new Promise(fecha => {
  const p = fork(tmp); let agora = -1; const da = () => { agora = prox < ordem.length ? ordem[prox++] : -1; p.send(agora); };
  p.on('message', m => { if (m.i >= 0) { saida[m.i] = m.linhas; falhas += m.falhas; feitos++; tempos.push([m.ms / 1000, m.i]); for (const l of m.linhas) if (l.startsWith('FALHA')) console.log(l); } da(); });
  p.on('exit', c => { if (agora >= 0 || c) { falhas++; console.log(`FALHA um processo parou no bloco ${agora} (saída ${c})`); } fecha(); });
})));
console.log(saida.flat().join('\n')); if (feitos !== blocos.length) { falhas++; console.log(`FALHA só ${feitos} de ${blocos.length} blocos rodaram`); }
console.log(`\n${saida.flat().filter(l => l.startsWith('OK')).length} OK em ${blocos.length} blocos, ${((Date.now() - t0) / 1000).toFixed(0)} s`); if (process.env.TEMPOS) console.log(tempos.sort((a, b) => b[0] - a[0]).slice(0, 8).map(([t, i]) => `bloco ${i}: ${t.toFixed(0)} s`).join(' · ')); console.log(falhas ? `${falhas} falha(s)` : 'Tudo certo'); process.exit(falhas ? 1 : 0);
