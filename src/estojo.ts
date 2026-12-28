import { ITENS, item } from './cosmeticos/catalogo';
import { doFuturo, entrega, normaliza, possui, type Inventario } from './cosmeticos/inventario';
import { experimental, LIBERACAO } from './cosmeticos/liberacao';
import { VAGAS, type Item, type Situacao, type Vaga } from './cosmeticos/tipos';
import { compra, credita } from './economia/carteira';
import { nivelDe } from './economia/niveis';
import { economia } from './paga';
import { leAlem, quantos } from './alem';
import { agora, lojaPedida, valendo } from './relogio';
import { gravacao, persist, type Save } from './save';
import { PADRAO, type Skin } from './skins';
import { choosePreset } from './skin-presets';
// O estojo do jogador: o que ele tem, o que pode usar, o que está vestindo. Liga o catálogo ao jogo salvo e à carteira.
if (valendo) LIBERACAO.teste = false; // só na bancada: ?loja&valendo mostra como fica com os bloqueios
const lidos = new WeakMap<object, true>();
export function inventario(s: Save): Inventario | null { if (doFuturo(s.itens)) return null; if (!s.itens || !lidos.has(s.itens)) { s.itens = normaliza(s.itens); lidos.set(s.itens, true); } return s.itens; }
// O melhor número de desafios de evento feitos numa só edição, por evento
function eventos(s: Save) { const n: Record<string, number> = {}, r: Record<string, number> = {}; for (const k of Object.keys(s.desafios?.livro ?? {})) { const m = /^evento\/(([a-z-]+)-(?:\d{4}|teste))\//.exec(k); if (m) { n[m[1]] = (n[m[1]] ?? 0) + 1; r[m[2]] = Math.max(r[m[2]] ?? 0, n[m[1]]); } } return r; }
export const situacao = (s: Save): Situacao => ({ nivel: nivelDe(s.economia && typeof s.economia.xp === 'number' ? s.economia.xp : 0).nivel, conquistas: s.conquistas?.desbloqueadas ?? {}, eventos: eventos(s), fragmentos: s.alem ? quantos(leAlem(s.alem)) : 0 });
// Entrega o que já foi ganho: nível, conquista, evento. Vale para agora e para tudo o que ele fez antes da Papelaria existir. Quem chama grava depois
export function recebeItens(s: Save, t = agora()): Item[] { const v = inventario(s); if (!v) return []; try { const e = economia(s, t); if (e && lojaPedida) credita(e, { chaves: ['presente/bancada'], tipo: 'especial', origem: 'presente', grafite: lojaPedida, ref: 'bancada', quando: t }); return entrega(v, situacao(s), e?.pagos ?? {}, t).map(k => item(k)!); } catch (x) { console.error('itens', x); return []; } }
export const eDele = (s: Save | null, i: Item) => i.forma.por === 'livre' || (!!s && possui(s.itens, i.id));
export const podeUsar = (s: Save | null, i: Item) => eDele(s, i) || experimental(i);

// ——— Compra ———
export type Compra = { ok: true; saldo: number } | { ok: false; por: 'venda' | 'tem' | 'saldo' | 'gravar' };
// Saldo, propriedade, transação, desconto e item: tudo na memória e, em seguida, numa gravação só. Se o aparelho recusar a gravação, a compra é desfeita por inteiro
export function comprar(s: Save, id: string, t = agora(), grava: () => boolean = () => { persist(); return !gravacao.falhou; }): Compra {
  const i = item(id), v = inventario(s), e = economia(s, t); if (!i || !v || !e || i.forma.por !== 'grafite') return { ok: false, por: 'venda' }; if (possui(v, id)) return { ok: false, por: 'tem' }; if (e.saldo < i.forma.preco) return { ok: false, por: 'saldo' };
  const antes = JSON.stringify([s.economia, s.itens]); if (!compra(e, id, i.forma.preco, t)) return { ok: false, por: 'tem' }; v.tem[id] = t;
  if (!grava()) { [s.economia, s.itens] = JSON.parse(antes); economia(s, t); inventario(s); return { ok: false, por: 'gravar' }; } return { ok: true, saldo: e.saldo };
}

// ——— Vestir ———
export const PADRAO_DA: Partial<Record<Vaga, string>> = { rastro: 'rastro-tinta', flow: 'flow-tinta', vitoria: 'vitoria-classica' }; // equipar o padrão é o mesmo que tirar
export const vagaDe = (i: Item): Vaga | null => i.classe === 'personagem' ? null : i.classe === 'acessorio' ? i.lugar! : i.classe;
export const vagas = (k: Skin): Partial<Record<Vaga, string>> => Object.fromEntries(VAGAS.filter(v => k[v]).map(v => [v, k[v]!]));
// Põe um item na roupa e devolve a roupa nova. Personagem novo mantém tudo o que está nas vagas
export function veste(k: Skin, i: Item): Skin { const v = vagaDe(i); if (!v) return { ...choosePreset(i.id), ...vagas(k) }; const n = { ...k }; if (PADRAO_DA[v] === i.id) delete n[v]; else n[v] = i.id; return n; }
export function tira(k: Skin, v: Vaga): Skin { const n = { ...k }; delete n[v]; return n; }
export const usando = (k: Skin, i: Item) => { const v = vagaDe(i); return v ? (k[v] ?? PADRAO_DA[v]) === i.id : (k.preset ?? (k.acc === PADRAO.acc && k.cor === PADRAO.cor && k.traco === PADRAO.traco ? 'rabisco' : '')) === i.id; };
export const roupa = (k: Skin): Item[] => [item(k.preset ?? ''), ...VAGAS.map(v => item(k[v]))].filter((i): i is Item => !!i);
// O que entra em campo: só o que ele pode usar. Item desconhecido, trocado de lugar no arquivo ou ainda trancado não aparece, mas também não é apagado da escolha dele
let ultima: { k: Skin; s: Save | null; n: number; r: Skin } | null = null;
export function vestido(k: Skin, s: Save | null): Skin {
  const n = (s?.itens ? Object.keys(s.itens.tem).length : 0) + (LIBERACAO.teste ? .5 : 0); if (ultima && ultima.k === k && ultima.s === s && ultima.n === n) return ultima.r;
  let r: Skin = k; const p = k.preset ? item(k.preset) : undefined; if (k.preset && (!p || !podeUsar(s, p))) r = { ...PADRAO, ...vagas(k) }; for (const v of VAGAS) { const id = k[v]; if (!id) continue; const i = item(id); if (!i || vagaDe(i) !== v || !podeUsar(s, i)) r = tira(r, v); } ultima = { k, s, n, r }; return r;
}
export const personagens = (s: Save | null) => ITENS.filter(i => i.classe === 'personagem' && podeUsar(s, i));
