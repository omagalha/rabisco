// Som: efeitos em amostras WAV (public/sfx) e trilha gerada por código, cada um com seu volume.
let abafa: BiquadFilterNode, ac: AudioContext | null = null, fx: GainNode, bus: DynamicsCompressorNode, mus: GainNode, noise: AudioBuffer, step = 0, nextT = 0;
const vol = { musica: .28, efeitos: .43 };
// Ganho de cada amostra e intervalo mínimo, em segundos, entre duas iguais. 'achievement' está na pasta, reservado para as conquistas.
const MIX = {
  footstep_01: [.5, .05], footstep_02: [.47, .05], footstep_03: [.39, .05], jump: [.42, .1], land_soft: [.42, .1], land_heavy: [.72, .15], front_flip: [.55, .2],
  vault: [.55, .15], wall_run: [.6, .2], wall_climb: [.6, .2], slide: [.6, .15], roll: [.52, .2], wall_hit: [.8, .2], obstacle_hit: [.7, .12], stumble: [.42, .25], fall: [.62, .3],
  perfect: [.42, .08], flow_ritmo: [.55, .3], flow_impulso: [.55, .3], flow_ativo: [.55, .3], flow_max: [.68, .5], combo_break: [.48, .3],
  eraser_chase: [1, 0], eraser_rub: [1, .5], eraser_near: [.5, .8], player_erased: [.72, 1], defeat: [.46, 1], victory: [.62, 1],
  ui_click: [.7, .04], ui_confirm: [.62, .08], ui_back: [.75, .08], page_turn: [.6, .15],
} satisfies Record<string, [number, number]>;
export type Som = keyof typeof MIX;
const buf = new Map<Som, AudioBuffer>(), ultimo = new Map<Som, number>(), VOZES = 14; let vozes = 0, toque = -1e9;

// Baixa e decodifica uma vez só, ainda no carregamento. Se algo falhar, o jogo segue sem aquele som.
const W = window as unknown as { webkitAudioContext?: typeof AudioContext; webkitOfflineAudioContext?: typeof OfflineAudioContext };
export function carregar() {
  const Off = window.OfflineAudioContext ?? W.webkitOfflineAudioContext; if (!Off) return; const dec = new Off(1, 1, 48000);
  for (const n of Object.keys(MIX) as Som[]) void fetch(`sfx/${n}.wav`).then(r => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); })
    .then(b => new Promise<AudioBuffer>((ok, no) => { void dec.decodeAudioData(b, ok, no); })).then(b => { buf.set(n, b); })
    .catch(e => { if (/[?&](dev|test)/.test(location.search)) console.warn('som não carregou:', n, e); });
}
// O navegador só libera som depois de um toque. No iPhone, uma ligação ou troca de app interrompe o áudio: o próximo toque religa.
export function unlock() {
  if (!ac) {
    const Ctx = window.AudioContext ?? W.webkitAudioContext; if (!Ctx) return;
    ac = new Ctx({ latencyHint: 'interactive' }); fx = ac.createGain(); mus = ac.createGain(); fx.connect(ac.destination); abafa = ac.createBiquadFilter(); abafa.type = 'lowpass'; abafa.frequency.value = 18000; mus.connect(abafa).connect(ac.destination); // com ela perto, a trilha fica abafada
    bus = ac.createDynamicsCompressor(); bus.threshold.value = -9; bus.knee.value = 6; bus.ratio.value = 12; bus.attack.value = .002; bus.release.value = .12; bus.connect(fx); // segura a soma quando vários sons coincidem
    noise = ac.createBuffer(1, ac.sampleRate * .5, ac.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; apply();
  }
  if (ac.state !== 'running' && !document.hidden) { toque = performance.now(); void ac.resume().catch(() => null); }
}
const pronto = () => !!ac && (ac.state === 'running' || performance.now() - toque < 250); // o primeiro toque já sai com som, enquanto o áudio acorda
for (const e of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, unlock, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) { corta(); void ac.suspend().catch(() => null); } else void ac.resume().catch(() => null); });
function apply() { if (ac) { mus.gain.cancelScheduledValues(0); mus.gain.value = vol.musica; fx.gain.value = vol.efeitos; } }
// Volumes de 0 a 5
export function setVolume(musica: number, efeitos: number) { vol.musica = .6 * (musica / 5) ** 1.5; vol.efeitos = .6 * (efeitos / 5) ** 1.5; apply(); }

interface Voz { s: AudioBufferSourceNode; g: GainNode }
function tocar(n: Som, ganho = 1, tom = 1, espera = 0): Voz | null {
  const b = buf.get(n); if (!ac || !b || !pronto() || !vol.efeitos) return null;
  const t = ac.currentTime + espera, [base, folga] = MIX[n]; if (t - (ultimo.get(n) ?? -9) < folga || vozes >= VOZES) return null; ultimo.set(n, t);
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = tom; g.gain.value = base * ganho; s.connect(g).connect(bus);
  vozes++; s.onended = () => { vozes--; g.disconnect(); }; s.start(espera ? t : 0); return { s, g };
}
function solta(v: Voz | null, d: number) { if (!v || !ac) return; const t = ac.currentTime; v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(v.g.gain.value, t); v.g.gain.linearRampToValueAtTime(0, t + d); try { v.s.stop(t + d + .02); } catch { /* já terminou */ } }

