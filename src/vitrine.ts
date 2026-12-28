import { conquista } from './conquistas';
import type { Raridade } from './conquistas/tipos';
import { COLECOES, ITENS, PEDE_CONFIRMA, daColecao, item } from './cosmeticos/catalogo';
import { favorita } from './cosmeticos/inventario';
import { experimental } from './cosmeticos/liberacao';
import type { Classe, Colecao, Item } from './cosmeticos/tipos';
import { eventoDe, periodo } from './desafios/eventos';
import { cadeado, estrela, pedra } from './desenhos';
import { agora } from './relogio';
import { curta, diaDe, partes } from './desafios/datas';
import { comprar, eDele, inventario, podeUsar, roupa, situacao, tira, usando, vagaDe, vagas, veste } from './estojo';
import { pontos } from './medidas';
import { saldoDe } from './paga';
import type { Save } from './save';
import { ACESSORIOS as PECAS, CORES, PADRAO, TRACOS, type Skin } from './skins';
// Papelaria e Coleção: a mesma bancada, com o provador à esquerda e as prateleiras à direita. Só baixa quando alguém abre.
// Experimentar nunca custa nem equipa: a roupa do provador vive aqui, e só "Usar" a leva para o jogo salvo.
export type Pose = 'correr' | 'flow' | 'salto' | 'kong' | 'mortal' | 'slide' | 'parede' | 'rolo' | 'vitoria' | 'parar';
const POSES: readonly [Pose, string][] = [['correr', 'Correr'], ['flow', 'Flow Máx.'], ['salto', 'Salto'], ['kong', 'Kong'], ['mortal', 'Mortal'], ['slide', 'Slide'], ['parede', 'Parede'], ['rolo', 'Rolo'], ['vitoria', 'Vitória'], ['parar', 'Parado']];
type Cat = Classe | 'colecoes' | 'pecas';
const CATS: readonly [Cat, string][] = [['personagem', 'Personagens'], ['lenco', 'Lenços'], ['acessorio', 'Acessórios'], ['rastro', 'Rastros'], ['flow', 'Flow'], ['vitoria', 'Vitórias'], ['colecoes', 'Coleções']];
const RARAS: readonly Raridade[] = ['comum', 'incomum', 'rara', 'epica', 'lendaria'], NOME: Record<Raridade, string> = { comum: 'Comum', incomum: 'Incomum', rara: 'Rara', epica: 'Épica', lendaria: 'Lendária' }, COLUNAS = 5; // a tábua vai até o fim da estante, mesmo com vaga sobrando
const LUGARES = [['cabeca', 'Na cabeça'], ['rosto', 'No rosto'], ['costas', 'Nas costas'], ['tronco', 'No peito']] as const;
type Ver = 'todos' | 'meus' | 'faltam' | 'favoritos'; const VER: readonly [Ver, string][] = [['todos', 'Todos'], ['meus', 'Meus'], ['faltam', 'Faltam'], ['favoritos', 'Favoritos']];
interface Gancho { save(): Save | null; garante(): Save; grava(): void; pinta(): void; muda(): void; pose(p: Pose): void; som(q: 'compra' | 'nao'): void }
export class Vitrine {
  modo: 'loja' | 'colecao' = 'loja'; skin: Skin = { ...PADRAO }; pose: Pose = 'correr';
  private cat: Cat = 'personagem'; private sel = ''; private col: Colecao | '' = ''; private ver: Ver = 'todos'; private rar: Raridade | '' = ''; private confirma = false; private recado = ''; private comprou = '';
  constructor(private hk: Gancho) {}
  private get salva(): Skin { return this.hk.save()?.skin ?? PADRAO; }
  entra(modo: 'loja' | 'colecao', cat?: Cat, id = '') { this.modo = modo; this.skin = { ...this.salva }; this.sel = this.recado = this.comprou = ''; this.confirma = false; this.col = ''; this.ver = 'todos'; this.rar = ''; this.cat = cat ?? 'personagem'; this.pose = 'correr'; const i = item(id); if (i) { this.cat = i.classe; this.pega(i); } this.hk.pose(this.pose); }
  sai() { const v = this.hk.save()?.itens; if (this.modo === 'colecao' && v?.novos) { delete v.novos; this.hk.grava(); } }
  private pega(i: Item) { this.sel = i.id; this.skin = veste(this.skin, i); this.confirma = false; this.recado = this.comprou = ''; const p: Pose = i.classe === 'flow' || i.classe === 'rastro' ? 'flow' : i.classe === 'vitoria' ? 'vitoria' : this.pose === 'vitoria' ? 'correr' : this.pose; if (p !== this.pose) { this.pose = p; this.hk.pose(p); } this.hk.muda(); }
  act(a: string, v: string) {
    const s = this.hk.save(); switch (a) {
      case 'modo': this.sai(); this.entra(v as 'loja', this.cat === 'pecas' ? 'personagem' : this.cat); break;
      case 'cat': this.cat = v as Cat; this.col = ''; this.sel = ''; this.confirma = false; this.recado = this.comprou = ''; break;
      case 'pega': { const i = item(v); if (i) this.pega(i); this.marca(); return; }
      case 'pose': this.pose = v as Pose; this.hk.pose(this.pose); this.marca(); return;
      case 'ver': this.ver = v as Ver; break; case 'rar': this.rar = RARAS[RARAS.indexOf(this.rar as Raridade) + 1] ?? ''; break;
      case 'col': this.col = v as Colecao; this.sel = ''; break; case 'livro': this.col = ''; this.sel = ''; break;
      case 'fav': { const q = s && inventario(s); if (q && v) { favorita(q, v); this.hk.grava(); } this.marca(); return; }
      case 'limpa': this.skin = { ...this.salva }; this.sel = ''; this.confirma = false; this.recado = ''; this.hk.muda(); break;
      case 'acc': case 'cor': case 'traco': { const poe = (k: Skin): Skin => { const n = { ...k, [a]: v }; delete n.preset; return n; }; this.skin = poe(this.skin); this.sel = ''; this.guarda(poe(this.salva)); this.hk.muda(); break; } // guarda só a peça: o que está sendo provado não vai junto
      case 'usar': { const i = item(v); if (!i || !podeUsar(s, i)) return; this.skin = veste(this.skin, i); this.guarda(veste(this.salva, i)); this.hk.muda(); this.recado = ''; this.comprou = ''; this.marca(); return; }
      case 'usar-tudo': if (roupa(this.skin).every(i => podeUsar(s, i))) { this.guarda({ ...this.skin }); this.recado = ''; } this.marca(); return;
      case 'tirar': { const i = item(v), g = i && vagaDe(i); if (!g) return; this.skin = tira(this.skin, g); this.guarda(tira(this.salva, g)); this.hk.muda(); this.marca(); return; }
      case 'nao': this.confirma = false; this.marca(); return;
      case 'comprar': { const i = item(v); if (!i || i.forma.por !== 'grafite') return; const caro = i.forma.preco >= PEDE_CONFIRMA || (experimental(i) && !eDele(s, i)); if (caro && !this.confirma) { this.confirma = true; this.marca(); return; } this.confirma = false; const r = comprar(this.hk.garante(), i.id); this.recado = r.ok ? '' : r.por === 'gravar' ? 'O aparelho não conseguiu guardar. A compra foi desfeita e o Grafite voltou.' : r.por === 'saldo' ? 'O saldo não dá.' : r.por === 'tem' ? 'Este já é seu.' : ''; this.comprou = r.ok ? i.id : ''; this.hk.som(r.ok ? 'compra' : 'nao'); this.hk.pinta(); return; }
    } this.hk.pinta();
  }
  private guarda(k: Skin) { const s = this.hk.garante(); s.skin = { ...k }; this.hk.grava(); }

