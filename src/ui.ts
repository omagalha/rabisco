import { COLECOES, PRESETS, choosePreset } from './skin-presets';
import { ACESSORIOS, CORES, TRACOS, PADRAO, type Skin } from './skins';
import { active, calmo, cfg, choose, create, erase, gravacao, persist, persistCfg, resgate, slots, type Save } from './save';
import { pontos, relogio } from './medidas';
import { BANCADA, agora, lojaPedida } from './relogio';
import { LOGO, logotipo } from './traco';
import { ABERTAS, MUNDOS, faseAberta, mundoAberto, mundoAtual, mundoDe, proxima, saldo } from './conteudo';
import { cumpreTudo, descreve } from './conteudo/objetivos';
import type { Fase, Mundo } from './conteudo/tipos';
import { POR_FOLHA, bobina, cadeado, capa, estrelas, figuraAbre, mapa, mapaSegue, nuvem, folhaVoa, paginaCede, paginaGibi, peca, pedra, pontas, pranchaDobra, seloDe, visto } from './desenhos';
import { FAIXAS } from './infinito/faixas';
import { regraDe } from './regras';
import { ATUAL, edicaoDe, type Edicao } from './infinito/edicoes';
import type { FimSemFim, RegistroSemFim } from './infinito/registro';
import { marcasDaEdicao } from './infinito/temporadas';
import type { Progresso, Registro } from './progresso';
import type { ResultadoCorrida } from './resultado';
import type { Album } from './album';
import { saldoAlbum } from './premia';
import { fimAlem, telaAlem, type FimAlem, type Vista } from './alem-telas';
import { ehAlem } from './alem';
import type { Aba, Agenda } from './agenda';
import type { Pose, Vitrine } from './vitrine';
import { personagens, vestido, recebeItens } from './estojo';
import { trazPintor } from './cosmeticos/pintor';
import type { MeuCaderno } from './meu-caderno';
import { porVer } from './historia/roteiro';
import type { Estante } from './replay/estante';
import type { Meta } from './replay/formato';
import type { Situacao } from './replay/identidade';
import type { Tipo } from './replay/comparacao';
import { cent, placar, type Duelo } from './replay/duelo';
import type { Falha } from './treino/diagnostico';
import type { Envio } from './replay/envio';
import type { Corrida } from './replay/formato';
import { saldoDe, type Recibo } from './paga';
import { LIGADA, conta } from './conta';
import { valendo } from './comunidade/valendo';
import type { Comunidade } from './comunidade';
import type { Palco, Salas } from './salas';
import { ABERTO } from './salas/endereco';
import { seguro } from './conta/regras';
import { emDia, faltamHoje } from './desafia';
import { sfx } from './audio';
import { curta, diaDe, type Dia } from './desafios/datas';
import { desafio, type Saldo } from './desafios/motor';

