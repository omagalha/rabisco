import type { Dia } from '../desafios/datas';
// Carteira de um jogo salvo. É o único lugar que muda saldo e XP: todo o resto do jogo só recebe leitura (os campos são readonly) e pede um lançamento.
// Função pura sobre o estado: não lê relógio, tela nem armazenamento. O jogo grava tudo de uma vez, no mesmo registro das marcas e dos desafios: ou fica tudo, ou nada.
// Atenção: isto vive no aparelho do jogador (localStorage) e pode ser editado por ele. Serve para uma economia só de aparência. Não serve para ranking valendo prêmio nem para dinheiro de verdade: antes disso, o saldo precisa morar num servidor.
export type Tipo = 'ganho' | 'compra' | 'reembolso' | 'especial' | 'compensacao'; // hoje o jogo só usa ganho e compensacao; os outros esperam a loja
export type Origem = 'corrida' | 'fase' | 'estrela' | 'caderno' | 'proeza' | 'figurinha' | 'diario' | 'semanal' | 'dia' | 'evento' | 'antes' | 'loja' | 'presente';
export type Status = 'feita' | 'devolvida';
export interface Transacao { readonly id: string; readonly tipo: Tipo; readonly origem: Origem; readonly grafite: number; readonly xp: number; readonly quando: number; readonly ref: string; status: Status; readonly chave?: string } // compras têm grafite negativo. chave: o que foi pago ou comprado; com o número do jogo salvo na frente, é única no mundo (operacoes.ts)
export interface LinhaDoAcerto { nome: string; n: number; grafite: number; xp: number }
export interface Economia {
  readonly versao: 1; readonly saldo: number; readonly ganho: number; readonly gasto: number; readonly xp: number; readonly seq: number; // seq: número da última transação
  readonly historico: readonly Transacao[]; readonly antigas: Readonly<Partial<Record<Origem, readonly [n: number, grafite: number]>>>; // as mais velhas viram só uma soma por origem
  readonly pagos: Readonly<Record<string, 1>>; readonly dias: Readonly<Record<string, Readonly<Record<string, number>>>>; readonly semanas: Readonly<Record<Dia, readonly string[]>>; readonly corridas: readonly string[]; // o que já foi pago
  readonly hoje: { readonly dia: Dia; readonly fases: Readonly<Record<string, number>> }; readonly marca: number; // vezes em cada fase hoje; recorde de distância já premiado
  readonly doDia: { readonly partidas: number; readonly metros: number; readonly tempo: number }; // corridas do dia, que os totais antigos não contam
  acerto?: { quando: number; linhas: LinhaDoAcerto[]; visto?: boolean }; // recado de recompensas por progresso antigo
  titulo?: string; emblema?: string; // reservados: título e emblema escolhidos pelo jogador
}
type Aberta = { -readonly [K in keyof Economia]: Economia[K] }; const abre = (e: Economia) => e as Aberta;
export const HISTORICO = 60, TETO = 50_000; // TETO: nenhum lançamento legítimo chega perto; acima disso é defeito
const inteiro = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0;
export const nova = (): Economia => ({ versao: 1, saldo: 0, ganho: 0, gasto: 0, xp: 0, seq: 0, historico: [], antigas: {}, pagos: {}, dias: {}, semanas: {}, corridas: [], hoje: { dia: '', fases: {} }, marca: 0, doDia: { partidas: 0, metros: 0, tempo: 0 } });
export const doFuturo = (v: unknown) => typeof (v as Economia | null)?.versao === 'number' && (v as { versao: number }).versao > 1;

