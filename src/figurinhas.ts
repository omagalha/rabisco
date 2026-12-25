import type { Raridade } from './conquistas/tipos';
// Figurinhas do álbum: uma cena desenhada por código para cada conquista. Só texto SVG; não conhece o jogo nem o salvamento.
// Para uma conquista nova: uma linha em CENA, com o mesmo ID. Sem cena, ela sai com o desenho reserva (e o teste avisa).
type P = readonly [number, number];
const TINTA = '#1c1c22', VERM = '#d6322c', GRAF = '#8d887c', PAPEL = '#fffdf6', OURO = '#f3b62f', AM = '#ffd84a', AZ = '#a9d0e6', VD = '#bfdcae', RX = '#d3c0ee', RS = '#f7c3bd', CREME = '#f0e4c4', NOITE = '#17507c';
export const COR: Record<Raridade, string> = { comum: '#7d786c', incomum: '#2f8a48', rara: '#2468b0', epica: '#7a3fbf', lendaria: '#b87a06' };
export const RARO: Record<Raridade, string> = { comum: 'Comum', incomum: 'Incomum', rara: 'Rara', epica: 'Épica', lendaria: 'Lendária' };
const hash = (n: number) => { const s = Math.sin(n * 91.7) * 43758.5453; return s - Math.floor(s); };
let sem = 1; const j = (a: number) => (hash(++sem * 2.3) - .5) * 2 * a, f1 = (v: number) => v.toFixed(1);
const t = (d: string, cor = TINTA, w = 2.6, fill = 'none', extra = '') => `<path d="${d}" fill="${fill}" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
// Risco à mão: cada trecho sai um pouco do lugar
const risca = (p: readonly P[], a = 1, fecha = false) => { const q = fecha ? [...p, p[0]] : p; return q.map((v, i) => i ? `Q${f1((q[i - 1][0] + v[0]) / 2 + j(a * 1.5))} ${f1((q[i - 1][1] + v[1]) / 2 + j(a * 1.5))} ${f1(v[0] + (fecha && i === p.length ? 0 : j(a)))} ${f1(v[1] + (fecha && i === p.length ? 0 : j(a)))}` : `M${f1(v[0])} ${f1(v[1])}`).join('') + (fecha ? 'z' : ''); };
const em = (x: number, y: number, s: string, k = 1, r = 0) => `<g transform="translate(${x} ${y})${r ? ` rotate(${r})` : ''}${k !== 1 ? ` scale(${k})` : ''}">${s}</g>`;
const vezes = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('');
const letra = (s: string | number, x: number, y: number, tam = 26, cor = TINTA, r = -4, borda = PAPEL) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Caveat Brush" font-size="${tam}" fill="${cor}" stroke="${borda}" stroke-width="${tam * .22}" stroke-linejoin="round" paint-order="stroke" transform="rotate(${r} ${x} ${y})">${s}</text>`;

// ——— O corredor ——— cabeça, pescoço, quadril, [joelho, pé] da frente e de trás, [cotovelo, mão] da frente e de trás, e para onde o cachecol voa
type Pose = [P, P, P, [P, P], [P, P], [P, P], [P, P], P];
const POSE = {
  corre: [[9, -30], [4, -18], [0, 0], [[13, 5], [11, 21]], [[-5, 12], [-20, 11]], [[13, -9], [21, -17]], [[-7, -9], [-13, 1]], [-26, -5]],
  speed: [[17, -21], [9, -13], [-6, -2], [[6, -7], [19, -3]], [[3, 1], [14, 7]], [[17, -18], [24, -24]], [[5, 0], [6, 14]], [-24, -9]],
  kong: [[25, -9], [15, -8], [-5, -14], [[4, -7], [-4, 2]], [[-1, -5], [-12, -1]], [[21, 3], [18, 15]], [[13, 4], [10, 15]], [-24, -11]],
  lazy: [[-6, -28], [-7, -16], [0, 0], [[14, -6], [28, -2]], [[13, 0], [25, 8]], [[4, -14], [13, -20]], [[-13, -3], [-13, 12]], [-22, 3]],
  dash: [[-18, -21], [-12, -11], [1, -1], [[15, -7], [31, -8]], [[14, -1], [30, 1]], [[-7, 1], [-7, 14]], [[-16, 1], [-16, 14]], [-20, -10]],
  parede: [[-3, -30], [-4, -18], [0, 0], [[13, -7], [24, -13]], [[11, 8], [24, 7]], [[6, -26], [14, -34]], [[-15, -20], [-20, -10]], [-14, 18]],
  escala: [[10, -28], [5, -17], [0, 0], [[12, 0], [21, 8]], [[4, 12], [20, 19]], [[13, -27], [22, -37]], [[10, -25], [22, -31]], [-22, 10]],
  mortal: [[5, 20], [2, 9], [-3, -8], [[11, -5], [5, -17]], [[9, 0], [0, -14]], [[12, 6], [12, -4]], [[10, 10], [8, -2]], [-20, 18]],
  rola: [[13, 7], [9, -4], [-7, -3], [[4, -12], [12, -13]], [[-2, 8], [9, 13]], [[17, -2], [14, 13]], [[1, 6], [8, 15]], [-22, -10]],
  desliza: [[-18, -7], [-13, 4], [0, 14], [[15, 9], [32, 17]], [[11, 5], [17, 17]], [[-2, 2], [8, -3]], [[-20, 11], [-23, 20]], [-24, -4]],
  crava: [[11, -22], [6, -11], [-3, 5], [[11, 9], [2, 23]], [[8, 12], [-5, 23]], [[17, -11], [26, -15]], [[13, -4], [22, -6]], [-22, -12]],
  salta: [[9, -31], [4, -19], [0, 0], [[15, -3], [27, 7]], [[-11, 5], [-25, 0]], [[13, -25], [17, -36]], [[-9, -22], [-19, -27]], [-26, 0]],
  sobe: [[4, -32], [2, -20], [0, 0], [[8, 9], [3, 22]], [[-1, 13], [-8, 25]], [[9, -31], [9, -45]], [[-6, -31], [-8, -44]], [-16, 20]],
  voa: [[23, -19], [14, -12], [-4, 0], [[-14, 6], [-28, 9]], [[-10, 10], [-23, 18]], [[24, -22], [35, -30]], [[17, 0], [27, 3]], [-20, -14]],
  barra: [[11, -27], [7, -16], [0, 0], [[15, -8], [30, -4]], [[-10, -1], [-12, 11]], [[17, -14], [25, -8]], [[-5, -12], [-13, -17]], [-26, -2]],
  vence: [[1, -31], [0, -19], [0, 0], [[8, 11], [9, 25]], [[-6, 12], [-8, 25]], [[13, -27], [17, -41]], [[-12, -28], [-16, -41]], [-22, 6]],
  cai: [[-3, -29], [-1, -18], [0, 0], [[12, 3], [16, -10]], [[7, 11], [17, 18]], [[12, -26], [22, -34]], [[-13, -26], [-20, -37]], [6, -34]],
  pende: [[4, -20], [0, -12], [-1, 9], [[4, 21], [0, 34]], [[-4, 22], [-9, 33]], [[7, -25], [5, -38]], [[-6, -25], [-5, -38]], [-18, 10]],
  para: [[2, -32], [0, -20], [0, 0], [[5, 12], [6, 25]], [[-4, 12], [-6, 25]], [[10, -13], [4, -3]], [[-9, -11], [-10, 2]], [-16, 12]],
  coca: [[2, -32], [0, -20], [0, 0], [[5, 12], [6, 25]], [[-4, 12], [-6, 25]], [[13, -20], [9, -33]], [[-9, -11], [-3, -1]], [-16, 12]],
  senta: [[-2, -29], [-3, -17], [0, 0], [[15, -7], [18, 9]], [[13, -3], [12, 10]], [[7, -9], [15, -13]], [[-9, -7], [-10, 5]], [-18, 10]],
  deita: [[26, 6], [14, 4], [-5, 6], [[-14, -3], [-24, 6]], [[-16, 8], [-28, 9]], [[18, -5], [26, -9]], [[7, 10], [0, 12]], [-2, -12]],
  tropeca: [[21, -17], [13, -11], [0, 0], [[4, 12], [15, 17]], [[-10, 5], [-21, 12]], [[22, -4], [31, -9]], [[18, 1], [26, 6]], [-22, -14]],
  aponta: [[2, -32], [0, -20], [0, 0], [[6, 12], [8, 25]], [[-4, 12], [-7, 25]], [[12, -21], [25, -25]], [[-9, -11], [-4, -2]], [-20, 8]],
} satisfies Record<string, Pose>;
type Nome = keyof typeof POSE;
function eu(pose: Nome, x: number, y: number, k = 1, o: { cor?: string; r?: number; lenco?: boolean; vira?: boolean } = {}) {
  const [c, n, q, pf, pt, bf, bt, l] = POSE[pose] as Pose, cor = o.cor ?? TINTA, m = (a: P, b: P, d: P) => `M${a[0]} ${a[1]}Q${b[0]} ${b[1]} ${d[0]} ${d[1]}`, junta = (a: P, b: P, d: P) => `M${a[0]} ${a[1]}L${b[0]} ${b[1]}L${d[0]} ${d[1]}`;
  const L = Math.hypot(l[0], l[1]) || 1, nx = -l[1] / L, ny = l[0] / L, a: P = [n[0] + l[0] * .5 + nx * 5, n[1] + l[1] * .5 + ny * 5], b: P = [n[0] + l[0], n[1] + l[1]], w = 3.6;
  const lenco = o.lenco === false ? '' : t(`M${f1(n[0] + nx * w)} ${f1(n[1] + ny * w)}Q${f1(a[0] + nx * w)} ${f1(a[1] + ny * w)} ${f1(b[0] + nx * w * 1.3)} ${f1(b[1] + ny * w * 1.3)}L${f1(b[0] + l[0] / L * 3)} ${f1(b[1] + l[1] / L * 3)}L${f1(b[0] - nx * w)} ${f1(b[1] - ny * w)}Q${f1(a[0] - nx * w)} ${f1(a[1] - ny * w)} ${f1(n[0] - nx * w)} ${f1(n[1] - ny * w)}z`, TINTA, 1.6, VERM);
  return `<g transform="translate(${x} ${y})${o.r ? ` rotate(${o.r})` : ''} scale(${o.vira ? -k : k} ${k})">${t(junta(q, pt[0], pt[1]) + junta(n, bt[0], bt[1]), cor, 4.6)}${lenco}${t(m(n, [(n[0] + q[0]) / 2 + 1, (n[1] + q[1]) / 2], q), cor, 5.6)}${t(junta(q, pf[0], pf[1]) + junta(n, bf[0], bf[1]), cor, 4.8)}<circle cx="${c[0]}" cy="${c[1]}" r="7.4" fill="${cor}"/>${o.lenco === false ? '' : t(`M${n[0] - 4} ${n[1] - 1}Q${n[0]} ${n[1] + 3} ${n[0] + 4.5} ${n[1] - 2}`, VERM, 4.4)}</g>`;
}

// ——— Peças do jogo ——— y é sempre o chão
const chao = (y = 98, a = 8, b = 112, cor = TINTA) => t(risca([[a, y], [(a + b) / 2, y + j(1)], [b, y]], .8), cor, 2.8) + t(vezes(Math.floor((b - a) / 17), i => `M${a + 10 + i * 17} ${y + 4}l-5 7`), cor, 1.3, 'none', 'opacity=".5"');
const caixa = (x: number, y: number, w: number, h: number, c = '#f5dfae') => t(risca([[x, y], [x, y - h], [x + w, y - h], [x + w, y]], .7, true), TINTA, 2.6, c) + t(w > h * 1.6 ? `M${x} ${y}L${x + w / 2} ${y - h}L${x + w} ${y}M${x + w / 2} ${y - h}V${y}` : `M${x} ${y}L${x + w} ${y - h}M${x} ${y - h}L${x + w} ${y}`, TINTA, 1.5);
const muro = (x: number, y: number, h: number, w = 26, c = '#e9e2d0') => t(risca([[x, y], [x, y - h], [x + w, y - h], [x + w, y]], .7), TINTA, 2.8, c) + t(vezes(Math.floor(h / 11), i => `M${x + 2} ${y - 6 - i * 11}H${x + w - 2}M${x + (i % 2 ? 9 : 17)} ${y - 6 - i * 11}v-10`), TINTA, 1.1, 'none', 'opacity=".55"');
const regua = (x: number, y: number, w: number, r = 0, h = 13) => em(x, y, t(`M0 0H${w}V${h}H0z`, TINTA, 2.4, '#fff3b8') + t(vezes(Math.floor(w / 6), i => `M${4 + i * 6} ${h}v${i % 5 ? -4 : -7}`), TINTA, 1.2), 1, r);
const molaP = (x: number, y: number, h = 24, cor = VERM) => t(`M${x - 11} ${y}h22M${x - 9} ${y - 2}` + vezes(5, i => `L${x + (i % 2 ? -10 : 10)} ${f1(y - 3 - (i + 1) * (h - 6) / 5.4)}`), TINTA, 5) + t(`M${x - 9} ${y - 2}` + vezes(5, i => `L${x + (i % 2 ? -10 : 10)} ${f1(y - 3 - (i + 1) * (h - 6) / 5.4)}`), cor, 2.6) + t(`M${x - 13} ${y - h}h26v-4h-26z`, TINTA, 2, PAPEL);
const dobra = (x: number, y: number, w = 40, h = 28) => t(`M${x} ${y}Q${x + w * .7} ${y - 2} ${x + w} ${y - h}L${x + w - 3} ${y}z`, TINTA, 2.6, PAPEL) + t(`M${x + w - 3} ${y}L${x + w} ${y - h}L${x + w + 9} ${y - h * .45}z`, TINTA, 2, '#dcd4c0');
const rolante = (x: number, y: number, r = 13) => `<circle cx="${x}" cy="${y - r}" r="${r}" fill="${AM}" stroke="${TINTA}" stroke-width="2.6"/><circle cx="${x}" cy="${y - r}" r="${r * .55}" fill="#f3dcb8" stroke="${TINTA}" stroke-width="1.6"/><circle cx="${x}" cy="${y - r}" r="${r * .2}" fill="${TINTA}"/>` + t(`M${x + r + 5} ${y - r - 6}h8M${x + r + 6} ${y - r}h11M${x + r + 5} ${y - r + 6}h7`, TINTA, 1.8);
const vao = (a: number, b: number, y = 98) => chao(y, 6, a) + chao(y, b, 114) + t(`M${a} ${y}l-3 9l4 9M${b} ${y}l4 8l-3 9`, TINTA, 2) + t(vezes(3, i => `M${a + 7 + i * (b - a - 14) / 2} ${y + 8 + i % 2 * 4}v7`), TINTA, 1.4, 'none', 'opacity=".4"');
// A vilã: cara fechada, duas cores, farelo embaixo
const ela = (x: number, y: number, k = 1, r = -10, cara: 'brava' | 'tonta' | 'feliz' | 'gasta' = 'brava') => em(x, y, t('M-17 -32H17V30Q0 38 -17 30z', TINTA, 2.8, '#f5b8c1') + t('M-17 -32H17V-4H-17z', TINTA, 2.6, '#b9cde2') + (cara === 'gasta' ? t('M-19 27Q-8 14 2 26T19 20V40H-19z', PAPEL, 0, PAPEL) + t('M-17 25Q-8 14 2 26T17 20', TINTA, 2.4) : '')
  + (cara === 'tonta' ? t('M-10 4l6 6M-4 4l-6 6M4 4l6 6M10 4l-6 6M-5 19Q0 14 5 19', TINTA, 2.2) : cara === 'feliz' ? t('M-10 8Q-7 3 -4 8M4 8Q7 3 10 8M-7 15Q0 23 7 15', TINTA, 2.2) : `<circle cx="-6" cy="8" r="2.3" fill="${TINTA}"/><circle cx="6" cy="8" r="2.3" fill="${TINTA}"/>` + t('M-11 1L-3 5M11 1L3 5M-6 20Q0 15 6 20', TINTA, 2.4)), k, r);