let passo = 0, chaoT = -9, fim: Voz | null = null, laco: Voz | null = null;
const PASSOS = ['footstep_01', 'footstep_02', 'footstep_03'] as const, FLOW = ['flow_ritmo', 'flow_impulso', 'flow_ativo', 'flow_max'] as const;
const agora = () => ac?.currentTime ?? 0;
function grave(de: number, ate: number, d: number, v: number, espera = 0) { if (!ac || !pronto() || !vol.efeitos) return; const t = ac.currentTime + espera, o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(de, t); o.frequency.exponentialRampToValueAtTime(ate, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(bus); o.start(t); o.stop(t + d + .02); o.onended = () => g.disconnect(); }
function chiado(de: number, ate: number, d: number, v: number) { if (!ac || !pronto() || !vol.efeitos) return; const t = ac.currentTime, s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; q.type = 'bandpass'; q.Q.value = 1.1; q.frequency.setValueAtTime(de, t); q.frequency.exponentialRampToValueAtTime(ate, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .03); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(q).connect(g).connect(bus); s.start(t); s.stop(t + d + .02); s.onended = () => g.disconnect(); }
// Um evento do jogo, um som
export const sfx = {
  ui: (n: 'ui_click' | 'ui_confirm' | 'ui_back' | 'page_turn') => { tocar(n); },
  pagina: () => { tocar('page_turn', .7); },
  passo: (v: number) => { if (agora() - chaoT < .09) return; tocar(PASSOS[passo++ % 3], .8 + .3 * v, .97 + Math.random() * .06); }, // logo após pousar, o pouso já é o passo
  pulo: (baixo: boolean) => { tocar('jump', baixo ? .7 : 1); },
  mortal: () => { tocar('front_flip'); },
  pouso: (impacto: number) => { chaoT = agora(); if (impacto > 650) tocar('land_heavy', .75); else tocar('land_soft', Math.max(.55, Math.min(1.1, impacto / 620))); },
  mover: (n: 'vault' | 'wall_run' | 'wall_climb' | 'slide' | 'roll') => { chaoT = agora(); tocar(n); },
  batida: (n: 'parede' | 'obstaculo' | 'queda' | 'buraco') => {
    chaoT = agora(); if (n === 'buraco') { fim = tocar('fall'); return; } if (n === 'parede') { tocar('wall_hit'); return; }
    if (n === 'queda') tocar('land_heavy'); else tocar('obstacle_hit'); tocar('stumble', 1, 1, .13); // primeiro a pancada, depois os pés se atrapalhando
  },
  perdeu: () => { tocar('combo_break', 1, 1, .07); },
  perfeito: (combo: number, forca = 1) => { tocar('perfect', forca, (forca < .6 ? .89 : 1) + .012 * Math.min(combo, 14)); }, // ÓTIMO soa mais baixo e mais grave
  maximo: () => { // acorde que sobe em quatro notas, com a trilha abrindo espaço por um instante
    if (!ac || !pronto() || !vol.efeitos) return; const t = ac.currentTime; mus.gain.cancelScheduledValues(t); mus.gain.setValueAtTime(vol.musica * .35, t); mus.gain.linearRampToValueAtTime(vol.musica, t + .9);
    [0, 7, 12, 15].forEach((n, i) => { const o = ac!.createOscillator(), g = ac!.createGain(), h = t + .05 + i * .07; o.type = 'triangle'; o.frequency.value = 440 * 2 ** (n / 12); g.gain.setValueAtTime(0, h); g.gain.linearRampToValueAtTime(.13, h + .012); g.gain.exponentialRampToValueAtTime(.001, h + .75); o.connect(g).connect(bus); o.start(h); o.stop(h + .8); o.onended = () => g.disconnect(); });
  },
  flow: (s: number) => { tocar(FLOW[s - 1]); },
  esfrega: (perigo: number) => { tocar('eraser_rub', .12 + .3 * perigo, .96 + Math.random() * .1); },
  // Feitos por código: respiração antes do bote, a pancada no papel, a fuga e o coração
  arma: () => { chiado(500, 2600, .5, .12); grave(70, 96, .5, .3); },
  pancada: (f: number) => { grave(150, 38, .26, .3 + .6 * f); chiado(1600, 500, .16, .1 + .3 * f); },
  escapou: () => { chiado(900, 5200, .22, .34); if (!ac || !pronto() || !vol.efeitos) return; const t = ac.currentTime; [0, 5, 12].forEach((n, i) => { const o = ac!.createOscillator(), g = ac!.createGain(), h = t + .2 + i * .06; o.type = 'triangle'; o.frequency.value = 523 * 2 ** (n / 12); g.gain.setValueAtTime(0, h); g.gain.linearRampToValueAtTime(.16, h + .01); g.gain.exponentialRampToValueAtTime(.001, h + .5); o.connect(g).connect(bus); o.start(h); o.stop(h + .55); o.onended = () => g.disconnect(); }); },
  coracao: (f: number) => { grave(78, 44, .13, .5 * f); grave(66, 40, .12, .34 * f, .15); },
  mola: () => { if (!ac || !pronto() || !vol.efeitos) return; const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(), v = ac.createOscillator(), p = ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(620, t + .34); v.frequency.value = 27; p.gain.setValueAtTime(70, t); p.gain.linearRampToValueAtTime(8, t + .4); v.connect(p).connect(o.frequency); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.3, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + .46); o.connect(g).connect(bus); o.start(t); v.start(t); o.stop(t + .5); v.stop(t + .5); o.onended = () => g.disconnect(); },
  dobra: () => { chiado(700, 3400, .2, .3); grave(120, 240, .18, .2); },
  rasga: () => { chiado(2600 + 1800 * Math.random(), 900 + 600 * Math.random(), .09, .16); },
  rola: (perto: number) => { grave(190, 120, .06, .1 + .2 * perto); },
  regua: () => { chiado(1500, 700, .07, .16); grave(240, 170, .05, .1); },
  perto: () => { tocar('eraser_near'); },
  apagado: () => { fim = tocar('player_erased'); },
  derrota: () => { solta(fim, .08); fim = tocar('defeat'); },
  recomeca: () => { solta(fim, .15); fim = null; }, // nova corrida não começa com o fim da anterior tocando
  vitoria: () => { tocar('victory'); },
};
// Perseguição: um único laço, que sobe e desce com a proximidade. Negativo = parar.
export function perseguir(perigo: number) {
  if (ac) abafa.frequency.setTargetAtTime(perigo > .55 ? 18000 * (1 - (perigo - .55) / .45) ** 2 + 750 : 18000, ac.currentTime, .2);
  if (perigo < 0) { solta(laco, .12); laco = null; return; } if (!ac || ac.state !== 'running') return;
  if (!laco) { const b = buf.get('eraser_chase'); if (!b) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; s.connect(g).connect(bus); s.start(); s.onended = () => g.disconnect(); laco = { s, g }; }
  laco.g.gain.setTargetAtTime(.035 + .3 * perigo ** 1.4, ac.currentTime, .12);
}
function corta() { for (const v of [laco, fim]) if (v) { try { v.s.stop(); } catch { /* já terminou */ } } laco = fim = null; }

