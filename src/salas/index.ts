import { conta } from '../conta';
import { seguro } from '../conta/regras';
import { veste } from '../comunidade/veste';
import { ABERTAS, MUNDOS, abreMundo, faseAberta, mundoAberto } from '../conteudo';
import { trazPintor } from '../cosmeticos/pintor';
import type { Pista } from '../level';
import type { Game } from '../game';
import { pontos } from '../medidas';
import { cent } from '../replay/duelo';
import type { Save } from '../save';
import type { Skin } from '../skins';
import { AoVivo, como } from './corrida';
import { SERVIDOR, leCodigo } from './endereco';
import { Ligacao, type Fim, type Gente } from './ligacao';
import { monta, type Modo } from './pista';
// Multiplayer: criar a sala, mandar o código e jogar. Só baixa quando alguém abre. Nada daqui mexe no jogo salvo: corrida de sala não marca, não paga e não grava.
export interface Palco { prepara(p: Pista): Promise<void>; larga(p: Pista, cria: (g: Game) => AoVivo): void; para(): void; correndo(): boolean; menu(): void; el: HTMLElement; conta: HTMLElement; bipe(ultimo: boolean): void }
const ERROS: Record<string, string> = { sem_sessao: 'Sua sessão terminou. Entre de novo na aba Conta.', sem_ficha: 'Falta escolher um apelido, na aba Conta.', ja_esta_na_sala: 'Sua conta já está nesta sala, em outra página ou aparelho.', versao: 'O jogo e o servidor estão em versões diferentes. Atualize a página.', fora_do_ar: 'Não consegui conferir sua conta agora. Tente de novo.', devagar: 'Muitas tentativas seguidas. Espere um minuto.', cheia: 'Esta sala já tem quatro pessoas.', cheio: 'Todas as salas estão ocupadas agora. Tente daqui a pouco.' };
const VOLTOU: Record<string, string> = { sozinho: 'Alguém não conseguiu abrir a pista. Toquem em pronto de novo.', pista: 'Esta pista não abriu. Escolha outra.' };
const NOMES: Record<Modo, string> = { corrida: 'Corrida', sobrevivencia: 'Sobrevivência' };
export class Salas {
  private l: Ligacao | null = null; private onde: 'porta' | 'sala' | 'espera' | 'fim' = 'porta'; private recado = ''; private ocupada = false; private codigo = ''; private ultimo: Fim | null = null; private vivo: AoVivo | null = null; private dando = ''; private ult = ''; saindo = false;
  constructor(private save: () => Save | null, private skin: () => Skin, private pinta: () => void, private palco: Palco) { addEventListener('pagehide', e => { if (!e.persisted) this.l?.sala.connection.close(); }); } // fechou a página: o lugar fica guardado uns segundos, para quem só recarregou
  entra(codigo = '') { this.saindo = false; conta.mudou = () => { if (!this.palco.correndo()) this.pinta(); }; void trazPintor().then(() => { this.pinta(); }); if (codigo && !this.l) { this.codigo = codigo; if (conta.passo === 'dentro' && SERVIDOR) void this.liga(codigo); } }
  get naSala() { return !!this.l; }
  // ——— Porta ———
  private async liga(codigo: string | null) {
    if (this.ocupada || this.l) return; this.ocupada = true; this.recado = ''; this.pinta(); let passe = ''; for (let i = 0; conta.ocupada && i < 40; i++) await new Promise(k => setTimeout(k, 200));
    await conta.faz(async n => { passe = await n.passe(); }, 'mudo'); if (!passe) { this.ocupada = false; this.recado = conta.passo === 'dentro' ? ERROS.fora_do_ar : ERROS.sem_sessao; this.pinta(); return; }
    const l = new Ligacao(); l.mudou = () => this.mudou(l); l.terminou = f => this.terminou(f); l.voltou = q => { this.recado = VOLTOU[q] ?? ''; this.dando = ''; this.pinta(); }; l.caiu = (c, q) => this.caiu(l, c, q);
    try { await l.liga(SERVIDOR, passe, codigo, { aparencia: this.skin(), ...(codigo ? {} : { modo: 'corrida', fase: this.sugere() }) }); this.l = l; this.onde = 'sala'; this.ultimo = null; this.dando = this.ult = ''; void navigator.wakeLock?.request('screen').catch(() => null); }
    catch (e) { const m = String((e as Error).message ?? ''); this.recado = ERROS[m] ?? (/not found/i.test(m) ? 'Não achei esta sala. Confira o código.' : /locked|full|seat/i.test(m) ? 'Esta sala está cheia ou no meio de uma corrida.' : 'O servidor das salas não respondeu. Tente de novo.'); }
    this.ocupada = false; this.pinta();
  }
  private solta() { const l = this.l; this.l = null; this.vivo?.fecha(); this.vivo = null; this.saindo = false; this.onde = 'porta'; this.dando = ''; l?.sai(); }
  private caiu(l: Ligacao, codigo: number, porque: string) { if (l !== this.l) return; const corria = this.palco.correndo(); this.solta(); this.recado = codigo === 4001 ? `Você saiu da sala: ${porque === 'frequencia' ? 'gestos demais por segundo' : 'o servidor recusou um comando'}.` : 'A conexão com a sala caiu. Entre de novo com o código.'; if (corria) this.palco.para(); this.pinta(); }
  // ——— Sala ———
  private get dono() { return !!this.l?.gente.find(p => p.eu)?.dono; }
  private abertas() { const p = this.save()?.fases ?? {}; return MUNDOS.filter(m => mundoAberto(m, p)).flatMap(m => m.lista.filter(id => { const f = ABERTAS[m.id]?.find(q => q.id === id); return !f || faseAberta(f, p); })); } // só as fases que o anfitrião já abriu
  private sugere() { return this.abertas()[0] ?? MUNDOS[0].lista[0]; }
  private async vizinha(d: number) { const l = this.abertas(), i = l.indexOf(this.l!.e.fase); let id = l[(i + d + l.length) % l.length] ?? l[0]; const m = MUNDOS.find(q => q.lista.includes(id))!; if (!ABERTAS[m.id]) { await abreMundo(m.id).catch(() => null); const n = this.abertas(); if (!n.includes(id)) id = d > 0 ? n[0] : n.filter(q => m.lista.includes(q)).at(-1) ?? n[n.length - 1]; } this.l?.escolhe({ fase: id }); }
  private nomeFase(id: string) { const m = MUNDOS.find(q => q.lista.includes(id)); if (!m) return ['', '']; if (!ABERTAS[m.id]) void abreMundo(m.id).then(() => { if (!this.palco.correndo()) this.pinta(); }, () => null); return [`${m.ordem}-${m.lista.indexOf(id) + 1}`, ABERTAS[m.id]?.find(f => f.id === id)?.nome ?? '']; }
  private mudou(l: Ligacao) {
    if (l !== this.l || !l.e.pessoas) return; const e = l.e;
    if (e.momento === 'preparo' && e.pista && this.dando !== `${e.rodada}/${e.pista}`) void this.prepara(l, `${e.rodada}/${e.pista}`);
    if (this.palco.correndo()) { const eu = l.gente.find(p => p.eu); if (eu?.fim && this.vivo && !this.acabei) { this.acabei = setTimeout(() => { if (this.palco.correndo() && this.vivo) this.acabou(); }, 2600) as unknown as number; } return; } // o servidor já me deu por fora (ou viu o fim antes): a tela não fica presa
    const s = JSON.stringify([l.gente.map(p => [p.id, p.pronto, p.ligado, p.fim, p.dono, this.onde === 'espera' ? Math.round(p.x / 300) : 0]), e.momento, e.modo, e.fase, l.ligado]); if (s !== this.ult) { this.ult = s; this.pinta(); }
  }
  private acabei = 0;
  private async prepara(l: Ligacao, vez: string) {
    this.dando = vez; this.acabei = 0; this.recado = ''; this.pinta(); try { const p = await monta(l.e.pista); if (!p) throw new Error('pista'); await this.palco.prepara(p); if (this.l !== l || this.dando !== vez) return; l.carreguei(); while (this.l === l && this.dando === vez && l.e.momento === 'preparo') await new Promise(k => setTimeout(k, 30)); if (this.l !== l || this.dando !== vez || !l.gente.find(q => q.eu)?.corre || l.e.momento === 'sala') return; this.saindo = false; this.palco.larga(p, g => this.vivo = new AoVivo(g, l, this.palco.el, this.palco.conta, u => this.palco.bipe(u))); }
    catch (e) { console.error('sala', e); this.recado = 'Não consegui abrir a pista neste aparelho.'; this.pinta(); }
  }
  // A minha corrida acabou; os outros ainda correm
  acabou() { this.vivo?.fecha(); this.vivo = null; this.saindo = false; this.onde = 'espera'; this.ult = ''; this.palco.para(); }
  private terminou(f: Fim) { const corria = this.palco.correndo(); this.ultimo = f; this.dando = this.ult = ''; const mostra = () => { if (!this.l || this.dando) return; this.vivo?.fecha(); this.vivo = null; this.saindo = false; this.onde = 'fim'; if (this.palco.correndo()) this.palco.para(); this.pinta(); }; if (corria) setTimeout(mostra, 1300); else mostra(); } // um instante para ver a própria chegada
  pedeSaida() { this.saindo = true; }
  denovo() { if (this.onde === 'fim') this.act('pronto', '1'); }
  act(a: string, v: string) {
    const l = this.l;
    if (a === 'cria') void this.liga(null); else if (a === 'entra') { const t = document.querySelector<HTMLInputElement>('.tela:not(.sai) .salas .codigo')?.value ?? '', c = leCodigo(t); this.codigo = t.toUpperCase().slice(0, 12); if (c) void this.liga(this.codigo = c); else { this.recado = 'O código tem seis letras e números.'; this.pinta(); } }
    else if (a === 'fica') { this.saindo = false; } else if (a === 'larga') { l?.desisto(); this.acabou(); this.pinta(); }
    else if (a === 'sai') { this.solta(); this.recado = ''; this.palco.menu(); } else if (!l) return;
    else if (a === 'pronto') { this.recado = ''; if (this.onde === 'fim') this.onde = 'sala'; l.pronto(v === '1'); this.pinta(); } else if (a === 'modo') l.escolhe({ modo: v as Modo }); else if (a === 'fase') void this.vizinha(+v); else if (a === 'sala') { this.onde = 'sala'; this.pinta(); } else if (a === 'convida') void this.convida(l.codigo);
  }
  private async convida(c: string) { const url = `${location.origin}${location.pathname}#sala=${c}`, text = `Corre comigo no RABISCO! Sala ${c}:`; try { if (navigator.share) { await navigator.share({ text, url }); return; } await navigator.clipboard.writeText(`${text} ${url}`); this.recado = 'Convite copiado. É só colar na conversa.'; } catch (e) { if ((e as Error).name === 'AbortError') return; this.recado = `Diga o código para os outros: ${c}`; } this.pinta(); }
  // ——— Telas ———
  html() {
    if (this.saindo) return '<section class="solta sai-sala"><h2>Largar a corrida?</h2><p>Os outros continuam. Você fica na sala, com a distância que fez até aqui.</p><footer><button class="tinta" data-a="sala-fica"><b>Continuar</b></button><button data-a="sala-larga">Largar</button></footer></section>';
    const l = this.l, dentro = conta.passo === 'dentro', corpo = !dentro && !l ? this.semConta() : !SERVIDOR ? this.semServidor() : !l ? this.porta() : this.onde === 'espera' ? this.espera(l) : this.onde === 'fim' && this.ultimo ? this.fim(l, this.ultimo) : this.sala(l);
    return `<div class="agenda comum salas"><section class="divisorias"><header>${l ? '<button data-a="sala-sai">Sair</button>' : '<button data-a="home">Menu</button>'}<h2>Multiplayer</h2></header>${l ? `<div class="cod"><small>código da sala</small><b>${l.codigo}</b><button data-a="sala-convida">Convidar</button></div>` : '<div class="cod"><small>de 2 a 4 pessoas</small></div>'}<p class="margem">${l ? 'Corrida entre amigos: não dá Grafite, XP nem recorde.' : 'Teste (alfa)'}</p></section><section class="pagina-a">${corpo}</section></div>`;
  }
  private aviso() { return `<p class="recado-d" role="status">${seguro(this.recado)}</p>`; }
  private semConta() { return `<div class="conta"><h3>${conta.passo === 'vencida' ? 'Entre de novo' : 'Correr com os amigos'}</h3><p>${conta.passo === 'vencida' ? 'Sua sessão terminou. Peça outro código na aba Conta.' : 'Para correr junto, cada pessoa assina o caderno com a própria conta. Jogar sozinho continua livre.'}</p><footer><button class="tinta verm" data-a="perfil:conta"><b>Abrir a Conta</b></button></footer></div>`; }
  private semServidor() { return '<div class="conta"><h3>Nenhuma sala aberta</h3><p>As salas precisam de um servidor ligado, e esta prévia ainda não tem um. Por enquanto elas funcionam no teste em casa, com o computador ligado.</p></div>'; }
  private porta() { const o = this.ocupada ? ' disabled' : ''; return `<div class="porta"><button class="tinta verm" data-a="sala-cria"${o}><b>${this.ocupada ? 'Abrindo…' : 'Criar sala'}</b></button><p class="ou">ou entre na sala de alguém</p><form class="procura"><input class="codigo" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="12" value="${seguro(this.codigo)}" placeholder="código" aria-label="Código da sala"><button class="tinta" data-a="sala-entra"${o}><b>Entrar</b></button></form>${this.aviso()}</div>`; }
  private mini(a: string) { let s = '{}'; try { s = JSON.stringify(veste(JSON.parse(a))); } catch { s = JSON.stringify(veste({})); } return `<canvas data-mini="${seguro(s)}" width="150" height="150"></canvas>`; }
  private cadeira(p: Gente | undefined, correndo: boolean) { return p ? `<li class="${p.eu ? 'eu' : ''} ${p.pronto || correndo ? 'pr' : ''}">${this.mini(p.aparencia)}<b>${seguro(p.apelido)}</b><small>${!p.ligado ? 'sem sinal' : p.pronto ? 'pronto!' : p.dono ? 'anfitrião' : 'esperando'}</small></li>` : '<li class="vaga"><i>?</i><b>lugar vago</b><small></small></li>'; }
  private sala(l: Ligacao) {
    const e = l.e, G = l.gente, eu = G.find(p => p.eu), [n, nome] = this.nomeFase(e.fase), prep = e.momento !== 'sala', d = this.dono && !prep;
    const pista = `<div class="quais"><span class="crit">${(['corrida', 'sobrevivencia'] as const).map(m => `<button data-a="sala-modo:${m}" aria-pressed="${e.modo === m}" ${d ? '' : 'disabled'}>${NOMES[m]}</button>`).join('')}</span>${e.modo === 'corrida' ? `<span class="qual-f">${d ? '<button data-a="sala-fase:-1" aria-label="Fase anterior">‹</button>' : ''}<b>Fase ${n}</b>${d ? '<button data-a="sala-fase:1" aria-label="Próxima fase">›</button>' : ''}</span>` : ''}</div><p class="regra">${e.modo === 'corrida' ? `${nome ? `<b>${nome}.</b> ` : ''}Vence quem chegar primeiro. No empate, decidem os pontos.` : 'Pista sorteada, igual para todos. Vence quem for mais longe.'}</p>`;
    const falta = G.filter(p => !p.pronto && !p.eu).length, diz = this.recado ? seguro(this.recado) : !l.ligado ? 'Reconectando…' : prep ? 'Desenhando a pista…' : G.length < 2 ? 'Mande o código: falta mais alguém.' : eu?.pronto ? falta ? `Falta${falta > 1 ? 'm' : ''} ${falta} tocar em pronto.` : '' : 'Começa quando todos estiverem prontos.';
    return `${pista}<ol class="cadeiras">${[0, 1, 2, 3].map(i => this.cadeira(G[i], prep)).join('')}</ol><footer class="pe-r"><span role="status">${diz}</span><button class="tinta ${eu?.pronto ? '' : 'verm'}" data-a="sala-pronto:${eu?.pronto ? 0 : 1}" ${prep || !l.ligado ? 'disabled' : ''}><b>${eu?.pronto ? 'Espera!' : 'Pronto!'}</b></button></footer>`;
  }
  private espera(l: Ligacao) { const L = l.gente.filter(p => p.corre).sort((a, b) => (a.fim === 'win' ? a.passo - 1e9 : -a.x) - (b.fim === 'win' ? b.passo - 1e9 : -b.x)); return `<div class="topo-a"><h2>Esperando os outros</h2></div><ol class="rank rola">${L.map((p, i) => `<li class="${p.eu ? 'eu' : ''}"><div><i>${i + 1}</i>${this.mini(p.aparencia)}<b>${seguro(p.apelido)}</b><span>${pontos(Math.floor(p.x / 60))} m · ${p.fim ? como(p.fim) : 'correndo'}</span></div></li>`).join('')}</ol>${this.aviso()}`; }
  private fim(l: Ligacao, f: Fim) {
    const eu = f.linhas.find(q => q.s === l.eu), v = f.linhas.filter(q => q.lugar === 1), t = eu?.lugar === 1 ? v.length > 1 ? 'Empate!' : 'Você venceu!' : v.length ? `${v.map(q => seguro(q.apelido)).join(' e ')} venceu` : 'Ninguém chegou', prontos = l.gente.filter(p => p.pronto).length;
    return `<div class="topo-a"><h2>${t}</h2></div><ol class="rank rola">${f.linhas.map(q => `<li class="${q.s === l.eu ? 'eu' : ''}"><div><i>${q.lugar ? `${q.lugar}º` : '–'}</i>${this.mini(q.aparencia)}<b>${seguro(q.apelido)}</b><span>${f.modo === 'corrida' && q.fim === 'win' ? cent(q.passos / 120) : `${pontos(q.metros)} m${q.fim === 'win' ? '' : ` · ${como(q.fim)}`}`}<small>${pontos(q.pontos)} pontos</small></span></div></li>`).join('')}</ol><footer class="pe-r"><button data-a="sala-sala">Trocar a pista</button><span role="status">${prontos ? `${prontos} já ${prontos > 1 ? 'querem' : 'quer'}` : ''}</span><button class="tinta verm" data-a="sala-pronto:1" ${l.gente.length < 2 || !l.ligado ? 'disabled' : ''}><b>Revanche!</b></button></footer>`;
  }
}
