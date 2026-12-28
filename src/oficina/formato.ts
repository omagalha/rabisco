import { ESTILO_DO_TEMA } from '../cenario';
import { NOME } from '../parkour';
import { digere } from '../replay/identidade';
import { FISICA } from '../regras';
import type { Ramo } from '../rotas';
import { ENFEITES } from './enfeites';
import { LIMITES, acha, digital, fixa, largura, limpa, novoIdPista, revisao, tipoDe, todas, todosSoltos, type Peca, type Projeto, type RamoDaPista, type Solto, type Trilha } from './modelo';
// Como uma pista vira arquivo, e como um arquivo de fora vira pista. Só entra o que se conhece, com tipo, faixa e quantidade certos; o resto do arquivo é jogado fora.
// Um arquivo é dado puro: nada do que está nele é executado, nem vira endereço, imagem ou estilo.
export const FORMATO = 1, MARCA = 'rabisco-pista', EXTENSAO = '.rabisco';
export type Motivo = 'tamanho' | 'marca' | 'futuro' | 'integridade' | 'estrutura';
export class PistaInvalida extends Error { constructor(readonly motivo: Motivo, texto = '') { super(`pista inválida: ${motivo}${texto && ', ' + texto}`); } }
export const DIZ: Record<Motivo, string> = { tamanho: 'Este arquivo é grande demais para ser uma pista.', marca: 'Isto não é uma pista do RABISCO.', futuro: 'Esta pista foi feita numa versão mais nova do jogo. Atualize a página e tente de novo.', integridade: 'Este arquivo foi alterado ou chegou incompleto.', estrutura: 'Não deu para ler esta pista: há algo nela que o jogo não conhece.' };
const ruim = (t: string): never => { throw new PistaInvalida('estrutura', t); };
type Obj = Record<string, unknown>;
const obj = (v: unknown, t: string): Obj => v !== null && typeof v === 'object' && !Array.isArray(v) ? v as Obj : ruim(t), lista = (v: unknown, max: number, t: string): unknown[] => Array.isArray(v) && v.length <= max ? v : ruim(t);
const num = (v: unknown, a: number, b: number, t: string): number => typeof v === 'number' && Number.isFinite(v) && v >= a && v <= b ? v : ruim(t), int = (v: unknown, a: number, b: number, t: string): number => Number.isInteger(num(v, a, b, t)) ? v as number : ruim(t);
const MAX_X = LIMITES.metros * 60, RAMOS: readonly Ramo[] = ['cima', 'baixo', 'secreto'];

