import type { Pista } from '../level';
import { FISICA, REGRA_PAPEL, regraDe } from '../regras';
import { ATUAL, pistaSemFim, type Edicao } from '../infinito/edicoes';
import { edicaoDaPista } from '../desafios/percurso';
import type { Meta, ModoGravado } from './formato';
// Quem é quem: que pista é esta, e esta corrida ainda pode ser refeita aqui?
// FISICA sobe quando qualquer número da física, da borracha, do Flow ou dos pontos mudar. `npm test` refaz corridas de referência e acusa se alguém esquecer.
export { FISICA, REGRA_PAPEL, regraDe };
export const digere = (s: string) => { let h = 0xcbf29ce484222325n; for (let i = 0; i < s.length; i++) h = BigInt.asUintN(64, (h ^ BigInt(s.charCodeAt(i))) * 0x100000001b3n); return h.toString(36); }; // FNV-1a de 64 bits
const VISTAS = new WeakMap<object, string>();
// Só o que muda a corrida entra na conta: papel, bilhetes e recados podem mudar à vontade
export function impressao(modo: ModoGravado, p: Pista, o: { semente?: string; edicao?: Edicao } = {}): string {
  if (modo !== 'campanha') return modo === 'infinito' ? pistaSemFim(o.edicao ?? ATUAL, o.semente!) : `d${edicaoDaPista}:${o.semente}`;
  let h = VISTAS.get(p); if (!h) VISTAS.set(p, h = 'f:' + digere(JSON.stringify([p.percurso.trim().replace(/\s+/g, ' '), p.velocidade ?? 1, p.borracha ?? null, !!p.final, p.estilo ?? 0]))); return h;
}
export const novoId = () => Date.now().toString(36) + Math.floor(Math.random() * 36 ** 5).toString(36).padStart(5, '0');
export type Situacao = 'ok' | 'antiga' | 'fisica' | 'pista'; // antiga: feita com uma regra anterior que este jogo ainda conhece, e refeita com ela. fisica: o jogo mudou; pista: a fase mudou. Nos dois casos a corrida continua guardada, com as marcas dela
export const situacao = (m: Pick<Meta, 'fisica' | 'pista'>, pistaAtual: string, regra = FISICA): Situacao => m.pista !== pistaAtual ? 'pista' : m.fisica === regra ? 'ok' : m.fisica >= FISICA && m.fisica < regra ? 'antiga' : 'fisica';
export const mesmaPista = (a: Pick<Meta, 'fisica' | 'pista'>, b: Pick<Meta, 'fisica' | 'pista'>) => a.pista === b.pista && a.fisica === b.fisica;
