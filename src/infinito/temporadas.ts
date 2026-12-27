import type { Save } from '../save';
import type { Meta } from '../replay/formato';
import { edicaoDe, type Edicao } from './edicoes';
import { novoSemFim, type Marca_, type SemFim } from './registro';
// Marcas do modo sem fim, separadas por temporada. O recorde clássico (edição 1) continua onde sempre esteve, em save.semFim, e não muda mais: repetir uma pista clássica só soma partidas e metros.
// Uma temporada é um período com um gerador fixo. A edição 2 virou história na v0.28.3; a de hoje é a 3. Quando houver ranking, basta acrescentar linhas com datas: cada uma começa a própria tabela, e nada do que veio antes é apagado.
export interface Temporada { id: string; nome: string; edicao: Edicao; de?: number; ate?: number } // de e ate em milissegundos (UTC); sem ate = aberta
export const CLASSICA: Temporada = { id: 'classica', nome: 'Clássico', edicao: 1, ate: 0 };
export const TEMPORADAS: readonly Temporada[] = [{ id: 'livre-2', nome: 'Sem Última Página 2.0', edicao: 2 }, { id: 'livre-3', nome: 'Papel que rasga', edicao: 3 }]; // a última aberta é a de agora
// As marcas de uma edição, seja ela clássica, encerrada ou a de hoje
export const marcasDaEdicao = (s: Save | null, e: Edicao): SemFim | null => e === 1 ? s?.semFim ?? null : marcasDe(s, TEMPORADAS.find(t => t.edicao === e)?.id ?? '');
export const temporadaEm = (t: number, L: readonly Temporada[] = TEMPORADAS): Temporada => { const v = L.filter(q => t >= (q.de ?? 0) && t < (q.ate ?? Infinity)); return v[v.length - 1] ?? L[L.length - 1]; };
// Prova de um recorde: o que um servidor vai precisar para refazer a corrida e aceitar a marca. A gravação completa fica na estante, protegida, com o mesmo id
export interface Prova { valor: number; pista: string; fisica: number; quando: number; corrida: string }
export interface MarcasTemporada extends SemFim { cadernos: number; provas: Partial<Record<Marca_, Prova>> } // cadernos: quantos cadernos diferentes ele atravessou numa corrida só
export interface SemFimPorTemporada { versao: 1; temporadas: Record<string, MarcasTemporada> }
export const novasMarcas = (): MarcasTemporada => ({ ...novoSemFim(), cadernos: 0, provas: {} });
// As marcas desta temporada, para ler. null: ainda não correu nela
export const marcasDe = (s: Save | null, id: string): MarcasTemporada | null => s?.semFimT?.temporadas[id] ?? null;
// As mesmas, para escrever
export function abreMarcas(s: Save, id: string): MarcasTemporada { const q = s.semFimT ??= { versao: 1, temporadas: {} }; return q.temporadas[id] ??= novasMarcas(); }
// Guarda a prova dos recordes que esta corrida bateu. Chamado depois de a gravação existir
export function prova(m: MarcasTemporada, bateu: readonly Marca_[], c: Meta | null) { if (!c) return; const v = { distancia: c.r.metros, pontos: c.r.pontos, combo: c.r.combo, tempo: Math.round(c.r.tempo * 10) / 10 }; for (const k of bateu) if (v[k] === m[k]) m.provas[k] = { valor: v[k], pista: c.pista, fisica: c.fisica, quando: c.quando, corrida: c.id }; }
export const daTemporada = (m: Pick<Meta, 'modo' | 'pista' | 'quando'>, t: Temporada) => m.modo === 'infinito' && edicaoDe(m.pista) === t.edicao && m.quando >= (t.de ?? 0) && (!t.ate || m.quando < t.ate);
// Tudo o que ele já fez no modo sem fim, clássico e novo: melhores de um lado, somas do outro. É o que figurinhas, desafios, economia e Meu Caderno leem
const MELHORES = ['distancia', 'pontos', 'combo', 'tempo', 'precisao', 'faixa', 'flowMaximo', 'perfeitos'] as const, SOMAS = ['partidas', 'metros', 'segundos', 'erros', 'apagado', 'quedas', 'resgates', 'fugas'] as const;
export function tudoSemFim(s: Pick<Save, 'semFim' | 'semFimT'>): SemFim | undefined {
  const L = [s.semFim, ...Object.values(s.semFimT?.temporadas ?? {})].filter((q): q is SemFim => !!q); if (L.length < 2) return L[0]; const o = novoSemFim(), n = (v: unknown) => typeof v === 'number' && Number.isFinite(v) ? v : 0;
  for (const q of L) { for (const k of MELHORES) o[k] = Math.max(o[k], n(q[k])); for (const k of SOMAS) o[k] += n(q[k]); for (const [k, v] of Object.entries(q.manobras ?? {}) as [keyof SemFim['manobras'], number][]) o.manobras[k] = (o.manobras[k] ?? 0) + n(v); } return o;
}
export const comTudo = <T extends Pick<Save, 'semFim' | 'semFimT'>>(s: T): T => s.semFimT ? { ...s, semFim: tudoSemFim(s) } : s;
