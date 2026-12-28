import { PERFIS, janela, jogar, type Perfil } from '../balanco';
import { Game, STEP } from '../game';
import { chaoEm } from '../rotas';
import { larga } from './largada';
import { bifurcacoes, combina, digital, ehObstaculo, itens, pista, type Escolhas, type Projeto } from './modelo';
// A prova: joga a pista com o motor de verdade. Devolve o que viu, e só isso.
// Um robô no tempo certo percorre cada caminho; em cada peça, varre a hora do gesto em três velocidades do Flow; jogadores simulados dizem quão difícil é; e cada fragmento é tentado com vários saltos.
// Vencer aqui mostra que dá para passar. Não vencer não prova que é impossível: por isso existe a resposta "sem conclusão".
export const ROBO: Perfil = { nome: 'robô', ruido: 0, vies: 0, esquece: 0, troca: 0, susto: 1, reacao: .3 };
export const ESTAGIOS = [0, 2, 4] as const, SEMENTES = 10, MAX_ROTAS = 24;
export interface RotaProvada { nome: string; escolhas: Escolhas; fim: string; erros: number; onde: number | null; tentativas: number; venceu: number } // onde = a peça em que o robô parou
export interface PecaProvada { passa: number[]; perfeito: number[] } // em ms, por estágio do Flow
export interface Prova {
  digital: string; rotas: RotaProvada[]; pecas: Record<number, PecaProvada>; perfis: { nome: string; vence: number }[]; fragmentos: Record<number, boolean>; simulacoes: number; ms: number;
  veredito: 'passa' | 'dificil' | 'sem-conclusao' | 'nao-passa'; dificuldade: 0 | 1 | 2 | 3 | 4 | 5; avisos: { id: number; texto: string; nivel: 'erro' | 'aviso' }[]; parcial: boolean; // parcial: caminhos demais para provar todos
}
export type Passo = { feito: number; total: number };
const nomeRota = (P: Projeto, e: Escolhas) => bifurcacoes(P).map(b => ({ cima: 'por cima', baixo: 'por baixo', secreto: 'secreto' })[e[b.id]]).join(', ') || 'caminho único';
// A dificuldade sai de quem consegue vencer sem ajuda. Os cortes foram acertados com as 45 fases da campanha (docs/etapa-32-oficina.md)
export function dificuldadeDe(v: readonly number[]): 1 | 2 | 3 | 4 | 5 { const m = v[0] * .2 + v[1] * .4 + v[2] * .4; return m > .9 ? 1 : m > .84 ? 2 : m > .76 ? 3 : m > .64 ? 4 : 5; }

