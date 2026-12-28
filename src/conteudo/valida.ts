import { buildLevel, le, pecas, type Level } from '../level';
import { metros } from '../medidas';
import { CONFORTO, OBSTACULOS, TIPOS, folgaMinima, grupoDe } from '../obstaculos';
import { NOME } from '../parkour';
import { REGRAS } from '../regras';
import { CONDICOES, type Condicao } from './objetivos';
import { ANTES, DEPOIS, JUNTA, MAX_BIFURCACOES, leRotas } from '../rotas';
import { TEMAS, TRILHAS } from './temas';
import type { Fase, Mundo, Requisito } from './tipos';
import { TRECHOS, expande } from './trechos';
// Validação estrutural: só olha os dados, não joga. Erro impede publicar; aviso pede um olhar humano.
// Uma fase sem erros aqui ainda pode ser injusta ou chata: isso quem responde é o relatório de dificuldade e uma pessoa jogando.
export interface Problema { nivel: 'erro' | 'aviso'; onde: string; texto: string }
type Mundo_ = Omit<Mundo, 'fases'>;

export function validaPercurso(onde: string, percurso: string): { problemas: Problema[]; level: Level | null } {
  const L: Problema[] = [], erro = (texto: string) => { L.push({ nivel: 'erro', onde, texto }); }, aviso = (texto: string) => { L.push({ nivel: 'aviso', onde, texto }); };
  let txt = ''; try { txt = expande(percurso); } catch (e) { erro((e as Error).message); return { problemas: L, level: null }; }
  if (!txt.trim()) { erro('percurso vazio'); return { problemas: L, level: null }; }
  let ruim = false; for (const [i, tk] of pecas(txt).entries()) {
    const q = le(tk); if (!q) { erro(`peça ${i + 1} desconhecida: "${tk}"`); ruim = true; continue; }
    if (typeof q === 'object' && 'tipo' in q && q.tipo.medida) { const [a, b] = q.tipo.medida; if (!(q.n > 0)) { erro(`"${tk}": medida precisa ser maior que zero`); ruim = true; } else if (q.n < a || q.n > b) erro(`"${tk}": ${q.tipo.nome.toLowerCase()} vai de ${a} a ${b}`); }
  }
  { let dentro = false, livre = 1e9; for (const tk of pecas(txt)) { // papel rasgado: colchetes em par, sem vãos nem degraus dentro, e chão firme depois
    const q = le(tk); if (tk === '[') { if (dentro) erro('"[" dentro de outro "["'); dentro = true; } else if (tk === ']') { if (!dentro) erro('"]" sem "["'); dentro = false; livre = 0; } else if (typeof q === 'object' && q && 'corre' in q) livre += q.corre;
    else if (typeof q === 'object' && q && 'tipo' in q) { if (dentro && 'gwdm'.includes(q.tipo.familia)) erro(`"${tk}" dentro do papel rasgado: só cabem peças de chão plano`); if (!dentro && livre < 200) erro(`"${tk}": precisa de 200 de chão firme depois do papel rasgado`); livre = 1e9; } } if (dentro) erro('faltou fechar "]"'); }
  if (ruim || L.some(p => p.nivel === 'erro' && /papel|"\["|"\]"/.test(p.texto))) return { problemas: L, level: null };
  const lv = buildLevel({ percurso: txt }), O = lv.obs;
  for (let i = 1; i < lv.floors.length; i++) { const a = lv.floors[i - 1], b = lv.floors[i]; if (b.x0 < a.x1 || (b.x0 > a.x1 && !O.some(o => o.kind === 'g' && o.x0 === a.x1 && o.x1 === b.x0))) erro(`plataformas desconectadas no metro ${metros(a.x1)}`); }
  for (const [i, o] of O.entries()) {
    const id = `#${i} ${o.kind} no metro ${metros(o.x0)}`; if (!i) { if (o.x0 < 500) erro(`${id}: precisa de 500 livres antes do primeiro obstáculo`); continue; }
    const a = O[i - 1], d = o.x0 - a.x1, min = folgaMinima(grupoDe(a.tipo), grupoDe(o.tipo), a.h); if (d < 0) erro(`${id}: sobreposto ao anterior`);
    else if (d < min) erro(`${id}: só ${d} de espaço depois de ${a.kind}; o mínimo medido é ${min}`); else if (o.tipo === 'pagina-dobrada' && d < 200) erro(`${id}: a dobra precisa de 200 livres antes da borda`); else if (d < CONFORTO && !(a.kind === 'g' && o.kind === 'g')) aviso(`${id}: ${d} de espaço, menos de 1 s para reagir`);
  }
  if (O.length && lv.end - O[O.length - 1].x1 < 250) erro('precisa de 250 livres depois do último obstáculo');
  if (!O.length) aviso('nenhum obstáculo'); for (const p of lv.pages.slice(1)) if (O.some(o => p > o.x0 - 60 && p < o.x1 + 60)) erro(`virada de página em cima de um obstáculo no metro ${metros(p)}`);
  return { problemas: L, level: lv };
}

