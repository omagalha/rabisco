import { CATALOGO, RESERVADAS } from './catalogo';
import { DA_CAMPANHA, MANOBRAS, type Cartao, type Conquista, type Corrida, type EstadoConquistas, type SaveConquistas } from './tipos';
import { n } from './metricas';
// Motor das conquistas: função pura, chamada quando uma corrida termina ou um jogo salvo é aberto. Nunca durante a corrida.
const POR_ID = new Map(CATALOGO.map((c, i) => [c.id, i] as const));
const tem = (o: object, k: string) => Object.prototype.hasOwnProperty.call(o, k);
const objeto = (v: unknown): Record<string, unknown> => v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : {};
const ID = /^[a-z0-9-]+$/, idsDe = (v: unknown) => Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string' && ID.test(x)))] : [];
export const novoEstado = (): EstadoConquistas => ({ versao: 1, desbloqueadas: {}, melhores: {}, manobrasVistas: [] });
export const conquista = (id: string): Conquista | undefined => { const i = POR_ID.get(id); return i === undefined ? undefined : CATALOGO[i]; };

// Tolera dados estragados e guarda IDs que não conhece: um jogo salvo por uma versão mais nova não perde nada ao passar por aqui
export const doFuturo = (v: unknown) => { const q = objeto(v).versao; return typeof q === 'number' && q > 1; };
export function normalizarEstado(v: unknown): EstadoConquistas {
  const obj = objeto(v); if (doFuturo(v)) throw new Error('Versão futura de conquistas: não sobrescrever.');
  const e = novoEstado(), copia = (de: unknown, para: Record<string, number>) => { for (const [k, x] of Object.entries(objeto(de))) if (ID.test(k) && typeof x === 'number' && Number.isFinite(x) && x >= 0) para[k] = x; };
  copia(obj.desbloqueadas, e.desbloqueadas); copia(obj.melhores, e.melhores);
  const vistas = Array.isArray(obj.manobrasVistas) ? obj.manobrasVistas : []; e.manobrasVistas = MANOBRAS.filter(m => vistas.includes(m));
  const h = idsDe(obj.historicas).filter(k => tem(e.desbloqueadas, k)), q = idsDe(obj.novas).filter(k => tem(e.desbloqueadas, k)); if (h.length) e.historicas = h; if (q.length) e.novas = q;
  return e;
}

// Só vale corrida que o jogo registrou: laboratório, demonstração, ensaio e testes ficam de fora
export function corridaElegivel(c: Corrida): boolean {
  if (!c.registrada || c.ensaio || c.demo || (c.modo !== 'campanha' && c.modo !== 'infinito')) return false;
  const r = c.resultado; if (!r || !Number.isFinite(r.metros) || r.metros < 0 || !Number.isFinite(r.tempo) || r.tempo <= 0) return false;
  if (c.modo === 'campanha') return !!c.fase && DA_CAMPANHA.test(c.fase) && r.fim !== 'parou';
  return r.fim !== 'win'; // "Encerrar e guardar" é um fim legítimo do modo sem fim: a corrida entra nos recordes, então entra aqui também
}

