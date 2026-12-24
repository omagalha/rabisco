import { defineConfig } from 'vite';
import pacote from './package.json' with { type: 'json' };
export default defineConfig({ define: { __VERSAO__: JSON.stringify(pacote.version) } });
