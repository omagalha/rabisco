import type { Move } from './parkour';
import type { ResultadoCorrida } from './resultado';
import type { Save } from './save';
// O que o jogador já fez com as manobras da Expansão do Parkour. Só corridas de campanha registradas contam: treino, replay, laboratório e duelo de ensaio ficam de fora.
// É a base das futuras conquistas (conquistas/futuras.ts). Campo opcional: quem nunca usou as manobras não tem nada salvo
export const NOVAS_MANOBRAS = ['tictac', 'grampo', 'descida'] as const satisfies readonly Move[];
export type NovaManobra = typeof NOVAS_MANOBRAS[number];
export interface Habilidades { feitas: Partial<Record<NovaManobra, number>>; perfeitas: Partial<Record<NovaManobra, number>>; melhor: Partial<Record<NovaManobra, number>>; parede: number } // melhor: mais vezes numa corrida só. parede: a mais alta que ele venceu, em unidades
export const novasHabilidades = (): Habilidades => ({ feitas: {}, perfeitas: {}, melhor: {}, parede: 0 });
const n = (v: unknown) => typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : 0;
export function anota(s: Save, r: Pick<ResultadoCorrida, 'manobras' | 'primor' | 'parede'>) {
  if (!NOVAS_MANOBRAS.some(m => n(r.manobras[m]))) return; const h = s.habilidades ??= novasHabilidades();
  for (const m of NOVAS_MANOBRAS) { const q = n(r.manobras[m]); if (!q) continue; h.feitas[m] = n(h.feitas[m]) + q; const p = n(r.primor?.[m]); if (p) h.perfeitas[m] = n(h.perfeitas[m]) + p; h.melhor[m] = Math.max(n(h.melhor[m]), q); }
  h.parede = Math.max(n(h.parede), n(r.parede));
}
