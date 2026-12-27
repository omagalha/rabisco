import { defineConfig, loadEnv } from 'vite';
import pacote from './package.json' with { type: 'json' };
// Trava: só a chave pública pode ir para dentro do jogo. Com qualquer outra, a compilação para aqui
function confereChaves(modo: string) {
  for (const [nome, v] of Object.entries(loadEnv(modo, process.cwd(), 'VITE_'))) {
    let papel = ''; try { papel = v.startsWith('eyJ') ? JSON.parse(Buffer.from(v.split('.')[1], 'base64url').toString()).role : ''; } catch { /* não é uma chave antiga */ }
    if (/sb_secret_|postgres(ql)?:\/\//.test(v) || papel === 'service_role' || nome === 'VITE_SUPABASE_PUBLISHABLE_KEY' && v && !v.startsWith('sb_publishable_')) throw new Error(`${nome} não é uma chave pública. Use só a chave que começa com sb_publishable_. Nada foi compilado.`);
  }
}
export default defineConfig(({ mode }) => { confereChaves(mode); return { define: { __VERSAO__: JSON.stringify(pacote.version), __PREVIA__: JSON.stringify(process.env.VERCEL_ENV === 'preview') } }; });
