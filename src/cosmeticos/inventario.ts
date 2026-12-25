import { ITENS, item } from './catalogo';
import { cumpre, type Situacao } from './tipos';
// O que é do jogador, por jogo salvo. Só estado e contas: quem compra é a carteira, quem grava é o jogo.
export interface Inventario { versao: 1; tem: Record<string, number>; favoritos?: string[]; novos?: string[] } // tem: ID → quando. novos: ganhos e ainda não vistos na Coleção
const tem = (o: object, k: string) => Object.prototype.hasOwnProperty.call(o, k);
export const novoInventario = (): Inventario => ({ versao: 1, tem: {} });
export const doFuturo = (v: unknown) => typeof (v as Inventario | null)?.versao === 'number' && (v as { versao: number }).versao > 1;
// Aceita estado ausente ou estragado. IDs que esta versão não conhece ficam guardados: podem ser de uma versão mais nova
export function normaliza(v: unknown): Inventario {
  const o = (x: unknown) => x && typeof x === 'object' && !Array.isArray(x) ? x as Record<string, unknown> : {}, q = o(v), i = novoInventario(), ids = (l: unknown) => [...new Set(Array.isArray(l) ? l.filter((x): x is string => typeof x === 'string' && /^[a-z0-9-]+$/.test(x)) : [])];
  for (const [k, t] of Object.entries(o(q.tem))) if (/^[a-z0-9-]+$/.test(k) && typeof t === 'number' && Number.isFinite(t)) i.tem[k] = t; const f = ids(q.favoritos), n = ids(q.novos).filter(k => tem(i.tem, k)); if (f.length) i.favoritos = f; if (n.length) i.novos = n; return i;
}
// Propriedade de verdade: ganhou, comprou, ou é de todo mundo. Nada a ver com a liberação de teste
export const possui = (v: Inventario | undefined, id: string) => item(id)?.forma.por === 'livre' || (!!v && tem(v.tem, id));
// Entrega o que as provas já garantem. Devolve só o que é novo; chamar de novo não repete
export function entrega(v: Inventario, s: Situacao, comprados: Readonly<Record<string, 1>>, agora: number): string[] {
  const novos: string[] = []; for (const i of ITENS) { if (i.forma.por === 'livre' || tem(v.tem, i.id)) continue; if (i.forma.por === 'grafite' ? comprados[`item/${i.id}`] === 1 : cumpre(i.forma, s)) { v.tem[i.id] = agora; novos.push(i.id); } } // comprado: a carteira é a prova. Se o inventário se perder, ele se refaz
  if (novos.length) v.novos = [...(v.novos ?? []), ...novos]; return novos;
}
export function favorita(v: Inventario, id: string): boolean { const l = v.favoritos ?? [], sim = !l.includes(id); const n = sim ? [...l, id] : l.filter(k => k !== id); if (n.length) v.favoritos = n; else delete v.favoritos; return sim; }
