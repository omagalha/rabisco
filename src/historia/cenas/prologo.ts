import { logotipo } from '../../traco';
import { POSES as P, anda, borracha, classico, corrida, entre, escreve, esqueleto, farelo, gesto, lapis, maoComLapis, prende, respira, suave, type Pose } from '../atores';
import type { Cena, Pincel } from '../palco';
// Prólogo: ele é desenhado, se mexe quando não devia, e alguém troca o lápis pela borracha. Depois daqui o jogador já está correndo
const X = 0, criado = (p: Pincel, t: number, pose: Pose, x = X, y = 0, lado = 1, vento = .12) => classico(p.g, esqueleto(x, y, pose, lado), t, p.papel, 1, vento);
const marca = (p: Pincel, a = .17) => { p.g.save(); p.g.globalAlpha = a; classico(p.g, esqueleto(X, 0, P.pe), 0, p.papel); p.g.restore(); }; // o lugar onde ele foi desenhado
const nota = (p: Pincel, u: number) => escreve(p.g, p.texto('prologo.nota'), -196, 128, 27, '#b3261e', u);
export const PROLOGO: Cena = {
  id: 'prologo', tema: 0, origem: true, capa: [0, 3.9],
  quadros: [
    { // 1. A criação
      dura: 8, entra: 'papel', camera: [{ x: 22, y: 70, z: 2 }, { x: 0, y: 62, z: 2.25 }], sons: [[.7, 'pencil_creation'], [2.1, 'pencil_creation', .9], [3.4, 'pencil_creation', .8], [6.1, 'rabisco_awakening']],
      desenha(p, t) {
        const feito = prende((t - .7) / 3.9), pose = t < 6 ? P.pe : gesto(t, [6, P.pe], [6.7, P.aberto], [7.4, P.olhaMaos]), r = esqueleto(X, 0, pose), v = t < 6 ? 0 : .12, ponta = classico(p.g, r, t < 6 ? 0 : t, p.papel, feito, v), sai = suave(t, 4.7, 5.5), chega = suave(t, 0, .7);
        if (t < 5.6) maoComLapis(p.g, ponta.x + (1 - chega) * 300 + sai * 420, ponta.y + (1 - chega) * 160 + sai * 230, feito < 1 && t > .7 ? .03 * Math.sin(t * 19) : 0);
      },
    },
    { // sai do lugar
      dura: 1.7, camera: [{ x: 0, y: 62, z: 2.25 }, { x: 26, y: 84, z: 1.5 }],
      desenha(p, t) { marca(p, .17 * suave(t, .2, .8)); const u = suave(t, .1, 1.35); criado(p, t, t < 1.35 ? anda(t * 9.5) : gesto(t, [1.35, P.pe], [1.6, P.aberto]), u * 62, 0, 1, .2); },
    },
    { // 2. O inesperado
      dura: 2.3, camera: [{ x: 26, y: 84, z: 1.5 }, { x: 10, y: 92, z: 1.4 }], sons: [[.1, 'drawer_presence']],
      desenha(p, t) { marca(p); const u = prende((t - .75) / 1.1); nota(p, u); criado(p, t, respira(gesto(t, [0, P.aberto], [.5, P.espia]), t), 62, 0, t < .4 ? 1 : -1); const c = suave(t, 0, .7), x = -196 + 250 * prende(u / .82); maoComLapis(p.g, entre(420, x, c), entre(300, 134, c), u > 0 && u < 1 ? .04 * Math.sin(t * 24) : 0); },
    },
    { // o lápis cai; a mão volta pelo outro lado
      dura: 2.2, sons: [[.95, 'eraser_reveal']], camera: [{ x: 10, y: 92, z: 1.4 }, { x: -18, y: 92, z: 1.24 }],
      desenha(p, t) {
        marca(p); nota(p, 1); const cai = prende(t / .5), y = 134 - 134 * cai * cai; const g = p.g; g.save(); g.translate(150, 0); lapis(g, cai < 1 ? 4 : 4 + 26 * suave(t, .5, 1.1), -y - 6, entre(.52, 1.5, cai)); g.restore();
        const s = suave(t, .1, .7); if (s < 1) maoVazia(p, 150 + 380 * s, 150 + 190 * s); criado(p, t, respira(gesto(t, [0, P.espia], [1.15, P.espia], [1.5, P.recua]), t), 62 + 10 * suave(t, 1.2, 1.5), 0, -1); const e = suave(t, .85, 1.6); if (e > 0) borracha(g, p.kit.borracha(0), entre(-470, -188, e), 70 + 6 * Math.sin(t * 3), 9, 1);
      },
    },
    { // a borracha passa por onde ele estava, e ele corre
      dura: 1.9, camera: [{ x: -18, y: 92, z: 1.24 }, { x: 60, y: 92, z: 1.2 }], sons: [[.1, 'eraser_rub'], [.62, 'eraser_rub']],
      desenha(p, t) {
        const u = suave(t, .1, 1); marca(p, .17 * (1 - u)); nota(p, 1); lapis(p.g, 180, -6, 1.5); if (u > 0) farelo(p.g, 0, 0, 14, t); const foge = prende((t - .7) / 1.2), x = 72 + 430 * foge * foge; criado(p, t, t < .7 ? respira(gesto(t, [0, P.recua], [.5, P.recua], [.7, P.larga]), t) : corrida(t * 17), x, foge > 0 ? 4 * Math.abs(Math.sin(t * 17)) : 0, t < .55 ? -1 : 1, .15 + .85 * foge);
        borracha(p.g, p.kit.borracha(0), entre(-188, -8, u) + 34 * Math.sin(t * 15) * (1 - suave(t, 1.1, 1.5)), 70 + 24 * Math.sin(t * 15 + 1), 9 + 9 * Math.sin(t * 15), 1, .5);
      },
    },
  ],
};
// A mão aberta, depois de largar o lápis
export function maoVazia(p: Pincel, x: number, y: number) { const g = p.g, l = (w: number, c: string, q: number[]) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) g.lineTo(q[i], q[i + 1]); g.stroke(); }; g.save(); g.translate(x, -y); g.lineCap = g.lineJoin = 'round'; const D = [[92, -96, 50, -104, 18, -92], [96, -72, 46, -72, 10, -58], [100, -50, 58, -42, 30, -26], [116, -46, 92, -18, 70, -8]]; l(74, '#1c1c22', [118, -76, 700, -372]); l(78, '#1c1c22', [92, -62, 122, -82]); for (const d of D) l(29, '#1c1c22', d); l(66, '#fff4e2', [118, -76, 700, -372]); l(70, '#fff4e2', [92, -62, 122, -82]); for (const d of D) l(21, '#fff4e2', d); g.restore(); }

