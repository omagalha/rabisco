import { POSES as P, borracha, corrida, entre, esqueleto, farelo, gesto, incompleto, mancha, prende, respira, suave } from '../atores';
import type { Cena, Pincel } from '../palco';
// Caderno 1, descobrir a liberdade: outros tentaram antes; e a folha acaba, mas o traço não
const tentativas = (p: Pincel) => { mancha(p.g, 96, 40, 150, p.tinta, 3); incompleto(p.g, 0, 0, p.tinta, 'metade', .8); incompleto(p.g, 96, 0, p.tinta, 'pernas', .66); mancha(p.g, 190, 34, 130, p.tinta, 9, 1.3); incompleto(p.g, 190, 0, p.tinta, 'braco', .5); incompleto(p.g, 276, 0, p.tinta, 'contorno', .42); const g = p.g; g.save(); g.strokeStyle = '#e39a94'; g.lineWidth = 3; g.beginPath(); g.moveTo(330, p.topo); g.lineTo(330, p.base); g.stroke(); g.restore(); };
export const MARCAS: Cena = {
  id: 'c1-marcas', tema: 0, capa: [1, 1],
  quadros: [
    { dura: 2.1, entra: 'papel', camera: [{ x: -90, y: 84, z: 1.3 }, { x: 30, y: 84, z: 1.36 }], sons: [[.9, 'mystery_discovery']], desenha(p, t) { p.chao(); tentativas(p); const u = 1 - (1 - prende(t / 1.2)) ** 2, x = entre(-420, -78, u); p.eu(esqueleto(x, 0, t < 1.05 ? corrida(t * 16, 1 - .5 * u) : respira(gesto(t, [1.05, P.firme], [1.4, P.pe], [1.9, P.espia]), t)), t < 1.05 ? 1.4 : .35); } },
    { dura: 2.4, camera: [{ x: 30, y: 84, z: 1.36 }, { x: 96, y: 84, z: 1.3 }], fala: { quem: 'narrador', texto: 'c1-marcas.1' }, desenha(p, t) { p.chao(); tentativas(p); p.eu(esqueleto(-78 + 24 * suave(t, .2, .8), 0, respira(gesto(t, [0, P.espia], [.9, P.alcanca], [2, P.alcanca], [2.4, P.olhaMaos]), t))); } },
    { dura: 2.6, camera: [{ x: 96, y: 84, z: 1.3 }, { x: 190, y: 84, z: 1.24 }], sons: [[.5, 'eraser_rub', .5]], fala: { quem: 'narrador', texto: 'c1-marcas.2', em: .1 }, desenha(p, t) { p.chao(); tentativas(p); const u = prende((t - 1.3) / 1.2), x = -54 + 640 * u * u; p.eu(esqueleto(x, 0, t < 1.3 ? respira(gesto(t, [0, P.olhaMaos], [.7, P.recua], [1.3, P.larga]), t) : corrida(t * 17), t > .5 && t < 1.1 ? -1 : 1), .3 + 1.2 * u); } },
  ],
};
// A folha acaba no risco x = 0. Do lado de lá, a mesa e um papel azul
const mesa = (p: Pincel) => { const g = p.g; g.save(); g.fillStyle = '#c99f6b'; g.fillRect(0, p.topo, p.dir + 20, p.base - p.topo); g.strokeStyle = '#a87c49'; g.lineWidth = 2.4; g.beginPath(); for (let i = 0; i < 14; i++) { const y = p.topo + i * 34 + 14; g.moveTo(8, y); g.bezierCurveTo(180, y + 9, 330, y - 11, p.dir + 20, y + 4); } g.stroke(); g.fillStyle = 'rgba(28,18,10,.2)'; g.fillRect(0, p.topo, 12, p.base - p.topo); g.strokeStyle = p.tinta; g.lineWidth = 4; g.beginPath(); g.moveTo(0, p.topo); g.lineTo(0, p.base); g.stroke(); g.restore(); p.chao(6, p.dir + 10, 0, '#5b3a1e'); };
const azul = (p: Pincel, x: number) => { p.fundo(1, x, p.dir + 40); const g = p.g; g.save(); g.strokeStyle = '#17131c'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, p.topo); g.lineTo(x, p.base); g.stroke(); g.strokeStyle = '#f1f6ff'; g.globalAlpha = .7; g.lineWidth = 2.4; g.setLineDash([10, 8]); g.strokeRect(x + 40, -150, 90, 150); g.strokeRect(x + 130, -96, 120, 96); g.restore(); };
export const FIM_1: Cena = {
  id: 'c1-fim', tema: 0, capa: [1, 1.6],
  quadros: [
    { dura: 2.1, entra: 'papel', camera: [{ x: -80, y: 92, z: 1.2 }, { x: 20, y: 92, z: 1.2 }], sons: [[.3, 'eraser_rub', .8], [1.2, 'mystery_discovery', .7]], desenha(p, t) { mesa(p); p.chao(p.esq, 0); p.eu(esqueleto(150, 0, respira(gesto(t, [0, P.agacha], [.5, P.pe], [1.1, P.espia]), t), t < .9 ? 1 : -1)); const u = 1 - (1 - prende(t / 1.1)) ** 2; farelo(p.g, -150, 0, 10, t); borracha(p.g, p.kit.borracha(0), entre(-460, -78, u) + 16 * Math.sin(t * 13) * (1 - suave(t, .8, 1.1)), 72 + 10 * Math.sin(t * 13) * (1 - suave(t, .8, 1.1)), entre(16, 2, suave(t, .9, 1.3))); } },
    { dura: 2.8, camera: [{ x: 20, y: 92, z: 1.2 }, { x: 60, y: 92, z: 1.14 }], desenha(p, t) { // ela para na beirada, inclina e olha. Não atravessa
      mesa(p); p.chao(p.esq, 0); p.eu(esqueleto(150, 0, respira(P.espia, t), -1)); const c = suave(t, .3, .9) - suave(t, 1.9, 2.5); borracha(p.g, p.kit.borracha(0), -78 + 20 * c, 72 + 8 * c + 2 * Math.sin(t * 2.4), 2 + 26 * c); } },
    { dura: 2.4, camera: [{ x: 90, y: 92, z: 1.14 }, { x: 300, y: 92, z: 1.14 }], sons: [[.7, 'story_transition']], fala: { quem: 'narrador', texto: 'c1-fim.1', em: .5 }, desenha(p, t) { mesa(p); p.chao(p.esq, 0); azul(p, 420); const u = prende((t - .4) / 1.6), x = 150 + 210 * u; p.eu(esqueleto(x, 0, t < .4 ? P.pe : u < 1 ? corrida(t * 13, .8) : respira(gesto(t, [2, P.firme], [2.4, P.alcanca]), t)), .3 + .9 * u * (1 - suave(t, 1.8, 2.2))); borracha(p.g, p.kit.borracha(0), entre(-78, -210, suave(t, 0, 1.4)), 74, 2); } },
  ],
};
