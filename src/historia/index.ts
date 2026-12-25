import type { Cena, Kit } from './palco';
import { capaDe, Palco } from './palco';
import type { CenaId } from './roteiro';
import { PROLOGO, TITULO } from './cenas/prologo';
import { borracha, classico, dobra, esqueleto, maoComLapis, pingo, POSES } from './atores';
import { FIM_1, MARCAS } from './cenas/caderno-1';
import { ABRE_2, DESVIO, FIM_2 } from './cenas/caderno-2';
import { FIM_3, PINGO } from './cenas/caderno-3';
import { DOBRA, FIM_4 } from './cenas/caderno-4';
import { ABRE_5, FIM_5, NAO_APAGAR } from './cenas/caderno-5';
// Tudo que só baixa quando alguém vai assistir. Um capítulo novo entra nesta lista
export const CENAS: Record<CenaId, Cena> = Object.fromEntries([PROLOGO, TITULO, MARCAS, FIM_1, ABRE_2, DESVIO, FIM_2, PINGO, FIM_3, DOBRA, FIM_4, ABRE_5, NAO_APAGAR, FIM_5].map(c => [c.id, c])) as Record<CenaId, Cena>;
export const abre = (raiz: HTMLElement, id: CenaId, kit: Kit, fim: (pulou: boolean) => void) => new Palco(raiz, CENAS[id], kit, fim);
export const capa = (id: CenaId, kit: Kit, w: number, h: number) => capaDe(CENAS[id], kit, w, h);
export type { Kit, Palco };
// Retratos dos personagens, para o Diário
export function retrato(c: HTMLCanvasElement, quem: string, kit: Kit) {
  const g = c.getContext('2d')!, k = c.height / 150; g.setTransform(k, 0, 0, k, c.width / 2, c.height * .88); g.lineCap = g.lineJoin = 'round';
  if (quem === 'pingo') pingo(g, 0, 0, 1, { olha: -.6, medo: .3 }, 1.7); else if (quem === 'dobra') dobra(g, -8, 0, 1, {}, 1.35); else if (quem === 'rabisco') classico(g, esqueleto(-4, 0, POSES.espia), 1, '#fffdf6', 1, .5);
  else if (quem === 'desenhista') { g.setTransform(k * .62, 0, 0, k * .62, c.width * .2, c.height * .84); maoComLapis(g, 0, 0); } else { g.setTransform(k * .62, 0, 0, k * .62, c.width * .56, c.height * .54); borracha(g, kit.borracha(0), 0, 0, 9, 1); }
}
