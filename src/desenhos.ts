import type { Fase, Mundo } from './conteudo/tipos';
// Desenhos da campanha em SVG, gerados à mão por código: capas, mapa, estrelas, cadeado, lápis. Só texto: nada aqui conhece o jogo nem o progresso salvo.
const hash = (n: number) => { const s = Math.sin(n * 91.7) * 43758.5453; return s - Math.floor(s); };
const TINTA = '#1c1c22', VERM = '#d6322c', GRAF = '#8d887c', PAPEL = '#fffdf6';
type P = readonly [number, number];
const treme = (s: number, a: number) => (hash(s) - .5) * 2 * a;
// Risco à mão entre pontos, com leve tremor
const risca = (p: readonly P[], s = 1, a = 1.6, fecha = false) => { const q = fecha ? [...p, p[0]] : p; return q.map((v, i) => i ? `Q${((q[i - 1][0] + v[0]) / 2 + treme(s + i, a * 1.6)).toFixed(1)} ${((q[i - 1][1] + v[1]) / 2 + treme(s + i * 3, a * 1.6)).toFixed(1)} ${(v[0] + treme(s + i * 5, a)).toFixed(1)} ${(v[1] + treme(s + i * 7, a)).toFixed(1)}` : `M${v[0]} ${v[1]}`).join(''); };
const t = (d: string, cor = TINTA, w = 3, fill = 'none', extra = '') => `<path d="${d}" fill="${fill}" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;

export function estrela(cheia: boolean, s = 1) {
  const p: P[] = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i & 1 ? 9.5 : 21; return [24 + Math.cos(a) * r, 25 + Math.sin(a) * r]; }), d = risca(p, s, 1.3, true) + 'z';
  let h = ''; for (let i = 0; i < 9; i++) h += `M${4 + i * 5} ${44 + treme(s + i, 2)}L${13 + i * 5} ${4 + treme(s + i * 2, 2)}`;
  return `<svg class="estrela ${cheia ? 'on' : ''}" viewBox="0 0 48 48" aria-hidden="true">${cheia ? `<clipPath id="e${s}"><path d="${d}"/></clipPath>${t(d, VERM, 0, '#f0564d')}<g clip-path="url(#e${s})">${t(h, VERM, 3.4)}</g>` : ''}${t(d, cheia ? TINTA : '#b5af9f', cheia ? 3 : 2.4, 'none', cheia ? '' : 'stroke-dasharray="5 5"')}</svg>`;
}
export const estrelas = (n: number, de = 3, s = 1) => `<span class="estrelas" role="img" aria-label="${n} de ${de} estrelas">${Array.from({ length: de }, (_, i) => estrela(i < n, s * 10 + i)).join('')}</span>`;
// Grafite: uma lasca de ponta de lápis. É a moeda do jogo em todas as telas
export const pedra = () => `<svg class="pedra" viewBox="0 0 30 30" aria-hidden="true">${t('M4 19L9 7L18 3L26 11L25 21L15 27L6 25z', TINTA, 2.4, '#5a5962')}${t('M9 7L14 14L26 11M14 14L15 27M14 14L4 19', '#25242b', 1.5)}<path d="M10 8L17 5L22 10L14 12z" fill="#a9a8b2"/>${t('M7 19l4 -3M8 22l4 -3', '#8d8c97', 1.4)}</svg>`;
export const cadeado = (aberto = false) => `<svg class="cadeado ${aberto ? 'abre' : ''}" viewBox="0 0 48 56" aria-hidden="true"><g class="arco">${t('M14 27Q12 7 24 7T35 26', GRAF, 4.5)}</g>${t('M8 26Q24 23 40 26Q42 38 40 50Q24 53 8 50Q6 38 8 26z', GRAF, 3.4, '#ece5d2')}${t('M24 34v8', GRAF, 4.4)}</svg>`;
export const visto = (sim: boolean) => `<svg class="visto" viewBox="0 0 30 30" aria-hidden="true">${t('M5 7Q14 5 24 6Q25 15 24 25Q14 26 6 25Q4 15 5 7z', sim ? TINTA : '#b5af9f', 2.4)}${sim ? t('M8 14L14 22L28 3', VERM, 4.4) : ''}</svg>`;
// Dificuldade em pontas de lápis
export const pontas = (n: number, de = 5) => `<span class="pontas" role="img" aria-label="dificuldade ${n} de ${de}">${Array.from({ length: de }, (_, i) => `<svg viewBox="0 0 20 30" aria-hidden="true">${t('M3 28L3 13L10 2L17 13L17 28z', i < n ? TINTA : '#c4bead', 2, i < n ? PAPEL : 'none')}${i < n ? t('M7.6 6.4L10 2L12.4 6.4z', TINTA, 1.5, TINTA) + t('M4 22h12', VERM, 4) : ''}</svg>`).join('')}</span>`;

const lapisDe = (x: number, y: number) => `<g transform="translate(${x} ${y})"><g class="lapis"><g transform="rotate(24)">${t('M0 0L-9 -24L9 -24z', TINTA, 2.6, '#f3dcb8')}${t('M0 0L-3.4 -9L3.4 -9z', TINTA, 1.5, TINTA)}${t('M-9 -24L9 -24L9 -84L-9 -84z', TINTA, 2.8, '#ffd440')}${t('M-3 -26V-82M3 -26V-82', TINTA, 1.2)}${t('M-9 -84L9 -84L9 -92L-9 -92z', TINTA, 2.4, '#cfc9b9')}${t('M-9 -92Q-9 -106 0 -106T9 -92z', TINTA, 2.6, '#f58ca0')}</g></g></g>`;

// ——— Mapa ———
export const POR_FOLHA = 5; // fases por página do mapa; um caderno maior ganha outras páginas
const LUGARES: readonly (readonly P[])[] = [ // posição de cada fase numa página de 1000 × 420, por caderno
  [[104, 292], [298, 142], [500, 282], [702, 128], [886, 262]],
  [[104, 300], [300, 184], [500, 296], [700, 206], [888, 132]],
  [[112, 158], [312, 252], [508, 146], [704, 276], [904, 152]],
];
// Curva entre duas fases, amostrada para poder virar tracejado ou cachecol
function trilha(NOS: readonly P[], i: number): P[] { const a = NOS[i], b = NOS[i + 1], k = i & 1 ? 1 : -1, c1: P = [a[0] + 96, a[1] + 66 * -k], c2: P = [b[0] - 100, b[1] + 52 * k]; return Array.from({ length: 25 }, (_, j) => { const u = j / 24, v = 1 - u; return [0, 1].map(q => v ** 3 * a[q] + 3 * v * v * u * c1[q] + 3 * v * u * u * c2[q] + u ** 3 * b[q]) as unknown as P; }); }
const linha = (p: readonly P[]) => p.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join('');
// O caminho já percorrido é o próprio lenço vermelho, esticado de fase em fase
function lenco(NOS: readonly P[], i: number) {
  const p = trilha(NOS, i), cima: P[] = [], baixo: P[] = []; p.forEach((q, j) => { const w = 5 + 2.4 * Math.sin(j * .9 + i), y = 3.5 * Math.sin(j * .62 + i * 2); cima.push([q[0], q[1] - w + y]); baixo.unshift([q[0], q[1] + w + y]); });
  return t(linha([...cima, ...baixo]) + 'z', TINTA, 2.4, VERM) + t(linha(cima.map((q, j) => [q[0], q[1] + 4 + 2 * Math.sin(j)] as P)), '#a81f1b', 1.6, 'none', 'stroke-dasharray="26 14"');
}
// Um rabisco por fase, que conta do que ela é feita
const VINHETA = [
  t(risca([[30, 160], [62, 128], [94, 160]], 3), GRAF, 2.6) + t(risca([[38, 158], [38, 196], [86, 196], [86, 158]], 4), GRAF, 2.6) + t('M56 196v-20h13v20', GRAF, 2.2) + t('M128 116a13 13 0 1 0 .1 0M128 98v-9M148 110l9 -6M150 130l10 3M109 108l-8 -6', GRAF, 2.4),
  t(risca([[190, 316], [190, 284], [222, 284], [222, 316]], 7, 1.4, true), GRAF, 2.6) + t('M190 284L222 316M222 284L190 316', GRAF, 1.8) + t(risca([[252, 316], [252, 292], [322, 292], [322, 316]], 9, 1.4, true), GRAF, 2.6) + t('M252 292L322 316M322 292L252 316', GRAF, 1.8) + t(risca([[352, 316], [352, 268], [380, 268], [380, 316]], 11, 1.4, true), GRAF, 2.6) + t('M352 268L380 316M380 268L352 316', GRAF, 1.8) + t('M184 270Q206 232 236 262Q284 214 330 262Q364 218 398 260', VERM, 2.2, 'none', 'stroke-dasharray="3 9"'),
  t('M402 96H448V136M480 136V96H520V136M552 136V96H604', GRAF, 2.8) + t('M428 84Q464 40 500 84Q534 40 574 84', VERM, 2.2, 'none', 'stroke-dasharray="3 9"') + t('M566 74L575 86L586 76', VERM, 2.2) + t('M408 104l-6 8M424 104l-10 14M494 104l-8 12M510 104l-10 14M566 104l-8 12M584 104l-10 14', GRAF, 1.6),
  t('M660 344H704V318H742V292H780V260H826', GRAF, 2.8) + t('M670 330Q690 300 712 304Q730 276 752 280Q768 246 800 248', VERM, 2.2, 'none', 'stroke-dasharray="3 9"') + `<g transform="translate(628 318) rotate(-14)">${t('M-17 -30H17V26Q0 34 -17 26z', GRAF, 2.6, '#f7c3cc')}${t('M-17 -30H17V-2H-17z', GRAF, 2.6, '#c6d5e6')}${t('M-30 22q-8 4 -12 10M-34 6q-9 2 -14 6', GRAF, 2)}</g>`,
  t('M842 44H950V150L918 176L842 170z', GRAF, 2.8, PAPEL) + t('M950 150L916 146L918 176', GRAF, 2.4, '#ece5d2') + t('M858 70H934M858 90H928M858 110H934M858 130H900', '#c9d6dd', 2) + t('M872 118q14 -16 22 -2t26 -8', VERM, 2.6),
];
// Caderno 2: a obra vista de lado, cada fase num andar. Caderno 3: uma página de gibi com cinco quadros
const GIZ = '#9cc3dc', CORRIGE = '#ff9d5c';
const VINHETA_2 = [
  t('M30 210H176V250M30 210V250M52 210V178H150V210M74 178V150H128V178', GIZ, 2.4) + t('M30 262H176M30 256v12M176 256v12', GIZ, 1.8),
  `<g transform="translate(0 58)">` + t('M222 330L262 318L222 306L262 294L222 282', GIZ, 5) + t('M212 276H272V284H212z', GIZ, 2.4) + t('M242 268V240M232 250L242 240L252 250', CORRIGE, 3) + '</g>',
  t('M420 210V96M476 210V84M532 210V96M412 176H540M412 136H540M420 210L476 176M476 176L532 136M420 136L476 96', GIZ, 2.2),
  t('M590 338H664Q704 334 716 296V338z', GIZ, 2.4) + t('M728 300Q784 246 834 312', CORRIGE, 2.6, 'none', 'stroke-dasharray="4 9"') + t('M824 300L835 313L840 296', CORRIGE, 2.6),
  t('M842 262H976M862 262V226H956V262M880 226V262M908 226V262M936 226V262', GIZ, 2.2) + t('M968 208l16 -14M968 222h22M966 194l6 -18', CORRIGE, 2.8),
];
const fundo2 = () => { let g = ''; for (let i = 0; i <= 50; i++) g += `M${i * 20} -20V440`; for (let i = 0; i <= 22; i++) g += `M-40 ${i * 20}H1040`; return `<path d="${g}" stroke="#ffffff" stroke-width="1" opacity=".06" fill="none"/>` + t('M560 60H650M560 54v12M650 54v12M340 70L396 70L396 46', GIZ, 1.8) + `<g font-family="Patrick Hand" fill="${GIZ}"><text x="605" y="50" text-anchor="middle" font-size="18">3,60 m</text><text x="196" y="72" font-size="18">CORTE A–A'</text><text x="196" y="92" font-size="15">sem escala definida</text></g><g font-family="Caveat Brush" fill="${CORRIGE}"><text x="640" y="392" font-size="22" transform="rotate(-2 640 392)">quem abriu esta porta?</text></g>${t('M588 396q24 -12 46 -8', CORRIGE, 2.4)}`; };
const QUADROS: readonly P[][] = [[[8, 30], [206, 18], [196, 396], [8, 402]], [[222, 18], [402, 26], [410, 402], [212, 396]], [[418, 26], [604, 14], [596, 400], [426, 402]], [[620, 14], [796, 24], [804, 402], [612, 400]], [[812, 24], [994, 12], [994, 398], [820, 402]]];
const VINHETA_3 = [
  t('M30 352H182M40 352V316H66V352M84 352V296H112V352M130 352V324H170V352', GRAF, 2.4) + t('M40 330h26M92 306v6M100 306v6', GRAF, 2),
  t('M236 118L286 86L304 90L308 108L258 140L240 136z', GRAF, 2.4, '#ffd440') + t('M332 92h38M340 108h34M328 124h40', GRAF, 2.2) + t('M250 154q8 8 18 4', GRAF, 2),
  t('M440 316V336M582 316V336', GRAF, 2) + t('M430 336H592V360H430z', GRAF, 2.6, PAPEL) + t('M446 336v9M464 336v9M482 336v14M500 336v9M518 336v9M536 336v14M554 336v9M572 336v9', GRAF, 1.8) + t('M511 368v14M503 376l8 8l8 -8', VERM, 2.6),
  t('M640 74L664 58L676 82L704 50L712 82L742 62L738 92L768 98L740 112L748 138L718 124L706 146L692 122L660 136L668 108L636 98L662 92z', GRAF, 2.4, '#ffe9a6') + `<text x="702" y="108" text-anchor="middle" font-family="Caveat Brush" font-size="27" fill="${GRAF}">CRAC!</text>`,
  t('M838 320H962V378H838z', GRAF, 2.4, PAPEL) + `<text x="900" y="357" text-anchor="middle" font-family="Caveat Brush" font-size="25" fill="${GRAF}">FIM?</text>`,
];
const MAPAS = [
  { v: VINHETA, solto: false, fundo: () => [[214, 60], [590, 380], [960, 350]].map(([x, y], i) => `<g opacity=".16">${Array.from({ length: 6 }, (_, j) => t(`M${x + treme(i + j, 20)} ${y + j * 3}q20 -9 42 -10`, GRAF, 7)).join('')}</g>`).join('') + `<g font-family="Caveat Brush" fill="${GRAF}"><text x="356" y="66" font-size="21" transform="rotate(-4 356 66)">2 + 2 = 5?</text><text x="196" y="404" font-size="20" transform="rotate(2 196 404)">não encosta na margem</text></g>${t('M352 72Q400 66 444 66', VERM, 2)}${t('M40 60l10 12l22 -30', VERM, 4)}` },
  { v: VINHETA_2, solto: true, fundo: fundo2 },
  { v: VINHETA_3, solto: true, fundo: () => QUADROS.map((q, i) => { const d = linha(q) + 'z', c = ['#fbe9c0', '#f8d9c4', '#fbe9c0', '#d9e6dc', '#fbe9c0'][i]; let p = ''; for (let y = 0; y < 14; y++) for (let x = 0; x < 20; x++) { const r = 3.6 * (1 - y / 14); if (r > .6) p += `M${(q[0][0] + x * 11 + (y & 1) * 5.5 + r).toFixed(1)} ${q[0][1] + y * 10}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 1 -.1 0`; } return `<clipPath id="qd${i}"><path d="${d}"/></clipPath><path d="${d}" fill="${c}"/><path d="${p}" fill="${i % 2 ? '#e9b89a' : '#f1cd8d'}" opacity=".55" clip-path="url(#qd${i})"/>${t(d, TINTA, 4.4)}`; }).join('') },
];
export interface NoMapa { fase: Fase; aberta: boolean; feita: boolean; estrelas: number; desafios: number }
// ordem = número do caderno; folha = página do mapa, quando o caderno tem mais fases do que cabem numa
export function mapa(todos: readonly NoMapa[], atual: number, ordem = 1, folha = 0) {
  const M = MAPAS[ordem - 1] ?? MAPAS[0], NOS = LUGARES[ordem - 1] ?? LUGARES[0], nos = todos.slice(folha * POR_FOLHA, (folha + 1) * POR_FOLHA), aqui = atual - folha * POR_FOLHA, cinza = ordem === 2 ? '#7fa9c4' : '#a29c8c';
  let d = ''; for (let i = 0; i < nos.length - 1; i++) d += nos[i].feita ? lenco(NOS, i) : t(linha(trilha(NOS, i)), cinza, 3.4, 'none', 'stroke-dasharray="4 13"');
  return `<svg class="arte" viewBox="0 0 1000 420" aria-hidden="true">${M.fundo()}${folha ? '' : M.v.map((v, i) => `<g ${i === 1 && !M.solto ? 'transform="translate(0 32)"' : ''} opacity="${nos[i]?.aberta ? .95 : .42}">${v}</g>`).join('')}${d}</svg>`
    + nos.map((n, i) => { const [x, y] = NOS[i]; return `<button class="no ${n.feita ? 'feita' : n.aberta ? 'aberta' : 'presa'} ${i === aqui ? 'atual' : ''}" style="left:${x / 10}%;top:${y / 4.2}%" data-a="fase:${n.fase.id}" aria-label="Fase ${n.fase.ordem}, ${n.fase.nome}${n.aberta ? '' : ', bloqueada'}">${rolo(i, n)}<span class="nome">${n.fase.nome}</span>${n.aberta ? estrelas(n.estrelas, 3, i + 2) : ''}</button>`; }).join('')
    + (aqui >= 0 && nos[aqui] ? `<svg class="arte cima" viewBox="0 0 1000 420" aria-hidden="true">${lapisDe(NOS[aqui][0] + 26, NOS[aqui][1] - 34)}</svg>` : '');
}
function rolo(i: number, n: NoMapa) { // círculo riscado em duas voltas, com o número dentro
  const volta = (r: number, s: number) => risca(Array.from({ length: 13 }, (_, k) => { const a = k * Math.PI / 6 + s; return [50 + Math.cos(a) * r, 50 + Math.sin(a) * r * .96] as P; }), s * 9 + i, 1.8);
  return `<svg class="bola" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="40" fill="${n.aberta ? PAPEL : '#efe9d9'}"/>${t(volta(41, 1), n.aberta ? TINTA : '#aaa494', n.aberta ? 4.4 : 3)}${n.aberta ? t(volta(38, 2.4), n.feita ? VERM : TINTA, 2.2) : ''}${n.aberta ? `<text x="50" y="69" text-anchor="middle" font-family="Caveat Brush" font-size="54" fill="${n.feita ? VERM : TINTA}">${n.fase.ordem}</text>` : ''}</svg>${n.aberta ? '' : cadeado()}`;
}

