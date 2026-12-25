// Kit de desenho da interface: molduras, pinceladas, folhas rasgadas e o logotipo, tudo gerado à mão por código, sem imagens.
const hash = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const TINTA = '#1c1c22', VERM = '#d6322c', GRAFITE = '#8d887c';
let sem = 1; const j = (a: number) => (hash(++sem * 3.7) - .5) * 2 * a;
const url = (w: number, h: number, corpo: string, estica = false) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"${estica ? ' preserveAspectRatio="none"' : ''}>${corpo}</svg>`)}")`;
// Um lado traçado em dois gestos, que passa um pouco da quina
const lado = (x0: number, y0: number, x1: number, y1: number, a: number, passa = 3) => { const d = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / d * passa, uy = (y1 - y0) / d * passa; return `M${x0 - ux + j(a)} ${y0 - uy + j(a)}Q${(x0 + x1) / 2 + j(a * 1.5)} ${(y0 + y1) / 2 + j(a * 1.5)} ${x1 + ux + j(a)} ${y1 + uy + j(a)}`; };
function moldura(cor: string, larg: number, fundo: string, dupla = false) {
  const a = 6, b = 114, p = () => lado(a, a, b, a, 1.4) + lado(b, a, b, b, 1.4) + lado(b, b, a, b, 1.4) + lado(a, b, a, a, 1.4);
  return url(120, 120, `<path d="M${a} ${a}H${b}V${b}H${a}z" fill="${fundo}"/><g fill="none" stroke="${cor}" stroke-width="${larg}" stroke-linecap="round"><path d="${p()}"/>${dupla ? `<path d="${p()}" stroke-width="${larg * .5}" opacity=".55"/>` : ''}</g>`);
}
// Bloco cheio de nanquim, com as cerdas do pincel aparecendo nas pontas
function pincelada(cor: string) {
  let d = 'M16 9'; for (let x = 16; x <= 206; x += 19) d += `L${x} ${8 + j(2.4)}`; for (let y = 11; y < 74; y += 5) d += `L${(Math.round(y / 5) & 1 ? 230 : 210) + j(7)} ${y}`; for (let x = 206; x >= 16; x -= 19) d += `L${x} ${75 + j(2.4)}`; for (let y = 70; y > 10; y -= 6) d += `L${(Math.round(y / 6) & 1 ? 5 : 13) + j(3)} ${y}`;
  let c = ''; for (let i = 0; i < 5; i++) { const y = 16 + i * 12 + j(4); c += `M${222 + j(5)} ${y}l${10 + j(4)} ${j(1)}`; } return url(240, 84, `<path d="${d}z" fill="${cor}"/><path d="${c}" stroke="${cor}" stroke-width="2.4" stroke-linecap="round"/>`);
}
const risco = (cor: string, larg: number, w = 200) => url(w, 12, `<path d="M3 7Q${w * .25} ${3 + j(2)} ${w * .5} ${6 + j(2)}T${w - 4} ${5 + j(2)}" fill="none" stroke="${cor}" stroke-width="${larg}" stroke-linecap="round"/>`, true);
function hachura(cor: string, w: number, h: number, passo: number, larg: number) { let d = ''; for (let y = -w; y < h + w; y += passo) d += `M${j(2)} ${y + w * .8 + j(3)}L${w * (.55 + .45 * hash(++sem)) + j(3)} ${y + j(3)}`; return url(w, h, `<path d="${d}" stroke="${cor}" stroke-width="${larg}" stroke-linecap="round" fill="none"/>`); }
const circulo = (cor: string) => url(120, 60, `<path d="M96 9C64 1 22 4 9 22S24 57 62 56 118 44 112 24 74 3 46 8" fill="none" stroke="${cor}" stroke-width="3.4" stroke-linecap="round"/>`, true);
// Borda de papel rasgado, como polígono de recorte
function rasgo(lados: string, amp = 1.1) {
  const p: string[] = [], n = 46, e = (i: number) => amp * (.25 + hash(i * 7.1 + lados.length) * .75 + .5 * Math.sin(i * .7)); const L = lados.includes('e'), T = lados.includes('c'), B = lados.includes('b'), R = lados.includes('d');
  for (let i = 0; i <= n; i++) p.push(`${i * 100 / n}% ${T ? `${e(i).toFixed(2)}%` : '0%'}`); if (R) for (let i = 1; i < n; i++) p.push(`${(100 - e(i + 90)).toFixed(2)}% ${i * 100 / n}%`);
  for (let i = n; i >= 0; i--) p.push(`${i * 100 / n}% ${B ? `${(100 - e(i + 50)).toFixed(2)}%` : '100%'}`); if (L) for (let i = n - 1; i > 0; i--) p.push(`${e(i + 20).toFixed(2)}% ${i * 100 / n}%`); return `polygon(${p.join(',')})`;
}
export function vestir(el: HTMLElement) {
  const v: Record<string, string> = {
    '--m-tinta': moldura(TINTA, 3.2, '#fffdf6'), '--m-fina': moldura(TINTA, 2.1, '#fffdf6'), '--m-leve': moldura('#bdb7a7', 2, 'none'), '--m-dupla': moldura(TINTA, 3.6, '#fffdf6', true), '--m-verm': moldura(VERM, 3.8, '#fffdf6', true),
    '--p-tinta': pincelada(TINTA), '--p-verm': pincelada(VERM), '--r-verm': risco(VERM, 4), '--r-tinta': risco(TINTA, 3.2), '--r-leve': risco('#cfc9b9', 2, 420), '--r-grafite': risco(GRAFITE, 2.4),
    '--h-verm': hachura(VERM, 60, 240, 15, 3), '--h-tinta': hachura(TINTA, 60, 240, 17, 2.4), '--circulo': circulo(VERM), '--rasgo-e': rasgo('e', 2), '--rasgo-cb': rasgo('cb', 1.3), '--rasgo-d': rasgo('d', 1.6),
    '--papel': url(156, 156, `<g stroke="#dfe6e6" stroke-width="1.1">${[0, 1, 2, 3, 4, 5].map(i => `<path d="M0 ${i * 26 + 13}h156"/>`).join('')}</g>`),
  };
  for (const k in v) el.style.setProperty(k, v[k]);
}

// Logotipo: contorno a lápis letra por letra, depois a tinta vermelha preenche em vaivém. p vai de 0 a 1.
export const LOGO = { w: 560, h: 190 }; const LETRAS: [string, number, number, number][] = [['R', 10, 142, -5], ['A', 92, 146, 3], ['B', 176, 139, -3], ['I', 258, 146, 4], ['S', 313, 141, -4], ['C', 388, 147, 3], ['O', 462, 140, -2]];
export function logotipo(cv: HTMLCanvasElement, p: number, k = 2) {
  if (cv.width !== LOGO.w * k) { cv.width = LOGO.w * k; cv.height = LOGO.h * k; } const g = cv.getContext('2d')!, c = (v: number) => Math.max(0, Math.min(1, v)); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, LOGO.w, LOGO.h); g.lineCap = g.lineJoin = 'round'; g.font = "150px 'Caveat Brush'";
  const cada = (f: (s: string, i: number) => void) => LETRAS.forEach(([s, x, y, r], i) => { g.save(); g.translate(x, y); g.rotate(r * Math.PI / 180); f(s, i); g.restore(); });
  const cheio = c((p - .34) / .5); if (cheio > 0) { // vaivém do pincel, recortado pelas letras
    g.save(); g.strokeStyle = VERM; g.lineWidth = 25; const n = 44, fim = cheio * n; g.beginPath(); g.moveTo(-16, 172); for (let i = 1; i <= Math.ceil(fim); i++) { const u = Math.min(1, fim - i + 1), x0 = -16 + (i - 1) * 13.4, x1 = -16 + i * 13.4 + (i & 1 ? 26 : -4), y0 = i & 1 ? 172 : 14, y1 = i & 1 ? 14 : 172; g.lineTo(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u); } g.stroke();
    g.globalCompositeOperation = 'destination-in'; const m = mascara(k); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(m, 0, 0); g.restore();
  }
  const cont = c(p / .42); cada((s, i) => { const u = c(cont * 7 - i); if (u <= 0) return; g.beginPath(); g.rect(-10, -140, 110 * u + 4, 190); g.clip(); g.strokeStyle = TINTA; g.lineWidth = 2.6; g.strokeText(s, 0, 0); g.globalAlpha = .35; g.lineWidth = 1.4; g.strokeText(s, 1.8, -1.6); });
  const sub = c((p - .8) / .2); if (sub > 0) { g.strokeStyle = TINTA; g.lineWidth = 5; g.setLineDash([560 * sub, 900]); g.beginPath(); g.moveTo(22, 172); g.bezierCurveTo(150, 160, 330, 182, 536, 164); g.stroke(); g.setLineDash([]); }
  if (p > .01 && p < .84) { const y = cheio > 0 ? (Math.floor(cheio * 44) & 1 ? 40 : 130) : 90 + 30 * Math.sin(p * 90), x = cheio > 0 ? -4 + cheio * 590 : cont * 540; lapis(g, x, y); }
}
const MASCS = new Map<number, HTMLCanvasElement>(); // uma por resolução
function mascara(k: number) { const ja = MASCS.get(k); if (ja) return ja; const masc = document.createElement('canvas'); MASCS.set(k, masc); masc.width = LOGO.w * k; masc.height = LOGO.h * k; const g = masc.getContext('2d')!; g.scale(k, k); g.font = "150px 'Caveat Brush'"; for (const [s, x, y, r] of LETRAS) { g.save(); g.translate(x, y); g.rotate(r * Math.PI / 180); g.fillText(s, 0, 0); g.restore(); } return masc; }
function lapis(g: CanvasRenderingContext2D, x: number, y: number) { g.save(); g.translate(x, y); g.rotate(.62); g.lineWidth = 2.4; g.strokeStyle = TINTA; const q = (f: string, ...p: number[]) => { g.fillStyle = f; g.beginPath(); for (let i = 0; i < p.length; i += 2) g[i ? 'lineTo' : 'moveTo'](p[i], p[i + 1]); g.closePath(); g.fill(); g.stroke(); }; q('#f3dcb8', 0, 0, -8, -22, 8, -22); q(TINTA, 0, 0, -3, -8, 3, -8); q('#fffdf6', -8, -22, 8, -22, 8, -92, -8, -92); q(VERM, -8, -92, 8, -92, 8, -104, -8, -104); g.restore(); }
