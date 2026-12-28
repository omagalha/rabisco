import type { Game } from '../game';
import type { Obs } from '../level';
import type { TipoId } from '../obstaculos';
import type { Renderer } from '../render';
import type { Ramo } from '../rotas';
import { bifurcacoes, ehObstaculo, frente, largura, tipoDe, type Projeto } from './modelo';
import type { Nivel } from './exame';
// Liga cada obstáculo do jogo à peça que o autor pôs, para os marcadores do teste, o diagnóstico e o treino
export interface Marco { id: number; n: number; x: number; x0: number; x1: number; tipo: TipoId; b: number; ramo: Ramo | null } // x = onde a peça começa; x0 = onde o obstáculo começa
export function marcos(P: Projeto): Marco[] {
  const L: Marco[] = []; let n = 0; for (const p of P.trilha.pecas) { if (ehObstaculo(p)) L.push({ id: p.id, n: ++n, x: p.x, x0: p.x + frente(p.t), x1: p.x + largura(p), tipo: tipoDe(p.t)!.id, b: -1, ramo: null }); else if (p.ramos) { const b = bifurcacoes(P).indexOf(p), k = n; let mais = 0; for (const r of p.ramos) { let i = k; for (const q of r.trilha.pecas) if (ehObstaculo(q)) L.push({ id: q.id, n: ++i, x: p.x + q.x, x0: p.x + q.x + frente(q.t), x1: p.x + q.x + largura(q), tipo: tipoDe(q.t)!.id, b, ramo: r.ramo }); mais = Math.max(mais, i - k); } n = k + mais; } } return L;
}
export const qual = (L: readonly Marco[], x: number, tipo: TipoId | null, rota: readonly string[]) => L.find(m => Math.abs(m.x0 - x) < 3 && (!tipo || m.tipo === tipo) && (m.ramo === null || !rota.length || rota[m.b] === m.ramo)) ?? null;
// Um número em cima de cada peça: vermelho quando há problema, riscado quando bateu
export function etiquetas(P: Projeto, niveis: ReadonlyMap<number, Nivel>, rota: readonly string[] = []): Renderer['etiquetas'] {
  const L = marcos(P), de = new WeakMap<Obs, Marco | null>(); return (g, gm: Game, t, a, b) => {
    const feitas = gm.level.rotas?.feitas ?? rota; g.save(); g.textAlign = 'center'; g.font = "24px 'Caveat Brush'"; for (const o of gm.level.obs) { if (o.x1 < a - 60 || o.x0 > b + 60) continue; let m = de.get(o); if (m === undefined) de.set(o, m = qual(L, o.x0 + gm.base, o.tipo, feitas)); if (!m) continue;
      const x = (o.x0 + o.x1) / 2, y = -o.y - (o.kind === 'b' ? 30 : Math.max(60, o.kind === 'w' || o.kind === 'h' ? o.h + 62 : 60)), q = niveis.get(m.id), cor = q === 'erro' || o.hit ? t.accent : t.ink; g.globalAlpha = o.done && !o.hit ? .35 : .9; g.lineWidth = 3; g.strokeStyle = cor; g.fillStyle = t.paper; g.beginPath(); g.ellipse(x, y - 8, 20, 17, -.1, 0, 7); g.fill(); g.stroke(); g.fillStyle = cor; g.fillText(String(m.n), x, y); if (o.hit) { g.beginPath(); g.moveTo(x - 24, y + 8); g.lineTo(x + 24, y - 24); g.stroke(); } } g.restore(); };
}
