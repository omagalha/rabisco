import type { Dados } from './migra';
// Jogo salvo estragado: reconhecer antes de usar, e nunca jogar fora o original. Funções puras; quem lê e grava é save.ts.
const objeto = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v), numero = (v: unknown) => v === undefined || typeof v === 'number' && Number.isFinite(v);
// O mínimo para o jogo abrir sem cair. O que falta, a migração completa; o que está no formato errado, não
export function saudavel(s: unknown): boolean {
  if (!objeto(s) || !objeto(s.skin) || !numero(s.runs) || !numero(s.record)) return false; for (const k of ['total', 'economia', 'itens', 'conquistas', 'desafios', 'historia', 'semFim', 'semFimT', 'habilidades', 'corridas', 'nuvem']) if (s[k] !== undefined && !objeto(s[k])) return false;
  return s.fases === undefined || objeto(s.fases) && Object.values(s.fases).every(f => objeto(f) && numero(f.vitorias) && numero(f.estrelas));
}
export interface Leitura { dados: Dados | null; ruim: string | null; caso: '' | 'copia' | 'jogo' | 'perdido' } // ruim: o texto original, para guardar à parte. copia = tudo veio da cópia; jogo = só um lugar veio; perdido = um lugar ficou vazio
const abre = (t: string | null): Dados | null => { try { const d = JSON.parse(t ?? 'null') as Dados | null; return d && objeto(d) && Array.isArray(d.slots) ? d : null; } catch { return null; } };
export function leitura(cru: string | null, copia: string | null): Leitura {
  const d = abre(cru), c = abre(copia); if (!d) return { dados: c && { ...c, slots: c.slots.map(s => s && saudavel(s) ? s : null) }, ruim: cru, caso: cru === null ? '' : c ? 'copia' : 'perdido' };
  let caso: Leitura['caso'] = ''; const slots = d.slots.map((s, i) => { if (!s || saudavel(s)) return s; const b = c?.slots[i]; if (b && saudavel(b) && (c!.v ?? 1) === (d.v ?? 1) && c!.esquema === d.esquema) { caso ||= 'jogo'; return b; } caso = 'perdido'; return null; });
  if (!caso) return { dados: d, ruim: null, caso }; return { dados: { ...d, slots, active: slots[d.active] ? d.active : slots.findIndex(Boolean) }, ruim: cru, caso };
}
