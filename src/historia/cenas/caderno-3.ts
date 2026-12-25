import { POSES as P, acaso, corrida, entre, esqueleto, gesto, lapis, maoComLapis, pingo, prende, respira, suave } from '../atores';
import type { Cena, Pincel } from '../palco';
import { maoVazia } from './prologo';
// Caderno 3, não estar sozinho: Pingo mora na sarjeta, o vão entre um quadro e outro
const NANQUIM = '#17131c', S = 150; // onde fica o vão entre os quadros
const quadros = (p: Pincel, x = S) => { const g = p.g; p.fundo(4, x, p.dir + 20); g.save(); g.fillStyle = '#fffdf6'; g.fillRect(x - 21, p.topo, 42, p.base - p.topo); g.strokeStyle = NANQUIM; g.lineWidth = 5; g.beginPath(); for (const d of [-21, 21]) { g.moveTo(x + d, p.topo); g.lineTo(x + d, p.base); } g.stroke(); g.restore(); };
const pisos = (p: Pincel, x = S) => { p.chao(p.esq, x - 21); p.chao(x + 21, p.dir); };
const CAM = { x: 46, y: 86, z: 1.36 };
export const PINGO: Cena = {
  id: 'c3-pingo', tema: 2, capa: [2, .8],
  quadros: [
    { dura: 2.2, entra: 'papel', camera: [{ x: -60, y: 86, z: 1.3 }, CAM], sons: [[1.15, 'mystery_discovery']], desenha(p, t) { quadros(p); const u = suave(t, 1.1, 1.5), e = u - .4 * suave(t, 1.7, 1.85); pingo(p.g, S - 4 - 22 * e, 0, p.T, { olha: -1, medo: .4 }); pisos(p); p.eu(esqueleto(entre(-420, -52, 1 - (1 - prende(t / 1.1)) ** 2), 0, t < .95 ? corrida(t * 16, 1 - .4 * t) : respira(gesto(t, [.95, P.firme], [1.3, P.pe], [1.6, P.recua]), t)), t < .95 ? 1.4 : .35); } },
    { dura: 1, camera: CAM, fala: { quem: 'pingo', texto: 'c3-pingo.1', x: S - 34, y: 72, em: .25, espera: true }, sons: [[.1, 'dialogue_ink']], desenha(p, t) { quadros(p); const u = suave(t, 0, .35); pingo(p.g, S - 17 - 24 * u, 0, p.T, { olha: -1, olhaY: .5, medo: .2, pisca: t % 2.7 > 2.55 }); pisos(p); p.eu(esqueleto(-52, 0, respira(gesto(t, [0, P.recua], [.7, P.espia]), t))); } },
    { dura: 1.7, camera: CAM, desenha(p, t) { quadros(p); pingo(p.g, S - 41, 0 + 14 * Math.abs(Math.sin(prende((t - .9) / .7) * Math.PI)), p.T, { olha: -1, olhaY: .6, feliz: t > .7 ? 1 : 0 }); pisos(p); p.eu(esqueleto(-52, 10 * Math.abs(Math.sin(prende((t - .5) / .7) * Math.PI * 2)), respira(gesto(t, [0, P.espia], [.4, P.olhaMaos], [.8, P.aberto], [1.3, P.aberto], [1.7, P.pe]), t))); } }, // a resposta é o corpo: olha as mãos e dá dois pulinhos
    { dura: 1, camera: CAM, fala: { quem: 'pingo', texto: 'c3-pingo.2', x: S - 34, y: 72, em: .3, espera: true }, sons: [[.05, 'drawer_presence', .5]], desenha(p, t) { quadros(p); pingo(p.g, S - 41 + 8 * suave(t, .1, .4), 0, p.T, { olha: t < .3 ? 1 : -1, olhaY: .9, medo: suave(t, .1, .5) }); pisos(p); p.eu(esqueleto(-52, 0, respira(gesto(t, [0, P.pe], [.6, P.hesita]), t), t > .5 && t < 1.4 ? -1 : 1)); } },
    { dura: 1.2, camera: [CAM, { x: 120, y: 86, z: 1.3 }], sons: [[.1, 'story_transition', .7]], desenha(p, t) { quadros(p); pingo(p.g, S - 33 + 32 * suave(t, .5, .8), 0, p.T, { olha: 1, medo: 1 }); pisos(p); const u = prende((t - .15) / 1); p.eu(esqueleto(-52 + 560 * u * u, u > .3 && u < .75 ? 60 * Math.sin((u - .3) / .45 * Math.PI) : 0, t < .15 ? P.larga : u > .3 && u < .75 ? P.voa : corrida(t * 17)), .4 + 1.2 * u); } },
  ],
};
const olhos = (p: Pincel, t: number) => { for (let i = 0; i < 9; i++) { const [x, y] = [[-250, 52], [-176, 70], [-110, 150], [-40, 122], [40, 160], [118, 96], [104, 30], [214, 60], [300, 38]][i], abre = suave(t, .5 + acaso(i * 7) * 1.2, .8 + acaso(i * 7) * 1.2), pisca = (t + i * .7) % 3.1 > 2.95 ? .1 : 1; for (const d of [-7, 7]) { p.g.fillStyle = '#fffdf6'; p.g.beginPath(); p.g.ellipse(x + d, -y, 5, 6 * abre * pisca, 0, 0, 7); p.g.fill(); p.g.fillStyle = NANQUIM; p.g.beginPath(); p.g.ellipse(x + d + 1.6, -y, 2, 2.6 * abre * pisca, 0, 0, 7); p.g.fill(); } } };
export const FIM_3: Cena = {
  id: 'c3-fim', tema: 4, capa: [1, 2.3],
  quadros: [
    { dura: 1, entra: 'papel', camera: { x: 40, y: 86, z: 1.34 }, fala: { quem: 'pingo', texto: 'c3-fim.1', x: -78, y: 74, em: .7, espera: true }, sons: [[.2, 'dialogue_ink']], desenha(p, t) { const g = p.g; p.fundo(5, 168, p.dir + 20); g.fillStyle = NANQUIM; g.fillRect(160, p.topo, 9, p.base - p.topo); p.chao(); pingo(g, entre(-200, -84, suave(t, .1, .6)), 16 * Math.abs(Math.sin(prende(t / .6) * Math.PI * 2)), p.T, { olha: 1, olhaY: .6, medo: .25 }); p.eu(esqueleto(96, 0, respira(gesto(t, [0, P.espia], [.6, P.pe], [1.2, P.pe], [1.6, P.hesita]), t), -1)); } },
    { dura: 3, entra: 'quadro', camera: [{ x: 0, y: 92, z: 1.2 }, { x: 14, y: 92, z: 1.12 }], sons: [[.6, 'mystery_discovery']], fala: { quem: 'narrador', texto: 'c3-fim.2', em: 1.1 }, desenha(p, t) { const g = p.g; g.fillStyle = NANQUIM; g.fillRect(p.esq, p.topo, p.dir - p.esq, p.base - p.topo); for (const [x, y, w, h, i] of [[-330, 200, 190, 104, 2], [170, 190, 210, 96, 4], [-90, 74, 150, 72, 2]] as const) { g.save(); g.beginPath(); g.rect(x, -y, w, h); g.clip(); p.fundo(i, x, x + w); g.restore(); g.strokeStyle = '#fffdf6'; g.lineWidth = 5; g.strokeRect(x, -y, w, h); } olhos(p, t); } },
    { dura: 2.2, tema: 5, entra: 'papel', camera: [{ x: 0, y: 92, z: 1.24 }, { x: 0, y: 92, z: 1.3 }], sons: [[.1, 'drawer_presence'], [1.1, 'story_transition']], desenha(p, t) { // alguém larga o lápis. Alguém pega outro
      const g = p.g, s = suave(t, 0, .7); lapis(g, -170, 40, 1.42); if (s < 1) maoVazia(p, -60 + 460 * s, 40 + 230 * s); const v = suave(t, .8, 1.35), k = prende((t - 1.35) / .75), x = 20 + 150 * k; if (v > 0) { if (k > 0) { g.save(); g.strokeStyle = p.tinta; g.lineWidth = 3; g.setLineDash([11, 9]); g.beginPath(); g.moveTo(20, -52); g.lineTo(x, -52); g.stroke(); g.restore(); } maoComLapis(g, entre(460, x, v), entre(280, 52, v)); } } }, // a linha tracejada: onde se dobra
  ],
};
