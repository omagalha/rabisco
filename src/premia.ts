import { avaliarConquistas, conquista, doFuturo, resumo, type Corrida } from './conquistas';
import { comTudo } from './infinito/temporadas';
import type { Save } from './save';
// Liga o motor das conquistas ao jogo salvo. Quem chama grava depois.
// Sem corrida: reconhece o que o salvamento já prova (vitórias, estrelas, recordes, acumulados). Com corrida: também as que dependem dela.
export function premia(s: Save, corrida?: Corrida): string[] {
  if (doFuturo(s.conquistas)) return []; // salvo por uma versão mais nova do jogo: não mexe
  try { const a = avaliarConquistas(comTudo(s), corrida); if (a.alterou) s.conquistas = a.estado; return a.novas; } catch (e) { console.error('conquistas', e); return []; } // nunca impede a corrida de ser guardada
}
export function saldoAlbum(s: Save | null) { try { return resumo(s?.conquistas); } catch { return { ...resumo(), novas: 0 }; } }
// Deixa de ser novidade quando a página dela é vista
export function viu(s: Save, ids: readonly string[]): boolean { const n = s.conquistas?.novas; if (!n || doFuturo(s.conquistas)) return false; const r = n.filter(i => !ids.includes(i)); if (r.length === n.length) return false; if (r.length) s.conquistas!.novas = r; else delete s.conquistas!.novas; return true; }
const PESO = { comum: 0, incomum: 1, rara: 2, epica: 3, lendaria: 4 };
export const maisRaras = (ids: readonly string[]) => ids.map(i => conquista(i)!).filter(Boolean).sort((a, b) => PESO[b.raridade] - PESO[a.raridade] || +b.oculta - +a.oculta);
