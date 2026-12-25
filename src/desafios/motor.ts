import { concede, chaveDe, temDireito } from '../recompensas';
import { Sorteio } from '../infinito/sorteio';
import { DIARIOS, SEMANAIS } from './catalogo';
import { diaCorrente, ehDia, entre, mais, segunda, type Dia } from './datas';
import { EVENTOS, vigente } from './eventos';
import { edicaoDaPista } from './percurso';
import type { Ciclo, Contas, Desafio, Dif, EstadoDesafios, Feito, Item, MarcaDoDia, Perfil } from './tipos';
// Motor dos desafios: sorteia, soma, conclui e conta os dias. Só mexe no estado que recebe; não lê o relógio, a tela nem o armazenamento.
const POR_ID = new Map([...DIARIOS, ...SEMANAIS, ...EVENTOS.flatMap(e => e.desafios ?? [])].map(d => [d.id, d])); export const desafio = (id: string) => POR_ID.get(id);
export const JOGOU = 1, COMPLETO = 2, CORREU = 4, FESTA = 8; // marcas de um dia no calendário
const GUARDA = 45; // dias de marcas da Corrida do Dia que ficam por inteiro; mais velhas que isso, só o recorde no calendário
const novasContas = (): Contas => ({ dias: 0, atual: 0, maior: 0, ultimo: '', diarias: 0, limpas: 0, completos: 0, semanais: 0, semanas: 0, corridas: 0, eventos: 0 });
export const novoEstado = (): EstadoDesafios => ({ versao: 1, visto: '', hoje: { chave: '', itens: [] }, semana: { chave: '', itens: [] }, recentes: [], eventos: {}, corridas: {}, calendario: {}, contas: novasContas(), livro: {} });
export const doFuturo = (v: unknown) => typeof (v as EstadoDesafios | null)?.versao === 'number' && (v as { versao: number }).versao > 1;

// Aceita estado ausente, incompleto ou estragado e devolve um inteiro. Nunca joga fora o livro nem o calendário que estiverem bons
export function normaliza(v: unknown): EstadoDesafios {
  const o = (x: unknown) => x && typeof x === 'object' && !Array.isArray(x) ? x as Record<string, unknown> : {}, num = (x: unknown) => typeof x === 'number' && Number.isFinite(x) && x >= 0 ? x : 0, e = novoEstado(), q = o(v), dia = (x: unknown): Dia => ehDia(x) ? x : '';
  const itens = (l: unknown): Item[] => (Array.isArray(l) ? l : []).map(o).filter(i => typeof i.id === 'string').map(i => ({ id: i.id as string, n: num(i.n), ...(Array.isArray(i.v) ? { v: i.v.filter((x): x is string => typeof x === 'string') } : {}), ...(num(i.feito) ? { feito: num(i.feito) } : {}) })), ciclo = (c: unknown): Ciclo => ({ chave: dia(o(c).chave), itens: itens(o(c).itens) });
  e.visto = dia(q.visto); e.hoje = ciclo(q.hoje); e.semana = ciclo(q.semana); e.recentes = (Array.isArray(q.recentes) ? q.recentes : []).filter((x): x is string => typeof x === 'string').slice(-12);
  for (const [k, l] of Object.entries(o(q.eventos))) if (/^[a-z0-9-]+$/.test(k)) e.eventos[k] = itens(l);
  for (const [k, m] of Object.entries(o(q.corridas))) if (ehDia(k) && typeof o(m).ed === 'string') { const c = o(m); e.corridas[k] = { ed: c.ed as string, tentativas: num(c.tentativas), chegadas: num(c.chegadas), pontos: num(c.pontos), tempo: num(c.tempo) || null, precisao: num(c.precisao), combo: num(c.combo), pct: num(c.pct), ...(c.melhor && typeof c.melhor === 'object' ? { melhor: c.melhor as MarcaDoDia['melhor'] } : {}) }; }
  for (const [k, m] of Object.entries(o(q.calendario))) if (/^\d{4}-\d{2}$/.test(k)) for (const [d, b] of Object.entries(o(m))) if (/^\d{1,2}$/.test(d) && num(b)) (e.calendario[k] ??= {})[d] = num(b) & 15;
  for (const [k, t] of Object.entries(o(q.livro))) if (typeof t === 'number' && k !== '__proto__') e.livro[k] = t;
  const c = o(q.contas); for (const k of Object.keys(e.contas) as (keyof Contas)[]) if (k === 'ultimo') e.contas.ultimo = dia(c.ultimo); else e.contas[k] = num(c[k]); return e;
}