const farelo = (x: number, y: number, n = 7) => vezes(n, i => `<circle cx="${f1(x + j(16) + i)}" cy="${f1(y - hash(i * 3.1) * 6)}" r="${f1(1 + hash(i) * 1.6)}" fill="#e58f9c"/>`);
const rasto = (x: number, y: number, w = 30) => `<path d="M${x} ${y}q${w / 2} -6 ${w} 0" stroke="${PAPEL}" stroke-width="13" fill="none" stroke-linecap="round"/>`;

// ——— Papelaria e símbolos ———
const estrelaP = (x: number, y: number, r = 14, cor = AM, ang = -8) => em(x, y, t(risca(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i & 1 ? r * .45 : r; return [Math.cos(a) * q, Math.sin(a) * q] as P; }), r * .05, true), TINTA, Math.max(1.6, r * .16), cor), 1, ang);
const raioP = (x: number, y: number, k = 1, cor = AM, r = 0) => em(x, y, t('M5 -27L-13 4H-1L-6 27L14 -6H2z', TINTA, 2.8, cor), k, r);
const alvoP = (x: number, y: number, r = 24) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${PAPEL}" stroke="${TINTA}" stroke-width="2.6"/><circle cx="${x}" cy="${y}" r="${r * .66}" fill="${RS}" stroke="${VERM}" stroke-width="2.4"/><circle cx="${x}" cy="${y}" r="${r * .27}" fill="${VERM}" stroke="${TINTA}" stroke-width="1.8"/>`;
const visto = (x: number, y: number, k = 1, cor = VERM) => em(x, y, t('M-10 0L-3 9L13 -12', TINTA, 7.4) + t('M-10 0L-3 9L13 -12', cor, 4.4), k);
const lapisP = (x: number, y: number, k = 1, r = 30, cor = AM) => em(x, y, t('M0 0L-7 -16L7 -16z', TINTA, 2.2, '#f3dcb8') + t('M0 0L-2.6 -6L2.6 -6z', TINTA, 1.4, TINTA) + t('M-7 -16H7V-60H-7z', TINTA, 2.4, cor) + t('M-2.4 -17V-59M2.4 -17V-59', TINTA, 1) + t('M-7 -60H7V-66H-7z', TINTA, 2, '#cfc9b9') + t('M-7 -66Q-7 -76 0 -76T7 -66z', TINTA, 2.2, '#f58ca0'), k, r);
const livroP = (x: number, y: number, k = 1, r = 0, cor = AM, tit = '') => em(x, y, t('M-22 -29H21V29H-22z', TINTA, 2.8, cor) + t('M-22 -29H-14V29H-22z', TINTA, 1.6, 'rgba(28,28,34,.18)') + t(vezes(5, i => `M-26 ${-22 + i * 11}q-2 -5 8 -3`), TINTA, 1.8) + t('M-8 -20H16V-4H-8z', TINTA, 1.8, PAPEL) + (tit ? letra(tit, 4, -7, 13, TINTA, 0) : t('M-4 -14H12M-4 -9H8', GRAF, 1.4)), k, r);
const folhaP = (x: number, y: number, k = 1, r = 0, dentro = '', cor = PAPEL) => em(x, y, t('M-19 -26H11L20 -17V26H-19z', TINTA, 2.6, cor) + t('M11 -26V-17H20', TINTA, 2, '#e4dcc8') + (dentro || t('M-12 -12H12M-12 -4H12M-12 4H12M-12 12H4', '#9db8c9', 1.6)), k, r);
const planta = (x: number, y: number, k = 1, r = 0, dentro = '') => em(x, y, t('M-28 -21H28V21H-28z', TINTA, 2.6, NOITE) + `<path d="M-19 -21V21M-9 -21V21M1 -21V21M11 -21V21M20 -21V21M-28 -11H28M-28 0H28M-28 11H28" stroke="#fff" stroke-width=".8" opacity=".25"/>` + (dentro || t('M-20 13V-11H-2V13M-2 1H16V13M-20 13H20M-14 -11V1H-2', '#dcebf5', 1.8)), k, r);
const gibiP = (x: number, y: number, k = 1, r = 0, s = 'POF!') => em(x, y, t(Array.from({ length: 18 }, (_, i) => { const a = i * Math.PI / 9, q = i & 1 ? 20 : 30 + 4 * hash(i); return `${i ? 'L' : 'M'}${f1(Math.cos(a) * q * 1.15)} ${f1(Math.sin(a) * q * .9)}`; }).join('') + 'z', TINTA, 2.8, AM) + letra(s, 0, 7, 19, VERM, -6), k, r);
const quadroP = (x: number, y: number, w: number, h: number, dentro = '', cor = '#fff6df') => t(risca([[x, y], [x + w, y - 2], [x + w - 2, y + h], [x + 1, y + h + 2]], .5, true), TINTA, 3, cor) + dentro;
const bandeira = (x: number, y: number, h = 50, cor = VERM, s = '') => t(`M${x} ${y}V${y - h}`, TINTA, 3) + t(`M${x} ${y - h}Q${x + 13} ${y - h - 6} ${x + 26} ${y - h + 1}L${x + 21} ${y - h + 10}L${x + 27} ${y - h + 19}Q${x + 13} ${y - h + 13} ${x} ${y - h + 20}z`, TINTA, 2.2, cor) + (s ? letra(s, x + 12, y - h + 15, 13, PAPEL, 0, 'none') : '');
const relogioP = (x: number, y: number, r = 22, ang = 60) => t(`M${x - 5} ${y - r - 7}h10M${x} ${y - r - 7}v7`, TINTA, 3) + `<circle cx="${x}" cy="${y}" r="${r}" fill="${PAPEL}" stroke="${TINTA}" stroke-width="3"/>` + t(vezes(12, i => { const a = i * Math.PI / 6; return `M${f1(x + Math.cos(a) * (r - 3))} ${f1(y + Math.sin(a) * (r - 3))}L${f1(x + Math.cos(a) * (r - 6))} ${f1(y + Math.sin(a) * (r - 6))}`; }), TINTA, 1.4) + t(`M${x} ${y}V${y - r * .62}`, TINTA, 2.8) + t(`M${x} ${y}l${f1(Math.sin(ang / 57.3) * r * .55)} ${f1(-Math.cos(ang / 57.3) * r * .55)}`, VERM, 2.8);
const tacaP = (x: number, y: number, k = 1, cor = OURO, s = '') => em(x, y, t('M-13 -24Q-26 -24 -23 -12Q-20 -3 -9 -4M13 -24Q26 -24 23 -12Q20 -3 9 -4', TINTA, 2.6) + t('M-15 -28H15Q15 -2 0 2Q-15 -2 -15 -28z', TINTA, 2.8, cor) + t('M0 2V12M-12 20H12V13H-12z', TINTA, 2.8, cor) + (s ? letra(s, 0, -9, 15, TINTA, 0, 'none') : ''), k);
const maoP = (x: number, y: number, k = 1, r = 0, vira = false) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${vira ? -k : k} ${k})">${t('M-9 26L-10 8Q-17 -1 -12 -4Q-8 -5 -6 1L-7 -16Q-6 -20 -2.6 -17L-1 -4L0 -19Q3 -23 5.4 -18L5 -4L7 -16Q10.4 -19 12 -14L10.6 -1L13 -9Q16.6 -11 17 -6L13 13L12 26z', TINTA, 2.6, PAPEL)}</g>`;
const compassoP = (x: number, y: number, k = 1, r = 0) => em(x, y, t('M0 -30L-15 24M0 -30L15 24', TINTA, 5.4) + t('M0 -30L-15 24M0 -30L15 24', '#c3d2dc', 2.4) + `<circle cx="0" cy="-31" r="5.6" fill="${VERM}" stroke="${TINTA}" stroke-width="2.2"/>` + t('M-9 4H9', TINTA, 2.2) + t('M-15 24l-1 6M15 24l1 6', TINTA, 2.2), k, r);
const estrada = (cor = CREME) => t('M44 34Q58 52 36 68T18 112H102Q88 84 74 68T64 34z', TINTA, 2.6, cor) + t('M54 42Q62 56 52 70T56 106', TINTA, 2, 'none', 'stroke-dasharray="7 7"');
const infinitoP = (x: number, y: number, k = 1, cor = VERM) => em(x, y, t('M0 0C-12 -20 -34 -16 -34 0S-12 20 0 0S34 -16 34 0S12 20 0 0z', TINTA, 11) + t('M0 0C-12 -20 -34 -16 -34 0S-12 20 0 0S34 -16 34 0S12 20 0 0z', cor, 5.6), k);
const veloz = (x: number, y: number, n = 4, w = 26, cor = TINTA) => t(vezes(n, i => `M${x + (i % 2) * 8} ${y + i * 9}h${w - (i % 3) * 7}`), cor, 2);
const osso = (x: number, y: number) => vezes(3, i => estrelaP(x - 16 + i * 16, y - (i % 2) * 5, 5, AM, i * 20)); // estrelinhas de quem levou uma pancada
const coroa = (x: number, y: number, k = 1) => em(x, y, t('M-16 8L-19 -11L-8 -2L0 -15L8 -2L19 -11L16 8z', TINTA, 2.6, OURO) + t('M-15 13H15', TINTA, 3), k);
const interroga = (x: number, y: number, tam = 40, cor = VERM) => letra('?', x, y, tam, cor, 8);
const balao = (x: number, y: number, s: string, tam = 15, w = 40) => t(`M${x - w / 2} ${y - 15}Q${x} ${y - 21} ${x + w / 2} ${y - 15}Q${x + w / 2 + 5} ${y - 4} ${x + w / 2 - 2} ${y + 5}Q${x} ${y + 9} ${x - w / 2 + 14} ${y + 6}L${x - w / 2 + 4} ${y + 15}L${x - w / 2 + 5} ${y + 5}Q${x - w / 2 - 5} ${y - 5} ${x - w / 2} ${y - 15}z`, TINTA, 2.2, PAPEL) + letra(s, x, y + 1, tam, TINTA, 0, 'none');
const pilha = (x: number, y: number, n: number, w = 44) => vezes(n, i => t(`M${x - w / 2 + (i % 3) * 3 - 3} ${y - i * 8}h${w}v-8h-${w}z`, TINTA, 2.2, [AM, AZ, VERM, VD, RX, CREME][i % 6]));
const risquinhos = (x: number, y: number, n: number) => vezes(Math.ceil(n / 5), k => t(vezes(Math.min(5, n - k * 5), i => i === 4 ? `M${x + k * 25 - 3} ${y + 15}l22 -13` : `M${x + k * 25 + i * 5} ${y}l${f1(j(1))} 17`), k % 2 ? VERM : TINTA, 2.4));

