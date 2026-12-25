import { MUNDOS } from '../conteudo';
import { curta } from '../desafios/datas';
import { pontos, relogio } from '../medidas';
import type { Ficha } from './armazem';
import { FAVORITAS, TETO, type Estante, type Papel } from './estante';
import type { Meta } from './formato';
import type { Situacao } from './identidade';
// Minhas Corridas: a lista em Meu Caderno. Só desenha; quem guarda é a estante
export type Filtro = 'todas' | 'recordes' | 'favoritas';
const FILTROS: readonly [Filtro, string][] = [['todas', 'Todas'], ['recordes', 'Recordes'], ['favoritas', 'Favoritas']], PAPEL: Partial<Record<Papel, string>> = { tempo: 'melhor tempo', pontos: 'melhor pontuação', distancia: 'recorde', dia: 'melhor do dia', pista: 'melhor nesta pista' };
export const cent = (s: number) => { const m = Math.floor(s / 60), r = (Math.floor((s - m * 60) * 100 + 1e-6) / 100).toFixed(2).padStart(5, '0').replace('.', ','); return `${m}:${r}`; }; // 1:02,34
export function nomeDaCorrida(m: Meta): string { if (m.modo === 'infinito') return m.repete ? 'Sem Última Página, pista repetida' : 'Sem Última Página'; if (m.modo === 'dia') return `Corrida do Dia, ${curta(m.dia as never)}`; const w = MUNDOS.find(q => q.lista.includes(m.fase!)); return w ? `Fase ${w.ordem}-${w.lista.indexOf(m.fase!) + 1}` : 'Fase'; }
export const FIM = { win: 'chegou', caught: 'apagado', fell: 'caiu', parou: 'parou' } as const;
const quando = (t: number) => { const d = new Date(t), h = new Date(), z = (n: number) => String(n).padStart(2, '0'); return d.toDateString() === h.toDateString() ? `hoje, ${z(d.getHours())}:${z(d.getMinutes())}` : `${z(d.getDate())}/${z(d.getMonth() + 1)}`; };
export function lista(e: Estante, f: Filtro, armada: string, situacao: (m: Meta) => Situacao, cheio: boolean): string {
  const p = e.papeis(), rec = (q: Ficha) => p.get(q.id)!.some(x => x in PAPEL), L = [...e.fichas].sort((a, b) => b.meta.quando - a.meta.quando).filter(q => f === 'todas' || (f === 'recordes' ? rec(q) : q.favorita)), mb = (n: number) => n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1).replace('.', ',')} MB`;
  const nav = `<nav class="fichas">${FILTROS.map(([k, n]) => `<button data-a="perfil-filtro:${k}" aria-pressed="${f === k}">${n}</button>`).join('')}</nav>`;
  return `${nav}<div class="rola diario"><ul class="corridas">${L.map(q => { const m = q.meta, r = m.r, s = situacao(m), tag = p.get(q.id)!.map(x => PAPEL[x]).filter(Boolean); return `<li><button class="ver-c" data-a="perfil-assiste:${q.id}" ${s === 'pista' ? 'disabled' : ''} aria-label="Assistir: ${nomeDaCorrida(m)}"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M12 7L33 20L12 33z"/></svg></button><div><b>${nomeDaCorrida(m)}</b>${tag.map(t => `<em>${t}</em>`).join('')}<small>${s === 'pista' ? 'Esta fase mudou. A marca fica, mas não dá mais para assistir.' : `${m.modo === 'infinito' ? `${pontos(r.metros)} m · ` : ''}${cent(r.tempo)} · ${pontos(r.pontos)} pontos · ${FIM[r.fim]} · ${quando(m.quando)}${s === 'fisica' ? ' · de outra versão: só para assistir' : ''}`}</small></div>
    <button class="fav" data-a="perfil-favorita:${q.id}" aria-pressed="${q.favorita}" aria-label="${q.favorita ? 'Tirar dos favoritos' : 'Favoritar'}"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4L25 15L37 16L28 24L31 36L20 30L9 36L12 24L3 16L15 15z"/></svg></button><button class="lixo ${armada === q.id ? 'armado' : ''}" data-a="perfil-exclui:${q.id}" aria-label="${armada === q.id ? 'Confirmar: excluir esta gravação' : 'Excluir esta gravação'}">${armada === q.id ? 'Excluir?' : '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 11H32M16 11V6H24V11M11 11L13 35H27L29 11M17 17V29M23 17V29"/></svg>'}</button></li>`; }).join('')}</ul>${L.length ? '' : `<p class="nada">${f === 'favoritas' ? 'Toque na estrela de uma corrida para ela nunca sair daqui.' : 'Nenhuma corrida gravada ainda.<br>A próxima já fica aqui.'}</p>`}
    <p class="fim-d">${cheio ? `Só cabem ${FAVORITAS} favoritas. Tire uma para marcar outra. ` : ''}${e.guarda ? `${e.fichas.length} ${e.fichas.length === 1 ? 'corrida' : 'corridas'}, ${mb(e.bytes)} de ${mb(TETO)}. Ficam os recordes, as favoritas e as últimas cinco.` : 'Este navegador não deixa guardar corridas. Elas somem ao fechar o jogo.'} Excluir uma gravação não apaga o seu recorde.</p></div>`;
}
export { relogio };
