// O que servidor e aparelho dividem: a mesma pista, a mesma física do jogo e a mesma ordem de aplicar gestos. Nada daqui conhece a rede.
import { buscaFase, pista } from '../conteudo';
import { Game, STEP } from '../game';
import { ATUAL, cria, papeisDe, regraDaEdicao } from '../infinito/edicoes';
import type { Dir } from '../input';
import type { Pista } from '../level';
import { FISICA } from '../replay/identidade';
export { Game, STEP };
export type Modo = 'corrida' | 'sobrevivencia'; // corrida: uma fase, vence quem chega primeiro. sobrevivencia: o modo sem fim, vence quem for mais longe
export const DIRS: readonly Dir[] = ['up', 'down', 'right'];
export type Lance = [passo: number, dir: number]; // o gesto entra antes do passo indicado
export const RITMO = 120, FOLGA = 36, ATRASO = 180; // passos por segundo · quanto o aparelho pode estar adiantado (0,3 s) · e atrasado (1,5 s)
export const MOTOR = `f${FISICA}.s${ATUAL}`; // aparelho e servidor precisam ter a mesma física e o mesmo gerador
export const FASE = /^caderno-\d{1,2}-fase-\d\d$/, SEMENTE = /^s:[\w-]{4,40}$/;
export async function monta(nome: string): Promise<Pista | null> {
  if (SEMENTE.test(nome)) return { percurso: '', regra: regraDaEdicao(ATUAL), fonte: cria(ATUAL, nome.slice(2)), temas: papeisDe(ATUAL, nome.slice(2)) };
  if (!FASE.test(nome)) return null; const f = await buscaFase(nome).catch(() => null); return f ? pista(f) : null;
}
// Um corredor por pessoa: anda até um passo, com os gestos no lugar certo
export class Corredor {
  g: Game; private solta: () => void;
  constructor(p: Pista) { this.g = new Game(false, false, p); this.solta = this.g.cala(); }
  ate(passo: number, L: readonly Lance[]) { const g = this.g; let i = 0; while (g.passos < passo && !g.over) { while (i < L.length && L[i][0] <= g.passos) g.swipe(DIRS[L[i++][1]]); g.update(STEP); if (!(g.passos % 240)) g.limpa(); } }
  get r() { const g = this.g; return { fim: g.over || '', passos: g.passos, pontos: g.score, erros: g.errors, x: g.percorrido, y: g.p.y }; }
  fecha() { this.solta(); }
}
