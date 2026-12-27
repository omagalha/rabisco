import { LIGADA, conta } from '../conta';
import { traduz } from '../conta/regras';
import { ATUAL, edicaoDe } from '../infinito/edicoes';
import { codifica, decodifica } from '../replay/desafio';
import type { Corrida } from '../replay/formato';
// Corridas que valem para o ranking. Só trabalha para quem abriu o perfil: para os outros, nada aqui pede nem guarda coisa alguma.
// Durante a corrida não há pedido nenhum. A pista do sem fim que vale é sorteada pelo servidor antes de largar; a gravação sobe depois, e quem decide o resultado é ele.
const ONDE = 'rabisco.corridas', CABEM = 20, FRESCA = 36e5, SERVE = ['semfim', 'fimsf'];
interface Envio { dono: string; codigo: string; largada?: string; nome: string; quando: number; vezes: number }
interface Guardado { abertos: string[]; fila: Envio[]; marcas: Record<string, number>; diz: { dono: string; texto: string; quando: number } | null }
interface Largada { id: string; semente: string; quando: number; dono: string }
interface Veredito { situacao: 'valida' | 'revisao'; novas: string[]; r: { passos: number; pontos: number; metros: number; precisao: number } }
export const RECUSA: Record<string, string> = { rapido_demais: 'chegou antes do tempo que a corrida leva', corrida_repetida: 'essa corrida já tinha entrado', sem_largada: 'a pista não era a sorteada para você', largada_vencida: 'a pista sorteada já tinha vencido', fora_do_dia: 'chegou depois que o dia virou', ilegivel: 'a gravação chegou estragada', versao: 'foi feita em outra versão do jogo', modo: 'esse tipo de corrida não vale', pista: 'a pista não é a de hoje', aula: 'corrida com tutorial não vale', longa: 'passou de meia hora, longa demais para conferir', frequencia: 'gestos rápidos demais para um dedo', adulterada: 'refeita no servidor, deu outro resultado', nao_terminou: 'só vale quem chega ao fim', perfil_fechado: 'o perfil está fechado' };
const obj = (v: unknown): Record<string, unknown> => v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : {};
export function leGuardado(t: string | null): Guardado {
  let o: Record<string, unknown> = {}; try { o = obj(JSON.parse(t ?? '')); } catch { /* vazio ou estragado: começa do zero, nada do jogo salvo mora aqui */ }
  const d = obj(o.diz); return { abertos: Array.isArray(o.abertos) ? o.abertos.filter(x => typeof x === 'string').slice(0, 8) : [], marcas: Object.fromEntries(Object.entries(obj(o.marcas)).filter(([, v]) => typeof v === 'number').slice(-400)) as Record<string, number>,
    fila: (Array.isArray(o.fila) ? o.fila : []).map(obj).filter(q => typeof q.dono === 'string' && typeof q.codigo === 'string').slice(-CABEM).map(q => ({ dono: String(q.dono), codigo: String(q.codigo), ...(typeof q.largada === 'string' ? { largada: q.largada } : {}), nome: String(q.nome ?? ''), quando: Number(q.quando) || 0, vezes: Number(q.vezes) || 0 })),
    diz: typeof d.dono === 'string' ? { dono: d.dono, texto: String(d.texto ?? ''), quando: Number(d.quando) || 0 } : null };
}
// A semana do ranking vira na segunda-feira, no horário de Brasília, como no servidor
export function semana(t: number) { const d = new Date(t - 108e5); d.setUTCHours(0, 0, 0, 0); d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7)); return `${d.getUTCFullYear()}-S${String(Math.ceil(((+d - Date.UTC(d.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7)).padStart(2, '0')}`; }
// As marcas que esta corrida pode melhorar. Quem não melhora nenhuma nem sobe: poupa o servidor e o pacote de dados
export function disputa(dono: string, m: { modo: string; pista: string }, r: { passos: number; pontos: number; metros: number; precisao: number | null }, t: number): [string, number][] {
  if (m.modo === 'infinito') { const p = m.pista.split(':')[0]; return ['sempre', semana(t)].flatMap(q => [[`${dono}|${p}|m|${q}`, r.metros], [`${dono}|${p}|p|${q}`, r.pontos]] as [string, number][]); }
  return [[`${dono}|${m.pista}|t`, -r.passos], [`${dono}|${m.pista}|p`, r.pontos], ...(m.modo === 'campanha' ? [[`${dono}|${m.pista}|x`, r.precisao ?? 0] as [string, number]] : [])];
}
class Valendo {
  private g: Guardado; private estoque: Largada[] = []; private correndo: Largada | null = null; private t = 0; private t2 = 0; private espera = 0; private pedindo = false;
  valeu = false; mudou: () => void = () => {}; serve: (semente: string) => boolean = () => true; chegaram: (sementes: string[]) => void = () => {}; // valeu: a última corrida do sem fim foi numa pista sorteada pelo servidor
  constructor() { this.g = leGuardado(this.lido()); if (LIGADA) { addEventListener('online', () => { this.espera = 0; this.tela(conta.naTela); }); addEventListener('storage', e => { if (e.key === ONDE) this.g = leGuardado(e.newValue); }); } }
  private lido() { try { return localStorage.getItem(ONDE); } catch { return null; } }
  private grava() { try { localStorage.setItem(ONDE, JSON.stringify(this.g)); } catch { /* sem espaço: vale até fechar */ } }
  private get dono() { return LIGADA && conta.passo === 'dentro' ? conta.ficha?.id ?? '' : ''; }
  get aberto() { return !!this.dono && this.g.abertos.includes(this.dono); }
  // Quem sabe se o perfil está aberto é o servidor: a Comunidade conta aqui o que ele disse
  perfil(aberto: boolean) { const d = this.dono; if (!d || aberto === this.aberto) return; this.g.abertos = [...this.g.abertos.filter(x => x !== d), ...(aberto ? [d] : [])]; if (!aberto) { this.g.fila = this.g.fila.filter(q => q.dono !== d); this.estoque = []; this.correndo = null; } this.grava(); this.tela(conta.naTela); }
  esquece(dono: string) { this.g.abertos = this.g.abertos.filter(x => x !== dono); this.g.fila = this.g.fila.filter(q => q.dono !== dono); this.g.marcas = Object.fromEntries(Object.entries(this.g.marcas).filter(([k]) => !k.startsWith(dono + '|'))); if (this.g.diz?.dono === dono) this.g.diz = null; this.estoque = []; this.correndo = null; this.grava(); } // apagou a conta
  get esperando() { return this.g.fila.filter(q => q.dono === this.dono).length; }
  get recado() { return this.g.diz && this.g.diz.dono === this.dono ? this.g.diz.texto : ''; }
  private diz(texto: string) { this.g.diz = { dono: this.dono, texto, quando: Date.now() }; }
  private get boas() { const t = Date.now(); return this.estoque.filter(l => l.dono === this.dono && t - l.quando < FRESCA); }
  // Antes de largar no sem fim: '' = não participa; vale = a próxima pista é do servidor; busca = pedindo; sem = não deu
  get pronta(): '' | 'vale' | 'busca' | 'sem' { return !this.aberto ? '' : this.boas.some(l => this.serve(l.semente)) ? 'vale' : this.boas.length || this.pedindo ? 'busca' : 'sem'; }
  semente() { return this.aberto ? this.boas.find(l => this.serve(l.semente))?.semente ?? '' : ''; }
  get sementes() { return this.aberto ? this.boas.map(l => l.semente) : []; }
  larga(semente: string) { this.correndo = this.boas.find(l => l.semente === semente) ?? null; if (this.correndo) this.estoque = this.estoque.filter(l => l !== this.correndo); }
  // Fim de corrida: a gravação que pode virar marca entra na fila
  chegou(c: Corrida) {
    const m = c.meta, l = this.correndo, inf = m.modo === 'infinito'; this.valeu = false; if (inf) this.correndo = null; if (!this.aberto || m.aula || m.extra || m.repete) return; if (inf ? !l || l.semente !== m.semente || edicaoDe(m.pista) !== ATUAL : m.r.fim !== 'win') return; this.valeu = true;
    if (!disputa(this.dono, m, { ...m.r, passos: m.passos }, Date.now()).some(([k, v]) => v > (this.g.marcas[k] ?? -Infinity))) return; let codigo = ''; try { codigo = codifica(c, 'pontos'); } catch { return; }
    const nome = inf ? `${m.r.metros.toLocaleString('pt-BR')} m no sem fim` : m.modo === 'dia' ? 'Corrida do Dia' : `Fase ${/caderno-(\d+)/.exec(m.fase ?? '')?.[1] ?? ''}-${+(/fase-(\d+)/.exec(m.fase ?? '')?.[1] ?? 0)}`;
    this.g.fila = [...this.g.fila, { dono: this.dono, codigo, ...(inf ? { largada: l!.id } : {}), nome, quando: Date.now(), vezes: 0 }].slice(-CABEM); this.grava();
  }
  // Toda troca de tela passa por aqui. Fora de corrida e sem pressa: pede a pista de quem vai largar e sobe o que falta
  tela(s: string) { clearTimeout(this.t); clearTimeout(this.t2); if (!this.livre(s)) return; if (SERVE.includes(s) && this.boas.length < 2) this.t2 = window.setTimeout(() => void this.busca(), 60); this.agenda(1800); }
  private livre(s = conta.naTela) { return this.aberto && !!s && s !== 'pause' && navigator.onLine; }
  private agenda(ms: number) { clearTimeout(this.t); if (this.livre() && this.esperando) this.t = window.setTimeout(() => void this.roda(), Math.max(ms, this.espera - Date.now())); }
  private async busca() {
    if (!this.livre() || !SERVE.includes(conta.naTela) || this.boas.length >= 2 || this.pedindo) return; if (conta.ocupada) { this.t2 = window.setTimeout(() => void this.busca(), 500); return; } const dono = this.dono; this.pedindo = true; let bem = false; this.mudou();
    await conta.faz(async (n, vale) => { for (let i = this.boas.length; i < 2; i++) { try { const l = await n.chama<{ id: string; semente: string }>('largar'); if (!vale() || dono !== this.dono) return; this.estoque.push({ ...l, quando: Date.now(), dono }); bem = true; } catch (e) { if ((e as Error).message === 'perfil_fechado') { this.perfil(false); return; } throw e; } } }, 'mudo');
    this.pedindo = false; if (bem) this.chegaram(this.boas.map(l => l.semente)); this.mudou();
  }
  private async roda() {
    if (!this.livre()) return; if (conta.ocupada) { this.agenda(1200); return; } const q = this.g.fila.find(x => x.dono === this.dono); if (!q) return; let depois = 2300;
    await conta.faz(async (n, vale) => {
      try { const v = await n.corrida<Veredito>(q.codigo, q.largada); if (!vale()) return; this.tira(q); if (v.situacao === 'valida') { for (const [k, x] of disputa(q.dono, decodifica(q.codigo).meta, v.r, q.quando)) this.g.marcas[k] = Math.max(this.g.marcas[k] ?? -Infinity, x); }
        this.diz(v.situacao === 'revisao' ? `${q.nome}: ficou em revisão. Só entra depois que alguém olhar.` : v.novas.length ? `${q.nome}: conferida, marca nova no ranking.` : `${q.nome}: conferida, sem passar das suas marcas.`); }
      catch (e) {
        if (!vale()) return; const m = String((e as Error)?.message ?? ''), f = traduz(e); if (f.tipo === 'sessao') throw e;
        if (Object.hasOwn(RECUSA, m)) { this.tira(q); if (m === 'perfil_fechado') this.perfil(false); else this.diz(`${q.nome}: não entrou, ${RECUSA[m]}.`); }
        else if (m === 'muitos_hoje') this.espera = Date.now() + 216e5; else if (m === 'devagar') depois = 4000;
        else { q.vezes++; if (q.vezes > 8) { this.tira(q); this.diz(`${q.nome}: não consegui enviar.`); } this.espera = Date.now() + Math.min(36e5, 8000 * 2 ** q.vezes); if (f.tipo === 'rede') { this.grava(); throw e; } }
      }
    }, 'mudo'); this.grava(); this.mudou(); this.agenda(depois);
  }
  private tira(q: Envio) { this.g.fila = this.g.fila.filter(x => x.codigo !== q.codigo || x.dono !== q.dono); }
}
export const valendo = new Valendo();
