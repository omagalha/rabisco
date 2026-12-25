import { PADRAO, type Skin } from './skins';
import { migra, ESQUEMA, type Dados } from './migra';
import type { SemFim } from './infinito/registro';
import type { EstadoConquistas } from './conquistas/tipos';
import type { EstadoDesafios } from './desafios/tipos';
import { SALVA } from './relogio';
import { novoTotal, type Progresso, type Total } from './progresso';
export interface Save { skin: Skin; record: number; pct: number; combo: number; runs: number; tut: boolean; antigos?: { v: number; record: number }[]; fases: Progresso; total: Total; semFim?: SemFim; conquistas?: EstadoConquistas; desafios?: EstadoDesafios } // semFim só existe depois da primeira corrida do modo sem fim; conquistas e desafios, depois da primeira avaliação
export interface Config { musica: number; efeitos: number; swipe: number; tremor: boolean; vibrar: boolean; graficos: number; menos?: boolean }

function read<T>(k: string): T | null { try { return JSON.parse(localStorage.getItem(k) ?? 'null') as T | null; } catch { return null; } }
function write(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* navegação privada: segue sem salvar */ } }

export const PONTUACAO = 3; // sobe quando a conta dos pontos muda; recordes de versões anteriores são guardados à parte
const data = read<Dados>(SALVA) ?? { v: PONTUACAO, esquema: ESQUEMA, active: -1, slots: [null, null, null] };
export const cfg: Config = { musica: 3, efeitos: 4, swipe: 1, tremor: true, vibrar: true, graficos: 0, ...read<Partial<Config>>('rabisco.cfg') };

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
export function erase(i: number) { data.slots[i] = null; if (data.active === i) data.active = data.slots.findIndex(Boolean); persist(); }
