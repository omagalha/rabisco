import '@fontsource/caveat-brush/latin-400.css';
import '@fontsource/patrick-hand/latin-400.css';
import './style.css';
import { Game } from './game';
import { bindInput } from './input';
import { Renderer } from './render';
import { Animator, type Rig } from './skeleton';
import { carregar, music, perseguir, setVolume, sfx } from './audio';
import { Hud } from './hud';
import { hexOf } from './skins';
import { active, cfg, persist } from './save';
import { UI } from './ui';
import { kitPronto, preparar } from './cenario';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const stage = $('stage'), hud = $('hud'), fill = $('bar').firstElementChild as HTMLElement;
const view = new Renderer($<HTMLCanvasElement>('c'));
let rotated = false, mode: 'boot' | 'menu' | 'play' | 'pause' | 'end' | 'lab' = 'boot', game: Game, anim: Animator, rig: Rig, time = 0; const planted = [false, false];

// Em pé, a tela inteira gira 90°: funciona mesmo com a rotação do celular travada.
function fit() {
  const w = innerWidth, h = innerHeight; rotated = h > w;
  stage.style.width = (rotated ? h : w) + 'px'; stage.style.height = (rotated ? w : h) + 'px';
  stage.style.transform = rotated ? `translateX(${w}px) rotate(90deg)` : 'none'; view.resize(rotated ? h : w, rotated ? w : h);
}
function start(g: Game, chase = true) { game = g; g.era.on = chase; anim = new Animator(); view.snap(0, 0); rig = anim.update(g.v, 0); planted[0] = planted[1] = false; }
const meter = new Hud(); let shown = -1;
let auto = 0, graf = -1; // no automático, o nível desce sozinho se o aparelho não acompanhar
const applyCfg = () => { setVolume(cfg.musica, cfg.efeitos); view.tremor = cfg.tremor; if (graf !== cfg.graficos) { graf = cfg.graficos; auto = ((navigator as { deviceMemory?: number }).deviceMemory ?? 8) <= 3 ? 1 : 0; before = slowFor = 0; view.quality = 1; view.setNivel(graf ? graf - 1 : auto); view.resize(); } };

const ui = new UI($('ui'), {
  play() { sfx.recomeca(); const s = active(); start(new Game(false, !s?.tut)); mode = 'play'; ui.show(''); hud.hidden = false; meter.reset(hexOf(ui.skin)); },
  resume() { mode = 'play'; ui.show(''); hud.hidden = false; },
  quit: lobby,
  changed() { applyCfg(); if (mode === 'menu' && ui.screen === 'skin') flip(); },
  portrait(cv, skin) {
    const v = new Renderer(cv, false), a = new Animator(), g = new Game(true, false, '9999'); v.skin = skin; let r = a.update(g.v, 0);
    for (let i = 0; i < 52; i++) { g.advance(1 / 60); r = a.update(g.v, 1 / 60); v.stick.step(r, g.level, 1 / 60); }
    v.resize(cv.clientWidth, cv.clientHeight); v.portrait(r, g.v.x);
  },
});
// Um som por toque: confirmar, voltar, virar página (abrir outra tela) ou clique simples
const SOM: Record<string, 'ui_confirm' | 'ui_back' | 'page_turn'> = { jogar: 'ui_confirm', 'voltar-jogo': 'ui_confirm', 'skin-ok': 'ui_confirm', 'cfg-ok': 'ui_confirm', slot: 'ui_confirm', home: 'ui_back', sair: 'ui_back', novo: 'page_turn', carregar: 'page_turn', skin: 'page_turn', cfg: 'page_turn' };
$('ui').addEventListener('click', e => { const b = (e.target as HTMLElement).closest<HTMLElement>('button'); if (b) sfx.ui(SOM[b.dataset.a?.split(':')[0] ?? ''] ?? 'ui_click'); }, true);

