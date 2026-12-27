import { conta } from '../conta';
import { aparenciaDe, seguro, traduz } from '../conta/regras';
import type { Nuvem } from '../conta/nuvem';
import { cartoes } from '../conquistas';
import { ABERTAS, MUNDOS, abreMundo, buscaFase, mundoAberto, pista, saldo } from '../conteudo';
import { trazPintor } from '../cosmeticos/pintor';
import { ITENS, item } from '../cosmeticos/catalogo';
import { diaDe, curta } from '../desafios/datas';
import { receita } from '../desafios/percurso';
import { nivelDe } from '../economia/niveis';
import { VAGAS } from '../cosmeticos/tipos';
import { vagaDe } from '../estojo';
import { ATUAL, regraDaEdicao } from '../infinito/edicoes';
import { manda } from '../cartaz';
import { pontos } from '../medidas';
import { economia } from '../paga';
import { BANCADA, agora } from '../relogio';
import { FISICA, impressao } from '../replay/identidade';
import { cent } from '../replay/duelo';
import type { Save } from '../save';
import { ACESSORIOS, CORES, PADRAO, TRACOS, type Skin } from '../skins';
import { cartao, favoritas, type Perfil } from './cartao';
import { valendo } from './valendo';
// Comunidade: rankings, o meu perfil e a busca de jogadores. Só baixa quando alguém abre, e só pede alguma coisa a quem tem conta.
// Tudo que vem do servidor foi escrito por outras pessoas: passa por seguro() ou por veste() antes de ir para a tela.
type Aba = 'rankings' | 'perfil' | 'jogadores'; type Onde = 'sempre' | 'semana' | 'dia' | 'fase'; type Criterio = 'distancia' | 'pontos' | 'tempo' | 'precisao';
const ABAS: readonly [Aba, string][] = [['rankings', 'Rankings'], ['perfil', 'Meu perfil'], ['jogadores', 'Jogadores']]; // amigos e corridas ao vivo ganham uma divisória aqui quando existirem
const ONDES: readonly [Onde, string][] = [['sempre', 'Sem fim'], ['semana', 'Semana'], ['dia', 'Do Dia'], ['fase', 'Fases']], NOMES: Record<Criterio, string> = { distancia: 'Distância', pontos: 'Pontos', tempo: 'Tempo', precisao: 'Precisão' };
const DE: Record<Onde, readonly Criterio[]> = { sempre: ['distancia', 'pontos'], semana: ['distancia', 'pontos'], dia: ['tempo', 'pontos'], fase: ['tempo', 'pontos', 'precisao'] };
const PARTES: readonly [string, string][] = [['nivel', 'Nível'], ['campanha', 'Estrelas'], ['figurinhas', 'Figurinhas'], ['recordes', 'Recordes'], ['entrada', 'Entrada']];
interface Linha { apelido: string; codigo: string; aparencia: Record<string, string>; valor: number; eu: boolean; ordem: string; em: string }
interface Folha { linhas: Linha[]; meu: { valor: number; pos: number } | null; periodo: string; mais: boolean }
const valor = (c: Criterio, v: number) => c === 'distancia' ? `${pontos(v)} m` : c === 'tempo' ? cent(v / 120) : c === 'precisao' ? `${v}%` : pontos(v);
// A aparência de outra pessoa: só peças que este jogo conhece, cada uma no seu lugar. O resto é ignorado
export function veste(a: unknown): Skin {
  const q = aparenciaDe(a && typeof a === 'object' ? a : {}), tem = (l: readonly { id: string }[], id: string | undefined, d: string) => l.some(i => i.id === id) ? id! : d, s: Skin = { acc: tem(ACESSORIOS, q.acc, PADRAO.acc), cor: tem(CORES, q.cor, PADRAO.cor), traco: tem(TRACOS, q.traco, PADRAO.traco) };
  if (q.preset && ITENS.some(i => i.id === q.preset && i.classe === 'personagem')) s.preset = q.preset; for (const v of VAGAS) { const i = item(q[v]); if (i && vagaDe(i) === v) s[v] = i.id; } return s;
}
export class Comunidade {
  private aba: Aba = 'rankings'; private onde: Onde = 'sempre'; private crit: Criterio = 'distancia'; private fase = ''; private folha: Folha | null = null; private pilha: (object | null)[] = [null]; private carrega = false; private recado = ''; private vez = 0;
  private meu: Perfil | null | undefined; private outro: Perfil | null = null; private lista: Linha[] | null = null; private busca = ''; private escolhendo = false; private imagem: { chave: string; cv: HTMLCanvasElement; foto: Promise<Blob | null> } | null = null; private fazendo = '';
  constructor(private save: () => Save | null, private skin: () => Skin, private pinta: () => void, private hk: { retrato(s: Skin): HTMLCanvasElement }) {}
  conferiu() { if (this.aba === 'rankings') this.pinta(); } // uma corrida voltou do servidor: só o rodapé muda
  entra() { this.recado = ''; this.outro = null; this.escolhendo = false; this.imagem = null; conta.mudou = this.pinta; if (!this.dentro) return; void trazPintor().then(() => { this.pinta(); }); void this.abre(); }
  private get dentro() { return conta.passo === 'dentro'; }
  private async abre() { await conta.confere(BANCADA ? undefined : this.skin()); if (!this.dentro) { this.pinta(); return; } if (this.meu === undefined || this.donoDe !== conta.ficha?.id) { this.donoDe = conta.ficha?.id ?? ''; await this.pede(async n => { this.meu = await n.chama<Perfil | null>('meu_perfil'); valendo.perfil(!!this.meu?.publico); }); } if (this.meu?.publico) await this.atualiza(); await this.ranking(); }
  private donoDe = '';
  // Um pedido por vez, sem passar na frente do salvamento. Uma resposta atrasada, de antes de trocar de aba ou de conta, é jogada fora
  private async pede(f: (n: Nuvem) => Promise<void>) {
    if (!this.dentro) return; const v = ++this.vez; this.carrega = true; this.recado = ''; this.pinta(); for (let i = 0; conta.ocupada && i < 60; i++) await new Promise(k => setTimeout(k, 250)); if (v !== this.vez) return; let ok = false;
    await conta.faz(async n => { try { await f({ chama: async (p: string, a?: object) => { const r = await n.chama(p, a); if (v !== this.vez) throw VELHA; return r; } } as unknown as Nuvem); ok = true; } catch (e) { if (e === VELHA) return; const q = traduz(e); if (q.tipo === 'sessao') throw e; if (v === this.vez) this.recado = q.tipo === 'rede' ? 'Sem conexão agora. Correr continua normal.' : q.texto; ok = true; } }, 'mudo');
    if (v !== this.vez) return; this.carrega = false; if (!ok && !this.recado) this.recado = this.dentro ? 'Não deu certo agora. Tente de novo.' : ''; this.pinta();
  }
  // ——— Rankings ———
  private async tabela(): Promise<string> {
    if (this.onde === 'sempre' || this.onde === 'semana') return `infinito/s${ATUAL}/f${regraDaEdicao(ATUAL)}`;
    if (this.onde === 'dia') return `dia/${impressao('dia', { percurso: '' }, { semente: receita(diaDe(agora())).semente })}/f${FISICA}`;
    const f = await buscaFase(this.fase); if (!f) throw Object.assign(new Error('fetch'), { status: 0 }); const p = pista(f); return `fase/${impressao('campanha', p)}/f${p.regra ?? FISICA}`;
  }
  private ranking() { this.folha = null; if (this.aba !== 'rankings') return Promise.resolve(); if (!this.fase) this.fase = MUNDOS[0].lista[0]; return this.pede(async n => { this.folha = await n.chama<Folha>('ranking', { p_tabela: await this.tabela(), p_criterio: this.crit, p_periodo: this.onde === 'semana' ? 'semana' : 'sempre', p_depois: this.pilha.at(-1) ?? null }); }); }
  private recomeca() { this.pilha = [null]; void this.ranking(); }
  private vizinha(d: number) { const p = this.save()?.fases ?? {}, l = MUNDOS.filter(m => mundoAberto(m, p)).flatMap(m => m.lista), i = l.indexOf(this.fase); this.fase = l[(i + d + l.length) % l.length] ?? l[0]; const m = MUNDOS.find(q => q.lista.includes(this.fase))!; if (!ABERTAS[m.id]) void abreMundo(m.id).catch(() => null); }
  private numero(id: string) { const m = MUNDOS.find(q => q.lista.includes(id)); return m ? `${m.ordem}-${m.lista.indexOf(id) + 1}` : ''; }
  // ——— Perfil ———
  private vitrine(figurinhas = this.guardadas) { const s = this.save(), e = s && economia(s), p = s?.fases ?? {}, c = MUNDOS.map(m => saldo(m, p)); return { nivel: e ? nivelDe(e.xp).nivel : 1, estrelas: c.reduce((a, q) => a + q.estrelas, 0), cadernos: c.filter(q => q.feitas === q.n).length, figurinhas: figurinhas.filter(f => this.minhas.some(c => c.id === f)).slice(0, 3) }; }
  private get minhas() { return cartoes(this.save()?.conquistas).filter(c => c.desbloqueada && !c.oculta); } // as secretas ficam em segredo: não vão para o perfil
  private guarda(publico: boolean, mostra = this.meu?.mostra ?? PARTES.map(p => p[0]), fig?: string[]) { return this.pede(async n => { this.meu = await n.chama<Perfil>('salvar_perfil', { p_publico: publico, p_mostra: mostra, p_vitrine: this.vitrine(fig) }); this.imagem = null; valendo.perfil(publico); }); }
  private async atualiza() { const v = this.vitrine(this.guardadas), m = this.meu!; const nova = JSON.stringify([v.nivel, v.estrelas, v.cadernos]), veio = JSON.stringify([m.nivel ?? v.nivel, m.estrelas ?? v.estrelas, m.cadernos ?? v.cadernos]); if (nova !== veio && this.save()) await this.guarda(true, undefined, this.guardadas); }
  private get guardadas() { return this.meu?.escolhidas ?? []; } // mesmo escondidas, continuam escolhidas
  act(a: string, v: string) {
    if (a === 'aba') { this.aba = v as Aba; this.outro = null; this.escolhendo = false; this.recado = ''; if (this.aba === 'rankings') this.recomeca(); else { this.vez++; this.carrega = false; this.pinta(); if (this.aba === 'perfil' && this.meu === undefined) void this.abre(); } }
    else if (a === 'onde') { this.onde = v as Onde; if (!DE[this.onde].includes(this.crit)) this.crit = DE[this.onde][0]; this.recomeca(); } else if (a === 'crit') { this.crit = v as Criterio; this.recomeca(); } else if (a === 'fase') { this.vizinha(+v); this.recomeca(); }
    else if (a === 'folha') { if (+v < 0) { if (this.pilha.length > 1) this.pilha.pop(); } else { const u = this.folha?.linhas.at(-1); if (u) this.pilha.push({ ordem: u.ordem, em: u.em, codigo: u.codigo, pos: 0 }); } void this.ranking(); } else if (a === 'denovo') void this.abre();
    else if (a === 'publica') void this.guarda(v === '1'); else if (a === 'parte') { const m = this.meu?.mostra ?? []; void this.guarda(true, m.includes(v) ? m.filter(x => x !== v) : [...m, v]); }
    else if (a === 'escolhe') { this.escolhendo = !this.escolhendo; this.pinta(); } else if (a === 'fig') { const f = this.guardadas; void this.guarda(true, undefined, f.includes(v) ? f.filter(x => x !== v) : [...f.slice(f.length > 2 ? 1 : 0), v]); }
    else if (a === 've') { this.outro = null; void this.pede(async n => { const p = await n.chama<Perfil | null>('ver_perfil', { p_codigo: v }); if (p) { this.outro = p; this.aba = 'jogadores'; } else this.recado = 'Este perfil não está mais aberto.'; }); } else if (a === 'fecha') { this.outro = null; this.pinta(); }
    else if (a === 'procura') { const t = document.querySelector<HTMLInputElement>('.tela:not(.sai) .comum .codigo')?.value.trim() ?? ''; this.busca = t; this.outro = null; void this.pede(async n => { this.lista = await n.chama<Linha[]>('buscar_jogadores', { p_texto: t }); }); }
    else if (a === 'levar' || a === 'baixar') void this.leva(a === 'baixar');
  }
  private async leva(baixa: boolean) {
    const p = this.outro ?? this.meu, i = this.imagem; if (!p || !i) return; if (baixa) { const b = await i.foto; if (!b) return; const u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = `rabisco-${p.codigo}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 9000); return; }
    const r = await manda(i.foto, `rabisco-${p.codigo}.png`, this.outro ? `${p.apelido} no RABISCO. Código ${p.codigo}.` : `Meu cartão no RABISCO. Meu código é ${p.codigo}.`); if (r) { this.recado = r; this.pinta(); }
  }
  // Depois que a tela está de pé: o cartão é desenhado uma vez e guardado, e a imagem fica pronta antes do toque (o iPhone só deixa compartilhar logo depois dele)
  marca(t: HTMLElement) {
    const c = t.querySelector<HTMLCanvasElement>('canvas.cartao'), p = this.outro ?? this.meu; if (!c || !p) return; const chave = JSON.stringify(p); if (this.imagem?.chave === chave) { c.getContext('2d')!.drawImage(this.imagem.cv, 0, 0, c.width, c.height); c.dataset.ok = '1'; return; }
    if (this.fazendo === chave) return; this.fazendo = chave; void trazPintor().then(() => cartao(p, this.hk.retrato(veste(p.aparencia)))).then(cv => { this.fazendo = ''; this.imagem = { chave, cv, foto: new Promise(k => cv.toBlob(k, 'image/png')) }; this.pinta(); }, () => { this.fazendo = ''; });
  }
  // ——— Telas ———
  html() {
    const dentro = this.dentro, corpo = !dentro ? this.semConta() : this.aba === 'rankings' ? this.telaRankings() : this.aba === 'perfil' ? this.telaPerfil() : this.telaJogadores();
    return `<div class="agenda comum"><section class="divisorias"><header><button data-a="home">Menu</button><h2>Comunidade</h2></header><nav>${dentro ? ABAS.map(([k, n]) => `<button data-a="comum-aba:${k}" aria-pressed="${this.aba === k}">${n}</button>`).join('') : ''}</nav></section><section class="pagina-a">${corpo}</section></div>`;
  }
  private semConta() { return conta.passo === 'vencida' ? '<div class="conta"><h3>Entre de novo</h3><p>Sua sessão terminou. Peça outro código na aba Conta para voltar aos rankings.</p><footer><button class="tinta verm" data-a="perfil:conta"><b>Abrir a Conta</b></button></footer></div>' : '<div class="conta"><h3>Uma página de todo mundo</h3><p>Rankings, cartão de jogador e perfis são para quem assinou o caderno. Jogar continua livre, sem conta.</p><footer><button class="tinta verm" data-a="perfil:conta"><b>Assinar</b></button></footer></div>'; }
  private aviso() { return `<p class="recado-d" role="status">${this.recado || (this.carrega ? 'Buscando…' : '')}</p>`; }
  private mini(a: unknown) { return `<canvas data-mini="${seguro(JSON.stringify(veste(a)))}" width="92" height="92"></canvas>`; }
  private telaRankings() {
    const F = this.folha, n0 = (this.pilha.length - 1) * 20, chips = DE[this.onde].map(c => `<button data-a="comum-crit:${c}" aria-pressed="${this.crit === c}">${NOMES[c]}</button>`).join('');
    const vazio = this.onde === 'dia' ? 'Ninguém terminou a pista de hoje ainda.' : 'Ninguém por aqui ainda. A folha está em branco.', q = valendo.esperando;
    const meu = F?.meu ? `Você: <b>${F.meu.pos}º</b>, ${valor(this.crit, F.meu.valor)}` : this.meu?.publico ? F && !n0 ? 'Você ainda não tem marca nesta tabela.' : '' : this.meu !== undefined ? '<button class="contra-b" data-a="comum-aba:perfil">Abra o seu perfil para participar</button>' : '';
    return `<nav class="fichas">${ONDES.map(([k, n]) => `<button data-a="comum-onde:${k}" aria-pressed="${this.onde === k}">${n}</button>`).join('')}</nav>
      <div class="quais"><span class="crit">${chips}</span>${this.onde === 'fase' ? `<span class="qual-f"><button data-a="comum-fase:-1" aria-label="Fase anterior">‹</button><b>Fase ${this.numero(this.fase)}</b><button data-a="comum-fase:1" aria-label="Próxima fase">›</button></span>` : `<small>${this.onde === 'dia' ? curta(diaDe(agora())) : this.onde === 'semana' ? 'vira na segunda' : 'desde o começo desta edição'}</small>`}</div>
      <ol class="rank rola" start="${n0 + 1}">${F ? F.linhas.length ? F.linhas.map((l, i) => `<li class="${l.eu ? 'eu' : ''}"><button data-a="comum-ve:${seguro(l.codigo)}"><i>${n0 + i + 1}</i>${this.mini(l.aparencia)}<b>${seguro(l.apelido)}</b><span>${valor(this.crit, l.valor)}</span></button></li>`).join('') : `<p class="nada">${vazio}</p>` : `<p class="nada">${this.recado ? `${this.recado}<br><button data-a="comum-denovo">Tentar de novo</button>` : 'Buscando…'}</p>`}</ol>
      <footer class="pe-r"><span>${meu}${q ? ` <small>${q === 1 ? '1 corrida' : `${q} corridas`} para conferir</small>` : valendo.recado ? ` <small>${seguro(valendo.recado)}</small>` : ''}</span>${n0 || F?.mais ? `<nav><button data-a="comum-folha:-1" ${n0 ? '' : 'disabled'} aria-label="Vinte anteriores">‹</button><button data-a="comum-folha:1" ${F?.mais ? '' : 'disabled'} aria-label="Próximos vinte">›</button></nav>` : ''}</footer>`;
  }
  private quadro() { return '<canvas class="cartao" width="540" height="675" role="img" aria-label="Cartão de jogador"></canvas>'; }
  private telaPerfil() {
    const m = this.meu; if (m === undefined) return `<p class="nada">${this.recado ? `${this.recado}<br><button data-a="comum-denovo">Tentar de novo</button>` : 'Buscando…'}</p>`; const o = this.carrega ? ' disabled' : '';
    if (!m?.publico) return `<div class="conta"><h3>Seu perfil está fechado</h3><p>Ninguém vê você, e suas corridas não entram nos rankings. Se abrir, outros jogadores veem seu apelido, personagem, código e o que você escolher mostrar. Seu e-mail nunca aparece.</p>${this.aviso()}<footer><button class="tinta verm" data-a="comum-publica:1"${o}><b>Abrir meu perfil</b></button></footer></div>`;
    const F = favoritas(m), M = m.mostra ?? [], f = this.minhas; if (this.escolhendo) return `<div class="topo-a"><h2>Carimbos do cartão</h2><button data-a="comum-escolhe">Pronto</button></div><p class="sobre">Escolha até três. As secretas continuam em segredo.</p><div class="rola carimbos">${f.length ? f.map(c => `<button data-a="comum-fig:${c.id}" aria-pressed="${this.guardadas.includes(c.id)}"${o}>${c.nome}</button>`).join('') : '<p class="nada">Nenhuma figurinha colada ainda.</p>'}</div>${this.aviso()}`;
    return `<div class="meu-c">${this.quadro()}<div class="rola"><small>O que os outros veem</small><div class="partes">${PARTES.map(([k, n]) => `<button data-a="comum-parte:${k}" aria-pressed="${M.includes(k)}"${o}>${n}</button>`).join('')}</div><button class="linha" data-a="comum-escolhe"${o}>Carimbos<small>${F.length ? `${F.length} de 3` : 'escolher'}</small></button>${this.aviso()}<footer><button class="tinta verm" data-a="comum-levar"><b>Compartilhar</b></button><button data-a="comum-baixar">Guardar imagem</button><button data-a="comum-publica:0"${o}>Fechar perfil</button></footer><p class="margem">Fechado, você some dos rankings e das buscas. As marcas voltam se abrir de novo.</p></div></div>`;
  }
  private telaJogadores() {
    const p = this.outro; if (p) return `<div class="meu-c">${this.quadro()}<div class="rola"><h3>${seguro(p.apelido)}</h3><dl class="recs">${(p.recordes ?? []).map(r => `<dt>${NOMES[r.criterio as Criterio] ?? ''} no sem fim</dt><dd>${valor(r.criterio as Criterio, r.valor)}</dd>`).join('')}${p.fases ? `<dt>Fases com marca</dt><dd>${pontos(p.fases)}</dd>` : ''}</dl><p class="margem">Recordes são conferidos no servidor. Nível, estrelas e carimbos são os que o jogador informou.</p>${this.aviso()}<footer><button data-a="comum-fecha">Voltar</button><button data-a="comum-levar">Compartilhar</button></footer></div></div>`;
    return `<form class="procura"><input class="codigo" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="16" value="${seguro(this.busca)}" placeholder="apelido ou código" aria-label="Apelido ou código"><button class="tinta" data-a="comum-procura"><b>Procurar</b></button></form>${this.aviso()}<ol class="rank rola sem-n">${this.lista ? this.lista.length ? this.lista.map(l => `<li><button data-a="comum-ve:${seguro(l.codigo)}">${this.mini(l.aparencia)}<b>${seguro(l.apelido)}</b><span>${seguro(l.codigo)}</span></button></li>`).join('') : '<p class="nada">Ninguém com esse nome.<br>Só aparece quem abriu o perfil.</p>' : '<p class="nada">Procure pelo começo do apelido<br>ou pelo código inteiro de alguém.</p>'}</ol>`;
  }
}
const VELHA = Symbol('velha');