// ——— O que já foi pago ———
// Prêmios com data ocupam um bit por dia: um fácil, um médio e um difícil por data, seja qual for o desafio. Voltar o relógio não abre a data de novo, e adiantá-lo só antecipa: quando o dia chegar de verdade, já estará pago
const POR_SEMANA = [0, 2, 2, 1];
const casa = (chave: string) => { const [o, a, b, ...c] = chave.split('/'); return o === 'dia' ? { mes: a.slice(0, 7), d: String(+a.slice(8)), bit: 8 } : o === 'diario' ? { mes: a.slice(0, 7), d: String(+a.slice(8)), bit: 1 << (+b - 1) } : o === 'semanal' ? { semana: a, item: [b, ...c].join('/'), dif: +b } : null; };
export function pago(e: Economia, chave: string): boolean {
  if (chave.startsWith('partida/')) return e.corridas.includes(chave.slice(8)); const k = casa(chave); if (!k) return Object.prototype.hasOwnProperty.call(e.pagos, chave);
  if ('bit' in k) return !!((e.dias[k.mes!]?.[k.d!] ?? 0) & k.bit!); const l = e.semanas[k.semana!] ?? []; return l.includes(k.item!) || l.filter(i => +i[0] === k.dif).length >= (POR_SEMANA[k.dif!] ?? 0);
}
function anota(e: Aberta, chave: string) {
  if (chave.startsWith('partida/')) { e.corridas = [...e.corridas, chave.slice(8)].slice(-12); return; } const k = casa(chave); if (!k) { (e.pagos as Record<string, 1>)[chave] = 1; return; }
  if ('bit' in k) { const m = (e.dias as Record<string, Record<string, number>>)[k.mes!] ??= {}; m[k.d!] = (m[k.d!] ?? 0) | k.bit!; } else (e.semanas as Record<string, string[]>)[k.semana!] = [...(e.semanas[k.semana!] ?? []), k.item!];
}

// ——— Lançamentos ———
export interface Pedido { chaves: readonly string[]; tipo?: Tipo; origem: Origem; grafite: number; xp?: number; ref: string; quando: number }
function escreve(e: Aberta, t: Omit<Transacao, 'id' | 'status'>): Transacao {
  e.seq++; const T: Transacao = { id: `t${e.seq.toString(36)}`, ...t, status: 'feita' }, h = [...e.historico, T];
  while (h.length > HISTORICO) { const v = h.shift()!, [n, g] = e.antigas[v.origem] ?? [0, 0]; (e.antigas as Record<string, [number, number]>)[v.origem] = [n + 1, g + v.grafite]; } e.historico = h; return T;
}
// Paga uma recompensa. null: já tinha sido paga, ou o pedido não faz sentido. Com várias chaves, basta uma já paga para recusar tudo
export function credita(e0: Economia, p: Pedido): Transacao | null {
  const e = abre(e0), xp = p.xp ?? 0; if (!p.chaves.length || !inteiro(p.grafite) || !inteiro(xp) || p.grafite > TETO || !(p.grafite + xp)) return null; if (new Set(p.chaves).size !== p.chaves.length || p.chaves.some(k => pago(e, k))) return null;
  for (const k of p.chaves) anota(e, k); e.ganho += p.grafite; e.saldo = e.ganho - e.gasto; e.xp += xp; return escreve(e, { tipo: p.tipo ?? 'ganho', origem: p.origem, grafite: p.grafite, xp, quando: p.quando, ref: p.ref, chave: p.chaves[0] });
}
// Prontos para a loja da etapa 21. Nenhuma tela chama estas duas hoje. Gastar nunca toca no XP
export function compra(e0: Economia, item: string, preco: number, quando: number): Transacao | null {
  const e = abre(e0), k = `item/${item}`; if (!item || !inteiro(preco) || !preco || preco > e.saldo || pago(e, k)) return null; anota(e, k); e.gasto += preco; e.saldo = e.ganho - e.gasto; return escreve(e, { tipo: 'compra', origem: 'loja', grafite: -preco, xp: 0, quando, ref: item, chave: k });
}
export function reembolsa(e0: Economia, id: string, quando: number): Transacao | null {
  const e = abre(e0), t = e.historico.find(q => q.id === id); if (!t || t.tipo !== 'compra' || t.status !== 'feita') return null; t.status = 'devolvida'; delete (e.pagos as Record<string, 1>)[`item/${t.ref}`]; e.gasto += t.grafite; e.saldo = e.ganho - e.gasto; return escreve(e, { tipo: 'reembolso', origem: 'loja', grafite: -t.grafite, xp: 0, quando, ref: t.ref, chave: `reembolso/${id}` });
}

