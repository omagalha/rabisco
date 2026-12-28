import { buscaFase, pista } from '../src/conteudo';
import { Game, STEP } from '../src/game';
import { ALVO } from '../src/balanco';
import { ATUAL, cria, pistaSemFim, regraDaEdicao } from '../src/infinito/edicoes';
import { pistaDoDia, receita } from '../src/desafios/percurso';
import type { Dia } from '../src/desafios/datas';
import type { Pista } from '../src/level';
import { precisao } from '../src/medidas';
import { decodifica, type Desafio } from '../src/replay/desafio';
import { CorridaInvalida, type Gesto } from '../src/replay/formato';
import { digere, impressao } from '../src/replay/identidade';
// O conferente: refaz no servidor a corrida que o aparelho mandou, com a mesma física do jogo, e só acredita no que sair daqui.
// Não conhece banco, rede nem conta: recebe um código (o mesmo do desafio por link) e devolve o resultado ou o motivo da recusa.
export const TETO = { letras: 24000, passos: 30 * 60 * 120, porSegundo: 22, seguidos: 14 }; // meia hora de corrida; mais que 22 gestos em um segundo nenhum dedo faz
export const ARRASTO = 5; // metros. Medido: de 1 para trás a 3 para a frente
export type Recusa = 'ilegivel' | 'versao' | 'modo' | 'pista' | 'aula' | 'longa' | 'frequencia' | 'adulterada' | 'nao_terminou';
export interface Lida { d: Desafio; semente?: string; dia?: string }
export interface Conferida { modo: 'infinito' | 'dia' | 'campanha'; pista: string; fisica: number; digital: string; r: { passos: number; pontos: number; metros: number; precisao: number; erros: number; combo: number; fim: string }; sinais: Record<string, number>; suspeita: boolean; rota?: string; fragmentos?: string[] } // rota e fragmentos: só nas pistas com bifurcação, e saem da corrida refeita, nunca do que foi declarado
export class Recusada extends Error { constructor(readonly motivo: Recusa) { super(motivo); } }
const nao = (m: Recusa): never => { throw new Recusada(m); };
// Barato: lê, confere tamanho, modo e ritmo dos gestos. Nada é simulado ainda
export function le(codigo: unknown): Lida {
  if (typeof codigo !== 'string' || codigo.length > TETO.letras || !/^[\w-]+$/.test(codigo)) return nao('ilegivel'); let d!: Desafio; try { d = decodifica(codigo); } catch (e) { if (e instanceof CorridaInvalida) nao(e.motivo === 'futuro' ? 'versao' : 'ilegivel'); nao('ilegivel'); }
  const m = d.meta, L = d.gestos.filter(g => g[1] !== 'retoma'); if (m.aula || L.some(g => g[1] === 'sem-aula')) nao('aula'); if (m.passos > TETO.passos) nao('longa'); if (m.extra) nao('modo'); if (m.r.fim === 'parou' && m.modo !== 'infinito' || m.modo !== 'infinito' && m.r.fim !== 'win') nao('nao_terminou');
  for (let i = TETO.porSegundo; i < L.length; i++) if (L[i][0] - L[i - TETO.porSegundo][0] < 120) nao('frequencia'); let juntos = 0; for (let i = 1; i < L.length; i++) { juntos = L[i][0] === L[i - 1][0] ? juntos + 1 : 0; if (juntos > TETO.seguidos) nao('frequencia'); }
  return { d, semente: m.semente, dia: m.dia };
}
// A pista é montada com o que o servidor sabe: do pedido só se usa o nome dela
async function monta(d: Desafio): Promise<{ p: Pista; id: string; fisica: number }> {
  const m = d.meta; if (m.modo === 'campanha') { const f = await buscaFase(m.fase!); if (!f) return nao('pista'); const p = pista(f); return { p, id: impressao('campanha', p), fisica: p.regra ?? 1 }; }
  if (m.modo === 'dia') { if (!/^\d{4}-\d\d-\d\d$/.test(m.dia!)) nao('pista'); const q = receita(m.dia as Dia); return { p: pistaDoDia(q), id: impressao('dia', { percurso: '' }, { semente: q.semente }), fisica: 1 }; }
  if (!/^[\w-]{4,40}$/.test(m.semente!)) nao('pista'); return { p: { percurso: '', regra: regraDaEdicao(ATUAL), fonte: cria(ATUAL, m.semente!) }, id: pistaSemFim(ATUAL, m.semente!), fisica: regraDaEdicao(ATUAL) };
}
const desvio = (l: number[]) => { const m = l.reduce((a, b) => a + b, 0) / l.length; return Math.sqrt(l.reduce((a, b) => a + (b - m) ** 2, 0) / l.length); };
export async function confere({ d }: Lida): Promise<Conferida> {
  const m = d.meta, { p, id, fisica } = await monta(d); if (m.pista !== id) nao(m.modo === 'infinito' && !m.pista.startsWith(`s${ATUAL}:`) ? 'versao' : 'pista'); if (m.fisica !== fisica) nao('versao');
  const g = new Game(false, false, p), G = d.gestos; g.cala(); let i = 0; const tempos: number[] = []; let ultimo: object | null = null;
  while (g.passos < m.passos && !g.over) {
    while (i < G.length && G[i][0] <= g.passos) { const q: Gesto = G[i++][1]; if (q === 'retoma') { g.retoma(); continue; } if (q === 'up' || q === 'down') { const o = g.p.nextObs(); if (o && o !== ultimo && g.p.st === 'run' && (o.kind === 'h' || o.kind === 'b') && (q === 'down') === (o.kind === 'b')) { ultimo = o; tempos.push(g.p.timeTo(o) - (ALVO[o.tipo] ?? ALVO[o.kind])); } } g.swipe(q as 'up'); }
    g.update(STEP); if (!(g.passos % 240)) g.limpa();
  }
  // A distância declarada é medida no fim da cena da queda, com o corpo ainda andando: pode diferir um pouco da daqui. A que vale é a daqui, no instante da queda
  const r = m.r, fim = g.over || 'parou', metros = Math.max(0, Math.floor((g.infinito ? g.percorrido : Math.min(g.p.x, g.level.end)) / 60)), pr = precisao(g.notas, g.errors);
  if (g.passos !== m.passos || i !== G.length || fim !== r.fim || g.score !== r.pontos || g.errors !== r.erros || g.best !== r.combo || Math.abs(r.metros - metros) > ARRASTO || g.notas.some((v, k) => v !== r.notas[k])) nao('adulterada'); if (m.modo !== 'infinito' && fim !== 'win') nao('nao_terminou');
  // Sinais de robô: não provam nada, só separam para alguém olhar. Um dedo varia uns 20 a 60 ms de um obstáculo para o outro
  const sinais: Record<string, number> = { gestos: G.length, amostras: tempos.length, variacao: tempos.length ? Math.round(desvio(tempos) * 10000) / 10 : 0, pausas: G.filter(q => q[1] === 'retoma').length }, suspeita = tempos.length >= 12 && sinais.variacao < 7;
  return { modo: m.modo, pista: id, fisica, digital: digital(id, G), r: { passos: g.passos, pontos: g.score, metros, precisao: pr ?? 0, erros: g.errors, combo: g.best, fim }, sinais, suspeita, ...(g.level.rotas ? { rota: g.rota, fragmentos: [...g.level.rotas.achados] } : {}) };
}
export const digital = (pista: string, G: Desafio['gestos']) => { const t = pista + '|' + G.filter(q => q[1] !== 'retoma').map(q => q[0] + q[1][0]).join(); return digere(t) + digere([...t].reverse().join('')); };
// Mesma corrida com retoques: a mesma sequência de gestos, quase nos mesmos instantes. Duas pessoas diferentes ficam longe disso
export function parecida(a: Desafio['gestos'], codigos: readonly string[]): number {
  let menor = Infinity; const A = a.filter(q => q[1] !== 'retoma'); if (A.length < 8) return menor;
  for (const c of codigos) { let B: Desafio['gestos']; try { B = decodifica(c).gestos.filter(q => q[1] !== 'retoma'); } catch { continue; } const n = Math.min(A.length, B.length); if (n < 8) continue; let j = 0, iguais = 0, soma = 0; for (const [t, q] of A) { while (j < B.length && B[j][0] < t - 12) j++; for (let k = j; k < B.length && B[k][0] <= t + 12; k++) if (B[k][1] === q) { iguais++; soma += Math.abs(B[k][0] - t); break; } } if (iguais >= .95 * A.length) menor = Math.min(menor, soma / iguais); }
  return menor;
}
export const COPIA = 2.5; // passos de diferença média (cerca de 20 ms): abaixo disso, vai para revisão
