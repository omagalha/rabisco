// Junta servidor e aparelho com a física do jogo. Gera dist/ (fora do repositório)
import { build } from 'vite'; import { join } from 'node:path';
const aqui = import.meta.dirname;
await build({ root: aqui, configFile: false, publicDir: false, logLevel: 'error', define: { 'import.meta.env.BASE_URL': '"/"' }, build: { outDir: join(aqui, 'dist'), emptyOutDir: true, ssr: true, target: 'es2022', rolldownOptions: { input: { tudo: join(aqui, 'tudo.ts') }, external: [/^@colyseus/, 'jose', /^node:/], output: { codeSplitting: false } } } });
