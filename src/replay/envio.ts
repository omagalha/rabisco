import { pontos } from '../medidas';
import type { Tipo } from './comparacao';
import { nomeDaCorrida } from './corridas';
import { codifica, MAX_LINK } from './desafio';
import { cent } from './duelo';
import type { Corrida } from './formato';
// Mandar um desafio: pelo compartilhar do aparelho, copiando ou como arquivo de texto. Tudo já está pronto antes do toque: o iPhone só deixa compartilhar logo depois dele
export interface Envio { texto: string; link: string; codigo: string; cabe: boolean; arquivo: string }
export function prepara(c: Corrida, vale: Tipo): Envio {
  const m = c.meta, r = m.r, codigo = codifica(c, vale), link = `${location.origin}${location.pathname}#desafio=${codigo}`, fiz = m.modo === 'infinito' ? `${pontos(r.metros)} m` : vale === 'pontos' ? `${pontos(r.pontos)} pontos` : cent(r.tempo);
  return { codigo, link, cabe: link.length <= MAX_LINK, texto: `RABISCO: fiz ${fiz} ${m.modo === 'infinito' ? 'no Sem Última Página' : `na ${nomeDaCorrida(m)}`}. Corre contra o meu fantasma:`, arquivo: `duelo-rabisco-${(m.fase ?? m.dia ?? m.semente ?? '').replace(/[^\w-]/g, '')}.txt` };
}
const comLink = (e: Envio) => `${e.texto} ${e.link}`;
export const podeMandar = () => typeof navigator.share === 'function';
export async function manda(e: Envio): Promise<string> { try { if (e.cabe) await navigator.share({ text: e.texto, url: e.link }); else { const f = new File([comLink(e)], e.arquivo, { type: 'text/plain' }); if (!navigator.canShare?.({ files: [f] })) return salva(e); await navigator.share({ files: [f], text: e.texto }); } return 'Desafio enviado.'; } catch (x) { return (x as Error).name === 'AbortError' ? '' : 'Não deu para compartilhar. Tente copiar o link.'; } }
export async function copia(e: Envio): Promise<string> { try { await navigator.clipboard.writeText(comLink(e)); return 'Copiado. É só colar na conversa.'; } catch { return 'Não deu para copiar. Tente salvar o arquivo.'; } }
export function salva(e: Envio): string { const a = document.createElement('a'), u = URL.createObjectURL(new Blob([comLink(e)], { type: 'text/plain' })); a.href = u; a.download = e.arquivo; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); return 'Arquivo salvo. Quem receber abre em Meu Caderno, Corridas, Duelos.'; }
