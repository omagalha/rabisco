import { CONQUISTAS, conquista, resumo } from './conquistas';
import { MUNDOS } from './conteudo';
import { curta, diaDe } from './desafios/datas';
import { desafio } from './desafios/motor';
import { pedra, visto } from './desenhos';
import type { Economia, Origem, Transacao } from './economia/carteira';
import { NIVEL_MAX, TITULOS, nivelDe } from './economia/niveis';
import { pontos, relogio } from './medidas';
import { economia, refDe } from './paga';
import { diario, type Secao } from './historia/diario';
import { encontradas, porVer } from './historia/roteiro';
import { duelos, lista, type Filtro } from './replay/corridas';
import type { Estante } from './replay/estante';
import type { Meta } from './replay/formato';
import { tudoSemFim } from './infinito/temporadas';
import type { Situacao } from './replay/identidade';
import { persist, persistCfg, type Save } from './save';
import { BANCADA } from './relogio';
import { LIGADA, conta } from './conta';
import { seguro } from './conta/regras';
import { telaConta } from './conta/tela';
import { sinc } from './conta/sincronia';
import { telaJogo } from './conta/tela-jogo';
import type { Skin } from './skins';
// Meu Caderno: a ficha escolar do jogador, o extrato do Grafite e os títulos. Só carrega quando alguém abre. Lê o que está salvo; não muda nada.
export type Aba = 'conta' | 'ficha' | 'diario' | 'corridas' | 'extrato' | 'titulos';
const ABAS: readonly [Aba, string][] = [['ficha', 'Ficha'], ['diario', 'Diário'], ['corridas', 'Corridas'], ['extrato', 'Grafite'], ['titulos', 'Títulos'], ...(LIGADA ? [['conta', 'Conta'] as [Aba, string]] : [])];
const km = (m: number) => m >= 10000 ? `${pontos(m / 1000)} km` : m >= 1000 ? `${(Math.floor(m / 100) / 10).toString().replace('.', ',')} km` : `${Math.floor(m)} m`, horas = (s: number) => s >= 3600 ? `${Math.floor(s / 3600)} h ${String(Math.floor(s % 3600 / 60)).padStart(2, '0')}` : s >= 60 ? `${Math.floor(s / 60)} min` : `${Math.floor(s)} s`;
// Tudo que a ficha mostra, tirado do jogo salvo
const FASES = MUNDOS.flatMap(m => m.lista);
export function numeros(s: Save) {
  const f = FASES.map(id => s.fases[id]), T = s.total, q = tudoSemFim(s), e = economia(s), d = s.desafios, C = d?.contas, dias = Object.values(d?.corridas ?? {}), max = (...n: (number | null | undefined)[]) => Math.max(0, ...n.map(v => v ?? 0)), feitas = f.filter(x => (x?.vitorias ?? 0) > 0);
  return { metros: T.metros + (q?.metros ?? 0) + (e?.doDia.metros ?? 0), partidas: T.partidas + (q?.partidas ?? 0) + (e?.doDia.partidas ?? 0), tempo: T.tempo + (q?.segundos ?? 0) + (e?.doDia.tempo ?? 0), fases: feitas.length, estrelas: feitas.reduce((a, x) => a + x!.estrelas, 0), figurinhas: resumo(s.conquistas).obtidas,
    combo: max(q?.combo, ...f.map(x => x?.combo), ...dias.map(x => x.combo)), precisao: max(q?.precisao, ...feitas.map(x => x!.precisao), ...dias.map(x => x.precisao)), recorde: q?.distancia ?? 0, desafios: (C?.diarias ?? 0) + (C?.semanais ?? 0) + (C?.eventos ?? 0), corridas: C?.corridas ?? 0, dias: C?.dias ?? 0, erros: T.erros + (q?.erros ?? 0), perfeitos: T.perfeitos };
}
// O bilhete da professora
const bilhete = (n: ReturnType<typeof numeros>) => n.partidas < 3 ? 'Aluno novo. Já perguntou onde fica a saída.' : n.fases === FASES.length ? 'Terminou os sete cadernos. O resto ele desenha sozinho.' : n.fases >= 25 ? 'Terminou cinco cadernos. Acabou o papel da escola.' : n.fases >= 15 ? 'Terminou três cadernos e pediu mais folha.' : n.recorde >= 3000 ? 'Foi até a margem e continuou.' : n.combo >= 60 ? 'Não para quieto. Nem deveria.' : n.erros > n.partidas * 4 ? 'Tropeça bastante. Levanta mais ainda.' : n.fases >= 5 ? 'Corre pelos corredores. E pelas paredes.' : 'Desenha na margem e foge da borracha.';
const GRUPO: Partial<Record<Origem, string>> = { corrida: 'corridas', fase: 'fases', estrela: 'estrelas', caderno: 'cadernos', proeza: 'desafios de fase', figurinha: 'figurinhas', diario: 'desafios do dia', semanal: 'desafios da semana', dia: 'Corridas do Dia', evento: 'desafios de evento', antes: 'corridas antigas' };
function oque(t: Transacao): string {
  if (t.tipo === 'compensacao') return `Acerto de contas: ${GRUPO[t.origem] ?? t.origem}`; const id = t.ref.split('/').pop()!;
  switch (t.origem) { case 'corrida': return refDe(t.ref); case 'fase': return `${refDe(t.ref)} vencida`; case 'estrela': return `${refDe(t.ref)}, mais uma estrela`; case 'caderno': return `Caderno ${MUNDOS.find(m => m.id === t.ref)?.ordem ?? ''} terminado`; case 'proeza': return `${refDe(t.ref)}, desafio da fase`; case 'figurinha': return `Figurinha: ${conquista(t.ref)?.nome ?? 'nova'}`; case 'dia': return 'Corrida do Dia terminada'; case 'diario': case 'semanal': case 'evento': return desafio(id)?.texto ?? 'Desafio'; default: return t.ref; }
}
export class MeuCaderno {
  private aba: Aba = 'ficha';
  constructor(private save: () => Save | null, private nome: (s: Skin) => string, private pinta: () => void, private hk: { ver(id: string): void; prologo(): void; traz(): void }, private co: { estante: Estante; recebidas: Estante; assiste(id: string): void; situacao(m: Meta): Situacao }) { sinc.mudou = () => { if (this.aba === 'conta' && this.lado === 'jogo' && !this.cofre.vista && conta.passo === 'dentro') this.pinta(); }; }
  private cofre = sinc.cofre; private lado: 'jogo' | 'dados' = 'jogo';
  private filtro: Filtro = 'todas'; private armada = ''; private cheio = false; private recado = '';
  diz(s: string) { this.recado = s; this.aba = 'corridas'; }
  private secao: Secao = 'cenas';
  entra(aba?: Aba) { const s = this.save(); this.aba = aba ?? (porVer(s) ? 'diario' : 'ficha'); this.secao = 'cenas'; this.cofre.fecha(); this.lado = 'jogo'; this.abriu(); conta.mudou = this.pinta; void conta.confere(BANCADA ? undefined : s?.skin); if (!s && LIGADA) this.aba = 'conta'; } // com cenas novas, já abre nelas
  private abriu() { if (this.aba !== 'diario') return; this.hk.traz(); const s = this.save(); if (s && encontradas(s)) persist(); }
  act(a: string, v: string) { const armada = this.armada; this.armada = this.recado = ''; this.cheio = false; if (a === 'aba') { this.aba = v as Aba; this.abriu(); this.pinta(); } else if (a === 'secao') { this.secao = v as Secao; this.pinta(); const r = document.querySelector('.tela:not(.sai) .diario'); if (r) r.scrollTop = 0; } else if (a === 'ver') this.hk.ver(v); else if (a === 'prologo') this.hk.prologo(); else if (a === 'filtro') { this.filtro = v as Filtro; this.pinta(); } else if (a === 'assiste') this.co.assiste(v); else if (a === 'favorita') { this.cheio = !this.co.estante.favorita(v); this.pinta(); } else if (a === 'exclui') { if (armada === v) void this.co.estante.exclui(v); else this.armada = v; this.pinta(); } else if (a === 'exclui-d') { if (armada === v) void this.co.recebidas.exclui(v); else this.armada = v; this.pinta(); } else if (a.startsWith('conta-')) this.daConta(a.slice(6), armada, v); else if (a.startsWith('jogo-')) this.doJogo(a.slice(5), armada, v); }
  private doJogo(a: string, armada: string, v: string) {
    const c = this.cofre; if (a === 'guarda') void c.guarda(); else if (a === 'vincula') void c.guarda(true); else if (a === 'lista') void c.mostraLista(); else if (a === 've') void c.ve(v); else if (a === 'copias') void c.mostraCopias(); else if (a === 'copia') c.usaCopia(v); else if (a === 'foto') c.usaFoto(+v); else if (a === 'sozinho') { sinc.alterna(); persistCfg(); this.pinta(); } else if (a === 'denovo') { conta.recado = ''; sinc.denovo(); this.pinta(); } else if (a === 'anterior') void c.usaAnterior(+v); else if (a === 'aceita') void c.aceita(); else if (a === 'mantem') void c.mantem(); else if (a === 'fecha') { c.fecha(); conta.recado = ''; this.pinta(); }
    else if (a === 'tira') { if (armada === 'tira' + v) void c.tira(v); else { this.armada = 'tira' + v; this.pinta(); } }
  }
  private daConta(a: string, armada: string, v: string) {
    const t = document.querySelector<HTMLInputElement>('.tela:not(.sai) .conta .codigo')?.value ?? '', s = this.save();
    if (a === 'secao') { this.lado = v === 'dados' ? 'dados' : 'jogo'; this.cofre.fecha(); conta.trocando = false; conta.recado = ''; this.pinta(); } else if (a === 'pede') void conta.pede(t); else if (a === 'repete') void conta.pede(conta.email); else if (a === 'confirma') void conta.confirma(t); else if (a === 'volta') conta.volta(); else if (a === 'assina') void conta.assina(t, s?.skin ?? {}); else if (a === 'troca') { conta.trocando = !conta.trocando; conta.recado = ''; this.pinta(); } else if (a === 'confere') void conta.confere(BANCADA ? undefined : s?.skin, true); else if (a === 'baixa') void conta.baixa();
    else if (a === 'sai' || a === 'exclui') { if (armada === a) void (a === 'sai' ? conta.sai() : conta.exclui()); else { this.armada = a; conta.recado = a === 'sai' && sinc.falta ? 'Ainda falta subir progresso. Ele fica neste aparelho e sobe quando você entrar de novo.' : ''; this.pinta(); } }
  }
  private daAba() { if (conta.passo !== 'dentro' && ['copias', 'compara'].includes(this.cofre.vista)) return `<div class="conta dentro rola">${telaJogo(conta, sinc, this.armada, BANCADA)}</div>`; return telaConta(conta, this.armada, () => telaJogo(conta, sinc, this.armada, BANCADA), this.lado, !!this.cofre.vista, this.cofre.fotos().length + this.cofre.copias().length > 0); }
  html() {
    const s = this.save(), e = s && economia(s); if ((!s || !e) && this.aba === 'conta') return `<div class="agenda"><section class="divisorias"><header><button data-a="home">Menu</button></header></section><section class="pagina-a">${this.daAba()}</section></div>`; if (!s || !e) return `<div class="agenda"><section class="divisorias"><header><button data-a="home">Menu</button></header></section><section class="pagina-a"><p class="nada">${s ? 'Este caderno foi salvo por uma versão mais nova do jogo.<br>Atualize a página para vê-lo.' : 'O caderno ainda está em branco.<br>Corra uma vez e ele ganha dono.'}</p></section></div>`;
    const n = nivelDe(e.xp), corpo = this.aba === 'ficha' ? this.ficha(s) : this.aba === 'diario' ? diario(s, this.secao) : this.aba === 'corridas' ? `${this.recado ? `<p class="recado-c">${this.recado}</p>` : ''}${this.filtro === 'duelos' ? duelos(this.co.recebidas, this.co.estante, m => this.nome(m.skin), this.armada) : lista(this.co.estante, this.filtro, this.armada, m => this.co.situacao(m), this.cheio)}` : this.aba === 'conta' ? this.daAba() : this.aba === 'extrato' ? this.extrato(e) : this.titulos(n.nivel);
    return `<div class="agenda aluno"><section class="cracha"><header><button data-a="home">Menu</button><h2>Meu Caderno</h2></header>
      <div class="retrato"><canvas data-mini="${JSON.stringify(s.skin).replace(/"/g, '&quot;')}" width="220" height="230"></canvas><svg class="fita-c" viewBox="0 0 70 24" aria-hidden="true"><path d="M3 5L66 2L68 19L5 22z" fill="#f3e2a0" stroke="#d9c26a" stroke-width="1.5" opacity=".9"/></svg><span class="nota-n" aria-label="Nível ${n.nivel}">${n.nivel}</span></div>
      <b class="quem-e">${conta.ficha ? seguro(conta.ficha.apelido) : this.nome(s.skin)}</b>${conta.ficha ? `<small class="veste-n">com ${this.nome(s.skin)}</small>` : ''}<em class="tit">${n.titulo}</em>
      <div class="barra" role="img" aria-label="${pontos(n.tem)} de ${pontos(n.precisa)} de XP"><i style="--v:${n.parte}"></i></div><small>${n.precisa ? `${pontos(n.tem)} de ${pontos(n.precisa)} XP para o nível ${n.nivel + 1}` : `Último nível. ${pontos(e.xp)} XP ao todo`}</small>
      <span class="bolsa">${pedra()}<b>${pontos(e.saldo)}</b> de Grafite</span></section>
      <section class="pagina-a"><nav class="abas${LIGADA ? ' com-conta' : ''}">${ABAS.map(([k, q]) => `<button data-a="perfil-aba:${k}" aria-pressed="${this.aba === k}">${q}</button>`).join('')}</nav>${corpo}</section></div>`;
  }
  private ficha(s: Save) {
    const h = s.habilidades, n = numeros(s), d = (nome: string, v: string) => `<div><span>${nome}</span><b>${v}</b></div>`;
    return `<div class="campos">${d('Distância total', km(n.metros))}${d('Corridas', pontos(n.partidas))}${d('Tempo jogado', horas(n.tempo))}${d('Fases vencidas', `${n.fases} de ${FASES.length}`)}${d('Estrelas', `${n.estrelas} de ${FASES.length * 3}`)}${d('Figurinhas', `${n.figurinhas} de ${CONQUISTAS.length}`)}${d('Maior combo', String(n.combo))}${d('Melhor precisão', n.precisao ? n.precisao + '%' : '–')}${d('Recorde sem fim', n.recorde ? `${pontos(n.recorde)} m` : '–')}${d('Desafios feitos', pontos(n.desafios))}${d('Corridas do Dia', pontos(n.corridas))}${d('Dias jogados', pontos(n.dias))}${h ? `${d('Entre paredes', pontos(h.feitas.tictac ?? 0))}${d('Balanços', pontos(h.feitas.grampo ?? 0))}${d('Descidas', pontos(h.feitas.descida ?? 0))}` : ''}</div><p class="obs-p"><small>Observações da professora</small>${bilhete(n)}</p>${n.fases >= 5 ? `<svg class="aprovado" viewBox="-70 -28 140 56" aria-hidden="true"><path d="M-64 -22Q0 -26 64 -21Q67 0 63 22Q0 25 -63 21Q-67 0 -64 -22z" fill="none" stroke="#d6322c" stroke-width="4"/><text text-anchor="middle" y="11" font-family="Caveat Brush" font-size="30" fill="#d6322c">${n.fases >= 15 ? 'APROVADO' : 'VISTO'}</text></svg>` : ''}`;
  }
  private extrato(e: Economia) {
    const h = [...e.historico].reverse(), A = Object.values(e.antigas), n = A.reduce((a, q) => a + q![0], 0), g = A.reduce((a, q) => a + q![1], 0);
    if (!h.length) return `<p class="nada">Nada anotado ainda.<br>Toda corrida de verdade rende alguma coisa.</p>`;
    return `<div class="rola extrato"><ul>${h.map(t => `<li><small>${curta(diaDe(t.quando))}</small><span>${oque(t)}</span><i>${t.xp ? `${pontos(t.xp)} XP` : ''}</i><b>${t.grafite ? `${t.grafite > 0 ? '+' : '−'}${pontos(Math.abs(t.grafite))}` : ''}</b></li>`).join('')}${n ? `<li class="velhas"><small></small><span>Antes disso, ${pontos(n)} ${n === 1 ? 'anotação' : 'anotações'}</span><i></i><b>${g < 0 ? '−' : '+'}${pontos(Math.abs(g))}</b></li>` : ''}</ul></div><p class="margem">Ganho até hoje: ${pontos(e.ganho)}. O Grafite não vence e só se ganha correndo.</p>`;
  }
  private titulos(nivel: number) {
    return `<ol class="titulos">${TITULOS.map(([ate, nome], i) => { const de = i ? TITULOS[i - 1][0] + 1 : 1, eh = nivel >= de && nivel <= ate, ja = nivel > ate; return `<li class="${eh ? 'eh' : ja ? 'ja' : ''}">${visto(ja || eh)}<b>${nome}</b><small>${de === ate ? `nível ${ate}` : `${de} a ${ate}`}</small></li>`; }).join('')}</ol><p class="margem">Nível é tempo de estrada. Não deixa ninguém mais rápido${nivel >= NIVEL_MAX ? ', e você já sabe disso' : ''}.</p>`;
  }
}
