// O que falta subir. Cada item é de uma conta e de um jogo, e só diz "este jogo mudou": o conteúdo é sempre o jogo salvo do momento, então nada envelhece aqui nem é aplicado duas vezes.
// Contas puras; quem guarda e quem envia é sincronia.ts. Perder esta lista não perde progresso: a etiqueta de cada jogo diz o que já subiu, e a lista se refaz.
export interface Pendente { dono: string; jogo: string; desde: number; tentativas: number; proxima: number; parada?: 'conflito' | 'sumiu' | 'erro'; recado?: string } // parada: espera uma decisão do jogador, e não outra tentativa
export type Fila = readonly Pendente[];
export const ESPERAS = [5e3, 15e3, 6e4, 3e5, 9e5], CANSA = 6, CABEM = 24;
export const acha = (f: Fila, dono: string, jogo: string) => f.find(p => p.dono === dono && p.jogo === jogo) ?? null;
export const tira = (f: Fila, dono: string, jogo: string): Fila => f.some(p => p.dono === dono && p.jogo === jogo) ? f.filter(p => p.dono !== dono || p.jogo !== jogo) : f;
const troca = (f: Fila, n: Pendente): Fila => f.map(p => p.dono === n.dono && p.jogo === n.jogo ? n : p);
export const anota = (f: Fila, dono: string, jogo: string, t: number): Fila => { const p = acha(f, dono, jogo); return !p ? [...f, { dono, jogo, desde: t, tentativas: 0, proxima: 0 }].slice(-CABEM) : cansou(p) && !p.parada && t >= p.proxima ? troca(f, { ...p, tentativas: CANSA - 1 }) : f; }; // ele jogou de novo muito depois da última falha: vale mais uma tentativa
// Sem resposta: tenta de novo cada vez mais tarde, com um pouco de sorteio para os aparelhos não voltarem todos juntos. Depois de seis, para de insistir sozinho
export function falhou(f: Fila, dono: string, jogo: string, t: number, sorte: number): Fila { const p = acha(f, dono, jogo); if (!p) return f; const n = p.tentativas + 1; return troca(f, { ...p, tentativas: n, proxima: t + Math.round(ESPERAS[Math.min(n, ESPERAS.length) - 1] * (1 + .3 * sorte)) }); }
export function para(f: Fila, dono: string, jogo: string, parada: NonNullable<Pendente['parada']>, recado = ''): Fila { const p = acha(f, dono, jogo); return p ? troca(f, { ...p, parada, recado }) : f; }
export const cansou = (p: Pendente) => p.tentativas >= CANSA;
export const pode = (p: Pendente, t: number) => !p.parada && t >= p.proxima;
// A internet voltou, o jogo foi reaberto ou o jogador pediu. inteira: esquece as falhas; senão, uma tentativa só, e conflito continua esperando a decisão
export const acorda = (f: Fila, dono: string, inteira: boolean): Fila => f.map(p => p.dono !== dono || p.parada && p.parada !== 'erro' && !inteira ? p : { dono, jogo: p.jogo, desde: p.desde, tentativas: inteira ? 0 : Math.min(p.tentativas, CANSA - 1), proxima: 0 });
// Quando vale tentar de novo sozinho. null = nada a fazer até algo mudar
export function quando(f: Fila, dono: string, t: number): number | null { const l = f.filter(p => p.dono === dono && !p.parada && !cansou(p)); return l.length ? Math.max(0, Math.min(...l.map(p => p.proxima)) - t) : null; }
export function le(t: string | null): Fila {
  try { const l = JSON.parse(t ?? '[]') as Pendente[]; return Array.isArray(l) ? l.filter(p => p && typeof p.dono === 'string' && typeof p.jogo === 'string' && [p.desde, p.tentativas, p.proxima].every(Number.isFinite)).slice(-CABEM) : []; } catch { return []; }
}
