import { STEP, type Game } from '../game';
import type { Obs } from '../level';
import { ALVO, Maos, caindo, dado, travar, type Fabrica, type Perfil } from '../balanco';
import { regraDaEdicao, type Edicao } from './edicoes';
import { Gerador2 } from './gerador2';
import { Gerador, type Opcoes } from './gerador';
export { CATALOGO, ESTREIAS, ficha } from './catalogo';
export { EXPANSAO } from './expansao';
export { CATALOGO_2, ESTREIAS_2, GRANDES, NOVOS } from './catalogo2';
export { NOMES, EDICAO_2, ESTILO_2, Gerador2, PAPEIS_DE, folga2 } from './gerador2';
// Joga o modo sem fim sem tela, com os mesmos jogadores simulados da campanha. Só carrega nas ferramentas.
export interface CorridaSemFim { fim: string; causa: string; metros: number; pontos: number; tempo: number; combo: number; erros: number; notas: number[]; peca: string; trecho: string; flowMaximo: number; manobras: Record<string, number>; pecas: Record<string, [number, number]>; ger: Gerador | Gerador2; g: Game }
export interface Limite { segundos?: number; metros?: number; flow?: number; aCada?: (g: Game, k: number) => void; borracha?: false; edicao?: Edicao }
export function correr(G: Fabrica, pf: Perfil, semente: string | number, sorte: number, lim: Limite = {}, o: Opcoes = {}, guarda = false): CorridaSemFim {
  const novo = (lim.edicao ?? 1) !== 1, ger = novo ? new Gerador2(semente, o) : new Gerador(semente, o); ger.guarda = guarda; const g = new G(false, false, { percurso: '', regra: regraDaEdicao(lim.edicao ?? 1), fonte: ger, borracha: lim.borracha }), p = g.p, r = dado(sorte); if (lim.flow !== undefined) travar(g, lim.flow);
  const maos = novo ? new Maos(pf, sorte, d => g.swipe(d)) : null; // grampo, descida e paredes pedem um segundo gesto
  let alvo: Obs | null = null, tira = 0, falta = false, errado = false, feito = false, parado = 0, tG = -9, prox = 0, dirA = '', eA = 0, queda = 0, pend = 0, ultima = ''; const pecas: Record<string, [number, number]> = {}, S = (lim.segundos ?? 3600) / STEP, M = (lim.metros ?? 1e9) * 60;
  for (let k = 0; k < S && !g.over && p.base + p.x < M; k++) {
    const obs = p.nextObs(), agora = k * STEP, e = g.errors;
    if (obs !== alvo) { alvo = obs; if (obs) { const cansa = g.errors > eA ? pf.susto : 1; eA = g.errors; const d = obs.kind === 'b' || obs.kind === 'd' ? 'down' : 'up', dt = agora + Math.min(3, Math.max(0, p.timeTo(obs))) - tG, c = Math.max(0, Math.min(1, (1.2 - dt) / .6)); tira = pf.vies + r.n() * pf.ruido * cansa * (1 + c * (.5 + (d !== dirA ? .15 : 0))); falta = r.u() < pf.esquece; errado = r.u() < pf.troca; feito = false; (pecas[obs.tipo] ??= [0, 0])[0]++; ultima = obs.tipo; } }
    if (obs?.pista && p.naPista) { if (p.imp.t < STEP * 1.5) prox = agora + pf.reacao + .3; if (!feito && agora >= prox && p.timeTo(obs) > ALVO.g + tira + .11) { g.swipe('right'); prox = agora + Math.max(.06, (1 + .2 * r.n()) / (pf.taxa ?? 4.5)); } } if (p.st === 'air' && p.move === 'longleap' && p.vy < -450 && (g.level.floors[p.fi + 1]?.y ?? 0) < p.floor.y - 100 && p.rollAge < 0) g.swipe('down');
    if (obs && !feito && !falta) {
      if (obs.kind === 'd') { if (caindo(g, obs) < ALVO.d + tira) { feito = true; tG = agora; dirA = 'down'; g.swipe(errado ? 'up' : 'down'); } }
      else if (p.st !== 'wall' && p.st !== 'slam' && p.st !== 'balanco' && !p.tt && p.timeTo(obs) < Math.max(.005, (ALVO[obs.tipo] ?? ALVO[obs.kind]) + tira)) { feito = true; tG = agora; dirA = obs.kind === 'b' ? 'down' : 'up'; g.swipe((obs.kind === 'b') !== errado ? 'down' : 'up'); }
    }
    maos?.passo(g); const demora = () => Math.max(.15, pf.reacao * (1 + .3 * r.n()));
    if (p.st === 'wall') { if (parado <= 0) parado = demora(); if (p.t > parado) { g.swipe('up'); parado = 0; } }
    if (p.st === 'fall' && p.chance) { if (!queda) queda = demora(); if ((queda -= STEP) <= 0) { queda = 9; g.swipe('up'); } } else queda = 0;
    if (p.st === 'hang') { if (!pend) pend = demora(); if (p.t > pend) { pend = 9; g.swipe('up'); } } else pend = 0;
    g.update(STEP); if (g.errors > e && ultima) pecas[ultima][1]++; lim.aCada?.(g, k);
  }
  const m = Math.floor((p.base + p.x) / 60); let trecho = ''; for (const q of ger.feitos) if (q.metro <= m) trecho = q.id;
  return { fim: g.over || 'tempo', causa: g.over === 'fell' ? g.p.cedeu ? 'papel' : 'buraco' : g.over === 'caught' ? 'borracha' : '', metros: m, pontos: g.score, tempo: g.tempo, combo: g.best, erros: g.errors, notas: [...g.notas], peca: ultima, trecho, flowMaximo: g.flowMaximo, manobras: { ...g.manobras } as Record<string, number>, pecas, ger, g };
}
export const ROBO: Perfil = { nome: 'robô', ruido: 0, vies: 0, esquece: 0, troca: 0, susto: 1, reacao: .3 };