export function valida(fases: readonly Fase[], mundos: readonly Mundo_[]): Problema[] {
  const L: Problema[] = [], M = new Map(mundos.map(m => [m.id, m])), F = new Map<string, Fase>(), P = (nivel: Problema['nivel'], onde: string, texto: string) => { L.push({ nivel, onde, texto }); };
  const repetidos = (l: string[], o: string) => { for (const id of new Set(l.filter((v, i) => l.indexOf(v) !== i))) P('erro', id, `${o} duplicado`); }; repetidos(fases.map(f => f.id), 'ID de fase'); repetidos(mundos.map(m => m.id), 'ID de mundo');
  repetidos(fases.map(f => `${f.mundo}, ordem ${f.ordem}`), 'lugar na campanha'); for (const f of fases) F.set(f.id, f);
  const cond = (o: string, l: readonly Condicao[], lv: Level | null = null) => { for (const c of l) {
    if (!CONDICOES.includes(c.tipo)) { P('erro', o, `condição desconhecida: "${c.tipo}"`); continue; }
    for (const k of ['min', 'max', 'segundos'] as const) if (k in c && !((c as unknown as Record<string, number>)[k] > 0)) P('erro', o, `${c.tipo}: "${k}" precisa ser maior que zero`);
    if (c.tipo === 'todas') for (const t of c.pecas) { if (!(t in OBSTACULOS)) P('erro', o, `peça desconhecida: "${t}"`); else if (lv && !lv.obs.some(q => q.tipo === t)) P('erro', o, `a fase não tem nenhuma peça "${t}"`); } if (c.tipo === 'manobra' && !(c.manobra in NOME)) P('erro', o, `manobra desconhecida: "${c.manobra}"`); if (c.tipo === 'precisao' && c.min > 100) P('erro', o, 'precisão vai até 100');
  } };
  const req = (o: string, l: readonly Requisito[]) => { for (const r of l) {
    if ('fase' in r) { if (!F.has(r.fase)) P('erro', o, `desbloqueio pede uma fase que não existe: "${r.fase}"`); } else if (!M.has(r.mundo)) P('erro', o, `desbloqueio pede um mundo que não existe: "${r.mundo}"`); else if ('estrelas' in r && r.estrelas > 3 * fases.filter(f => f.mundo === r.mundo).length) P('erro', o, `pede ${r.estrelas} estrelas, mais do que "${r.mundo}" oferece`);
    if ('fase' in r && (r.estrelas ?? 0) > 3) P('erro', o, 'uma fase tem no máximo 3 estrelas');
  } };
  for (const m of mundos) { if (!(m.tema in TEMAS)) P('erro', m.id, `tema desconhecido: "${m.tema}"`); req(m.id, m.desbloqueio); const l = fases.filter(f => f.mundo === m.id).sort((a, b) => a.ordem - b.ordem); if (!l.length) P('aviso', m.id, 'mundo sem fases'); else if (l.map(f => f.id).join() !== m.lista.join()) P('erro', m.id, 'a lista do mundo não bate com as fases dele'); }
  for (const f of fases) {
    const o = f.id, e = (t: string) => P('erro', o, t); if (!M.has(f.mundo)) e(`mundo desconhecido: "${f.mundo}"`); if (!f.id.startsWith(f.mundo + '-') || !/^[a-z0-9-]+$/.test(f.id)) e('o ID deve ser o do mundo, um traço e o nome da fase, em minúsculas sem acento');
    if (!f.nome.trim()) e('sem nome'); if (!(f.revisao >= 1)) e('revisão começa em 1'); if (![1, 2, 3, 4, 5].includes(f.dificuldade)) e('dificuldade vai de 1 a 5');
    for (const t of f.temas) if (!(t in TEMAS)) e(`tema desconhecido: "${t}"`); if (f.trilha && !(f.trilha in TRILHAS)) e(`trilha desconhecida: "${f.trilha}"`); if (f.velocidade !== undefined && !(f.velocidade >= .85 && f.velocidade <= 1.15)) e('velocidade vai de 0,85 a 1,15');
    if (f.borracha) for (const [k, v] of Object.entries(f.borracha)) { const b = (REGRAS.borracha as unknown as Record<string, unknown>)[k]; if (b === undefined) e(`regra da borracha desconhecida: "${k}"`); else if (typeof b !== typeof v || (typeof v === 'number' && !(v >= 0)) || (Array.isArray(b) && (v as unknown as unknown[]).length !== b.length)) e(`regra da borracha inválida: "${k}"`); }
    const { problemas, level } = validaPercurso(o, f.percurso); L.push(...problemas); if (level) { if (f.temas.length !== level.pages.length) e(`${level.pages.length} páginas e ${f.temas.length} temas`); if (Math.abs(metros(level.end) - f.distancia) > 1) e(`distância declarada ${f.distancia} m, percurso tem ${metros(level.end)} m`); }
    if (level) for (const [m, s] of [...f.bilhetes ?? [], ...f.desenhista ? [f.desenhista] : []]) { const x = m * 60, fim = x + s.length * 11 + 60, p = level.floors.find(q => q.x0 <= x && x < q.x1); if (x > level.end) e(`bilhete depois do fim: "${s}"`); else if (!p || x - p.x0 < 60 || p.x1 < fim - 160 || level.obs.some(q => (q.kind === 'b' && q.x1 > x - 40 && q.x0 < fim) || (q.kind === 'w' && q.x0 > x && q.x0 < fim))) L.push({ nivel: 'aviso', onde: o, texto: `bilhete "${s}" no metro ${m} fica atrás de régua ou parede, ou longe do chão` }); }
    if (!f.objetivos.length) e('precisa de pelo menos um objetivo obrigatório'); cond(o, f.objetivos); if (f.estrelas.length !== 3 || f.estrelas.some(l => !l.length)) e('são três estrelas, cada uma com pelo menos uma condição'); f.estrelas.forEach((l, i) => cond(`${o}, estrela ${i + 1}`, l));
    const D = f.desafios.map(d => d.id); if (new Set(D).size !== D.length) e('desafio duplicado'); for (const d of f.desafios) { if (!d.condicoes.length) e(`desafio "${d.id}" sem condição`); cond(`${o}, desafio ${d.id}`, d.condicoes, level); } req(o, f.desbloqueio);
  }
  // Ciclos: percorre "para abrir X preciso de Y", contando o que o mundo da fase também exige
  const pede = (id: string): string[] => { const f = F.get(id), l = f ? [...f.desbloqueio, ...(M.get(f.mundo)?.desbloqueio ?? [])] : []; return l.flatMap(r => 'fase' in r ? [r.fase] : fases.filter(q => q.mundo === r.mundo && r.mundo !== f!.mundo).map(q => q.id)); };
  const cor = new Map<string, number>(), anda = (id: string, trilha: string[]) => { if (cor.get(id) === 2) return; if (cor.get(id) === 1) { P('erro', id, `desbloqueio em círculo: ${[...trilha.slice(trilha.indexOf(id)), id].join(' → ')}`); return; } cor.set(id, 1); for (const q of pede(id)) if (F.has(q)) anda(q, [...trilha, id]); cor.set(id, 2); }; for (const f of fases) anda(f.id, []);
  if (fases.length && !fases.some(f => !f.desbloqueio.length && !M.get(f.mundo)?.desbloqueio.length)) P('erro', 'campanha', 'nenhuma fase começa aberta');
  return L;
}
// Regras de uma pista com bifurcações. As medidas das peças são conferidas rota por rota, com linear()
export function validaRotas(percurso: string): string[] {
  let A; try { A = leRotas(percurso); } catch (e) { return [(e as Error).message]; } const L: string[] = [], nua = (t: string) => buildLevel({ percurso: t }), corre = (t: string | undefined) => { const q = t ? le(t) : null; return q && typeof q === 'object' && 'corre' in q ? q.corre : 0; };
  if (A.bifurcacoes.length > MAX_BIFURCACOES) L.push(`no máximo ${MAX_BIFURCACOES} bifurcações`);
  A.troncos.forEach((t, i) => { const p = t.split(' '); if (i < A.bifurcacoes.length && corre(p[p.length - 1]) < ANTES) L.push(`o tronco ${i + 1} precisa terminar com ${ANTES} livres antes da bifurcação`); if (/[[\]]/.test(t) && t.split('[').length !== t.split(']').length) L.push(`o papel rasgado do tronco ${i + 1} atravessa a bifurcação`); });
  A.bifurcacoes.forEach((b, i) => { const M = b.map(c => ({ c, p: c.percurso.split(' '), lv: nua(c.percurso) })), [q] = M; for (const { c, p, lv } of M) {
    const o = `bifurcação ${i + 1}, ${c.ramo}`; if (lv.end !== q.lv.end) L.push(`${o}: ${lv.end} de comprimento, e o primeiro caminho tem ${q.lv.end}`); if (lv.floors[lv.floors.length - 1].y !== q.lv.floors[q.lv.floors.length - 1].y) L.push(`${o}: termina em outra altura`);
    if (corre(p[0]) < DEPOIS) L.push(`${o}: precisa começar com ${DEPOIS} livres`); if (corre(p[p.length - 1]) < JUNTA) L.push(`${o}: precisa terminar com ${JUNTA} livres`); if (p.includes('P')) L.push(`${o}: virada de página só no tronco`); if (!lv.obs.length) L.push(`${o}: caminho vazio`); if (lv.obs[0]?.kind === 'g' && !['grampo', 'ladeira'].includes(lv.obs[0].tipo)) L.push(`${o}: não pode começar por um buraco`);
    if (c.chave) { if (!(c.chave.manobra in NOME)) L.push(`${o}: manobra desconhecida`); else { const t = nua(A.troncos[i]); if (!t.obs.some(x => (OBSTACULOS[x.tipo].manobras as readonly string[]).includes(c.chave!.manobra))) L.push(`${o}: o tronco antes dela não tem onde fazer "${c.chave.manobra}"`); } }
  } }); return L;
}
export const validaTrechos = () => Object.entries(TRECHOS).flatMap(([id, t]) => { const r = validaPercurso(`trecho ${id}`, `500 ${t.percurso} 600`).problemas, i = le(pecas(t.percurso)[0]), f = le(pecas(t.percurso).at(-1)!); if (!i || typeof i === 'string' || !('corre' in i) || !f || typeof f === 'string' || !('corre' in f)) r.push({ nivel: 'erro', onde: `trecho ${id}`, texto: 'precisa começar e terminar com corrida livre' }); return r.filter(p => p.texto !== 'nenhum obstáculo'); });
export const validaCatalogo = (): Problema[] => { const s = TIPOS.map(t => t.sinal), L: Problema[] = []; if (new Set(s).size !== s.length) L.push({ nivel: 'erro', onde: 'catálogo', texto: 'dois obstáculos com o mesmo sinal' }); for (const t of TIPOS) if (t.sinal.length !== 1 || /[\dP@[\]]/.test(t.sinal)) L.push({ nivel: 'erro', onde: t.id, texto: 'o sinal precisa ser uma letra, diferente de P' }); return L; };
