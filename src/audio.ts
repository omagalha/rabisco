// Som: efeitos em amostras WAV (public/sfx) e trilha gerada por código, cada um com seu volume.
let abafa: BiquadFilterNode, ac: AudioContext | null = null, fx: GainNode, bus: DynamicsCompressorNode, mus: GainNode, noise: AudioBuffer, step = 0, nextT = 0;
const vol = { musica: .28, efeitos: .43 };
// Ganho de cada amostra e intervalo mínimo, em segundos, entre duas iguais.
const MIX = {
  footstep_01: [.5, .05], footstep_02: [.47, .05], footstep_03: [.39, .05], jump: [.42, .1], land_soft: [.42, .1], land_heavy: [.72, .15], front_flip: [.55, .2],
  vault: [.55, .15], wall_run: [.6, .2], wall_climb: [.6, .2], slide: [.6, .15], roll: [.52, .2], wall_hit: [.8, .2], obstacle_hit: [.7, .12], stumble: [.42, .25], fall: [.62, .3],
  perfect: [.42, .08], flow_ritmo: [.55, .3], flow_impulso: [.55, .3], flow_ativo: [.55, .3], flow_max: [.68, .5], combo_break: [.48, .3],
  eraser_chase: [1, 0], eraser_rub: [1, .5], eraser_near: [.5, .8], player_erased: [.72, 1], defeat: [.46, 1], victory: [.62, 1],
  achievement: [.42, .4],
  ui_click: [.7, .04], ui_confirm: [.62, .08], ui_back: [.75, .08], page_turn: [.6, .15],
  // Supercorrida: gravações que ainda vão chegar (docs/etapa-22-supercorrida.md). Até lá, cada uma tem um som feito por código
  sprint_ready: [.6, .3], sprint_boost: [.5, .04], sprint_max: [.66, .5], long_leap: [.72, .3], long_leap_air: [.4, .3], long_leap_land: [.8, .3], sprint_fail: [.7, .5],
  // Pacote V3: as peças e os mundos dos Cadernos 2 e 3
  mola_comprime: [.32, .1], mola_solta_01: [.4, .1], mola_solta_02: [.42, .1], pagina_dobra_01: [.52, .15], pagina_dobra_02: [.66, .15], regua_desliza: [.32, .1], regua_para: [.55, .1], lapis_rola: [.5, 0],
  impacto_tecnico: [.46, .08], impacto_gibi_01: [.4, .08], impacto_gibi_02: [.39, .08], impacto_gibi_03: [.38, .08], virada_prancha: [.33, .15], virada_quadro: [.44, .15], fim_prancha: [.5, 1], fim_gibi: [.8, 1],
  virada_dobra: [.42, .15], impacto_dobra: [.4, .08], fim_dobras: [.6, 1], virada_rasgo: [.46, .15], impacto_rasgo: [.4, .08], fim_rasgada: [.7, 1],
  // Pacote V4: Salto entre Paredes, grampo e descida (docs/sons-v4.md)
  tictac_apoio_01: [.5, .06], tictac_apoio_02: [.55, .06], tictac_impulso_01: [.44, .06], tictac_impulso_02: [.37, .06], tictac_escorrega: [.4, .2],
  grampo_agarra_01: [.42, .15], grampo_agarra_02: [.42, .15], grampo_solta_01: [.34, .15], grampo_solta_02: [.35, .15], descida_impulso: [.5, .2], descida_grafite_loop: [.34, 0],
  // Pacote V5: virada, acerto e final dos Cadernos 6 e 7
  virada_impossivel: [.32, .15], virada_margens: [.38, .15], impacto_impossivel: [.5, .08], impacto_margens: [.5, .08], fim_impossivel: [.5, 1], fim_margens: [.58, 1],
  // História (etapa 24): gravações por fazer, com som provisório por código. Lista em docs/etapa-24-roteiro-e-sons.md
  pencil_creation: [.5, .2], rabisco_awakening: [.6, .5], drawer_presence: [.6, .5], eraser_reveal: [.8, .5], dialogue_ink: [.3, .04], mystery_discovery: [.5, .4], chapter_reveal: [.6, .5], story_transition: [.5, .3],
} satisfies Record<string, [number, number]>;
export type Som = keyof typeof MIX;
// Acerto das pontas de cada amostra nova, em segundos: [onde começa a tocar, quanto leva para sumir no fim]. Os arquivos ficam como vieram.
// A página dobrada demora a estalar: começar depois faz o estalo cair junto com o salto. Quem não está aqui toca inteira, como sempre
const PONTAS: Partial<Record<Som, [number, number]>> = {
  mola_comprime: [0, .014], mola_solta_01: [0, .03], mola_solta_02: [0, .03], pagina_dobra_01: [.075, .01], pagina_dobra_02: [.1, .01], regua_desliza: [0, .035], regua_para: [0, .01],
  impacto_tecnico: [0, .01], impacto_gibi_01: [0, .012], impacto_gibi_02: [0, .02], impacto_gibi_03: [0, .02], virada_prancha: [0, .01], virada_quadro: [0, .02], fim_prancha: [0, .05], fim_gibi: [0, .01],
};
// Pacote V4. O escorregão acaba cortado no arquivo: some em 30 ms de relógio (24 ms de gravação, porque toca a 0,8 da velocidade)
const ESCORREGA = .8, SOME = .03;
Object.assign(PONTAS, { tictac_apoio_01: [0, .005], tictac_apoio_02: [0, .005], tictac_impulso_01: [0, .005], tictac_impulso_02: [0, .005], tictac_escorrega: [0, SOME * ESCORREGA], grampo_agarra_01: [0, .005], grampo_agarra_02: [0, .005], grampo_solta_01: [0, .012], grampo_solta_02: [0, .008], descida_impulso: [0, .01], virada_impossivel: [0, .01], virada_margens: [.05, .01], impacto_impossivel: [0, .012], impacto_margens: [0, .01], fim_impossivel: [0, .05], fim_margens: [0, .45] }); // o final das Margens acaba cortado: some aos poucos
const EMENDA = .02; // o laço do lápis: o fim se mistura ao começo. O lápis bate a cada 75,5 ms e o arquivo tem 850: tirando 20, cada volta dá 11 batidas exatas e o ritmo não tropeça
// Só baixam para quem vai usar. 1 = Caderno 2, 2 = Caderno 3, 0 = os dois (modo sem fim e laboratório)
const PAREDE = ['tictac_apoio_01', 'tictac_apoio_02', 'tictac_impulso_01', 'tictac_impulso_02', 'tictac_escorrega'] as const, GRAMPO = ['grampo_agarra_01', 'grampo_agarra_02', 'grampo_solta_01', 'grampo_solta_02'] as const, DESCIDA = ['descida_impulso', 'descida_grafite_loop'] as const;
const MANOBRAS: readonly Som[] = [...PAREDE, ...GRAMPO, ...DESCIDA], PECAS: readonly Som[] = ['mola_comprime', 'mola_solta_01', 'mola_solta_02', 'lapis_rola', 'regua_desliza', 'regua_para']; // os Cadernos 6 e 7 também têm mola, régua e lápis
const IMPOSSIVEL: readonly Som[] = ['virada_impossivel', 'impacto_impossivel'], MARGENS: readonly Som[] = ['virada_margens', 'impacto_margens'];
const PACOTES: readonly (readonly Som[])[] = [[], ['mola_comprime', 'mola_solta_01', 'mola_solta_02', 'pagina_dobra_01', 'pagina_dobra_02', 'impacto_tecnico', 'virada_prancha', 'fim_prancha'], ['lapis_rola', 'regua_desliza', 'regua_para', 'impacto_gibi_01', 'impacto_gibi_02', 'impacto_gibi_03', 'virada_quadro', 'fim_gibi'],
  ['mola_comprime', 'mola_solta_01', 'mola_solta_02', 'pagina_dobra_01', 'pagina_dobra_02', 'lapis_rola', 'regua_desliza', 'regua_para'], ['mola_comprime', 'mola_solta_01', 'mola_solta_02', 'pagina_dobra_01', 'pagina_dobra_02', 'lapis_rola', 'regua_desliza', 'regua_para']];
