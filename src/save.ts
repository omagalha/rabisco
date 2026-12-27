import { PADRAO, type Skin } from './skins';
import { migra, ESQUEMA, type Dados } from './migra';
import type { Habilidades } from './habilidades';
import type { SemFim } from './infinito/registro';
import type { SemFimPorTemporada } from './infinito/temporadas';
import type { EstadoConquistas } from './conquistas/tipos';
import type { EstadoDesafios } from './desafios/tipos';
import type { Economia } from './economia/carteira';
import type { Inventario } from './cosmeticos/inventario';
import type { Historia } from './historia/roteiro';
import { SALVA } from './relogio';
import type { Vinculo } from './conta/jogo';
import { novoTotal, type Progresso, type Total } from './progresso';
export interface Save { skin: Skin; record: number; pct: number; combo: number; runs: number; tut: boolean; antigos?: { v: number; record: number }[]; fases: Progresso; total: Total; semFim?: SemFim; semFimT?: SemFimPorTemporada; habilidades?: Habilidades; conquistas?: EstadoConquistas; desafios?: EstadoDesafios; economia?: Economia; itens?: Inventario; historia?: Historia; corridas?: { id: string }; nuvem?: Vinculo } // nuvem: de qual conta é e o que já foi guardado lá; sem ela, é um jogo de visitante. semFim: os recordes clássicos, até a v0.26; semFimT: os de agora, por temporada. Só existem depois da primeira corrida; conquistas, desafios, economia e itens, depois da primeira avaliação
export interface Config { musica: number; efeitos: number; swipe: number; tremor: boolean; vibrar: boolean; graficos: number; menos?: boolean; fantasma: boolean } // fantasma: desenhar o adversário; desligado, ficam só os números

function read<T>(k: string): T | null { try { return JSON.parse(localStorage.getItem(k) ?? 'null') as T | null; } catch { return null; } }
export const gravacao = { falhou: false }; // o aparelho recusou a última gravação: sem espaço ou navegação privada. O jogo segue, e o menu avisa
function write(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); gravacao.falhou = false; } catch { gravacao.falhou = true; } }

export const PONTUACAO = 3; // sobe quando a conta dos pontos muda; recordes de versões anteriores são guardados à parte
// Cada gravação é um registro só: marcas, desafios, figurinhas e Grafite entram juntos ou não entram. A cópia é a do começo da sessão anterior que abriu inteira; só serve se o registro principal estiver ilegível
const COPIA = SALVA + '.copia', inteiro = (d: Dados | null) => d && Array.isArray(d.slots) ? d : null, lido = inteiro(read<Dados>(SALVA)); if (lido?.slots.some(Boolean)) write(COPIA, lido);
const data = lido ?? inteiro(read<Dados>(COPIA)) ?? { v: PONTUACAO, esquema: ESQUEMA, active: -1, slots: [null, null, null] };
export const cfg: Config = { musica: 3, efeitos: 4, swipe: 1, tremor: true, vibrar: true, graficos: 0, fantasma: true, ...read<Partial<Config>>('rabisco.cfg') };

const old = read<number>('rabisco.rec'); // recorde da primeira versão vira o Jogo 1
if (old && !data.slots.some(Boolean)) { data.slots[0] = { skin: { ...PADRAO }, record: old, pct: 0, combo: 0, runs: 1, tut: !!read('rabisco.tut'), fases: {}, total: novoTotal() }; data.active = 0; data.v = 1; }
if (migra(data, PONTUACAO)) persist();

export function persist() { write(SALVA, data); }
export function persistCfg() { write('rabisco.cfg', cfg); }
// Menos efeitos: vale a escolha do jogador; sem escolha, a preferência do aparelho por movimento reduzido
export const calmo = () => cfg.menos ?? matchMedia('(prefers-reduced-motion: reduce)').matches;
export const slots = () => data.slots;
export const active = (): Save | null => data.slots[data.active] ?? null;
export function choose(i: number) { data.active = i; persist(); }
export function create(i: number, skin: Skin) { data.slots[i] = { skin, record: 0, pct: 0, combo: 0, runs: 0, tut: false, fases: {}, total: novoTotal() }; choose(i); }
export const versoes = () => ({ v: data.v ?? PONTUACAO, esquema: data.esquema ?? ESQUEMA });
// Troca um jogo inteiro de uma vez. Se o aparelho não conseguir gravar, volta ao que era
export function poeNoLugar(i: number, s: Save): boolean { const antes = data.slots[i], era = data.active; data.slots[i] = s; data.active = i; persist(); if (!gravacao.falhou) return true; data.slots[i] = antes; data.active = era; persist(); return false; }
export function erase(i: number) { data.slots[i] = null; if (data.active === i) data.active = data.slots.findIndex(Boolean); persist(); }
