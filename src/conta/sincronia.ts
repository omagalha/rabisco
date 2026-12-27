import { conta, type Conta } from '.';
import { active, cfg, escuta, persist, slots } from '../save';
import { BANCADA } from '../relogio';
import { Cofre } from './cofre';
import type { Situacao } from './jogo';
import { traduz } from './regras';
import { acha, acorda, anota, cansou, falhou, le, para, pode, quando, tira, type Fila } from './fila';
// A sincronização automática. Só decide a hora: quem envia e traz é o Cofre.
// Nunca durante uma corrida, uma cena ou a pausa. Não há relógio perguntando de tempos em tempos: tudo parte de uma gravação, de uma troca de tela ou da volta da internet.
export type Andamento = 'sincronizado' | 'pendente' | 'sincronizando' | 'offline' | 'conflito' | 'erro' | 'desligado';
const ONDE = 'rabisco.nuvem.fila', JUNTA = 2500, LOGO = 400, DEMORA = 6e4, ENTRE = 12e3, OUTRO = 2300, LISTA = 6e5; // junta o que mudou por 2,5 s; quem corre sem parar há mais de 1 min sobe logo; 12 s entre dois envios do mesmo jogo
export class Sincronia {
  readonly cofre: Cofre; mudou: () => void = () => {}; enviando = ''; private fila: Fila = []; private t = 0; private t2 = 0; private sujo = 0; private precisaLista = true; private olhadas = 0; private ultimo = { jogo: '', t: 0 }; private saiuEm = 0; private aberta = false;
  constructor(private c: Conta) {
    this.fila = le(this.lido()); const k = this.cofre = new Cofre(c); k.parado = () => !this.correndo; k.trocou = () => c.trouxe(); k.olhou = () => { this.precisaLista = false; this.olhadas = Date.now(); this.confere(); }; k.subiu = (d, j) => { this.poe(tira(this.fila, d, j)); };
    const s = c.saiu, a = c.apagou; c.saiu = () => { s(); clearTimeout(this.t); this.precisaLista = true; c.marca(''); }; c.apagou = d => { a(d); this.poe(this.fila.filter(p => p.dono !== d)); };
  }
  private get correndo() { return !this.c.naTela || this.c.naTela === 'pause'; }
  private get vale() { return !BANCADA && this.c.passo === 'dentro' && !!this.cofre.eu; }
  get ligado() { return cfg.sozinho !== false; }
  private lido() { try { return localStorage.getItem(ONDE); } catch { return null; } }
  private poe(f: Fila) { if (f === this.fila) return; this.fila = f; try { if (f.length) localStorage.setItem(ONDE, JSON.stringify(f)); else localStorage.removeItem(ONDE); } catch { /* sem espaço: a etiqueta de cada jogo refaz a fila */ } this.mostra(); }
  abre() {
    if (this.aberta) return; this.aberta = true; escuta.gravou = () => { this.sujo ||= Date.now(); if (!this.correndo) this.agenda(); }; escuta.outra = () => { this.fila = le(this.lido()); this.mostra(); if (this.c.naTela === 'home') this.c.trouxe(); };
    this.c.aoMudarTela = s => this.tela(s); addEventListener('online', () => { if (!this.vale) return; this.poe(acorda(this.fila, this.cofre.eu, true)); this.precisaLista ||= !this.cofre.la; this.agenda(1500); }); addEventListener('offline', () => this.mostra());
    document.addEventListener('visibilitychange', () => { if (document.hidden) { this.saiuEm = Date.now(); void this.despede(); } else { this.indo(false); if (Date.now() - this.saiuEm > 3e5) this.precisaLista = true; if (!this.correndo) this.agenda(); } }); addEventListener('pagehide', () => { void this.despede(); });
    this.poe(acorda(this.fila, this.cofre.eu, false)); this.sujo = Date.now(); this.confere(); this.tela(this.c.naTela);
  }
  private tela(s: string) { if (this.correndo) { clearTimeout(this.t); clearTimeout(this.t2); return; } if (this.cofre.adiado) { this.cofre.adiado = false; persist(); } if (s === 'home' && Date.now() - this.olhadas > LISTA) this.precisaLista = true; this.agenda(); }
  // Marca a próxima vez. Sem nada a fazer, não marca
  private agenda(ms = -1) {
    clearTimeout(this.t); clearTimeout(this.t2); if (this.vale && this.sujo && !this.correndo) this.t2 = window.setTimeout(() => { if (this.sujo && !this.correndo) this.confere(); }, 600); // a fila é gravada logo, mesmo que o envio ainda espere
    if (!this.vale || !this.ligado || this.correndo) return; const t = Date.now(), q = quando(this.fila, this.cofre.eu, t), algo = this.sujo || this.precisaLista || this.traz().length; if (!algo && q === null) return;
    const u = this.ultimo, p = this.proximo(true), desde = Math.min(this.sujo || t, p?.desde ?? t); let d = ms >= 0 ? ms : algo || p && !p.tentativas ? t - desde > DEMORA ? LOGO : JUNTA : q!; d = Math.max(d, u.t + (p && p.jogo !== u.jogo ? OUTRO : ENTRE) - t); if (this.fila.some(x => x.dono === this.cofre.eu && x.tentativas) && !this.sujo && q !== null) d = Math.max(d, q);
    this.t = window.setTimeout(() => void this.roda(), Math.min(d, 2e9));
  }
  // Compara cada jogo desta conta com o que ela sabe da nuvem e acerta a fila. Não usa a rede
  confere() {
    const eu = this.cofre.eu; if (!this.vale) return; let f = this.fila; const t = Date.now();
    for (const s of slots()) { const v = s?.nuvem; if (!s || !v || v.dono !== eu) continue; const e = this.cofre.estado(s), p = acha(f, eu, v.jogo);
      if (e === 'igual' || e === 'nuvem') f = p?.parada === 'erro' && e === 'nuvem' ? f : tira(f, eu, v.jogo); else if (e === 'diverge' || e === 'sumiu') f = para(anota(f, eu, v.jogo, t), eu, v.jogo, e === 'sumiu' ? 'sumiu' : 'conflito'); else { if (p && (p.parada === 'conflito' || p.parada === 'sumiu') && this.cofre.la) f = tira(f, eu, v.jogo); f = anota(f, eu, v.jogo, this.sujo || t); } }
    f = f.filter(p => p.dono !== eu || this.cofre.onde(p.jogo) >= 0); this.sujo = 0; if (f.length !== this.fila.length || f.some((p, i) => p !== this.fila[i])) this.poe(f); else this.mostra(); // o jogo saiu deste aparelho: não há o que enviar
  }
  private proximo(qualquer = false) { const eu = this.cofre.eu, t = Date.now(), a = active()?.nuvem?.jogo, l = this.fila.filter(p => p.dono === eu && !cansou(p) && (qualquer ? !p.parada : pode(p, t))); return l.find(p => p.jogo === a) ?? l.sort((x, y) => x.desde - y.desde)[0] ?? null; }
  private traz() { return this.c.naTela === 'home' ? slots().flatMap(s => s?.nuvem && s.nuvem.dono === this.cofre.eu && this.cofre.la && this.cofre.estado(s) === 'nuvem' && !acha(this.fila, s.nuvem.dono, s.nuvem.jogo)?.parada ? [s.nuvem.jogo] : []) : []; }
  private get quieta() { return !this.c.trocando && !this.cofre.vista; } // ele está digitando ou comparando: espera
  private async roda(saindo = false) {
    clearTimeout(this.t); if (!this.vale || !this.ligado || this.correndo && !saindo) return; if (!this.quieta) return; if (this.c.ocupada) { if (!saindo) this.agenda(1000); return; }
    if (this.sujo) this.confere(); if (!navigator.onLine) { this.mostra(); return; } if (!this.precisaLista && !this.proximo() && !this.traz().length) { this.agenda(); return; }
    await this.c.faz(async (n, vale) => {
      const eu = this.cofre.eu; if (this.precisaLista && !saindo) try { await this.cofre.olha(n); } catch (e) { const p = this.proximo(true); if (traduz(e).tipo === 'rede' && p) this.poe(falhou(this.fila, eu, p.jogo, Date.now(), Math.random())); this.precisaLista = false; this.olhadas = 0; throw e; } // sem resposta: não insiste na lista; volta com a internet, ao voltar ao menu ou na próxima tentativa da fila
      if (!vale() || eu !== this.cofre.eu || this.correndo && !saindo) return; const p = this.proximo(), s = p && slots()[this.cofre.onde(p.jogo)];
      if (p && s) { this.enviando = p.jogo; this.mudou(); this.ultimo = { jogo: p.jogo, t: Date.now() }; try { await this.cofre.sobe(n, s); } catch (e) { await this.tropeca(n, eu, p.jogo, e, vale); } finally { this.enviando = ''; } }
      else for (const j of saindo ? [] : this.traz()) { try { if (await this.cofre.avanca(n, j, () => vale() && this.c.naTela === 'home' && !this.correndo)) this.c.trouxe(); } catch (e) { const q = traduz(e); if (q.tipo !== 'recado') throw e; this.poe(para(anota(this.fila, eu, j, Date.now()), eu, j, 'erro', q.texto)); } }
    }, 'mudo'); this.mostra(); if (!saindo) this.agenda();
  }
  private async tropeca(n: Parameters<Cofre['olha']>[0], eu: string, jogo: string, e: unknown, vale: () => boolean) {
    const q = traduz(e), m = String((e as Error)?.message ?? ''), t = Date.now(); if (q.tipo === 'sessao') throw e;
    if (q.tipo === 'rede') { this.poe(falhou(this.fila, eu, jogo, t, Math.random())); throw e; }
    if (m === 'conflito' || m === 'sumiu' || m === 'outra_sessao') { if (vale() && eu === this.cofre.eu) await this.cofre.olha(n); return; } // olhar de novo já reconhece um envio que tinha chegado, ou marca o conflito
    if ((e as { status?: number })?.status === 429 && m !== 'muitos_hoje') { this.poe(falhou(this.fila, eu, jogo, t, Math.random())); return; }
    this.poe(para(this.fila, eu, jogo, 'erro', q.texto));
  }
  // A página está saindo de vista: última chance de subir. O navegador termina o pedido sozinho se couber; se não, fica para a próxima abertura
  private async despede() { if (!this.vale || !this.ligado) return; if (this.sujo) this.confere(); if (!this.proximo() || !navigator.onLine) return; this.indo(true); await this.roda(true); this.indo(false); }
  private indo(v: boolean) { void import('./nuvem').then(m => { m.saida.indo = v && document.hidden; }, () => {}); }
  // ——— Para a tela ———
  andamento(s = active()): Andamento | null {
    const v = s?.nuvem; if (!s || !v || v.dono !== this.cofre.eu) return null; const p = acha(this.fila, v.dono, v.jogo); if (this.enviando === v.jogo) return 'sincronizando'; if (p?.parada === 'erro') return 'erro'; const e: Situacao = this.cofre.estado(s);
    if (e === 'diverge' || e === 'sumiu' || p?.parada) return 'conflito'; if (e === 'igual') return 'sincronizado'; if (e === 'nuvem') return 'pendente'; if (!navigator.onLine || this.c.rede === 'sem') return 'offline'; return p && cansou(p) ? 'erro' : this.ligado ? 'pendente' : 'desligado';
  }
  recado(s = active()) { const v = s?.nuvem; return v ? acha(this.fila, v.dono, v.jogo)?.recado ?? '' : ''; }
  get falta() { return this.fila.some(p => p.dono === this.cofre.eu); }
  private mostra() { const a = this.vale ? this.andamento() : null, v = active()?.nuvem, p = v && acha(this.fila, v.dono, v.jogo); this.c.marca(a === 'pendente' && p?.tentativas || a === 'offline' || a === 'conflito' || a === 'erro' ? a : ''); this.mudou(); } // no menu, a espera normal de alguns segundos não aparece: só quando algo falhou
  alterna() { cfg.sozinho = !this.ligado; if (this.ligado) { this.sujo ||= Date.now(); this.agenda(300); } else clearTimeout(this.t); this.mostra(); }
  denovo() { this.poe(acorda(this.fila, this.cofre.eu, true)); this.precisaLista = true; void this.roda(); }
}
export const sinc = new Sincronia(conta);
