import type { Game } from './game';
import type { Move } from './parkour';
import type { TipoId } from './obstaculos';
import { metros, precisao } from './medidas';
// Retrato de uma corrida encerrada: o que as condições, o salvamento e a tela final consultam.
export interface ResultadoCorrida {
  fim: 'win' | 'caught' | 'fell'; motivo: string; pontos: number; precisao: number | null; notas: number[]; erros: number; combo: number;
  tempo: number; pct: number; metros: number; total: number; fugas: number; resgates: number; flowMaximo: number; sequencia: number; travessias: number; travessiasPerfeitas: number; impulsoMaximo: number; rolamentos: number; rasgos: number; manobras: Partial<Record<Move, number>>; primor?: Partial<Record<Move, number>>; parede?: number; pecas: Partial<Record<TipoId, [certas: number, total: number]>>; regra?: number; // com que versão das regras foi feita
}
export function resultado(g: Game): ResultadoCorrida {
  const pecas: ResultadoCorrida['pecas'] = {}; for (const o of g.level.obs) { const q = pecas[o.tipo] ??= [g.certas[o.tipo] ?? 0, 0]; q[1]++; }
  const fim = g.level.end, x = Math.min(g.p.x, fim);
  return { fim: g.over || 'fell', motivo: g.motivo, pontos: g.score, precisao: precisao(g.notas, g.errors), notas: [...g.notas], erros: g.errors, combo: g.best, tempo: g.tempo, pct: Math.max(0, Math.min(100, Math.floor(x / fim * 100))), metros: metros(x), total: metros(fim), fugas: g.fugas, resgates: g.resgates, flowMaximo: g.flowMaximo, sequencia: g.sequencia, travessias: g.feitos.travessias, travessiasPerfeitas: g.feitos.perfeitas, impulsoMaximo: g.feitos.maximo, rolamentos: g.feitos.rolou, rasgos: g.feitos.rasgos, manobras: { ...g.manobras }, primor: { ...g.primor }, parede: g.parede, pecas, regra: g.level.regra };
}
