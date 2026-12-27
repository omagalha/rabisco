// O que servidor e aparelho dividem: a mesma pista, a mesma física do jogo e a mesma ordem de aplicar gestos. Nada daqui conhece a rede.
import { buscaFase, pista } from '../../src/conteudo';
import { Game, STEP } from '../../src/game';
import { ATUAL, cria, regraDaEdicao } from '../../src/infinito/edicoes';
import type { Pista } from '../../src/level';
export { Game, STEP }; export { Maos } from '../../src/balanco'; export { ESTADOS } from '../../src/replay/estados';
import type { Dir } from '../../src/input'; export const DIRS: Dir[] = ['up', 'down', 'right'];
export type Lance = [passo: number, dir: number]; // o gesto entra antes do passo indicado
export const RITMO = 120, FOLGA = 36, ATRASO = 180, ESPERA = 10; // passos por segundo · quanto o aparelho pode estar adiantado (0,3 s) · e atrasado, ligado (1,5 s) · segundos para voltar
export async function monta(nome: string): Promise<Pista | null> {
  if (nome.startsWith('s:')) return /^s:[\w-]{4,40}$/.test(nome) ? { percurso: '', regra: regraDaEdicao(ATUAL), fonte: cria(ATUAL, nome.slice(2)) } : null;
  const f = await buscaFase(nome).catch(() => null); return f ? pista(f) : null;
}
// Um corredor por pessoa: anda até um passo, com os gestos no lugar certo
export class Corredor {
  g: Game; gestos = 0;
  constructor(p: Pista) { this.g = new Game(false, false, p); }
  ate(passo: number, L: Lance[]) { const g = this.g; let i = 0; while (g.passos < passo && !g.over) { while (i < L.length && L[i][0] <= g.passos) { g.swipe(DIRS[L[i++][1]]); this.gestos++; } g.update(STEP); if (!(g.passos % 240)) g.limpa(); } }
  get r() { const g = this.g; return { fim: g.over || '', passos: g.passos, pontos: g.score, erros: g.errors, x: g.percorrido, y: g.p.y }; }
}
