import { agora } from './relogio';
import { EVENTO_TESTE, vigente } from './desafios/eventos';
import { anota, doFuturo, normaliza, registraDia, renova, type Saldo } from './desafios/motor';
import type { Dia } from './desafios/datas';
import type { EstadoDesafios, Feito, Perfil } from './desafios/tipos';
import { MUNDOS, mundoAberto } from './conteudo';
import { personagens } from './estojo';
import { PRESETS, presetOf } from './skin-presets';
import type { FimSemFim } from './infinito/registro';
import { tudoSemFim } from './infinito/temporadas';
import type { ResultadoCorrida } from './resultado';
import type { Save } from './save';
import { PADRAO, type Skin } from './skins';
import { eventoPedido } from './relogio';
// Liga os desafios ao jogo salvo e ao que a corrida devolve. Quem chama grava depois.
EVENTO_TESTE.id = eventoPedido;
export const perfilDe = (s: Save): Perfil => { const f = Object.values(s.fases); return { fases: f.filter(q => q.vitorias > 0).length, tres: f.filter(q => q.vitorias > 0 && q.estrelas >= 3).length, cadernos: MUNDOS.filter(m => mundoAberto(m, s.fases)).length, alcance: tudoSemFim(s)?.distancia ?? 0, ...gente(s) }; };
const gente = (s: Save) => { const l = personagens(s); return { pessoas: l.length, grupos: [...new Set(l.map(i => PRESETS.find(p => p.id === i.id)?.grupo ?? ''))] }; };
// O estado de hoje, já renovado. null: salvo por uma versão mais nova do jogo, ninguém mexe
const lidos = new WeakMap<object, true>();
export function emDia(s: Save): { e: EstadoDesafios; dia: Dia } | null {
  if (doFuturo(s.desafios)) return null; if (!s.desafios || !lidos.has(s.desafios)) { s.desafios = normaliza(s.desafios); lidos.set(s.desafios, true); } // confere o que veio do armazenamento uma vez só
  return { e: s.desafios, dia: renova(s.desafios, perfilDe(s), agora()) };
}
const mesma = (a: Skin, b: Skin) => a.acc === b.acc && a.cor === b.cor && a.traco === b.traco;
const quem = (k: Skin | null): [string, string] => { const p = k && presetOf(k); return p ? [p.id, p.grupo] : !k || (!k.preset && mesma(k, PADRAO)) ? ['rabisco', 'original'] : [`proprio-${k.acc}-${k.cor}-${k.traco}`, 'proprio']; };
export interface Fim { modo: Feito['modo']; dia: Dia; fase?: string; concluiu: boolean; largou?: boolean; estrelas?: number; r: Pick<ResultadoCorrida | FimSemFim, 'metros' | 'tempo' | 'pontos' | 'precisao' | 'erros' | 'combo' | 'flowMaximo' | 'notas' | 'resgates' | 'fugas' | 'manobras'> & { pct?: number }; sequencia: number; limpo: number; skin: Skin | null }
export function desafia(s: Save, q: Fim): Saldo | null {
  const h = emDiaDe(s, q.dia); if (!h) return null; const { r } = q, [pessoa, grupo] = quem(q.skin), t = agora(); let marca: Saldo['marca'];
  if (q.modo === 'dia' && !q.largou) marca = registraDia(h, q.dia, { concluiu: q.concluiu, pontos: r.pontos, tempo: r.tempo, precisao: r.precisao ?? 0, combo: r.combo, pct: r.pct ?? 0, erros: r.erros, perfeitos: r.notas[3] }, t);
  const saldo = anota(h, { modo: q.modo, fase: q.fase, concluiu: q.concluiu, largou: q.largou, estrelas: q.estrelas ?? 0, dia: q.dia, metros: r.metros, tempo: r.tempo, pontos: r.pontos, precisao: r.precisao ?? 0, erros: r.erros, combo: r.combo, flow: r.flowMaximo, sequencia: q.sequencia, perfeitos: r.notas[3], otimos: r.notas[2], acertos: r.notas[1] + r.notas[2] + r.notas[3], resgates: r.resgates, fugas: r.fugas, limpo: q.limpo, manobras: r.manobras, pessoa, grupo, diarias: 0 }, t);
  emDia(s); return { ...saldo, marca }; // só agora o dia pode virar
}
// O estado como estava quando a corrida começou, sem virar o dia
function emDiaDe(s: Save, dia: Dia) { if (doFuturo(s.desafios)) return null; if (!s.desafios?.visto || !lidos.has(s.desafios) || s.desafios.visto < dia) emDia(s); return s.desafios!; }
export const faltamHoje = (s: Save) => { const h = emDia(s); return h ? { feitos: h.e.hoje.itens.filter(i => i.feito).length, total: h.e.hoje.itens.length, evento: vigente(h.dia)?.evento ?? null } : null; };
