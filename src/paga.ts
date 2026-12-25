import { acerta, nomeDaFase, paga, type Devido } from './economia/devidos';
import { credita, doFuturo, marcaPremiada, maisUma, normaliza, somaDoDia, type Economia } from './economia/carteira';
import { rende, valeu, type Linha } from './economia/ganhos';
import { nivelDe, type Nivel } from './economia/niveis';
import type { Dia } from './desafios/datas';
import type { Feito } from './desafios/tipos';
import type { Move } from './parkour';
import { agora } from './relogio';
import type { Save } from './save';
// Liga a economia ao jogo salvo e ao que a corrida devolve. Quem chama grava depois, junto com as marcas: se a gravação não acontecer, nada aconteceu.
const lidos = new WeakMap<object, true>();
// A carteira deste jogo salvo. null: salvo por uma versão mais nova do jogo, ninguém mexe
export function economia(s: Save, t = agora()): Economia | null {
  if (doFuturo(s.economia)) return null; if (s.economia && lidos.has(s.economia)) return s.economia;
  const primeira = !s.economia; let e: Economia; try { e = normaliza(s.economia); const l = acerta(s, e, t, primeira); if (l.length) e.acerto = { quando: t, linhas: l }; } catch (x) { console.error('economia', x); return null; } // nunca impede o jogo de abrir
  s.economia = e; lidos.set(e, true); return e;
}
export interface Corrida { id: string; modo: Feito['modo']; fase?: string; dia: Dia; concluiu: boolean; largou?: boolean; primeira?: boolean; limpo: number; antes?: number; r: { metros: number; tempo: number; pontos: number; precisao: number | null; erros: number; combo: number; notas: readonly number[]; flowMaximo: number; manobras: Partial<Record<Move, number>> } } // antes: a marca pessoal antes desta corrida (pontos na fase, metros no sem fim)
export interface Recibo { grafite: number; xp: number; linhas: Linha[]; premios: Devido[]; valeu: boolean; antes: Nivel; depois: Nivel; saldo: number }
// Fim de uma corrida. Chame depois de atualizar marcas, desafios e conquistas. Quem larga no meio não recebe pela corrida, só pelos prêmios que ela completou
export function recebe(s: Save, q: Corrida, t = agora()): Recibo | null {
  const e = economia(s, t); if (!e) return null; const antes = nivelDe(e.xp), g0 = e.ganho, x0 = e.xp, r = q.r, acertos = r.notas[1] + r.notas[2] + r.notas[3]; let linhas: Linha[] = [], ok = false;
  try {
    if (q.modo === 'dia') somaDoDia(e, r.metros, r.tempo, q.largou ? 0 : 1);
    if (!q.largou && valeu({ metros: r.metros, acertos, tempo: r.tempo })) {
      const inf = q.modo === 'infinito', vencida = q.modo === 'dia' ? !!s.desafios?.corridas[q.dia]?.chegadas : !inf && (s.fases[q.fase ?? '']?.vitorias ?? 0) > 0, vez = inf || !vencida || q.primeira ? 1 : maisUma(e, q.dia, q.modo === 'dia' ? 'dia' : q.fase ?? ''), base = inf ? Math.max(q.antes ?? 0, e.marca) : q.antes ?? 0, agora_ = inf ? r.metros : r.pontos;
      const c = rende({ modo: q.modo, concluiu: q.concluiu, primeira: !!q.primeira, metros: r.metros, tempo: r.tempo, acertos, perfeitos: r.notas[3], precisao: r.precisao ?? 0, combo: r.combo, flow: r.flowMaximo, erros: r.erros, limpo: q.limpo, variedade: Object.values(r.manobras).filter(n => n! > 0).length, recorde: base > 0 && agora_ > base ? agora_ / base - 1 : 0, vez });
      if (credita(e, { chaves: [`partida/${q.id}`], origem: 'corrida', grafite: c.grafite, xp: c.xp, ref: q.modo === 'campanha' ? q.fase! : q.modo, quando: t })) { linhas = c.linhas; ok = true; } if (inf) marcaPremiada(e, r.metros);
    }
    const premios = paga(s, e, t); return { grafite: e.ganho - g0, xp: e.xp - x0, linhas, premios, valeu: ok, antes, depois: nivelDe(e.xp), saldo: e.saldo };
  } catch (x) { console.error('economia', x); return null; } // nunca impede a corrida de ser guardada
}
export const saldoDe = (s: Save | null) => { const e = s?.economia; return e && !doFuturo(e) ? { grafite: e.saldo, ...nivelDe(e.xp), acerto: e.acerto && !e.acerto.visto ? e.acerto : null } : null; };
export const refDe = (ref: string) => ref === 'infinito' ? 'Sem Última Página' : ref === 'dia' ? 'Corrida do Dia' : nomeDaFase(ref);
