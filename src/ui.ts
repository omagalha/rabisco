import { COLECOES, PRESETS, choosePreset } from './skin-presets';
import { ACESSORIOS, CORES, TRACOS, PADRAO, type Skin } from './skins';
import { active, calmo, cfg, choose, create, erase, persist, persistCfg, slots, type Save } from './save';
import { pontos, precisao, relogio } from './medidas';
import { LOGO, logotipo } from './traco';

export type Screen = '' | 'home' | 'skin' | 'slots' | 'cfg' | 'pause' | 'end';
export type Pose = 'correr' | 'saltar' | 'parar';
export interface Resultado { tipo: 'win' | 'caught' | 'fell'; motivo: string; pontos: number; recorde: number; novo: boolean; combo: number; notas: number[]; erros: number; dist: number; total: number; tempo: number; pct: number }
interface Hooks { play(): void; resume(): void; quit(): void; changed(): void; pose(p: Pose): void; nivel(): number; fase(): string }
const mesma = (a: Skin, b: Skin) => a.acc === b.acc && a.cor === b.cor && a.traco === b.traco && (a.preset ?? '') === (b.preset ?? '');
const presetId = (s: Skin) => s.preset ?? (mesma(s, PADRAO) ? 'rabisco' : '');
export const nomeDe = (s: Skin) => PRESETS.find(p => p.id === presetId(s))?.nome ?? 'Seu rabisco';
const chave = (s: Skin) => JSON.stringify(s).replace(/"/g, '&quot;');
const SECOES = ['Áudio', 'Gráficos', 'Controles', 'Acessibilidade'], NIVEIS = ['Auto', 'Alto', 'Médio', 'Baixo'];
const SOBRE = ['Escolhe sozinho. Se o jogo engasgar, desce um nível entre uma manobra e outra.', 'Três camadas de cenário, todos os efeitos e resolução máxima.', 'Sem a camada mais distante do cenário. Resolução um pouco menor.', 'Uma camada de cenário e sem efeitos de tinta. Para aparelhos lentos.'];
const GESTO = ['O dedo precisa andar mais. Bom para quem esbarra na tela.', 'Equilíbrio entre rapidez e segurança.', 'Um toque curto já vale. Resposta mais rápida.'];

export class UI {
  screen: Screen = ''; draft: Skin = { ...PADRAO }; pose: Pose = 'correr';
  private target = -1;       // slot do jogo novo (-1 = editando o jogo atual)
  private picking = false;   // tela de slots aberta para escolher onde criar
  private armed = '';        // ação perigosa esperando confirmação
  private aba = 0; private pecas = false; private back: Screen = 'home'; private res: Resultado | null = null; private tutMsg = false; private tela: HTMLElement | null = null; private conta = 0;

  constructor(private el: HTMLElement, private hk: Hooks) {
    el.addEventListener('click', e => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('[data-a]'); if (!b || b.closest('.sai')) return; // folha virando não recebe toque
      const [a, v = ''] = b.dataset.a!.split(':'); this.act(a, v);
    });
  }
  get skin(): Skin { return this.screen === 'skin' ? this.draft : active()?.skin ?? this.draft; }
  again() { this.hk.play(); }
  end(r: Resultado) { this.res = r; this.show('end'); }

  // Trocar de tela vira a página: a nova já está pronta por baixo e responde na hora, enquanto a antiga sai
  show(s: Screen) {
    const velha = this.tela, antes = this.screen; this.screen = s; this.armed = ''; this.tutMsg = false; this.tela = null; clearInterval(this.conta);
    if (velha) { velha.classList.add('sai'); velha.inert = true; if (!s) velha.remove(); else setTimeout(() => velha.remove(), 260); }
    this.el.hidden = !s; if (!s) return; const t = this.tela = document.createElement('div'); t.className = 'tela'; t.dataset.s = s; t.dataset.de = antes; this.el.prepend(t); this.render();
  }
  private editSkin(slot: number) { this.target = slot; this.pecas = false; this.pose = 'correr'; this.draft = { ...(slot < 0 ? active()?.skin ?? this.draft : PADRAO) }; this.show('skin'); this.hk.pose('correr'); }

  private act(a: string, v: string) {
    const i = +v;
    switch (a) {
      case 'comecar': create(Math.max(0, slots().findIndex(s => !s)), { ...PADRAO }); this.hk.play(); return; // primeira vez: um toque e já está correndo
      case 'jogar': this.hk.play(); return;
      case 'voltar-jogo': this.hk.resume(); return;
      case 'sair': this.hk.quit(); return;
      case 'perguntar': case 'nao': this.armed = a === 'nao' ? '' : v; this.render(); return;
      case 'home': this.hk.pose('correr'); this.show('home'); return;
      case 'novo': {
        const free = slots().findIndex(s => !s);
        if (free >= 0) this.editSkin(free); else { this.picking = true; this.show('slots'); } return;
      }
      case 'carregar': this.picking = false; this.show('slots'); return;
      case 'skin': if (active()) this.editSkin(-1); else this.editSkin(0); return;
      case 'cfg': this.back = this.screen; this.show('cfg'); return;
      case 'cfg-ok': this.show(this.back); return;
      case 'aba': this.aba = i; this.render(); return;
      case 'slot':
        if (!slots()[i]) this.editSkin(i);
        else if (!this.picking) { choose(i); this.hk.play(); }
        else if (this.armed === 'slot' + i) this.editSkin(i);
        else { this.armed = 'slot' + i; this.render(); }
        return;
      case 'apagar':
        if (this.armed === 'apagar' + i) { erase(i); this.armed = ''; } else this.armed = 'apagar' + i;
        this.render(); return;
      case 'pose': this.pose = v as Pose; this.hk.pose(this.pose); this.marca(); return;
      case 'lado': this.pecas = v === 'pecas'; this.render(); this.tela!.querySelector('.rola')!.scrollTop = 0; return;
      case 'preset': { const n = choosePreset(v); if (mesma(n, this.draft)) return; this.draft = n; this.hk.changed(); this.marca(); return; }
      case 'acc': case 'cor': case 'traco':
        if (this.draft[a] === v) return; delete this.draft.preset; this.draft[a] = v; this.hk.changed(); this.marca(); return;
      case 'skin-ok':
        this.hk.pose('correr');
        if (this.target >= 0) { create(this.target, { ...this.draft }); this.hk.play(); }
        else { const s = active(); if (s) { s.skin = { ...this.draft }; persist(); } this.show('home'); }
        return;
      case 'mais': case 'menos': { const k = v as 'musica' | 'efeitos'; cfg[k] = Math.max(0, Math.min(5, cfg[k] + (a === 'mais' ? 1 : -1))); break; }
      case 'nivel-som': { const [k, n] = [v.slice(0, -1) as 'musica' | 'efeitos', +v.slice(-1)]; cfg[k] = n; break; }
      case 'swipe': cfg.swipe = i; break;
      case 'graficos': cfg.graficos = i; break; // 0 automático, 1 alto, 2 médio, 3 baixo
      case 'liga': {
        if (v === 'menos') cfg.menos = !calmo(); else { const k = v as 'tremor' | 'vibrar'; cfg[k] = !cfg[k]; if (k === 'vibrar' && cfg.vibrar) navigator.vibrate?.(30); } break;
      }
      case 'tut': { const s = active(); if (s) { s.tut = false; persist(); this.tutMsg = true; } break; }
    }
    persistCfg(); this.hk.changed(); this.render();
  }

  // Redesenha a tela atual no lugar, sem perder a rolagem nem o foco
  private render() {
    const t = this.tela; if (!t) return; const focus = (document.activeElement as HTMLElement | null)?.dataset?.a, rol = t.querySelector('.rola')?.scrollTop ?? 0, pronta = !!t.firstChild;
    t.innerHTML = this.html(); if (pronta) t.classList.add('quieta'); const r = t.querySelector<HTMLElement>('.rola'); if (r && pronta) r.scrollTop = rol;
    const l = t.querySelector<HTMLCanvasElement>('.logo'); if (l) logotipo(l, 1);
    if (this.screen === 'skin') { this.marca(); const e = t.querySelector<HTMLElement>('[data-a^="preset"][aria-pressed=true]'); if (!pronta && e && r) r.scrollTop = e.offsetTop - r.clientHeight / 2 + e.offsetHeight / 2; }
    if (this.screen === 'end' && !pronta) this.sobe();
    if (focus) t.querySelector<HTMLElement>(`[data-a="${focus}"]`)?.focus({ preventScroll: true });
  }
  private html() {
    switch (this.screen) {
      case 'home': return this.home(); case 'skin': return this.skinPanel(); case 'slots': return this.slotsPanel();
      case 'cfg': return this.cfgPanel(); case 'pause': return this.pausePanel(); case 'end': return this.endPanel();
    }
    return '';
  }

  // ——— Menu ———
  private home() {
    const s = active(), n = slots().filter(Boolean).length;
    return `<canvas class="logo" role="img" aria-label="Rabisco" width="${LOGO.w}" height="${LOGO.h}"></canvas>
      <div class="sombra"></div><nav class="pagina menu">
        ${s ? `<button class="tinta" data-a="jogar"><b>Continuar</b><small>${s.record ? `Recorde ${pontos(s.record)}` : this.hk.fase()}</small></button>` : `<button class="tinta" data-a="comecar"><b>Jogar</b><small>${this.hk.fase()}</small></button>`}
        <button class="linha" data-a="novo">Novo jogo</button>
        <button class="linha" data-a="skin">Personalizar<small>${nomeDe(this.skin)}</small></button>
        <button class="linha" data-a="carregar" ${n ? '' : 'disabled'}>Carregar partida<small>${n ? `${n} de 3` : 'nenhuma'}</small></button>
        <button class="linha" data-a="cfg">Ajustes</button>
      </nav><p class="versao">versão ${__VERSAO__}</p>`;
  }

  // ——— Personagens ———
  private skinPanel() {
    const uso = this.target < 0 ? active()?.skin : null, eq = uso ? presetId(uso) : '-';
    const mini = (s: Skin, w = 76, h = 84) => `<canvas data-mini="${chave(s)}" width="${w * 2}" height="${h * 2}"></canvas>`;
    const lista = this.pecas ? `
      <h3>Acessório</h3><div class="grade g4">${ACESSORIOS.map(o => `<button class="ficha" data-a="acc:${o.id}">${mini({ acc: o.id, cor: 'vermelho', traco: 'caneta' })}<span>${o.nome}</span></button>`).join('')}</div>
      <h3>Cor</h3><div class="cores">${CORES.map(c => `<button data-a="cor:${c.id}" aria-label="${c.nome}" style="--c:${c.hex}"><i></i></button>`).join('')}</div>
      <h3>Traço</h3><div class="opts">${TRACOS.map(o => `<button data-a="traco:${o.id}"><i class="t-${o.id}"></i>${o.nome}</button>`).join('')}</div>`
      : COLECOES.map(([g, nome]) => `<h3>${nome}</h3><div class="grade g4">${PRESETS.filter(p => p.grupo === g).map(p => `<button class="ficha" data-a="preset:${p.id}">${mini(p.skin)}<span>${p.nome}</span>${eq === p.id ? '<em>em uso</em>' : ''}</button>`).join('')}</div>`).join('');
    return `<div class="quem"><small></small><h2></h2><p></p></div>
      <div class="poses opts">${([['correr', 'Correr'], ['saltar', 'Saltar'], ['parar', 'Parar']] as const).map(([k, n]) => `<button data-a="pose:${k}">${n}</button>`).join('')}</div>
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
    for (const k of ['correr', 'saltar', 'parar']) liga('pose:' + k, this.pose === k);
    const q = t.querySelector<HTMLElement>('.quem')!, nome = p?.nome ?? 'Seu rabisco'; if (q.children[1].textContent !== nome) { q.children[1].textContent = nome; q.classList.remove('muda'); void q.offsetWidth; q.classList.add('muda'); }
    q.children[0].textContent = p ? COLECOES.find(c => c[0] === p.grupo)![1] : 'Montado por você'; q.children[2].textContent = p?.desc ?? 'Uma combinação só sua de acessório, cor e traço.';
    t.querySelector('footer .tinta b')!.textContent = this.target >= 0 ? 'Correr!' : igual ? 'Em uso' : 'Usar este';
  }

  // ——— Partidas salvas ———
  private slotsPanel() {
    const carta = (s: Save | null, i: number) => {
      if (!s) return `<div class="slot"><button class="carta vazia" data-a="slot:${i}"><b>Página em branco</b><small>Começar um jogo aqui</small></button></div>`;
      const sure = this.armed === 'slot' + i, del = this.armed === 'apagar' + i, ant = s.antigos?.length ? Math.max(...s.antigos.map(a => a.record)) : 0;
      return `<div class="slot"><button class="carta" data-a="slot:${i}"><canvas data-mini="${chave(s.skin)}" width="200" height="190"></canvas><b>${sure ? 'Substituir?' : `Jogo ${i + 1}`}</b><small>${sure ? 'Toque de novo para confirmar' : `${pontos(s.record)} pontos<br>${s.pct}% da fase · combo ${s.combo}${ant ? `<br><i>recorde antigo ${pontos(ant)}</i>` : ''}`}</small></button>
        ${this.picking ? '' : `<button class="link ${del ? 'perigosa' : ''}" data-a="apagar:${i}">${del ? 'Apagar mesmo?' : 'Apagar'}</button>`}</div>`;
    };
    return `<section class="solta larga"><header><button data-a="home">Voltar</button><h2>${this.picking ? 'Qual jogo substituir?' : 'Carregar partida'}</h2><span></span></header><div class="slots">${slots().map(carta).join('')}</div></section>`;
  }

  // ——— Ajustes ———
  private cfgPanel() {
    const vol = (n: string, k: 'musica' | 'efeitos') => `<div class="campo"><span>${n}</span><div class="vol"><button data-a="menos:${k}" aria-label="Diminuir ${n}">−</button><i>${[1, 2, 3, 4, 5].map(x => `<b data-a="nivel-som:${k}${x}" class="${x <= cfg[k] ? 'on' : ''}"></b>`).join('')}</i><button data-a="mais:${k}" aria-label="Aumentar ${n}">+</button></div></div>`;
    const sw = (n: string, k: string, on: boolean, txt = '') => `<div class="campo"><span>${n}${txt ? `<small>${txt}</small>` : ''}</span><button class="chave" data-a="liga:${k}" role="switch" aria-checked="${on}" aria-label="${n}"><i></i>${on ? 'Sim' : 'Não'}</button></div>`;
    const ops = (k: string, l: string[], v: number) => `<div class="opts">${l.map((n, i) => `<button data-a="${k}:${i}" aria-pressed="${v === i}">${n}</button>`).join('')}</div>`, real = this.hk.nivel();
    const corpo = [
      () => vol('Música', 'musica') + vol('Efeitos sonoros', 'efeitos'),
      () => `${ops('graficos', NIVEIS, cfg.graficos)}<p class="nota">${SOBRE[cfg.graficos]}</p>${cfg.graficos === 0 ? `<p class="aviso">${real ? `Neste aparelho, o Auto está usando <b>${NIVEIS[real + 1]}</b>.` : 'Neste aparelho, o Auto está no <b>Alto</b>.'}</p>` : ''}`,
      () => `<h3>Sensibilidade do gesto</h3>${ops('swipe', ['Baixa', 'Média', 'Alta'], cfg.swipe)}<p class="nota">${GESTO[cfg.swipe]}</p>${active() ? `<div class="campo"><span>Tutorial<small>${this.tutMsg ? 'Aparece na próxima corrida.' : 'Ensina jogando, na própria fase.'}</small></span><button data-a="tut" ${this.tutMsg ? 'disabled' : ''}>${this.tutMsg ? 'Combinado' : 'Rever'}</button></div>` : ''}`,
      () => sw('Tremor da tela', 'tremor', cfg.tremor) + sw('Menos efeitos', 'menos', calmo(), 'Sem tremor, ondas, empurrões de câmera e viradas de página.') + ('vibrate' in navigator ? sw('Vibração', 'vibrar', cfg.vibrar) : ''),
    ][this.aba]();
    return `<section class="solta ajustes"><nav>${SECOES.map((n, i) => `<button data-a="aba:${i}" aria-pressed="${this.aba === i}">${n}</button>`).join('')}</nav><div class="folha"><h2>${SECOES[this.aba]}</h2><div class="rola">${corpo}</div><footer><button class="tinta" data-a="cfg-ok"><b>Pronto</b></button></footer></div></section>`;
  }

  // ——— Pausa ———
  private pausePanel() {
    if (this.armed === 'sair') return `<section class="solta pausa"><h2>Largar esta corrida?</h2><p>Os pontos e o combo desta tentativa se perdem. Seu recorde continua guardado.</p><div class="lado"><button data-a="sair">Sair</button><button class="tinta" data-a="nao"><b>Ficar</b></button></div></section>`;
    return `<section class="solta pausa"><h2>Pausa</h2><button class="tinta" data-a="voltar-jogo"><b>Continuar</b></button><button class="linha" data-a="jogar">Reiniciar</button><button class="linha" data-a="cfg">Ajustes</button><button class="linha" data-a="perguntar:sair">Voltar ao menu</button></section>`;
  }

  // ——— Resultado ———
  private endPanel() {
    const r = this.res!, p = precisao(r.notas, r.erros), venceu = r.tipo === 'win', max = Math.max(1, ...r.notas, r.erros);
    const barra = (n: string, v: number, c: string) => `<li class="${c}"><span>${n}</span><i style="--v:${v / max}"></i><b>${v}</b></li>`, dado = (n: string, v: string) => `<div><b>${v}</b><span>${n}</span></div>`;
    return `<section class="solta fim ${venceu ? 'venceu' : ''}">
      <div class="placar"><h2>${venceu ? 'Escapou!' : r.tipo === 'fell' ? 'Caiu!' : 'Apagado!'}</h2><p>${venceu ? 'Fase concluída' : r.motivo || 'A borracha alcançou você'}</p>
        <strong id="soma">${pontos(r.pontos)}</strong><small>${r.novo ? '' : `Recorde ${pontos(r.recorde)}`}</small>${r.novo ? '<em class="carimbo">Novo recorde</em>' : ''}
        <div class="caminho"><i style="--v:${r.pct / 100}"></i><span>${r.pct}% da fase</span></div></div>
      <div class="dados"><div class="quatro">${dado('Precisão', p === null ? '–' : p + '%')}${dado('Maior combo', String(r.combo))}${dado('Distância', `${pontos(r.dist)} m`)}${dado('Tempo', relogio(r.tempo))}</div>
        <ul>${barra('Perfeito', r.notas[3], 'n3')}${barra('Ótimo', r.notas[2], 'n2')}${barra('Bom', r.notas[1], 'n1')}${barra('Erros', r.erros, 'n0')}</ul></div>
      <footer><button data-a="sair">Menu principal</button><button class="tinta verm" data-a="jogar"><b>Jogar novamente</b><small>ou deslize ↑</small></button></footer></section>`;
  }
  // Pontuação subindo até o total. Dá para jogar de novo a qualquer momento, sem esperar.
  private sobe() {
    const r = this.res!, el = this.tela!.querySelector('#soma')!; if (calmo() || r.pontos < 50) return; const t0 = performance.now(); el.textContent = '0';
    this.conta = window.setInterval(() => { const u = Math.min(1, (performance.now() - t0 - 120) / 750), k = u <= 0 ? 0 : 1 - (1 - u) ** 3; el.textContent = pontos(r.pontos * k); if (u >= 1) clearInterval(this.conta); }, 33);
  }
}
