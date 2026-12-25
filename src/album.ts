import { cartaz, manda } from './cartaz';
import { cartoes, conquista, resumo, type Cartao, type Categoria, type Raridade } from './conquistas';
import { COR, RARO, figurinha } from './figurinhas';
import { pedra } from './desenhos';
import { GRAFITE, XP } from './economia/tabela';
import { pontos, relogio } from './medidas';
import { viu } from './premia';
import type { Save } from './save';
// O álbum: índice à esquerda, figurinhas à direita, oito por página. Só carrega quando alguém abre. Usa sempre cartoes(), nunca o catálogo cru: é ele que guarda os segredos.
const SECOES: readonly [Categoria, string][] = [['campanha', 'Campanha'], ['parkour', 'Parkour'], ['flow', 'Flow e precisão'], ['infinito', 'Modo infinito'], ['borracha', 'Sobrevivência'], ['diario', 'Desafios diários'], ['carreira', 'Carreira'], ['segredo', 'Secretas']];
const RARAS: readonly Raridade[] = ['comum', 'incomum', 'rara', 'epica', 'lendaria'], POR_PAGINA = 8;
type Ver = 'todas' | 'coladas' | 'faltam';
const data = (t: number) => { const d = new Date(t); return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`; };
const km = (v: number) => v >= 1000 ? `${String(Math.floor(v / 100) / 10).replace('.', ',')} km` : `${Math.floor(v)} m`, hora = (s: number) => s >= 3600 ? `${Math.floor(s / 3600)}h${s % 3600 >= 60 ? String(Math.floor(s % 3600 / 60)).padStart(2, '0') : ''}` : relogio(s);
function conta(c: Cartao) { const u = conquista(c.id)?.unidade, f = (v: number) => u === 'm' ? km(v) : u === 's' ? hora(v) : u === '%' ? `${Math.floor(v)}%` : pontos(Math.floor(v)); return `${f(c.progresso!)} de ${f(c.meta!)}`; }

export class Album {
  private sec: Categoria | '' = ''; private rar: Raridade | '' = ''; private ver: Ver = 'todas'; private aba: 'secoes' | 'filtros' = 'secoes'; private pag = 0; private sel = ''; private vira = 0; private recado = ''; private foto: Promise<Blob | null> | null = null;
  constructor(private save: () => Save | null, private grava: () => void, private pinta: () => void) {}
  private get todos() { return cartoes(this.save()?.conquistas); }
  // Dentro da seção, da mais fácil para a mais rara. As secretas ficam na ordem do cadastro: arrumar por raridade entregaria a raridade
  private get lista() {
    const l = this.todos.filter(c => (!this.sec || c.categoria === this.sec) && (this.ver === 'todas' || c.desbloqueada === (this.ver === 'coladas')) && (!this.rar || (c.raridade === this.rar && (c.desbloqueada || !c.oculta)))), s = (c: Cartao) => SECOES.findIndex(q => q[0] === c.categoria);
    return l.map((c, i) => [c, i] as const).sort(([a, i], [b, k]) => s(a) - s(b) || (a.categoria === 'segredo' ? 0 : RARAS.indexOf(a.raridade) - RARAS.indexOf(b.raridade)) || i - k).map(q => q[0]);
  }
  // Abre na figurinha pedida ou, sem pedido, onde houver novidade
  entra(id = '') { this.sel = ''; this.rar = ''; this.ver = 'todas'; this.sec = ''; this.aba = 'secoes'; this.vira = 0; const l = this.lista, i = id ? l.findIndex(c => c.id === id) : l.findIndex(c => c.nova); this.pag = Math.max(0, Math.floor(i / POR_PAGINA)); if (id && i >= 0) this.escolhe(id); }
  private escolhe(id: string) { this.sel = id; this.recado = ''; const c = this.todos.find(q => q.id === id); this.foto = c?.desbloqueada ? cartaz(figurinha(c.id, c.raridade), c.nome, `${RARO[c.raridade]}${c.oculta ? ' · figurinha secreta' : ''}`, COR[c.raridade]).catch(() => null) : null; } // a imagem fica pronta antes do toque: o iPhone só deixa compartilhar logo depois dele
  private vistas() { const s = this.save(); if (s && viu(s, this.pagina(this.lista).map(c => c.id))) this.grava(); }
  private pagina(l: Cartao[]) { return l.slice(this.pag * POR_PAGINA, (this.pag + 1) * POR_PAGINA); }
  sai() { this.vistas(); this.sel = ''; }
  passa(d: number) { if (this.sel) return; const n = Math.max(1, Math.ceil(this.lista.length / POR_PAGINA)), p = Math.max(0, Math.min(n - 1, this.pag + d)); if (p === this.pag) return; this.vistas(); this.pag = p; this.vira = d; this.pinta(); this.vira = 0; }
  get temDetalhe() { return !!this.sel; }
  act(a: string, v: string) {
    if (a === 'virar') { this.passa(+v); return; }
    if (a === 'fig') this.escolhe(v); else if (a === 'fecha') this.sel = ''; else if (a === 'aba') this.aba = v as 'secoes'; else if (a === 'levar') { void this.leva(); return; }
    else { this.vistas(); this.pag = 0; if (a === 'sec') this.sec = v as Categoria; else if (a === 'rar') this.rar = v as Raridade; else if (a === 'ver') this.ver = v as Ver; else if (a === 'limpa') { this.rar = ''; this.ver = 'todas'; } }
    this.pinta();
  }
  html() {
    const T = this.todos, r = resumo(this.save()?.conquistas), l = this.lista, n = Math.max(1, Math.ceil(l.length / POR_PAGINA)); this.pag = Math.min(this.pag, n - 1); const f = !!this.rar || this.ver !== 'todas', sel = T.find(c => c.id === this.sel);
    const sec = ([k, nome]: readonly [Categoria | '', string]) => { const q = T.filter(c => !k || c.categoria === k); return q.length ? `<button data-a="album-sec:${k}" aria-pressed="${this.sec === k}"><span>${nome}</span><small>${q.filter(c => c.desbloqueada).length} de ${q.length}</small>${q.some(c => c.nova) ? '<i class="ponto" role="img" aria-label="tem novidade"></i>' : ''}</button>` : ''; };
    const op = (a: string, v: string, nome: string, on: boolean, cor = '') => `<button data-a="album-${a}:${v}" aria-pressed="${on}" ${cor ? `style="--cor:${cor}"` : ''}>${cor ? '<i></i>' : ''}${nome}</button>`;
    const P = this.pagina(l), nome = this.sec ? SECOES.find(q => q[0] === this.sec)![1] : P[0] ? SECOES.find(q => q[0] === P[0].categoria)![1] : 'Álbum';
    return `<div class="album"><section class="indice"><header><button data-a="home">Menu</button><h2>Álbum</h2></header>
        <div class="quantas"><b>${r.obtidas}</b><span>de ${r.total}</span><em>${r.percentual}%</em><i style="--v:${r.obtidas / r.total}"></i></div>
        <div class="abas"><button data-a="album-aba:secoes" aria-pressed="${this.aba === 'secoes'}">Seções</button><button data-a="album-aba:filtros" aria-pressed="${this.aba === 'filtros'}">Filtros${f ? '<i class="ponto"></i>' : ''}</button></div>
        ${this.aba === 'secoes' ? `<div class="secoes">${sec(['', 'Todas'])}${SECOES.map(sec).join('')}</div>` : `<div class="filtros"><div class="raras">${op('rar', '', 'Todas', !this.rar)}${RARAS.map(q => op('rar', q, RARO[q], this.rar === q, COR[q])).join('')}</div><div class="opts">${op('ver', 'todas', 'Todas', this.ver === 'todas')}${op('ver', 'coladas', 'Coladas', this.ver === 'coladas')}${op('ver', 'faltam', 'Faltam', this.ver === 'faltam')}</div></div>`}</section>
      <section class="folhinha"><div class="grude ${this.vira > 0 ? 'vai' : this.vira < 0 ? 'vem' : ''}">${P.length ? P.map((c, i) => cola(c, i)).join('') : `<p class="nada">${this.rar && this.sec === 'segredo' ? 'Secreta só mostra a raridade<br>depois de colada.' : this.ver === 'faltam' ? 'Aqui não falta nenhuma.' : this.ver === 'coladas' ? 'Nada colado aqui ainda.' : 'Nenhuma figurinha assim.'}</p>`}</div>
        <nav class="vira"><button data-a="album-virar:-1" ${this.pag ? '' : 'disabled'} aria-label="Página anterior">‹</button><span><b>${nome}</b> ${this.pag + 1} de ${n}</span><button data-a="album-virar:1" ${this.pag < n - 1 ? '' : 'disabled'} aria-label="Próxima página">›</button></nav></section></div>${sel ? this.detalhe(sel) : ''}`;
  }
  private detalhe(c: Cartao) {
    const seg = c.oculta && !c.desbloqueada, pc = c.meta ? c.progresso! / c.meta : 0;
    return `<button class="veu" data-a="album-fecha" aria-label="Fechar"></button><section class="solta ficha-fig"><div class="grande ${c.desbloqueada ? '' : 'falta'}">${figurinha(c.id, c.raridade, seg)}</div><div class="texto">
        <small>${seg ? 'Secreta' : `<em class="raro ${c.raridade}">${RARO[c.raridade]}</em>${c.oculta ? ' secreta' : ''}<span class="vale">${pedra()}${GRAFITE.figurinha[c.raridade]} e ${XP.figurinha[c.raridade]} XP</span>`}</small><h2>${seg ? 'Desconhecida' : c.nome}</h2><p>${seg ? 'Só aparece quando acontece. Às vezes, sem querer.' : c.descricao}</p>
        ${seg ? '' : c.desbloqueada ? `<p class="quando">${c.historica ? `Reconhecida em ${data(c.obtidaEm!)}, pelo que já estava salvo.` : `Colada em ${data(c.obtidaEm!)}.`}</p>` : c.meta! > 1 ? `<div class="avanco"><i style="--v:${pc}"></i><span>${conta(c)}</span></div>` : '<p class="quando">Ainda não colada.</p>'}
        ${this.recado ? `<p class="recado">${this.recado}</p>` : ''}</div>
      <footer><button data-a="album-fecha">Fechar</button>${c.desbloqueada ? '<button class="tinta" data-a="album-levar"><b>Compartilhar</b></button>' : ''}</footer></section>`;
  }
  // Uma secreta sai com nome e desenho, sem contar como se consegue
  private async leva() {
    const c = this.todos.find(q => q.id === this.sel); if (!c?.desbloqueada) return; const texto = c.oculta ? `Achei uma figurinha secreta no RABISCO: “${c.nome}”. Como? Aí você descobre.` : `Colei “${c.nome}” (${RARO[c.raridade]}) no meu álbum do RABISCO.`;
    const r = await manda(this.foto, `rabisco-${c.id}.png`, texto); if (r && this.sel === c.id) { this.recado = r; this.pinta(); }
  }
}
function cola(c: Cartao, i: number) {
  const seg = c.oculta && !c.desbloqueada, u = !seg && !c.desbloqueada && c.meta! > 1 ? c.progresso! / c.meta! : 0;
  return `<button class="fig ${c.desbloqueada ? 'tem' : seg ? 'segredo' : 'falta'} ${c.nova ? 'nova' : ''}" style="--i:${i};--r:${((i * 37) % 7 - 3) * .7}deg" data-a="album-fig:${c.id}" aria-label="${seg ? 'Figurinha secreta, ainda desconhecida' : `${c.nome}, ${RARO[c.raridade].toLowerCase()}, ${c.desbloqueada ? 'colada' : 'falta'}`}">${figurinha(c.id, c.raridade, seg)}${c.nova ? '<em>nova</em>' : ''}<i class="falta-pouco" ${u ? `style="--v:${u}"` : 'hidden'}></i><span>${seg ? '???' : c.nome}</span></button>`;
}