  // ——— Tela ———
  html() {
    const s = this.hk.save(), loja = this.modo === 'loja', cats: readonly [Cat, string][] = loja ? CATS : [...CATS, ['pecas', 'Peças']], novos = s?.itens?.novos?.length ?? 0;
    return `<div class="quem prova"><small></small><h2></h2><p></p><div class="tudo"></div></div>
      <div class="poses nove opts">${POSES.map(([k, n]) => `<button data-a="vitrine-pose:${k}">${n}</button>`).join('')}</div>
      <div class="sombra"></div><section class="pagina colecao vitrine ${this.modo}">
        <header><button data-a="home">Menu</button><div class="abas"><button data-a="vitrine-modo:loja" aria-pressed="${loja}">Papelaria</button><button data-a="vitrine-modo:colecao" aria-pressed="${!loja}">Coleção${novos ? `<i class="ponto" role="img" aria-label="${novos} novos"></i>` : ''}</button></div><span class="bolsa">${pedra()}<b>${pontos(saldoDe(s)?.grafite ?? 0)}</b></span></header>
        <nav class="cats">${cats.map(([k, n]) => `<button data-a="vitrine-cat:${k}" aria-pressed="${this.cat === k}">${n}</button>`).join('')}</nav>
        <div class="rola">${this.lista(s)}</div><footer class="balcao"></footer></section>`;
  }
  private lista(s: Save | null): string {
    if (this.cat === 'pecas') return this.pecas(); if (this.cat === 'colecoes' && !this.col) return this.colecoes(s);
    const v = s?.itens, base = this.col ? daColecao(this.col) : ITENS.filter(i => i.classe === this.cat), L = this.modo === 'loja' ? base : base.filter(i => (this.ver === 'todos' || (this.ver === 'favoritos' ? v?.favoritos?.includes(i.id) : podeUsar(s, i) === (this.ver === 'meus'))) && (!this.rar || i.raridade === this.rar)), c = this.col && COLECOES.find(q => q.id === this.col), n = c ? base.filter(i => eDele(s, i)).length : 0;
    const topo = c ? `<div class="capa-c" style="--c:${c.cor}"><button data-a="vitrine-livro">‹</button><span><b>${c.nome}</b><small>${c.frase}</small></span><em>${n} de ${base.length}</em></div>` : '', filtro = this.modo === 'colecao' ? `<div class="chips">${VER.map(([k, q]) => `<button data-a="vitrine-ver:${k}" aria-pressed="${this.ver === k}">${q}</button>`).join('')}<button data-a="vitrine-rar" class="raro ${this.rar}">${this.rar ? NOME[this.rar] : 'Raridade'}</button></div>` : '';
    const grade = (l: Item[]) => `<div class="prateleira">${l.map(i => this.carta(s, i)).join('')}${'<i class="item vao"></i>'.repeat((COLUNAS - l.length % COLUNAS) % COLUNAS)}</div>`; if (!L.length) return `${topo}${filtro}<p class="nada">${this.ver === 'favoritos' ? 'Nenhum favorito aqui.<br>Toque na estrela de um item para marcar.' : this.ver === 'faltam' ? 'Aqui não falta nada.' : 'Nada com esse filtro.'}</p>`;
    const grupos = this.cat === 'acessorio' && !this.col ? LUGARES.map(([k, q]) => [q, L.filter(i => i.lugar === k)] as const) : [['', RARAS.flatMap(r => L.filter(i => i.raridade === r))] as const];
    return topo + filtro + grupos.filter(g => g[1].length).map(([q, l]) => `${q ? `<h3>${q}</h3>` : ''}${grade(l)}`).join('');
  }
  private carta(s: Save | null, i: Item) {
    const meu = eDele(s, i), usa = podeUsar(s, i), f = i.forma, base: Skin & { foco?: string } = i.classe === 'personagem' ? veste(PADRAO, i) : { ...veste(PADRAO, i), foco: i.classe === 'acessorio' ? i.lugar : i.classe === 'lenco' ? '' : `${i.classe}:${i.id}` };
    const preco = meu ? '<span class="etq seu">seu</span>' : f.por === 'grafite' ? `<span class="etq">${pedra()}${pontos(f.preco)}</span>` : `<span class="etq exc">${f.por === 'nivel' ? `Nível ${f.nivel}` : f.por === 'conquista' ? 'Conquista' : f.por === 'evento' ? 'Evento' : f.por === 'fragmentos' ? 'Fragmentos' : ''}</span>`;
    return `<button class="item ${i.raridade} ${usa ? '' : 'preso'}" data-a="vitrine-pega:${i.id}" data-i="${i.id}" aria-label="${i.nome}, ${NOME[i.raridade].toLowerCase()}, ${meu ? 'seu' : f.por === 'grafite' ? `${f.preco} de Grafite` : 'exclusivo'}"><canvas data-mini="${JSON.stringify(base).replace(/"/g, '&quot;')}" width="152" height="150"></canvas><span class="n">${i.nome}</span>${preco}<i class="marcas-i"></i></button>`;
  }
  private colecoes(s: Save | null) { return `<div class="livros">${COLECOES.map(c => { const l = daColecao(c.id), n = l.filter(i => eDele(s, i)).length; return `<button class="lombada" style="--c:${c.cor}" data-a="vitrine-col:${c.id}"><b>${c.nome}</b><small>${c.frase}</small><span class="barra"><i style="--v:${n / l.length}"></i></span><em>${n === l.length ? 'completa' : `${n} de ${l.length}`}</em></button>`; }).join('')}</div>`; }
  private pecas() { const k = this.skin, b = (a: string, id: string, dentro: string, x = '') => `<button ${x} data-a="vitrine-${a}:${id}" aria-pressed="${!k.preset && k[a as 'acc'] === id}" aria-label="${id}">${dentro}</button>`; return `<p class="nota">Monte o seu. As peças são de todo mundo e combinam com lenços e acessórios.</p><h3>Pano</h3><div class="opts">${PECAS.map(o => b('acc', o.id, o.nome)).join('')}</div><h3>Cor</h3><div class="cores">${CORES.map(c => b('cor', c.id, '<i></i>', `style="--c:${c.hex}"`)).join('')}</div><h3>Traço</h3><div class="opts">${TRACOS.map(o => b('traco', o.id, `<i class="t-${o.id}"></i>${o.nome}`)).join('')}</div>`; }