// Dos Cadernos 4 e 5: avião e tsuru dobrados, e um caderno aberto visto de cima
const aviaoP = (x: number, y: number, k = 1, r = 0) => em(x, y, t('M-46 -7L52 3L-28 2z', TINTA, 2.6, '#cfdde0') + t('M-54 1L52 3L-34 15z', TINTA, 2.6, PAPEL) + t('M-42 8L52 3L-22 25z', TINTA, 2.6, '#e4ecec'), k, r);
const tsuruP = (x: number, y: number, k = 1) => em(x, y, t('M-10 4L-44 -16L-2 10z', TINTA, 2, '#df8468') + t('M6 4L30 -20L26 -4L12 10z', TINTA, 2, '#f6a98f') + t('M30 -20L42 -15L28 -12z', TINTA, 2, '#df8468') + t('M-6 0L-14 -34L4 0z', TINTA, 2, '#df8468') + t('M-12 2L12 0L8 15L-4 15z', TINTA, 2, '#f6a98f') + t('M-10 2L12 1L20 -38z', TINTA, 2, '#f6a98f'), k);
const livrinho = (x: number, y: number, k = 1, cor = AZ) => em(x, y, `<ellipse rx="26" ry="14" fill="${cor}" opacity=".3"/>` + t('M-15 -8H15V9H-15z', TINTA, 1.8, cor) + t('M0 -8V9', TINTA, 1.6), k, -8);

// ——— Fundos ———
let cur = ''; // para os recortes não se confundirem quando há várias figurinhas na mesma página
const mancha = (c: string) => { const p = Array.from({ length: 11 }, (_, i) => { const a = i * Math.PI / 5.5, r = 47 + j(5); return [60 + Math.cos(a) * r * 1.06, 60 + Math.sin(a) * r * .95] as P; }); return `<path d="${risca(p, 3, true)}" fill="${c}"/>`; };
const FUNDO: Record<string, () => string> = {
  am: () => mancha('#ffe998'), az: () => mancha('#cbe3ef'), vd: () => mancha('#d5e8ca'), rx: () => mancha('#e3d6f5'), rs: () => mancha('#fad7d1'), cr: () => mancha('#efe6cd'), cz: () => mancha('#e2ddd0'),
  pauta: () => `<rect width="120" height="120" fill="#fffdf6"/><path d="M0 18H120M0 34H120M0 50H120M0 66H120M0 82H120M0 98H120M0 114H120" stroke="#c9dbe3" stroke-width="1.4"/><path d="M18 0V120" stroke="#f0a7a1" stroke-width="1.4"/>`,
  obra: () => `<rect width="120" height="120" fill="${NOITE}"/><path d="M15 0V120M30 0V120M45 0V120M60 0V120M75 0V120M90 0V120M105 0V120M0 15H120M0 30H120M0 45H120M0 60H120M0 75H120M0 90H120M0 105H120" stroke="#fff" stroke-width=".9" opacity=".18"/>`,
  gibi: () => { let p = ''; for (let y = 0; y < 13; y++) for (let x = 0; x < 13; x++) { const r = 4.2 * (y / 13); if (r > .6) p += `M${f1(x * 10 + (y & 1) * 5 + r)} ${y * 10}a${f1(r)} ${f1(r)} 0 1 1 -.1 0`; } return `<rect width="120" height="120" fill="#ffe49a"/><path d="${p}" fill="#f2a36b" opacity=".6"/>`; },
  sol: () => `<rect width="120" height="120" fill="#fff1b8"/>` + `<path d="${vezes(12, i => { const a = i * Math.PI / 6, b = a + .26; return `M60 60L${f1(60 + Math.cos(a) * 95)} ${f1(60 + Math.sin(a) * 95)}L${f1(60 + Math.cos(b) * 95)} ${f1(60 + Math.sin(b) * 95)}z`; })}" fill="#ffd456"/>`,
  verm: () => `<rect width="120" height="120" fill="#f7cfc8"/>` + t(vezes(11, i => `M${i * 14 - 20} 120L${i * 14 + 22} 0`), '#eeaaa1', 3),
  noite: () => `<rect width="120" height="120" fill="#33304a"/>` + vezes(12, i => `<circle cx="${f1(hash(i * 5.3) * 120)}" cy="${f1(hash(i * 9.1) * 70)}" r="${f1(.9 + hash(i) * 1.3)}" fill="#fff6d8"/>`),
  dobras: () => `<rect width="120" height="120" fill="#e2eef0"/><path d="M-10 120L34 62L78 120zM52 120L92 52L134 120z" fill="#bcdad6"/><path d="M34 62L40 92L30 120H78zM92 52L99 86L88 120H134z" fill="#a5cbc5"/><path d="M0 0H120L0 60z" fill="#fff" opacity=".45"/>`,
  rasgo: () => `<rect width="120" height="120" fill="#3c201e"/><path d="M0 20L50 0H0zM120 60L70 120H120zM60 40L104 22L90 66zM10 70L46 88L18 118z" fill="#fff" opacity=".05"/>`,
  limpo: () => '',
};
const GIZ = '#e6f1f8';

