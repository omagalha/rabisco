// Junta o servidor (e, para a prova, o aparelho) com a física do jogo. Gera dist/, fora do repositório
import { build } from 'vite'; import { join } from 'node:path';
const aqui = import.meta.dirname;
for (const nome of process.argv.slice(2).length ? process.argv.slice(2) : ['servidor', 'tudo']) await build({ root: aqui, configFile: false, publicDir: false, logLevel: 'error', define: { 'import.meta.env.BASE_URL': '"/"' }, build: { outDir: join(aqui, 'dist', nome), emptyOutDir: true, ssr: true, target: 'es2022', rolldownOptions: { input: { [nome]: join(aqui, nome + '.ts') }, external: [/^@colyseus/, 'jose', /^node:/], output: { codeSplitting: false } } } });
