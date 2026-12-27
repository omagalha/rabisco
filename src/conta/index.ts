import type { Nuvem } from './nuvem';
import { aparenciaDe, apelidoMal, emailBom, leCodigo, limpaApelido, limpaEmail, traduz, type Ficha } from './regras';
// A conta do jogador. O jogo inteiro funciona sem ela: nada aqui toca nos jogos salvos (isso é do cofre.ts), e visitante não gera pedido nenhum. Com conta, quem pede é o Meu Caderno ou a sincronia.ts, nunca uma corrida.
// Sem as duas variáveis de ambiente (veja .env.exemplo), a conta nem aparece.
const URL_ = import.meta.env.VITE_SUPABASE_URL as string | undefined, CHAVE = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;
export const LIGADA = !!URL_ && !!CHAVE;
export type Passo = 'visitante' | 'codigo' | 'apelido' | 'dentro' | 'vencida'; // codigo = esperando o do e-mail; apelido = entrou, mas ainda sem ficha
export type Sinal = '' | 'pendente' | 'offline' | 'conflito' | 'erro'; // o que o menu mostra ao lado do Meu Caderno; vazio = nada a dizer
export type Rede = 'nada' | 'conferindo' | 'ok' | 'sem';
const GUARDA = 'rabisco.conta', SESSAO = 'rabisco.sessao', PEDIDO = 'rabisco.conta.pedido', APAGANDO = 'rabisco.conta.apagando'; // a ficha fica guardada para aparecer sem internet; a sessão é do cliente do Supabase
const lido = <T>(k: string): T | null => { try { return JSON.parse(localStorage.getItem(k) ?? 'null') as T | null; } catch { return null; } };
const poe = (k: string, v: unknown) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch { /* sem armazenamento: vale só até fechar */ } };
export class Conta {
  ficha: Ficha | null = null; passo: Passo = 'visitante'; rede: Rede = 'nada'; email = ''; recado = ''; ocupada = false; calada = false; naTela = 'home'; sinal: Sinal = ''; private atual: Promise<void> | null = null; trocando = false;
  mudou: () => void = () => {}; saiu: () => void = () => {}; apagou: (dono: string) => void = () => {}; adeus: (dono: string) => void = () => {}; entrou: (n: Nuvem) => Promise<void> = async () => {}; // quem cuida dos jogos salvos (cofre.ts) se pendura aqui
  marcou: () => void = () => {}; trouxe: () => void = () => {}; aoMudarTela: (s: string) => void = () => {}; // o menu escuta as duas primeiras; a sincronia.ts, a última
  private ligou = false; private n: Nuvem | null = null; private vez = 0; private pedido = 0; private roupa = '';
  constructor() { if (!LIGADA) return; const f = lido<Ficha & { roupa?: string }>(GUARDA); if (f && typeof f.id === 'string' && typeof f.apelido === 'string' && typeof f.codigo === 'string') { this.ficha = { id: f.id, codigo: f.codigo, apelido: f.apelido, criado: String(f.criado ?? ''), email: String(f.email ?? '') }; this.roupa = f.roupa ?? ''; this.email = this.ficha.email; this.passo = 'dentro'; return; } if (lido(SESSAO)) { this.passo = 'apelido'; return; }
    const p = lido<{ email: string; quando: number }>(PEDIDO); if (p && emailBom(String(p.email)) && Date.now() - p.quando < 600000) { this.email = p.email; this.pedido = p.quando; this.passo = 'codigo'; } } // foi buscar o código no e-mail e o navegador fechou a página: continua de onde parou
  private async nuvem() { if (!this.n) { const m = await import('./nuvem').catch(() => { throw Object.assign(new Error('fetch'), { status: 0 }); }); this.n ??= new m.Nuvem(URL_!, CHAVE!); } return this.n; }
  private fica(f: Ficha | null) { if (f?.id !== this.ficha?.id) this.roupa = ''; this.ficha = f; poe(GUARDA, f && { ...f, roupa: this.roupa }); }
  // Toda troca de tela passa por aqui. A sincronização só baixa depois do menu, e só para quem tem conta
  tela(s: string) { this.naTela = s; if (!this.ligou && s === 'home' && this.passo === 'dentro') setTimeout(() => { if (this.naTela && this.naTela !== 'pause') this.liga(); }, 1200); this.aoMudarTela(s); }
  liga() { if (this.ligou || !LIGADA) return; this.ligou = true; import('./sincronia').then(m => m.sinc.abre(), () => { this.ligou = false; }); }
  marca(s: Sinal) { if (s === this.sinal) return; this.sinal = s; this.marcou(); }
  get presa() { return this.ocupada && !this.calada; } // só o que o jogador pediu trava os botões
  async livre() { if (this.ocupada && this.calada) await this.atual; return !this.ocupada; }
  // Uma ação por vez. A resposta de um pedido antigo, de antes de sair ou trocar de conta, é ignorada
  async faz(f: (n: Nuvem, vale: () => boolean) => Promise<void>, modo: boolean | 'mudo' = false) { // true: sem mostrar 'conferindo'. mudo: é a sincronização, e a tela nem fica sabendo
    const mudo = modo === 'mudo', calado = !!modo;
    if (!LIGADA) return; if (this.ocupada) { if (mudo || !this.calada) return; await this.atual; if (this.ocupada) return; } // o toque do jogador espera o envio automático terminar, em vez de se perder
    let acabou = () => {}; this.atual = new Promise<void>(k => acabou = k); this.calada = mudo; const v = ++this.vez, vale = () => v === this.vez; this.ocupada = true; if (!mudo) { this.recado = ''; this.rede = 'conferindo'; } if (!calado) this.mudou();
    try { const n = await this.nuvem(); await f(n, vale); if (vale()) this.rede = 'ok'; }
    catch (e) { if (!vale()) return; const q = traduz(e); this.rede = q.tipo === 'rede' ? 'sem' : 'ok'; if (q.tipo === 'sessao') this.venceu(); else if (mudo) return; else if (q.tipo === 'recado') this.recado = q.texto; else if (!calado) this.recado = 'Sem conexão agora. O jogo continua normal; tente de novo mais tarde.'; }
    finally { if (vale()) { this.ocupada = this.calada = false; if (!mudo || this.passo === 'vencida') this.mudou(); } acabou(); }
  }
  private venceu() { this.n?.encerra(); this.n = null; poe(SESSAO, null); this.trocando = false; this.passo = this.ficha || this.email ? 'vencida' : 'visitante'; this.marcou(); }
  private async carrega(n: Nuvem, vale: () => boolean) {
    const eu = await n.quem(); if (!vale()) return; if (!eu) { if (this.passo !== 'visitante' && this.passo !== 'codigo') this.venceu(); return; }
    const f = await n.ficha(eu); if (!vale()) return; if (!f && lido(APAGANDO) === eu.id) { this.foi(eu.id); return; } // apagou, e só a resposta se perdeu
    if (f) poe(APAGANDO, null); this.email = eu.email; if (f?.id !== this.ficha?.id) this.saiu(); this.fica(f); this.passo = f ? 'dentro' : 'apelido'; if (f) { this.liga(); await this.entrou(n); }
  }
  // Ao abrir o Meu Caderno: confere a sessão e, se ele trocou de roupa, conta para o servidor. Visitante não gera pedido nenhum
  confere(skin?: object, pediu = false) {
    if (this.passo !== 'dentro' && this.passo !== 'apelido') return Promise.resolve();
    return this.faz(async (n, vale) => { await this.carrega(n, vale); if (!vale() || !this.ficha || !skin || this.passo !== 'dentro') return; const a = aparenciaDe(skin), r = JSON.stringify(a); if (r === this.roupa) return; try { await n.muda(this.ficha.id, { aparencia: a }); } catch (e) { if (traduz(e).tipo === 'recado') return; throw e; } // é só enfeite: fica para a próxima vez
      if (vale()) { this.roupa = r; this.fica(this.ficha); } }, !pediu);
  }
  pede(t: string) {
    const e = limpaEmail(t); this.email = e; if (!emailBom(e)) { this.recado = 'Confira o e-mail: ele não parece certo.'; this.mudou(); return Promise.resolve(); }
    const falta = Math.ceil((this.pedido + 60000 - Date.now()) / 1000); if (falta > 0 && this.passo === 'codigo') { this.recado = `O código pode demorar um pouco. Para pedir outro, espere ${falta} s.`; this.mudou(); return Promise.resolve(); }
    return this.faz(async (n, vale) => { await n.pede(e); if (vale()) { this.pedido = Date.now(); this.passo = 'codigo'; poe(PEDIDO, { email: e, quando: this.pedido }); } });
  }
  confirma(t: string) { const q = leCodigo(t); if (!q) { this.recado = 'Digite todos os números do código.'; this.mudou(); return Promise.resolve(); } return this.faz(async (n, vale) => { await n.confirma(this.email, q); if (!vale()) return; this.pedido = 0; poe(PEDIDO, null); this.passo = 'apelido'; await this.carrega(n, vale); }); }
  // Cria a ficha na primeira vez; depois, troca o apelido
  assina(t: string, skin: object) {
    const a = limpaApelido(t), mal = apelidoMal(a); if (mal) { this.recado = mal; this.mudou(); return Promise.resolve(); } if (this.ficha?.apelido === a) { this.trocando = false; this.mudou(); return Promise.resolve(); }
    return this.faz(async (n, vale) => { if (this.ficha) await n.muda(this.ficha.id, { apelido: a }); else { const r = aparenciaDe(skin); await n.cria(a, r); if (vale()) this.roupa = JSON.stringify(r); } if (!vale()) return; const roupa = this.roupa; await this.carrega(n, vale); if (vale()) { this.trocando = false; this.roupa = roupa; this.fica(this.ficha); } });
  }
  volta() { this.pedido = 0; poe(PEDIDO, null); this.passo = this.ficha ? 'vencida' : 'visitante'; this.recado = ''; this.mudou(); } // desistiu do código: outro e-mail
  baixa() { return this.faz(async (n, vale) => { const d = await n.exporta(); if (!vale()) return; const u = URL.createObjectURL(new Blob([JSON.stringify(d, null, 2)], { type: 'application/json' })), a = document.createElement('a'); a.href = u; a.download = 'rabisco-minha-conta.json'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 9000); this.recado = 'Arquivo pronto, com tudo que a conta guarda.'; }); }
  private foi(id: string) { this.apagou(id); this.adeus(id); this.esquece(); poe(APAGANDO, null); this.recado = 'Conta apagada. Seus jogos salvos continuam neste aparelho.'; this.mudou(); }
  private esquece() { this.saiu(); this.vez++; this.ocupada = this.calada = false; this.marca(''); this.n?.encerra(); this.n = null; poe(SESSAO, null); poe(PEDIDO, null); this.fica(null); this.passo = 'visitante'; this.rede = 'nada'; this.email = this.recado = ''; this.pedido = 0; this.trocando = false; }
  // Sair vale na hora, mesmo sem internet. Os jogos salvos continuam no aparelho
  async sai() { const n = this.n ?? await this.nuvem().catch(() => null), fim = n?.sai(); if (fim) await Promise.race([fim, new Promise(f => setTimeout(f, 2500))]); this.esquece(); this.mudou(); }
  exclui() { const c = this.ficha?.codigo ?? '', id = this.ficha?.id ?? ''; return this.faz(async (n, vale) => { poe(APAGANDO, id); await n.exclui(c); if (vale()) this.foi(id); }); }
}
export const conta = new Conta();
