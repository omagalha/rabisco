import { PRESETS, choosePreset } from './skin-presets';
import { ACESSORIOS, CORES, TRACOS, PADRAO, type Skin } from './skins';
import { active, cfg, choose, create, erase, persist, persistCfg, slots } from './save';

export type Screen = '' | 'home' | 'skin' | 'slots' | 'cfg' | 'pause' | 'end';
interface Hooks { play(): void; resume(): void; quit(): void; changed(): void; portrait(cv: HTMLCanvasElement, s: Skin): void }

export class UI {
  screen: Screen = ''; draft: Skin = { ...PADRAO };
  private target = -1;       // slot do jogo novo (-1 = editando o jogo atual)
  private picking = false;   // tela de slots aberta para escolher onde criar
  private armed = '';        // ação perigosa esperando o segundo toque
  private back: Screen = 'home'; private result = { title: '', text: '' }; private tutMsg = false;

  constructor(private el: HTMLElement, private hk: Hooks) {
    el.addEventListener('click', e => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('[data-a]'); if (!b) return;
      const [a, v = ''] = b.dataset.a!.split(':'); this.act(a, v);
    });
  }
  get skin(): Skin { return this.screen === 'skin' ? this.draft : active()?.skin ?? this.draft; }
  again() { this.hk.play(); }
  end(title: string, text: string) { this.result = { title, text }; this.show('end'); }

  show(s: Screen) { this.screen = s; this.armed = ''; this.tutMsg = false; this.render(); }
  private editSkin(slot: number) { this.target = slot; this.draft = { ...(slot < 0 ? active()?.skin ?? this.draft : PADRAO) }; this.show('skin'); }

  private act(a: string, v: string) {
    const i = +v;
    switch (a) {
      case 'jogar': this.hk.play(); return;
      case 'voltar-jogo': this.hk.resume(); return;
      case 'sair': this.hk.quit(); return;
      case 'home': this.show('home'); return;
      case 'novo': {
        const free = slots().findIndex(s => !s);
        if (free >= 0) this.editSkin(free); else { this.picking = true; this.show('slots'); } return;
      }
      case 'carregar': this.picking = false; this.show('slots'); return;
      case 'skin': if (active()) this.editSkin(-1); else this.editSkin(0); return;
      case 'cfg': this.back = this.screen; this.show('cfg'); return;
      case 'cfg-ok': this.show(this.back); return;
      case 'slot':
        if (!slots()[i]) this.editSkin(i);
        else if (!this.picking) { choose(i); this.hk.play(); }
        else if (this.armed === 'slot' + i) this.editSkin(i);
        else { this.armed = 'slot' + i; this.render(); }
        return;
      case 'apagar':
        if (this.armed === 'apagar' + i) { erase(i); this.armed = ''; } else this.armed = 'apagar' + i;
        this.render(); return;
      case 'preset':
        this.draft = choosePreset(v); this.hk.changed(); this.render(); return;
      case 'acc': case 'cor': case 'traco':
        if (this.draft[a] !== v) delete this.draft.preset;
        this.draft[a] = v; this.hk.changed(); this.render(); return;
      case 'skin-ok':
        if (this.target >= 0) { create(this.target, { ...this.draft }); this.hk.play(); }
        else { const s = active(); if (s) { s.skin = { ...this.draft }; persist(); } this.show('home'); }
        return;
      case 'mais': case 'menos': { const k = v as 'musica' | 'efeitos'; cfg[k] = Math.max(0, Math.min(5, cfg[k] + (a === 'mais' ? 1 : -1))); break; }
      case 'swipe': cfg.swipe = i; break;
      case 'graficos': cfg.graficos = i; break; // 0 automático, 1 alto, 2 médio, 3 baixo
      case 'liga': { const k = v as 'tremor' | 'vibrar'; cfg[k] = !cfg[k]; if (k === 'vibrar' && cfg.vibrar) navigator.vibrate?.(30); break; }
      case 'tut': { const s = active(); if (s) { s.tut = false; persist(); this.tutMsg = true; } break; }
    }
    persistCfg(); this.hk.changed(); this.render();
  }

  private render() {
    const focus = (document.activeElement as HTMLElement | null)?.dataset?.a;
    this.el.hidden = !this.screen; this.el.innerHTML = this.html();
    this.el.querySelectorAll<HTMLCanvasElement>('canvas[data-slot]').forEach(c => this.hk.portrait(c, slots()[+c.dataset.slot!]!.skin));
    if (focus) this.el.querySelector<HTMLElement>(`[data-a="${focus}"]`)?.focus({ preventScroll: true });
  }

  private html() {
    switch (this.screen) {
      case 'home': return this.home(); case 'skin': return this.skinPanel(); case 'slots': return this.slotsPanel();
      case 'cfg': return this.cfgPanel(); case 'pause': return this.pausePanel(); case 'end': return this.endPanel();
    }
    return '';
  }

  private home() {
    const s = active(), any = slots().some(Boolean);
    return `<h1 class="logo">Rabisco</h1>
      <button class="hit" data-a="skin"><span>Personalizar</span></button>
      <nav class="menu">
        ${s ? `<button class="main" data-a="jogar">Continuar<small>${s.record ? 'Recorde ' + s.record : 'Fase 1'}</small></button>` : ''}
        <button ${s ? '' : 'class="main"'} data-a="novo">Novo jogo</button>
        <button data-a="carregar" ${any ? '' : 'disabled'}>Carregar</button>
        <button data-a="cfg">Ajustes</button>
      </nav>`;
  }
  private skinRow(nome: string, key: 'acc' | 'traco', list: { id: string; nome: string }[]) {
    return `<h3>${nome}</h3><div class="opts">${list.map(o => `<button data-a="${key}:${o.id}" aria-pressed="${this.draft[key] === o.id}">${o.nome}</button>`).join('')}</div>`;
  }
  private skinPanel() {
    return `<section class="panel"><header><button data-a="home">Voltar</button><h2>Seu rabisco</h2><button class="main" data-a="skin-ok">${this.target >= 0 ? 'Correr' : 'Pronto'}</button></header>${`<h3>Personagem</h3><div class="opts skins">${PRESETS.map(p => `<button data-a="preset:${p.id}" aria-pressed="${(this.draft.preset ?? 'rabisco') === p.id}">${p.nome}</button>`).join('')}</div>`}${this.skinRow('Acessório', 'acc', ACESSORIOS)}
      <h3>Cor</h3><div class="opts cores">${CORES.map(c => `<button data-a="cor:${c.id}" aria-label="${c.nome}" aria-pressed="${this.draft.cor === c.id}" style="background:${c.hex}"></button>`).join('')}</div>
      ${this.skinRow('Traço', 'traco', TRACOS)}</section>`;
  }
  private slotsPanel() {
    return `<section class="panel wide"><header><button data-a="home">Voltar</button><h2>${this.picking ? 'Qual jogo substituir?' : 'Carregar jogo'}</h2><span></span></header><div class="slots">${slots().map((s, i) => {
      if (!s) return `<div class="slot"><button class="card vazio" data-a="slot:${i}">Vazio<small>Novo jogo aqui</small></button></div>`;
      const sure = this.armed === 'slot' + i, del = this.armed === 'apagar' + i;
      return `<div class="slot"><button class="card" data-a="slot:${i}"><canvas data-slot="${i}"></canvas><b>${sure ? 'Substituir?' : 'Jogo ' + (i + 1)}</b><small>${sure ? 'Toque de novo' : `${s.pct}% · ${s.record} pts${s.antigos?.length ? `<br>antigo: ${Math.max(...s.antigos.map(a => a.record))}` : ''}`}</small></button>
        ${this.picking ? '' : `<button class="link" data-a="apagar:${i}">${del ? 'Apagar mesmo?' : 'Apagar'}</button>`}</div>`;
    }).join('')}</div></section>`;
  }
  private cfgPanel() {
    const vol = (n: string, k: 'musica' | 'efeitos') => `<div class="line"><span>${n}</span><div class="vol"><button data-a="menos:${k}" aria-label="Diminuir ${n}">−</button><i>${[1, 2, 3, 4, 5].map(x => `<b class="${x <= cfg[k] ? 'on' : ''}"></b>`).join('')}</i><button data-a="mais:${k}" aria-label="Aumentar ${n}">+</button></div></div>`;
    const sw = (n: string, k: 'tremor' | 'vibrar') => `<div class="line"><span>${n}</span><button data-a="liga:${k}" aria-pressed="${cfg[k]}">${cfg[k] ? 'Ligado' : 'Desligado'}</button></div>`;
    return `<section class="panel"><header><span></span><h2>Ajustes</h2><button class="main" data-a="cfg-ok">Pronto</button></header>${vol('Música', 'musica')}${vol('Efeitos', 'efeitos')}
      <div class="line"><span>Sensibilidade do gesto</span><div class="opts">${['Baixa', 'Média', 'Alta'].map((n, i) => `<button data-a="swipe:${i}" aria-pressed="${cfg.swipe === i}">${n}</button>`).join('')}</div></div>
      <div class="line"><span>Gráficos</span><div class="opts">${['Auto', 'Alto', 'Médio', 'Baixo'].map((n, i) => `<button data-a="graficos:${i}" aria-pressed="${cfg.graficos === i}">${n}</button>`).join('')}</div></div>
      <div class="pair">${sw('Tremor', 'tremor')}${'vibrate' in navigator ? sw('Vibração', 'vibrar') : ''}</div>
      ${active() ? `<div class="line"><span>Tutorial</span><button data-a="tut">${this.tutMsg ? 'Volta na próxima' : 'Ver de novo'}</button></div>` : ''}</section>`;
  }
  private pausePanel() {
    return `<section class="panel"><h2>Pausa</h2><div class="stack"><button class="main" data-a="voltar-jogo">Continuar</button><button data-a="jogar">Recomeçar</button><button data-a="cfg">Ajustes</button><button data-a="sair">Sair</button></div></section>`;
  }
  private endPanel() {
    return `<section class="panel"><h2 class="big">${this.result.title}</h2><p>${this.result.text}</p><div class="row"><button data-a="sair">Início</button><button class="main" data-a="jogar">De novo ↑</button></div></section>`;
  }
}