// ——— Sorteio ——— A ordem sai só da data: dois jogadores com o mesmo progresso recebem os mesmos desafios. O progresso só pula o que ainda não é possível
export function escolhe(lista: readonly Desafio[], chave: string, difs: readonly Dif[], p: Perfil, recentes: readonly string[]): Desafio[] {
  const nota = new Map(lista.map(d => [d.id, new Sorteio(chave, 'desafio|' + d.id).u()])), ordem = [...lista].sort((a, b) => nota.get(a.id)! - nota.get(b.id)!), saiu: Desafio[] = [], velho = new Set(recentes), ontem = new Set(recentes.slice(-difs.length));
  for (const dif of difs) { // se apertar, relaxa nesta ordem: um que saiu há poucos dias, depois grupo repetido. O de ontem, só se não sobrar nada. Impossível, nunca
    const L = ordem.filter(d => d.dif === dif && !saiu.includes(d) && (d.pode?.(p) ?? true)), g = new Set(saiu.map(d => d.grupo)), d = L.find(q => !g.has(q.grupo) && !velho.has(q.id)) ?? L.find(q => !g.has(q.grupo) && !ontem.has(q.id)) ?? L.find(q => !ontem.has(q.id)) ?? L[0]; if (d) saiu.push(d); }
  return saiu;
}
const novos = (l: readonly Desafio[]): Item[] => l.map(d => ({ id: d.id, n: 0 }));
const DIA: readonly Dif[] = [1, 2, 3], SEMANA: readonly Dif[] = [1, 1, 2, 2, 3];
// Põe o estado no dia de agora: sorteia o que venceu e devolve o dia que está valendo. Pode ser chamada à vontade
export function renova(e: EstadoDesafios, p: Perfil, agora: number): Dia {
  const h = diaCorrente(e.visto, agora), voltou = !!e.visto && h < e.visto; e.visto = h; if (voltou && e.contas.ultimo > h) e.contas.ultimo = h; // o relógio estava adiantado: a sequência continua de onde está
  if (e.hoje.chave !== h) { const l = escolhe(DIARIOS, h, DIA, p, e.recentes); e.recentes = [...e.recentes, ...l.map(d => d.id)].slice(-12); e.hoje = { chave: h, itens: novos(l) }; }
  const s = segunda(h); if (e.semana.chave !== s) { const ontem = e.semana.itens.map(i => i.id); e.semana = { chave: s, itens: novos(escolhe(SEMANAIS, s, SEMANA, p, ontem)) }; }
  repoe(e.hoje, DIARIOS, DIA, p); repoe(e.semana, SEMANAIS, SEMANA, p); volta(e);
  const v = vigente(h); if (v) { const l = e.eventos[v.chave] ??= []; for (const d of v.evento.desafios ?? []) if (!l.some(i => i.id === d.id)) l.push({ id: d.id, n: 0 }); }
  for (const k of Object.keys(e.corridas)) if (entre(k, h) > GUARDA) delete e.corridas[k]; return h;
}
// O catálogo mudou numa atualização: troca só o desafio que não existe mais, e só se ainda não estava feito
function repoe(c: Ciclo, lista: readonly Desafio[], difs: readonly Dif[], p: Perfil) {
  if (c.itens.length === difs.length && c.itens.every(i => i.feito || POR_ID.has(i.id))) return; const tem = c.itens.map(i => i.id), l = escolhe(lista, c.chave + '|troca', difs, p, tem);
  c.itens = difs.map((_, k) => { const i = c.itens[k]; return i && (i.feito || POR_ID.has(i.id)) ? i : { id: (l[k] ?? lista[0]).id, n: 0 }; });
}
// Um dia que já tinha sido fechado e voltou por causa do relógio: o livro lembra o que estava feito
function volta(e: EstadoDesafios) { for (const [c, o] of [[e.hoje, 'diario'], [e.semana, 'semanal']] as const) for (const i of c.itens) { const d = desafio(i.id); if (d && !i.feito) { const t = e.livro[chaveDe(o, c.chave, d.dif, d.id)]; if (t) { i.feito = t; i.n = d.meta; } } } }