// Efeitos próprios dos Cadernos 4 e 5: hoje nascem por código (veja sfx.pagina, perfeito e conclusao). Chegou o arquivo? Escreva o nome em MUNDOS_PRONTOS e ele toca no lugar
const DOS_MUNDOS: readonly Som[] = ['virada_dobra', 'impacto_dobra', 'fim_dobras', 'virada_rasgo', 'impacto_rasgo', 'fim_rasgada'], MUNDOS_PRONTOS: readonly Som[] = [];
// Os arquivos da Supercorrida que já existem em public/sfx. Chegou um? Escreva o nome aqui, e ele passa a tocar no lugar do som provisório
const CORRIDA: readonly Som[] = ['sprint_ready', 'sprint_boost', 'sprint_max', 'long_leap', 'long_leap_air', 'long_leap_land', 'sprint_fail'], CORRIDA_PRONTOS: readonly Som[] = [];
// Sons da história. Chegou um arquivo em public/sfx? Escreva o nome em HISTORIA_PRONTOS e ele toca no lugar do provisório
const DA_HISTORIA = ['pencil_creation', 'rabisco_awakening', 'drawer_presence', 'eraser_reveal', 'dialogue_ink', 'mystery_discovery', 'chapter_reveal', 'story_transition'] as const, HISTORIA_PRONTOS: readonly Som[] = [];
export type SomDaHistoria = typeof DA_HISTORIA[number] | 'eraser_rub' | 'page_fold';
const pedidos = new Set<Som>();
const buf = new Map<Som, AudioBuffer>(), ultimo = new Map<Som, number>(), VOZES = 14; let vozes = 0, toque = -1e9;

