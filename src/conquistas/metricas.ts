import { DA_CAMPANHA, FASES, MANOBRAS, type Caderno, type Contexto, type Manobra, type Totais, type ResultadoComum } from './tipos';
export const n = (v: unknown): number => typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : 0;
export const concluiu = (c: Contexto) => !!(c.corrida?.modo === 'campanha' && c.corrida.concluiu === true && c.corrida.resultado.fim === 'win');
export const morreu = (r?: ResultadoComum) => r?.fim === 'caught' || r?.fim === 'fell';
export const corrida = (c: Contexto) => c.corrida?.resultado;
export const fases = (c: Contexto, mundo?: Caderno) => FASES.filter(id => !mundo || id.startsWith(mundo+'-')).map(id=>c.save.fases?.[id]);
// Todas as fases que existirem no jogo salvo, de qualquer caderno: para as metas que dizem apenas "na campanha" ou "fases diferentes"
export const todas = (c: Contexto) => Object.keys(c.save.fases??{}).filter(id=>DA_CAMPANHA.test(id)).map(id=>c.save.fases![id]);
export const feitas = (c: Contexto, mundo?: Caderno) => fasesOuTodas(c,mundo).filter(f => n(f?.vitorias)>0).length;
const fasesOuTodas = (c: Contexto, mundo?: Caderno) => mundo ? fases(c,mundo) : todas(c);
const somaEstrelas = (l: readonly ({ vitorias: number; estrelas: number }|undefined)[]) => l.reduce((a,f)=>a+(n(f?.vitorias)>0?Math.min(3,Math.floor(n(f?.estrelas))):0),0);
export const estrelas = (c: Contexto, mundo?: Caderno) => somaEstrelas(fasesOuTodas(c,mundo));
export const estrelasOriginais = (c: Contexto) => somaEstrelas(fases(c)); // as 45 dos três primeiros cadernos
export const desafiosOriginais = (c: Contexto) => fases(c).reduce((a,f)=>a+new Set(f?.desafios??[]).size,0);
export const desafios = (c: Contexto) => todas(c).reduce((a,f)=>a+new Set(f?.desafios??[]).size,0);
export const total = (c: Contexto, k: keyof Totais) => n(c.save.total?.[k]);
export const soma = (c: Contexto, k: 'partidas'|'metros'|'erros'|'fugas'|'resgates'|'apagado'|'quedas')=> total(c,k)+n(c.save.semFim?.[k]);
export const melhorCombo = (c: Contexto) => Math.max(n(corrida(c)?.combo),n(c.save.semFim?.combo),...todas(c).map(f=>n(f?.combo)));
export const melhorPrecisao = (c: Contexto) => Math.max(n(c.save.semFim?.precisao),...todas(c).filter(f=>n(f?.vitorias)>0).map(f=>n(f?.precisao)),concluiu(c)||(c.corrida?.modo==='infinito'&&n(corrida(c)?.metros)>=250)?n(corrida(c)?.precisao):0);
export const viu = (c: Contexto, m: Manobra) => Number(c.estado.manobrasVistas.includes(m));
export const moveNaCorrida = (c: Contexto, m: Manobra) => n(corrida(c)?.manobras?.[m]);
export const variedade = (c: Contexto) => MANOBRAS.filter(m=>moveNaCorrida(c,m)>0).length;
