import './calco';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { networkInterfaces } from 'node:os';
import { abre } from './porta';
import { usaConferencia, usaDiario } from './sala';
// O programa que fica ligado. Usa só as duas informações públicas do Supabase, as mesmas que vão dentro do jogo: não existe chave secreta aqui.
const E = process.env, URL_ = (E.SUPABASE_URL ?? '').replace(/\/$/, ''), CHAVE = E.SUPABASE_PUBLISHABLE_KEY ?? '', porta = +(E.PORT ?? 2567); if (!URL_ || !CHAVE) { console.error('Faltam SUPABASE_URL e SUPABASE_PUBLISHABLE_KEY.'); process.exit(1); } if (!CHAVE.startsWith('sb_publishable_')) { console.error('Use só a chave pública, a que começa com sb_publishable_.'); process.exit(1); }
const chaves = createRemoteJWKSet(new URL(`${URL_}/auth/v1/.well-known/jwks.json`));
usaConferencia(async token => {
  let id = ''; try { const { payload } = await jwtVerify(token, chaves, { audience: 'authenticated', issuer: `${URL_}/auth/v1`, algorithms: ['ES256', 'RS256'] }); id = payload.sub ?? ''; } catch (e) { throw new Error(/fetch|timeout|JWKS/i.test(`${(e as Error).name} ${(e as Error).message}`) && (e as { code?: string }).code !== 'ERR_JWKS_NO_MATCHING_KEY' ? 'fora_do_ar' : 'sem_sessao'); } if (!id) throw new Error('sem_sessao');
  // O apelido vem do banco, com a sessão da própria pessoa (as regras de acesso valem): ninguém escolhe um nome ao entrar. Conta apagada não tem ficha
  const r = await fetch(`${URL_}/rest/v1/jogadores?select=apelido&id=eq.${encodeURIComponent(id)}`, { headers: { apikey: CHAVE, authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(8000) }).catch(() => null); if (!r || r.status >= 500) throw new Error('fora_do_ar'); if (!r.ok) throw new Error('sem_sessao'); const [f] = await r.json() as { apelido: string }[]; if (!f) throw new Error('sem_ficha'); return { id, apelido: f.apelido };
});
usaDiario(q => console.log(JSON.stringify({ em: new Date().toISOString(), ...q })));
await abre({ porta, pasta: E.PASTA, origens: E.ORIGENS?.split(',').map(s => s.trim()).filter(Boolean), atrasDeProxy: E.PROXY === '1', maximo: +(E.MAXIMO ?? 60) });
console.log(`Salas abertas na porta ${porta}.`); if (E.PASTA) for (const l of Object.values(networkInterfaces()).flat()) if (l?.family === 'IPv4' && !l.internal) console.log(`  No celular, no mesmo Wi-Fi: http://${l.address}:${porta}`);
