import type { Fase } from './conteudo/tipos';
import { cumpreTudo } from './conteudo/objetivos';
import { ALEM } from './conteudo/alem';
import type { Registro } from './progresso';
import type { ResultadoCorrida } from './resultado';
import { combinacoes, leRotas, nomeDaRota, type Ramo } from './rotas';
// O progresso de Além do Caminho: rotas, marcas por rota e fragmentos. Só contas; quem lê e grava é save.ts.
// Fica num campo próprio do jogo salvo. Nada aqui toca em fases, estrelas da campanha, conquistas, desafios, Grafite ou XP.
export interface MarcaDaRota { pontos: number; tempo: number; precisao: number; vezes: number } // só de quem chegou ao fim por ela
export interface Percorrido { rev: number; partidas: number; vitorias: number; pontos: number; tempo: number | null; precisao: number | null; estrelas: number; rotas: Record<string, MarcaDaRota> }
export interface EstadoAlem { versao: 1; percursos: Record<string, Percorrido>; fragmentos: Record<string, number> } // fragmentos: ID → quando. Achado uma vez, é para sempre
export type TipoFragmento = 'desenho' | 'pagina' | 'pista' | 'recado';
export interface Texto { readonly id: string; readonly tipo: TipoFragmento; readonly titulo: string; readonly texto: string; readonly d: string } // d = o desenho, num quadro de 100 × 80
export const TIPO_DE: Record<TipoFragmento, string> = { desenho: 'Desenho', pagina: 'Página perdida', pista: 'Pista', recado: 'Recado escondido' };
// O que cada fragmento conta. Levanta perguntas e não responde nenhuma: quem é o Desenhista e a quem a borracha obedece continuam em aberto
export const FRAGMENTOS: readonly Texto[] = [
  { id: 'escolha-margem', tipo: 'desenho', titulo: 'Rabisco de margem', texto: 'Uma linha que se divide em duas. Alguém desenhou os dois lados e não riscou nenhum.', d: 'M6 44Q26 40 40 42M40 42Q56 40 68 20L92 14M40 42Q56 46 68 62L92 66M84 9L92 14L86 21M85 60L92 66L84 71' },
  { id: 'escolha-bilhete', tipo: 'recado', titulo: 'Bilhete dobrado', texto: '“Se ele descer, deixe. Quem vai devagar também chega.” A letra não é a de sempre.', d: 'M18 14L82 10L86 62L22 68ZM18 14L52 36L86 62M82 10L52 36L22 68' },
  { id: 'margens-canto', tipo: 'pagina', titulo: 'Canto de página', texto: 'O número foi apagado, mas a folha guardou a marca: vinha depois da última.', d: 'M16 70L16 12L64 10L84 30L84 68ZM64 10L62 32L84 30M28 46H66M28 56H52' },
  { id: 'margens-pagina', tipo: 'desenho', titulo: 'O mesmo morro', texto: 'A descida, desenhada três vezes, uma por cima da outra. Só na terceira há alguém correndo.', d: 'M8 20Q36 20 54 48T94 66M8 26Q34 26 50 52T92 72M8 14Q38 14 58 44T94 60M44 20A4 4 0 1 0 44.100 20M43 25L38 35L46 40M38 35L31 42M42 28L52 30' },
  { id: 'margens-recado', tipo: 'pista', titulo: 'Clipe torto', texto: 'Prendia duas folhas. Uma ficou aqui. Pela marca no papel, a outra foi tirada com cuidado.', d: 'M34 62V22Q34 12 44 12T54 22V58Q54 66 47 66T40 58V28M62 18H90M62 28H86M62 38H90M62 48H78' },
  { id: 'margens-dobra', tipo: 'pista', titulo: 'Farelo de borracha', texto: 'Ela passou por aqui e parou antes do fim da linha. Borracha não para sozinha.', d: 'M8 50H44M20 44L24 40M34 58L40 55M52 50L56 46M60 56L64 58M58 42L63 40M74 48L77 51M70 60L73 57M86 45L88 48' },
  { id: 'esquecido-esboco', tipo: 'desenho', titulo: 'Esboço sem lenço', texto: 'Um corredor quase igual ao Rabisco. O lugar do lenço está marcado com um xis.', d: 'M50 8A8 8 0 1 0 50.100 8M50 24L46 46L32 60L36 74M46 46L60 58L74 56M48 28L62 38L72 32M48 28L36 40L26 34M53 22L63 30M63 21L54 31' },
  { id: 'esquecido-aviso', tipo: 'recado', titulo: 'Escrito ao contrário', texto: 'Lido no espelho: “não é dele que ela tem medo”.', d: 'M12 20H88M88 32H30M12 44H70M88 56H42M12 66H34M8 10V72M92 10V72' },
  { id: 'esquecido-pagina', tipo: 'pagina', titulo: 'A página que faltava', texto: 'Está em branco. No verso, bem fraca, a marca de um traço feito com força: a mesma corrida, antes de alguém desenhar o corredor.', d: 'M14 10L86 8L88 70L12 72ZM22 54Q34 50 42 54M50 42Q58 36 66 40M72 52Q78 48 82 50' },
];
export const fragmento = (id: string) => FRAGMENTOS.find(f => f.id === id);
export const ehAlem = (f: Pick<Fase, 'mundo'> | null | undefined) => f?.mundo === 'alem';
export const novoAlem = (): EstadoAlem => ({ versao: 1, percursos: {}, fragmentos: {} });
const objeto = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v), num = (v: unknown) => typeof v === 'number' && Number.isFinite(v) && v >= 0;
// Lê com calma: campo ausente ou estragado não derruba o jogo, e o que esta versão não conhece fica onde está
export function leAlem(v: unknown): EstadoAlem {
  const e = novoAlem(); if (!objeto(v)) return e; if (objeto(v.fragmentos)) for (const [k, t] of Object.entries(v.fragmentos)) if (num(t)) e.fragmentos[k] = t as number;
  if (objeto(v.percursos)) for (const [k, q] of Object.entries(v.percursos)) { if (!objeto(q) || !num(q.partidas) || !num(q.vitorias) || !num(q.pontos) || !num(q.estrelas) || !objeto(q.rotas)) continue; const rotas: Percorrido['rotas'] = {}; for (const [r, m] of Object.entries(q.rotas)) if (objeto(m) && num(m.pontos) && num(m.tempo) && num(m.precisao) && num(m.vezes)) rotas[r] = m as unknown as MarcaDaRota; e.percursos[k] = { ...(q as unknown as Percorrido), rev: num(q.rev) ? q.rev as number : 1, tempo: num(q.tempo) ? q.tempo as number : null, precisao: num(q.precisao) ? q.precisao as number : null, rotas }; }
  return e;
}
export const achou = (e: EstadoAlem | undefined, id: string) => !!e && Object.prototype.hasOwnProperty.call(e.fragmentos, id);
export const quantos = (e: EstadoAlem | undefined) => FRAGMENTOS.filter(f => achou(e, f.id)).length; // só os que existem: um arquivo mexido não abre nada a mais
// Guarda os achados de uma corrida. Devolve só os novos: achar de novo não repete nada
export function recolhe(e: EstadoAlem, ids: readonly string[], quando: number): string[] { const n = [...new Set(ids)].filter(id => fragmento(id) && !achou(e, id)); for (const id of n) e.fragmentos[id] = quando; return n; }
export interface RegistroAlem extends Registro { rotaNova: boolean; melhorDaRota: boolean; antesDaRota: MarcaDaRota | null }
export function registraAlem(e: EstadoAlem, f: Fase, r: ResultadoCorrida, rota: string): RegistroAlem {
  let q = e.percursos[f.id]; if (q && q.rev !== f.revisao) q = { ...q, rev: f.revisao, pontos: 0, tempo: null, precisao: null, rotas: {} }; // o percurso mudou: as marcas recomeçam, as rotas também
  e.percursos[f.id] = q ??= { rev: f.revisao, partidas: 0, vitorias: 0, pontos: 0, tempo: null, precisao: null, estrelas: 0, rotas: {} };
  const concluiu = r.fim === 'win' && cumpreTudo(f.objetivos, r), antes = q.pontos, estrelas = f.estrelas.filter(c => cumpreTudo(c, r)).length, m = q.rotas[rota] ?? null, antesDaRota = m && { ...m }; q.partidas++; q.pontos = Math.max(q.pontos, r.pontos);
  if (concluiu) { const p = r.precisao ?? 0; q.vitorias++; q.estrelas = Math.max(q.estrelas, estrelas); q.tempo = Math.min(q.tempo ?? Infinity, r.tempo); q.precisao = Math.max(q.precisao ?? 0, p); q.rotas[rota] = m ? { pontos: Math.max(m.pontos, r.pontos), tempo: Math.min(m.tempo, r.tempo), precisao: Math.max(m.precisao, p), vezes: m.vezes + 1 } : { pontos: r.pontos, tempo: r.tempo, precisao: p, vezes: 1 }; }
  return { antes, novo: r.pontos > antes, concluiu, primeira: concluiu && q.vitorias === 1, estrelas, desafios: [], rotaNova: concluiu && !m, melhorDaRota: concluiu && !!m && r.pontos > m.pontos, antesDaRota };
}
// O que a tela conta. O caminho secreto só entra na soma depois de percorrido; antes, é só "um segredo"
export interface Resumo { rotas: { id: string; nome: string; marca: MarcaDaRota | null }[]; feitas: number; total: number; fragmentos: number; deFragmentos: number; segredos: number; estrelas: number; tudo: boolean }
const NOMES: Record<Ramo, string> = { cima: 'por cima', baixo: 'por baixo', secreto: 'traço escondido' };
export const nomeRota = (rota: string) => { const t = (rota ? rota.split('.') as Ramo[] : []).map(r => NOMES[r] ?? r).join(', depois '); return t && t[0].toUpperCase() + t.slice(1); };
export function resumoAlem(e: EstadoAlem | undefined, f: Fase): Resumo {
  const q = e?.percursos[f.id], todas = combinacoes(f.percurso).map(nomeDaRota), rotas = todas.filter(r => !r.includes('secreto') || q?.rotas[r]).map(id => ({ id, nome: nomeRota(id), marca: q?.rotas[id] ?? null })), F = f.fragmentos ?? [], n = F.filter(x => achou(e, x.id)).length, feitas = rotas.filter(r => r.marca).length;
  return { rotas, feitas, total: rotas.length, fragmentos: n, deFragmentos: F.length, segredos: todas.length - rotas.length + F.length - n, estrelas: q?.estrelas ?? 0, tudo: feitas === todas.length && n === F.length };
}
// Defeitos de cadastro: roda no validador e nos testes
export function validaAlem(): string[] {
  const L: string[] = [], dos = ALEM.flatMap(f => (f.fragmentos ?? []).map(x => x.id)); if (new Set(dos).size !== dos.length) L.push('fragmento repetido na pista'); if (new Set(FRAGMENTOS.map(x => x.id)).size !== FRAGMENTOS.length) L.push('fragmento repetido na lista');
  for (const id of dos) if (!fragmento(id)) L.push(`fragmento sem conteúdo: ${id}`); for (const f of FRAGMENTOS) if (!dos.includes(f.id)) L.push(`fragmento fora das pistas: ${f.id}`);
  for (const f of ALEM) { const A = leRotas(f.percurso); if (f.placas?.length !== A.bifurcacoes.length) L.push(`${f.id}: uma placa por bifurcação`); for (const x of f.fragmentos ?? []) if (x.ramo && !A.bifurcacoes[x.bifurcacao ?? -1]?.some(c => c.ramo === x.ramo)) L.push(`${x.id}: caminho que não existe`); }
  return L;
}
