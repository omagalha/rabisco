// Recebe uma corrida, refaz tudo aqui e só então registra. Pontuação, tempo e distância que o aparelho declara servem apenas para acusar diferença.
// A chave de serviço vem do ambiente da função, posta pelo próprio Supabase: nunca passa pelo jogo nem pelo repositório.
import { COPIA, confere, le, parecida, Recusada } from './motor.js';
const URL_ = Deno.env.get('SUPABASE_URL')!, SERVICO = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, PUBLICA = Deno.env.get('SUPABASE_ANON_KEY')!;
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Max-Age': '86400' }; // sem cookie: quem autoriza é o cabeçalho com a sessão
const diz = (status: number, corpo: unknown) => new Response(JSON.stringify(corpo), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
class Banco extends Error { constructor(readonly status: number, m: string) { super(m); } }
async function rpc(nome: string, args: unknown) {
  const r = await fetch(`${URL_}/rest/v1/rpc/${nome}`, { method: 'POST', headers: { apikey: SERVICO, Authorization: `Bearer ${SERVICO}`, 'Content-Type': 'application/json' }, body: JSON.stringify(args) }), t = await r.text();
  if (!r.ok) { let m = ''; try { m = JSON.parse(t).message; } catch { /* sem corpo */ } throw new Banco(r.status, /^[a-z_]{3,30}$/.test(m) ? m : 'banco'); } return t ? JSON.parse(t) : null;
}
Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: CORS }); if (req.method !== 'POST') return diz(405, { motivo: 'metodo' });
  try {
    if (+(req.headers.get('content-length') ?? 0) > 30000) return diz(413, { motivo: 'ilegivel' });
    const quem = await fetch(`${URL_}/auth/v1/user`, { headers: { apikey: PUBLICA, Authorization: req.headers.get('authorization') ?? '' } }); if (!quem.ok) { await quem.body?.cancel(); return diz(401, { motivo: 'sem_sessao' }); } const dono = (await quem.json()).id as string;
    const texto = await req.text(); if (texto.length > 30000) return diz(413, { motivo: 'ilegivel' }); let q: { codigo?: unknown; largada?: unknown }; try { q = JSON.parse(texto) ?? {}; } catch { return diz(400, { motivo: 'ilegivel' }); }
    const lida = le(q.codigo), m = lida.d.meta, largada = m.modo === 'infinito' && typeof q.largada === 'string' && /^[0-9a-f-]{36}$/.test(q.largada) ? q.largada : null; if (m.modo === 'infinito' && !largada) return diz(409, { motivo: 'sem_largada' });
    await rpc('abrir_envio', { p_dono: dono, p_modo: m.modo, p_largada: largada, p_semente: lida.semente ?? null, p_passos: m.passos, p_dia: m.modo === 'dia' && /^\d{4}-\d\d-\d\d$/.test(lida.dia ?? '') ? lida.dia : null });
    const c = await confere(lida); let suspeita = c.suspeita; if (c.modo !== 'infinito') { const d = parecida(lida.d.gestos, ((await rpc('corridas_vizinhas', { p_dono: dono, p_pista: c.pista })) ?? []) as string[]); if (d < COPIA) { suspeita = true; c.sinais.copia = Math.round(d * 100) / 100; } } // no sem fim a semente é de uma pessoa só: não há de quem copiar
    const r = await rpc('registrar_corrida', { p_dono: dono, p_largada: largada, p_modo: c.modo, p_pista: c.pista, p_fisica: c.fisica, p_digital: c.digital, p_codigo: q.codigo, p_r: c.r, p_situacao: suspeita ? 'revisao' : 'valida', p_sinais: c.sinais });
    return diz(200, { ...r, r: c.r });
  } catch (e) {
    if (e instanceof Recusada) return diz(422, { motivo: e.motivo }); if (e instanceof Banco) return diz(e.status >= 500 ? 503 : e.status, { motivo: e.message });
    console.error('corrida', e instanceof Error ? e.message : 'erro'); return diz(500, { motivo: 'servidor' });
  }
});