// Página inicial: o stick corre numa pista vazia e faz manobras de vez em quando
let fimT = 0, nextMove = 2.5, moveN = 0;
function flip() { if (game.p.st === 'run') { game.p.swipe('up'); game.p.trick = true; } }
function lobby() { start(new Game(true, false, '400000'), false); mode = 'menu'; hud.hidden = true; ui.show('home'); }
function idleMoves() {
  if (time < nextMove) return; nextMove = time + 2.6;
  if (moveN++ % 2) game.p.swipe('down'); else flip();
}

function pause() { if (mode === 'play' && !game.over) { mode = 'pause'; hud.hidden = true; ui.show('pause'); } }
function finish() {
  mode = 'end'; hud.hidden = true; if (game.over !== 'win') sfx.derrota(); fimT = time; const g = game, s = active(), pct = Math.min(100, Math.floor(g.p.x / g.level.end * 100)), novo = !!s && g.score > s.record;
  if (s) { s.record = Math.max(s.record, g.score); s.pct = Math.max(s.pct, pct); s.combo = Math.max(s.combo, g.best); s.runs++; persist(); }
  ui.end(g.over === 'win' ? 'Escapou!' : g.over === 'fell' ? 'CAIU!' : 'APAGADO!', `${g.motivo ? g.motivo + '\n' : ''}${pct}% da fase · ${g.score} pontos\n${novo ? 'Novo recorde!' : `Recorde ${s?.record ?? g.score}`}\nMaior combo ${g.best}\n${g.notas[3]} perfeito${g.notas[3] === 1 ? '' : 's'} · ${g.notas[2]} ótimo${g.notas[2] === 1 ? '' : 's'} · ${g.notas[1]} ${g.notas[1] === 1 ? 'bom' : 'bons'}`);
}
$('pause').onclick = () => { sfx.ui('ui_click'); pause(); };
bindInput(stage, () => rotated, () => [34, 22, 13][cfg.swipe], d => { if (mode === 'play') game.swipe(d); else if (mode === 'end' && d === 'up' && time - fimT > .6) { sfx.ui('ui_confirm'); ui.again(); } }); // no fim, deslizar para cima já recomeça
stage.addEventListener('pointerdown', () => { if (mode === 'play' && (game.over === 'caught' || game.over === 'fell') && game.overT > .4) finish(); }); // toque pula a cena
addEventListener('resize', fit); document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

// Carregamento: a barra segue as fontes de verdade, com um tempo mínimo para a corrida aparecer
let bootT = 0, ready = 0, pct = 0; const FONTS = ['Caveat Brush', 'Patrick Hand'];
for (const f of FONTS) void document.fonts.load(`20px '${f}'`).catch(() => null).then(() => ready++);

let errors = 0;
// Um quadro: física em passos fixos, animação e desenho no instante exato entre dois passos
function tick(dt: number) {
  view.skin = ui.skin;
  if (mode !== 'pause') {
    time += dt; if (mode === 'menu') idleMoves();
    game.advance(dt); rig = anim.update(game.v, dt * game.scale, game.era.on ? game.era.danger : 0);
    for (let i = 0; i < 2; i++) { const on = rig.planted[i]; if (on && !planted[i]) game.footfall((i ? rig.legB : rig.legF)[3].x); planted[i] = on; }
    if (rig.pins[0].w > .45 || rig.pins[1].w > .45) game.contato(); // mão encostou na caixa
  }
  if (mode !== 'boot') preparar(); // trocou o nível: refaz as faixas aos poucos
  perseguir(mode === 'play' && !game.over && game.era.on && !document.hidden ? game.era.danger : -1);
  if (mode === 'boot') {
    bootT += dt; const arte = (ready >= FONTS.length && kitPronto()) || bootT > 4 ? preparar() : 0, real = bootT > 9 ? 1 : (1 + ready + arte * 2) / (3 + FONTS.length); // fontes primeiro: os cenários têm texto
    pct = Math.max(pct, Math.min(1, bootT / 2.4, real)); view.loading(rig, game.v.x, pct, dt, time);
    if (pct >= 1 && bootT > 2.6) lobby();
    return;
  }
  if (mode === 'menu' || mode === 'lab') { if (game.over && mode === 'menu') lobby(); view.draw(game, rig, dt * game.scale, time, ui.screen === 'slots' ? .14 : .25, mode === 'lab' ? 1.3 : 1.55); return; }
  if (mode === 'play') {
    const s = active(); if (game.tutDone && s && !s.tut) { s.tut = true; persist(); }
    if (game.errors > errors) game.tatil = [60]; // vibração: erro, pouso pesado, PERFEITO e Flow Máximo
    if (game.tatil) { if (cfg.vibrar && !game.alarm) navigator.vibrate?.(game.tatil); game.tatil = null; }
    if (game.alarm) { game.alarm = false; if (cfg.vibrar) navigator.vibrate?.([25, 60, 25]); }
    if (game.done) finish();
    const done = Math.round(Math.min(1, game.p.x / game.level.end) * 400) / 400; if (done !== shown) { shown = done; fill.style.transform = `scaleX(${done})`; }
    meter.update(game.flow);
  }
  errors = game.errors;
  view.draw(game, rig, mode === 'pause' ? 0 : dt * game.scale, time);
  music(game.flow.level, mode === 'play' && !document.hidden);
}

