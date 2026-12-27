import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Aparencia, Ficha } from './regras';
import type { Linha } from './jogo';
// A conversa com o Supabase, e o único arquivo que o conhece. Só baixa quando alguém abre a conta. Todo pedido desiste depois de um tempo: internet ruim não prende a tela.
export const SESSAO = 'rabisco.sessao'; const ESPERA = 12000;
export const saida = { indo: false }; // a página está sendo fechada: pede ao navegador que termine o envio mesmo assim (só cabe até 64 KB)
const comPrazo: typeof fetch = (u, o) => { const c = new AbortController(), t = setTimeout(() => c.abort(), ESPERA); o?.signal?.addEventListener('abort', () => c.abort()); return fetch(u, { ...o, signal: c.signal, ...(saida.indo && typeof o?.body === 'string' && o.body.length < 6e4 ? { keepalive: true } : {}) }).finally(() => clearTimeout(t)); };
const CAMPOS = 'id,codigo,apelido,criado_em';
interface DaFicha { id: string; codigo: string; apelido: string; criado_em: string }
// PostgREST devolve o status à parte do erro: aqui eles andam juntos
const falha = (error: { message: string; code: string }, status: number) => Object.assign(new Error(error.message), { code: error.code, status });
export class Nuvem {
  private c: SupabaseClient; private viva = true; // encerrada: uma resposta atrasada não pode regravar a sessão de quem já saiu, nem um envio atrasado usar a sessão de quem entrou depois
  constructor(url: string, chave: string) {
    // Sem renovação por relógio: a sessão só é renovada quando a conta é usada, nunca no meio de uma corrida. E links com # são dos desafios, não da conta
    this.c = createClient(url, chave, { auth: { storageKey: SESSAO, storage: { getItem: k => { try { return this.viva ? localStorage.getItem(k) : null; } catch { return null; } }, setItem: (k, v) => { if (this.viva) try { localStorage.setItem(k, v); } catch { /* sem armazenamento: a sessão acaba ao fechar */ } }, removeItem: k => { try { if (this.viva) localStorage.removeItem(k); } catch { /* idem */ } } }, persistSession: true, autoRefreshToken: false, detectSessionInUrl: false, flowType: 'implicit' }, global: { fetch: comPrazo } });
  }
  encerra() { this.viva = false; }
  async pede(email: string) { const { error } = await this.c.auth.signInWithOtp({ email }); if (error) throw error; }
  async confirma(email: string, q: { codigo: string } | { link: string }) { const { error } = await this.c.auth.verifyOtp('link' in q ? { token_hash: q.link, type: 'email' } : { email, token: q.codigo, type: 'email' }); if (error) throw error; }
  // Quem está dentro. null = ninguém. Sessão vencida é renovada aqui; se não der, o erro diz por quê
  async quem() { const { data, error } = await this.c.auth.getSession(); if (error) throw error; const u = data.session?.user; return u ? { id: u.id, email: u.email ?? '' } : null; }
  async passe() { const { data, error } = await this.c.auth.getSession(); if (error) throw error; return data.session?.access_token ?? ''; } // para o servidor das salas conferir quem é. Vale uma hora, e só viaja na hora de entrar
  async ficha(eu: { id: string; email: string }): Promise<Ficha | null> { const { data, error, status } = await this.c.from('jogadores').select(CAMPOS).eq('id', eu.id).maybeSingle<DaFicha>(); if (error) throw falha(error, status); return data && { id: data.id, codigo: data.codigo, apelido: data.apelido, criado: data.criado_em, email: eu.email }; }
  async cria(apelido: string, aparencia: Aparencia) { const { error, status } = await this.c.from('jogadores').insert({ apelido, aparencia }); if (error) throw falha(error, status); }
  async muda(id: string, q: { apelido?: string; aparencia?: Aparencia }) { const { error, status } = await this.c.from('jogadores').update(q).eq('id', id); if (error) throw falha(error, status); }
  // Jogos salvos. A lista vem sem o conteúdo, que só baixa quando alguém vai comparar
  async jogos(): Promise<Linha[]> { const { data, error, status } = await this.c.from('jogos').select('id,vaga,rev,marca,guardado_em,resumo').order('vaga'); if (error) throw falha(error, status); return data.map(j => ({ id: j.id, vaga: j.vaga, rev: j.rev, marca: j.marca, quando: Date.parse(j.guardado_em), fases: +j.resumo?.fases || 0, estrelas: +j.resumo?.estrelas || 0, xp: +j.resumo?.xp || 0 })); }
  async jogo(id: string, rev = 0): Promise<{ texto: string; rev: number; marca: string; quando: number } | null> { const { data, error, status } = rev ? await this.c.from('jogos_copias').select('dados,rev,marca,guardado_em').eq('jogo', id).eq('rev', rev).maybeSingle() : await this.c.from('jogos').select('dados,rev,marca,guardado_em').eq('id', id).maybeSingle(); if (error) throw falha(error, status); return data && { texto: data.dados, rev: data.rev, marca: data.marca, quando: Date.parse(data.guardado_em) }; }
  async anteriores(id: string): Promise<{ rev: number; quando: number }[]> { const { data, error, status } = await this.c.from('jogos_copias').select('rev,guardado_em').eq('jogo', id).order('rev', { ascending: false }); if (error) throw falha(error, status); return data.map(c => ({ rev: c.rev, quando: Date.parse(c.guardado_em) })); }
  async guarda(jogo: string, base: number, texto: string, marca: string, vaga: number, dono: string, troca: boolean): Promise<{ rev: number; quando: number }> { const { data, error, status } = await this.c.rpc('guardar_jogo', { p_jogo: jogo, p_base: base, p_dados: texto, p_marca: marca, p_vaga: vaga, p_dono: dono, p_troca: troca }); if (error) throw falha(error, status); return { rev: data.rev, quando: Date.parse(data.guardado_em) }; }
  async tira(jogo: string, base: number, dono: string) { const { error, status } = await this.c.rpc('tirar_jogo', { p_jogo: jogo, p_base: base, p_dono: dono }); if (error) throw falha(error, status); }
  // Comunidade: as portas do banco e a conferência de corridas, que devolve o motivo quando recusa
  async chama<T>(porta: string, args: object = {}): Promise<T> { const { data, error, status } = await this.c.rpc(porta, args); if (error) throw falha(error, status); return data as T; }
  async corrida<T>(codigo: string, largada?: string): Promise<T> { const { data, error } = await this.c.functions.invoke('corrida', { body: { codigo, largada } }); if (!error) return data as T; const r = (error as { context?: unknown }).context; if (!(r instanceof Response)) throw Object.assign(new Error('fetch'), { status: 0 }); const m = (await r.json().catch(() => null) as { motivo?: string } | null)?.motivo; throw Object.assign(new Error(m ?? 'servidor'), { status: r.status }); }
  async exporta(): Promise<unknown> { const { data, error, status } = await this.c.rpc('exportar_meus_dados'); if (error) throw falha(error, status); return data; }
  async exclui(codigo: string) { const { error, status } = await this.c.rpc('excluir_minha_conta', { confirma: codigo }); if (error) throw falha(error, status); }
  async sai() { try { await this.c.auth.signOut({ scope: 'local' }); } catch { /* sem rede: sai deste aparelho mesmo assim */ } }
}
