// Conta: as regras que não dependem de rede nem de tela. O servidor confere tudo de novo; aqui é só para responder na hora.
export interface Ficha { id: string; codigo: string; apelido: string; criado: string; email: string }
export type Aparencia = Record<string, string>;
export const APELIDO = /^[A-Za-z0-9_ÁÀÂÃÄÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇÑáàâãäéèêëíìîïóòôõöúùûüçñ]{3,16}$/;
export const limpaEmail = (t: string) => t.trim().toLowerCase();
export const emailBom = (t: string) => t.length <= 254 && /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"'.]{2,}$/.test(t);
export const limpaApelido = (t: string) => t.normalize('NFC').trim();
export function apelidoMal(t: string): string {
  if (t.length < 3) return 'Use pelo menos 3 letras.'; if (t.length > 16) return 'Use no máximo 16 letras.';
  return APELIDO.test(t) ? '' : 'Só letras, números e _ no apelido.';
}
// O campo aceita o código (de 6 a 10 números: quem decide é o painel do Supabase, e o padrão de lá hoje é 8) ou, colado inteiro, o link que o e-mail padrão do Supabase traz
export function leCodigo(t: string): { codigo: string } | { link: string } | null {
  const q = /[?&]token(?:_hash)?=([A-Za-z0-9_-]{20,200})/.exec(t); if (q) return { link: q[1] };
  const n = t.replace(/[\s.-]/g, ''); return /^\d{6,10}$/.test(n) ? { codigo: n } : null;
}
// Só nomes de peças vão para o servidor: nada do jogo salvo
export function aparenciaDe(s: object): Aparencia {
  const a: Aparencia = {}; for (const [k, v] of Object.entries(s)) if (typeof v === 'string' && /^[a-z]{2,16}$/.test(k) && /^[a-z0-9-]{1,40}$/.test(v)) a[k] = v;
  return Object.fromEntries(Object.entries(a).sort(([x], [y]) => x < y ? -1 : 1));
}
// O que deu errado, em três tipos: sem rede (o jogo segue), sessão que acabou (entrar de novo) ou um recado para o jogador
export type Falha = { tipo: 'rede' } | { tipo: 'sessao' } | { tipo: 'recado'; texto: string };
interface Erro { name?: string; message?: string; status?: number; code?: string }
const recado = (texto: string): Falha => ({ tipo: 'recado', texto });
export function traduz(e: unknown): Falha {
  const q = (e ?? {}) as Erro, c = q.code ?? '', m = q.message ?? '', s = q.status ?? 0;
  if (c === 'over_email_send_rate_limit' || c === 'over_request_rate_limit' || c === 'PT429' && m === 'devagar') return recado('Muitos pedidos seguidos. Espere um pouco e tente de novo.');
  if (m === 'apelido_recente') return recado('O apelido só muda uma vez por dia.');
  if (m === 'apelido_reservado' || c === '23505') return recado('Este apelido já tem dono. Tente outro.');
  const J: Record<string, string> = { nuvem_cheia: 'Sua conta já guarda três jogos. Tire um da nuvem, em Restaurar progresso.', jogo_de_outra_conta: 'Este jogo pertence a outra conta.', conflito: 'Outro aparelho guardou agora mesmo. Tente de novo para comparar.', sumiu: 'Este jogo saiu da nuvem. Guarde de novo para mandar uma cópia nova.', jogo_antigo: 'A nuvem tem um jogo de uma versão mais nova. Atualize a página antes de guardar.', jogo_grande: 'Este jogo ficou grande demais para a nuvem. Ele continua salvo aqui.', jogo_estragado: 'O jogo da nuvem está estragado. O daqui continua inteiro; veja as versões anteriores em Cópias.', sem_espaco: 'O aparelho está sem espaço para gravar. Nada mudou.', outra_sessao: 'A conta mudou no meio do envio. Nada foi enviado.', muitos_hoje: 'Muitos envios por hoje. O progresso continua salvo aqui, e amanhã volta a subir.', jogo_invalido: 'A nuvem não aceitou este jogo. Ele continua salvo aqui.', perfil_fechado: 'Abra o seu perfil para participar.', perfil_invalido: 'Não deu para guardar o perfil. Atualize a página e tente de novo.', busca_curta: 'Escreva pelo menos 3 letras do apelido, ou o código inteiro.' };
  if (Object.hasOwn(J, m)) return recado(J[m]);
  if (c === '23514') return recado('Só letras, números e _ no apelido.');
  if (c === 'otp_expired') return recado('Código errado ou vencido. Confira, ou peça outro.');
  if (c === 'email_address_not_authorized') return recado('Este e-mail ainda não está liberado nesta versão de teste.');
  if (c === 'email_address_invalid' || c === 'validation_failed') return recado('Confira o e-mail: ele não parece certo.');
  if (/^(session_not_found|session_expired|refresh_token_not_found|refresh_token_already_used|user_not_found|user_banned|bad_jwt|no_authorization|sem_sessao|PGRST30[1-3]|PT401|23503)$/.test(c) || q.name === 'AuthSessionMissingError' || s === 401) return { tipo: 'sessao' };
  if (s === 429) return recado('Muitos pedidos seguidos. Espere um pouco e tente de novo.');
  if (!s || s >= 500 || q.name === 'AuthRetryableFetchError' || /fetch|network|abort/i.test(m) && !c) return { tipo: 'rede' };
  return recado('Não deu certo agora. Tente de novo daqui a pouco.');
}
export const seguro = (t: string) => t.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
