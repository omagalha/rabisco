import type { ResultadoCorrida } from '../resultado';
import type { Move } from '../parkour';
// Condições: a mesma peça serve para objetivo obrigatório, desafio, estrela e, no futuro, conquista.
// Para criar um tipo novo: uma linha em Condicao e uma em REGRA. Se faltar um dado, acrescente em resultado.ts.
export type Condicao =
  | { tipo: 'concluir' } | { tipo: 'sem-erros' }
  | { tipo: 'pontos' | 'precisao' | 'combo' | 'perfeitos' | 'fugas' | 'resgates'; min: number }
  | { tipo: 'flow-maximo'; segundos: number }           // soma do tempo em Flow Máximo
  | { tipo: 'tempo'; max: number }                      // em segundos, só para quem chega ao fim
  | { tipo: 'manobra'; manobra: Move; min: number };
type De<T extends Condicao['tipo'], C = Condicao> = C extends { tipo: infer U } ? T extends U ? C : never : never;
const REGRA: { [T in Condicao['tipo']]: (c: De<T>, r: ResultadoCorrida) => boolean } = {
  concluir: (_, r) => r.fim === 'win', 'sem-erros': (_, r) => r.fim === 'win' && r.erros === 0,
  pontos: (c, r) => r.pontos >= c.min, precisao: (c, r) => (r.precisao ?? 0) >= c.min, combo: (c, r) => r.combo >= c.min, perfeitos: (c, r) => r.notas[3] >= c.min,
  fugas: (c, r) => r.fugas >= c.min, resgates: (c, r) => r.resgates >= c.min, 'flow-maximo': (c, r) => r.flowMaximo >= c.segundos,
  tempo: (c, r) => r.fim === 'win' && r.tempo <= c.max, manobra: (c, r) => (r.manobras[c.manobra] ?? 0) >= c.min,
};
export const CONDICOES = Object.keys(REGRA);
export const cumpre = (c: Condicao, r: ResultadoCorrida) => (REGRA[c.tipo] as (c: Condicao, r: ResultadoCorrida) => boolean)(c, r);
export const cumpreTudo = (l: readonly Condicao[], r: ResultadoCorrida) => l.every(c => cumpre(c, r));
