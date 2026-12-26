import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Aparencia, Ficha } from './regras';
// A conversa com o Supabase, e o único arquivo que o conhece. Só baixa quando alguém abre a conta. Todo pedido desiste depois de um tempo: internet ruim não prende a tela.
export const SESSAO = 'rabisco.sessao'; const ESPERA = 12000;
const comPrazo: typeof fetch = (u, o) => { const c = new AbortController(), t = setTimeout(() => c.abort(), ESPERA); o?.signal?.addEventListener('abort', () => c.abort()); return fetch(u, { ...o, signal: c.signal }).finally(() => clearTimeout(t)); };
const CAMPOS = 'id,codigo,apelido,criado_em';
interface Linha { id: string; codigo: string; apelido: string; criado_em: string }
// PostgREST devolve o status à parte do erro: aqui eles andam juntos
const falha = (error: { message: string; code: string }, status: number) => Object.assign(new Error(error.message), { code: error.code, status });
export class Nuvem {
  private c: SupabaseClient; private viva = true; // encerrada: uma resposta atrasada não pode regravar a sessão de quem já saiu
  constructor(url: string, chave: string) {
    // Sem renovação por relógio: a sessão só é renovada quando a conta é usada, nunca no meio de uma corrida. E links com # são dos desafios, não da conta
    this.c = createClient(url, chave, { auth: { storageKey: SESSAO, storage: { getItem: k => { try { return localStorage.getItem(k); } catch { return null; } }, setItem: (k, v) => { if (this.viva) try { localStorage.setItem(k, v); } catch { /* sem armazenamento: a sessão acaba ao fechar */ } }, removeItem: k => { try { if (this.viva) localStorage.removeItem(k); } catch { /* idem */ } } }, persistSession: true, autoRefreshToken: false, detectSessionInUrl: false, flowType: 'implicit' }, global: { fetch: comPrazo } });
  }
  encerra() { this.viva = false; }
  async pede(email: string) { const { error } = await this.c.auth.signInWithOtp({ email }); if (error) throw error; }
  async confirma(email: string, q: { codigo: string } | { link: string }) { const { error } = await this.c.auth.verifyOtp('link' in q ? { token_hash: q.link, type: 'email' } : { email, token: q.codigo, type: 'email' }); if (error) throw error; }
  // Quem está dentro. null = ninguém. Sessão vencida é renovada aqui; se não der, o erro diz por quê
  async quem() { const { data, error } = await this.c.auth.getSession(); if (error) throw error; const u = data.session?.user; return u ? { id: u.id, email: u.email ?? '' } : null; }
  async ficha(eu: { id: string; email: string }): Promise<Ficha | null> { const { data, error, status } = await this.c.from('jogadores').select(CAMPOS).eq('id', eu.id).maybeSingle<Linha>(); if (error) throw falha(error, status); return data && { id: data.id, codigo: data.codigo, apelido: data.apelido, criado: data.criado_em, email: eu.email }; }
  async cria(apelido: string, aparencia: Aparencia) { const { error, status } = await this.c.from('jogadores').insert({ apelido, aparencia }); if (error) throw falha(error, status); }
  async muda(id: string, q: { apelido?: string; aparencia?: Aparencia }) { const { error, status } = await this.c.from('jogadores').update(q).eq('id', id); if (error) throw falha(error, status); }
  async exporta(): Promise<unknown> { const { data, error, status } = await this.c.rpc('exportar_meus_dados'); if (error) throw falha(error, status); return data; }
  async exclui(codigo: string) { const { error, status } = await this.c.rpc('excluir_minha_conta', { confirma: codigo }); if (error) throw falha(error, status); }
  async sai() { try { await this.c.auth.signOut({ scope: 'local' }); } catch { /* sem rede: sai deste aparelho mesmo assim */ } }
}