// ——— Progresso ———
function avanca(i: Item, f: Feito, agora: number): 'nada' | 'andou' | 'feito' {
  const d = desafio(i.id); if (!d || i.feito) return 'nada'; const antes = i.n;
  if (d.tipo === 'conjunto') { const v = new Set(i.v); for (const k of d.quais!(f)) if (k) v.add(k); i.v = [...v].slice(0, 40); i.n = Math.min(d.meta, v.size); } else { const v = Math.max(0, d.medir(f) || 0); if (d.tipo === 'corrida') { if (!f.largou) i.n = Math.min(d.meta, Math.max(i.n, v)); } else i.n = Math.min(d.meta, i.n + v); }
  if (i.n >= d.meta) { i.n = d.meta; i.feito = agora; delete i.v; return 'feito'; } return i.n > antes ? 'andou' : 'nada';
}
export interface Conclusao { onde: 'diario' | 'semanal' | 'evento' | 'dia'; id: string; texto: string; dif: Dif }
export interface Saldo { feitos: Conclusao[]; completou: boolean; marca?: { antes: MarcaDoDia | null; agora: MarcaDoDia; melhor: boolean } }
// Fim de uma corrida. f.dia é o dia em que ela COMEÇOU: quem corre na virada da meia-noite recebe pelo dia certo. Chame renova() depois
export function anota(e: EstadoDesafios, f: Feito, agora: number): Saldo {
  const s: Saldo = { feitos: [], completou: false }, C = e.contas, marca = (b: number) => { const m = e.calendario[f.dia.slice(0, 7)] ??= {}, d = String(+f.dia.slice(8)); m[d] = (m[d] ?? 0) | b; };
  const limpo = f.erros === 0 && f.acertos >= 10 && !f.largou;
  if (e.hoje.chave === f.dia) for (const i of e.hoje.itens) if (avanca(i, f, agora) === 'feito') { const d = desafio(i.id)!; if (concede(e.livro, chaveDe('diario', f.dia, d.dif, d.id), agora)) { C.diarias++; f.diarias++; if (limpo) C.limpas++; s.feitos.push({ onde: 'diario', id: d.id, texto: d.texto, dif: d.dif }); } }
  if (e.hoje.chave === f.dia && e.hoje.itens.length === 3 && e.hoje.itens.every(i => i.feito)) { marca(COMPLETO); if (concede(e.livro, chaveDe('completo', f.dia), agora)) { C.completos++; s.completou = true; } }
  if (f.modo === 'dia' && f.concluiu) { marca(CORREU); if (concede(e.livro, chaveDe('dia', f.dia), agora)) { C.corridas++; s.feitos.push({ onde: 'dia', id: 'corrida', texto: 'Corrida do Dia', dif: 2 }); } }
  const seg = segunda(f.dia); if (e.semana.chave === seg) { for (const i of e.semana.itens) if (avanca(i, f, agora) === 'feito') { const d = desafio(i.id)!; if (concede(e.livro, chaveDe('semanal', seg, d.dif, d.id), agora)) { C.semanais++; s.feitos.push({ onde: 'semanal', id: d.id, texto: d.texto, dif: d.dif }); } } if (e.semana.itens.every(i => i.feito) && concede(e.livro, chaveDe('completo', 'semana', seg), agora)) C.semanas++; }
  const v = vigente(f.dia), l = v && e.eventos[v.chave]; if (v && l) { let andou = false; for (const i of l) { const r = avanca(i, f, agora); if (r !== 'nada') andou = true; if (r === 'feito') { const d = desafio(i.id)!; if (concede(e.livro, chaveDe('evento', v.chave, d.dif, d.id), agora)) { C.eventos++; s.feitos.push({ onde: 'evento', id: d.id, texto: d.texto, dif: d.dif }); } } } if (andou) marca(FESTA); }
  if (!f.largou) { // dia jogado e sequência: conta uma vez por dia, e perder um dia só recomeça a contagem
    marca(JOGOU); if (f.dia !== C.ultimo && (!C.ultimo || f.dia > C.ultimo)) { C.atual = C.ultimo && mais(C.ultimo, 1) === f.dia ? C.atual + 1 : 1; C.maior = Math.max(C.maior, C.atual); C.ultimo = f.dia; C.dias++; } }
  return s;
}
// A sequência que se mostra: vale até o fim do dia seguinte ao último jogado
export const sequencia = (c: Contas, hoje: Dia) => c.ultimo && entre(c.ultimo, hoje) <= 1 ? c.atual : 0;