// Relógio: o aviso de quadro do navegador chega com pequenos atrasos; aqui ele é alisado sem nunca se afastar do tempo real
let last = 0, smooth = 1 / 60, debt = 0; const HIST = new Float32Array(90); let hi = 0, slowFor = 0, before = 0;
function clock(t: number) {
  const raw = Math.min(.1, Math.max(0, (t - last) / 1000)); last = t; HIST[hi = (hi + 1) % 90] = raw;
  if (raw > smooth * 1.6 || raw < smooth * .55) { smooth += (raw - smooth) * .12; debt = 0; return raw; }
  smooth += (raw - smooth) * .06; debt += raw - smooth; const fix = debt * .12; debt -= fix; return smooth + fix;
}
// Gráficos no automático: a cada 30 quadros confere o ritmo. Muito lento desce na hora; um pouco lento, na segunda vez.
// Se descer não ajudar (economia de bateria, tela de 30 quadros), volta e não tenta mais.
let folga = 0;
function adapt() {
  if (hi % 30 || mode !== 'play' || cfg.graficos || slowFor < 0) return; const a: number[] = []; for (let k = 0; k < 30; k++) a.push(HIST[(hi - k + 90) % 90]); a.sort((x, y) => x - y); const med = a[15];
  if (folga) { folga--; return; } // deixa o novo nível assentar antes de medir
  if (before) { if (med > before * .93 && med < .095) { view.setNivel(--auto); slowFor = -1; } before = 0; if (slowFor < 0) return; }
  slowFor = med > .03 ? 2 : med > .0195 ? slowFor + 1 : 0; if (slowFor > 1 && auto < 2) { before = med; slowFor = 0; folga = 1; view.setNivel(++auto); }
}
carregar(); applyCfg(); fit(); start(new Game(true, false, '400000'), false);
const q = new URLSearchParams(location.search), api = { tick, start, view, anim: () => anim, time: () => time, begin(m: typeof mode) { mode = m; ui.show(''); hud.hidden = m !== 'play'; }, get game() { return game; }, get mode() { return mode; }, get rig() { return rig; }, get vp() { return game.v; } };
export type Api = typeof api;
if (q.has('test')) Object.assign(window, { rab: api });
else {
  let step = (dt: number) => tick(dt), probe: ((raw: number, cpu: number) => void) | null = null;
  if (q.has('dev')) void import('./dev').then(d => { const h = d.open(api, q.get('dev') === 'play'); step = h.step; probe = h.probe; });
  requestAnimationFrame(function loop(t) { const dt = clock(t), a = performance.now(); step(dt); adapt(); probe?.(HIST[hi], performance.now() - a); requestAnimationFrame(loop); });
}
