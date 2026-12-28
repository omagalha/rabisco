import type { Pista } from '../level';
import type { Progresso } from '../progresso';
import { LAB_2, TUDO_ABERTO } from '../relogio';
import { FASES as CADERNO_1 } from './caderno-1';
import { ALEM } from './alem';
import { EXPERIMENTOS, LAB2 } from './laboratorio';
import { regraDe } from '../regras';
import { TEMAS } from './temas';
import type { Fase, Mundo, Requisito } from './tipos';
import { expande } from './trechos';
// Cadastro da campanha. O Caderno 1 já vem junto porque é onde todo mundo começa; os outros usam import() e só baixam ao abrir.
const cinco = (m: string) => [1, 2, 3, 4, 5].map(n => `${m}-fase-0${n}`), dez = (m: string) => Array.from({ length: 10 }, (_, i) => `${m}-fase-${String(i + 1).padStart(2, '0')}`);
export const MUNDOS: readonly Mundo[] = [
  { id: 'caderno-1', nome: 'O Primeiro Rabisco', ordem: 1, tema: 'escolar', estilo: 0, desbloqueio: [], lista: cinco('caderno-1'), fim: ['Ele saiu do papel.', 'Mas a borracha ainda está na mesa.'], fases: () => Promise.resolve(CADERNO_1) },
  { id: 'caderno-2', nome: 'Fora das Linhas', ordem: 2, tema: 'projeto', estilo: 1, desbloqueio: [{ mundo: 'caderno-1', concluir: true }], lista: cinco('caderno-2'), fim: ['O projeto não previa isso.', 'Do outro lado da dobra, há outra história.'], fases: () => import('./caderno-2').then(m => m.FASES) },
  { id: 'caderno-3', nome: 'Entre Quadros', ordem: 3, tema: 'gibi', estilo: 2, desbloqueio: [{ mundo: 'caderno-2', concluir: true }], lista: cinco('caderno-3'), fim: ['Ele saiu da história.', 'Alguém larga o lápis. Alguém pega outro.'], fases: () => import('./caderno-3').then(m => m.FASES) },
  { id: 'caderno-4', nome: 'Dobras e Cortes', ordem: 4, tema: 'origami', estilo: 3, desbloqueio: [{ mundo: 'caderno-3', concluir: true }], lista: cinco('caderno-4'), fim: ['Ele passou da margem.', 'O vento vira outra página. Esta não está inteira.'], fases: () => import('./caderno-4').then(m => m.FASES) },
  { id: 'caderno-5', nome: 'Página Rasgada', ordem: 5, tema: 'rasgada', estilo: 4, desbloqueio: [{ mundo: 'caderno-4', concluir: true }], lista: cinco('caderno-5'), fim: ['Não sobrou página. Sobrou ele.', 'Lá embaixo, outras mesas. Outros cadernos abertos.'], fases: () => import('./caderno-5').then(m => m.FASES) },
  { id: 'caderno-6', nome: 'Traços Impossíveis', ordem: 6, tema: 'impossivel', estilo: 5, desbloqueio: [{ mundo: 'caderno-5', concluir: true }], lista: dez('caderno-6'), fim: ['O desenho não fechava. Ele passou pelo erro.', 'Do lado de fora, uma margem que ninguém riscou.'], fases: () => import('./caderno-6').then(m => m.FASES) },
  { id: 'caderno-7', nome: 'Além das Margens', ordem: 7, tema: 'poente', estilo: 6, desbloqueio: [{ mundo: 'caderno-6', concluir: true }], lista: dez('caderno-7'), fim: ['A borracha parou na margem.', 'Do outro lado, alguém continuou o traço.'], fases: () => import('./caderno-7').then(m => m.FASES) },
];
export const mundoDe = (id: string) => MUNDOS.find(m => m.id === id);
export const ABERTAS: Record<string, readonly Fase[]> = { 'caderno-1': CADERNO_1, alem: ALEM, laboratorio: LAB_2 ? LAB2 : EXPERIMENTOS }; // mundos já baixados, para a interface não esperar
export async function abreMundo(id: string): Promise<readonly Fase[]> { const l = ABERTAS[id]; if (l) return l; const f = (await mundoDe(id)?.fases()) ?? []; if (f.length) ABERTAS[id] = f; return f; } // sem rede, lança e não guarda nada: dá para tentar de novo
export const PRIMEIRA: Fase = CADERNO_1[0];
export async function buscaFase(id: string): Promise<Fase | null> { if (id.startsWith('alem-')) return ALEM.find(q => q.id === id) ?? null; for (const m of MUNDOS) if (id.startsWith(m.id + '-')) { const f = (await abreMundo(m.id)).find(q => q.id === id); if (f) return f; } return null; }
export const todasAsFases = async () => (await Promise.all(MUNDOS.map(m => m.fases()))).flat(); // só para ferramentas: baixa tudo
// Traduz uma fase para o que o motor entende
// regra: a de uma corrida gravada antes da v0.28.3. Sem ela, a de hoje
export const pista = (f: Fase, regra = regraDe(f.percurso)): Pista => ({ percurso: expande(f.percurso), regra, temas: f.temas.map(t => TEMAS[t].indice), velocidade: f.velocidade, borracha: f.borracha, bilhetes: f.bilhetes, desenhista: f.desenhista, final: f.final, estilo: mundoDe(f.mundo)?.estilo, ...(f.fragmentos ? { fragmentos: f.fragmentos } : {}), ...(f.placas ? { placas: f.placas } : {}) });
// Um requisito é sempre calculado, nunca salvo: mudar a regra vale na hora para todos
const feita = (id: string, p: Progresso) => (p[id]?.vitorias ?? 0) > 0;
export const aberta = (req: readonly Requisito[], p: Progresso) => TUDO_ABERTO || req.every(r => 'fase' in r ? feita(r.fase, p) && (p[r.fase]?.estrelas ?? 0) >= (r.estrelas ?? 0) : 'concluir' in r ? !!mundoDe(r.mundo)?.lista.every(id => feita(id, p)) : Object.entries(p).reduce((a, [id, q]) => a + (id.startsWith(r.mundo + '-') ? q.estrelas : 0), 0) >= r.estrelas);
export const mundoAberto = (m: Mundo, p: Progresso) => aberta(m.desbloqueio, p);
export const faseAberta = (f: Fase, p: Progresso) => aberta(f.desbloqueio, p) && aberta(mundoDe(f.mundo)?.desbloqueio ?? [], p); // quem já venceu a fase nunca a perde
// A fase em que o jogador está: a primeira aberta e ainda não concluída. null = terminou tudo
export const proxima = (l: readonly Fase[], p: Progresso) => l.find(f => !feita(f.id, p) && faseAberta(f, p)) ?? null;
// O caderno em que o jogador está: o primeiro aberto e incompleto; terminou todos, o último
export const mundoAtual = (p: Progresso) => MUNDOS.find(m => mundoAberto(m, p) && !m.lista.every(id => feita(id, p))) ?? MUNDOS[MUNDOS.length - 1];
export const saldo = (m: Mundo, p: Progresso) => ({ n: m.lista.length, feitas: m.lista.filter(id => feita(id, p)).length, estrelas: m.lista.reduce((a, id) => a + (p[id]?.estrelas ?? 0), 0) });