// ——— Trilha ———
function env(v: number, t: number, d: number) { const g = ac!.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); g.connect(mus); return g; }
function tone(f: number, d: number, v: number, type: OscillatorType = 'triangle', to = f, t = ac?.currentTime ?? 0) {
  if (!ac) return; const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + d);
  o.connect(env(v, t, d)); o.start(t); o.stop(t + d);
}
function hiss(f: number, d: number, v: number, t = ac?.currentTime ?? 0) {
  if (!ac) return; const s = ac.createBufferSource(), q = ac.createBiquadFilter(); s.buffer = noise; q.type = 'bandpass'; q.frequency.value = f; q.Q.value = .8;
  s.connect(q).connect(env(v, t, d)); s.start(t); s.stop(t + d);
}
const SCALE = [0, 3, 5, 7, 10];
// Trilha gerada: ganha camadas conforme o fluxo sobe.
export function music(flow: number, playing: boolean) {
  if (!ac || !playing) { nextT = 0; return; }
  if (nextT < ac.currentTime - .3) nextT = ac.currentTime + .05;
  while (nextT < ac.currentTime + .12) {
    const s = step % 16, bass = [0, 0, 3, 5][Math.floor(step / 16) % 4];
    if (s % 4 === 0) tone(120, .16, .55, 'sine', 42, nextT);
    if (flow > .08 && s % 4 === 2) hiss(7000, .05, .1 + .1 * flow, nextT);           // Ritmo: chimbal
    if (s % 8 === 0 || s === 6 || (flow > .36 && s % 2 === 0)) tone(55 * 2 ** (bass / 12), .18, .24, 'triangle', undefined, nextT);
    if (flow > .3 && s % 8 === 4) hiss(1800, .12, .2 + .2 * flow, nextT);            // Impulso: caixa e baixo corrido
    if (flow > .6 && s % 2 === 1)                                                   // Flow: arpejo
      tone(440 * 2 ** ((bass + SCALE[(step * 3) % 5]) / 12), .1, .07, 'square', undefined, nextT);
    if (flow > .93) { if (s % 2) hiss(9000, .03, .1, nextT); if (s % 4 === 0) tone(880 * 2 ** ((bass + SCALE[(step >> 2) % 5]) / 12), .22, .09, 'triangle', undefined, nextT); } // Flow Máximo: melodia por cima
    step++; nextT += 60 / (124 + 16 * flow) / 4;
  }
}
