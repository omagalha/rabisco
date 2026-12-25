import { novaFase, novoTotal } from './progresso';
import type { Save } from './save';
// Atualiza jogos salvos por versões antigas. Função pura: recebe os dados, muda no lugar e diz se mudou algo. Nunca apaga um recorde: arquiva.
export interface Dados { v?: number; esquema?: number; active: number; slots: (Save | null)[] }
export const ESQUEMA = 2, FASE_ORIGINAL = 'caderno-1-fase-01'; // tudo o que existia antes do esquema 2 aconteceu nesta fase
export function migra(d: Dados, pontuacao: number): boolean {
  let mudou = false;
  if ((d.v ?? 1) < pontuacao) { // a conta dos pontos mudou
    for (const s of d.slots) if (s) { if (s.record) { (s.antigos ??= []).push({ v: d.v ?? 1, record: s.record }); s.record = 0; } for (const f of Object.values(s.fases ?? {})) if (f.pontos) { (f.antigos ??= []).push({ rev: f.rev, pontos: f.pontos }); f.pontos = 0; } }
    d.v = pontuacao; mudou = true;
  }
  for (const s of d.slots) if (s) { // também vale para quem jogou numa versão antiga depois de já ter o formato novo
    if (!s.fases || !s.total) { s.fases ??= {}; s.total ??= novoTotal(); mudou = true; }
    const fora = (s.runs ?? 0) - s.total.partidas; if (fora <= 0) continue;
    const f = s.fases[FASE_ORIGINAL] ??= novaFase(1), venceu = (s.pct ?? 0) >= 100 && !f.vitorias; f.pontos = Math.max(f.pontos, s.record ?? 0); f.pct = Math.max(f.pct, s.pct ?? 0); f.combo = Math.max(f.combo, s.combo ?? 0); f.partidas += fora; s.total.partidas += fora;
    if (venceu) { f.vitorias = 1; f.estrelas = Math.max(1, f.estrelas); s.total.vitorias++; } mudou = true; // 100% só acontece chegando ao fim
  }
  if (d.esquema !== ESQUEMA) { d.esquema = ESQUEMA; mudou = true; } return mudou;
}