export function* prova(P: Projeto): Generator<Passo, Prova> {
  const t0 = Date.now(), todas = combina(P), C = todas.slice(0, MAX_ROTAS), rotas: RotaProvada[] = [], pecas: Record<number, PecaProvada> = {}, fragmentos: Record<number, boolean> = {}, avisos: Prova['avisos'] = []; let sim = 0, feito = 0;
  const linhas = C.map(e => ({ e, pista: pista(P, e), ids: itens(P, e).filter(i => ehObstaculo(i.p)).map(i => i.p.id) })), unicas = new Set(linhas.flatMap(l => l.ids)), F = [...P.trilha.soltos.map(s => ({ s, base: 0, e: C[0] })), ...bifurcacoes(P).flatMap(b => b.ramos!.flatMap(r => r.trilha.soltos.map(s => ({ s, base: b.x, e: C.find(e => e[b.id] === r.ramo) ?? C[0] }))))].filter(q => q.s.t === 'frag');
  const principais = linhas.filter((_, i) => i === 0 || i === linhas.length - 1), total = linhas.length + unicas.size * 3 + F.length + principais.length * 3 * SEMENTES, anda = (): Passo => ({ feito: ++feito, total });
  // 1. O robô percorre cada caminho. Se parar, jogadores muito bons tentam o mesmo caminho antes de qualquer conclusão
  for (const l of linhas) {
    const r = jogar(Game, ROBO, 1, l.pista); sim++; const q: RotaProvada = { nome: nomeRota(P, l.e), escolhas: l.e, fim: r.fim, erros: r.erros, onde: r.fim === 'win' && !r.erros ? null : l.ids[r.onde] ?? l.ids[r.passagens.findIndex(z => z.res === 'X')] ?? null, tentativas: 1, venceu: r.fim === 'win' ? 1 : 0 }; rotas.push(q); yield anda();
    if (r.fim !== 'win') for (let s = 1; s <= 12 && !q.venceu; s++) { const z = jogar(Game, s % 2 ? PERFIS[4] : PERFIS[3], s, l.pista); sim++; q.tentativas++; if (z.fim === 'win') q.venceu++; yield { feito, total }; }
  }
  // 2. A hora de cada gesto, em três velocidades
  for (const l of linhas) for (const [i, id] of l.ids.entries()) if (!pecas[id]) { const o: PecaProvada = { passa: [], perfeito: [] }; for (const s of ESTAGIOS) { const j = janela(Game, i, s, undefined, l.pista); sim += 70; o.passa.push(j.passa); o.perfeito.push(j.perfeito); yield anda(); } pecas[id] = o; }
  // 3. Fragmentos: alguém chega neles?
  for (const f of F) { const [ok, n] = alcanca(pista(P, f.e), f.base + f.s.x, f.s.y); sim += n; fragmentos[f.s.id] = ok; if (!ok) avisos.push({ id: f.s.id, nivel: 'aviso', texto: `Não alcancei este fragmento em ${n} tentativas. Pode ser que ninguém alcance: experimente baixar ou afastar das peças.` }); yield anda(); }
  // 4. Jogadores simulados, com o erro humano deles: iniciante, casual e intermediário
  const venceu = rotas.every(r => r.venceu), perfis: Prova['perfis'] = []; if (venceu) for (const k of [0, 1, 2]) { let v = 0, n = 0; for (const l of principais) for (let s = 1; s <= SEMENTES; s++) { const r = jogar(Game, PERFIS[k], s * 7 + k, l.pista); sim++; n++; if (r.fim === 'win') v++; yield anda(); } perfis.push({ nome: PERFIS[k].nome, vence: v / n }); }
  let nada = false; for (const [k, q] of Object.entries(pecas)) {
    const id = +k; if (q.passa.every(v => !v)) { nada = true; avisos.push({ id, nivel: 'erro', texto: 'Nenhuma hora de gesto passou desta peça, em nenhuma das três velocidades testadas.' }); }
    else if (q.passa.some(v => !v)) avisos.push({ id, nivel: 'aviso', texto: `Aqui nenhum gesto passou ${['na corrida normal', 'com o Flow no meio', 'no Flow Máximo'].filter((_, i) => !q.passa[i]).join(' nem ')}. Quem chegar nessa velocidade erra.` });
    else if (Math.min(...q.passa) < 150) avisos.push({ id, nivel: 'aviso', texto: `Janela apertada: só ${Math.min(...q.passa)} ms para acertar.` }); else if (q.perfeito.some(v => !v)) avisos.push({ id, nivel: 'aviso', texto: 'Dá para passar, mas em alguma velocidade o PERFEITO não existe aqui.' });
  }
  for (const r of rotas) if (r.onde !== null && !r.venceu && !avisos.some(a => a.id === r.onde)) avisos.push({ id: r.onde, nivel: 'aviso', texto: `O corredor de teste parou aqui nas ${r.tentativas} tentativas (${r.nome}).` });
  const veredito: Prova['veredito'] = nada ? 'nao-passa' : !venceu ? 'sem-conclusao' : rotas.some(r => r.erros || r.fim !== 'win') || avisos.length ? 'dificil' : 'passa';
  return { digital: digital(P), rotas, pecas, perfis, fragmentos, simulacoes: sim, ms: Date.now() - t0, veredito, dificuldade: perfis.length === 3 ? dificuldadeDe(perfis.map(p => p.vence)) : 0, avisos, parcial: todas.length > C.length };
}
// Corre até o fragmento com o robô, e depois com um salto a mais em vários instantes, devagar e no Flow Máximo
function alcanca(src: ReturnType<typeof pista>, x: number, y: number): [boolean, number] {
  const nua = { ...src, fragmentos: undefined, borracha: false as const }; let n = 0; for (const est of [0, 4]) for (const antes of [0, 60, 110, 160, 210, 260, 320, 380]) {
    n++; const g = new Game(false, false, nua), p = g.p, alvo = chaoEm(g.level, x) + y - 55; larga(g, x - 1500, est); let saltou = !antes, feito: unknown = null;
    for (let k = 0; k < 1500 && !g.over && p.x < x + 80; k++) { const o = p.nextObs(); if (o && o !== feito && !o.pista && (o.kind === 'd' ? p.st === 'air' && p.vy < 0 && p.y - (o.y - o.h) < 60 : p.timeTo(o) < (o.kind === 'b' ? .185 : o.kind === 'h' ? .142 : o.kind === 'w' ? .2 : .06))) { feito = o; g.swipe(o.kind === 'b' || o.kind === 'd' ? 'down' : 'up'); } else if (!saltou && p.x >= x - antes && p.st === 'run') { saltou = true; g.swipe('up'); } g.update(STEP); if (Math.abs(p.x - x) < 46 && Math.abs(p.y - alvo) < 46) return [true, n]; }
  } return [false, n];
}
export function provaToda(P: Projeto): Prova { const g = prova(P); for (;;) { const r = g.next(); if (r.done) return r.value; } }
