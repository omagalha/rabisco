import type { Game } from '../game';
import { precisao } from '../medidas';
import type { Move } from '../parkour';
import { VERSAO } from './gerador';
// Marcas do modo sem fim, por jogo salvo. Não se misturam com a campanha: outra chave no mesmo jogo salvo.
export interface SemFim {
  distancia: number; pontos: number; combo: number; tempo: number; precisao: number; faixa: number; flowMaximo: number; perfeitos: number; // melhores
  partidas: number; metros: number; segundos: number; erros: number; apagado: number; quedas: number; resgates: number; fugas: number; manobras: Partial<Record<Move, number>>; // acumulados
}
export const novoSemFim = (): SemFim => ({ distancia: 0, pontos: 0, combo: 0, tempo: 0, precisao: 0, faixa: 0, flowMaximo: 0, perfeitos: 0, partidas: 0, metros: 0, segundos: 0, erros: 0, apagado: 0, quedas: 0, resgates: 0, fugas: 0, manobras: {} });
export interface FimSemFim { fim: 'caught' | 'fell' | 'parou'; motivo: string; metros: number; pontos: number; tempo: number; precisao: number | null; combo: number; notas: number[]; erros: number; faixa: number; flowMaximo: number; resgates: number; fugas: number; manobras: Partial<Record<Move, number>>; semente: string; versao: number; cadernos: number }
export const fimSemFim = (g: Game, semente: string, versao = VERSAO): FimSemFim => ({ fim: g.over === 'caught' || g.over === 'fell' ? g.over : 'parou', motivo: g.over === 'fell' ? g.motivo : g.over === 'caught' ? 'A borracha alcançou você' : 'Você parou por aqui', metros: Math.max(0, Math.floor(g.percorrido / 60)), pontos: g.score, tempo: g.tempo, precisao: precisao(g.notas, g.errors), combo: g.best, notas: [...g.notas], erros: g.errors, faixa: g.faixaMax, flowMaximo: g.flowMaximo, resgates: g.resgates, fugas: g.fugas, manobras: { ...g.manobras }, semente, versao, cadernos: g.cadernos });
export type Marca_ = 'distancia' | 'pontos' | 'combo' | 'tempo';
export interface RegistroSemFim { antes: SemFim; novos: Marca_[]; primeira: boolean }
// repetida: pista já conhecida. Soma nos totais, mas recorde de distância só vale em pista nova
export function registraSemFim(s: SemFim, r: FimSemFim, repetida = false): RegistroSemFim {
  const antes = { ...s }, novos: Marca_[] = [], v = { distancia: r.metros, pontos: r.pontos, combo: r.combo, tempo: Math.round(r.tempo * 10) / 10 }; if (!repetida) for (const k of ['distancia', 'pontos', 'combo', 'tempo'] as const) if (v[k] > s[k]) { s[k] = v[k]; if (s.partidas) novos.push(k); }
  if (!repetida) { if (r.metros >= 250) s.precisao = Math.max(s.precisao, r.precisao ?? 0); s.faixa = Math.max(s.faixa, r.faixa); s.flowMaximo = Math.max(s.flowMaximo, Math.round(r.flowMaximo)); s.perfeitos = Math.max(s.perfeitos, r.notas[3]); } // precisão de meia dúzia de metros não conta
  s.partidas++; s.metros += r.metros; s.segundos += Math.round(r.tempo); s.erros += r.erros; s.resgates += r.resgates; s.fugas += r.fugas; if (r.fim === 'caught') s.apagado++; if (r.fim === 'fell') s.quedas++; for (const [k, n] of Object.entries(r.manobras) as [Move, number][]) s.manobras[k] = (s.manobras[k] ?? 0) + n;
  return { antes, novos, primeira: s.partidas === 1 };
}
