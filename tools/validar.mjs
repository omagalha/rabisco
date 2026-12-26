// npm run validar   — confere fases, mundos, trechos, catálogo e arquivos; depois joga cada fase para provar que dá para terminar
import { existsSync } from 'node:fs'; import { join } from 'node:path'; import { carrega, raiz } from './carrega.mjs';
const M = await carrega(), TESTES = [...M.EXPERIMENTOS, ...M.LAB2], campanha = await M.todasAsFases(), LAB = { id: 'laboratorio', nome: 'Laboratório', ordem: 0, tema: 'escolar', desbloqueio: [], lista: TESTES.map(f => f.id) }, fases = [...campanha, ...M.EXPERIMENTOS], L = [...M.validaCatalogo(), ...M.validaTrechos(), ...M.valida(campanha, M.MUNDOS), ...M.valida(TESTES, [LAB])];
for (const [id, t] of Object.entries(M.TEMAS)) if (!existsSync(join(raiz, 'src/kit', t.arte))) L.push({ nivel: 'erro', onde: `tema ${id}`, texto: `arquivo ausente: src/kit/${t.arte}` });
const ROBO = { nome: 'robô', ruido: 0, vies: 0, esquece: 0, troca: 0, susto: 1, reacao: .3 };
if (!L.some(p => p.nivel === 'erro')) for (const f of fases) {
  const pista = M.pista(f), r = M.jogar(M.Game, ROBO, 1, pista); if (r.fim !== 'win' || r.erros) L.push({ nivel: 'erro', onde: f.id, texto: `jogando no tempo certo, terminou em "${r.fim}" com ${r.erros} erro(s), no obstáculo #${r.onde}` });
  const n = new M.Game(false, false, pista).level.obs.length; for (const e of [0, 2, 4]) for (let i = 0; i < n; i++) { const j = M.janela(M.Game, i, e, undefined, pista); if (j.passa < 150) L.push({ nivel: 'aviso', onde: f.id, texto: `#${i} ${j.tipo}: só ${j.passa} ms para passar no estágio ${e} do Flow` }); if (!j.perfeito) L.push({ nivel: 'erro', onde: f.id, texto: `#${i} ${j.tipo}: PERFEITO impossível no estágio ${e} do Flow` }); }
}
for (const p of L) console.log(`${p.nivel === 'erro' ? 'ERRO ' : 'aviso'}  ${p.onde}: ${p.texto}`);
const e = L.filter(p => p.nivel === 'erro').length; console.log(`${campanha.length} fase(s), ${TESTES.length} teste(s), ${M.MUNDOS.length} mundo(s), ${Object.keys(M.TRECHOS).length} trechos: ${e} erro(s), ${L.length - e} aviso(s)`); process.exit(e ? 1 : 0);