// ——— Contagens que acompanham os ganhos ———
export function maisUma(e0: Economia, dia: Dia, fase: string): number { const e = abre(e0); if (e.hoje.dia !== dia) e.hoje = { dia, fases: {} }; const n = (e.hoje.fases[fase] ?? 0) + 1; (e.hoje.fases as Record<string, number>)[fase] = n; return n; }
export function marcaPremiada(e: Economia, metros: number) { abre(e).marca = Math.max(e.marca, Math.floor(metros)); }
export function somaDoDia(e0: Economia, metros: number, tempo: number, partidas = 1) { const e = abre(e0), d = e.doDia; e.doDia = { partidas: d.partidas + partidas, metros: d.metros + Math.floor(metros), tempo: d.tempo + Math.round(tempo) }; }

// Aceita estado ausente, incompleto ou estragado e devolve um inteiro. O saldo é sempre refeito de ganho menos gasto: mudar só o saldo no arquivo não adianta
export function normaliza(v: unknown): Economia {
  const o = (x: unknown) => x && typeof x === 'object' && !Array.isArray(x) ? x as Record<string, unknown> : {}, n = (x: unknown) => inteiro(x) ? x : 0, q = o(v), e = abre(nova()), txt = (x: unknown) => Array.isArray(x) ? x.filter((s): s is string => typeof s === 'string') : [];
  e.ganho = n(q.ganho); e.gasto = Math.min(e.ganho, n(q.gasto)); e.saldo = e.ganho - e.gasto; e.xp = n(q.xp); e.seq = n(q.seq); e.marca = n(q.marca);
  e.historico = (Array.isArray(q.historico) ? q.historico : []).map(o).filter(t => typeof t.id === 'string' && Number.isSafeInteger(t.grafite) && inteiro(t.xp)).slice(-HISTORICO).map(t => ({ id: t.id as string, tipo: t.tipo as Tipo, origem: t.origem as Origem, grafite: t.grafite as number, xp: t.xp as number, quando: n(t.quando), ref: String(t.ref ?? ''), ...(typeof t.chave === 'string' ? { chave: t.chave } : {}), status: t.status === 'devolvida' ? 'devolvida' : 'feita' }));
  const A: Record<string, [number, number]> = {}; for (const [k, x] of Object.entries(o(q.antigas))) if (Array.isArray(x) && inteiro(x[0]) && Number.isSafeInteger(x[1])) A[k] = [x[0], x[1]]; e.antigas = A;
  const P: Record<string, 1> = {}; for (const [k, x] of Object.entries(o(q.pagos))) if (x === 1 && k !== '__proto__') P[k] = 1; e.pagos = P;
  const D: Record<string, Record<string, number>> = {}; for (const [m, x] of Object.entries(o(q.dias))) if (/^\d{4}-\d{2}$/.test(m)) for (const [d, b] of Object.entries(o(x))) if (/^\d{1,2}$/.test(d) && n(b)) (D[m] ??= {})[d] = n(b) & 15; e.dias = D;
  const S: Record<string, string[]> = {}; for (const [k, x] of Object.entries(o(q.semanas))) if (/^\d{4}-\d{2}-\d{2}$/.test(k)) S[k] = txt(x); e.semanas = S; e.corridas = txt(q.corridas).slice(-12);
  const h = o(q.hoje), F: Record<string, number> = {}; for (const [k, x] of Object.entries(o(h.fases))) if (n(x)) F[k] = n(x); e.hoje = { dia: typeof h.dia === 'string' ? h.dia : '', fases: F }; const c = o(q.doDia); e.doDia = { partidas: n(c.partidas), metros: n(c.metros), tempo: n(c.tempo) };
  const a = o(q.acerto); if (Array.isArray(a.linhas)) { const l = a.linhas.map(o).filter(x => typeof x.nome === 'string').map(x => ({ nome: x.nome as string, n: n(x.n), grafite: n(x.grafite), xp: n(x.xp) })); if (l.length) e.acerto = { quando: n(a.quando), linhas: l, ...(a.visto ? { visto: true } : {}) }; }
  if (typeof q.titulo === 'string') e.titulo = q.titulo; if (typeof q.emblema === 'string') e.emblema = q.emblema; return e;
}
