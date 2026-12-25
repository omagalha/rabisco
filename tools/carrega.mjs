// Abre o código do jogo no terminal, com um navegador de mentira. Usado por todos os comandos desta pasta.
import { build } from 'vite'; import { mkdtempSync, writeFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join, resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const w = globalThis, nada = () => {}; w.window ??= w; w.addEventListener ??= nada; w.location ??= { search: '' }; w.matchMedia ??= () => ({ matches: false }); w.document ??= { addEventListener: nada, hidden: false, createElement: () => ({ getContext: () => null }) }; w.Image ??= class {};
export const raiz = resolve(import.meta.dirname, '..');
export async function carrega() {
  const d = mkdtempSync(join(tmpdir(), 'rabisco-')), ent = join(d, 'e.ts'), M = ['game', 'balanco', 'level', 'regras', 'obstaculos', 'atos', 'resultado', 'progresso', 'migra', 'modos', 'conteudo', 'conteudo/laboratorio', 'conteudo/temas', 'conteudo/trechos', 'conteudo/objetivos', 'conteudo/valida', 'infinito/gerador', 'infinito/faixas', 'infinito/sorteio', 'infinito/simula', 'infinito/registro', 'medidas', 'conquistas', 'conquistas/provas', 'figurinhas', 'premia'];
  writeFileSync(ent, M.map(m => `export * from ${JSON.stringify(join(raiz, 'src', m))};`).join('\n')); await build({ root: raiz, configFile: false, logLevel: 'error', build: { ssr: ent, outDir: join(d, 'out'), minify: false } }); return import(pathToFileURL(join(d, 'out/e.js')).href);
}