// Baixa e decodifica uma vez só, ainda no carregamento. Se algo falhar, o jogo segue sem aquele som.
const W = window as unknown as { webkitAudioContext?: typeof AudioContext; webkitOfflineAudioContext?: typeof OfflineAudioContext };
export function carregar() {
  const novos = new Set([...PACOTES.flat(), ...MANOBRAS, ...IMPOSSIVEL, ...MARGENS, 'fim_impossivel', 'fim_margens', ...CORRIDA, ...DOS_MUNDOS, ...DA_HISTORIA]); baixa((Object.keys(MIX) as Som[]).filter(n => !novos.has(n)));
}
export function trazer(mundo: 0 | 1 | 2 | 3 | 4 | 5 | 6) { baixa(mundo ? mundo > 2 ? [...PACOTES[mundo] ?? [...PECAS, ...MANOBRAS, ...(mundo === 5 ? [...IMPOSSIVEL, 'fim_impossivel' as const] : [...MARGENS, 'fim_margens' as const])], ...CORRIDA_PRONTOS, ...MUNDOS_PRONTOS] : PACOTES[mundo] : [...PACOTES.flat(), ...CORRIDA_PRONTOS, ...MUNDOS_PRONTOS]); } // pode chamar quantas vezes quiser: cada arquivo é pedido uma vez, e de novo só se falhou
export function trazManobras() { baixa([...MANOBRAS, ...IMPOSSIVEL, ...MARGENS]); } // modo sem fim e laboratório. Os Cadernos 6 e 7 já pedem os deles em trazer
export function trazHistoria() { baixa(HISTORIA_PRONTOS); }
function baixa(l: readonly Som[]) {
  const nomes = [...new Set(l)].filter(n => !pedidos.has(n)), Off = window.OfflineAudioContext ?? W.webkitOfflineAudioContext; if (!Off || !nomes.length) return; const dec = new Off(1, 1, 48000);
  for (const n of nomes) { pedidos.add(n); void fetch(`sfx/${n}.wav`).then(r => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); })
    .then(b => new Promise<AudioBuffer>((ok, no) => { void dec.decodeAudioData(b, ok, no); })).then(b => { apara(n, b); buf.set(n, b); })
    .catch(e => { pedidos.delete(n); if (/[?&](dev|test)/.test(location.search)) console.warn('som não carregou:', n, e); }); }
}
// Tira os estalos: entrada e saída suaves, curtas o bastante para não amolecer o golpe
function apara(n: Som, b: AudioBuffer) {
  const r = b.sampleRate, d = b.getChannelData(0), L = d.length;
  if (n === 'lapis_rola') { const c = Math.floor(EMENDA * r); for (let i = 0; i < c; i++) { const u = i / c * Math.PI / 2; d[i] = d[i] * Math.sin(u) + d[L - c + i] * Math.cos(u); } return; } // depois disso, o laço vai de 0 a L − c
  const p = PONTAS[n]; if (!p) return; const a = Math.floor(p[0] * r), e = Math.floor((p[0] ? .004 : .0005) * r), s = Math.floor(p[1] * r);
  for (let i = 0; i < e; i++) d[a + i] *= i / e; for (let i = 0; i < s; i++) d[L - 1 - i] *= .5 - .5 * Math.cos(Math.PI * i / s);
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
function tocar(n: Som, ganho = 1, tom = 1, espera = 0, de = PONTAS[n]?.[0] ?? 0): Voz | null { // de: em que ponto da gravação começa
  const b = buf.get(n); if (!ac || !b || !pronto() || !vol.efeitos) return null;
  const t = ac.currentTime + espera, [base, folga] = MIX[n]; if (t - (ultimo.get(n) ?? -9) < folga || vozes >= VOZES) return null; ultimo.set(n, t);
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = tom; g.gain.value = base * ganho; s.connect(g).connect(bus);
  vozes++; s.onended = () => { vozes--; g.disconnect(); }; s.start(espera ? t : 0, de); return { s, g };
}
// Variações do mesmo som em rodízio: nunca a mesma duas vezes seguidas. Devolve falso se nenhuma carregou, e aí quem chamou usa o som feito por código
const vez = new Map<Som, number>();
function roda(l: readonly Som[], ganho: number, tom: number): Voz | null | false { const q = l.filter(n => buf.has(n)); if (!q.length) return false; const i = (vez.get(l[0]) ?? Math.floor(Math.random() * q.length)) + 1; vez.set(l[0], i); return tocar(q[i % q.length], ganho, tom); }
function varia(l: readonly Som[], ganho = 1, tom = 1) { return roda(l, ganho, tom) !== false; }
function solta(v: Voz | null, d: number) { if (!v || !ac) return; const t = ac.currentTime; v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(v.g.gain.value, t); v.g.gain.linearRampToValueAtTime(0, t + d); try { v.s.stop(t + d + .02); } catch { /* já terminou */ } }

// Uma voz só para as três manobras: o som que chega encerra o anterior em 30 ms, e eles nunca se empilham
let manobra: Voz | null = null, escorrendo = false;
function faz(l: readonly Som[], ganho = 1, tom = 1) { const v = roda(l, ganho, tom); if (v === false) return false; if (v) { solta(manobra, SOME); manobra = v; escorrendo = false; const s = v.s, fim = s.onended; s.onended = e => { fim?.call(s, e); if (manobra === v) { manobra = null; escorrendo = false; } }; } return true; }
let papel: Voz | null = null; // o laço do grafite na descida
const quase = (k: number) => 1 + k * (Math.random() * 2 - 1);
let passo = 0, chaoT = -9, fim: Voz | null = null, laco: Voz | null = null, lapis: Voz | null = null, dono: unknown = null, rolaT = -9, final_: Voz | null = null;
const GIBI = ['impacto_gibi_01', 'impacto_gibi_02', 'impacto_gibi_03'] as const, SOLTA = ['mola_solta_01', 'mola_solta_02'] as const, DOBRA = ['pagina_dobra_01', 'pagina_dobra_02'] as const;
const PASSOS = ['footstep_01', 'footstep_02', 'footstep_03'] as const, FLOW = ['flow_ritmo', 'flow_impulso', 'flow_ativo', 'flow_max'] as const;
const agora = () => ac?.currentTime ?? 0;
function grave(de: number, ate: number, d: number, v: number, espera = 0) { if (!ac || !pronto() || !vol.efeitos) return; const t = ac.currentTime + espera, o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(de, t); o.frequency.exponentialRampToValueAtTime(ate, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(bus); o.start(t); o.stop(t + d + .02); o.onended = () => g.disconnect(); }
function chiado(de: number, ate: number, d: number, v: number, espera = 0) { if (!ac || !pronto() || !vol.efeitos) return; const t = ac.currentTime + espera, s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; q.type = 'bandpass'; q.Q.value = 1.1; q.frequency.setValueAtTime(de, t); q.frequency.exponentialRampToValueAtTime(ate, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .03); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(q).connect(g).connect(bus); s.start(t); s.stop(t + d + .02); s.onended = () => g.disconnect(); }
// Um evento do jogo, um som
export const sfx = {
  ui: (n: 'ui_click' | 'ui_confirm' | 'ui_back' | 'page_turn') => { tocar(n); },
  // Virada de página: a do mundo em que ele está entrando
  pagina: (mundo = 0) => {
    if (mundo === 3) { if (varia(['virada_dobra'])) return; if (!varia(DOBRA, .85, .94)) chiado(700, 3400, .2, .3); for (const e of [.13, .25]) { chiado(5200, 2600, .045, .2, e); grave(900, 420, .03, .07, e + .02); } return; } // a folha dobra e a tesoura corta duas vezes
    if (mundo === 4) { if (varia(['virada_rasgo'])) return; chiado(3200, 620, .42, .34); chiado(1900, 420, .3, .2, .12); grave(120, 44, .34, .3, .1); return; } // rasgo comprido, com o peso da folha por baixo
    if (mundo === 5 || mundo === 6) { if (varia([mundo === 5 ? 'virada_impossivel' : 'virada_margens'])) return; }
    if (mundo === 5) { for (const [i, f] of [523, 659, 494, 740].entries()) grave(f, f * 1.004, .13, .08, i * .06); chiado(1400, 4200, .2, .16); return; } // quatro notas que não chegam a lugar nenhum
    if (mundo === 6) { chiado(420, 1500, .5, .3); chiado(900, 300, .5, .2, .22); grave(196, 294, .34, .07, .08); return; } // o vento vira a folha do mapa
    if (!varia(mundo === 1 ? ['virada_prancha'] : mundo === 2 ? ['virada_quadro'] : [])) tocar('page_turn', .7); },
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
  // Nos Cadernos 2 e 3 o PERFEITO tem golpe próprio, no lugar do antigo e nunca junto. O ÓTIMO continua o de sempre
  perfeito: (combo: number, forca = 1, mundo = 0) => {
    if (mundo === 3) { if (varia(['impacto_dobra'], forca, 1 + .006 * Math.min(combo, 14))) return; chiado(2400, 6200, .07, .2 * forca); grave(520, 760, .06, .1 * forca); mundo = 0; } // vinco seco, por cima do acerto de sempre
    if (mundo === 4) { if (varia(['impacto_rasgo'], forca, 1 + .006 * Math.min(combo, 14))) return; chiado(1900, 560, .1, .22 * forca); grave(176, 74, .1, .24 * forca); mundo = 0; } // estalo de papel velho
    if (mundo === 5 || mundo === 6) { if (varia([mundo === 5 ? 'impacto_impossivel' : 'impacto_margens'], forca, 1 + .006 * Math.min(combo, 14))) return; }
    if (mundo === 5) { grave(880, 1318, .07, .1 * forca); grave(659, 659, .1, .07 * forca, .03); mundo = 0; } // um sino curto, de vidro
    if (mundo === 6) { chiado(700, 2600, .12, .2 * forca); grave(220, 330, .09, .13 * forca); mundo = 0; } // uma lufada
    if (mundo && varia(mundo === 1 ? ['impacto_tecnico'] : GIBI, forca, 1 + .006 * Math.min(combo, 14))) return; tocar('perfect', forca, (forca < .6 ? .89 : 1) + .012 * Math.min(combo, 14)); }, // ÓTIMO soa mais baixo e mais grave
  maximo: () => { // acorde que sobe em quatro notas, com a trilha abrindo espaço por um instante
    if (!ac || !pronto() || !vol.efeitos) return; const t = ac.currentTime; mus.gain.cancelScheduledValues(t); mus.gain.setValueAtTime(vol.musica * .35, t); mus.gain.linearRampToValueAtTime(vol.musica, t + .9);
    [0, 7, 12, 15].forEach((n, i) => { const o = ac!.createOscillator(), g = ac!.createGain(), h = t + .05 + i * .07; o.type = 'triangle'; o.frequency.value = 440 * 2 ** (n / 12); g.gain.setValueAtTime(0, h); g.gain.linearRampToValueAtTime(.13, h + .012); g.gain.exponentialRampToValueAtTime(.001, h + .75); o.connect(g).connect(bus); o.start(h); o.stop(h + .8); o.onended = () => g.disconnect(); });
  },
  flow: (s: number) => { tocar(FLOW[s - 1]); },
  esfrega: (perigo: number) => { tocar('eraser_rub', .12 + .3 * perigo, .96 + Math.random() * .1); },
  // Feitos por código: respiração antes do bote, a pancada no papel, a fuga e o coração
  arma: () => { chiado(500, 2600, .5, .12); grave(70, 96, .5, .3); },
  pancada: (f: number) => { grave(150, 38, .26, .3 + .6 * f); chiado(1600, 500, .16, .1 + .3 * f); },
  // Caminhos alternativos: o lápis passando a tinta no caminho escolhido, um fragmento achado e um caminho que se abre. Por código, como os outros à espera de arquivo
  escolheu: () => { chiado(1500, 3600, .16, .22); grave(330, 392, .12, .09, .05); },
  fragmento: () => { chiado(2600, 5200, .12, .16); for (const [i, f] of [659, 784, 988].entries()) grave(f, f * 1.003, .16, .09, i * .07); },
  segredo: () => { chiado(700, 2400, .5, .2); for (const [i, f] of [392, 370, 494].entries()) grave(f, f, .3, .07, i * .13); },
  escapou: () => { chiado(900, 5200, .22, .34); if (!ac || !pronto() || !vol.efeitos) return; const t = ac.currentTime; [0, 5, 12].forEach((n, i) => { const o = ac!.createOscillator(), g = ac!.createGain(), h = t + .2 + i * .06; o.type = 'triangle'; o.frequency.value = 523 * 2 ** (n / 12); g.gain.setValueAtTime(0, h); g.gain.linearRampToValueAtTime(.16, h + .01); g.gain.exponentialRampToValueAtTime(.001, h + .5); o.connect(g).connect(bus); o.start(h); o.stop(h + .55); o.onended = () => g.disconnect(); }); },
  coracao: (f: number) => { grave(78, 44, .13, .5 * f); grave(66, 40, .12, .34 * f, .15); },
  // Supercorrida. e = esforço, de 0 a 1: os impulsos sobem de tom conforme ele acelera
  corrida: {
    pronto: () => { if (varia(['sprint_ready'])) return; chiado(260, 1100, .32, .2); grave(82, 132, .3, .42); },
    impulso: (e: number) => { if (varia(['sprint_boost'], .8 + .3 * e, .9 + .3 * e)) return; chiado(800 + 1300 * e, 2400 + 2600 * e, .1, .15 + .12 * e); grave(105 + 85 * e, 62 + 30 * e, .085, .26 + .16 * e); },
    maximo: () => { if (varia(['sprint_max'])) return; chiado(1300, 6400, .34, .26); grave(110, 340, .3, .3); },
    salto: (e: number) => { if (varia(['long_leap'], .85 + .25 * e)) return; tocar('jump', 1.15, .84); chiado(420, 3200 + 1600 * e, .34, .24 + .14 * e); grave(150, 52, .2, .4); },
    ar: (dura: number) => { if (varia(['long_leap_air'])) return; chiado(1900, 520, Math.min(1.3, dura), .1); },
    pouso: (q: number) => { chaoT = agora(); if (varia(['long_leap_land'], .8 + .3 * q)) return; tocar('land_heavy', .9 + .25 * q, .92); grave(130, 34, .3, .3 + .4 * q); chiado(2200, 420, .22, .12 + .14 * q); },
    falha: () => { if (varia(['sprint_fail'])) return; grave(330, 58, .7, .3); chiado(1500, 260, .5, .12); },
  },
  comprime: () => { varia(['mola_comprime']); },
  mola: () => { if (varia(SOLTA, 1, .98 + Math.random() * .04)) return; if (!ac || !pronto() || !vol.efeitos) return; const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(), v = ac.createOscillator(), p = ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(620, t + .34); v.frequency.value = 27; p.gain.setValueAtTime(70, t); p.gain.linearRampToValueAtTime(8, t + .4); v.connect(p).connect(o.frequency); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.3, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + .46); o.connect(g).connect(bus); o.start(t); v.start(t); o.stop(t + .5); v.stop(t + .5); o.onended = () => g.disconnect(); },
  dobra: () => { if (varia(DOBRA)) return; chiado(700, 3400, .2, .3); grave(120, 240, .18, .2); },
  // Papel rasgado, regra 2. Provisórios por código: o estalo das fibras antes de ceder, e a folha inteira indo embora
  estala: (f: number) => { for (let i = 0, n = f > .8 ? 5 : 2; i < n; i++) chiado(3600 - 1400 * Math.random(), 1500, .03, .2 * f, i * (.02 + .03 * Math.random())); },
  rompe: () => { chiado(4200, 500, .42, .42); chiado(1900, 260, .6, .3, .06); grave(130, 44, .4, .34); for (let i = 0; i < 6; i++) chiado(3200 - 300 * i, 900, .05, .16, .1 + i * .07); },
  rasga: () => { chiado(2600 + 1800 * Math.random(), 900 + 600 * Math.random(), .09, .16); },
  regua: (dura: number) => { if (varia(['regua_desliza'], 1, Math.max(.8, Math.min(1.1, .32 / dura)))) return; chiado(1500, 700, .07, .16); grave(240, 170, .05, .1); },
  // Salto entre Paredes: dois toques alternados, que sobem um pouco de tom a cada apoio. Sem o arquivo, cada um tem o som por código de antes
  apoio: (n: number) => { chaoT = agora(); if (faz(['tictac_apoio_01', 'tictac_apoio_02'], 1, (.97 + .02 * Math.min(6, n)) * quase(.012))) return; tocar(n % 2 ? 'footstep_01' : 'footstep_02', 1, .84 + .05 * Math.min(6, n)); grave(150 + 22 * n, 70, .07, .2); }, empurra: (n: number, bem: boolean) => { if (faz(['tictac_impulso_01', 'tictac_impulso_02'], bem ? 1.1 : .8, (.97 + .02 * Math.min(6, n)) * quase(.012))) return; chiado(900 + 160 * n, 2600 + 260 * n, .12, bem ? .2 : .12); grave(120 + 20 * n, 240 + 34 * n, .09, bem ? .22 : .14); },
  // Os pés cedem: a raspada acompanha a escorregada e se cala em 30 ms quando ele empurra a tempo
  escorrega: () => { if (faz(['tictac_escorrega'], 1, ESCORREGA)) { escorrendo = !!manobra; return; } chiado(3000, 1200, .3, .12); },
  firmou: () => { if (escorrendo) solta(manobra, SOME); escorrendo = false; },
  // Grampo e descida
  grampo: () => { if (faz(['grampo_agarra_01', 'grampo_agarra_02'], 1, quase(.02))) return; if (!varia(['regua_para'], .8)) sfx.mover('wall_climb'); },
  solta: (bem: boolean) => { if (!faz(['grampo_solta_01', 'grampo_solta_02'], bem ? 1 : .7, quase(.02) * (bem ? 1 : .94))) sfx.pulo(true); },
  ponta: (f: number) => { if (!faz(['descida_impulso'], .8 + .3 * f, .95 + .1 * f)) sfx.pulo(false); },
  raspa: (f: number) => { if (!buf.has('descida_grafite_loop')) tocar('eraser_rub', .1 + .16 * f); }, // só sem o arquivo do laço

  reguaPara: () => { varia(['regua_para']); },
  perto: () => { tocar('eraser_near'); },
  apagado: () => { fim = tocar('player_erased'); },
  derrota: () => { solta(fim, .08); fim = tocar('defeat'); },
  // Fim do caderno: espera a animação para a pancada cair junto com o carimbo, e a moldura quebrar junto com o desenho
  conclusao: (mundo: number, calmo: boolean) => {
    if (mundo === 3) { final_ = buf.has('fim_dobras') ? tocar('fim_dobras') : null; if (final_) return; if (!calmo) { for (const [i, e] of [.2, .62, 1.04].entries()) { chiado(900, 3400 + 500 * i, .16, .24, e); grave(180, 300 + 40 * i, .08, .14, e + .1); } chiado(500, 2600, 1, .2, 1.5); } for (const [i, f] of [392, 494, 587, 784].entries()) grave(f, f, .5, .1, (calmo ? 0 : 2.1) + i * .1); return; } // três vincos, o avião decola, quatro notas
    if (mundo === 4) { final_ = buf.has('fim_rasgada') ? tocar('fim_rasgada') : null; if (final_) return; if (!calmo) { chiado(2600, 300, 1.1, .36, .1); grave(96, 34, .9, .5, .15); chiado(3400, 700, .5, .22, .7); grave(70, 30, .7, .5, .9); chiado(420, 1900, 1.2, .12, 1.4); } for (const [i, f] of [220, 330, 440, 554].entries()) grave(f, f, .9, .1, (calmo ? 0 : 2.3) + i * .16); return; } // a página inteira cede; depois, longe, outros cadernos
    // O ponto mais forte da gravação cai com o carimbo (2,6 s no Caderno 6 e 2,8 s no 7). Sem animação, começa logo antes dele
    if (mundo === 5 && buf.has('fim_impossivel')) { final_ = tocar('fim_impossivel', 1, 1, 0, calmo ? 2.6 : .38); return; }
    if (mundo === 6 && buf.has('fim_margens')) { final_ = tocar('fim_margens', 1, 1, calmo ? 0 : .52, calmo ? 2 : 0); return; }
    if (mundo === 5) { final_ = null; if (!calmo) for (let i = 0; i < 9; i++) grave([262, 330, 392, 494, 440, 554, 659, 831, 988][i], [262, 330, 392, 494, 440, 554, 659, 831, 988][i], .3, .09, .25 + i * .2); for (const [i, f] of [494, 740, 988, 1480].entries()) grave(f, f, .9, .08, (calmo ? 0 : 2.2) + i * .09); return; } // uma escada que sobe trocando de tom, e fecha
    if (mundo === 6) { final_ = null; if (!calmo) { chiado(300, 1200, 1.4, .3, .1); chiado(1200, 380, 1.3, .22, 1.1); } for (const [i, f] of [196, 294, 392, 494, 587].entries()) grave(f, f, 1.1, .09, (calmo ? 0 : 2.3) + i * .15); return; } // vento, e um acorde aberto
     final_ = mundo === 1 ? tocar('fim_prancha', 1, 1, calmo ? 0 : .79) : mundo === 2 ? tocar('fim_gibi', 1, 1, calmo ? 0 : .42) : null; },
  calaConclusao: () => { solta(final_, .08); final_ = null; },
  recomeca: () => { solta(manobra, SOME); solta(fim, .15); solta(final_, .08); fim = final_ = null; }, // nova corrida não começa com o fim da anterior tocando
  vitoria: () => { tocar('victory'); },
  carimbo: () => { tocar('ui_confirm', 1.5, .78); tocar('land_soft', .7, .8); }, // desafio feito: batida de carimbo, com os sons que já existem
  // Subiu de nível: o lápis risca, o carimbo bate e três notas sobem
  nivel: () => { chiado(1500, 4200, .16, .13); tocar('ui_confirm', 1.5, .78, .15); tocar('land_soft', .8, .8, .15); if (!ac || !pronto() || !vol.efeitos) return; const t = ac.currentTime; [0, 4, 9].forEach((n, i) => { const o = ac!.createOscillator(), g = ac!.createGain(), h = t + .2 + i * .085; o.type = 'triangle'; o.frequency.value = 494 * 2 ** (n / 12); g.gain.setValueAtTime(0, h); g.gain.linearRampToValueAtTime(.12, h + .012); g.gain.exponentialRampToValueAtTime(.001, h + .5); o.connect(g).connect(bus); o.start(h); o.stop(h + .55); o.onended = () => g.disconnect(); }); },
  conquista: (forca: number) => { tocar('achievement', forca); },
  // Cenas da história: discretos, com silêncio em volta
  historia: (n: SomDaHistoria, f = 1) => {
    if (n === 'eraser_rub') { tocar('eraser_rub', .55 * f); return; } if (n === 'page_fold') { sfx.dobra(); return; } if (varia([n], f)) return;
    switch (n) {
      case 'pencil_creation': for (let i = 0; i < 7; i++) chiado(2300 + 900 * (i % 3), 3300 - 500 * (i % 2), .1, (.07 + .03 * (i % 2)) * f, i * .15); break; // grafite indo e voltando
      case 'rabisco_awakening': for (const [i, q] of [392, 587, 784].entries()) grave(q, q * 1.004, .6, .1 * f, .12 + i * .13); break;
      case 'drawer_presence': grave(58, 46, 1.5, .34 * f); grave(87, 82, 1.3, .1 * f, .1); break;
      case 'eraser_reveal': chiado(300, 900, .5, .2 * f); grave(92, 40, .7, .5 * f, .34); break;
      case 'dialogue_ink': chiado(3000 + 1400 * Math.random(), 1900, .03, .07 * f); break;
      case 'mystery_discovery': for (const [i, q] of [440, 466, 659].entries()) grave(q, q, .8, .07 * f, i * .16); break;
      case 'chapter_reveal': chiado(600, 3600, .34, .16 * f); for (const [i, q] of [294, 440, 587].entries()) grave(q, q, .7, .09 * f, .2 + i * .1); break;
      case 'story_transition': chiado(500, 2800, .5, .16 * f); break;
    }
  },
};
// Perseguição: um único laço, que sobe e desce com a proximidade. Negativo = parar.
export function perseguir(perigo: number) {
  if (ac) abafa.frequency.setTargetAtTime(perigo > .55 ? 18000 * (1 - (perigo - .55) / .45) ** 2 + 750 : 18000, ac.currentTime, .2);
  if (perigo < 0) { solta(laco, .12); laco = null; return; } if (!ac || ac.state !== 'running') return;
  if (!laco) { const b = buf.get('eraser_chase'); if (!b) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; s.connect(g).connect(bus); s.start(); s.onended = () => g.disconnect(); laco = { s, g }; }
  laco.g.gain.setTargetAtTime(.035 + .3 * perigo ** 1.4, ac.currentTime, .12);
}
// Lápis rolando: um laço só, do lápis mais próximo, com o volume pela distância (0 longe, 1 em cima). Chamado a cada quadro; nulo = parar
export function rolar(qual: unknown | null, perto = 0) {
  if (lapis && qual !== dono) { solta(lapis, .09); lapis = null; } dono = qual; if (!qual || !ac || ac.state !== 'running' || !vol.efeitos) return;
  if (!lapis) {
    const b = buf.get('lapis_rola'); if (!b) { if (agora() - rolaT > .11) { rolaT = agora(); grave(190, 120, .06, .1 + .2 * perto); } return; } // sem o arquivo, as batidinhas de antes
    const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.loop = true; s.loopStart = 0; s.loopEnd = b.duration - EMENDA; g.gain.value = 0; s.connect(g).connect(bus); s.start(0, Math.random() * .5); s.onended = () => g.disconnect(); lapis = { s, g };
  }
  lapis.g.gain.setTargetAtTime(MIX.lapis_rola[0] * (.08 + .92 * perto ** 1.6), ac.currentTime, .05); lapis.s.playbackRate.value = .94 + .12 * perto;
}
// Descida de papel: um laço de grafite que fica mais forte e mais agudo com a velocidade (0 = devagar, 1 = no limite). Chamado a cada quadro; nulo = parar
export function deslizar(f: number | null) {
  if (f === null || !ac || ac.state !== 'running' || !vol.efeitos) { if (papel) { solta(papel, .07); papel = null; } return; }
  const t = ac.currentTime, tom = .84 + .38 * f, g0 = MIX.descida_grafite_loop[0] * (.34 + .66 * f ** 1.3);
  if (!papel) { const b = buf.get('descida_grafite_loop'); if (!b) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.loop = true; s.playbackRate.value = tom; g.gain.value = 0; s.connect(g).connect(bus); s.start(0, Math.random() * b.duration); s.onended = () => g.disconnect(); papel = { s, g }; }
  papel.g.gain.setTargetAtTime(g0, t, .035); papel.s.playbackRate.setTargetAtTime(tom, t, .06);
}
export function silencia() { perseguir(-1); rolar(null); deslizar(null); solta(manobra, SOME); } // pausa: os laços param na hora, sem esperar o próximo quadro
function corta() { dono = null; for (const v of [laco, fim, lapis, final_, papel, manobra]) if (v) { try { v.s.stop(); } catch { /* já terminou */ } } laco = fim = lapis = final_ = papel = manobra = null; escorrendo = false; }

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
