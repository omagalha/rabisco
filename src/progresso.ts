import type { Fase } from './conteudo/tipos';
import { cumpreTudo } from './conteudo/objetivos';
import type { ResultadoCorrida } from './resultado';
// Progresso de um jogo salvo: por fase e no total. Só contas; quem lê e grava é save.ts.
export interface ProgressoFase {
  rev: number; pontos: number; precisao: number | null; tempo: number | null; // melhores marcas; tempo só conta quem chegou ao fim
  pct: number; combo: number; estrelas: number; desafios: string[]; partidas: number; vitorias: number; antigos?: { rev: number; pontos: number }[];
  porRegra?: Record<string, MarcaDaRegra>; // só nas fases cuja regra mudou: o melhor feito com cada versão. As marcas de cima continuam sendo as de sempre
}
export interface MarcaDaRegra { pontos: number; tempo: number | null; precisao: number | null; vitorias: number }
export type Progresso = Record<string, ProgressoFase>;
export interface Total { partidas: number; vitorias: number; tempo: number; metros: number; perfeitos: number; erros: number; fugas: number; resgates: number; apagado: number; quedas: number }
export const novaFase = (rev: number): ProgressoFase => ({ rev, pontos: 0, precisao: null, tempo: null, pct: 0, combo: 0, estrelas: 0, desafios: [], partidas: 0, vitorias: 0 });
export const novoTotal = (): Total => ({ partidas: 0, vitorias: 0, tempo: 0, metros: 0, perfeitos: 0, erros: 0, fugas: 0, resgates: 0, apagado: 0, quedas: 0 });
export interface Registro { antes: number; novo: boolean; concluiu: boolean; primeira: boolean; estrelas: number; desafios: string[] } // o que esta corrida mudou

export function registra(p: Progresso, t: Total, f: Fase, r: ResultadoCorrida): Registro {
  let q = p[f.id]; if (q && q.rev !== f.revisao) { const v = novaFase(f.revisao); v.antigos = [...(q.antigos ?? []), { rev: q.rev, pontos: q.pontos }]; v.partidas = q.partidas; v.vitorias = q.vitorias; q = v; } // a fase mudou: marcas antigas não se comparam, mas o acesso já conquistado fica
  const regra = r.regra ?? 1, H = regra > 1 ? (q?.porRegra ?? (q?.partidas ? { 1: { pontos: q.pontos, tempo: q.tempo, precisao: q.precisao, vitorias: q.vitorias } } : {})) : null; // a primeira corrida com a regra nova carimba o que já existia
  p[f.id] = q ??= novaFase(f.revisao); if (H) q.porRegra = H;
  const concluiu = r.fim === 'win' && cumpreTudo(f.objetivos, r), antes = q.pontos, estrelas = f.estrelas.filter(e => cumpreTudo(e, r)).length, desafios = f.desafios.filter(d => !q.desafios.includes(d.id) && cumpreTudo(d.condicoes, r)).map(d => d.id);
  q.partidas++; if (concluiu) q.vitorias++; q.pontos = Math.max(q.pontos, r.pontos); q.pct = Math.max(q.pct, r.pct); q.combo = Math.max(q.combo, r.combo); q.estrelas = Math.max(q.estrelas, concluiu ? estrelas : 0); q.desafios.push(...desafios);
  if (concluiu) { q.precisao = Math.max(q.precisao ?? 0, r.precisao ?? 0); q.tempo = Math.min(q.tempo ?? Infinity, r.tempo); }
  if (H) { const h = H[regra] ??= { pontos: 0, tempo: null, precisao: null, vitorias: 0 }; h.pontos = Math.max(h.pontos, r.pontos); if (concluiu) { h.vitorias++; h.tempo = Math.min(h.tempo ?? Infinity, r.tempo); h.precisao = Math.max(h.precisao ?? 0, r.precisao ?? 0); } }
  t.partidas++; if (concluiu) t.vitorias++; t.tempo += r.tempo; t.metros += r.metros; t.perfeitos += r.notas[3]; t.erros += r.erros; t.fugas += r.fugas; t.resgates += r.resgates; if (r.fim === 'caught') t.apagado++; if (r.fim === 'fell') t.quedas++;
  return { antes, novo: r.pontos > antes, concluiu, primeira: concluiu && q.vitorias === 1, estrelas, desafios };
}