  // Atualiza só o que muda com um toque: nada de refazer as prateleiras
  marca(t = document.querySelector<HTMLElement>('.tela:not(.sai)')) {
    if (!t?.querySelector('.vitrine')) return; const s = this.hk.save(), i = item(this.sel), v = s?.itens, liga = (e: Element, sim: boolean) => e.setAttribute('aria-pressed', String(sim));
    for (const b of t.querySelectorAll<HTMLElement>('[data-i]')) { const q = item(b.dataset.i!)!; liga(b, this.sel === q.id); b.querySelector('.marcas-i')!.innerHTML = `${usando(this.salva, q) ? '<em>em uso</em>' : ''}${v?.favoritos?.includes(q.id) ? estrela(true, 900) : ''}${v?.novos?.includes(q.id) ? '<u class="ponto"></u>' : ''}`; }
    for (const b of t.querySelectorAll<HTMLElement>('[data-a^="vitrine-pose"]')) liga(b, b.dataset.a === `vitrine-pose:${this.pose}`);
    const q = t.querySelector<HTMLElement>('.quem')!, eu = i ?? item(this.skin.preset ?? 'rabisco')!, c = COLECOES.find(x => x.id === eu.colecao)!, nome = !i && !this.skin.preset && !usando(this.skin, item('rabisco')!) ? 'Seu rabisco' : eu.nome; q.children[0].innerHTML = nome === 'Seu rabisco' ? 'Montado por você' : `<em class="carimbo-r ${eu.raridade}">${NOME[eu.raridade]}</em> ${c.nome}`;
    if (q.children[1].textContent !== nome) { q.children[1].textContent = nome; q.classList.remove('muda'); void q.offsetWidth; q.classList.add('muda'); } q.children[2].textContent = nome === 'Seu rabisco' ? 'Uma combinação só sua de pano, cor e traço.' : eu.desc;
    const prova = roupa(this.skin).filter(x => !usando(this.salva, x)), extra = JSON.stringify(vagas(this.skin)) !== JSON.stringify(vagas(this.salva)) || prova.length; q.children[3].innerHTML = prova.length > 1 || (extra && !i) ? `<span>${prova.length > 1 ? `Provando ${prova.length} itens` : 'Provando'}</span><button data-a="vitrine-limpa">Limpar</button>${prova.length && prova.every(x => podeUsar(s, x)) ? '<button data-a="vitrine-usar-tudo">Usar tudo</button>' : ''}` : '';
    t.querySelector('.balcao')!.innerHTML = i ? this.balcao(s, i) : `<p class="dica">${this.recado || (this.cat === 'colecoes' ? 'Abra uma coleção para ver o que ela tem.' : 'Toque para experimentar. Provar não custa nada.')}</p>`;
  }
  private balcao(s: Save | null, i: Item): string {
    const f = i.forma, meu = eDele(s, i), usa = podeUsar(s, i), saldo = saldoDe(s)?.grafite ?? 0, fav = s?.itens?.favoritos?.includes(i.id), noCorpo = usando(this.salva, i), padrao = !vagaDe(i) || f.por === 'livre' && i.classe !== 'lenco', bt = (a: string, txt: string, cl = 'tinta verm', x = '') => `<button class="${cl}" data-a="${a}" ${x}><b>${txt}</b></button>`;
    if (this.confirma && f.por === 'grafite') return `<p class="cond"><b>Comprar ${i.nome}?</b><small>${experimental(i) ? 'Ele está liberado para teste; comprando, fica seu de vez. ' : ''}Custa ${pontos(f.preco)} e sobram ${pontos(saldo - f.preco)}.</small></p><button data-a="vitrine-nao">Agora não</button>${bt(`vitrine-comprar:${i.id}`, 'Comprar')}`;
    const falta = f.por === 'grafite' ? Math.max(0, f.preco - saldo) : 0, cond = this.recado ? `<b class="ruim">Não foi</b><small>${this.recado}</small>` : this.comprou === i.id ? '<b class="ganho">Agora é seu!</b><small>Está guardado na Coleção.</small>' : meu ? `<b>${noCorpo ? 'Em uso' : 'É seu'}</b><small>${f.por === 'livre' ? 'De todo mundo, sempre.' : f.por === 'grafite' ? 'Comprado na Papelaria.' : this.como(i, s)}</small>` : f.por === 'grafite' ? `<b class="p">${pedra()}${pontos(f.preco)}</b><small>${usa ? 'Liberado enquanto a Papelaria está em teste.' : falta ? `Faltam ${pontos(falta)}. Só se ganha correndo.` : `Você tem ${pontos(saldo)}.`}</small>` : `<b>${usa ? 'Liberado no teste' : 'Não está à venda'}</b><small>${this.como(i, s)}</small>`;
    const agir = noCorpo ? padrao ? bt('nada', 'Em uso', 'tinta', 'disabled') : bt(`vitrine-tirar:${i.id}`, 'Tirar', 'tinta') : usa ? bt(`vitrine-usar:${i.id}`, 'Usar') : f.por === 'grafite' ? bt(`vitrine-comprar:${i.id}`, falta ? `Faltam ${pontos(falta)}` : 'Comprar', 'tinta verm', falta ? 'disabled' : '') : `<span class="tranca">${cadeado()}</span>`;
    return `<button class="favo" data-a="vitrine-fav:${i.id}" aria-pressed="${!!fav}" aria-label="${fav ? 'Tirar dos favoritos' : 'Marcar como favorito'}">${estrela(!!fav, 901)}</button><p class="cond">${cond}</p>${usa && !meu && f.por === 'grafite' ? `<button data-a="vitrine-comprar:${i.id}" ${falta ? 'disabled' : ''}>Comprar</button>` : ''}${agir}`;
  }
  private como(i: Item, s: Save | null): string {
    const f = i.forma, q = s ? situacao(s) : { nivel: 1, conquistas: {}, eventos: {} as Record<string, number>, fragmentos: 0 }; if (f.por === 'nivel') return `Chegue ao nível ${f.nivel}.${q.nivel < f.nivel ? ` Você está no ${q.nivel}.` : ''}`; if (f.por === 'conquista') { const c = conquista(f.id); return c ? `“${c.nome}”: ${c.descricao}` : ''; }
    if (f.por === 'evento') { const e = eventoDe(f.evento), dia = diaDe(agora()); if (!e) return ''; const [a, b] = periodo(e, dia) ?? (([x, y]) => dia > y ? e.quando(partes(dia)[0] + 1) : [x, y] as const)(e.quando(partes(dia)[0])); return `Faça ${f.quantos === 1 ? '1 desafio' : `${f.quantos} desafios`} de ${e.nome}${e.pronto ? `, de ${curta(a)} a ${curta(b)}. Volta todo ano` : '. O evento ainda está sendo desenhado'}.${q.eventos[f.evento] ? ` Feitos: ${q.eventos[f.evento]}.` : ''}`; }
    if (f.por === 'fragmentos') return `Ache ${f.quantos} fragmentos em Além do Caminho.${q.fragmentos ? ` Achados: ${q.fragmentos}.` : ''}`;
    return '';
  }
}
