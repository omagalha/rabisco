import type { Conta } from '.';
import type { Nuvem } from './nuvem';
import { escuta, gravacao, persist, active, slots, poeNoLugar, versoes, antesDaVersao, PONTUACAO, type Save } from '../save';
import { saudavel } from '../resgate';
import { copia, copias, esqueceCopias, inteira, type Copia } from './copias';
import { GRANDE, desembrulha, embrulha, essencia, marcaDe, mesma, novoNumero, situacao, type Linha, type Situacao, type Vinculo } from './jogo';
// Guardar, restaurar e comparar. Aqui estão as ações do jogador e as duas que a sincronia.ts faz sozinha: subir o que mudou só aqui (sobe) e trazer o que mudou só lá (avanca).
// Quando os dois lados mudaram, ninguém escolhe por ele. Nenhuma falha de rede muda o jogo salvo.
export type Vista = '' | 'vincula' | 'compara' | 'lista' | 'copias';
export interface Candidato { de: 'nuvem' | 'copia' | 'anterior' | 'versao'; save: Save; vinculo: Vinculo | null; quando: number; lugar: number } // lugar: onde entra neste aparelho; -1 = não cabe. vinculo nulo = jogo de visitante
export interface Anterior { rev: number; quando: number }
export interface Foto { lugar: number; quando: number; save: Save }
const bytes = (t: string) => new TextEncoder().encode(t).length, codigo = (e: unknown) => String((e as Error)?.message ?? ''), falha = (m: string) => Object.assign(new Error(m), { status: 400, code: m });
export class Cofre {
  vista: Vista = ''; la: Linha[] | null = null; anteriores: Anterior[] = []; outro: Candidato | null = null; private revLa = 0; private visto = ''; // visto: a marca do jogo daqui na hora da comparação
  trocou: () => void = () => {}; olhou: () => void = () => {}; subiu: (dono: string, jogo: string) => void = () => {}; parado: () => boolean = () => true; adiado = false; // adiado: há resposta da nuvem para gravar quando a corrida acabar
  constructor(private c: Conta) { c.saiu = () => { this.fecha(); this.la = null; }; c.apagou = dono => this.solta(dono); c.entrou = n => this.olha(n); }
  get eu() { return this.c.ficha?.id ?? ''; }
  private marca(s: Save) { return marcaDe(embrulha(s, versoes())); }
  // A conta é cara para um celular fraco: guarda o resultado até a próxima gravação
  private sabe = new WeakMap<Save, { vez: number; marca: string; feito: string }>();
  private impressao(s: Save) { let q = this.sabe.get(s); if (q?.vez !== escuta.vez) this.sabe.set(s, q = { vez: escuta.vez, marca: this.marca(s), feito: essencia(s) }); return q!; }
  estado(s = active()): Situacao { if (!s) return 'solto'; if (!s.nuvem || s.nuvem.dono !== this.eu) return s.nuvem ? 'outra' : 'solto'; const q = this.impressao(s); return situacao(s.nuvem, this.eu, q.marca, this.la, q.feito); }
  linha(s = active()) { return this.la?.find(l => l.id === s?.nuvem?.jogo) ?? null; }
  onde(jogo: string) { return slots().findIndex(s => s?.nuvem?.jogo === jogo && s.nuvem.dono === this.eu); }
  copias(): Copia[] { return copias(this.eu); }
  fecha() { this.vista = ''; this.outro = null; this.visto = ''; }
  private grava() { if (this.parado()) { this.adiado = false; persist(); } else this.adiado = true; } // nada é gravado no meio de uma corrida
  private fica(jogo: string, v: Vinculo) { const s = slots()[this.onde(jogo)]; if (s) s.nuvem = v; } // procura de novo: enquanto a resposta vinha, o lugar pode ter mudado
  // O que a nuvem tem. Se uma gravação daqui chegou lá e só a resposta se perdeu, reconhece pela marca
  async olha(n: Nuvem) {
    const eu = this.eu; if (!eu) return; const la = await n.jogos(); if (eu !== this.eu) return; this.la = la; let mudou = false;
    for (const s of slots()) { const v = s?.nuvem, l = v && v.dono === eu ? la.find(x => x.id === v.jogo) : null; if (!s || !v || !l || l.rev <= v.rev) continue; const minha = l.marca === v.tentou, feito = minha ? v.tentouFeito : l.marca === this.marca(s) ? essencia(s) : null; if (feito === null) continue; s.nuvem = { dono: v.dono, jogo: v.jogo, rev: l.rev, marca: l.marca, quando: l.quando, ...(feito ? { feito } : {}) }; mudou = true; }
    if (mudou) this.grava(); this.olhou();
  }
  // Guardar: visitante confirma o vínculo primeiro; se a nuvem mudou desde a última vez, compara antes
  guarda(confirmou = false) {
    const s = active(), eu = this.eu; if (!s || !eu) return; if (s.nuvem && s.nuvem.dono !== eu) return this.diz('Este jogo pertence a outra conta. Entre nela para guardar.'); if (!s.nuvem && !confirmou) { this.vista = 'vincula'; this.c.recado = ''; this.c.mudou(); return; }
    this.vista = ''; return this.c.faz(async (n, vale) => {
      await this.olha(n); if (!vale()) return; const l = this.linha(s);
      if (s.nuvem && l && !mesma(s.nuvem, l) && l.marca !== this.marca(s)) { await this.busca(n, l, vale); return; }
      if (s.nuvem && l && this.estado(s) === 'igual') { this.subiu(eu, l.id); this.c.recado = 'Já está tudo guardado.'; return; }
      await this.manda(n, s, l ? l.rev : 0, vale, false);
    });
  }
  // O envio em si, igual para o botão e para o automático. Anota antes o que vai mandar: se a resposta se perder, o próximo olhar reconhece
  private async envia(n: Nuvem, s: Save, base: number, troca: boolean) {
    const eu = this.eu, v = s.nuvem!, texto = embrulha(s, versoes()), marca = marcaDe(texto), feito = essencia(s); if (bytes(texto) > GRANDE) throw falha('jogo_grande');
    v.tentou = marca; v.tentouFeito = feito; this.grava(); const r = await n.guarda(v.jogo, base, texto, marca, slots().indexOf(s) + 1, eu, troca);
    this.fica(v.jogo, { dono: eu, jogo: v.jogo, rev: r.rev, marca, quando: r.quando, feito }); const l = this.la?.find(x => x.id === v.jogo); if (l) { l.rev = r.rev; l.marca = marca; l.quando = r.quando; } this.grava(); this.subiu(eu, v.jogo);
  }
  // Pelo botão. base = a revisão que o jogador viu; se outro aparelho gravou depois disso, o servidor recusa e a comparação volta
  private async manda(n: Nuvem, s: Save, base: number, vale: () => boolean, troca: boolean) {
    const nascia = !s.nuvem; s.nuvem ??= { dono: this.eu, jogo: novoNumero(), rev: 0, marca: '', quando: 0 }; if (nascia) { persist(); if (gravacao.falhou) { delete s.nuvem; this.c.recado = 'O aparelho está sem espaço para gravar. Nada mudou.'; return; } } // o número nasce antes do envio: se a resposta se perder, a próxima tentativa é o mesmo jogo, e não outro
    try { await this.envia(n, s, base, troca); if (!vale()) return; await this.olha(n); if (vale()) { this.fecha(); this.c.recado = 'Guardado na nuvem.'; } }
    catch (e) {
      const m = codigo(e); if (m === 'nuvem_cheia' || m === 'jogo_invalido' || m === 'jogo_grande') { if (nascia) { delete s.nuvem; persist(); } throw e; } // recusado de vez: não fica preso à conta
      if (m === 'conflito' && vale()) { await this.olha(n); const l = this.linha(s); if (l && vale()) { await this.busca(n, l, vale); return; } } if (m === 'sumiu' && vale()) await this.olha(n); throw e;
    }
  }
  // Sozinho: um pedido só, em cima da revisão que este aparelho conhece. Se a nuvem estiver diferente, o servidor recusa
  sobe(n: Nuvem, s: Save) { return this.envia(n, s, s.nuvem!.rev, false); }
  // Sozinho: aqui nada mudou e a nuvem andou. Traz, com cópia do que estava aqui. ainda: continua tudo como estava quando pediu?
  async avanca(n: Nuvem, jogo: string, ainda: () => boolean): Promise<boolean> {
    const l = this.la?.find(x => x.id === jogo); if (!l) return false; const g = await n.jogo(jogo), i = this.onde(jogo), s = slots()[i]; if (!g || !s || !ainda() || this.estado(s) !== 'nuvem') return false;
    const a = desembrulha(g.texto, PONTUACAO); if ('erro' in a) throw falha(a.erro === 'novo' ? 'jogo_antigo' : 'jogo_estragado'); if (marcaDe(g.texto) !== g.marca) throw falha('jogo_estragado');
    if (!copia(s, versoes(), Date.now(), true)) throw falha('sem_espaco'); if (!poeNoLugar(i, { ...a.save, nuvem: { dono: this.eu, jogo, rev: g.rev, marca: g.marca, quando: g.quando, feito: essencia(a.save) } }, false)) throw falha('sem_espaco');
    l.rev = g.rev; l.marca = g.marca; l.quando = g.quando; return true;
  }
  private async busca(n: Nuvem, l: Linha, vale: () => boolean, rev = 0) {
    const g = await n.jogo(l.id, rev); if (!vale()) return; if (!g) { await this.olha(n); this.c.recado = 'Este jogo não está mais na nuvem.'; return; }
    const a = desembrulha(g.texto, PONTUACAO); if (marcaDe(g.texto) !== g.marca && !('erro' in a && a.erro === 'novo')) { this.c.recado = rev ? 'Esta versão está estragada. Nada mudou aqui.' : 'O jogo da nuvem está estragado. Nada mudou aqui; tente uma versão anterior, em Cópias.'; return; }
    this.propoe(rev ? 'anterior' : 'nuvem', g.texto, { dono: this.eu, jogo: l.id, rev: rev || g.rev, marca: g.marca, quando: g.quando }, g.quando, rev ? l.rev : g.rev);
  }
  // Prepara a comparação. Daqui até a escolha, nada muda
  private propoe(de: Candidato['de'], texto: string, vinculo: Vinculo | null, quando: number, revLa: number, fixo = -1) {
    const a = desembrulha(texto, PONTUACAO); if ('erro' in a) { this.c.recado = a.erro === 'novo' ? 'Este jogo foi guardado por uma versão mais nova. Atualize a página para abrir.' : 'Não consegui ler este jogo. Nada mudou aqui.'; return; }
    const la = fixo >= 0 ? fixo : vinculo ? this.onde(vinculo.jogo) : -1, lugar = la >= 0 ? la : slots().findIndex(s => !s), s = slots()[la]; this.outro = { de, save: a.save, vinculo, quando, lugar }; this.revLa = revLa; this.visto = s ? this.marca(s) : ''; this.vista = 'compara';
  }
  daqui() { const o = this.outro; return !o ? null : o.de === 'versao' ? slots()[o.lugar] : o.vinculo ? slots()[this.onde(o.vinculo.jogo)] ?? null : null; }
  mostraLista() { return this.c.faz(async (n, vale) => { await this.olha(n); if (vale()) { this.fecha(); this.vista = 'lista'; } }); }
  ve(id: string) { const l = this.la?.find(x => x.id === id); if (!l) return; return this.c.faz(async (n, vale) => { await this.olha(n); const q = this.la?.find(x => x.id === id); if (!q || !vale()) return; const s = slots()[this.onde(id)]; if (s && this.marca(s) === q.marca) { this.c.recado = 'Este jogo já está igual aqui e na nuvem.'; return; } await this.busca(n, q, vale); }); }
  // Cópias: as deste aparelho aparecem mesmo sem internet
  mostraCopias() { const l = this.eu ? this.linha() : null; this.fecha(); this.anteriores = []; this.vista = 'copias'; if (!l) { this.c.recado = ''; this.c.mudou(); return; } return this.c.faz(async (n, vale) => { const a = await n.anteriores(l.id); if (vale()) this.anteriores = a; }); }
  usaCopia(id: string) { const c = this.copias().find(x => x.id === id); if (!c) return; if (!inteira(c)) return this.diz('Esta cópia está estragada. Nada mudou.'); this.c.recado = ''; this.propoe('copia', c.texto, c.vinculo.dono ? c.vinculo : null, c.quando, this.la?.find(l => l.id === c.vinculo.jogo)?.rev ?? 0); this.c.mudou(); }
  usaAnterior(rev: number) { const l = this.linha(); if (l) return this.c.faz((n, vale) => this.busca(n, l, vale, rev)); }
  // Como estavam os jogos antes da última atualização do RABISCO. Cada um só volta ao próprio lugar, e nunca o de outra conta
  fotos(): Foto[] {
    const f = antesDaVersao(); if (!f || (f.dados.esquema ?? 1) > versoes().esquema) return [];
    return f.dados.slots.flatMap((s, i) => { if (!s || !saudavel(s)) return []; const q = slots()[i], d = s.nuvem, a = q?.nuvem; if (d && d.dono !== this.eu || a && a.dono !== this.eu) return []; if (q ? d && d.jogo !== a?.jogo : d && this.onde(d.jogo) >= 0) return []; if (q && essencia(q) === essencia(s)) return []; return [{ lugar: i, quando: f.quando, save: s }]; });
  }
  usaFoto(lugar: number) { const f = this.fotos().find(x => x.lugar === lugar), v = antesDaVersao(); if (!f || !v) return; this.c.recado = ''; this.propoe('versao', embrulha(f.save, { v: v.dados.v ?? 1, esquema: v.dados.esquema ?? 1 }), slots()[lugar]?.nuvem ?? f.save.nuvem ?? null, f.quando, 0, lugar); this.c.mudou(); }
  // Ficar com o outro: guarda uma cópia do daqui, troca, e só então conta que deu certo
  async aceita() {
    if (!this.outro || !await this.c.livre()) return; const o = this.outro; if (!o || o.vinculo && o.vinculo.dono !== this.eu) return; const s = this.daqui(), i = s ? slots().indexOf(s) : -1, lugar = i >= 0 ? i : o.de === 'versao' ? o.lugar : slots().findIndex(q => !q);
    if (lugar < 0) return this.diz('Os três lugares deste aparelho estão ocupados. Libere um em Carregar partida.');
    if (s && this.marca(s) !== this.visto || !s && slots()[lugar]) { this.fecha(); return this.diz('Seu jogo mudou enquanto você olhava. Compare de novo.'); }
    if (s && !copia(s, versoes(), Date.now())) return this.diz('Não consegui fazer a cópia de segurança. Nada mudou.');
    if (!poeNoLugar(lugar, { ...o.save, ...(o.vinculo ? { nuvem: { ...o.vinculo, ...(o.de === 'nuvem' ? { feito: essencia(o.save) } : {}) } } : {}) })) return this.diz('O aparelho está sem espaço para gravar. Nada mudou.');
    this.fecha(); if (o.vinculo) this.subiu(o.vinculo.dono, o.vinculo.jogo); this.trocou(); this.diz(s ? 'Pronto. O jogo que estava aqui ficou em Cópias.' : `Pronto. Está em Carregar partida, no lugar ${lugar + 1}.`);
  }
  // Ficar com o daqui: manda por cima da revisão comparada. A nuvem guarda a versão anterior, marcada para durar
  mantem() { const o = this.outro, s = this.daqui(); if (!o || !s || o.de !== 'nuvem') return; return this.c.faz((n, vale) => this.manda(n, s, this.revLa, vale, true)); }
  tira(id: string) { const l = this.la?.find(x => x.id === id); if (!l) return; return this.c.faz(async (n, vale) => { await n.tira(id, l.rev, this.eu); await this.olha(n); if (vale()) this.c.recado = 'Tirado da nuvem. Neste aparelho, nada mudou.'; }); }
  // Conta apagada: os jogos continuam aqui, livres de novo
  private solta(dono: string) { for (const s of slots()) if (s?.nuvem?.dono === dono) delete s.nuvem; persist(); esqueceCopias(dono); }
  private diz(t: string) { this.c.recado = t; this.c.mudou(); }
}
