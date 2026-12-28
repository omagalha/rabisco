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
import type { EstadoAlem } from './alem';
import { SALVA } from './relogio';
import type { Vinculo } from './conta/jogo';
import { leitura, saudavel } from './resgate';
import { novoTotal, type Progresso, type Total } from './progresso';
export interface Save { skin: Skin; record: number; pct: number; combo: number; runs: number; tut: boolean; antigos?: { v: number; record: number }[]; fases: Progresso; total: Total; semFim?: SemFim; semFimT?: SemFimPorTemporada; habilidades?: Habilidades; conquistas?: EstadoConquistas; desafios?: EstadoDesafios; economia?: Economia; itens?: Inventario; historia?: Historia; alem?: EstadoAlem; corridas?: { id: string }; nuvem?: Vinculo } // nuvem: de qual conta é e o que já foi guardado lá; sem ela, é um jogo de visitante. semFim: os recordes clássicos, até a v0.26; semFimT: os de agora, por temporada. Só existem depois da primeira corrida; conquistas, desafios, economia e itens, depois da primeira avaliação
export interface Config { musica: number; efeitos: number; swipe: number; tremor: boolean; vibrar: boolean; graficos: number; menos?: boolean; fantasma: boolean; sozinho?: boolean } // sozinho: guardar na nuvem sem pedir; ausente = sim. fantasma: desenhar o adversário; desligado, ficam só os números

function read<T>(k: string): T | null { try { return JSON.parse(localStorage.getItem(k) ?? 'null') as T | null; } catch { return null; } }
export const gravacao = { falhou: false }; // o aparelho recusou a última gravação: sem espaço ou navegação privada. O jogo segue, e o menu avisa
function write(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); gravacao.falhou = false; } catch { gravacao.falhou = true; } }
const cru = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
export const escuta = { vez: 0, gravou: () => {}, outra: () => {} }; // vez: sobe a cada gravação. gravou: depois de cada gravação daqui. outra: outra aba gravou, e os jogos foram relidos

export const PONTUACAO = 3; // sobe quando a conta dos pontos muda; recordes de versões anteriores são guardados à parte
// Cada gravação é um registro só: marcas, desafios, figurinhas e Grafite entram juntos ou não entram. A cópia é a do começo da sessão anterior que abriu inteira; só serve se o registro principal estiver ilegível
const COPIA = SALVA + '.copia', RUINS = SALVA + '.ruins', VERSAO = SALVA + '.versao', texto = cru(SALVA), achado = leitura(texto, cru(COPIA)), daVersao = typeof __VERSAO__ === 'string' ? __VERSAO__ : '';
export const resgate = achado.caso; // o jogo salvo veio estragado, e isto diz como foi recuperado
if (achado.ruim) { const l = (read<{ quando: number; texto: string }[]>(RUINS) ?? []).slice(-1); if (achado.ruim.length < 4e5 && l[0]?.texto !== achado.ruim) write(RUINS, [...l, { quando: Date.now(), texto: achado.ruim }]); } // o original estragado nunca é jogado fora: ficam os dois últimos
else if (achado.dados?.slots.some(Boolean)) { // tudo inteiro: vira a cópia. E, na primeira vez de cada versão do jogo, uma foto de como estava antes da atualização
  write(COPIA, achado.dados); const f = read<{ para: string }>(VERSAO); if (daVersao && f?.para !== daVersao && texto!.length < 1.2e6) write(VERSAO, { para: daVersao, quando: Date.now(), dados: achado.dados });
}
export const antesDaVersao = () => { const f = read<{ para: string; quando: number; dados: Dados }>(VERSAO); return f && Array.isArray(f.dados?.slots) ? f : null; };
const data = achado.dados ?? { v: PONTUACAO, esquema: ESQUEMA, active: -1, slots: [null, null, null] };
export const cfg: Config = { musica: 3, efeitos: 4, swipe: 1, tremor: true, vibrar: true, graficos: 0, fantasma: true, ...read<Partial<Config>>('rabisco.cfg') };

const old = read<number>('rabisco.rec'); // recorde da primeira versão vira o Jogo 1
if (old && !data.slots.some(Boolean)) { data.slots[0] = { skin: { ...PADRAO }, record: old, pct: 0, combo: 0, runs: 1, tut: !!read('rabisco.tut'), fases: {}, total: novoTotal() }; data.active = 0; data.v = 1; }
if (migra(data, PONTUACAO) || achado.caso) persist(); // o que foi recuperado já fica gravado

export function persist() { write(SALVA, data); if (gravacao.falhou) { try { localStorage.removeItem(VERSAO); } catch { /* sem armazenamento */ } write(SALVA, data); } escuta.vez++; escuta.gravou(); } // sem espaço: a foto da versão anterior é a primeira a sair
// Duas abas abertas: a que não gravou relê, para não pôr um jogo velho por cima do novo
if (typeof addEventListener === 'function') addEventListener('storage', e => { if (e.key !== SALVA || !e.newValue) return; const q = leitura(e.newValue, null).dados; if (!q || (q.esquema ?? 1) !== data.esquema || q.v !== data.v || !q.slots.every(s => !s || saudavel(s))) return; data.slots = q.slots; if (!data.slots[data.active]) data.active = data.slots.findIndex(Boolean); escuta.vez++; escuta.outra(); });
export function persistCfg() { write('rabisco.cfg', cfg); }
// Menos efeitos: vale a escolha do jogador; sem escolha, a preferência do aparelho por movimento reduzido
export const calmo = () => cfg.menos ?? matchMedia('(prefers-reduced-motion: reduce)').matches;
export const slots = () => data.slots;
export const active = (): Save | null => data.slots[data.active] ?? null;
export function choose(i: number) { data.active = i; persist(); }
export function create(i: number, skin: Skin) { data.slots[i] = { skin, record: 0, pct: 0, combo: 0, runs: 0, tut: false, fases: {}, total: novoTotal() }; choose(i); }
export const versoes = () => ({ v: data.v ?? PONTUACAO, esquema: data.esquema ?? ESQUEMA });
// Troca um jogo inteiro de uma vez. Se o aparelho não conseguir gravar, volta ao que era
export function poeNoLugar(i: number, s: Save, ativa = true): boolean { const antes = data.slots[i], era = data.active; data.slots[i] = s; if (ativa) data.active = i; persist(); if (!gravacao.falhou) return true; data.slots[i] = antes; data.active = era; persist(); return false; }
export function erase(i: number) { data.slots[i] = null; if (data.active === i) data.active = data.slots.findIndex(Boolean); persist(); }