// ——— Capa do caderno ———
export function capa(m: Pick<Mundo, 'nome' | 'ordem'> | null, concluido = false) {
  const furos = Array.from({ length: 11 }, (_, i) => t(`M22 ${28 + i * 27}q-20 -7 -15 -14q7 -7 21 5`, TINTA, 3)).join('');
  if (!m) return `<svg class="capa" viewBox="0 0 240 330" aria-hidden="true">${t('M20 8Q120 4 230 9Q233 160 230 322Q120 326 20 322Q17 160 20 8z', '#a39d8d', 3, '#e4dcc8')}<g opacity=".5">${furos}</g>${t('M62 82H190V140H62z', '#a39d8d', 2.4, PAPEL, 'stroke-dasharray="7 7"')}<g transform="translate(101 190) scale(1.1)">${cadeado()}</g></svg>`.replace('class="cadeado "', 'class="cadeado" x="0" y="0" width="44" height="52"');
  if (m.ordem === 2) return capaPrancha(m, concluido); if (m.ordem === 3) return capaGibi(m, concluido);
  let tr = ''; for (let i = 0; i < 26; i++) tr += `M${26 + i * 8} 320L${40 + i * 8} 12`;
  const boneco = `<g transform="translate(122 214)">${t('M-4 -6L-34 -22Q-52 -14 -66 -26Q-54 -32 -40 -36L-2 -18z', TINTA, 2.6, VERM)}${t('M0 -14L-8 26M-8 26L16 40L12 66M-8 26L-28 44L-52 42M0 -8L22 6L38 -8M0 -8L-20 8L-10 26', TINTA, 8)}<circle cx="8" cy="-34" r="15" fill="${TINTA}"/></g>`;
  return `<svg class="capa" viewBox="0 0 240 330" aria-hidden="true">${t('M20 8Q120 4 230 9Q233 160 230 322Q120 326 20 322Q17 160 20 8z', TINTA, 4, '#f3c94b')}<g opacity=".13">${t(tr, TINTA, 2)}</g>${t('M20 8H46V322H20z', TINTA, 0, '#d9a92f')}${furos}
    ${t('M62 34Q130 31 214 35Q216 70 213 112Q130 115 63 111Q61 70 62 34z', TINTA, 3, PAPEL)}${t('M74 102H202', '#c9d6dd', 2)}<text x="138" y="60" text-anchor="middle" font-family="Patrick Hand" font-size="17" fill="#6b665b">Caderno ${m.ordem}</text><text x="138" y="92" text-anchor="middle" font-family="Caveat Brush" font-size="${m.nome.length > 16 ? 22 : 26}" fill="${TINTA}">${m.nome}</text>
    ${t('M58 284Q120 278 216 284', TINTA, 3)}${boneco}${t('M186 318Q184 338 190 352L178 346L168 354Q172 336 170 318z', TINTA, 2.6, VERM)}${concluido ? `<g transform="translate(140 178) rotate(-14) scale(.92)">${selo('CADERNO', 'CONCLUÍDO')}</g>` : ''}</svg>`;
}
const carimbado = (sim: boolean) => sim ? `<g transform="translate(130 182) rotate(-14) scale(.92)">${selo('CADERNO', 'CONCLUÍDO')}</g>` : '';
// O corredor das capas: pose solta, tinta na cor pedida
const corredor = (x: number, y: number, k: number, cor: string, borda = TINTA) => `<g transform="translate(${x} ${y}) scale(${k})">${t('M-4 -6L-34 -22Q-52 -14 -66 -26Q-54 -32 -40 -36L-2 -18z', borda, 2.6, VERM)}${t('M0 -14L-8 24M-8 24L20 30L34 52M-8 24L-30 34L-50 22M0 -8L24 -4L38 -24M0 -8L-20 6L-32 -8', cor, 8)}<circle cx="8" cy="-34" r="15" fill="${cor}"/></g>`;
function capaPrancha(m: Pick<Mundo, 'nome' | 'ordem'>, concluido: boolean) {
  let g = '', f = ''; for (let i = 1; i < 11; i++) g += `M${20 + i * 19} 10V322`; for (let i = 1; i < 17; i++) g += `M18 ${10 + i * 19}H232`; for (let i = 1; i < 3; i++) f += `M${20 + i * 95} 10V322`; f += 'M18 105H232M18 200H232M18 295H232';
  const obra = `M52 296V190M96 296V176M140 296V196M44 260H150M44 224H150M52 296L96 260M96 260L140 224M52 224L96 188`;
  return `<svg class="capa" viewBox="0 0 240 330" aria-hidden="true">${t('M18 10Q120 5 232 9Q234 160 231 322Q120 327 18 322Q16 160 18 10z', TINTA, 4, '#17507c')}<path d="${g}" stroke="#fff" stroke-width="1" opacity=".13"/><path d="${f}" stroke="#fff" stroke-width="1.8" opacity=".22"/>
    ${t(obra, '#e6f1f8', 2.6)}${t('M40 298H214', '#e6f1f8', 3)}${t('M160 296H214V284H160z', '#e6f1f8', 2)}${t('M150 186Q176 128 204 150', CORRIGE, 2.6, 'none', 'stroke-dasharray="4 8"')}${corredor(186, 214, .8, '#fffdf6', '#0b2c45')}
    ${t('M36 34Q120 30 214 34Q216 72 213 112Q124 116 37 112Q34 70 36 34z', TINTA, 3, PAPEL)}${t('M36 92H213M148 92V112', '#9db8c9', 1.8)}<text x="125" y="54" text-anchor="middle" font-family="Patrick Hand" font-size="16" fill="#6b665b">Caderno ${m.ordem}</text><text x="125" y="84" text-anchor="middle" font-family="Caveat Brush" font-size="28" fill="${TINTA}">${m.nome}</text><text x="44" y="107" font-family="Patrick Hand" font-size="13" fill="#6b665b">esc. 1:50</text><text x="156" y="107" font-family="Patrick Hand" font-size="13" fill="#6b665b">folha 2</text>
    ${t('M18 10L46 9L18 38zM232 322L204 324L232 294z', TINTA, 3, '#c3d2dc')}${carimbado(concluido)}</svg>`;
}
function capaGibi(m: Pick<Mundo, 'nome' | 'ordem'>, concluido: boolean) {
  let p = ''; for (let y = 0; y < 22; y++) for (let x = 0; x < 19; x++) { const r = 4.6 * (y / 22); if (r > .5) p += `M${(24 + x * 11 + (y & 1) * 5.5 + r).toFixed(1)} ${100 + y * 10}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 1 -.1 0`; }
  const raio = Array.from({ length: 26 }, (_, i) => { const a = i * Math.PI / 13, r = i & 1 ? 62 : 92 + 14 * hash(i); return [124 + Math.cos(a) * r, 218 + Math.sin(a) * r * .94] as P; });
  return `<svg class="capa" viewBox="0 0 240 330" aria-hidden="true">${t('M18 9Q120 5 231 9Q234 160 231 322Q120 327 18 322Q16 160 18 9z', TINTA, 4, '#e23b34')}<clipPath id="cg"><path d="M20 11H230V320H20z"/></clipPath><path d="${p}" fill="#a81f1b" opacity=".5" clip-path="url(#cg)"/>
    <g clip-path="url(#cg)">${t(linha(raio) + 'z', TINTA, 3.4, '#ffd84a')}</g>${t('M74 158L178 150L184 286L70 292z', TINTA, 4.4, '#fffdf4')}${t('M82 282L176 276M90 280V244H112V279M126 278V226H150V277', '#c9b98d', 2.2)}${corredor(170, 222, 1, TINTA)}
    ${t('M28 26L222 18L216 104L34 110z', TINTA, 4, '#fff6d8')}<text x="124" y="46" text-anchor="middle" font-family="Patrick Hand" font-size="16" fill="#6b665b" transform="rotate(-2 124 46)">Caderno ${m.ordem} · R$ 0,00</text><text x="124" y="88" text-anchor="middle" font-family="Caveat Brush" font-size="33" fill="${VERM}" stroke="${TINTA}" stroke-width="5" paint-order="stroke" transform="rotate(-2 124 88)">${m.nome}</text>
    ${t('M18 90h7M18 236h7', '#efe9d9', 4)}${carimbado(concluido)}</svg>`;
}
// ——— Conclusão dos cadernos 2 e 3 ———
// A prancha tem três partes e fecha como uma carta; o verso da última vira a capa
export function pranchaDobra(m: Mundo) {
  let g = ''; for (let i = 0; i <= 30; i++) g += `M${i * 20} 0V280`; for (let i = 0; i <= 14; i++) g += `M0 ${i * 20}H600`;
  const des = `<rect width="600" height="280" fill="#0f3f63"/><path d="${g}" stroke="#2a6690" stroke-width="1"/>${t('M40 236H560M70 236V130H190V236M70 164H190M70 198H190M110 130V236M150 130V236M230 236V90H330V236M230 126H330M230 162H330M230 198H330M280 90V236', '#cfe2ee', 2.4)}${t('M250 60H310M250 54v12M310 54v12', '#7fb0cc', 1.8)}${t('M352 214Q392 116 440 170T540 128', CORRIGE, 3, 'none', 'stroke-dasharray="5 10"')}${t('M566 0V96L580 108L562 122L584 140L566 156V280', '#fffdf6', 3)}<text x="60" y="52" font-family="Patrick Hand" font-size="22" fill="#9cc3dc">folha 5 de 5</text><text x="404" y="262" font-family="Caveat Brush" font-size="25" fill="${CORRIGE}">por onde ele saiu?</text>`;
  const parte = (i: number) => `<svg viewBox="${i * 200} 0 200 280" aria-hidden="true">${des}</svg>`;
  return `<span class="prancha"><span class="p1">${parte(1)}</span><span class="p2"><i>${parte(2)}</i><i class="verso"></i></span><span class="p0"><i>${parte(0)}</i><i class="verso">${`<svg viewBox="0 0 200 280" aria-hidden="true">${t('M18 40H182V118H18z', TINTA, 3, PAPEL)}<text x="100" y="66" text-anchor="middle" font-family="Patrick Hand" font-size="17" fill="#6b665b">Caderno ${m.ordem}</text><text x="100" y="102" text-anchor="middle" font-family="Caveat Brush" font-size="25" fill="${TINTA}">${m.nome}</text>${t('M18 240H182', '#9cc3dc', 2, 'none', 'stroke-dasharray="7 7"')}</svg>`}</i></span></span>`;
}
// A última página do gibi: ele atravessa a moldura do quadro final e para na margem, fora da história
export function paginaGibi() {
  const q = [[[14, 14], [150, 10], [146, 142], [14, 146]], [[160, 10], [286, 14], [286, 150], [156, 142]], [[14, 156], [116, 154], [120, 300], [14, 304]], [[128, 154], [240, 160], [240, 304], [130, 300]]] as P[][], c = ['#f8d9c4', '#fbe9c0', '#d9e6dc', '#fbe9c0'];
  return `<svg class="ultima" viewBox="0 0 300 320" aria-hidden="true">${t('M3 3H297V317H3z', TINTA, 3.4, '#fffdf6')}${q.map((v, i) => t(linha(v) + 'z', TINTA, 4, c[i])).join('')}
    ${t('M24 128H140M36 128V92H58V128M74 128V70H100V128', '#bda97a', 2.4)}${t('M166 122H278', '#bda97a', 2.4)}${corredor(222, 86, .6, TINTA)}${t('M28 284H112', '#8fa99b', 2.4)}${t('M36 206L58 194L70 212L86 188L92 212L112 204L104 224L118 236L96 240L92 260L76 244L56 256L58 236L36 230L54 220z', TINTA, 2.4, '#ffe27a')}<text x="77" y="230" text-anchor="middle" font-family="Caveat Brush" font-size="19" fill="${VERM}">VUP!</text>
    ${t('M136 284H236', '#bda97a', 2.4)}<g class="rompe">${t('M240 196L254 204L238 214L256 224L240 236L252 250L240 262', TINTA, 3, '#fffdf6')}</g><g class="sai-quadro">${corredor(266, 234, .62, TINTA)}</g><text x="184" y="184" text-anchor="middle" font-family="Caveat Brush" font-size="17" fill="${TINTA}">ei! volte aqui!</text></svg>`;
}
export const selo = (a: string, b: string) => `<g class="selo"><path d="M-104 -42Q0 -48 104 -42Q108 0 104 42Q0 48 -104 42Q-108 0 -104 -42z" fill="rgba(255,253,246,.86)" stroke="${VERM}" stroke-width="6"/><path d="M-95 -33Q0 -38 95 -33Q98 0 95 33Q0 38 -95 33Q-98 0 -95 -33z" fill="none" stroke="${VERM}" stroke-width="2.4"/><text text-anchor="middle" font-family="Caveat Brush" fill="${VERM}"><tspan x="0" y="-5" font-size="31">${a}</tspan><tspan x="0" y="25" font-size="34">${b}</tspan></text></g>`;
// Ícone de cada mecânica no laboratório
const PECAS: Record<string, string> = {
  corrida: t('M8 62H112', TINTA, 4) + t('M18 34l15 13l-15 13M46 30l18 17l-18 17M78 25l22 22l-22 22', VERM, 5.5),
  vazio: t('M4 50H34V88M116 50H86V88', TINTA, 4) + t('M30 42Q60 0 92 42', VERM, 3.6, 'none', 'stroke-dasharray="7 7"') + t('M82 34L92 43L97 30', VERM, 4),
  acima: t('M4 70H38V90M116 38H80V90', TINTA, 4) + t('M34 62Q54 4 88 28', VERM, 3.6, 'none', 'stroke-dasharray="7 7"') + t('M78 18L89 29L79 35', VERM, 4),
  queda: t('M4 30H36V88M116 74H76V90', TINTA, 4) + t('M32 22Q66 0 88 62', VERM, 3.6, 'none', 'stroke-dasharray="7 7"') + t('M77 55L89 64L95 50', VERM, 4),
  triz: t('M8 26L34 18L44 52L18 60z', TINTA, 3, PAPEL) + t('M12 42L40 34', VERM, 7) + t('M54 28H78M52 42H86M56 56H76', GRAF, 3.4) + t('M92 24l16 16l-16 16', VERM, 5.5) + t('M4 74H116', TINTA, 4),
  limite: t('M4 72H26V90M116 60H94V90', TINTA, 4) + t('M22 62Q60 -22 100 50', VERM, 4.4) + t('M88 43L101 52L105 37', VERM, 4.4) + t('M60 58l4 9l10 1l-7 7l2 10l-9 -5l-9 5l2 -10l-7 -7l10 -1z', TINTA, 2.6, '#ffd440'),
  papel: t('M6 40H62V50L55 46L48 52L41 46L34 52L27 47L20 53L13 47L6 51z', TINTA, 3, PAPEL) + t('M78 48l12 -4l4 11l-13 3zM98 66l11 2l-3 10l-10 -3zM74 74l9 5l-6 7z', TINTA, 2.6, PAPEL) + t('M10 44H58', VERM, 2, 'none', 'stroke-dasharray="5 5"'),
  mola: t('M34 82L62 75L34 67L62 59L34 51L62 43', TINTA, 7) + t('M34 82L62 75L34 67L62 59L34 51L62 43', VERM, 3) + t('M26 36H70V43H26z', TINTA, 3, PAPEL) + t('M48 26V6M39 14L48 5L57 14', VERM, 4),
  regua: t('M22 4V34M94 4V34', GRAF, 2.4) + t('M12 34H104V54H12z', TINTA, 3, PAPEL) + t('M22 34v7M32 34v7M42 34v11M52 34v7M62 34v7M72 34v11M82 34v7M92 34v7', TINTA, 2) + t('M12 54H104', VERM, 4) + t('M58 62V86M50 79L58 87L66 79M50 69L58 61L66 69', GRAF, 3),
  lapis: t('M28 58L62 36L84 40L88 58L54 82L32 78z', TINTA, 3, '#ffd440') + t('M54 82L88 58', TINTA, 2.4) + `<circle cx="42" cy="68" r="17" fill="#f3dcb8" stroke="${TINTA}" stroke-width="3"/><circle cx="42" cy="68" r="5" fill="${TINTA}"/>` + t('M98 40h14M100 52h12M96 64h12', GRAF, 2.6),
  dobra: t('M4 74H52Q82 70 92 40V74z', TINTA, 3, PAPEL) + t('M62 72L90 48V73z', GRAF, 0, '#cfc9b9') + t('M52 34Q92 -6 116 30M108 24L117 32L117 19', VERM, 3, 'none', ''),
  misto: t('M8 78H112', TINTA, 3) + t('M18 78V58H40V78M18 58L40 78M40 58L18 78', TINTA, 2.6) + t('M52 78L66 73L52 68L66 63L52 58', VERM, 3.4) + t('M78 78Q100 74 106 50V78z', TINTA, 2.6, PAPEL) + t('M14 40Q34 12 58 44Q80 2 110 34', VERM, 2.6, 'none', 'stroke-dasharray="4 8"'),
};
export const peca = (id: string) => `<svg viewBox="0 0 120 92" aria-hidden="true">${PECAS[id] ?? ''}</svg>`;
// ——— Sem Última Página ———
// Uma bobina de papel que não para de desenrolar, com ele correndo em cima e o recorde marcado
export function bobina(recorde: number) {
  const onda = (y: number) => `M196 ${y}C330 ${y - 26} 420 ${y + 34} 560 ${y + 8}S820 ${y - 34} 1040 ${y + 4}`, X = 800, Y = 171;
  let furos = ''; for (let i = 0; i < 17; i++) { const x = 236 + i * 48; furos += `M${x} ${[196, 193, 193, 196, 201, 206, 209, 208, 205, 200, 194, 189, 185, 183, 183, 185, 189][i]}l0 9`; }
  let pauta = ''; for (let i = 0; i < 34; i++) pauta += `M${220 + i * 24} 140V250`; for (const y of [186, 196, 206]) pauta += onda(y);
  return `<svg viewBox="0 0 1000 250" aria-hidden="true"><defs><clipPath id="bf"><path d="${onda(176)}V214C820 180 700 214 560 222S330 188 196 214z"/></clipPath><linearGradient id="bs" x1="0" x2="1"><stop offset="0" stop-color="#d8cfb8"/><stop offset=".16" stop-color="#fffdf6"/><stop offset="1" stop-color="#fffdf6"/></linearGradient></defs>
    <path d="${onda(176)}V${214}C820 180 700 214 560 222S330 188 196 214z" fill="url(#bs)" stroke="${TINTA}" stroke-width="3.4" stroke-linejoin="round"/><g clip-path="url(#bf)">${t(pauta, '#bcd3e4', 2)}${t('M236 0V250', '#eab4ae', 0)}</g>${t(furos, '#c9c1ac', 2)}
    <g>${t('M92 52C40 52 24 92 24 128S46 214 96 214H206C256 214 262 170 262 130S246 52 200 52z', TINTA, 3.6, '#fffdf6')}${t('M66 78H176M44 104H152M36 130H144M42 156H148M62 184H160M92 54Q64 130 94 212M124 54Q98 130 126 212', '#bcd3e4', 2)}${t('M200 52C152 52 142 92 142 130S158 214 206 214S262 170 262 130S248 52 200 52z', TINTA, 3.6, '#efe7d3')}${t('M202 78C174 78 166 104 166 130S176 188 204 188S240 160 240 132S230 78 202 78z', '#b5a98d', 2.2)}${t('M203 112C192 112 190 122 190 131S194 151 204 151S216 142 216 132S213 112 203 112z', TINTA, 3, VERM)}${t('M204 131H232V139H204', TINTA, 2.6, '#c3bdb0')}</g>
    <g class="nafita">${corredor(520, 122, 1.02, TINTA)}</g>${t('M418 108h-52M430 132h-74M424 156h-46', '#b5ae9e', 3)}
    <g transform="translate(330 ${Y - 12})"><path d="M-22 -58L20 -62L24 12L-18 18z" fill="#f58ca0" stroke="${TINTA}" stroke-width="3.4" stroke-linejoin="round"/><path d="M-22 -58L20 -62L22 -26L-20 -22z" fill="#2f6fb7" stroke="${TINTA}" stroke-width="3.4" stroke-linejoin="round"/><path d="M-20 -36L21 -40" stroke="#fffdf6" stroke-width="5"/></g>
    ${recorde >= 60 ? `<g>${t(`M${X} ${Y}V62`, VERM, 3, 'none', 'stroke-dasharray="8 9"')}${t(`M${X} 60Q${X + 26} 52 ${X + 50} 62L${X + 40} 74L${X + 50} 88Q${X + 24} 78 ${X} 88z`, TINTA, 2.8, VERM)}<text x="${X + 4}" y="44" text-anchor="middle" font-family="Caveat Brush" font-size="26" fill="${VERM}">${String(recorde).replace(/\B(?=(\d{3})+(?!\d))/g, '.')} m</text></g>` : `<text x="${X}" y="118" text-anchor="middle" font-family="Caveat Brush" font-size="30" fill="${GRAF}" transform="rotate(-4 ${X} 118)">até onde?</text>`}</svg>`;
}