export interface Avaliacao { estado: EstadoConquistas; novas: string[]; alterou: boolean }
// O salvamento precisa estar atualizado antes da chamada. Não grava nada nem altera o que recebe: quem chama guarda o estado devolvido
export function avaliarConquistas(save: SaveConquistas, tentativa?: Corrida, agora = Date.now()): Avaliacao {
  const estado = normalizarEstado(save.conquistas), antes = JSON.stringify(estado);
  const doDia = tentativa?.modo === 'diario' && tentativa.registrada && !tentativa.ensaio && !tentativa.demo; if (doDia) tentativa = undefined; // a Corrida do Dia não prova façanha de campanha nem do sem fim, mas pode ter fechado um desafio
  if (tentativa && !corridaElegivel(tentativa)) return { estado, novas: [], alterou: false };
  const c = { save, estado, corrida: tentativa }, vistas = new Set(estado.manobrasVistas);
  for (const m of MANOBRAS) if (n(save.semFim?.manobras?.[m]) > 0 || n(tentativa?.resultado.manobras?.[m]) > 0) vistas.add(m);
  estado.manobrasVistas = MANOBRAS.filter(m => vistas.has(m));
  const novas: string[] = [], t = Number.isFinite(agora) && agora >= 0 ? Math.floor(agora) : Date.now();
  for (const d of CATALOGO) {
    if (tem(estado.desbloqueadas, d.id)) continue;
    const valor = Math.min(d.meta, Math.max(n(estado.melhores[d.id]), n(d.medir(c))));
    if (valor >= d.meta) { estado.desbloqueadas[d.id] = t; delete estado.melhores[d.id]; novas.push(d.id); } else if (valor > 0) estado.melhores[d.id] = valor;
  }
  if (novas.length) { estado.novas = [...(estado.novas ?? []), ...novas]; if (!tentativa && !doDia) estado.historicas = [...(estado.historicas ?? []), ...novas]; }
  return { estado, novas, alterou: !save.conquistas || JSON.stringify(estado) !== antes };
}

// O que a tela pode mostrar. Uma secreta trancada não entrega nome, condição, raridade, progresso nem o próprio ID
export function cartoes(estado?: EstadoConquistas): Cartao[] {
  const e = normalizarEstado(estado), hist = new Set(e.historicas), novas = new Set(e.novas);
  return CATALOGO.map((d, i) => {
    const sim = tem(e.desbloqueadas, d.id), segredo = d.oculta && !sim;
    return {
      id: segredo ? `oculta-${i + 1}` : d.id, nome: segredo ? '???' : d.nome, descricao: segredo ? 'Conquista secreta.' : d.descricao, categoria: d.categoria,
      raridade: segredo ? 'comum' : d.raridade, icone: segredo ? 'interrogacao' : d.icone, oculta: d.oculta, desbloqueada: sim,
      progresso: segredo ? null : sim ? d.meta : Math.min(d.meta, n(e.melhores[d.id])), meta: segredo ? null : d.meta, obtidaEm: sim ? e.desbloqueadas[d.id] : null, historica: hist.has(d.id), nova: novas.has(d.id),
    };
  });
}
export function resumo(estado?: EstadoConquistas) {
  const e = normalizarEstado(estado), obtidas = Object.keys(e.desbloqueadas).filter(k => POR_ID.has(k)).length;
  return { obtidas, total: CATALOGO.length, percentual: Math.floor(100 * obtidas / CATALOGO.length), novas: (e.novas ?? []).filter(k => POR_ID.has(k)).length };
}

// Defeitos de cadastro. Roda nos testes, não no aparelho
export function validarCatalogo(lista: readonly Conquista[] = [...CATALOGO, ...RESERVADAS]): string[] {
  const erros: string[] = [], ids = new Set<string>(), nomes = new Set<string>(), textos = new Set<string>();
  for (const d of lista) {
    if (ids.has(d.id)) erros.push('ID duplicado: ' + d.id); ids.add(d.id);
    if (!ID.test(d.id)) erros.push('ID inválido: ' + d.id);
    if (nomes.has(d.nome)) erros.push('Nome duplicado: ' + d.nome); nomes.add(d.nome);
    if (textos.has(d.descricao)) erros.push('Descrição duplicada: ' + d.id); textos.add(d.descricao);
    if (!Number.isInteger(d.meta) || d.meta < 1) erros.push('Meta inválida: ' + d.id);
    if (!d.descricao || !d.nome || !d.icone) erros.push('Metadados incompletos: ' + d.id);
    if (d.oculta !== (d.categoria === 'segredo')) erros.push('Segredo fora da categoria: ' + d.id);
  }
  return erros;
}