// ——— Corrida do Dia ———
export interface Chegada { concluiu: boolean; pontos: number; tempo: number; precisao: number; combo: number; pct: number; erros: number; perfeitos: number }
// Melhor corrida: quem chegou ganha de quem não chegou; depois, mais pontos; empatou, menos tempo. É a mesma conta que um ranking usaria
export function registraDia(e: EstadoDesafios, dia: Dia, r: Chegada, agora: number): NonNullable<Saldo['marca']> {
  const velha = e.corridas[dia], antes = velha?.ed === edicaoDaPista ? { ...velha } : null, m: MarcaDoDia = antes ? { ...antes } : { ed: edicaoDaPista, tentativas: 0, chegadas: 0, pontos: 0, tempo: null, precisao: 0, combo: 0, pct: 0 };
  m.tentativas++; m.combo = Math.max(m.combo, r.combo); m.pct = Math.max(m.pct, r.pct); m.pontos = Math.max(m.pontos, r.pontos); let melhor = false;
  if (r.concluiu) { m.chegadas++; m.tempo = Math.min(m.tempo ?? Infinity, r.tempo); m.precisao = Math.max(m.precisao, r.precisao); const b = m.melhor; if (!b || r.pontos > b.pontos || (r.pontos === b.pontos && r.tempo < b.tempo)) { melhor = true; m.melhor = { pontos: r.pontos, tempo: r.tempo, precisao: r.precisao, combo: r.combo, erros: r.erros, perfeitos: r.perfeitos, quando: agora }; } }
  e.corridas[dia] = m; return { antes, agora: m, melhor };
}

export function validaCatalogo(): string[] {
  const r: string[] = [], ids = new Set<string>(); for (const l of [DIARIOS, SEMANAIS, EVENTOS.flatMap(e => e.desafios ?? [])]) { const t = new Set<string>(); for (const d of l) { if (ids.has(d.id)) r.push('ID repetido: ' + d.id); ids.add(d.id); if (t.has(d.texto)) r.push('texto repetido: ' + d.id); t.add(d.texto); if (!/^[dse]-[a-z0-9-]+$/.test(d.id)) r.push('ID inválido: ' + d.id); if (!(d.meta > 0)) r.push('meta inválida: ' + d.id); if (d.texto.length > 54) r.push('texto comprido: ' + d.id); if ((d.tipo === 'conjunto') !== !!d.quais) r.push('conjunto sem quais: ' + d.id); } }
  const zero: Perfil = { fases: 0, cadernos: 1, alcance: 0, tres: 0 }; for (const [l, n] of [[DIARIOS, 4], [SEMANAIS, 3]] as const) for (const dif of [1, 2, 3]) { const k = new Set(l.filter(d => d.dif === dif && (d.pode?.(zero) ?? true)).map(d => d.grupo)).size; if (k < n) r.push(`poucos desafios de nível ${dif} para quem está começando: ${k}`); } return r;
}
export { temDireito };