// O título aparece depois do percurso, com a borracha ficando para trás
const nome = document.createElement('canvas'); let feito = '';
const letreiro = (p: Pincel, q: number) => { // resolução do nível gráfico; no Baixo, o traço anda a 30 por segundo
  const n = p.kit.nivel, k = [2, 1.5, 1][n] ?? 1, u = n > 1 ? Math.round(q * 63) / 63 : q, id = u + '/' + k; if (id !== feito) { logotipo(nome, u, k); feito = id; } const w = 430; p.g.drawImage(nome, -w / 2, -272, w, w * 190 / 560); };
const foge = (p: Pincel, t: number) => { p.chao(); criado(p, p.T, corrida(p.T * 15), -10 + 14 * Math.sin(p.T * .8), 4 * Math.abs(Math.sin(p.T * 15)), 1, 1); if (t < 0) return; p.g.save(); p.g.strokeStyle = p.tema.soft; p.g.lineWidth = 3; p.g.beginPath(); for (let i = 0; i < 9; i++) { const l = 60 + 70 * ((i * 37) % 10) / 10, x = p.dir + 80 - ((p.T * 520 + i * 173) % (p.dir - p.esq + 220)), y = -14 - (i * 53) % 150; p.g.moveTo(x, y); p.g.lineTo(x + l, y); } p.g.stroke(); p.g.restore(); };
export const TITULO: Cena = {
  id: 'titulo', tema: 0, origem: true, capa: [1, 2],
  quadros: [
    { dura: 2.5, entra: 'papel', camera: { x: 0, y: 100, z: 1.06 }, sons: [[.1, 'pencil_creation', .7], [2.05, 'chapter_reveal']], desenha(p, t) { foge(p, t); letreiro(p, prende(t / 2.1)); } },
    { dura: 1, camera: { x: 0, y: 100, z: 1.06 }, fala: { quem: 'narrador', texto: 'titulo.1', em: .1 }, desenha(p, t) { foge(p, t); letreiro(p, 1); } },
    { dura: 1, camera: { x: 0, y: 100, z: 1.06 }, fala: { quem: 'narrador', texto: 'titulo.2', em: .05, espera: true }, desenha(p, t) { foge(p, t); letreiro(p, 1); } },
  ],
};
