import type { Pista } from '../level';
import type { Progresso } from '../progresso';
import { FASES as CADERNO_1 } from './caderno-1';
import { EXPERIMENTOS } from './laboratorio';
import { TEMAS } from './temas';
import type { Fase, Mundo, Requisito } from './tipos';
import { expande } from './trechos';
// Cadastro da campanha. O Caderno 1 já vem junto porque é onde todo mundo começa; os próximos usam import() e só baixam ao abrir:
//   { id: 'caderno-2', …, fases: () => import('./caderno-2').then(m => m.FASES) }
export const MUNDOS: readonly Mundo[] = [
  { id: 'caderno-1', nome: 'O Primeiro Rabisco', ordem: 1, tema: 'escolar', desbloqueio: [], fases: () => Promise.resolve(CADERNO_1) },
];
export const ABERTAS: Record<string, readonly Fase[]> = { 'caderno-1': CADERNO_1, laboratorio: EXPERIMENTOS }; // mundos já baixados, para a interface não esperar
export async function abreMundo(id: string) { return ABERTAS[id] ??= (await MUNDOS.find(m => m.id === id)?.fases()) ?? []; }
export const PRIMEIRA: Fase = CADERNO_1[0];
export async function buscaFase(id: string): Promise<Fase | null> { for (const m of MUNDOS) if (id.startsWith(m.id + '-')) { const f = (await abreMundo(m.id)).find(q => q.id === id); if (f) return f; } return null; }
export const todasAsFases = async () => (await Promise.all(MUNDOS.map(m => m.fases()))).flat(); // só para ferramentas: baixa tudo
// Traduz uma fase para o que o motor entende
export const pista = (f: Fase): Pista => ({ percurso: expande(f.percurso), temas: f.temas.map(t => TEMAS[t].indice), velocidade: f.velocidade, borracha: f.borracha, bilhetes: f.bilhetes, final: f.final });
// A fase em que o jogador está: a primeira aberta e ainda não concluída. null = terminou tudo
export const proxima = (l: readonly Fase[], p: Progresso) => l.find(f => !p[f.id]?.vitorias && aberta(f.desbloqueio, p)) ?? null;
// Uma fase abre quando todos os requisitos foram cumpridos. É sempre calculado, nunca salvo: mudar a regra vale na hora para todos
export const aberta = (req: readonly Requisito[], p: Progresso) => req.every(r => 'fase' in r ? (p[r.fase]?.vitorias ?? 0) > 0 && (p[r.fase]?.estrelas ?? 0) >= (r.estrelas ?? 0) : Object.entries(p).reduce((a, [id, q]) => a + (id.startsWith(r.mundo + '-') ? q.estrelas : 0), 0) >= r.estrelas);
