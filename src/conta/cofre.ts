import type { Conta } from '.';
import type { Nuvem } from './nuvem';
import { gravacao, persist, active, slots, poeNoLugar, versoes, PONTUACAO, type Save } from '../save';
import { copia, copias, esqueceCopias, type Copia } from './copias';
import { GRANDE, desembrulha, embrulha, marcaDe, mesma, novoNumero, situacao, type Linha, type Situacao, type Vinculo } from './jogo';
// Guardar e restaurar, sempre a pedido do jogador. Nada daqui roda durante uma corrida, e nenhuma falha de rede muda o jogo salvo.
export type Vista = '' | 'vincula' | 'compara' | 'lista' | 'copias';
export interface Candidato { de: 'nuvem' | 'copia' | 'anterior'; save: Save; vinculo: Vinculo; quando: number; lugar: number } // lugar: onde entra neste aparelho; -1 = não cabe
export interface Anterior { rev: number; quando: number }
const bytes = (t: string) => new TextEncoder().encode(t).length, codigo = (e: unknown) => String((e as Error)?.message ?? '');
export class Cofre {
  vista: Vista = ''; la: Linha[] | null = null; anteriores: Anterior[] = []; outro: Candidato | null = null; private revLa = 0; private visto = ''; // visto: a marca do jogo daqui na hora da comparação
  constructor(private c: Conta, private trocou: () => void) { c.saiu = () => { this.fecha(); this.la = null; }; c.apagou = dono => this.solta(dono); c.entrou = n => this.olha(n); }
  private get eu() { return this.c.ficha?.id ?? ''; }
  private marca(s: Save) { return marcaDe(embrulha(s, versoes())); }
  estado(): Situacao { const s = active(); return s ? situacao(s.nuvem, this.eu, this.marca(s), this.la) : 'solto'; }
  linha(s = active()) { return this.la?.find(l => l.id === s?.nuvem?.jogo) ?? null; }
  onde(jogo: string) { return slots().findIndex(s => s?.nuvem?.jogo === jogo && s.nuvem.dono === this.eu); }
  copias(): Copia[] { return copias(this.eu); }
  fecha() { this.vista = ''; this.outro = null; this.visto = ''; }
  // O que a nuvem tem. Se uma gravação daqui chegou lá e só a resposta se perdeu, reconhece pela marca
  private async olha(n: Nuvem) {
    const eu = this.eu; if (!eu) return; const la = await n.jogos(); if (eu !== this.eu) return; this.la = la; let mudou = false;
    for (const s of slots()) { const v = s?.nuvem, l = v && v.dono === eu ? la.find(x => x.id === v.jogo) : null; if (v && l && l.rev > v.rev && (l.marca === v.tentou || l.marca === this.marca(s))) { s.nuvem = { dono: v.dono, jogo: v.jogo, rev: l.rev, marca: l.marca, quando: l.quando }; mudou = true; } }
    if (mudou) persist();
  }
  // Guardar: visitante confirma o vínculo primeiro; se a nuvem mudou desde a última vez, compara antes
  guarda(confirmou = false) {
    const s = active(), eu = this.eu; if (!s || !eu) return; if (s.nuvem && s.nuvem.dono !== eu) return this.diz('Este jogo pertence a outra conta. Entre nela para guardar.'); if (!s.nuvem && !confirmou) { this.vista = 'vincula'; this.c.recado = ''; this.c.mudou(); return; }
    this.vista = ''; return this.c.faz(async (n, vale) => {
      await this.olha(n); if (!vale()) return; const l = this.linha(s);
      if (s.nuvem && l && !mesma(s.nuvem, l) && l.marca !== this.marca(s)) { await this.busca(n, l, vale); return; }
      if (s.nuvem && l && l.marca === this.marca(s)) { this.c.recado = 'Já está tudo guardado.'; return; }
      await this.manda(n, s, l ? l.rev : 0, vale);
    });
  }
  // Envia. base = a revisão que o jogador viu; se outro aparelho gravou depois disso, o servidor recusa e a comparação volta
  private async manda(n: Nuvem, s: Save, base: number, vale: () => boolean) {
    const eu = this.eu, texto = embrulha(s, versoes()), marca = marcaDe(texto), nascia = !s.nuvem; if (bytes(texto) > GRANDE) { this.c.recado = 'Este jogo ficou grande demais para a nuvem. Ele continua salvo aqui.'; return; }
    const v = s.nuvem ??= { dono: eu, jogo: novoNumero(), rev: 0, marca: '', quando: 0 }; v.tentou = marca; persist(); // o número nasce antes do envio: se a resposta se perder, a próxima tentativa é o mesmo jogo, e não outro
    if (gravacao.falhou && nascia) { delete s.nuvem; this.c.recado = 'O aparelho está sem espaço para gravar. Nada mudou.'; return; }
    try { const r = await n.guarda(v.jogo, base, texto, marca, slots().indexOf(s) + 1); s.nuvem = { dono: eu, jogo: v.jogo, rev: r.rev, marca, quando: r.quando }; persist(); if (!vale()) return; await this.olha(n); if (vale()) { this.fecha(); this.c.recado = 'Guardado na nuvem.'; } }
    catch (e) {
      const m = codigo(e); if (m === 'nuvem_cheia' || m === 'jogo_invalido' || m === 'jogo_grande') { if (nascia) { delete s.nuvem; persist(); } throw e; } // recusado de vez: não fica preso à conta
      if (m === 'conflito' && vale()) { await this.olha(n); const l = this.linha(s); if (l && vale()) { await this.busca(n, l, vale); return; } } if (m === 'sumiu' && vale()) await this.olha(n); throw e;
    }
  }
  private async busca(n: Nuvem, l: Linha, vale: () => boolean, rev = 0) {
    const g = await n.jogo(l.id, rev); if (!vale()) return; if (!g) { await this.olha(n); this.c.recado = 'Este jogo não está mais na nuvem.'; return; } this.propoe(rev ? 'anterior' : 'nuvem', g.texto, { dono: this.eu, jogo: l.id, rev: rev || g.rev, marca: marcaDe(g.texto), quando: g.quando }, g.quando, rev ? l.rev : g.rev);
  }
  // Prepara a comparação. Daqui até a escolha, nada muda
  private propoe(de: Candidato['de'], texto: string, vinculo: Vinculo, quando: number, revLa: number) {
    const a = desembrulha(texto, PONTUACAO); if ('erro' in a) { this.c.recado = a.erro === 'novo' ? 'Este jogo foi guardado por uma versão mais nova. Atualize a página para abrir.' : 'Não consegui ler este jogo. Nada mudou aqui.'; return; }
    const la = this.onde(vinculo.jogo), lugar = la >= 0 ? la : slots().findIndex(s => !s), s = slots()[la]; this.outro = { de, save: a.save, vinculo, quando, lugar }; this.revLa = revLa; this.visto = s ? this.marca(s) : ''; this.vista = 'compara';
  }
  mostraLista() { return this.c.faz(async (n, vale) => { await this.olha(n); if (vale()) { this.fecha(); this.vista = 'lista'; } }); }
  ve(id: string) { const l = this.la?.find(x => x.id === id); if (!l) return; return this.c.faz(async (n, vale) => { await this.olha(n); const q = this.la?.find(x => x.id === id); if (!q || !vale()) return; const s = slots()[this.onde(id)]; if (s && this.marca(s) === q.marca) { this.c.recado = 'Este jogo já está igual aqui e na nuvem.'; return; } await this.busca(n, q, vale); }); }
  // Cópias: as deste aparelho aparecem mesmo sem internet
  mostraCopias() { const l = this.linha(); this.fecha(); this.anteriores = []; this.vista = 'copias'; if (!l) { this.c.recado = ''; this.c.mudou(); return; } return this.c.faz(async (n, vale) => { const a = await n.anteriores(l.id); if (vale()) this.anteriores = a; }); }
  usaCopia(id: string) { const c = this.copias().find(x => x.id === id); if (!c) return; this.c.recado = ''; this.propoe('copia', c.texto, c.vinculo, c.quando, this.la?.find(l => l.id === c.vinculo.jogo)?.rev ?? 0); this.c.mudou(); }
  usaAnterior(rev: number) { const l = this.linha(); if (l) return this.c.faz((n, vale) => this.busca(n, l, vale, rev)); }
  // Ficar com o outro: guarda uma cópia do daqui, troca, e só então conta que deu certo
  aceita() {
    const o = this.outro; if (!o || this.c.ocupada || o.vinculo.dono !== this.eu) return; const i = this.onde(o.vinculo.jogo), lugar = i >= 0 ? i : slots().findIndex(s => !s), s = slots()[lugar];
    if (lugar < 0) return this.diz('Os três lugares deste aparelho estão ocupados. Libere um em Carregar partida.');
    if (s && this.marca(s) !== this.visto) { this.fecha(); return this.diz('Seu jogo mudou enquanto você olhava. Compare de novo.'); }
    if (s && !copia(s, versoes(), Date.now())) return this.diz('Não consegui fazer a cópia de segurança. Nada mudou.');
    if (!poeNoLugar(lugar, { ...o.save, nuvem: o.vinculo })) return this.diz('O aparelho está sem espaço para gravar. Nada mudou.');
    this.fecha(); this.trocou(); this.diz(s ? 'Pronto. O jogo que estava aqui ficou em Cópias.' : `Pronto. Está em Carregar partida, no lugar ${lugar + 1}.`);
  }
  // Ficar com o daqui: manda por cima da revisão comparada. A nuvem guarda a versão anterior
  mantem() { const o = this.outro, s = o && slots()[this.onde(o.vinculo.jogo)]; if (!o || !s || o.de !== 'nuvem') return; return this.c.faz((n, vale) => this.manda(n, s, this.revLa, vale)); }
  tira(id: string) { const l = this.la?.find(x => x.id === id); if (!l) return; return this.c.faz(async (n, vale) => { await n.tira(id, l.rev); await this.olha(n); if (vale()) this.c.recado = 'Tirado da nuvem. Neste aparelho, nada mudou.'; }); }
  // Conta apagada: os jogos continuam aqui, livres de novo
  private solta(dono: string) { for (const s of slots()) if (s?.nuvem?.dono === dono) delete s.nuvem; persist(); esqueceCopias(dono); }
  private diz(t: string) { this.c.recado = t; this.c.mudou(); }
}
