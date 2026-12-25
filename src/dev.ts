import type { Api } from './main';
import { STAGES } from './flow';
import { Game } from './game';
import { FASES } from './eraser';
import type { Pt } from './skeleton';
import { pista, todasAsFases } from './conteudo';
import { TRECHOS, expande } from './conteudo/trechos';
import { mapa } from './dev-mapa';
import type { Pista } from './level';
// Ferramentas de desenvolvimento. Só carregam com ?dev (painel) ou ?dev=play (playground); o jogador nunca baixa este arquivo.
const MOVES: Record<string, { fase: Pista | string; estagio: number; bot?: Partial<Game['botT']> }> = {
  Corrida: { fase: '6000', estagio: 0 }, 'Speed Vault': { fase: '420 h 420 h 420', estagio: 1, bot: { h: .2 } }, 'Kong Vault': { fase: '420 k 460 k 460', estagio: 2 }, 'Lazy Vault': { fase: '420 h 420 h 420', estagio: 0 },
  'Dash Vault': { fase: '420 t 420 t 420', estagio: 3 }, 'Wall Run': { fase: '460 w170 460 w130 460', estagio: 2 }, 'Wall Climb': { fase: '460 w170 460 w130 460', estagio: 0, bot: { w: .42 } }, 'Front Flip': { fase: '460 g170 460 g190 460', estagio: 3 },
  'Precision Jump': { fase: '460 g160 190 g160 190 g150 460', estagio: 1 }, 'Safety Roll': { fase: '460 d190 480 d240 480', estagio: 1 }, Slide: { fase: '420 b 420 b 420', estagio: 1 }, 'Salto simples': { fase: '460 g150 460 g150 460', estagio: 0 },
  'Bater na parede': { fase: '420 w140 700', estagio: 1, bot: { w: -1 } }, 'Cair no buraco': { fase: '420 g170 700', estagio: 1, bot: { g: -1 } },
  Batidas: { fase: '420 h 620 t 620 k 620 b 620 d200 700', estagio: 1, bot: { h: -1, b: -1 } },
  Erros: { fase: '420 h 520 b 520 w120 620 d180 620', estagio: 3, bot: { h: -1, b: -1, w: -1 } }, 'Tudo seguido': { fase: '400 h 330 k 330 b 330 g160 190 g160 400 w150 330 t 330 d200 400 g190 400', estagio: 4 },
};
for (const [id, t] of Object.entries(TRECHOS)) MOVES[`Trecho: ${t.nome}`] = { fase: expande(`500 @${id}*2 600`), estagio: 1 };
const FEITAS = todasAsFases().then(l => { for (const f of l) MOVES[`Fase: ${f.nome}`] = { fase: pista(f), estagio: 0 }; });
export async function open(api: Api, play: boolean) {
  await FEITAS;
  const box = document.createElement('div'); box.style.cssText = 'position:absolute;left:8px;bottom:8px;z-index:9;font:12px/1.35 ui-monospace,monospace;color:#fff;background:rgba(20,20,26,.82);padding:6px 9px;border-radius:8px;white-space:pre;pointer-events:none'; document.getElementById('stage')!.append(box);
  const H = 120, raws = new Float32Array(H), cpus = new Float32Array(H); let i = 0, n = 0;
  const c = { move: 'Corrida', stage: 0, scale: 1, paused: false, bones: play, caixas: false, janelas: false, fps: 0, vel: 0, folga: -1 }; let owed = 0;
  const load = () => { const m = MOVES[c.move], g = new Game(true, false, m.fase); Object.assign(g.botT, m.bot); api.start(g); g.era.hold = c.folga; if (c.folga >= 0) g.era.gap = g.era.dist = c.folga; api.begin('lab'); lockFlow(g); };
  const lockFlow = (g: Game) => { const f = g.flow; f.update = () => { f.stage = c.stage; const v = c.vel ? c.vel / 335 : STAGES[c.stage].vel; f.mult += (v - f.mult) * .02; }; f.stage = c.stage; f.mult = STAGES[c.stage].vel; };
  if (play) {
    const ui = document.createElement('div'); ui.style.cssText = 'position:absolute;right:6px;top:6px;z-index:9;width:190px;display:grid;gap:3px;font:13px system-ui;background:rgba(255,253,246,.93);border:2px solid #1c1c22;border-radius:8px;padding:7px';
    const sel = (label: string, opts: [string, string][], on: (v: string) => void, val = opts[0][0]) => { const l = document.createElement('label'), s = document.createElement('select'); l.textContent = label; l.style.cssText = 'display:grid;grid-template-columns:76px 1fr;align-items:center'; s.style.cssText = 'font:13px system-ui;height:24px;min-width:0'; for (const [v, t] of opts) s.add(new Option(t, v)); s.value = val; s.onchange = () => on(s.value); l.append(s); ui.append(l); return s; };
    const btn = (t: string, on: (b: HTMLButtonElement) => void) => { const b = document.createElement('button'); b.textContent = t; b.style.cssText = 'font:13px system-ui;padding:4px;border-width:2px;border-radius:6px'; b.onclick = () => on(b); ui.append(b); return b; };
    let st: HTMLSelectElement;
    sel('Manobra', Object.keys(MOVES).map(k => [k, k]), v => { c.move = v; c.stage = MOVES[v].estagio; st.value = String(c.stage); load(); });
    st = sel('Flow', STAGES.map((s, k) => [String(k), s.nome]), v => { c.stage = +v; });
    sel('Velocidade', [['0', 'do Flow'], ...[120, 200, 260, 335, 385, 452, 520].map(v => [String(v), v + ' px/s'] as [string, string])], v => { c.vel = +v; });
    sel('Tempo', [['1', 'normal'], ['.5', '1/2'], ['.25', '1/4'], ['.1', '1/10']], v => { c.scale = +v; });
    sel('Quadros', [['0', 'da tela'], ['30', '30 fps'], ['45', '45 fps'], ['60', '60 fps'], ['120', '120 fps'], ['-1', 'irregular']], v => { c.fps = +v; });
    sel('Borracha', [['-1', 'automática'], ['440', 'Seguro'], ['270', 'Atenção'], ['150', 'Perigo'], ['50', 'Crítico']], v => { c.folga = api.game.era.hold = +v; });
    btn('Derrota', () => { if (!api.game.over) api.game.lose(); });
    btn('Pausar', b => { c.paused = !c.paused; b.textContent = c.paused ? 'Continuar' : 'Pausar'; }); btn('Avançar 1 quadro', () => { c.paused = true; one(1 / 60); }); btn('Ossos e apoios', () => { c.bones = !c.bones; }); btn('Colisões', () => { c.caixas = !c.caixas; }); btn('Janelas de precisão', () => { c.janelas = !c.janelas; }); btn('Recomeçar', load);
    document.getElementById('stage')!.append(ui);
  }
  const one = (dt: number, agora = 0) => { api.tick(dt * c.scale, c.scale === 1 ? agora : 0); if (play && api.game.over && (api.game.over === 'win' || api.game.overT > 2.6)) load(); };
  let started = !play;
  const step = (dt: number, agora = 0) => {
    if (!started) { api.tick(dt); if (api.mode === 'menu') { started = true; load(); } return; }
    if (!c.paused) { if (c.fps) { owed += dt; const want = c.fps < 0 ? (Math.random() < .15 ? .05 : 1 / 60) : 1 / c.fps; if (owed >= want * .98) { const d = c.fps > 0 && want < dt ? want : owed; for (let k = 0; k < Math.max(1, Math.round(owed / d)); k++) one(d); owed = 0; } } else one(dt, agora); } else api.tick(0);
    if (c.bones) bones(); if (c.caixas || c.janelas) mapa((document.getElementById('c') as HTMLCanvasElement).getContext('2d')!, api.game, c.caixas, c.janelas);
  };
  function bones() {
    const r = api.rig, g = (document.getElementById('c') as HTMLCanvasElement).getContext('2d')!; const line = (a: Pt[], cor: string) => { g.strokeStyle = cor; g.lineWidth = 1.6; g.beginPath(); a.forEach((q, k) => g[k ? 'lineTo' : 'moveTo'](q.x, -q.y)); g.stroke(); g.fillStyle = cor; for (const q of a) { g.beginPath(); g.arc(q.x, -q.y, 2.2, 0, 7); g.fill(); } };
    line(r.armB, '#7aa7ff'); line(r.legB, '#7aa7ff'); line([r.hip, r.mid, r.neck, r.head], '#ffd23f'); line(r.legF, '#ff6b5e'); line(r.armF, '#ff6b5e');
    for (const q of r.pins) if (q.w > .02) { g.strokeStyle = '#19c37d'; g.lineWidth = 2; g.beginPath(); g.arc(q.x, -q.y, 3 + 5 * q.w, 0, 7); g.stroke(); }
  }
  const probe = (raw: number, cpu: number) => {
    raws[i] = raw * 1000; cpus[i] = cpu; i = (i + 1) % H; if (++n % 15) return;
    const k = Math.min(n, H), s = Array.from(raws.subarray(0, k)).sort((a, b) => a - b), avg = s.reduce((a, b) => a + b, 0) / k, cm = cpus.subarray(0, k).reduce((a, b) => a + b, 0) / k, g = api.game, late = s.filter(v => v > s[k >> 1] * 1.6).length;
    box.textContent = `FPS ${(1000 / avg).toFixed(0)}   pior ${s[k - 1].toFixed(1)} ms   atrasados ${late}/${k}\nintervalo ${s[k >> 1].toFixed(1)} ms   CPU ${cm.toFixed(2)} ms\nvelocidade ${g.p.speed.toFixed(0)}   ${g.p.st} (${g.p.move})\nFlow ${STAGES[g.flow.stage].nome}  x${g.combo}\nborracha ${FASES[g.era.fase]} (${g.era.modo})   folga ${g.era.gap.toFixed(0)}   perigo ${(g.era.danger * 100).toFixed(0)}%\npartículas ${g.alive}   gráficos ${['alto', 'médio', 'baixo'][api.view.nivel]}`;
  };
  return { step, probe };
}
