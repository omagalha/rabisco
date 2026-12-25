import type { ResultadoCorrida } from '../resultado';
import { NOME, type Move } from '../parkour';
import type { TipoId } from '../obstaculos';
// Condições: a mesma peça serve para objetivo obrigatório, desafio, estrela e, no futuro, conquista.
// Para criar um tipo novo: uma linha em Condicao e uma em REGRA. Se faltar um dado, acrescente em resultado.ts.
export type Condicao =
  | { tipo: 'concluir' } | { tipo: 'sem-erros' }
  | { tipo: 'pontos' | 'precisao' | 'combo' | 'perfeitos' | 'perfeitos-seguidos' | 'vaults' | 'fugas' | 'resgates' | 'travessias' | 'travessias-perfeitas' | 'rolamentos' | 'rasgos'; min: number } // vaults = quantos tipos diferentes na mesma corrida
  | { tipo: 'impulso-maximo' }                           // chegou ao último estágio da Supercorrida e atravessou
  | { tipo: 'flow-maximo'; segundos: number }           // soma do tempo em Flow Máximo
  | { tipo: 'tempo'; max: number }                      // em segundos, só para quem chega ao fim
  | { tipo: 'manobra'; manobra: Move; min: number }
  | { tipo: 'todas'; pecas: readonly TipoId[]; nome: string };  // todas as peças destes tipos que a fase tem, sem errar nenhuma
type De<T extends Condicao['tipo'], C = Condicao> = C extends { tipo: infer U } ? T extends U ? C : never : never;
const REGRA: { [T in Condicao['tipo']]: (c: De<T>, r: ResultadoCorrida) => boolean } = {
  concluir: (_, r) => r.fim === 'win', 'sem-erros': (_, r) => r.fim === 'win' && r.erros === 0,
  pontos: (c, r) => r.pontos >= c.min, precisao: (c, r) => (r.precisao ?? 0) >= c.min, combo: (c, r) => r.combo >= c.min, perfeitos: (c, r) => r.notas[3] >= c.min,
  'perfeitos-seguidos': (c, r) => r.sequencia >= c.min, vaults: (c, r) => (['speed', 'kong', 'lazy', 'dash'] as const).filter(v => r.manobras[v]).length >= c.min,
  fugas: (c, r) => r.fugas >= c.min, resgates: (c, r) => r.resgates >= c.min, travessias: (c, r) => r.travessias >= c.min, 'travessias-perfeitas': (c, r) => r.travessiasPerfeitas >= c.min, rolamentos: (c, r) => r.rolamentos >= c.min, rasgos: (c, r) => r.rasgos >= c.min, 'impulso-maximo': (_, r) => r.impulsoMaximo > 0, 'flow-maximo': (c, r) => r.flowMaximo >= c.segundos,
  tempo: (c, r) => r.fim === 'win' && r.tempo <= c.max, manobra: (c, r) => (r.manobras[c.manobra] ?? 0) >= c.min,
  todas: (c, r) => c.pecas.every(t => (r.pecas[t]?.[0] ?? 0) >= (r.pecas[t]?.[1] ?? 1)),
};
const VAULTS = 'tipos de vault';
const TEXTO: { [T in Condicao['tipo']]: (c: De<T>) => string } = {
  concluir: () => 'Chegue ao fim', 'sem-erros': () => 'Nenhum erro', pontos: c => `${c.min} pontos`, precisao: c => `Precisão de ${c.min}%`, combo: c => `Combo de ${c.min}`, perfeitos: c => `${c.min} PERFEITOS`, 'perfeitos-seguidos': c => `${c.min} PERFEITOS seguidos`, vaults: c => `${c.min} ${VAULTS}`,
  fugas: c => c.min > 1 ? `Escape do bote ${c.min} vezes` : 'Escape do bote', resgates: c => c.min > 1 ? `Segure a beirada ${c.min} vezes` : 'Segure a beirada', travessias: c => c.min > 1 ? `Atravesse ${c.min} precipícios sem se pendurar` : 'Atravesse o precipício sem se pendurar', 'travessias-perfeitas': c => c.min > 1 ? `${c.min} travessias perfeitas` : 'Uma travessia perfeita', rolamentos: c => c.min > 1 ? `Role depois de ${c.min} travessias` : 'Role ao cair do outro lado', rasgos: c => c.min > 1 ? `${c.min} trechos rasgados sem errar` : 'Um trecho rasgado sem errar', 'impulso-maximo': () => 'Atravesse no impulso máximo', 'flow-maximo': c => `${c.segundos} s em Flow Máximo`, tempo: c => `Em até ${c.max} s`, manobra: c => `${c.min} × ${NOME[c.manobra]}`, todas: c => `Sem errar: ${c.nome}`,
};
// Texto de uma lista de condições. "Chegue ao fim" só aparece quando é a única
export const descreve = (l: readonly Condicao[]) => { const q = l.filter(c => c.tipo !== 'concluir'); return (q.length ? q : l).map((c, i) => { const s = (TEXTO[c.tipo] as (c: Condicao) => string)(c); return i ? s[0].toLowerCase() + s.slice(1) : s; }).join(' e '); };
export const CONDICOES = Object.keys(REGRA);
export const cumpre = (c: Condicao, r: ResultadoCorrida) => (REGRA[c.tipo] as (c: Condicao, r: ResultadoCorrida) => boolean)(c, r);
export const cumpreTudo = (l: readonly Condicao[], r: ResultadoCorrida) => l.every(c => cumpre(c, r));