// ——— Uma cena por conquista ——— [fundo, desenho]
type Cena = readonly [string, () => string];
export const CENA: Record<string, Cena> = {
  // Campanha
  'primeiro-rabisco': ['pauta', () => lapisP(96, 60, .8, 24) + eu('corre', 50, 72, 1.15) + chao(98) + t('M96 62Q88 74 78 74', TINTA, 2, 'none', 'stroke-dasharray="3 5"')],
  'cinco-paginas': ['am', () => folhaP(38, 66, .95, -12) + folhaP(60, 62, .95, 0) + folhaP(82, 66, .95, 12) + letra('3', 60, 74, 34, VERM)],
  'dez-paginas': ['az', () => t('M60 32V98M60 34Q38 22 12 32V94Q38 86 60 98Q82 86 108 94V32Q82 22 60 34', TINTA, 2.8, PAPEL) + t('M60 34Q78 8 98 18Q92 60 60 98', TINTA, 2.6, '#fff8df') + letra('8', 36, 74, 34, TINTA)],
  'quinze-paginas': ['vd', () => vezes(3, i => folhaP(26 + i * 34, 44, .62, 0, eu((['corre', 'salta', 'rola'] as const)[i], 0, 4, .62))) + vezes(3, i => folhaP(26 + i * 34, 86, .62, 0, eu((['desliza', 'mortal', 'vence'] as const)[i], 0, 3, .62)))],
  'caderno-escolar': ['am', () => livroP(42, 66, 1.05, -8, AM, '1') + eu('salta', 80, 60, .95) + t('M62 88Q76 96 96 90', TINTA, 2)],
  'caderno-projeto': ['obra', () => compassoP(86, 62, 1.05, 12) + t('M10 96H70V60H34V96M34 78H70', GIZ, 2.4) + eu('corre', 40, 40, .82, { cor: PAPEL })],
  'caderno-gibi': ['gibi', () => quadroP(12, 22, 62, 74, t('M22 90V58H40V90M46 90V46H64V90', '#c9b98d', 2)) + eu('voa', 74, 62, 1.08) + t('M72 30l8 -6M75 40l11 -2M75 84l10 5', TINTA, 2.4)],
  'cinco-estrelas': ['am', () => estrelaP(60, 56, 30) + estrelaP(22, 90, 10, PAPEL) + estrelaP(98, 88, 10, PAPEL) + estrelaP(24, 26, 9, PAPEL) + estrelaP(98, 28, 9, PAPEL)],
  'quinze-estrelas': ['noite', () => t('M20 82L38 48L62 58L80 28L102 44', '#d6cfee', 1.8, 'none', 'stroke-dasharray="4 4"') + ([[20, 82, 9], [38, 48, 11], [62, 58, 8], [80, 28, 13], [102, 44, 9]] as const).map(([x, y, r]) => estrelaP(x, y, r)).join('') + letra('15', 78, 98, 28, AM, -4, '#33304a')],
  'trinta-estrelas': ['noite', () => eu('sobe', 46, 78, 1, { cor: PAPEL }) + vezes(9, i => estrelaP(18 + hash(i * 3) * 90, 14 + hash(i * 7) * 40, 5 + hash(i) * 5)) + estrelaP(58, 26, 12) + letra('30', 90, 98, 28, AM, -4, '#33304a') + chao(106, 8, 74, PAPEL)],
  'quarenta-cinco-estrelas': ['sol', () => livroP(34, 76, .74, -10, AM) + livroP(86, 76, .74, 10, VERM) + livroP(60, 72, .84, 0, NOITE) + estrelaP(60, 30, 20, AM) + estrelaP(28, 34, 11, AM, -20) + estrelaP(92, 34, 11, AM, 14)],
  'escola-impecavel': ['pauta', () => folhaP(58, 62, 1.35, -4, t('M-12 0H12M-12 7H12M-12 14H4', '#9db8c9', 1.6)) + letra('10', 58, 56, 34, VERM, -8) + t('M38 60Q58 68 80 58', VERM, 2.6) + estrelaP(94, 92, 14)],
  'projeto-impecavel': ['obra', () => planta(56, 66, 1.35, -5) + estrelaP(28, 28, 10) + estrelaP(52, 21, 10) + estrelaP(76, 24, 10) + compassoP(98, 78, .72, 16)],
  'gibi-impecavel': ['gibi', () => em(60, 62, t('M-32 -42H32V42H-32z', TINTA, 3, PAPEL) + t('M-26 -36H26V-10H-26zM-26 -4H-3V36H-26zM3 -4H26V36H3z', TINTA, 2.2, '#cfe4ef')) + eu('salta', 60, 38, .55) + estrelaP(46, 78, 9) + estrelaP(75, 78, 9) + em(60, 62, t('M-40 -50H40V50H-40z', '#7fb0cc', 2.4, 'rgba(255,255,255,.18)'))],
  'primeiro-desafio': ['vd', () => folhaP(58, 62, 1.35, 5) + visto(64, 64, 1.9)],
  'dez-desafios': ['am', () => livroP(52, 64, 1.2, -6, AZ) + visto(60, 78, 1.1) + letra('10', 92, 42, 32, VERM)],
  'vinte-cinco-desafios': ['cz', () => pilha(48, 98, 7, 56) + visto(66, 34, 1.4) + letra('25', 92, 72, 30, TINTA)],
  'quarenta-cinco-desafios': ['sol', () => vezes(4, i => folhaP(30 + i * 20, 72 - (i % 2) * 5, .8, -12 + i * 8, visto(0, 2, .8))) + letra('45', 60, 40, 38, VERM)],
  'v2-tres-paginas-ouro': ['cr', () => vezes(3, i => folhaP(30 + i * 30, 68 - (i === 1 ? 7 : 0), .95, -10 + i * 10, estrelaP(0, 2, 13), '#ffeeb0'))],
  'v2-sete-paginas-ouro': ['pauta', () => t('M18 6V114', OURO, 9) + t('M18 6V114', TINTA, 1.4) + vezes(7, i => estrelaP(18, 14 + i * 15.4, 7)) + letra('7', 74, 82, 62, OURO, -5, TINTA)],
  'v2-doze-paginas-ouro': ['sol', () => livroP(58, 64, 1.45, -6, '#8f2a25') + em(58, 64, t('M-24 -34H22V34H-24z', OURO, 2.6), 1.1, -6) + estrelaP(63, 78, 13) + letra('12', 62, 46, 20, TINTA, -6)],
  'v2-duas-estrelas-caderno-1': ['az', () => folhaP(56, 62, 1.35, -4, t('M-12 8H12M-12 15H6', '#9db8c9', 1.6), '#dcebf7') + estrelaP(46, 50, 12) + estrelaP(70, 48, 12) + letra('A', 92, 98, 28, '#2468b0')],
  'v2-duas-estrelas-caderno-2': ['obra', () => planta(60, 52, 1.35, 3) + em(60, 92, t('M-34 -11H34V11H-34z', VERM, 3) + letra('OK', 0, 8, 22, '#ff8b82', 0, 'none'), 1, -5) + estrelaP(34, 26, 10) + estrelaP(86, 24, 10)],
  'v2-duas-estrelas-caderno-3': ['gibi', () => em(60, 64, t('M0 -32V32M0 -32Q-22 -40 -44 -32V30Q-22 24 0 32Q22 24 44 30V-32Q22 -40 0 -32', TINTA, 2.8, PAPEL) + t('M-36 -24H-8V-2H-36zM-36 4H-8V22H-36zM8 -24H36V22H8z', TINTA, 1.8, '#ffd9c7')) + estrelaP(82, 54, 12) + estrelaP(82, 78, 9) + eu('corre', 38, 54, .5)],
  'v2-tarefas-caderno-1': ['am', () => livroP(56, 62, 1.35, 4, AM) + visto(48, 82, .8) + visto(64, 82, .8) + visto(80, 82, .8)],
  'v2-tarefas-caderno-2': ['obra', () => planta(54, 62, 1.45) + em(82, 66, `<circle r="19" fill="#cfe4ef" fill-opacity=".8" stroke="${TINTA}" stroke-width="3.6"/>` + t('M13 14L28 30', TINTA, 6.4) + visto(0, 1, .9))],
  'v2-tarefas-caderno-3': ['gibi', () => quadroP(12, 16, 58, 50, gibiP(41, 42, .72, 0, 'ZUM')) + quadroP(20, 72, 80, 34, t('M30 86H66M30 94H54', GRAF, 1.8)) + lapisP(74, 96, .82, 26, VERM) + visto(92, 88, .9)],
  'v2-limpo-caderno-1': ['limpo', () => mancha('#fdf3cf') + livroP(58, 64, 1.4, -5, '#ffe98f') + t('M24 28l-7 -7M96 28l8 -8M100 52h10M18 54H8', OURO, 3) + estrelaP(64, 82, 9, PAPEL)],
  'v2-limpo-caderno-2': ['obra', () => t('M16 98H104M24 98V56H60V98M60 98V34H98V98M24 77H60M60 66H98', GIZ, 2.8) + t('M24 48H60M24 44v8M60 44v8', '#ff9d5c', 2) + visto(80, 52, 1.2)],
  'v2-limpo-caderno-3': ['gibi', () => eu('para', 62, 76, 1.25) + t('M62 48Q34 60 30 98Q46 92 60 98', TINTA, 2.4, VERM) + eu('coca', 64, 76, 1.2, { lenco: false }) + chao(107) + estrelaP(95, 32, 13)],
  'v2-releitura': ['vd', () => livroP(60, 64, 1.05, 0, VD) + t('M24 74A40 40 0 0 1 86 28M96 54A40 40 0 0 1 34 100', VERM, 4) + t('M74 24L88 28L84 42M46 104L32 100L37 86', VERM, 4)],
  'v2-tarefas-cinco': ['az', () => vezes(5, i => folhaP(26 + i * 17, 60 + Math.abs(i - 2) * 5, .68, -16 + i * 8)) + visto(60, 86, 1.5) + letra('5', 98, 102, 26, TINTA)],
  'v2-tarefas-dez': ['rx', () => t('M22 26H98V102H22z', TINTA, 2.8, PAPEL) + vezes(10, i => t(`M${32 + (i % 2) * 34} ${36 + Math.floor(i / 2) * 13}h8v8h-8z`, TINTA, 1.8) + em(38 + (i % 2) * 34, 38 + Math.floor(i / 2) * 13, t('M-4 1L-1 5L6 -5', VERM, 2.6)) + t(`M${45 + (i % 2) * 34} ${41 + Math.floor(i / 2) * 13}h12`, GRAF, 1.6)) + em(60, 24, t('M-13 -5H13V6H-13z', TINTA, 2.4, OURO))],

  // Parkour
  'move-speed': ['cr', () => chao() + caixa(48, 98, 26, 27) + eu('speed', 60, 58, 1.12) + veloz(8, 48, 3, 18)],
  'move-kong': ['am', () => chao() + caixa(48, 98, 48, 25) + eu('kong', 50, 58, 1.12) + veloz(8, 40, 3, 16)],
  'move-lazy': ['vd', () => chao() + caixa(34, 98, 28, 28) + eu('lazy', 60, 58, 1.1) + letra('ufa', 98, 32, 17, GRAF)],
  'move-dash': ['rs', () => chao() + caixa(34, 98, 26, 36) + eu('dash', 54, 48, 1.1) + t('M94 38l12 -3M96 48h14M94 58l10 4', VERM, 2.6)],
  'move-wallrun': ['az', () => muro(80, 106, 92, 32) + eu('parede', 53, 58, 1.12) + t('M44 104Q48 92 54 86', TINTA, 2, 'none', 'stroke-dasharray="3 5"')],
  'move-climb': ['cr', () => chao(106, 6, 74) + muro(70, 106, 70, 42) + eu('escala', 46, 74, 1.12) + farelo(64, 106, 4)],
  'move-flip': ['rx', () => chao(108) + eu('mortal', 60, 58, 1.2) + t('M24 72A40 40 0 1 1 92 76', VERM, 3, 'none', 'stroke-dasharray="9 6"') + t('M84 70L93 78L100 67', VERM, 3)],
  'move-roll': ['vd', () => chao(98) + eu('rola', 62, 80, 1.15) + t('M26 90Q14 66 36 50M20 54L37 49L38 64', TINTA, 2.4) + farelo(30, 98, 4)],
  'move-slide': ['am', () => chao(104) + regua(24, 34, 84, -3, 17) + t('M36 34V10M96 31V10', TINTA, 2.4) + eu('desliza', 60, 80, 1.15)],
  'move-precision': ['rs', () => t('M46 114V96H78V114', TINTA, 2.8, PAPEL) + alvoP(62, 95, 9) + eu('crava', 62, 66, 1.12) + t('M20 60Q30 36 48 34', TINTA, 2, 'none', 'stroke-dasharray="3 5"')],
  'move-jump': ['az', () => vao(38, 84, 100) + eu('salta', 60, 62, 1.15) + t('M22 90Q26 66 34 58', TINTA, 2, 'none', 'stroke-dasharray="3 5"')],
  'move-mola': ['rs', () => chao(108) + molaP(58, 108, 32) + eu('sobe', 60, 52, 1) + t('M40 84V70M76 84V70M34 76V66M82 76V66', VERM, 2.4)],
  'move-dobra': ['am', () => chao(104, 6, 70) + dobra(28, 104, 44, 34) + eu('voa', 82, 52, 1.05)],
  'move-barreira': ['vd', () => chao(104) + rolante(60, 104, 15) + eu('barra', 52, 50, 1.12)],
  'quatro-vaults': ['cr', () => chao(106) + vezes(4, i => caixa(12 + i * 25, 106, 20, 18)) + eu('speed', 24, 76, .55) + eu('kong', 46, 62, .55) + eu('lazy', 76, 62, .55) + eu('dash', 100, 76, .55) + letra('4', 60, 32, 32, VERM)],
  'seis-manobras': ['az', () => eu('salta', 60, 60, 1.1) + vezes(6, i => { const a = i * Math.PI / 3 - .5; return estrelaP(60 + Math.cos(a) * 46, 56 + Math.sin(a) * 42, 7, [AM, VERM, VD, AM, RX, PAPEL][i]); }) + letra('6', 98, 106, 26, TINTA)],
  'dez-manobras': ['rx', () => eu('mortal', 36, 42, .8) + eu('salta', 86, 44, .75) + eu('desliza', 38, 88, .75) + letra('10', 84, 100, 40, VERM) + t('M50 24Q62 14 76 24', TINTA, 2, 'none', 'stroke-dasharray="4 5"')],
  'todas-manobras': ['sol', () => em(60, 62, t('M-40 40H40V28H-40zM-26 28H26V14H-26z', TINTA, 2.8, PAPEL)) + eu('vence', 60, 50, 1.05) + letra('14', 60, 101, 17, VERM, 0) + coroa(61, 9, .55)],
  'cinco-wallrun': ['az', () => muro(8, 110, 100, 22) + muro(90, 110, 100, 22) + eu('parede', 66, 74, .8) + eu('parede', 54, 34, .8, { vira: true }) + letra('×5', 60, 108, 26, VERM)],
  'cinco-precision': ['rs', () => vezes(5, i => t(`M${12 + i * 21} 112V${98 - i * 11}h13V112`, TINTA, 2.4, i === 4 ? AM : PAPEL)) + eu('crava', 92, 32, .85) + t('M20 88Q28 70 38 78Q48 58 60 67Q68 48 78 55', VERM, 2.2, 'none', 'stroke-dasharray="3 5"')],
  'v2-dupla-speed-roll': ['vd', () => chao() + caixa(28, 98, 20, 22) + eu('speed', 36, 64, .8) + eu('rola', 86, 84, .85) + t('M58 56Q74 56 80 66', TINTA, 2, 'none', 'stroke-dasharray="3 5"')],
  'v2-dupla-kong-dash': ['am', () => chao() + caixa(12, 98, 40, 20) + caixa(74, 98, 20, 34) + eu('kong', 28, 66, .75) + eu('dash', 86, 50, .75) + t('M52 34h16M62 28l7 6l-7 6', VERM, 2.8)],
  'v2-dupla-lazy-slide': ['cr', () => chao() + caixa(16, 98, 20, 22) + eu('lazy', 34, 66, .75) + regua(70, 56, 42, -3, 11) + eu('desliza', 88, 82, .7) + letra('zzz', 42, 24, 18, GRAF)],
  'v2-dupla-wall-climb': ['az', () => muro(52, 110, 92, 18) + eu('parede', 32, 62, .85) + eu('escala', 90, 70, .85, { vira: true })],
  'v2-dupla-flip-roll': ['noite', () => chao(106, 8, 112, PAPEL) + `<path d="M60 0L20 106H100z" fill="#fff6d8" opacity=".25"/>` + eu('mortal', 44, 46, .9, { cor: PAPEL }) + eu('rola', 82, 91, .85, { cor: PAPEL })],
  'v2-dupla-precision-dobra': ['am', () => dobra(6, 106, 38, 30) + t('M80 112V84H104V112', TINTA, 2.6, PAPEL) + eu('crava', 92, 58, .92) + t('M42 72Q56 36 76 44', VERM, 2.4, 'none', 'stroke-dasharray="4 5"') + alvoP(92, 84, 6)],
  'v2-dupla-mola-barreira': ['vd', () => chao(106) + molaP(28, 106, 26) + rolante(82, 106, 13) + eu('voa', 60, 44, 1) + t('M30 74Q34 58 42 52', TINTA, 2, 'none', 'stroke-dasharray="3 5"')],
  'v2-dupla-speed-wall': ['rs', () => chao(106, 4, 84) + caixa(14, 106, 20, 20) + eu('speed', 26, 76, .72) + muro(86, 110, 98, 26) + eu('parede', 66, 50, .85) + veloz(2, 44, 3, 14)],
  'v2-dupla-slide-precision': ['az', () => regua(4, 44, 50, 0, 12) + chao(98, 4, 62) + eu('desliza', 30, 76, .75) + t('M82 112V92H104V112', TINTA, 2.6, PAPEL) + eu('crava', 92, 68, .88)],
  'v2-dupla-flip-dobra': ['rx', () => dobra(8, 108, 46, 36) + eu('mortal', 82, 44, 1) + t('M52 66Q56 40 68 34', TINTA, 2.2, 'none', 'stroke-dasharray="3 5"') + t('M96 66Q108 50 100 32', VERM, 2.6)],
  'v2-oito-speed': ['cr', () => chao() + vezes(4, i => caixa(6 + i * 28, 98, 16, 16)) + eu('speed', 62, 62, .95) + letra('×8', 98, 34, 28, VERM) + veloz(6, 44, 4, 30)],
  'v2-oito-kong': ['am', () => maoP(40, 62, 1.35, -8) + maoP(80, 62, 1.35, 8, true) + letra('×8', 60, 112, 26, VERM)],
  'v2-oito-lazy': ['vd', () => chao() + caixa(28, 98, 62, 24, '#f6c9c4') + eu('senta', 56, 66, 1.05) + letra('×8', 98, 36, 26, VERM) + letra('z', 74, 30, 18, GRAF) + letra('z', 82, 20, 14, GRAF)],
  'v2-oito-dash': ['rs', () => eu('dash', 48, 62, 1.25) + t('M92 40l14 -8M96 52l16 -2M94 64l16 5M88 74l12 10', TINTA, 3) + letra('×8', 34, 106, 26, VERM)],
  'v2-oito-roll': ['vd', () => chao() + eu('rola', 26, 82, .72) + eu('rola', 60, 82, .72, { r: 90 }) + eu('rola', 94, 82, .72, { r: 0 }) + t('M14 50Q30 34 44 50T76 50T106 48', VERM, 2.8) + letra('×8', 60, 34, 26, TINTA)],
  'v2-oito-slide': ['az', () => vezes(3, i => regua(10 + i * 34, 40 - i * 7, 30, 0, 11)) + chao(102) + eu('desliza', 58, 80, 1.05) + letra('×8', 98, 74, 24, VERM)],
  'v2-oito-flip': ['rx', () => eu('mortal', 60, 60, .95) + eu('mortal', 24, 82, .55, { r: 70 }) + eu('mortal', 96, 82, .55, { r: 200 }) + t('M20 62Q60 -6 100 62', VERM, 2.6, 'none', 'stroke-dasharray="7 6"') + letra('×8', 60, 112, 24, TINTA)],
  'v2-oito-climb': ['cz', () => t('M4 112L40 34L56 58L80 14L116 112z', TINTA, 3, '#dcd6c6') + t('M80 14L69 34L79 30L86 38L92 32z', TINTA, 2, PAPEL) + eu('escala', 40, 72, .72) + bandeira(80, 16, 13, VERM) + letra('×8', 92, 98, 26, VERM)],
  'v2-trinca-aerea': ['az', () => t('M10 34q8 -12 18 -5q12 -8 18 5zM78 26q7 -10 16 -4q10 -6 15 5z', TINTA, 2, PAPEL) + eu('voa', 34, 68, .75) + eu('mortal', 66, 52, .75) + eu('sobe', 96, 84, .75)],
  'v2-oito-tipos-limpo': ['pauta', () => livroP(56, 64, 1.45, -4, '#7f9dbb', 'A–Z') + letra('8', 62, 92, 30, PAPEL, -4, TINTA) + visto(98, 96, 1.1)],

  // Flow e precisão
  'combo-3': ['am', () => raioP(60, 58, 1.35) + letra('3', 92, 100, 32, TINTA)],
  'combo-6': ['am', () => raioP(42, 54, 1.05) + raioP(72, 60, 1.25, VERM) + letra('6', 100, 104, 32, TINTA)],
  'combo-10': ['az', () => t('M8 74Q22 34 36 74T64 74T92 74T114 60', VERM, 4) + t('M34 36V18L52 14V32', TINTA, 2.8) + `<ellipse cx="30" cy="37" rx="6" ry="4.4" fill="${TINTA}"/><ellipse cx="48" cy="33" rx="6" ry="4.4" fill="${TINTA}"/>` + letra('10', 88, 48, 34, TINTA)],
  'combo-15': ['sol', () => eu('corre', 56, 72, 1.2) + raioP(94, 36, .9, VERM, 10) + veloz(6, 52, 4, 22, VERM) + chao(104)],
  'combo-30': ['cr', () => t('M8 88C30 20 44 110 58 60S78 20 90 62S108 84 114 40', TINTA, 7) + t('M8 88C30 20 44 110 58 60S78 20 90 62S108 84 114 40', VERM, 3.6) + letra('30', 40, 32, 34, TINTA)],
  'combo-50': ['rs', () => lapisP(94, 66, 1, 36) + t('M8 78Q30 58 52 74T94 68', TINTA, 5) + letra('50', 40, 48, 38, VERM) + t('M14 94H58M22 104H50', GRAF, 2)],
  'combo-100': ['verm', () => eu('corre', 68, 78, 1.02) + t('M6 46H40M2 59H36M8 72H38M2 85H34M10 97H42', TINTA, 3) + letra('100', 44, 33, 36, VERM) + chao(104)],
  'v2-combo-75': ['rx', () => t('M60 60m-34 0a34 34 0 1 1 68 0a34 34 0 1 1 -68 0', TINTA, 3, PAPEL) + t('M60 60L82 38', VERM, 5) + t('M34 82L28 88M86 82L92 88M24 58H34M86 58H96M60 26V34', TINTA, 2.6) + letra('75', 60, 84, 24, TINTA, 0) + `<circle cx="60" cy="60" r="5" fill="${TINTA}"/>`],
  'v2-combo-150': ['sol', () => estrada('#4a4853') + t('M54 42Q62 56 52 70T56 106', AM, 3.4, 'none', 'stroke-dasharray="8 7"') + eu('corre', 58, 84, .8, { cor: PAPEL }) + letra('150', 60, 28, 36, VERM)],
  'perfeitos-seguidos-3': ['vd', () => alvoP(28, 72, 17) + alvoP(60, 50, 17) + alvoP(92, 72, 17) + vezes(3, i => visto(30 + i * 32, i === 1 ? 46 : 68, .8, TINTA))],
  'perfeitos-seguidos-5': ['am', () => maoP(52, 70, 1.7, 6) + letra('5', 94, 54, 40, VERM) + t('M20 30l-6 -6M34 20l-3 -9M52 16V6', TINTA, 2.6)],
  'perfeitos-seguidos-10': ['cz', () => em(56, 62, t('M-24 34L-22 6Q-30 -10 -18 -16L14 -20Q26 -18 24 -4L20 14V34z', TINTA, 3, '#aeb9c2') + t('M-20 -4H22M-10 -17V-4M2 -19V-4M13 -20V-4M-18 10H-2', TINTA, 2.2)) + letra('10', 94, 40, 32, VERM) + t('M28 28l-9 -7M22 42l-12 -2', TINTA, 2.6)],
  'perfeitos-seguidos-20': ['sol', () => t('M20 84Q58 36 100 74', TINTA, 8) + t('M20 84Q58 36 100 74', VERM, 4.6) + em(60, 58, lapisP(0, 2, .95, 18, VERM)) + coroa(84, 34, .8) + letra('20', 34, 48, 32, TINTA)],
  'v2-combo-25-perfeitos': ['gibi', () => vezes(25, i => `<circle cx="${22 + (i % 5) * 19}" cy="${20 + Math.floor(i / 5) * 17}" r="6.4" fill="${i === 24 ? VERM : PAPEL}" stroke="${TINTA}" stroke-width="2"/><circle cx="${22 + (i % 5) * 19}" cy="${20 + Math.floor(i / 5) * 17}" r="2" fill="${VERM}"/>`) + letra('25', 60, 72, 46, VERM)],
  'flow-tempo-10': ['az', () => em(56, 62, t('M-18 28V-8H18V28zM-9 -8V-20H9V-8z', TINTA, 2.8, NOITE) + t('M-12 6H12V22H-12z', TINTA, 1.8, PAPEL), 1.15) + veloz(4, 58, 3, 22) + letra('10s', 92, 42, 26, VERM)],
  'flow-tempo-30': ['cz', () => em(56, 64, `<circle r="31" fill="${PAPEL}" stroke="${TINTA}" stroke-width="3"/>` + vezes(6, i => `<g transform="rotate(${i * 60})">${t('M0 -4Q14 -14 8 -27Q-4 -26 0 -4z', TINTA, 2, '#b8c4cc')}</g>`) + `<circle r="6" fill="${VERM}" stroke="${TINTA}" stroke-width="2.4"/>`) + letra('30s', 94, 34, 26, VERM)],
  'flow-tempo-60': ['rs', () => relogioP(56, 66, 30, 0) + raioP(56, 70, .8, VERM) + letra('60s', 94, 36, 24, TINTA)],
  'v2-flow-120': ['verm', () => em(60, 62, t('M-22 -38H22M-22 38H22M-17 -36Q-17 -10 0 0Q-17 10 -17 36M17 -36Q17 -10 0 0Q17 10 17 36', TINTA, 3.4) + t('M-12 -20Q0 -14 12 -20Q8 -8 0 0Q-8 -8 -12 -20zM-15 34Q0 16 15 34z', VERM, 1.6, VERM) + t('M0 2V20', VERM, 2.4)) + letra('120s', 92, 104, 24, TINTA)],
  'precisao-95': ['vd', () => em(46, 74, t('M0 0L26 -44L34 -40L10 6z', TINTA, 2.6, '#c3d2dc') + t('M0 0L10 6L-4 16z', TINTA, 2, PAPEL)) + t('M14 98Q30 92 42 90', VERM, 2.6) + letra('95%', 78, 98, 28, VERM) + alvoP(94, 34, 15)],
  'v2-perfeitos-15': ['pauta', () => letra('a', 44, 74, 56, TINTA, -4) + lapisP(78, 76, .85, 30) + t('M30 84Q54 92 78 80', VERM, 2.8) + letra('15', 96, 108, 24, VERM)],
  'v2-perfeitos-35': ['az', () => t('M16 44Q8 26 28 24Q36 8 56 16Q76 6 86 22Q108 22 104 44z', TINTA, 2.8, PAPEL) + vezes(8, i => alvoP(22 + (i % 4) * 25, 62 + Math.floor(i / 4) * 24 + (i % 2) * 7, 7)) + letra('35', 60, 40, 22, VERM)],
  'v2-perfeitos-75': ['rx', () => t('M14 88C24 50 40 40 42 58S24 96 46 82S72 34 78 50S62 92 84 78S104 60 108 66', TINTA, 3.4) + em(88, 40, t('M0 34L-8 12Q0 -14 18 -26Q18 -4 8 14z', TINTA, 2.2, PAPEL) + t('M0 34L14 -16', TINTA, 1.8)) + letra('75', 36, 38, 30, VERM)],
  'v2-perfeitos-150': ['sol', () => folhaP(60, 64, 1.45, 0, ' ') + alvoP(60, 60, 20) + letra('150', 60, 98, 26, VERM, 0) + t('M22 24l-8 -8M98 24l8 -8M14 62H4M106 62H116', OURO, 3)],
  'v2-vitoria-85': ['vd', () => em(54, 64, t('M-14 28V-2L-2 -28Q10 -30 7 -12L5 -4H24Q31 -2 28 6L22 26Q20 30 12 29z', TINTA, 3, PAPEL) + t('M-28 -4H-14V30H-28z', TINTA, 2.8, VERM)) + letra('85%', 92, 38, 24, TINTA)],
  'v2-vitoria-98': ['az', () => em(60, 62, t('M-30 -18H30V26H-30zM-12 -18V-28H12V-18', TINTA, 3, PAPEL) + t('M-5 -10H5V-1H14V9H5V18H-5V9H-14V-1H-5z', TINTA, 2.2, VERM)) + letra('98%', 90, 106, 24, TINTA)],
  'v2-vitoria-100': ['sol', () => t('M16 18H104V94H16z', TINTA, 3, OURO) + t('M26 28H94V84H26z', TINTA, 2.4, PAPEL) + eu('salta', 60, 62, .85) + letra('100%', 60, 114, 24, VERM, 0)],
  'v2-cem-acertos': ['am', () => lapisP(26, 96, 1, 60) + t('M26 96C40 116 56 84 70 100S96 96 110 84', TINTA, 3) + letra('100', 40, 42, 34, VERM) + visto(92, 36, 1)],
  'v2-duzentos-acertos': ['rs', () => em(60, 58, t('M0 30Q-40 4 -26 -18Q-12 -32 0 -14Q12 -32 26 -18Q40 4 0 30z', TINTA, 3, VERM)) + t('M8 60H34L42 42L54 80L64 52L70 62H112', TINTA, 5.6) + t('M8 60H34L42 42L54 80L64 52L70 62H112', PAPEL, 2.4) + letra('200', 60, 112, 26, TINTA)],
  'v2-flow-e-perfeitos': ['cz', () => em(56, 62, t('M-26 -14H20V20H-26zM20 -6H32V12H20zM-14 -14V-26H8V-14', TINTA, 3, '#c3d2dc') + t('M-16 -4V10M-6 -4V10M4 -4V10', TINTA, 2.4)) + raioP(60, 66, .55, VERM) + alvoP(98, 32, 12) + veloz(4, 60, 3, 18)],
  'v2-flow-e-combo': ['az', () => vezes(4, i => em(26 + i * 23, 74 - i * 9, `<ellipse rx="15" ry="9" fill="none" stroke="${TINTA}" stroke-width="7.4"/><ellipse rx="15" ry="9" fill="none" stroke="${i % 2 ? VERM : '#c3d2dc'}" stroke-width="3.4"/>`, 1, -20)) + letra('40', 36, 38, 30, TINTA) + raioP(98, 90, .7)],

  // Modo infinito
  'primeiro-infinito': ['az', () => em(60, 60, t('M-46 -22H-6Q14 -22 14 -4T34 14H52V34H30Q-6 34 -6 8H-46z', TINTA, 2.8, PAPEL) + `<circle cx="-42" cy="-7" r="15" fill="${CREME}" stroke="${TINTA}" stroke-width="2.8"/><circle cx="-42" cy="-7" r="6" fill="none" stroke="${TINTA}" stroke-width="2"/>`) + eu('corre', 72, 36, .75)],
  'infinito-distancia-100': ['pauta', () => eu('corre', 52, 70, 1) + t('M18 0V120', VERM, 3) + letra('100 m', 72, 27, 24, TINTA) + chao(94, 20, 114)],
  'infinito-distancia-250': ['cr', () => t('M22 84L78 70L108 92L50 108z', TINTA, 2.8, PAPEL) + t('M40 88L82 78M48 95L92 84', '#9db8c9', 1.8) + eu('crava', 62, 58, 1.1) + letra('250 m', 84, 32, 22, VERM)],
  'infinito-distancia-500': ['az', () => em(46, 60, t('M-19 32V-6Q-19 -14 -10 -14H10Q19 -14 19 -6V32zM-7 -14V-28H7V-14', TINTA, 3, PAPEL) + t('M-18 8H18V31H-18z', TINTA, 0, NOITE)) + t('M62 92Q80 82 90 92T112 92', NOITE, 6) + letra('500 m', 80, 42, 24, VERM)],
  'v2-distancia-750': ['vd', () => em(54, 60, `<circle r="31" fill="${PAPEL}" stroke="${TINTA}" stroke-width="3"/>` + t('M0 0V-31A31 31 0 1 1 -31 0z', TINTA, 2.4, VERM)) + letra('750 m', 74, 110, 24, TINTA)],
  'infinito-distancia-1000': ['am', () => chao(104) + em(36, 102, t('M0 0V-54', TINTA, 3.4) + t('M-22 -56H32L42 -44L32 -32H-22z', TINTA, 2.8, PAPEL) + letra('1 km', 8, -37, 19, VERM, 0)) + eu('corre', 86, 80, .85)],
  'v2-distancia-1500': ['pauta', () => t('M18 0V120', VERM, 3) + t('M96 0V120', VERM, 3) + eu('barra', 62, 60, 1.05) + letra('1,5 km', 60, 106, 24, TINTA)],
  'infinito-distancia-2000': ['cz', () => t('M4 112L48 42H72L116 112z', TINTA, 2.8, PAPEL) + t('M4 6L48 42M116 6L72 42M48 42V42', TINTA, 2.4) + t('M60 46V112', TINTA, 2, 'none', 'stroke-dasharray="7 8"') + eu('corre', 58, 78, .8) + letra('2 km', 60, 30, 26, VERM)],
  'infinito-distancia-3000': ['cr', () => `<circle cx="28" cy="90" r="6" fill="${TINTA}"/><circle cx="50" cy="90" r="6" fill="${TINTA}"/><circle cx="72" cy="90" r="6" fill="${TINTA}"/>` + eu('salta', 84, 60, .95) + letra('3 km', 36, 42, 28, VERM)],
  'infinito-distancia-5000': ['rs', () => em(46, 66, t('M-28 18Q-30 2 -18 2L-4 -14L4 -10L10 4Q30 6 32 18z', TINTA, 3, VERM) + t('M-28 18H32V25H-28z', TINTA, 2.6, PAPEL) + t('M-6 -4L4 0M-10 1L0 5', PAPEL, 2.2)) + t('M4 58H16M0 68H12', TINTA, 2.4) + letra('5 km', 80, 44, 28, TINTA)],
  'v2-distancia-7500': ['noite', () => livroP(30, 70, .8, -8, AM) + t('M50 60Q74 20 104 34', AM, 2.4, 'none', 'stroke-dasharray="4 6"') + `<circle cx="98" cy="26" r="13" fill="#fff6d8" stroke="${TINTA}" stroke-width="2.4"/>` + eu('voa', 74, 54, .75, { cor: PAPEL }) + letra('7,5 km', 78, 108, 24, AM, -4, '#33304a')],
  'infinito-distancia-10000': ['sol', () => t('M22 26H98V60H22z', TINTA, 3, PAPEL) + letra('FIM', 60, 54, 32, TINTA, -3) + t('M28 57L92 30', VERM, 4) + eu('corre', 48, 88, .85) + letra('10 km', 88, 104, 22, VERM) + chao(108, 8, 70)],
  'infinito-total-10km': ['az', () => livroP(50, 62, 1.25, -6, NOITE) + em(56, 80, `<circle r="11" fill="${PAPEL}" stroke="${TINTA}" stroke-width="2.2"/>` + t('M0 -8L3 0L0 8L-3 0z', TINTA, 1.2, VERM)) + letra('10 km', 88, 32, 22, TINTA)],
  'infinito-total-50km': ['cr', () => em(58, 62, t('M-42 -26L-14 -34L14 -26L42 -34V26L14 34L-14 26L-42 34z', TINTA, 2.8, '#dcebd2') + t('M-14 -34V26M14 -26V34', TINTA, 1.8) + t('M-32 14Q-10 -14 4 6T32 -16', VERM, 3, 'none', 'stroke-dasharray="5 5"') + t('M28 -20l8 8M36 -20l-8 8', VERM, 3)) + letra('50 km', 62, 114, 22, TINTA)],
  'v2-total-100km': ['am', () => estrada() + letra('100', 60, 28, 34, VERM) + eu('corre', 58, 88, .7) + t('M90 50q6 -14 12 0v10h-12zM18 62q6 -14 12 0v8H18z', TINTA, 2, VD)],
  'infinito-tempo-60': ['vd', () => relogioP(60, 66, 28, 40) + letra('1 min', 60, 114, 20, VERM, 0)],
  'infinito-tempo-300': ['az', () => relogioP(42, 54, 22, 150) + eu('corre', 86, 82, .85) + ela(16, 92, .55, -14) + letra('5 min', 86, 34, 22, VERM)],
  'infinito-tempo-600': ['rx', () => relogioP(58, 62, 32, 300) + ela(98, 94, .6, 12, 'tonta') + letra('10 min', 44, 114, 20, VERM)],
  'v2-tempo-total-2h': ['cz', () => em(60, 62, t('M-34 -10Q-34 -36 0 -36T34 -10V34H-34z', TINTA, 3, '#d7b98c') + `<circle cy="-6" r="19" fill="${PAPEL}" stroke="${TINTA}" stroke-width="2.6"/>` + t('M0 -6V-18M0 -6H9', TINTA, 2.6) + t('M0 18V28', TINTA, 2) + `<circle cy="28" r="4" fill="${OURO}" stroke="${TINTA}" stroke-width="1.8"/>`) + letra('2h', 100, 100, 28, VERM)],
  'infinito-pontos-100k': ['sol', () => tacaP(58, 60, 1.35, OURO, '') + folhaP(58, 38, .36, 0) + letra('100 mil', 60, 112, 24, VERM, 0)],
  'v2-pontos-10000': ['cr', () => risquinhos(18, 34, 20) + risquinhos(24, 60, 15) + letra('10 mil', 64, 106, 28, VERM)],
  'v2-pontos-25000': ['vd', () => em(58, 58, t('M-38 -19H38V19H-38z', TINTA, 2.8, '#cfe5c3') + `<circle r="12" fill="${PAPEL}" stroke="${TINTA}" stroke-width="2.2"/>` + letra('R', 0, 7, 18, TINTA, 0) + t('M-31 -12h8M23 12h8', TINTA, 2), 1.05, -8) + letra('25 mil', 64, 106, 28, VERM)],
  'v2-pontos-50000': ['rs', () => t('M14 78C22 20 40 104 50 46S72 96 80 40S100 78 106 28', TINTA, 3) + t('M12 66C30 44 36 84 56 62S84 76 108 48', VERM, 2.6) + letra('50 mil', 62, 108, 30, TINTA)],
  'v2-pontos-200000': ['sol', () => em(60, 82, t('M-46 28V2H-16V-14H16V8H46V28z', TINTA, 3, PAPEL) + letra('1', 0, 12, 24, VERM, 0) + letra('2', -31, 22, 18, TINTA, 0) + letra('3', 31, 24, 16, TINTA, 0)) + eu('vence', 60, 43, .8) + letra('200 mil', 60, 16, 19, VERM, 0)],
  'v2-500-limpo': ['pauta', () => estrada(PAPEL) + visto(86, 40, 1.3) + letra('500 m', 34, 28, 22, TINTA) + eu('corre', 56, 88, .7)],
  'v2-1500-limpo': ['az', () => t('M24 24H96V100H24z', TINTA, 2.8, PAPEL) + t('M34 40l6 -9l4 9M74 82l6 -9l4 9', '#9fd1e6', 2.6) + estrelaP(88, 32, 8, PAPEL) + eu('desliza', 60, 50, .8) + letra('1,5 km', 60, 93, 22, VERM)],
  'v2-1000-90': ['am', () => t('M60 14L108 98H12z', TINTA, 3.4, AM) + t('M60 40V66', TINTA, 6) + `<circle cx="60" cy="80" r="4" fill="${TINTA}"/>` + letra('90%', 96, 38, 22, VERM) + veloz(2, 40, 3, 24)],
  'v2-3000-combo': ['rx', () => estrada() + raioP(60, 66, 1.05, VERM) + letra('3 km', 28, 30, 22, TINTA) + letra('50', 98, 100, 26, VERM)],
  'v2-vinte-partidas': ['cr', () => livroP(42, 60, 1.1, -6, RS) + risquinhos(62, 42, 10) + risquinhos(62, 68, 10) + letra('20', 90, 110, 26, VERM)],
  'v2-cem-partidas': ['vd', () => eu('corre', 32, 76, .8) + eu('corre', 58, 72, .8, { cor: GRAF, lenco: false }) + eu('corre', 84, 68, .8, { cor: '#c4bead', lenco: false }) + chao(100) + letra('+1', 90, 34, 32, VERM) + letra('100', 34, 34, 24, TINTA)],

  // Borracha e sobrevivência
  'primeiro-apagado': ['rs', () => chao(102) + eu('corre', 72, 76, 1.1) + rasto(38, 86, 26) + rasto(44, 68, 18) + ela(34, 66, 1.05) + farelo(46, 102)],
  'dez-apagados': ['verm', () => ela(60, 62, 1.35, -6, 'feliz') + letra('×10', 94, 106, 28, VERM) + farelo(40, 110, 9)],
  'v2-vinte-cinco-apagados': ['cz', () => ela(56, 62, 1.3, 8, 'gasta') + farelo(40, 108, 8) + farelo(72, 110, 8) + letra('×25', 92, 34, 26, VERM)],
  'primeira-queda': ['cz', () => vao(34, 86, 46) + eu('cai', 60, 80, .95) + t('M44 58V74M76 56V72', TINTA, 1.8)],
  'v2-cinco-quedas': ['cr', () => vao(34, 88, 88) + em(24, 86, t('M0 0V-30', TINTA, 3) + t('M-14 -30H18V-50H-14z', TINTA, 2.4, AM) + letra('oi!', 2, -35, 15, TINTA, 0, 'none')) + eu('coca', 98, 62, .9, { vira: true }) + letra('×5', 62, 112, 24, VERM)],
  'v2-vinte-quedas': ['vd', () => folhaP(60, 74, 1.35, 90, ' ') + eu('deita', 58, 60, 1.05) + osso(80, 38) + letra('×20', 60, 114, 24, VERM)],
  'primeiro-resgate': ['az', () => t('M4 46H58V60Q50 68 52 114H4z', TINTA, 2.8, PAPEL) + t(vezes(4, i => `M${12 + i * 12} 50l-5 8`), TINTA, 1.4) + eu('pende', 62, 84, 1.05) + t('M80 44l8 -7M84 56h11', VERM, 2.6)],
  'cinco-resgates': ['am', () => t('M0 74H120V114H0z', TINTA, 2.8, PAPEL) + maoP(42, 66, 1.1, 0) + maoP(80, 66, 1.1, 0, true) + letra('×5', 60, 104, 24, VERM)],
  'v2-dez-resgates': ['cz', () => t('M0 40H120V114H0z', TINTA, 2.8, '#e9e2d0') + t(vezes(4, i => `M${38 + i * 12} 44Q${36 + i * 12} 72 ${40 + i * 12} 100`), TINTA, 3.4) + maoP(56, 36, 1.05, 0) + letra('×10', 98, 104, 24, VERM)],
  'vinte-cinco-resgates': ['az', () => t('M0 70H120V114H0z', TINTA, 2.8, '#c3d2dc') + `<circle cx="12" cy="82" r="2.6" fill="${TINTA}"/><circle cx="108" cy="82" r="2.6" fill="${TINTA}"/>` + em(60, 56, `<g style="--a:1">${t('M-9 26L-10 8Q-17 -1 -12 -4Q-8 -5 -6 1L-7 -16Q-6 -20 -2.6 -17L-1 -4L0 -19Q3 -23 5.4 -18L5 -4L7 -16Q10.4 -19 12 -14L10.6 -1L13 -9Q16.6 -11 17 -6L13 13L12 26z', TINTA, 2.4, '#aeb9c2')}</g>`, 1.4) + letra('×25', 60, 108, 24, VERM)],
  'v2-cinquenta-resgates': ['sol', () => em(60, 54, t('M-34 0H34M-34 -8V8M34 -8V8M-42 -14V14M42 -14V14', TINTA, 6.4) + t('M-34 0H34', '#c3d2dc', 2.6)) + eu('pende', 60, 92, .95) + letra('×50', 96, 108, 22, VERM)],
  'primeira-fuga': ['am', () => ela(34, 56, .95, 34) + t('M18 96l12 -10M40 98l2 -12M58 92l-8 -8', TINTA, 2.4) + eu('salta', 84, 72, .95) + chao(104, 58, 114)],
  'cinco-fugas': ['vd', () => t('M14 104Q34 92 58 100T112 96', '#7fb0cc', 9) + eu('desliza', 64, 78, 1) + ela(24, 48, .65, -30) + letra('×5', 94, 40, 28, VERM)],
  'v2-dez-fugas': ['am', () => eu('aponta', 62, 72, 1.05, { vira: true }) + ela(24, 80, .7, -20, 'tonta') + letra('HA', 86, 30, 24, VERM, 8) + letra('HA', 100, 50, 18, VERM, -8) + letra('×10', 92, 106, 22, TINTA)],
  'vinte-cinco-fugas': ['rx', () => eu('vence', 60, 74, 1.1) + `<circle cx="60" cy="62" r="46" fill="none" stroke="#7a3fbf" stroke-width="3" stroke-dasharray="10 7"/>` + ela(14, 98, .45, -20) + ela(106, 98, .45, 20) + letra('×25', 60, 116, 20, VERM, 0)],
  'v2-cinquenta-fugas': ['noite', () => t('M10 104V78H92Q106 78 106 92V104M10 92H106', PAPEL, 3) + ela(40, 76, .7, 80, 'tonta') + t('M66 52q-8 -4 -4 -11q2 -10 14 -9q6 -9 17 -4q12 0 12 11q4 10 -8 12z', TINTA, 2.2, PAPEL) + eu('corre', 84, 45, .45) + letra('50', 24, 38, 26, AM, -6, '#33304a')],
  'resgate-vitoria': ['vd', () => t('M4 74H52V84Q46 92 48 116H4z', TINTA, 2.6, PAPEL) + eu('vence', 26, 48, .85) + bandeira(84, 112, 60) + t('M60 112Q54 90 52 78', VERM, 2.4, 'none', 'stroke-dasharray="4 5"')],
  'fuga-vitoria': ['az', () => ela(26, 74, .9, -8, 'tonta') + eu('aponta', 74, 72, .95, { vira: true }) + balao(76, 24, 'hoje não', 14, 56) + chao(102)],
  'duas-fugas-corrida': ['rs', () => eu('corre', 34, 74, .85) + eu('corre', 74, 74, .85) + vezes(2, i => em(34 + i * 44, 26, t('M0 11Q-15 0 -9 -8Q-4 -12 0 -5Q4 -12 9 -8Q15 0 0 11z', TINTA, 2.4, VERM), 1.1)) + chao(98) + farelo(12, 98, 5)],
  'v2-resgate-500': ['cr', () => vao(36, 84, 78) + t('M36 74Q60 60 84 74', TINTA, 4) + t('M42 72V80M52 68V80M62 67V80M72 69V80', TINTA, 1.8) + eu('corre', 62, 45, .75) + letra('500 m', 62, 112, 22, VERM)],
  'v2-fuga-combo': ['verm', () => ela(20, 82, .6, -18) + eu('voa', 74, 58, 1.1) + veloz(10, 34, 5, 30) + letra('30', 98, 106, 28, VERM)],
  'v2-resgate-combo': ['noite', () => t('M4 40H50V52Q44 62 46 116H4z', TINTA, 2.6, PAPEL) + eu('pende', 53, 77, .9, { cor: PAPEL }) + raioP(92, 50, .95) + letra('30', 92, 104, 28, AM, -4, '#33304a')],

  // Carreira
  'carreira-partidas-10': ['am', () => t('M20 28H100V100H20z', TINTA, 2.8, PAPEL) + t('M20 28H100V42H20z', TINTA, 2.4, VERM) + vezes(10, i => t(`M${29 + (i % 5) * 14} ${52 + Math.floor(i / 5) * 20}l8 9m0 -9l-8 9`, i === 9 ? VERM : TINTA, 2.6)) + t('M36 22V34M84 22V34', TINTA, 3.4)],
  'carreira-partidas-50': ['cr', () => livroP(54, 62, 1.35, -7, '#d8b25a') + t('M80 30l12 -6l-3 13zM28 98l-9 4', TINTA, 2.2, PAPEL) + t('M40 78q8 -6 14 0t12 -2M66 96l10 -7', '#7d5d1c', 2.4) + letra('50', 94, 104, 30, VERM)],
  'carreira-partidas-100': ['az', () => em(46, 66, t('M-22 30V-4Q-22 -12 -13 -12H13Q22 -12 22 -4V30zM-10 -12V-24H10V-12M-13 -24H13V-31H-13z', TINTA, 3, NOITE) + t('M-15 6H15V22H-15z', TINTA, 1.8, PAPEL)) + infinitoP(46, 81, .3, VERM) + letra('100', 88, 46, 30, VERM) + t('M74 84q-9 12 0 15t0 -15M96 76q-7 9 0 12t0 -12', TINTA, 2, NOITE)],
  'v2-250-partidas': ['cz', () => pilha(44, 104, 9, 54) + letra('250', 92, 52, 28, VERM) + eu('senta', 46, 23, .55)],
  'v2-500-partidas': ['cr', () => t('M22 14H92V108H22z', TINTA, 3, '#c3d2dc') + vezes(3, i => t(`M28 ${20 + i * 29}H86V${44 + i * 29}H28z`, TINTA, 2.2, '#dfe8ee') + t(`M50 ${34 + i * 29}h14`, TINTA, 3.4)) + folhaP(92, 36, .6, 14) + letra('500', 84, 106, 28, VERM)],
  'carreira-vitorias-10': ['am', () => em(60, 52, `<circle r="25" fill="${OURO}" stroke="${TINTA}" stroke-width="3"/>` + t('M-14 20L-22 50L-9 43L-3 52L2 24M14 20L22 50L9 43L3 52L-2 24', TINTA, 2.6, VERM) + `<circle r="18" fill="none" stroke="${TINTA}" stroke-width="1.8"/>` + letra('10', 0, 9, 24, TINTA, 0))],
  'v2-vitorias-25': ['vd', () => em(58, 58, t('M0 -28L44 -10L0 8L-44 -10z', TINTA, 3, TINTA) + t('M-24 0V18Q0 32 24 18V0', TINTA, 2.8, '#4a4853') + t('M40 -8V20', OURO, 3) + `<circle cx="40" cy="22" r="4" fill="${OURO}" stroke="${TINTA}" stroke-width="1.6"/>`) + letra('25', 58, 112, 28, VERM)],
  'carreira-vitorias-50': ['pauta', () => t('M14 16H106V76H14z', TINTA, 3.4, '#2f6b4c') + t('M24 62Q40 30 54 50T84 34', PAPEL, 2.4, 'none', 'stroke-dasharray="4 5"') + letra('50', 84, 66, 24, PAPEL, -4, 'none') + eu('aponta', 38, 88, .95) + chao(112)],
  'v2-vitorias-100': ['sol', () => t('M16 78H104V106H16z', TINTA, 3, '#d7b98c') + eu('senta', 58, 62, 1) + em(60, 92, t('M-28 -8H28V8H-28z', TINTA, 2.2, OURO) + letra('DIRETOR', 0, 5, 13, TINTA, 0, 'none')) + tacaP(94, 62, .55) + letra('100', 26, 44, 24, VERM)],
  'carreira-5km': ['vd', () => chao(98) + vezes(5, i => em(16 + i * 22, 90 - (i % 2) * 9, `<ellipse rx="7" ry="4" fill="${TINTA}" transform="rotate(-14)"/><circle cx="-9" cy="1" r="2.4" fill="${TINTA}"/>`)) + letra('5 km', 62, 58, 38, VERM)],
  'carreira-25km': ['cr', () => em(54, 66, t('M-30 -14H30V28H-30zM-12 -14V-24H12V-14', TINTA, 3, '#d7b98c') + t('M-18 -14V28M18 -14V28', TINTA, 2.2) + estrelaP(0, 8, 8)) + letra('25 km', 82, 28, 24, VERM)],
  'v2-50km': ['az', () => em(56, 64, t('M-34 12Q-34 -26 0 -26T34 12z', TINTA, 3, PAPEL)) + t('M56 76L74 52', VERM, 4) + `<circle cx="56" cy="76" r="5" fill="${TINTA}"/>` + t('M28 72h7M34 54l6 4M56 44v7M78 54l-6 4M84 72h-7', TINTA, 2.2) + letra('50 km', 60, 106, 28, VERM)],
  'v2-150km': ['sol', () => `<circle cx="60" cy="62" r="36" fill="#cfe4ef" stroke="${TINTA}" stroke-width="3"/>` + t('M34 48Q46 34 58 46T50 66T36 64zM68 70Q84 60 90 74Q80 92 70 86z', TINTA, 2, VD) + t('M16 74Q60 104 108 52', VERM, 3.4, 'none', 'stroke-dasharray="6 6"') + eu('corre', 60, 14, .42) + letra('150 km', 62, 114, 22, VERM)],
  'carreira-perfeitos-100': ['rs', () => alvoP(50, 56, 32) + em(56, 50, t('M0 0L38 -30M30 -34L38 -30L38 -21M34 -27L44 -36', TINTA, 3)) + letra('100', 84, 106, 30, TINTA)],
  'carreira-perfeitos-500': ['am', () => vezes(5, i => alvoP(22 + i * 19, 46 + (i % 2) * 22, 12)) + letra('500', 60, 108, 36, VERM)],
  'v2-1000-perfeitos': ['rx', () => em(60, 50, vezes(8, i => `<g transform="rotate(${i * 45})">${t('M0 -16L5 -32L-5 -32z', TINTA, 1.8, OURO)}</g>`)) + alvoP(60, 50, 19) + letra('1.000', 60, 108, 34, VERM)],
  'v2-2500-perfeitos': ['sol', () => em(60, 54, t('M-40 -28H40V28H-40z', TINTA, 3, PAPEL) + t('M-30 -14Q-10 -26 2 -12T30 -16M-30 0H30M-30 9H14', TINTA, 1.9) + `<circle cx="27" cy="19" r="9" fill="${VERM}" stroke="${TINTA}" stroke-width="2"/>`) + letra('2.500', 60, 110, 32, VERM)],
  'carreira-hora': ['cr', () => relogioP(60, 66, 30, 0) + t('M60 66A0 0 0 0 1 60 66', VERM, 1) + letra('1h', 60, 88, 22, VERM, 0)],
  'v2-5h': ['vd', () => relogioP(42, 62, 26, 150) + em(90, 74, t('M-14 -14H14V6Q14 18 0 18T-14 6zM14 -8Q26 -8 24 2T12 8', TINTA, 2.8, PAPEL) + t('M-6 -22q4 -5 0 -10M4 -22q4 -5 0 -10', TINTA, 2)) + letra('5h', 64, 112, 28, VERM)],
  'v2-10h': ['sol', () => livroP(58, 66, 1.4, -4, VERM) + coroa(56, 20, 1.15) + relogioP(76, 86, 14, 300) + letra('10h', 26, 110, 24, TINTA)],

  // Desafios diários
  'diario-primeiro': ['am', () => em(60, 62, t('M-30 -34H30V34H-30z', TINTA, 2.8, PAPEL) + t('M-30 -34H30V-18H-30z', TINTA, 2.4, VERM) + t('M-16 -40V-29M16 -40V-29', TINTA, 3.4) + letra('1', 0, 22, 38, TINTA, 0)) + visto(88, 86, 1.2)],
  'diario-sete': ['pauta', () => vezes(7, i => t(`M${10 + i * 14.6} 50h12v26h-12z`, TINTA, 2, i === 6 ? AM : PAPEL) + em(16 + i * 14.6, 64, t('M-3.6 0L-1 4L5 -5', VERM, 2.6))) + letra('7', 60, 40, 32, VERM) + t('M10 88Q60 96 112 86', TINTA, 2.4)],
  'diario-trinta': ['cr', () => t('M16 18H104V104H16z', TINTA, 3, PAPEL) + t('M16 18H104V34H16z', TINTA, 2.6, NOITE) + t('M34 12V24M86 12V24', TINTA, 3.6) + vezes(20, i => t(`M${24 + (i % 5) * 16} ${42 + Math.floor(i / 5) * 15}l8 8m0 -8l-8 8`, i > 16 ? VERM : TINTA, 2)) + letra('30', 82, 98, 30, VERM)],
  'diario-limpo': ['az', () => folhaP(54, 60, 1.35, -5, t('M-12 8H12M-12 15H4', '#9db8c9', 1.6)) + letra('A+', 50, 60, 32, '#2468b0', -8) + estrelaP(94, 90, 13)],
  'diario-cem': ['noite', () => livroP(54, 66, 1.35, -7, '#5b3f8f') + em(58, 84, `<circle r="12" fill="${PAPEL}" stroke="${TINTA}" stroke-width="2.2"/>` + t('M0 -8V0L6 4', TINTA, 2.4)) + letra('100', 90, 36, 28, AM, -4, '#33304a') + t('M22 26l5 9l9 1l-7 6l2 9l-9 -5l-8 5l2 -9l-7 -6l9 -1z', TINTA, 1.8, AM)],

  // Segredos
  'segredo-noob': ['rs', () => chao(100) + caixa(62, 100, 26, 24) + eu('tropeca', 46, 70, 1.05) + osso(78, 30) + balao(34, 28, 'opa', 15, 34)],
  'segredo-gravidade': ['cz', () => eu('cai', 42, 48, .95) + em(84, 34, t('M-15 -12L15 -14L17 12L-13 13z', TINTA, 2.4, PAPEL) + t('M-15 -12L2 2L15 -14', TINTA, 2), 1, 14) + t('M42 82V104M32 94L42 106L52 94', VERM, 4.4) + letra('abraços', 88, 72, 16, TINTA)],
  'segredo-quase': ['am', () => vao(52, 74, 92) + bandeira(90, 92, 58) + eu('cai', 63, 72, .85) + letra('95%', 28, 40, 26, VERM)],
  'segredo-recuperacao': ['pauta', () => folhaP(58, 62, 1.4, -5, vezes(3, i => t(`M${-12 + i * 11} -14l7 8m0 -8l-7 8`, VERM, 2.8)) + visto(2, 12, 1, '#2f8a48')) + letra('ufa!', 96, 104, 24, TINTA)],
  'segredo-sem-rasura': ['sol', () => em(60, 62, t('M-34 -40H34V40H-34z', TINTA, 3, PAPEL)) + eu('vence', 60, 74, 1.05) + ela(102, 102, .45, 24, 'tonta') + estrelaP(24, 24, 9) + estrelaP(96, 22, 9)],
  'segredo-um-erro': ['cr', () => t('M8 60H50L58 38L70 80L78 60H112', TINTA, 7) + t('M8 60H50L58 38L70 80L78 60H112', VERM, 3.6) + letra('1', 64, 28, 30, TINTA) + letra('ops', 90, 100, 20, GRAF)],
  'segredo-economia': ['vd', () => em(54, 66, t('M-32 0Q-32 -24 -4 -24H12Q30 -22 30 0Q30 18 14 20V30H4V22H-10V30H-20V18Q-32 14 -32 0z', TINTA, 3, '#f5b8c1') + `<circle cx="16" cy="-6" r="2.6" fill="${TINTA}"/>` + t('M28 -4h8v10h-8M-10 -24h14M-32 -2q-9 -2 -6 -9', TINTA, 2.6)) + alvoP(50, 24, 9) + letra('só 3', 92, 34, 22, VERM)],
  'segredo-dramatico': ['gibi', () => quadroP(10, 12, 46, 58, t('M10 34H32V44Q28 50 30 70', TINTA, 2.2) + eu('pende', 38, 54, .55)) + quadroP(64, 12, 46, 58, ela(76, 40, .42, 20) + eu('salta', 94, 50, .5)) + quadroP(10, 78, 100, 32, letra('continua…', 60, 101, 24, VERM, -2))],
  'segredo-perseguicao': ['noite', () => chao(102, 6, 114, PAPEL) + eu('corre', 86, 78, .85, { cor: PAPEL }) + `<g opacity=".95">${ela(34, 62, 1.15, -8)}</g>` + letra('1 km', 86, 32, 22, AM, -4, '#33304a')],
  'segredo-lenco': ['cr', () => em(60, 58, t('M-40 -10Q-20 -30 2 -16T42 -20L44 0Q22 10 2 2T-38 12z', TINTA, 3.2, VERM) + t('M40 -20l9 3M42 -12l10 2M44 -4l9 3', TINTA, 2.4) + t('M-28 -6Q-10 -18 8 -6T34 -8', '#8f1f1b', 2.2) + t('M0 -16Q14 8 -4 34L10 38Q24 10 14 -10', TINTA, 3, VERM)) + letra('desde 1', 86, 104, 17, TINTA)],
  'v2-desastre-escolar': ['az', () => vao(30, 86, 62) + eu('cai', 58, 88, .85, { r: 20 }) + letra('calma!', 60, 34, 28, VERM) + t('M12 54Q24 28 44 56', TINTA, 2, 'none', 'stroke-dasharray="3 5"')],
  'v2-apagou-antes-do-pulo': ['verm', () => chao(102) + eu('para', 66, 76, 1.05) + rasto(56, 52, 26) + rasto(54, 64, 22) + ela(44, 50, .95, 20, 'feliz') + letra('oxe', 98, 44, 20, TINTA)],
  'v2-recorde-com-tombo': ['rx', () => t('M2 46H74V56Q68 66 70 116H2z', TINTA, 2.8, PAPEL) + em(20, 44, t('M0 0V-26', TINTA, 3) + t('M-14 -34H22V-16H-14z', TINTA, 2.4, AM) + letra('2 km', 4, -20, 13, TINTA, 0, 'none')) + eu('cai', 92, 66, .95)],
  'v2-uma-estrela': ['am', () => t('M8 40H112', TINTA, 7) + t('M8 40H112', AM, 3) + eu('desliza', 58, 72, 1.05) + chao(96) + t('M36 50l-4 -5M46 50l-2 -6M54 50v-6', VERM, 2.4)],
  'v2-sem-vault': ['cr', () => chao(106) + eu('para', 60, 76, 1.2, { lenco: true }) + t('M50 78h9v9h-9zM62 78h9v9h-9z', TINTA, 2, AZ) + t('M88 42V22L100 18V37', VERM, 3) + `<ellipse cx="84" cy="43" rx="5" ry="3.8" fill="${VERM}"/><ellipse cx="96" cy="38" rx="5" ry="3.8" fill="${VERM}"/>` + caixa(84, 106, 20, 18)],
  'v2-sem-perfect-infinito': ['rs', () => em(58, 58, t('M0 34Q-44 6 -28 -20Q-13 -34 0 -14Q13 -34 28 -20Q44 6 0 34z', TINTA, 3, VERM) + t('M-14 -8Q-6 -16 -2 -8M8 -8Q16 -16 20 -8M-6 8Q2 16 12 6', PAPEL, 3)) + alvoP(98, 98, 10) + t('M88 88L108 108', TINTA, 4)],
  'v2-um-tombo-um-resgate': ['noite', () => t('M2 40H36V50Q30 60 32 116H2z', TINTA, 2.6, PAPEL) + eu('pende', 40, 76, .75, { cor: PAPEL }) + eu('cai', 88, 58, .85, { cor: PAPEL }) + t('M62 86V104M55 97L62 106L69 97M62 40V22M55 29L62 20L69 29', AM, 3.2)],
  'v2-fuga-apagado': ['verm', () => ela(60, 60, 1.35, 0) + em(94, 88, t('M-16 -14H16V16H-16z', TINTA, 2.4, PAPEL) + t('M-10 -6h8M-10 1h14M-10 8h10', TINTA, 1.8) + visto(8, -5, .5)) + t('M30 22l-8 -8M90 22l8 -8', TINTA, 3)],
  'v2-combo-falha': ['noite', () => t('M8 6H112V20H8z', TINTA, 2.6, VERM) + t('M8 20Q30 60 14 108H4V20zM112 20Q90 60 106 108H116V20z', TINTA, 2.8, VERM) + eu('deita', 58, 92, .9, { cor: PAPEL }) + raioP(60, 48, .7, GRAF, 24) + chao(106, 18, 102, PAPEL)],
  'v2-quase-perfeito': ['sol', () => alvoP(56, 60, 36) + t('M66 34L74 46L70 52L82 66', TINTA, 3.6) + letra('1', 100, 104, 30, VERM)],
  'v2-prova-de-margem': ['pauta', () => t('M18 0V120', VERM, 3) + eu('desliza', 58, 50, .8) + eu('rola', 62, 90, .8) + ela(4, 72, .6, -10) + bandeira(94, 112, 46)],
  'v2-nem-flow': ['cz', () => em(58, 54, t('M-40 4Q-20 -12 24 -8Q40 -4 42 4Q20 12 -40 10zM-6 0L-20 26H-8L14 2M-32 2L-40 -14H-30L-20 0', TINTA, 2.8, PAPEL)) + raioP(92, 84, .7, GRAF) + t('M76 70L108 100', VERM, 4.4) + letra('1 km', 34, 104, 22, TINTA)],
  'v2-acrobata-azarado': ['am', () => eu('mortal', 34, 34, .75) + t('M50 34Q74 32 78 62', TINTA, 2.2, 'none', 'stroke-dasharray="4 5"') + vao(58, 104, 82) + t('M74 96l-4 -8M82 98v-10M90 96l4 -8', TINTA, 2.6) + letra('clap', 92, 26, 19, VERM, 8) + letra('clap', 24, 72, 17, VERM, -10)],
  'v2-tres-vaults-sem-speed': ['rs', () => chao(106) + vezes(3, i => caixa(10 + i * 36, 106, 24, 18)) + eu('kong', 20, 74, .62) + eu('lazy', 60, 74, .62) + eu('dash', 96, 74, .62) + letra('Speed', 60, 32, 24, GRAF) + t('M30 26H90', VERM, 4)],
  'v2-final-de-cinema': ['noite', () => t('M20 40H100V98H20z', TINTA, 3, PAPEL) + em(20, 38, t('M0 0L78 -16L82 -4L2 12z', TINTA, 2.6, '#4a4853') + t('M14 -3L22 8M34 -7L42 4M54 -11L62 0', PAPEL, 4)) + eu('vence', 44, 76, .7) + ela(82, 78, .45, 10, 'tonta') + estrelaP(66, 58, 7)],

  // Cadernos 4 e 5 e Supercorrida (v0.23.1)
  'v3-caderno-dobras': ['dobras', () => aviaoP(66, 78, .98, -14) + eu('voa', 62, 60, .82) + t('M100 6V114', TINTA, 2.4, 'none', 'stroke-dasharray="8 6"') + t('M8 104Q24 104 34 94', VERM, 2.2, 'none', 'stroke-dasharray="3 5"')],
  'v3-caderno-rasgada': ['rasgo', () => t('M8 8H70L62 24L74 40L60 58L70 76L56 92L64 114H8z', '#ecd9b6', 4, '#6b352e') + t('M12 92H52', '#fbeedb', 3) + eu('voa', 78, 52, 1.05, { cor: '#fbeedb' }) + livrinho(92, 98, .8, AZ) + livrinho(74, 108, .55, RX)],
  'v3-dobras-impecavel': ['dobras', () => tsuruP(58, 74, 1.35) + estrelaP(26, 30, 10) + estrelaP(60, 22, 13) + estrelaP(94, 30, 10)],
  'v3-rasgada-impecavel': ['rasgo', () => folhaP(58, 66, 1.4, -5, t('M-12 8H12M-12 15H6', '#b99e73', 1.6), '#ecdcb9') + em(34, 38, t('M-15 -5H15V5H-15z', TINTA, 1.8, '#f0dc9a'), 1, -34) + em(86, 92, t('M-15 -5H15V5H-15z', TINTA, 1.8, '#f0dc9a'), 1, -30) + estrelaP(40, 58, 9) + estrelaP(60, 52, 12) + estrelaP(80, 58, 9)],
  'v3-setenta-cinco-estrelas': ['sol', () => t('M8 96H112V104H8z', TINTA, 2.8, '#d8a55c') + vezes(5, i => em(20 + i * 20, 74 + (i % 2) * 2, t('M-9 -24H9V20H-9z', TINTA, 2.6, [AM, NOITE, VERM, '#a9d8d2', '#6b2a26'][i]) + t('M-5 -17H5M-5 -12H5', PAPEL, 1.8), 1, [-3, 2, -1, 3, -4][i])) + estrelaP(60, 26, 17) + letra('75', 60, 118, 24, VERM)],
  'v3-primeira-travessia': ['az', () => vao(30, 90, 92) + eu('voa', 60, 50, 1.08) + t('M20 78Q58 18 100 78', VERM, 2.4, 'none', 'stroke-dasharray="4 6"')],
  'v3-travessia-perfeita': ['am', () => vao(38, 84, 96) + em(38, 88, t('M0 0V-9M-6 -2L-9 -9M6 -2L9 -9', VERM, 2.6)) + eu('voa', 56, 58, 1) + alvoP(98, 80, 13) + estrelaP(24, 26, 9)],
  'v3-impulso-maximo': ['rx', () => chao(100) + veloz(4, 44, 5, 28) + eu('speed', 66, 72, 1.22) + raioP(96, 32, .72, AM, 12) + t(vezes(3, i => `M${20 + i * 16} 104l8 6l-8 6`), VERM, 3)],
  'v3-role-do-outro-lado': ['vd', () => t('M6 40H34V112', TINTA, 2.8) + chao(100, 48, 114) + t('M34 34Q66 10 76 66', TINTA, 2.2, 'none', 'stroke-dasharray="4 5"') + eu('rola', 82, 84, 1) + t('M60 92l-8 -4M62 84l-8 -8', TINTA, 2.2)],
  'v3-quatro-precipicios': ['verm', () => t(risca([[4, 62], [18, 62]], .5) + vezes(4, i => `M${18 + i * 25} 62V88M${31 + i * 25} 88V62H${i === 3 ? 116 : 43 + i * 25}`), TINTA, 2.8) + t('M12 54' + vezes(4, i => `Q${24 + i * 25} 26 ${37 + i * 25} 54`), VERM, 2.4, 'none', 'stroke-dasharray="4 5"') + eu('salta', 98, 34, .72) + letra('×4', 58, 112, 28, VERM)],
  'v3-papel-inteiro': ['rasgo', () => t('M34 72L42 76L50 71L60 76L70 71L80 76L90 71L100 75L112 71V64H34z', TINTA, 2.4, '#ecdcb9') + t('M22 66l8 5l-7 6zM10 82l9 2l-4 9zM24 94l8 3l-6 7z', TINTA, 1.8, '#ecdcb9') + eu('corre', 72, 42, 1.05, { cor: '#fbeedb' }) + t('M44 100h12M64 104h16M88 99h12', '#a17360', 2.4)],
  'v3-ultimo-traco-limpo': ['sol', () => em(60, 62, t('M-40 -32L-12 -36L8 -31L38 -34L36 -4L41 18L34 34L6 31L-16 35L-39 31L-36 6L-42 -12z', TINTA, 3, '#5b3029')) + t('M30 84Q50 76 66 80T92 70', PAPEL, 4) + lapisP(92, 70, .8, 26) + eu('vence', 50, 54, .82, { cor: '#fbeedb' }) + estrelaP(22, 98, 10) + estrelaP(100, 102, 8)],
};
const SEGREDO: Cena = ['cz', () => t('M22 30Q60 22 98 30Q100 62 97 96Q60 102 23 96Q20 62 22 30z', '#a39d8d', 2.8, '#ece5d2', 'stroke-dasharray="7 6"') + letra('?', 60, 86, 64, '#8d887c', 0, '#fffdf6')];
const RESERVA: Cena = ['cr', () => estrelaP(60, 60, 34)];