function lePeca(v: unknown, dentro: boolean): Peca {
  const o = obj(v, 'peça'), t = o.t, id = int(o.id, 1, 1e6, 'número da peça'), x = int(o.x, 0, MAX_X, 'lugar da peça'); if (typeof t !== 'string') ruim('peça');
  if (t === 'P') { if (dentro) ruim('página dentro de um caminho'); return { id, t, x, tema: int(o.tema, 0, 12, 'papel') }; }
  if (t === '[' || t === ']') return { id, t, x, par: int(o.par, 1, 1e6, 'par') };
  if (t === '{') { if (dentro) ruim('bifurcação dentro de bifurcação'); const R = lista(o.ramos, 3, 'caminhos').map(leRamo), n = R.map(r => r.ramo); if (new Set(n).size !== n.length || !n.includes('cima') || !n.includes('baixo')) ruim('caminhos'); return { id, t, x, ramos: R }; }
  const q = tipoDe(t as string) ?? ruim(`peça "${String(t).slice(0, 4)}"`); return { id, t: q.sinal, x, ...(q.medida ? { n: int(o.n, q.medida[0], q.medida[1], q.nome) } : {}) };
}
function leRamo(v: unknown): RamoDaPista {
  const o = obj(v, 'caminho'), ramo = RAMOS.find(r => r === o.ramo) ?? ruim('caminho'), r: RamoDaPista = { ramo, placa: limpa(o.placa, LIMITES.placa), trilha: leTrilha(o.trilha, true) };
  if (ramo === 'secreto') { const c = obj(o.chave, 'chave'); if (typeof c.manobra !== 'string' || !Object.hasOwn(NOME, c.manobra)) ruim('chave'); r.chave = { manobra: c.manobra as keyof typeof NOME, nota: int(c.nota, 1, 3, 'chave') as 1 | 2 | 3 }; } return r;
}
function leSolto(v: unknown, dentro: boolean): Solto {
  const o = obj(v, 'item solto'), base = { id: int(o.id, 1, 1e6, 'número'), x: int(o.x, 0, MAX_X, 'lugar'), y: int(o.y, 0, 320, 'altura') };
  if (o.t === 'frag') return { ...base, t: 'frag' }; if (dentro) ruim('só fragmentos dentro de um caminho');
  if (o.t === 'bilhete') return { ...base, t: 'bilhete', s: limpa(o.s, LIMITES.bilhete) || '…' };
  if (o.t === 'enfeite') { if (typeof o.e !== 'string' || !Object.hasOwn(ENFEITES, o.e)) ruim('enfeite'); return { ...base, t: 'enfeite', e: o.e as string, z: int(o.z ?? 100, 50, 200, 'tamanho') }; } return ruim('item solto');
}
function leTrilha(v: unknown, dentro = false): Trilha {
  const o = obj(v, 'trilha'), fim = int(o.fim, 0, MAX_X, 'comprimento'), pecas = lista(o.pecas, LIMITES.pecas, 'peças demais').map(p => lePeca(p, dentro)), soltos = lista(o.soltos ?? [], LIMITES.bilhetes + LIMITES.enfeites + LIMITES.fragmentos, 'itens demais').map(s => leSolto(s, dentro)); let x = 0, aberto = 0;
  for (const p of pecas) { if (p.x < x) ruim('peças sobrepostas ou fora de ordem'); x = p.x + largura(p); if (p.t === '[') { if (aberto) ruim('papel dentro de papel'); aberto = p.id; const q = pecas.find(r => r.id === p.par); if (q?.t !== ']' || q.par !== p.id) ruim('papel sem fim'); } else if (p.t === ']') { if (p.par !== aberto) ruim('papel sem começo'); aberto = 0; } }
  if (fim < x) ruim('chegada antes da última peça'); if (aberto) ruim('papel sem fim'); for (const s of soltos) if (s.x > fim) ruim('item depois da chegada'); return { pecas, soltos, fim };
}
// Lê uma pista de qualquer lugar: do próprio aparelho ou de um arquivo. Devolve uma cópia limpa, ou lança
export function leProjeto(v: unknown): Projeto {
  const o = obj(v, 'pista'), id = typeof o.id === 'string' && /^p[a-z0-9]{6,30}$/.test(o.id) ? o.id : ruim('identificador'), trilha = leTrilha(o.trilha), q = o.vencida === undefined || o.vencida === null ? null : obj(o.vencida, 'prova'), g = o.origem === undefined || o.origem === null ? null : obj(o.origem, 'origem'), dig = (s: unknown) => typeof s === 'string' && /^f:[a-z0-9]{1,16}$/.test(s) ? s : ruim('impressão');
  const P: Projeto = { id, nome: limpa(o.nome, LIMITES.nome) || 'Sem nome', descricao: limpa(o.descricao, LIMITES.descricao), autor: limpa(o.autor, LIMITES.autor), criada: int(o.criada, 0, 1e14, 'data'), mudada: int(o.mudada, 0, 1e14, 'data'), mundo: int(o.mundo, 0, 6, 'mundo'), papel: int(o.papel, 0, 12, 'papel'), dificuldade: int(o.dificuldade, 1, 5, 'dificuldade') as Projeto['dificuldade'], trilha, prox: 1,
    revisoes: lista(o.revisoes ?? [], 40, 'revisões').map(r => { const x = obj(r, 'revisão'); return { n: int(x.n, 1, 1e6, 'revisão'), digital: dig(x.digital), quando: int(x.quando, 0, 1e14, 'data') }; }),
    ...(q ? { vencida: { digital: dig(q.digital), tempo: num(q.tempo, 0, 1e5, 'tempo'), pontos: int(q.pontos, 0, 1e9, 'pontos'), quando: int(q.quando, 0, 1e14, 'data') } } : {}), ...(g ? { origem: { id: typeof g.id === 'string' && /^p[a-z0-9]{6,30}$/.test(g.id) ? g.id : ruim('origem'), autor: limpa(g.autor, LIMITES.autor), revisao: int(g.revisao, 1, 1e6, 'revisão') } } : {}) };
  const ids = new Set<number>(); let n = 0, m = 0; for (const p of todas(P)) { n++; m = Math.max(m, p.id); ids.add(p.id); } let s = 0; const tipos = { frag: 0, bilhete: 0, enfeite: 0 }; for (const x of todosSoltos(P)) { s++; m = Math.max(m, x.id); ids.add(x.id); tipos[x.t]++; }
  if (ids.size !== n + s) ruim('números repetidos'); if (n > LIMITES.pecas) ruim('peças demais'); if (tipos.frag > LIMITES.fragmentos || tipos.bilhete > LIMITES.bilhetes || tipos.enfeite > LIMITES.enfeites) ruim('itens demais');
  const T = P.trilha.pecas; if (T.filter(p => p.t === 'P').length >= LIMITES.paginas) ruim('páginas demais'); if (T.filter(p => p.t === '{').length > LIMITES.bifurcacoes) ruim('bifurcações demais'); if ([P.papel, ...T.filter(p => p.t === 'P').map(p => p.tema!)].some(t => ESTILO_DO_TEMA[t] !== P.mundo)) ruim('papel de outro mundo'); P.prox = m + 1; return P;
}
// ——— Arquivo ——— legível, com uma soma que acusa arquivo cortado ou mexido. A soma não prova quem fez: isso é assunto da Comunidade, no futuro
export interface Arquivo { formato: typeof MARCA; v: number; jogo: string; fisica: number; revisao: number; soma: string; pista: Projeto }
export function exporta(P: Projeto, jogo = ''): string { fixa(P); const q = leProjeto(JSON.parse(JSON.stringify(P))); return JSON.stringify({ formato: MARCA, v: FORMATO, jogo, fisica: FISICA, revisao: revisao(P), soma: digere(JSON.stringify(q)), pista: q } satisfies Arquivo); }
export function importa(texto: string): Projeto {
  if (texto.length > LIMITES.arquivo) throw new PistaInvalida('tamanho'); const t = texto.replace(/^\uFEFF/, '').trim(); if (!t.startsWith('{') || !t.includes(MARCA)) throw new PistaInvalida('marca');
  let o: Obj; try { o = obj(JSON.parse(t), 'arquivo'); } catch (e) { if (e instanceof PistaInvalida) throw e; throw new PistaInvalida('integridade'); } if (o.formato !== MARCA) throw new PistaInvalida('marca'); const v = int(o.v, 1, 1e6, 'versão'); if (v > FORMATO || int(o.fisica, 1, 1e6, 'física') > FISICA) throw new PistaInvalida('futuro');
  const P = leProjeto(o.pista); if (digere(JSON.stringify(P)) !== o.soma) throw new PistaInvalida('integridade'); return P;
}
// Pista de outra pessoa, ou uma que já existe aqui: entra como cópia nova e lembra de onde veio. Nunca escreve por cima
export function adota(P: Projeto, tem: (id: string) => boolean, jogo = Date.now()): Projeto { if (!tem(P.id)) return P; return { ...P, id: novoIdPista(), origem: { id: P.id, autor: P.autor, revisao: revisao(P) }, mudada: jogo }; }
// ——— Preparado para o futuro ——— a pista inteira num texto que cabe num endereço. Ainda sem botão: publicar e receber por link é assunto da Comunidade
export async function paraLink(P: Projeto): Promise<string> { const b = new Uint8Array(await new Response(new Blob([exporta(P)]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()); let s = ''; for (const v of b) s += String.fromCharCode(v); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
export async function doLink(c: string): Promise<Projeto> {
  if (c.length > LIMITES.arquivo || !/^[\w-]+$/.test(c)) throw new PistaInvalida('tamanho'); let t = ''; try { const s = atob(c.replace(/-/g, '+').replace(/_/g, '/')), r = new Blob([Uint8Array.from(s, q => q.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), d = new TextDecoder('utf-8', { fatal: true }); for (;;) { const { done, value } = await r.read(); if (done) break; t += d.decode(value as Uint8Array, { stream: true }); if (t.length > LIMITES.arquivo) { void r.cancel(); throw new PistaInvalida('tamanho'); } } } catch (e) { throw e instanceof PistaInvalida ? e : new PistaInvalida('integridade'); } return importa(t); // um texto pequeno que se abre num enorme para no limite
}
export const nomeArquivo = (P: Projeto) => `${P.nome.normalize('NFD').replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-').toLowerCase().slice(0, 40) || 'pista'}-r${revisao(P)}${EXTENSAO}`;
export { acha, digital };