const POR_PRATELEIRA = 4; // cadernos por prateleira da estante
export type Screen = '' | 'home' | 'skin' | 'slots' | 'cfg' | 'pause' | 'end' | 'mundos' | 'mapa' | 'caderno' | 'lab' | 'semfim' | 'fimsf' | 'album' | 'desafios' | 'fimdia' | 'perfil' | 'acerto' | 'vitrine' | 'duelo' | 'confronto' | 'enviar' | 'receber' | 'laudo' | 'comunidade' | 'salas' | 'alem';
export type { Pose } from './vitrine';
export interface Resultado { r: ResultadoCorrida; reg: Registro | null; fase: Fase; liberou: Fase | null; caderno: Mundo | null; ganhou: Recibo | null; duelo?: Duelo | null; falhas?: Falha[]; treina?: boolean; erros?: Falha[]; dominou?: string; alem?: FimAlem } // liberou, caderno = o que acabou de abrir; ganhou = Grafite e XP desta corrida
interface Hooks { palco: Palco; oficina: { abre(): Promise<boolean>; testando(): boolean }; play(f?: Fase): void; semFim(): void; preparaSemFim(): void; dia(outra?: boolean): void; preparaDia(): void; encerra(): void; resume(): void; quit(s?: Screen): void; fases(): readonly Fase[]; atual(): Fase; abre(m: string): Promise<boolean>; prepara(f: Fase): void; borracha(): HTMLCanvasElement; changed(): void; pose(p: Pose): void; retrato(s: Skin): HTMLCanvasElement; nivel(): number; abriu(): void; mudou(s: Screen): void; lab2: { corridas(): { m: Meta; nome: string }[]; abre(id: string): Promise<{ nome: string; falhas: Falha[] } | null> } | null; treino: { treinando(): boolean; examina(): Promise<Falha[]>; treina(i: number): void }; historia: { ver(id: string): void; prologo(): void; traz(): void; pula(): void; noPrologo(): boolean }; corridas: { estante: Estante; rivais(q: { onde: 'campanha' | 'dia' | 'infinito'; fase?: Fase; edicao?: Edicao }): { tempo: Meta | null; pontos: Meta | null; longe: Meta | null }; duela(q: { onde: 'campanha' | 'dia' | 'infinito'; fase?: Fase }, t: Tipo): void; assiste(id: string): void; repete(id: string): void; situacao(m: Meta): Situacao; veio(): { onde: string; id: string } | null; gravada(): string; recebidas: Estante; recebe(s: string): Promise<string>; abreRecebida(id: string): Promise<string>; aceita(): void; revanche(): void; desafio(): { meta: Meta; vale: Tipo; porque: string; aberto: boolean } | null } }
const AVIAO = '<svg class="fan" viewBox="0 0 40 40" aria-hidden="true"><path d="M5 19L35 6L27 34L18 24zM18 24L35 6M18 24L17 34L22 28"/></svg>'; // o aviãozinho de papel
const FANTASMA = '<svg class="fan" viewBox="0 0 40 40" aria-hidden="true"><circle cx="23" cy="8" r="5"/><path d="M21 13L17 24L24 29L22 37M17 24L11 29L5 27M20 16L28 20L33 16M20 16L12 19"/></svg>';
const mesma = (a: Skin, b: Skin) => a.acc === b.acc && a.cor === b.cor && a.traco === b.traco && (a.preset ?? '') === (b.preset ?? '');
const presetId = (s: Skin) => s.preset ?? (mesma(s, PADRAO) ? 'rabisco' : '');
export const nomeDe = (s: Skin) => PRESETS.find(p => p.id === presetId(s))?.nome ?? 'Seu rabisco';
const chave = (s: Skin) => JSON.stringify(s).replace(/"/g, '&quot;');
const SECOES = ['Áudio', 'Gráficos', 'Controles', 'Acessibilidade'], NIVEIS = ['Auto', 'Alto', 'Médio', 'Baixo'];
const SOBRE = ['Escolhe sozinho. Se o jogo engasgar, reduz primeiro o rastro e a aura, depois o cenário.', 'Três camadas de cenário, todos os efeitos e resolução máxima.', 'Sem a camada mais distante do cenário. Rastros e auras mais leves.', 'Uma camada de cenário e só o essencial dos efeitos. Seu personagem não muda.'];
const GESTO = ['O dedo precisa andar mais. Bom para quem esbarra na tela.', 'Equilíbrio entre rapidez e segurança.', 'Um toque curto já vale. Resposta mais rápida.'];

export class UI {
  screen: Screen = ''; draft: Skin = { ...PADRAO }; pose: Pose = 'correr';
  private target = -1;       // slot do jogo novo (-1 = editando o jogo atual)
  private armed = '';        // ação perigosa esperando confirmação
  private aba = 0; private pecas = false; private back: Screen = 'home'; private res: Resultado | null = null; private tutMsg = false; private tela: HTMLElement | null = null; private conta = 0; private sel = ''; private mundo = MUNDOS[0].id; private folha = 0; private prateleira = 0; private espera = ''; private falhou = '';

  constructor(private el: HTMLElement, private hk: Hooks) {
    conta.marcou = () => this.poeNuvem(); valendo.mudou = () => { if (this.screen === 'semfim') this.render(); else if (this.screen === 'comunidade') this.comum?.conferiu(); }; conta.trouxe = () => { this.hk.abriu(); if (this.screen === 'home') this.show('home'); }; // o jogo salvo foi trocado por um mais novo
    el.addEventListener('submit', e => { e.preventDefault(); }); // Enter num campo aciona o botão principal, sem sair da página
    el.addEventListener('click', e => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('[data-a]'); if (!b || b.closest('.sai')) return; // folha virando não recebe toque
      const [a, v = ''] = b.dataset.a!.split(':'); if (a.startsWith('album-')) { this.album?.act(a.slice(6), v); return; } if (a.startsWith('vitrine-')) { this.vitrine?.act(a.slice(8), v); return; } if (a.startsWith('perfil-')) { this.meu?.act(a.slice(7), v); return; } if (a.startsWith('sala-')) { const s = this.salas; if (!s) return; s.act(a.slice(5), v); if (a === 'sala-fica') this.show(''); return; } if (a.startsWith('comum-')) { this.comum?.act(a.slice(6), v); return; } if (a.startsWith('agenda-')) { this.agenda?.act(a.slice(7), v); if (v === 'corrida') this.hk.preparaDia(); return; } if (this.screen === 'album') this.album?.sai(); this.act(a, v);
    });
  }
  // O que ele veste agora: a roupa do provador, a do jogo novo ou a que ele pode mesmo usar
  get skin(): Skin { return this.screen === 'skin' ? this.draft : this.screen === 'vitrine' && this.vitrine ? this.vitrine.skin : vestido(active()?.skin ?? this.draft, active()); }
  // Deslizar para cima no resultado faz a ação principal: seguir em frente se venceu, tentar de novo se não
  again() { if (this.screen === 'salas') { this.salas?.denovo(); return; } if (this.externo) { this.hk.corridas.revanche(); return; } if (this.que === 'semfim') { this.garanteLivre(); if (this.inf?.repete && this.hk.corridas.veio()) this.hk.corridas.repete(this.hk.corridas.veio()!.id); else this.hk.semFim(); return; } if (this.que === 'dia') { this.hk.dia(true); return; } if (this.res?.duelo) { this.hk.play(); return; } const n = this.res?.reg?.concluiu || (this.res && !this.res.reg && this.res.r.fim === 'win') ? this.seguinte() : null; this.hk.play(n ?? undefined); }
  private que: 'fase' | 'semfim' | 'dia' = 'fase'; private inf: { r: FimSemFim; reg: RegistroSemFim | null; ganhou: Recibo | null; duelo?: Duelo | null; repete?: boolean } | null = null; // que = de onde é a corrida em andamento
  private garanteLivre() { if (!active()) create(Math.max(0, slots().findIndex(s => !s)), { ...PADRAO }); }
  private doDia: { r: ResultadoCorrida; dia: Dia; saldo: Saldo | null; ganhou: Recibo | null; duelo?: Duelo | null } | null = null;
  fimDia(q: { r: ResultadoCorrida; dia: Dia; saldo: Saldo | null; ganhou: Recibo | null; duelo?: Duelo | null }) { this.doDia = q; this.show('fimdia'); }
  fimSemFim(q: { r: FimSemFim; reg: RegistroSemFim | null; ganhou: Recibo | null; duelo?: Duelo | null; repete?: boolean }) { this.inf = q; this.show('fimsf'); }
  end(r: Resultado) { this.res = r; if (r.treina) setTimeout(() => { if (this.res === r && this.screen === 'end') void this.diagnostica(); }, 950); this.show(r.fase.final && r.reg?.primeira ? 'caderno' : 'end'); }
  private get p(): Progresso { return active()?.fases ?? {}; }
  private feita(f: Fase) { return (this.p[f.id]?.vitorias ?? 0) > 0; }
  private seguinte(): Fase | null { const l = this.hk.fases(), n = l[l.findIndex(f => f.id === this.res?.fase.id) + 1]; return n && faseAberta(n, this.p) ? n : null; }
  private get lista(): readonly Fase[] { return ABERTAS[this.mundo] ?? []; } // fases do caderno que está na tela
  private get m(): Mundo { return mundoDe(this.mundo) ?? MUNDOS[0]; }
  private soma() { const l = this.lista; return { ...saldo(this.m, this.p), desafios: l.reduce((a, f) => a + (this.p[f.id]?.desafios.length ?? 0), 0), todos: l.reduce((a, f) => a + f.desafios.length, 0) }; }
  private tudo(p = this.p) { return MUNDOS.reduce((a, m) => { const q = saldo(m, p); return { n: a.n + q.n, feitas: a.feitas + q.feitas, estrelas: a.estrelas + q.estrelas }; }, { n: 0, feitas: 0, estrelas: 0 }); } // a campanha inteira
  // Abre um caderno: na primeira vez ele ainda precisa ser baixado, e a capa avisa. Sem rede, dá para tentar de novo
  private async vai(m: string, faz: () => void) {
    if (!ABERTAS[m]) { if (this.espera) return; this.espera = m; this.falhou = ''; const onde = this.screen; this.render(); const ok = await this.hk.abre(m); this.espera = ''; if (!ok) { this.falhou = m; if (this.screen === onde) { if (onde === 'mundos') this.render(); else this.show('mundos'); } return; } if (this.screen !== onde) return; }
    this.falhou = ''; this.mundo = m; faz();
  }
  // O álbum e as ilustrações só baixam quando alguém abre. id = a figurinha que o aviso mostrou
  private album: Album | null = null; private semAlbum = false;
  async abreAlbum(id = '') {
    const onde = this.screen; if (!this.album) { try { const m = await import('./album'); this.album ??= new m.Album(active, persist, () => { if (this.screen === 'album') this.render(); }); } catch { this.semAlbum = true; if (this.screen === onde && onde === 'home') this.render(); return; } if (this.screen !== onde) return; }
    this.semAlbum = false; this.album.entra(id); if (onde === 'end' || onde === 'fimsf' || onde === 'fimdia') this.hk.quit('album'); else this.show('album');
  }
  private agenda: Agenda | null = null; private semAgenda = false;
  async abreAgenda(aba?: Aba) {
    const onde = this.screen; if (!this.agenda) { try { const m = await import('./agenda'); this.agenda ??= new m.Agenda(active, () => { if (this.screen === 'desafios') this.render(); }, () => { const R = this.hk.corridas.rivais({ onde: 'dia' }); return !!(R.tempo || R.pontos); }); } catch { this.semAgenda = true; if (this.screen === onde && onde === 'home') this.render(); return; } if (this.screen !== onde) return; }
    this.semAgenda = false; this.agenda.entra(aba); if (onde === 'end' || onde === 'fimsf' || onde === 'fimdia' || onde === 'pause') this.hk.quit('desafios'); else this.show('desafios'); if (aba === 'corrida') this.hk.preparaDia(); persist(); // guarda os desafios sorteados hoje
  }
  // Meu Caderno também só baixa quando alguém abre
  private meu: MeuCaderno | null = null; private semMeu = false;
  // Comunidade: só para quem tem conta, e só baixa quando alguém abre
  private comum: Comunidade | null = null; private semComum = false;
  async abreComunidade() {
    const onde = this.screen; if (!this.comum) { try { const m = await import('./comunidade'); this.comum ??= new m.Comunidade(active, () => this.skin, () => { if (this.screen === 'comunidade') this.render(); }, this.hk); } catch { this.semComum = true; if (this.screen === onde && onde === 'home') this.render(); return; } if (this.screen !== onde) return; }
    this.semComum = false; this.show('comunidade'); this.comum.entra(); this.render();
  }
  // Multiplayer: o código e a biblioteca da conexão só baixam quando alguém abre
  private semOficina = false; private async abreOficina() { const onde = this.screen, ok = await this.hk.oficina.abre(); this.semOficina = !ok; if (!ok && this.screen === onde && onde === 'home') this.render(); }
  salas: Salas | null = null; private semSalas = false;
  async abreSalas(codigo = '') {
    const onde = this.screen; if (!this.salas) { try { const m = await import('./salas'); this.salas ??= new m.Salas(active, () => this.skin, () => { if (this.screen === 'salas') this.render(); }, this.hk.palco); } catch { this.semSalas = true; if (this.screen === onde && onde === 'home') this.render(); return; } if (this.screen !== onde) return; }
    this.semSalas = false; this.show('salas'); this.salas.entra(codigo); this.render();
  }
  async abrePerfil(aba?: 'conta') {
    const onde = this.screen; if (!this.meu) { try { const m = await import('./meu-caderno'); this.meu ??= new m.MeuCaderno(active, nomeDe, () => { if (this.screen === 'perfil') this.render(); }, this.hk.historia, this.hk.corridas); } catch { this.semMeu = true; if (this.screen === onde && onde === 'home') this.render(); return; } if (this.screen !== onde) return; }
    this.semMeu = false; this.meu.entra(aba); if (onde === 'end' || onde === 'fimsf' || onde === 'fimdia') this.hk.quit('perfil'); else this.show('perfil');
  }
  // Papelaria e Coleção. Vem junto com os desenhos dos itens; sem rede, o menu avisa
  vitrine: Vitrine | null = null; private semLoja = '';
  async abreVitrine(modo: 'loja' | 'colecao', id = '') {
    if (lojaPedida && !active()) { this.garanteLivre(); recebeItens(active()!); persist(); } // bancada num aparelho sem jogo salvo: cria um, para ter com o que comprar
    const onde = this.screen; const [ok] = await Promise.all([trazPintor(), this.vitrine ? null : import('./vitrine').then(m => { this.vitrine ??= new m.Vitrine({ save: active, garante: () => { this.garanteLivre(); return active()!; }, grava: persist, pinta: () => { if (this.screen === 'vitrine') this.render(); }, muda: () => this.hk.changed(), pose: p => this.hk.pose(p), som: q => q === 'compra' ? sfx.nivel() : sfx.ui('ui_back') }); }, () => null)]);
    if (this.screen !== onde) return; if (!ok || !this.vitrine) { this.semLoja = modo; if (onde === 'home') this.render(); return; } this.semLoja = '';
    if (onde === 'end' || onde === 'fimsf' || onde === 'fimdia') this.hk.quit('home'); this.vitrine.skin = { ...(active()?.skin ?? PADRAO) }; this.show('vitrine'); this.vitrine.entra(modo, undefined, id); this.render();
  }
  // Passar o dedo de lado vira a página do álbum ou o mês do calendário
  arrasta(d: number) { if (this.screen === 'mundos') { const n = this.prateleira + d; if (n >= 0 && n < Math.ceil(MUNDOS.length / POR_PRATELEIRA)) this.act('prateleira', String(d)); return; } if (this.screen === 'desafios') { this.agenda!.passa(d); return; } if (this.screen === 'album' && !this.album!.temDetalhe) this.album!.passa(d); }
  atualiza() { if (this.screen === 'home' || this.screen === 'mundos') this.render(); } // o caderno atual terminou de chegar

  // Trocar de tela vira a página: a nova já está pronta por baixo e responde na hora, enquanto a antiga sai
  show(s: Screen) {
    if (s === 'mundos' && this.screen !== 'mundos') { const m = this.screen === 'mapa' ? this.mundo : mundoAtual(this.p).id; this.prateleira = Math.max(0, Math.floor(MUNDOS.findIndex(q => q.id === m) / POR_PRATELEIRA)); }
    if (this.screen === 'vitrine' && s !== 'vitrine') { this.vitrine?.sai(); this.hk.pose('correr'); }
    if (s === 'home' && saldoDe(active())?.acerto) s = 'acerto'; // recompensas por progresso antigo: um recado, uma vez
    const velha = this.tela, antes = this.screen; this.verConta = false; clearTimeout(this.sobeN); this.screen = s; this.armed = ''; this.tutMsg = false; this.tela = null; clearInterval(this.conta);
    if (velha) { velha.classList.add('sai'); velha.inert = true; if (!s) velha.remove(); else setTimeout(() => velha.remove(), 260); }
    this.hk.mudou(s); this.el.hidden = !s; if (!s) return; const t = this.tela = document.createElement('div'); t.className = 'tela'; t.dataset.s = s; t.dataset.de = antes; this.el.prepend(t); this.render();
  }
  private verConta = false; private sobeN = 0;
  private mapa() { this.sel = ''; const l = this.lista, a = proxima(l, this.p), i = a ? l.indexOf(a) : l.findIndex(f => f.id === this.hk.atual().id); this.folha = Math.max(0, Math.floor(i / POR_FOLHA)); this.show('mapa'); }
  private garante() { if (this.hk.atual().mundo !== 'laboratorio' && !active()) create(Math.max(0, slots().findIndex(s => !s)), { ...PADRAO }); }
  private editSkin(slot: number) { this.target = slot; this.pecas = false; this.pose = 'correr'; this.draft = { ...(slot < 0 ? active()?.skin ?? this.draft : PADRAO) }; this.show('skin'); this.hk.pose('correr'); }

  private act(a: string, v: string) {
    const i = +v;
    switch (a) {
      case 'semfim-edicao': this.vendo = (edicaoDe(`s${v}:`) ?? ATUAL); this.render(); return;
      case 'semfim': this.vendo = ATUAL; if (this.screen === 'fimsf' || this.screen === 'pause') this.hk.quit('semfim'); else this.show('semfim'); this.hk.preparaSemFim(); return;
      case 'album': void this.abreAlbum(v); return;
      case 'correr': this.garanteLivre(); this.que = 'semfim'; this.hk.semFim(); return;
      case 'desafios': void this.abreAgenda(v as Aba || undefined); return;
      case 'correr-dia': this.garanteLivre(); this.que = 'dia'; this.hk.dia(this.screen === 'fimdia'); return;
      case 'contra': this.contraDe = this.screen; this.contra = v === 'dia' ? { onde: 'dia' } : { onde: 'campanha', fase: this.lista.find(q => q.id === v) ?? this.hk.atual() }; this.show('duelo'); return;
      case 'duela': this.que = this.contra.onde === 'dia' ? 'dia' : 'fase'; this.hk.corridas.duela(this.contra, v as Tipo); return;
      case 'duelo-sai': if (this.contraDe === 'end' || this.contraDe === 'fimdia') this.show(this.contraDe); else if (this.contra.onde === 'dia') void this.abreAgenda('corrida'); else { this.sel = this.contra.fase?.id ?? ''; this.show('mapa'); } return;
      case 'repete': this.garanteLivre(); this.que = 'semfim'; this.hk.corridas.repete(v || this.hk.corridas.veio()?.id || ''); return;
      case 'nada': return;
      case 'treina': this.hk.treino.treina(i); return;
      case 'treinar': void this.diagnostica().then(l => { if (this.screen === 'end' && l.length) this.hk.treino.treina(l.length - 1); }); return;
      case 'erros': if (this.res) { this.res.falhas = this.res.falhas ? undefined : this.res.erros; this.render(); } return;
      case 'laudo': this.recado = 'Refazendo a corrida…'; this.dado = null; this.show('laudo'); void this.hk.lab2?.abre(v).then(d => { this.laudo(d, d ? '' : 'Esta corrida não dá mais para refazer.'); }); return;
      case 'desafia': void this.abreEnvio(v || this.hk.corridas.gravada()); return;
      case 'vale': if (this.envio) { this.envio.vale = v as Tipo; this.envio.e = this.envio.m.prepara(this.envio.c, this.envio.vale); this.envio.diz = ''; this.render(); } return;
      case 'manda': case 'copia': case 'salva': { const q = this.envio; if (!q) return; void Promise.resolve(q.m[a](q.e)).then(t => { q.diz = t; if (this.screen === 'enviar') this.render(); }); return; }
      case 'enviar-sai': this.show(this.envio?.de ?? 'home'); return;
      case 'receber': this.recado = ''; this.show('receber'); return;
      case 'colar': void (async () => { let t = ''; try { t = await navigator.clipboard.readText(); } catch { this.recado = 'O aparelho não deixou colar. Escreva ou cole no campo.'; this.render(); return; } this.recebe(t); })(); return;
      case 'abrir-texto': this.recebe(this.tela?.querySelector<HTMLInputElement>('.codigo')?.value ?? ''); return;
      case 'abrir-arquivo': { const q = document.createElement('input'); q.type = 'file'; q.accept = '.txt,text/plain'; q.onchange = () => { const f = q.files?.[0]; if (!f) return; if (f.size > 80000) { this.recado = 'Este arquivo é grande demais para ser um desafio.'; this.render(); return; } void f.text().then(t => { this.recebe(t); }, () => { this.recado = 'Não deu para ler o arquivo.'; this.render(); }); }; q.click(); return; }
      case 'recebida': this.show('receber'); this.recado = 'Conferindo o desafio…'; this.render(); void this.hk.corridas.abreRecebida(v).then(t => { this.chegou(t); }); return;
      case 'aceita': { const d = this.hk.corridas.desafio(); if (!d) return; this.garanteLivre(); this.que = d.meta.modo === 'infinito' ? 'semfim' : d.meta.modo === 'dia' ? 'dia' : 'fase'; this.hk.corridas.aceita(); return; }
      case 'revanche': this.hk.corridas.revanche(); return;
      case 'pula-prologo': this.hk.historia.pula(); return;
      case 'aba-lab': this.abaLab = i; this.render(); return;
      case 'perfil': void this.abrePerfil(v === 'conta' ? v : undefined); return;
      case 'oficina': void this.abreOficina(); return; case 'comunidade': void this.abreComunidade(); return; case 'salas': void this.abreSalas(); return;
      case 'acerto-ok': { const e = active()?.economia; if (e?.acerto) { e.acerto.visto = true; persist(); } this.show('home'); return; }
      case 'conta': this.verConta = !this.verConta; this.hk.mudou(this.verConta ? 'caderno' : this.screen); this.render(); return; // com a conta aberta, os papeizinhos esperam
      case 'encerrar': this.hk.encerra(); return;
      case 'comecar': this.que = 'fase'; this.garante(); this.hk.play(ABERTAS[MUNDOS[0].id][0]); return; // primeira vez: um toque e já está correndo
      case 'continuar': { this.que = 'fase'; const m = mundoAtual(this.p).id; void this.vai(m, () => { const f = proxima(this.lista, this.p); if (f) this.hk.play(f); else this.show('mundos'); }); return; }
      case 'jogar': { if (this.hk.oficina.testando()) { this.hk.play(); return; } if (!v && this.externo) { this.hk.corridas.revanche(); return; } if (!v && this.que === 'semfim') { const q = this.hk.corridas.veio(); if (q?.onde === 'infinito') this.hk.corridas.repete(q.id); else this.hk.semFim(); return; } if (!v && this.que === 'dia') { this.hk.dia(true); return; } this.que = 'fase'; const f = v ? [...this.hk.fases(), ...this.lista, ...ABERTAS.alem].find(q => q.id === v) : undefined; if (f && f.mundo !== 'laboratorio' && !faseAberta(f, this.p)) return; this.garante(); this.hk.play(f); return; }
      case 'alem': this.alem = { ...this.alem, sel: '', frag: '' }; if (this.screen === 'pause' || this.screen === 'end') this.hk.quit('alem'); else this.show('alem'); return;
      case 'alem-aba': this.alem = { aba: v === '1' ? 1 : 0, sel: '', frag: '' }; this.render(); return;
      case 'alem-ver': { const f = ABERTAS.alem.find(q => q.id === v); this.alem.sel = f?.id ?? ''; if (f) this.hk.prepara(f); this.render(); return; }
      case 'alem-frag': this.alem.frag = v; this.render(); return;
      case 'alem-ler': this.alem = { aba: 1, sel: '', frag: v }; this.hk.quit('alem'); return;
      case 'mundos': if (this.screen === 'end') this.hk.quit('mundos'); else this.show('mundos'); return;
      case 'mundo': { const m = mundoDe(v); if (!m || !mundoAberto(m, this.p)) { this.sel = this.sel === v ? '' : v; this.render(); return; } const fim = this.screen === 'end'; void this.vai(v, () => { this.sel = ''; if (fim) { this.folha = 0; this.hk.quit('mapa'); } else this.mapa(); }); return; }
      case 'prateleira': this.prateleira = Math.max(0, Math.min(Math.ceil(MUNDOS.length / POR_PRATELEIRA) - 1, this.prateleira + i)); this.sel = ''; this.render(); return;
      case 'virar': { const n = Math.ceil(this.lista.length / POR_FOLHA); this.folha = Math.max(0, Math.min(n - 1, this.folha + i)); this.sel = ''; this.render(); return; }
      case 'lab': this.recado = ''; this.show('lab'); return;
      case 'mapa': if ((this.screen === 'pause' || this.screen === 'end') && ehAlem(this.hk.atual())) { this.act('alem', ''); return; } if (this.screen === 'mapa') { this.sel = ''; this.render(); } else if (this.screen === 'pause' || this.screen === 'end' || this.screen === 'caderno') { this.sel = ''; this.mundo = this.hk.atual().mundo; this.folha = Math.floor((this.hk.atual().ordem - 1) / POR_FOLHA); this.hk.quit('mapa'); } else this.mapa(); return;
      case 'fase': { const f = this.lista.find(q => q.id === v); if (!f) return; this.sel = v; if (faseAberta(f, this.p)) this.hk.prepara(f); this.render(); return; }
      case 'resultado': this.show('end'); return;
      case 'voltar-jogo': this.hk.resume(); return;
      case 'sair': this.hk.quit(); return;
      case 'perguntar': case 'nao': this.armed = a === 'nao' ? '' : v; this.render(); return;
      case 'home': this.hk.pose('correr'); this.show('home'); return;
      case 'carregar': this.show('slots'); return;
      case 'loja': void this.abreVitrine('loja', v); return;
      case 'skin': case 'itens': void this.abreVitrine('colecao', v); return;
      case 'cfg': this.back = this.screen; this.show('cfg'); return;
      case 'cfg-ok': this.show(this.back); return;
      case 'aba': this.aba = i; this.render(); return;
      case 'slot':
        if (!slots()[i]) this.editSkin(i);
        else { choose(i); this.hk.abriu(); void this.vai(mundoAtual(this.p).id, () => this.mapa()); }
        return;
      case 'apagar':
        if (this.armed === 'apagar' + i) { void this.hk.corridas.estante.esquece(slots()[i]); void this.hk.corridas.recebidas.esquece(slots()[i]); erase(i); void this.hk.corridas.estante.entra(active()); void this.hk.corridas.recebidas.entra(active()); this.armed = ''; } else this.armed = 'apagar' + i;
        this.render(); return;
      case 'pose': this.pose = v as Pose; this.hk.pose(this.pose); this.marca(); return;
      case 'lado': this.pecas = v === 'pecas'; this.render(); this.tela!.querySelector('.rola')!.scrollTop = 0; return;
      case 'preset': { const n = choosePreset(v); if (mesma(n, this.draft)) return; this.draft = n; this.hk.changed(); this.marca(); return; }
      case 'acc': case 'cor': case 'traco':
        if (this.draft[a] === v) return; delete this.draft.preset; this.draft[a] = v; this.hk.changed(); this.marca(); return;
      case 'skin-ok':
        this.hk.pose('correr');
        if (this.target >= 0) { this.que = 'fase'; create(this.target, { ...this.draft }); this.hk.play(ABERTAS[MUNDOS[0].id][0]); }
        else { const s = active(); if (s) { s.skin = { ...this.draft }; persist(); } this.show('home'); }
        return;
      case 'mais': case 'menos': { const k = v as 'musica' | 'efeitos'; cfg[k] = Math.max(0, Math.min(5, cfg[k] + (a === 'mais' ? 1 : -1))); break; }
      case 'nivel-som': { const [k, n] = [v.slice(0, -1) as 'musica' | 'efeitos', +v.slice(-1)]; cfg[k] = n; break; }
      case 'swipe': cfg.swipe = i; break;
      case 'graficos': cfg.graficos = i; break; // 0 automático, 1 alto, 2 médio, 3 baixo
      case 'liga': {
        if (v === 'menos') cfg.menos = !calmo(); else { const k = v as 'tremor' | 'vibrar' | 'fantasma'; cfg[k] = !cfg[k]; if (k === 'vibrar' && cfg.vibrar) navigator.vibrate?.(30); } break;
      }
      case 'tut': { const s = active(); if (s) { s.tut = false; persist(); this.tutMsg = true; } break; }
    }
    persistCfg(); this.hk.changed(); this.render();
  }

  // Redesenha a tela atual no lugar, sem perder a rolagem nem o foco
  private render() {
    const t = this.tela; if (!t) return; const focus = (document.activeElement as HTMLElement | null)?.dataset?.a, rol = t.querySelector('.rola')?.scrollTop ?? 0, pronta = !!t.firstChild;
    t.innerHTML = this.html(); if (pronta) t.classList.add('quieta'); const r = t.querySelector<HTMLElement>('.rola'); if (r && pronta) r.scrollTop = rol; { const n = t.querySelector<HTMLElement>('.cats'), x = n?.querySelector<HTMLElement>('[aria-pressed=true]'); if (n && x) n.scrollLeft = x.offsetLeft - n.offsetLeft - (n.clientWidth - x.offsetWidth) / 2; } // a aba escolhida sempre à vista
    const l = t.querySelector<HTMLCanvasElement>('.logo'); if (l) logotipo(l, 1);
    if (!pronta) this.festeja();
    if (this.screen === 'vitrine') this.vitrine!.marca(t); if (this.screen === 'comunidade') this.comum!.marca(t);
    if (this.screen === 'skin') { this.marca(); const e = t.querySelector<HTMLElement>('[data-a^="preset"][aria-pressed=true]'); if (!pronta && e && r) r.scrollTop = e.offsetTop - r.clientHeight / 2 + e.offsetHeight / 2; }
    if (this.screen === 'end' && !pronta) this.sobe(this.res!.r.pontos); if (this.screen === 'fimsf' && !pronta) this.sobe(this.inf!.r.pontos); if (this.screen === 'fimdia' && !pronta) this.sobe(this.doDia!.r.pontos); const e = t.querySelector<HTMLCanvasElement>('canvas.foge'); if (e) { const b = this.hk.borracha(); e.width = b.width; e.height = b.height; e.getContext('2d')!.drawImage(b, 0, 0); }
    if (focus) t.querySelector<HTMLElement>(`[data-a="${focus}"]`)?.focus({ preventScroll: true });
  }
  private alem: Vista = { aba: 0, sel: '', frag: '' };
  private html() {
    switch (this.screen) {
      case 'alem': return telaAlem(active(), this.alem);
      case 'home': return this.home(); case 'skin': return this.skinPanel(); case 'slots': return this.slotsPanel();
      case 'cfg': return this.cfgPanel(); case 'pause': return this.pausePanel(); case 'end': return this.endPanel(); case 'mundos': return this.mundosPanel(); case 'lab': return this.labPanel(); case 'mapa': return this.mapaPanel(); case 'caderno': return this.cadernoPanel(); case 'semfim': return this.semFimPanel(); case 'fimsf': return this.fimSemFimPanel(); case 'album': return this.album?.html() ?? ''; case 'desafios': return this.agenda?.html() ?? ''; case 'fimdia': return this.fimDiaPanel(); case 'perfil': return this.meu?.html() ?? ''; case 'vitrine': return this.vitrine?.html() ?? ''; case 'duelo': return this.dueloPanel(); case 'confronto': return this.confrontoPanel(); case 'enviar': return this.enviarPanel(); case 'receber': return this.receberPanel(); case 'laudo': return this.laudoPanel(); case 'acerto': return this.acertoPanel(); case 'salas': return this.salas?.html() ?? ''; case 'comunidade': return this.comum?.html() ?? '';
    }
    return '';
  }

  // ——— Menu ———
  private home() {
    const s = active(), n = slots().filter(Boolean).length, m = mundoAtual(this.p), f = proxima(ABERTAS[m.id] ?? [], this.p), q = this.tudo(), fim = q.feitas === q.n, al = saldoAlbum(s), h = s ? faltamHoje(s) : null, album = `<button class="linha" data-a="album" aria-label="Álbum, ${al.obtidas} de ${al.total}">Álbum${al.novas ? `<i class="ponto" role="img" aria-label="${al.novas} novas"></i>` : ''}${this.semAlbum ? '<small>sem conexão</small>' : ''}</button>`;
    return `<canvas class="logo" role="img" aria-label="Rabisco" width="${LOGO.w}" height="${LOGO.h}"></canvas>
      <div class="sombra"></div><nav class="pagina menu">
        ${s ? `<button class="tinta" data-a="continuar"><b>${this.espera ? 'Abrindo…' : 'Continuar'}</b><small>${fim ? 'Campanha<br>concluída' : f ? `Fase ${m.ordem}-${f.ordem}<br>${f.nome}` : `Caderno ${m.ordem}<br>${m.nome}`}</small></button>` : `<button class="tinta" data-a="comecar"><b>Jogar</b><small>O Primeiro<br>Traço</small></button>`}
        <button class="linha" data-a="desafios">Desafios<small>${this.semAgenda ? 'sem conexão, tente de novo' : h?.evento ? h.evento.nome : h ? h.feitos === h.total ? 'página completa' : `${h.feitos} de ${h.total} hoje` : 'novos todo dia'}</small></button>
        <div class="meia dupla"><button class="linha" data-a="mundos">Campanha<small hidden>${s ? `${q.estrelas} de ${q.n * 3} estrelas` : ''}</small></button><button class="linha" data-a="oficina">Oficina${this.semOficina ? '<small>sem conexão</small>' : ''}</button></div>
        ${ABERTO ? `<div class="meia dupla">` : ''}<button class="linha" data-a="semfim">Sem Última Página<small${ABERTO ? ' hidden' : ''}>${(m => m?.partidas ? `${pontos(m.distancia)} m` : 'novo')(marcasDaEdicao(s, ATUAL))}</small></button>${ABERTO ? `<button class="linha" data-a="salas">Multiplayer${this.semSalas ? '<small>sem conexão</small>' : ''}</button></div>` : ''}
        <div class="meia ${LIGADA ? 'tres' : 'igual'}"><button class="linha" data-a="loja">Papelaria${this.semLoja === 'loja' ? '<small>sem conexão</small>' : ''}</button><button class="linha" data-a="itens" aria-label="Coleção, ${nomeDe(this.skin)}">Coleção${s?.itens?.novos?.length ? `<i class="ponto" role="img" aria-label="${s.itens.novos.length} novos"></i>` : ''}${this.semLoja === 'colecao' ? '<small>sem conexão</small>' : ''}</button>${LIGADA ? album : ''}</div>
        <div class="meia tres">${LIGADA ? `<button class="linha" data-a="comunidade">Comunidade${this.semComum ? '<small>sem conexão</small>' : ''}</button>` : album}<button class="linha" data-a="carregar" ${n ? '' : 'disabled'} aria-label="Carregar partida">Partidas</button><button class="linha" data-a="cfg">Ajustes</button></div>
      </nav>${this.etiqueta(s)}<p class="versao">versão ${__VERSAO__}${BANCADA ? ` · <b>teste, ${curta(diaDe(agora()))}</b>` : ''}${gravacao.falhou ? ' · <b>este aparelho não está guardando o jogo</b>' : resgate === 'perdido' ? ' · <b>um jogo salvo não abriu; o original ficou guardado</b>' : resgate ? ' · <b>um jogo salvo foi recuperado da cópia</b>' : ''}</p>`;
  }

  // Crachá no pé da página: nível, título e Grafite. Abre o Meu Caderno
  private etiqueta(s: Save | null) {
    const q = saldoDe(s); if (!s && conta.ficha) return `<button class="etiqueta" data-a="perfil"><span class="diz"><b>${seguro(conta.ficha.apelido)}</b><small>sua conta</small></span></button>`; if (!s || !q) return ''; return `<button class="etiqueta" data-a="perfil" aria-label="Meu Caderno. Nível ${q.nivel}, ${q.titulo}, ${pontos(q.grafite)} de Grafite"><span class="nota-n">${q.nivel}</span><span class="diz"><b>Meu Caderno${porVer(s) ? '<i class="ponto" role="img" aria-label="cenas novas no Diário"></i>' : ''}</b><small>${this.nuvenzinha()}${this.semMeu ? 'sem conexão, tente de novo' : porVer(s) ? 'há cenas no Diário' : q.titulo}</small></span><span class="bolsa">${pedra()}<b>${pontos(q.grafite)}</b></span></button>`;
  }
  // Uma nuvem pequena no Meu Caderno, só quando há algo a saber. Tudo em dia: não aparece
  private nuvenzinha() { const n = conta.passo === 'vencida' && active()?.nuvem ? 'vencida' : conta.passo === 'dentro' ? conta.sinal : ''; return n ? nuvem(n, { pendente: 'falta subir para a nuvem', offline: 'sem internet, progresso protegido no aparelho', conflito: 'dois jogos diferentes: escolha na Conta', erro: 'não consegui subir para a nuvem', vencida: 'entre de novo na conta' }[n]) : ''; }
  private poeNuvem() { const e = this.screen === 'home' && this.tela?.querySelector('.etiqueta small'); if (!e) return; e.querySelector('.nuvem')?.remove(); e.insertAdjacentHTML('afterbegin', this.nuvenzinha()); }
  // Acerto de contas: de onde veio cada recompensa por progresso anterior à economia
  private acertoPanel() {
    const a = active()?.economia?.acerto, q = saldoDe(active()); if (!a || !q) return ''; const g = a.linhas.reduce((x, l) => x + l.grafite, 0), xp = a.linhas.reduce((x, l) => x + l.xp, 0);
    return `<section class="solta acerto">${a.linhas.every(l => l.nome === 'Figurinhas do álbum') ? '<h2>O álbum cresceu</h2><p>Entraram figurinhas novas, e estas você já tinha merecido.</p>' : '<h2>Acerto de contas</h2><p>Agora correr rende Grafite e nível. Isto é pelo que você já tinha feito.</p>'}<ul>${a.linhas.map(l => `<li><span>${l.nome}</span><small>${pontos(l.n)}</small><b>+${pontos(l.grafite)}</b><i>${pontos(l.xp)} XP</i></li>`).join('')}</ul>
      <footer><span class="nota-n">${q.nivel}</span><span class="tot"><b>${pedra()}${pontos(g)}</b><small>${pontos(xp)} XP · ${q.titulo}</small></span><button class="tinta verm" data-a="acerto-ok"><b>Guardar</b></button></footer></section>`;
  }

  // ——— O que a corrida rendeu ——— uma faixa só, em qualquer resultado. Tocar abre a conta, linha por linha
  private get ganhou(): Recibo | null { return this.screen === 'end' ? this.res?.ganhou ?? null : this.screen === 'fimsf' ? this.inf?.ganhou ?? null : this.screen === 'fimdia' ? this.doDia?.ganhou ?? null : null; }
  private faixa() {
    const q = this.ganhou; if (!q) return ''; const d = q.depois, n = d.nivel - q.antes.nivel, bonus = q.linhas.filter(l => l.bonus).reduce((a, l) => a + l.grafite, 0), pr = q.premios.length;
    if (!q.grafite && !q.xp) return `<button class="ganhos nada-g" data-a="nada"><span class="nota-n">${d.nivel}</span><small>Curta demais para render. Passe dos primeiros obstáculos.</small></button>`;
    return `<button class="ganhos ${n ? 'subiu' : ''}" data-a="conta" aria-expanded="${this.verConta}" aria-label="Ganhou ${q.grafite} de Grafite e ${q.xp} XP. ${n ? `Subiu para o nível ${d.nivel}. ` : ''}Ver a conta"><span class="gr">${pedra()}<b>+${pontos(q.grafite)}</b><small>${pr ? `${pr} ${pr === 1 ? 'prêmio' : 'prêmios'}` : bonus ? `${bonus} de bônus` : `${pontos(q.saldo)} ao todo`}</small></span>
      <span class="nivel-g">${n ? `<svg class="tintada" viewBox="0 0 60 60" aria-hidden="true"><path d="M30 4Q36 14 46 8Q44 20 56 24Q46 30 55 42Q42 41 40 55Q31 46 21 55Q20 42 6 43Q14 32 4 23Q17 21 14 8Q25 14 30 4z"/><circle cx="6" cy="9" r="3"/><circle cx="55" cy="52" r="3.500"/><circle cx="3" cy="54" r="2"/></svg><span class="nota-n velho">${q.antes.nivel}</span>` : ''}<span class="nota-n">${d.nivel}</span></span><span class="xp-g"><small><b>+${pontos(q.xp)} XP</b><span>${n ? d.titulo === q.antes.titulo ? `Nível ${d.nivel}!` : d.titulo : d.precisa ? `faltam ${pontos(d.precisa - d.tem)}` : d.titulo}</span></small><span class="barra"><i style="--de:${q.antes.parte};--v:${d.parte}"></i></span></span></button>`;
  }
  private conta_() {
    const q = this.ganhou!, l = (nome: string, g: number, xp: number, c = '') => `<li class="${c}"><span>${nome}</span><i>${xp ? `${pontos(xp)} XP` : ''}</i><b>${g ? `${g > 0 ? '+' : '−'}${Math.abs(g)}` : ''}</b></li>`;
    return `<div class="dados recibo"><h3>De onde veio</h3><div class="rola"><ul>${[...q.premios].sort((a, b) => b.grafite - a.grafite).map(p => l(p.nome, p.grafite, p.xp, 'premio')).join('')}${q.linhas.map(p => l(p.nome, p.grafite, p.xp)).join('')}</ul></div><p>${pedra()}<b>${pontos(q.saldo)}</b> no caderno</p></div>`;
  }
  // Som do carimbo, junto com a animação. Não segura nada: dá para correr de novo antes dele
  private festeja() { const q = this.ganhou; if (q && q.depois.nivel > q.antes.nivel) this.sobeN = window.setTimeout(() => sfx.nivel(), calmo() ? 0 : 780); }

  // ——— Personagens ———
  private skinPanel() {
    const uso = this.target < 0 ? active()?.skin : null, eq = uso ? presetId(uso) : '-', livres = new Set(personagens(null).map(i => i.id)); // jogo novo: só quem está liberado para todos
    const mini = (s: Skin, w = 76, h = 84) => `<canvas data-mini="${chave(s)}" width="${w * 2}" height="${h * 2}"></canvas>`;
    const lista = this.pecas ? `
      <h3>Acessório</h3><div class="grade g4">${ACESSORIOS.map(o => `<button class="ficha" data-a="acc:${o.id}">${mini({ acc: o.id, cor: 'vermelho', traco: 'caneta' })}<span>${o.nome}</span></button>`).join('')}</div>
      <h3>Cor</h3><div class="cores">${CORES.map(c => `<button data-a="cor:${c.id}" aria-label="${c.nome}" style="--c:${c.hex}"><i></i></button>`).join('')}</div>
      <h3>Traço</h3><div class="opts">${TRACOS.map(o => `<button data-a="traco:${o.id}"><i class="t-${o.id}"></i>${o.nome}</button>`).join('')}</div>`
      : COLECOES.filter(([g]) => PRESETS.some(p => p.grupo === g && livres.has(p.id))).map(([g, nome]) => `<h3>${nome}</h3><div class="grade g4">${PRESETS.filter(p => p.grupo === g && livres.has(p.id)).map(p => `<button class="ficha" data-a="preset:${p.id}">${mini(p.skin)}<span>${p.nome}</span>${eq === p.id ? '<em>em uso</em>' : ''}</button>`).join('')}</div>`).join('');
    return `<div class="quem"><small></small><h2></h2><p></p></div>
      <div class="poses opts">${([['correr', 'Correr'], ['mortal', 'Saltar'], ['parar', 'Parar']] as const).map(([k, n]) => `<button data-a="pose:${k}">${n}</button>`).join('')}</div>
      <div class="sombra"></div><section class="pagina colecao">
        <div class="abas"><button data-a="lado:todos" aria-pressed="${!this.pecas}">Personagens</button><button data-a="lado:pecas" aria-pressed="${this.pecas}">Peças</button></div>
        <div class="rola">${lista}</div>
        <footer><button data-a="home">Cancelar</button><button class="tinta" data-a="skin-ok"><b></b></button></footer>
      </section>`;
  }
  // Atualiza só o que mudou: nada de refazer a lista a cada toque
  private marca() {
    const t = this.tela; if (!t || this.screen !== 'skin') return; const d = this.draft, id = presetId(d), p = PRESETS.find(q => q.id === id), uso = this.target < 0 ? active()?.skin : null, igual = !!uso && mesma(uso, d);
    const liga = (k: string, sim: boolean) => t.querySelector(`[data-a="${k}"]`)?.setAttribute('aria-pressed', String(sim));
    for (const q of PRESETS) liga('preset:' + q.id, q.id === id); for (const o of ACESSORIOS) liga('acc:' + o.id, d.acc === o.id); for (const o of CORES) liga('cor:' + o.id, d.cor === o.id); for (const o of TRACOS) liga('traco:' + o.id, d.traco === o.id);
    for (const k of ['correr', 'mortal', 'parar']) liga('pose:' + k, this.pose === k);
    const q = t.querySelector<HTMLElement>('.quem')!, nome = p?.nome ?? 'Seu rabisco'; if (q.children[1].textContent !== nome) { q.children[1].textContent = nome; q.classList.remove('muda'); void q.offsetWidth; q.classList.add('muda'); }
    q.children[0].textContent = p ? COLECOES.find(c => c[0] === p.grupo)![1] : 'Montado por você'; q.children[2].textContent = p?.desc ?? 'Uma combinação só sua de acessório, cor e traço.';
    t.querySelector('footer .tinta b')!.textContent = this.target >= 0 ? 'Correr!' : igual ? 'Em uso' : 'Usar este';
  }

  // ——— Partidas salvas ———
  private slotsPanel() {
    const carta = (s: Save | null, i: number) => {
      if (!s) return `<div class="slot"><button class="carta vazia" data-a="slot:${i}"><b>Página em branco</b><small>Começar um jogo aqui</small></button></div>`;
      const del = this.armed === 'apagar' + i, ant = s.antigos?.length ? Math.max(...s.antigos.map(a => a.record)) : 0;
      return `<div class="slot"><button class="carta" data-a="slot:${i}"><canvas data-mini="${chave(s.skin)}" width="200" height="190"></canvas><b>Jogo ${i + 1}</b><small>${(q => `${q.feitas} de ${q.n} fases · ${q.estrelas} ${q.estrelas === 1 ? 'estrela' : 'estrelas'}`)(this.tudo(s.fases))}<br>recorde ${pontos(s.record)}${ant ? `<br><i>recorde antigo ${pontos(ant)}</i>` : ''}</small></button>
        <button class="link ${del ? 'perigosa' : ''}" data-a="apagar:${i}">${del ? 'Apagar mesmo?' : 'Apagar'}</button></div>`;
    };
    return `<section class="solta larga"><header><button data-a="home">Voltar</button><h2>Carregar partida</h2><span></span></header><div class="slots">${slots().map(carta).join('')}</div></section>`;
  }

  // ——— Ajustes ———
  private cfgPanel() {
    const vol = (n: string, k: 'musica' | 'efeitos') => `<div class="campo"><span>${n}</span><div class="vol"><button data-a="menos:${k}" aria-label="Diminuir ${n}">−</button><i>${[1, 2, 3, 4, 5].map(x => `<b data-a="nivel-som:${k}${x}" class="${x <= cfg[k] ? 'on' : ''}"></b>`).join('')}</i><button data-a="mais:${k}" aria-label="Aumentar ${n}">+</button></div></div>`;
    const sw = (n: string, k: string, on: boolean, txt = '') => `<div class="campo"><span>${n}${txt ? `<small>${txt}</small>` : ''}</span><button class="chave" data-a="liga:${k}" role="switch" aria-checked="${on}" aria-label="${n}"><i></i>${on ? 'Sim' : 'Não'}</button></div>`;
    const ops = (k: string, l: string[], v: number) => `<div class="opts">${l.map((n, i) => `<button data-a="${k}:${i}" aria-pressed="${v === i}">${n}</button>`).join('')}</div>`, real = this.hk.nivel();
    const corpo = [
      () => vol('Música', 'musica') + vol('Efeitos sonoros', 'efeitos'),
      () => `${ops('graficos', NIVEIS, cfg.graficos)}<p class="nota">${SOBRE[cfg.graficos]}</p>${cfg.graficos === 0 ? `<p class="aviso">${real ? `Neste aparelho, o Auto está usando <b>${NIVEIS[real + 1]}</b>.` : 'Neste aparelho, o Auto está no <b>Alto</b>.'}</p>` : ''}${sw('Mostrar o fantasma', 'fantasma', cfg.fantasma, 'Contra o seu recorde. Desligado, ficam só os números.')}`,
      () => `<h3>Sensibilidade do gesto</h3>${ops('swipe', ['Baixa', 'Média', 'Alta'], cfg.swipe)}<p class="nota">${GESTO[cfg.swipe]}</p>${active() ? `<div class="campo"><span>Tutorial<small>${this.tutMsg ? 'Aparece na próxima corrida.' : 'Ensina jogando, na própria fase.'}</small></span><button data-a="tut" ${this.tutMsg ? 'disabled' : ''}>${this.tutMsg ? 'Combinado' : 'Rever'}</button></div>` : ''}`,
      () => sw('Tremor da tela', 'tremor', cfg.tremor) + sw('Menos efeitos', 'menos', calmo(), 'Sem tremor, ondas, empurrões de câmera e viradas de página.') + ('vibrate' in navigator ? sw('Vibração', 'vibrar', cfg.vibrar) : ''),
    ][this.aba]();
    return `<section class="solta ajustes"><nav>${SECOES.map((n, i) => `<button data-a="aba:${i}" aria-pressed="${this.aba === i}">${n}</button>`).join('')}</nav><div class="folha"><h2>${SECOES[this.aba]}</h2><div class="rola">${corpo}</div><footer><button class="tinta" data-a="cfg-ok"><b>Pronto</b></button></footer></div></section>`;
  }

  private numero(f: Fase) { return ehAlem(f) ? 'Além do Caminho' : f.mundo === 'laboratorio' ? `Teste ${f.ordem > 12 ? f.ordem - 12 : f.ordem}` : `Fase ${mundoDe(f.mundo)?.ordem ?? 1}-${f.ordem}`; }
  // ——— Pausa ———
  private pausePanel() {
    if (this.hk.oficina.testando()) return `<section class="solta pausa"><small>Oficina${this.hk.treino.treinando() ? ', treino' : ''}</small><h2>Pausa</h2><button class="tinta" data-a="voltar-jogo"><b>Continuar</b></button><button class="linha" data-a="jogar">Recomeçar</button><button class="linha" data-a="cfg">Ajustes</button><button class="linha" data-a="sair">Voltar para a Oficina</button></section>`;
    if (this.hk.treino.treinando()) return `<section class="solta pausa"><small>Treino</small><h2>Pausa</h2><button class="tinta" data-a="voltar-jogo"><b>Continuar</b></button><button class="linha" data-a="jogar">Repetir o trecho</button><button class="linha" data-a="cfg">Ajustes</button><button class="linha" data-a="sair">Encerrar o treino</button></section>`;
    if (this.hk.historia.noPrologo()) return `<section class="solta pausa"><small>Prólogo</small><h2>Pausa</h2><button class="tinta" data-a="voltar-jogo"><b>Continuar</b></button><button class="linha" data-a="pula-prologo">Pular o prólogo</button><button class="linha" data-a="cfg">Ajustes</button><button class="linha" data-a="sair">Voltar ao menu</button></section>`;
    if (this.que === 'semfim') return `<section class="solta pausa"><small>Sem Última Página</small><h2>Pausa</h2><button class="tinta" data-a="voltar-jogo"><b>Continuar</b></button><button class="linha" data-a="jogar">Reiniciar</button><button class="linha" data-a="cfg">Ajustes</button><button class="linha" data-a="encerrar">Encerrar e guardar</button></section>`;
    if (this.que === 'dia') return `<section class="solta pausa"><small>Corrida do Dia</small><h2>Pausa</h2><button class="tinta" data-a="voltar-jogo"><b>Continuar</b></button><button class="linha" data-a="jogar">Reiniciar</button><button class="linha" data-a="cfg">Ajustes</button><button class="linha" data-a="desafios:corrida">Voltar aos desafios</button></section>`;
    if (this.armed === 'sair') return `<section class="solta pausa"><h2>Largar esta corrida?</h2><p>Os pontos e o combo desta tentativa se perdem. Seu recorde continua guardado.</p><div class="lado"><button data-a="mapa">Sair</button><button class="tinta" data-a="nao"><b>Ficar</b></button></div></section>`;
    return `<section class="solta pausa"><small>${this.numero(this.hk.atual())} · ${this.hk.atual().nome}</small><h2>Pausa</h2><button class="tinta" data-a="voltar-jogo"><b>Continuar</b></button><button class="linha" data-a="jogar">Reiniciar</button><button class="linha" data-a="cfg">Ajustes</button><button class="linha" data-a="perguntar:sair">${this.hk.atual().mundo === 'laboratorio' ? 'Outros testes' : ehAlem(this.hk.atual()) ? 'Voltar aos percursos' : 'Voltar ao mapa'}</button></section>`;
  }

  // ——— Campanha ———
  private mundosPanel() {
    const t = this.tudo(), n = Math.ceil(MUNDOS.length / POR_PRATELEIRA);
    return `<div class="estante"><header><button data-a="home">Menu</button><h2>Seus cadernos</h2><span class="total">${estrelas(1, 1, 91)}<b>${t.estrelas}</b>de ${t.n * 3}</span></header><div class="cadernos" style="--n:${Math.min(POR_PRATELEIRA, MUNDOS.length)}">
      ${MUNDOS.map((m, i) => { if (Math.floor(i / POR_PRATELEIRA) !== this.prateleira) return ''; const q = saldo(m, this.p), ok = mundoAberto(m, this.p), antes = MUNDOS[i - 1], baixa = this.espera === m.id; return `<button class="caderno ${ok ? '' : 'preso'} ${this.sel === m.id ? 'avisa' : ''} ${ok && m.id === mundoAtual(this.p).id && q.feitas < q.n ? 'vez' : ''}" data-a="mundo:${m.id}" aria-label="Caderno ${m.ordem}, ${m.nome}${ok ? '' : ', bloqueado'}">${capa(m, q.feitas === q.n)}${ok ? '' : cadeado()}<b>${m.nome}</b><small>${baixa ? 'Abrindo…' : this.falhou === m.id ? 'Sem conexão. Toque de novo' : ok ? `${q.feitas} de ${q.n} fases<br>${q.estrelas} de ${q.n * 3} estrelas` : `Conclua<br>${antes?.nome ?? 'o anterior'}`}</small></button>`; }).join('')}</div>${n > 1 ? `<nav class="folhas"><button data-a="prateleira:-1" ${this.prateleira ? '' : 'disabled'} aria-label="Cadernos anteriores">‹</button><span>${this.prateleira + 1} de ${n}</span><button data-a="prateleira:1" ${this.prateleira < n - 1 ? '' : 'disabled'} aria-label="Próximos cadernos">›</button></nav>` : ''}<button class="vai-alem" data-a="alem"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M5 20H15Q21 20 24 12T35 8M15 20Q21 20 24 28T35 32"/></svg>Além do Caminho</button></div>`;
  }
  // Mesa de testes das mecânicas novas (?lab)
  private abaLab = 1; // 0 = mecânicas da etapa 15, 1 = Supercorrida
  // ——— Laboratório 2.0 ———
  private dado: { nome: string; falhas: Falha[] } | null = null;
  laudo(d: { nome: string; falhas: Falha[] } | null, diz = '') { this.dado = d; this.recado = diz; this.show('laudo'); }
  // Derrota na campanha: o que houve no último erro, e um botão discreto para treinar só aquele trecho. Só mede depois que a tela já apareceu
  private async diagnostica(): Promise<Falha[]> { const q = this.res; if (!q?.treina) return []; if (!q.erros) { const l = await this.hk.treino.examina(); q.erros = l; } if (this.res === q && this.screen === 'end') { const el = this.tela?.querySelector('#diag'); if (el) el.innerHTML = this.diag(q); } return q.erros; }
  private diag(q: Resultado) { const l = q.erros, f = l?.[l.length - 1]; return q.dominou ? `<b class="bom">${q.dominou}</b><span>Agora, a corrida inteira.</span>` : f ? `<b>${f.titulo}</b><span>${f.dica}${f.papel ? ' No papel rasgado, errar é cair.' : ''}</span>${l!.length > 1 ? `<button data-a="erros">ver os ${l!.length} erros</button>` : ''}` : ''; }
  fimDoTreino(diz: string) { if (this.res) { this.res.dominou = diz || this.res.dominou; this.res.falhas = undefined; } this.show('end'); }
  private falhas(l: readonly Falha[]) { return `<div class="dados falhas"><h3>${l.length ? 'O que houve' : 'Nenhum erro'}</h3><ul class="rola">${l.map((f, i) => `<li><span><b>${f.titulo}</b>${f.dica}${f.papel ? ' No papel rasgado, errar é cair.' : ''}</span><button data-a="treina:${i}">Treinar</button></li>`).join('') || '<li><span>Corrida limpa. Não há o que treinar aqui.</span></li>'}</ul></div>`; }
  private laudoPanel() { const d = this.dado; return `<section class="solta laudo"><small>${d?.nome ?? 'Treino'}</small>${this.recado ? `<p class="recado-d" role="status">${this.recado}</p>` : ''}${d ? this.falhas(d.falhas) : ''}<footer><button data-a="lab">Laboratório</button></footer></section>`; }
  private lab2Panel() {
    const L = this.hk.lab2!, l = this.hk.fases(), C = this.abaLab ? [] : L.corridas();
    return `<div class="mesa"><header><span class="abas"><button data-a="aba-lab:1" aria-pressed="${!!this.abaLab}">Percursos</button><button data-a="aba-lab:0" aria-pressed="${!this.abaLab}">Treino</button></span><h2>Laboratório 2.0</h2><button data-a="cfg" style="justify-self:end">Ajustes</button></header>${this.abaLab ? `<div class="ensaios quatro-c">${l.map(f => `<button class="ensaio" data-a="jogar:${f.id}">${peca(f.id.replace('laboratorio-', ''))}<b>${f.nome}</b><span>${pontas(f.dificuldade)}</span></button>`).join('')}</div>` : `<div class="rola treinos"><ul>${C.map(({ m, nome }) => `<li><button data-a="laudo:${m.id}"><b>${nome}</b><small>${m.r.fim === 'win' ? 'chegou' : m.r.fim === 'fell' ? 'caiu' : m.r.fim === 'caught' ? 'apagado' : 'parou'} · ${m.r.erros} ${m.r.erros === 1 ? 'erro' : 'erros'} · ${pontos(m.r.metros)} m</small></button></li>`).join('')}</ul>${C.length ? '' : '<p>Aqui aparecem as suas corridas gravadas que tiveram erro. Jogue uma fase no jogo normal e volte.</p>'}</div>`}<p class="obs">Nada aqui conta: sem Grafite, XP, estrelas ou recordes.</p></div>`;
  }
  private labPanel() {
    if (this.hk.lab2) return this.lab2Panel(); const l = this.hk.fases(), v = l.filter(f => (f.ordem > 6) === !!this.abaLab);
    return `<div class="mesa"><header><span class="abas"><button data-a="aba-lab:1" aria-pressed="${this.abaLab === 1}">Supercorrida</button><button data-a="aba-lab:0" aria-pressed="${this.abaLab === 0}">Mecânicas</button></span><h2>Laboratório</h2><button data-a="cfg" style="justify-self:end">Ajustes</button></header><div class="ensaios">${v.map(f => `<button class="ensaio" data-a="jogar:${f.id}">${peca(f.id.replace('laboratorio-', ''))}<b>${f.nome}</b><span>${pontas(f.dificuldade)}</span></button>`).join('')}</div><p class="obs">Percursos de teste: nada aqui conta para a campanha.</p></div>`;
  }
  private mapaPanel() {
    const l = this.lista, m = this.m, q = this.soma(), folhas = Math.ceil(l.length / POR_FOLHA), nos = l.map(f => ({ fase: f, aberta: faseAberta(f, this.p), feita: this.feita(f), estrelas: this.p[f.id]?.estrelas ?? 0, desafios: this.p[f.id]?.desafios.length ?? 0 })), px = proxima(l, this.p), f = l.find(k => k.id === this.sel);
    return `<div class="mesa m${m.ordem}"><header><button data-a="mundos">Cadernos</button><h2>${m.nome}</h2><span class="total">${estrelas(1, 1, 90)}<b>${q.estrelas}</b>de ${q.n * 3}</span></header><div class="quadro"><div class="mapa">${mapa(nos, px ? l.indexOf(px) : -1, m.ordem, this.folha)}</div></div>${folhas > 1 ? `<nav class="folhas"><button data-a="virar:-1" ${this.folha ? '' : 'disabled'} aria-label="Página anterior">‹</button><span>${this.folha + 1} de ${folhas}</span><button data-a="virar:1" ${this.folha < folhas - 1 ? '' : 'disabled'} aria-label="Próxima página">›</button></nav>` : ''}</div>${f ? this.detalhe(f) : ''}`;
  }
  private detalhe(f: Fase) {
    const p = this.p[f.id], ok = faseAberta(f, this.p), antes = this.lista[f.ordem - 2];
    if (!ok) return `<button class="veu" data-a="mapa" aria-label="Fechar"></button><section class="solta detalhe presa"><div>${cadeado()}</div><div><h2>${f.nome}</h2><p>Conclua ${antes ? `<b>${antes.nome}</b>` : 'a fase anterior'} para abrir esta página.</p></div><button data-a="mapa">Voltar</button></section>`;
    return `<button class="veu" data-a="mapa" aria-label="Fechar"></button><section class="solta detalhe"><div class="rosto"><small>${this.numero(f)}</small><h2>${f.nome}</h2><div class="dif">${pontas(f.dificuldade)}<small>${['Fácil', 'Tranquila', 'Média', 'Difícil', 'Muito difícil'][f.dificuldade - 1]} · ${f.distancia} m</small></div>
        <div class="marcas"><div><b>${p?.pontos ? pontos(p.pontos) : '–'}</b><span>Recorde</span></div><div><b>${p?.precisao ? p.precisao + '%' : '–'}</b><span>Precisão</span></div><div><b>${p?.tempo ? relogio(p.tempo) : '–'}</b><span>Tempo</span></div></div>${regraDe(f.percurso) > 1 ? `<p class="fragil">Papel rasgado: errou em cima, caiu.${(h => h?.pontos ? `<small>Antes da regra nova: ${pontos(h.pontos)}</small>` : '')(p?.porRegra?.[1] ?? (p?.porRegra ? null : p))}</p>` : ''}</div>
      <div class="metas"><h3>Estrelas</h3><ul>${f.estrelas.map((e, i) => `<li class="${(p?.estrelas ?? 0) > i ? 'on' : ''}">${estrelas((p?.estrelas ?? 0) > i ? 1 : 0, 1, 30 + i)}${descreve(e)}</li>`).join('')}</ul>
        <h3>Desafios</h3><ul>${f.desafios.map(d => `<li class="${p?.desafios.includes(d.id) ? 'on' : ''}">${visto(!!p?.desafios.includes(d.id))}${d.nome}</li>`).join('')}</ul></div>
      <footer><button data-a="mapa">Fechar</button>${((R) => R.tempo || R.pontos ? `<button class="contra-b" data-a="contra:${f.id}">${FANTASMA}Contra meu recorde</button>` : '')(this.hk.corridas.rivais({ onde: 'campanha', fase: f }))}<button class="tinta verm" data-a="jogar:${f.id}"><b>Jogar</b></button></footer></section>`;
  }
  // Fim do caderno: a capa fecha, a borracha fica para trás, o carimbo bate. Um toque pula para o resultado
  private cadernoPanel() {
    this.mundo = this.hk.atual().mundo; const m = this.m, q = this.soma(), t = this.lista.reduce((a, f) => { const p = this.p[f.id]; return p ? { n: a.n + p.partidas, s: a.s + (p.tempo ?? 0), pr: a.pr + (p.precisao ?? 0) } : a; }, { n: 0, s: 0, pr: 0 }), dado = (v: string, n: string) => `<div><b>${v}</b><span>${n}</span></div>`;
    return `<button class="fecho" data-a="resultado" aria-label="Continuar"><canvas class="foge"></canvas><span class="livro e${m.estilo}">${m.estilo === 1 ? pranchaDobra(m) : m.estilo === 2 ? paginaGibi() : m.estilo === 3 ? folhaVoa() : m.estilo === 4 ? paginaCede() : m.estilo === 5 ? figuraAbre() : m.estilo === 6 ? mapaSegue() : `<span class="miolo"></span><span class="frente">${capa(m)}</span>`}<svg class="bate" viewBox="-112 -56 224 112" aria-hidden="true">${seloDe(m.ordem)}</svg></span></button>
      <section class="saldo"><h2>${m.fim[0]}</h2><p>${m.nome} · ${q.n} fases</p><div class="quatro">${dado(`${q.estrelas} de ${q.n * 3}`, 'Estrelas')}${dado(`${q.desafios} de ${q.todos}`, 'Desafios')}${dado(String(t.n), 'Tentativas')}${dado(Math.round(t.pr / q.n) + '%', 'Precisão média')}</div><p class="fio">${m.fim[1]}</p><button class="tinta verm" data-a="resultado"><b>Continuar</b></button></section>`;
  }

  // ——— Desafiar um amigo ———
  private get externo() { const v = this.hk.corridas.veio(); return !!v && 'nome' in v; } // a corrida é contra o desafio de outra pessoa
  private envio: { c: Corrida; vale: Tipo; e: Envio; m: typeof import('./replay/envio'); de: Screen; diz: string } | null = null; private recado = '';
  private async abreEnvio(id: string) { const de = this.screen; try { const [m, c] = await Promise.all([import('./replay/envio'), this.hk.corridas.estante.le(id)]); if (!c || this.screen !== de) return; const vale: Tipo = 'tempo'; this.envio = { c, vale, e: m.prepara(c, vale), m, de, diz: '' }; this.show('enviar'); } catch (e) { console.error('envio', e); } }
  private nomeCorrida(m: Meta) { if (m.modo === 'infinito') return 'Sem Última Página'; if (m.modo === 'dia') return `Corrida do Dia · ${curta(m.dia as Dia)}`; const w = MUNDOS.find(q => q.lista.includes(m.fase!)), f = Object.values(ABERTAS).flat().find(q => q.id === m.fase); return `Fase ${w?.ordem ?? ''}-${w ? w.lista.indexOf(m.fase!) + 1 : ''}${f ? ` · ${f.nome}` : ''}`; }
  private enviarPanel() {
    const q = this.envio; if (!q) return ''; const m = q.c.meta, r = m.r, inf = m.modo === 'infinito';
    return `<section class="solta contra envia"><small>${this.nomeCorrida(m)}</small><h2>Desafiar um amigo</h2><div class="cartas"><div class="rival-c cheio"><canvas data-mini="${chave(m.skin)}" width="150" height="150"></canvas><span><small>${inf ? 'Distância' : 'Tempo'}</small><b>${inf ? `${pontos(r.metros)} m` : cent(r.tempo)}</b><small>${pontos(r.pontos)} pontos${r.precisao === null ? '' : ` · ${r.precisao}%`}</small></span></div>${inf ? '' : `<div class="oq"><small>O que vale</small><div class="opts"><button data-a="vale:tempo" aria-pressed="${q.vale === 'tempo'}">Tempo</button><button data-a="vale:pontos" aria-pressed="${q.vale === 'pontos'}">Pontos</button></div></div>`}</div>
      <p>${q.diz || (q.e.cabe ? 'Quem abrir o link corre contra o seu fantasma. Não precisa de conta.' : 'Esta corrida é longa demais para um link. Ela vai como um arquivo pequeno.')}</p><footer><button data-a="enviar-sai">Voltar</button><button data-a="salva">Salvar arquivo</button>${q.e.cabe ? '<button data-a="copia">Copiar link</button>' : ''}${q.m.podeMandar() ? '<button class="tinta verm" data-a="manda"><b>Enviar</b></button>' : ''}</footer></section>`;
  }
  conferindo(u: number) { if (this.screen !== 'receber') return; const p = this.tela?.querySelector('.recado-d'); if (p) p.textContent = `Conferindo o desafio… ${Math.round(u * 100)}%`; }
  recebe(t: string) { if (this.screen !== 'receber') this.show('receber'); this.recado = 'Conferindo o desafio…'; this.render(); void this.hk.corridas.recebe(t).then(e => { this.chegou(e); }); }
  private chegou(erro: string) { this.recado = ''; if (this.screen !== 'receber') return; if (erro) { this.recado = erro; this.render(); } else this.show('confronto'); }
  private receberPanel() {
    if (this.recado.startsWith('Conferindo')) return '<section class="solta contra recebe"><h2 class="recado-d" role="status">Conferindo o desafio…</h2><p>A corrida do seu amigo está sendo refeita aqui, para valer.</p><footer><button data-a="home">Menu</button></footer></section>';
    return `<section class="solta contra recebe"><h2>Abrir um desafio</h2><p>Copie a mensagem que o seu amigo mandou e toque em Colar.</p><input class="codigo" type="text" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="ou escreva o link aqui" aria-label="Link do desafio"><p class="recado-d" role="status">${this.recado}</p><footer><button data-a="home">Menu</button><button data-a="abrir-arquivo">Abrir arquivo</button><button data-a="abrir-texto">Abrir</button><button class="tinta verm" data-a="colar"><b>Colar</b></button></footer></section>`;
  }
  // Antes da corrida: os dois lado a lado
  private confrontoPanel() {
    const d = this.hk.corridas.desafio(); if (!d) return ''; const m = d.meta, r = m.r, s = active(), inf = m.modo === 'infinito', meus = this.hk.corridas.estante.fichas.map(f => f.meta).filter(q => q.pista === m.pista), g = m.modo === 'campanha' ? this.p[m.fase!] : m.modo === 'dia' ? s?.desafios?.corridas[m.dia!] : null, longe = meus.reduce((a, q) => Math.max(a, q.r.metros), 0), mp = Math.max(g?.pontos ?? 0, ...meus.map(q => q.r.pontos)), nada = '–';
    const lado = (nome: string, k: Skin, a: string, b: string, c: string) => `<div class="lado-c ${c}"><canvas data-mini="${chave(k)}" width="170" height="170"></canvas><b>${nome}</b><dl><dt>${inf ? 'Distância' : 'Tempo'}</dt><dd class="${d.vale === 'tempo' ? 'forte' : ''}">${a}</dd><dt>Pontos</dt><dd class="${d.vale === 'pontos' ? 'forte' : ''}">${b}</dd></dl></div>`;
    return `<section class="solta contra confronto"><small>${this.nomeCorrida(m)}</small><div class="frente-a">${lado('Você', this.skin, inf ? longe ? `${pontos(longe)} m` : nada : g?.tempo ? cent(g.tempo) : nada, mp ? pontos(mp) : nada, '')}<svg class="vs" viewBox="0 0 90 110" aria-label="contra"><path d="M58 4L24 58L46 56L30 106L70 46L47 48z" fill="#d6322c" stroke="#1c1c22" stroke-width="5" stroke-linejoin="round"/></svg>${lado(nomeDe(m.skin), m.skin, inf ? `${pontos(r.metros)} m` : r.fim === 'win' ? cent(r.tempo) : `parou em ${r.pct || Math.round(r.metros)}${r.pct ? '%' : ' m'}`, pontos(r.pontos), 'ele')}</div>
      <p>${inf ? 'Vence quem for mais longe.' : d.vale === 'tempo' ? 'Vence quem chegar em menos tempo.' : 'Vence quem fizer mais pontos.'} ${d.porque}</p><footer><button data-a="home">Agora não</button><button class="tinta verm" data-a="aceita"><b>Aceitar o duelo</b></button></footer></section>`;
  }
  // Rodapé do resultado de um duelo: responder com a própria corrida, ou de novo
  private pesDoDuelo(ok: boolean) { return `<footer><button data-a="sair">Menu</button>${ok && this.hk.corridas.gravada() ? '<button data-a="desafia">Responder</button>' : ''}<button class="tinta verm" data-a="revanche"><b>Revanche</b><small>ou deslize ↑</small></button></footer></section>`; }
  private foraDaConta() { return this.hk.corridas.desafio()?.aberto ? '' : '<small>Não conta no seu progresso</small>'; }
  private desafiar(ok: boolean) { return ok && this.hk.corridas.gravada() ? `<button class="contra-b" data-a="desafia" aria-label="Desafiar um amigo com esta corrida">${AVIAO}Desafiar</button>` : ''; }

  // ——— Contra meu recorde ———
  private contra: { onde: 'campanha' | 'dia'; fase?: Fase } = { onde: 'campanha' }; private contraDe: Screen = 'mapa';
  jogaDeNovo(f?: Fase) { this.hk.play(f ?? this.hk.atual()); }
  avisaCorrida(s: string) { this.meu?.diz(s); if (this.screen !== 'perfil') this.show('perfil'); }
  private dueloPanel() {
    const { onde, fase } = this.contra, R = this.hk.corridas.rivais(this.contra), um = R.tempo && R.tempo.id === R.pontos?.id, carta = (m: Meta | null, t: Tipo) => m ? `<button class="rival-c" data-a="duela:${t}"><canvas data-mini="${chave(m.skin)}" width="150" height="150"></canvas><span><small>${um ? 'Melhor tempo e pontuação' : t === 'tempo' ? 'Melhor tempo' : 'Melhor pontuação'}</small><b>${t === 'tempo' ? cent(m.r.tempo) : pontos(m.r.pontos)}</b><small>${t === 'tempo' ? `${pontos(m.r.pontos)} pontos` : m.r.fim === 'win' ? cent(m.r.tempo) : `${m.r.pct}% da pista`}</small></span></button>` : '';
    const g = onde === 'campanha' ? this.p[fase!.id] : active()?.desafios?.corridas[R.tempo?.dia ?? R.pontos?.dia ?? ''], velho = !g ? '' : g.tempo && R.tempo && g.tempo < R.tempo.r.tempo - .005 ? `de ${cent(g.tempo)}` : R.pontos && g.pontos > R.pontos.r.pontos ? `de ${pontos(g.pontos)} pontos` : ''; // marca feita antes da v0.25, ou cuja gravação foi excluída
    return `<section class="solta contra"><small>${onde === 'dia' ? 'Corrida do Dia' : `${this.numero(fase!)} · ${fase!.nome}`}</small><h2>Contra meu recorde</h2><div class="cartas">${R.tempo || R.pontos ? `${carta(R.tempo, 'tempo')}${um ? '' : carta(R.pontos, 'pontos')}` : '<p>Ainda não há corrida gravada aqui.</p>'}</div><p>${velho ? `Seu recorde ${velho} é de antes das gravações. Este é o melhor que já foi gravado.` : um || !R.tempo || !R.pontos ? 'Você corre ao lado da sua melhor corrida gravada.' : 'Escolha contra qual das suas marcas correr.'} O fantasma não encosta em nada.</p><footer><button data-a="duelo-sai">Voltar</button></footer></section>`;
  }
  private apos(onde: 'dia' | string) { const q = onde === 'dia' ? { onde: 'dia' as const } : { onde: 'campanha' as const, fase: this.res!.fase }, R = this.hk.corridas.rivais(q); return R.tempo || R.pontos ? `<button class="contra-b" data-a="contra:${onde}">${FANTASMA}Contra meu recorde</button>` : ''; }

  // ——— Sem Última Página ———
  private vendo: Edicao = ATUAL; // na tela do modo sem fim: de que edição são os recordes mostrados
  private semFimPanel() {
    const s = active(), E = this.vendo, cl = E !== ATUAL, q = marcasDaEdicao(s, E), velhos = ([2, 1] as const).filter(e => e !== ATUAL && marcasDaEdicao(s, e)?.partidas), velho = velhos.length > 0, d = (v: string, n: string) => `<div><b>${v}</b><span>${n}</span></div>`, ja = !!q?.partidas, rec = this.hk.corridas.rivais({ onde: 'infinito', edicao: E }).longe;
    return `<div class="fita ${cl ? 'classica' : ''}"><header><button data-a="${cl ? `semfim-edicao:${ATUAL}` : 'home'}">${cl ? 'Voltar' : 'Menu'}</button>${rec ? `<button class="contra-b" data-a="repete:${rec.id}">${FANTASMA}Repetir a pista de ${pontos(rec.r.metros)} m</button>` : '<span></span>'}${ja ? `<span class="total"><b>${pontos(q!.partidas)}</b>${q!.partidas === 1 ? 'corrida' : 'corridas'} · ${(q!.metros / 1000).toFixed(1).replace('.', ',')} km</span>` : '<span></span>'}</header>
      <div class="papelsemfim">${bobina(q?.distancia ?? 0)}</div>
      <div class="convite"><div><h2>${E === 1 ? 'Recordes clássicos' : cl ? 'Recordes da 2.0' : 'Sem Última Página'}</h2><p>${E === 1 ? 'Da primeira edição, com três cadernos por corrida. Ficam guardados como estão.' : cl ? 'De quando o papel rasgado ainda perdoava. Ficam guardados como estão.' : ja ? 'O papel continua saindo. A borracha também.' : velho ? 'Agora, errar em cima do papel rasgado é cair. As marcas novas começam do zero.' : 'Não tem chegada. Corra até a borracha alcançar.'}</p>${cl ? '' : this.vale()}${cl ? '' : velhos.map(e => `<button class="contra-b velho-r" data-a="semfim-edicao:${e}">${e === 1 ? 'Recorde clássico' : 'Recorde da 2.0'}: ${pontos(marcasDaEdicao(s, e)!.distancia)} m</button>`).join('')}</div>
        ${ja ? `<div class="quatro">${d(pontos(q!.distancia) + ' m', 'Melhor distância')}${d(pontos(q!.pontos), 'Melhor pontuação')}${d(String(q!.combo), 'Maior combo')}${d(relogio(q!.tempo), 'Mais tempo vivo')}</div>` : ''}
        ${cl ? '' : '<button class="tinta verm" data-a="correr"><b>Correr</b></button>'}</div></div>`;
  }
  // Quem abriu o perfil sabe, antes de largar, se a corrida vai contar para o ranking
  private olhaVale = 0;
  private vale() { const p = valendo.pronta; if (p === 'busca') { clearTimeout(this.olhaVale); this.olhaVale = window.setTimeout(() => { if (this.screen === 'semfim' && valendo.pronta !== 'busca') this.render(); else if (this.screen === 'semfim') this.vale(); }, 250); } return p ? `<small class="vale-r">${p === 'vale' ? 'Pista do ranking pronta: esta corrida vale' : p === 'busca' ? 'Buscando uma pista do ranking…' : 'Sem pista do ranking agora: esta corrida só vale para você'}</small>` : ''; }
  private fimSemFimPanel() {
    const { r, reg, duelo, repete } = this.inf!, n = new Set(reg?.novos ?? []), a = reg?.antes, melhor = Math.max(a?.distancia ?? 0, r.metros), dado = (nome: string, v: string, m = false) => `<div><b>${v}</b><span>${nome}${m ? ' <em>melhor!</em>' : ''}</span></div>`, antes = a?.distancia ?? 0;
    return `<section class="solta fim semfim ${n.has('distancia') ? 'bateu' : ''}"><div class="placar"><small class="qual">Sem Última Página · ${repete ? '<b class="repetida">pista repetida</b>' : `${FAIXAS[r.faixa].nome}${r.cadernos > 1 ? ` · ${r.cadernos} cadernos` : ''}${valendo.valeu ? ' · valendo ranking' : ''}`}</small><h2>${pontos(r.metros)}<i> m</i></h2>${n.has('distancia') ? '<em class="carimbo">Novo recorde</em>' : ''}<p>${r.motivo}</p>
        <div class="regua"><i style="--v:${melhor ? r.metros / melhor : 0}"></i>${antes ? `<u style="--v:${antes / melhor}"></u>` : ''}</div><small>${repete ? 'Recorde de distância só vale em pista nova.' : reg?.primeira ? 'Primeira marca. Agora é bater.' : n.has('distancia') ? `Antes: ${pontos(antes)} m` : `Recorde ${pontos(antes)} m${antes > r.metros ? ` · faltaram ${pontos(antes - r.metros)} m` : ''}`}</small></div>
      ${this.verConta ? this.conta_() : duelo ? placar(duelo) : `<div class="dados"><div class="quatro">${dado('Pontuação', `<span id="soma">${pontos(r.pontos)}</span>`, n.has('pontos'))}${dado('Tempo vivo', relogio(r.tempo), n.has('tempo'))}${dado('Precisão', r.precisao === null ? '–' : r.precisao + '%')}${dado('Maior combo', String(r.combo), n.has('combo'))}</div>
        <p class="contas"><b>${r.notas[3]}</b> ${r.notas[3] === 1 ? 'perfeito' : 'perfeitos'} <b>${r.notas[2]}</b> ${r.notas[2] === 1 ? 'ótimo' : 'ótimos'} <b>${r.notas[1]}</b> ${r.notas[1] === 1 ? 'bom' : 'bons'} <b class="n0">${r.erros}</b> ${r.erros === 1 ? 'erro' : 'erros'}</p>${this.hk.corridas.gravada() ? `<p class="pista"><button class="contra-b" data-a="repete:${this.hk.corridas.gravada()}">${FANTASMA}Repetir esta pista</button>${this.desafiar(true)}</p>` : ''}</div>`}
      ${this.faixa()}${duelo?.nome ? this.pesDoDuelo(true) : `<footer><button data-a="semfim">Recordes</button><button data-a="sair">Menu</button>${repete ? '<button data-a="correr">Pista nova</button>' : ''}<button class="tinta verm" data-a="${repete ? 'repete' : 'correr'}"><b>${repete ? 'Revanche' : 'Correr de novo'}</b><small>ou deslize ↑</small></button></footer></section>`}`;
  }

  // ——— Corrida do Dia: chegada ———
  private fimDiaPanel() {
    const { r, dia, saldo, duelo } = this.doDia!, m = saldo?.marca, a = m?.agora, v = r.fim === 'win', novo = !!m?.melhor, dado = (n: string, q: string, b = false) => `<div><b>${q}</b><span>${n}${b ? ' <em>melhor!</em>' : ''}</span></div>`, x = m?.antes, s = active(), h = s ? emDia(s) : null, mais_ = (q: number, k: 'pontos' | 'precisao' | 'combo') => !!x?.tentativas && q > x[k];
    return `<section class="solta fim ${v ? 'venceu' : ''}"><div class="placar"><small class="qual">Corrida do Dia · ${curta(dia)}</small><h2>${v ? 'Chegou!' : r.fim === 'fell' ? 'Caiu!' : 'Apagado!'}</h2>${v ? '' : `<p>${r.motivo || 'A borracha alcançou você'}</p>`}
        <strong id="soma">${pontos(r.pontos)}</strong>${novo ? `<em class="carimbo">${x?.melhor ? 'Novo recorde' : 'Primeira chegada'}</em>` : `<small>${a?.melhor ? `Recorde da pista ${pontos(a.melhor.pontos)}` : 'Falta chegar ao fim uma vez'}</small>`}
        ${v ? '' : `<div class="caminho"><i style="--v:${r.pct / 100}"></i><span>${r.pct}% da pista${x && x.pct >= r.pct && x.pct < 100 ? ` · melhor ${x.pct}%` : ''}</span></div>`}<small class="tenta">${a ? `${a.tentativas}ª tentativa de hoje` : ''}</small><div class="apos">${duelo ? '' : this.apos('dia')}${duelo?.nome ? this.foraDaConta() : this.desafiar(v)}</div></div>
      ${this.verConta ? this.conta_() : duelo ? placar(duelo) : `<div class="dados"><div class="quatro">${dado('Precisão', r.precisao === null ? '–' : r.precisao + '%', v && !!x?.chegadas && mais_(r.precisao ?? 0, 'precisao'))}${dado('Maior combo', String(r.combo), mais_(r.combo, 'combo'))}${dado('Distância', `${pontos(r.metros)} m`)}${dado('Tempo', relogio(r.tempo), v && !!x?.tempo && r.tempo < x.tempo)}</div>
        <p class="contas"><b>${r.notas[3]}</b> ${r.notas[3] === 1 ? 'perfeito' : 'perfeitos'} <b>${r.notas[2]}</b> ${r.notas[2] === 1 ? 'ótimo' : 'ótimos'} <b>${r.notas[1]}</b> ${r.notas[1] === 1 ? 'bom' : 'bons'} <b class="n0">${r.erros}</b> ${r.erros === 1 ? 'erro' : 'erros'}</p>
        <ul class="feitos">${h ? h.e.hoje.itens.map(i => `<li class="${i.feito ? 'on' : ''}">${visto(!!i.feito)}${desafio(i.id)?.texto ?? ''}</li>`).join('') : ''}</ul></div>`}
      ${this.faixa()}${duelo?.nome ? this.pesDoDuelo(v) : `<footer><button data-a="sair">Menu</button><button data-a="desafios:corrida">Desafios</button><button class="tinta verm" data-a="correr-dia"><b>${duelo ? 'Revanche' : v ? 'Melhorar a marca' : 'Tentar de novo'}</b><small>ou deslize ↑</small></button></footer></section>`}`;
  }

  // ——— Resultado ———
  private endPanel() {
    if (this.res!.alem) return fimAlem(active(), this.res!.fase, this.res!.r, this.res!.alem);
    const { r, reg, fase, liberou, caderno, duelo } = this.res!, venceu = !!reg?.concluiu || (!reg && r.fim === 'win'), p = this.p[fase.id], prox = venceu ? this.seguinte() : null, n = venceu ? reg?.estrelas ?? fase.estrelas.filter(e => cumpreTudo(e, r)).length : 0, melhor = p?.estrelas ?? 0, novo = fase.final ? MUNDOS.find((m, i) => MUNDOS[i - 1]?.id === fase.mundo && mundoAberto(m, this.p)) : undefined;
    const dado = (n: string, v: string, marca = false) => `<div><b>${v}</b><span>${n}${marca ? ' <em>melhor!</em>' : ''}</span></div>`;
    return `<section class="solta fim ${venceu ? 'venceu' : ''}">
      <div class="placar"><small class="qual">${this.numero(fase)} · ${fase.nome}</small><h2>${venceu ? 'Escapou!' : r.fim === 'fell' ? 'Caiu!' : r.fim === 'win' ? 'Quase!' : 'Apagado!'}</h2>${venceu ? `<div class="ganhas">${estrelas(n, 3, 5)}${melhor > n ? `<small>você já tem ${melhor}</small>` : ''}</div>` : `<p>${r.motivo || (r.fim === 'win' ? 'Faltou um objetivo' : 'A borracha alcançou você')}</p>`}
        <strong id="soma">${pontos(r.pontos)}</strong>${reg?.novo && r.pontos ? '<em class="carimbo">Novo recorde</em>' : `<small>${p?.pontos ? `Recorde ${pontos(p.pontos)}` : ''}</small>`}
        ${venceu ? (caderno ? `<div class="abriu">${cadeado(true)}<span>Caderno ${caderno.ordem} aberto<b>${caderno.nome}</b></span></div>` : liberou ? `<div class="abriu">${cadeado(true)}<span>Fase ${liberou.ordem} aberta<b>${liberou.nome}</b></span></div>` : '') : `<div class="caminho"><i style="--v:${r.pct / 100}"></i><span>${r.pct}% da fase</span></div>`}${reg && !(venceu && (caderno || liberou)) ? `<div class="apos">${duelo ? '' : this.apos(fase.id)}${duelo?.nome ? '' : this.desafiar(venceu)}</div>` : ''}${duelo?.nome ? this.foraDaConta() : ''}</div>
      ${this.res!.falhas ? this.falhas(this.res!.falhas) : this.verConta ? this.conta_() : duelo ? placar(duelo) : `<div class="dados"><div class="quatro">${dado('Precisão', r.precisao === null ? '–' : r.precisao + '%')}${dado('Maior combo', String(r.combo))}${dado('Distância', `${pontos(r.metros)} m`)}${dado('Tempo', relogio(r.tempo))}</div>
        <p class="contas"><b>${r.notas[3]}</b> ${r.notas[3] === 1 ? 'perfeito' : 'perfeitos'} <b>${r.notas[2]}</b> ${r.notas[2] === 1 ? 'ótimo' : 'ótimos'} <b>${r.notas[1]}</b> ${r.notas[1] === 1 ? 'bom' : 'bons'} <b class="n0">${r.erros}</b> ${r.erros === 1 ? 'erro' : 'erros'}</p>
        ${this.res!.treina ? `<p id="diag" class="diag" role="status">${this.diag(this.res!)}</p>` : ''}${this.res!.treina ? '' : `<ul class="feitos">${venceu && n < 3 ? `<li class="meta">${estrelas(0, 1, 77)}${descreve(fase.estrelas[n])}</li>` : ''}${fase.desafios.map(d => { const ja = !!p?.desafios.includes(d.id), agora = !!reg?.desafios.includes(d.id); return `<li class="${ja ? 'on' : ''} ${agora ? 'agora' : ''}">${visto(ja)}${d.nome}</li>`; }).join('')}</ul>`}</div>`}
      ${this.faixa()}${duelo?.nome ? this.pesDoDuelo(venceu) : `<footer><button data-a="mapa">${reg ? 'Mapa' : 'Outros testes'}</button>${this.res!.falhas && this.res!.treina ? '<button data-a="erros">Resultado</button>' : this.res!.treina && !venceu ? '<button data-a="treinar">Treinar o trecho</button>' : ''}${duelo && prox ? `<button data-a="jogar:${prox.id}">Próxima fase</button>` : venceu && !duelo && (prox || fase.final) ? `<button data-a="jogar">Jogar de novo</button>` : ''}${duelo ? '<button class="tinta verm" data-a="jogar"><b>Revanche</b><small>ou deslize ↑</small></button>' : prox ? `<button class="tinta verm" data-a="jogar:${prox.id}"><b>Próxima fase</b><small>ou deslize ↑</small></button>` : `<button class="tinta verm" data-a="${venceu && fase.final ? novo ? `mundo:${novo.id}` : 'mundos' : 'jogar'}"><b>${venceu && fase.final ? novo ? `Abrir ${novo.nome}` : 'Ver os cadernos' : venceu ? 'Jogar de novo' : 'Tentar de novo'}</b>${venceu && fase.final ? '' : '<small>ou deslize ↑</small>'}</button>`}</footer></section>`}`;
  }
  // Pontuação subindo até o total. Dá para jogar de novo a qualquer momento, sem esperar.
  private sobe(total: number) {
    const r = { pontos: total }, el = this.tela!.querySelector('#soma'); if (!el || calmo() || r.pontos < 50) return; const t0 = performance.now(); el.textContent = '0';
    this.conta = window.setInterval(() => { const u = Math.min(1, (performance.now() - t0 - 120) / 750), k = u <= 0 ? 0 : 1 - (1 - u) ** 3; el.textContent = pontos(r.pontos * k); if (u >= 1) clearInterval(this.conta); }, 33);
  }
}