// ——— Moldura por raridade ——— a forma também muda, para não depender só da cor
function contorno(r: Raridade): string {
  if (r === 'comum') return risca([[9, 10], [123, 9], [122, 123], [10, 122]], 1.2, true);
  if (r === 'incomum') return risca([[18, 8], [114, 8], [124, 18], [124, 114], [114, 124], [18, 124], [8, 114], [8, 18]], .7, true);
  if (r === 'rara') return risca([[26, 7], [106, 7], [125, 26], [125, 106], [106, 125], [26, 125], [7, 106], [7, 26]], .8, true);
  const p: P[] = [], n = r === 'epica' ? 11 : 9, A = 8, B = 124, d = r === 'epica' ? 4.6 : 6.4; // selo serrilhado; na lendária, dentes maiores
  for (let l = 0; l < 4; l++) for (let i = 0; i < n * 2; i++) { const u = A + (B - A) * i / (n * 2), f = i & 1 ? -d : 0; p.push(l === 0 ? [u, A + f + d * .4] : l === 1 ? [B - f - d * .4, u] : l === 2 ? [A + B - u, B - f - d * .4] : [A + f + d * .4, A + B - u]); }
  return p.map((q, i) => `${i ? 'L' : 'M'}${f1(q[0])} ${f1(q[1])}`).join('') + 'z';
}
const semente = (s: string) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 99991; return h; };
const PRONTAS = new Map<string, string>();
// O desenho completo: papel recortado, cena e moldura. Uma secreta trancada chega aqui sem ID, e só pode sair o ponto de interrogação
export function figurinha(id: string, r: Raridade, segredo = false): string {
  const k = segredo ? '?' : id, ja = PRONTAS.get(k); if (ja) return ja;
  sem = semente(k); cur = `f${semente(k)}`; const [f, d] = segredo ? SEGREDO : CENA[id] ?? RESERVA, cor = segredo ? '#a39d8d' : COR[r], c = contorno(segredo ? 'comum' : r);
  const s = `<svg class="figura" viewBox="0 0 132 132" aria-hidden="true"><path d="${c}" fill="#fffdf6" stroke="#fffdf6" stroke-width="9" stroke-linejoin="round"/>${r === 'lendaria' && !segredo ? `<path d="${c}" fill="#ffe08a"/>` : ''}<clipPath id="${cur}"><rect x="13" y="13" width="106" height="106" rx="${r === 'rara' ? 14 : r === 'comum' ? 2 : 7}"/></clipPath><g clip-path="url(#${cur})"><rect x="13" y="13" width="106" height="106" fill="#fffdf6"/><g transform="translate(13 13) scale(.8833)">${FUNDO[f]()}${d()}</g></g>${t(c, cor, r === 'comum' ? 2.6 : 3.4)}${r === 'incomum' || r === 'rara' || r === 'epica' ? `<rect x="13" y="13" width="106" height="106" rx="${r === 'rara' ? 14 : 7}" fill="none" stroke="${cor}" stroke-width="1.6"/>` : r === 'lendaria' ? `<rect x="13" y="13" width="106" height="106" rx="7" fill="none" stroke="${cor}" stroke-width="2.4"/>` : ''}</svg>`;
  PRONTAS.set(k, s); return s;
}
