import type { Kind } from './obstaculos';
import type { Causa } from './physics';
import type { Nota } from './flow';
import type { Move } from './parkour';
// Acontecimentos da corrida. O motor avisa e não sabe quem escuta: conquistas, estatísticas e desafios se ligam aqui com ouvir().
// Um perfeito é { t: 'manobra', nota: 3 }; o Flow Máximo é { t: 'flow', estagio: 4 }. A tela inicial (demo) não avisa nada.
export type Ato =
  | { t: 'inicio'; fase: string; modo: string }
  | { t: 'manobra'; manobra: Move; nota: Nota; obstaculo: Kind; combo: number }
  | { t: 'flow'; estagio: number }
  | { t: 'colisao'; causa: Causa }
  | { t: 'escorregou' } | { t: 'agarrou' } | { t: 'resgate' }   // saiu da borda, segurou, subiu de volta
  | { t: 'critico' } | { t: 'fuga' }                            // a borracha encostou; ele escapou do bote
  | { t: 'fim'; fim: 'win' | 'caught' | 'fell'; tempo: number }
  | { t: 'recorde'; fase: string; pontos: number }
  // Só no modo sem fim: passou por um marco (500, 1000, 2000…), entrou numa faixa de dificuldade, bateu o próprio recorde de distância
  | { t: 'marco'; metros: number } | { t: 'faixa'; faixa: number } | { t: 'distancia'; metros: number };
const OUVINTES = new Set<(a: Ato) => void>();
export function ouvir(f: (a: Ato) => void) { OUVINTES.add(f); return () => { OUVINTES.delete(f); }; }
export function avisa(a: Ato) { for (const f of OUVINTES) try { f(a); } catch (e) { console.error('ouvinte falhou em', a.t, e); } } // quem escuta nunca derruba a corrida
