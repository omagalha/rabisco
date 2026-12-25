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
export const cadeado = (aberto = false) => `<svg class="cadeado ${aberto ? 'abre' : ''}" viewBox="0 0 48 56" aria-hidden="true"><g class="arco">${t('M14 27Q12 7 24 7T35 26', GRAF, 4.5)}</g>${t('M8 26Q24 23 40 26Q42 38 40 50Q24 53 8 50Q6 38 8 26z', GRAF, 3.4, '#ece5d2')}${t('M24 34v8', GRAF, 4.4)}</svg>`;
export const visto = (sim: boolean) => `<svg class="visto" viewBox="0 0 30 30" aria-hidden="true">${t('M5 7Q14 5 24 6Q25 15 24 25Q14 26 6 25Q4 15 5 7z', sim ? TINTA : '#b5af9f', 2.4)}${sim ? t('M8 14L14 22L28 3', VERM, 4.4) : ''}</svg>`;
// Dificuldade em pontas de lápis
export const pontas = (n: number) => `<span class="pontas" role="img" aria-label="dificuldade ${n} de 5">${Array.from({ length: 5 }, (_, i) => `<svg viewBox="0 0 20 30" aria-hidden="true">${t('M3 28L3 13L10 2L17 13L17 28z', i < n ? TINTA : '#c4bead', 2, i < n ? PAPEL : 'none')}${i < n ? t('M7.6 6.4L10 2L12.4 6.4z', TINTA, 1.5, TINTA) + t('M4 22h12', VERM, 4) : ''}</svg>`).join('')}</span>`;

const lapisDe = (x: number, y: number) => `<g transform="translate(${x} ${y})"><g class="lapis"><g transform="rotate(24)">${t('M0 0L-9 -24L9 -24z', TINTA, 2.6, '#f3dcb8')}${t('M0 0L-3.4 -9L3.4 -9z', TINTA, 1.5, TINTA)}${t('M-9 -24L9 -24L9 -84L-9 -84z', TINTA, 2.8, '#ffd440')}${t('M-3 -26V-82M3 -26V-82', TINTA, 1.2)}${t('M-9 -84L9 -84L9 -92L-9 -92z', TINTA, 2.4, '#cfc9b9')}${t('M-9 -92Q-9 -106 0 -106T9 -92z', TINTA, 2.6, '#f58ca0')}</g></g></g>`;

// ——— Mapa ———
export const NOS: readonly P[] = [[104, 292], [298, 142], [500, 282], [702, 128], [886, 262]]; // posição de cada fase numa página de 1000 × 420
// Curva entre duas fases, amostrada para poder virar tracejado ou cachecol
function trilha(i: number): P[] { const a = NOS[i], b = NOS[i + 1], k = i & 1 ? 1 : -1, c1: P = [a[0] + 96, a[1] + 66 * -k], c2: P = [b[0] - 100, b[1] + 52 * k]; return Array.from({ length: 25 }, (_, j) => { const u = j / 24, v = 1 - u; return [0, 1].map(q => v ** 3 * a[q] + 3 * v * v * u * c1[q] + 3 * v * u * u * c2[q] + u ** 3 * b[q]) as unknown as P; }); }
const linha = (p: readonly P[]) => p.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join('');
// O caminho já percorrido é o próprio lenço vermelho, esticado de fase em fase
function lenco(i: number) {
  const p = trilha(i), cima: P[] = [], baixo: P[] = []; p.forEach((q, j) => { const w = 5 + 2.4 * Math.sin(j * .9 + i), y = 3.5 * Math.sin(j * .62 + i * 2); cima.push([q[0], q[1] - w + y]); baixo.unshift([q[0], q[1] + w + y]); });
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
export interface NoMapa { fase: Fase; aberta: boolean; feita: boolean; estrelas: number; desafios: number }
export function mapa(nos: readonly NoMapa[], atual: number) {
  let d = ''; for (let i = 0; i < nos.length - 1; i++) d += nos[i].feita ? lenco(i) : t(linha(trilha(i)), '#a29c8c', 3.4, 'none', 'stroke-dasharray="4 13"');
  const manchas = [[214, 60], [590, 380], [960, 350]].map(([x, y], i) => `<g opacity=".16">${Array.from({ length: 6 }, (_, j) => t(`M${x + treme(i + j, 20)} ${y + j * 3}q20 -9 42 -10`, GRAF, 7)).join('')}</g>`).join('');
  const letras = `<g font-family="Caveat Brush" fill="${GRAF}"><text x="356" y="66" font-size="21" transform="rotate(-4 356 66)">2 + 2 = 5?</text><text x="196" y="404" font-size="20" transform="rotate(2 196 404)">não encosta na margem</text></g>${t('M352 72Q400 66 444 66', VERM, 2)}${t('M40 60l10 12l22 -30', VERM, 4)}`;
  return `<svg class="arte" viewBox="0 0 1000 420" aria-hidden="true">${manchas}${letras}${VINHETA.map((v, i) => `<g ${i === 1 ? 'transform="translate(0 32)"' : ''} opacity="${nos[i]?.aberta ? .95 : .42}">${v}</g>`).join('')}${d}</svg>`
    + nos.map((n, i) => { const [x, y] = NOS[i]; return `<button class="no ${n.feita ? 'feita' : n.aberta ? 'aberta' : 'presa'} ${i === atual ? 'atual' : ''}" style="left:${x / 10}%;top:${y / 4.2}%" data-a="fase:${n.fase.id}" aria-label="Fase ${n.fase.ordem}, ${n.fase.nome}${n.aberta ? '' : ', bloqueada'}">${rolo(i, n)}<span class="nome">${n.fase.nome}</span>${n.aberta ? estrelas(n.estrelas, 3, i + 2) : ''}</button>`; }).join('')
    + (atual >= 0 && nos[atual] ? `<svg class="arte cima" viewBox="0 0 1000 420" aria-hidden="true">${lapisDe(NOS[atual][0] + 26, NOS[atual][1] - 34)}</svg>` : '');
}
function rolo(i: number, n: NoMapa) { // círculo riscado em duas voltas, com o número dentro
  const volta = (r: number, s: number) => risca(Array.from({ length: 13 }, (_, k) => { const a = k * Math.PI / 6 + s; return [50 + Math.cos(a) * r, 50 + Math.sin(a) * r * .96] as P; }), s * 9 + i, 1.8);
  return `<svg class="bola" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="40" fill="${n.aberta ? PAPEL : '#efe9d9'}"/>${t(volta(41, 1), n.aberta ? TINTA : '#aaa494', n.aberta ? 4.4 : 3)}${n.aberta ? t(volta(38, 2.4), n.feita ? VERM : TINTA, 2.2) : ''}${n.aberta ? `<text x="50" y="69" text-anchor="middle" font-family="Caveat Brush" font-size="54" fill="${n.feita ? VERM : TINTA}">${n.fase.ordem}</text>` : ''}</svg>${n.aberta ? '' : cadeado()}`;
}

// ——— Capa do caderno ———
export function capa(m: Pick<Mundo, 'nome' | 'ordem'> | null, concluido = false) {
  const furos = Array.from({ length: 11 }, (_, i) => t(`M22 ${28 + i * 27}q-20 -7 -15 -14q7 -7 21 5`, TINTA, 3)).join('');
  if (!m) return `<svg class="capa" viewBox="0 0 240 330" aria-hidden="true">${t('M20 8Q120 4 230 9Q233 160 230 322Q120 326 20 322Q17 160 20 8z', '#a39d8d', 3, '#e4dcc8')}<g opacity=".5">${furos}</g>${t('M62 82H190V140H62z', '#a39d8d', 2.4, PAPEL, 'stroke-dasharray="7 7"')}<g transform="translate(101 190) scale(1.1)">${cadeado()}</g></svg>`.replace('class="cadeado "', 'class="cadeado" x="0" y="0" width="44" height="52"');
  let tr = ''; for (let i = 0; i < 26; i++) tr += `M${26 + i * 8} 320L${40 + i * 8} 12`;
  const boneco = `<g transform="translate(122 214)">${t('M-4 -6L-34 -22Q-52 -14 -66 -26Q-54 -32 -40 -36L-2 -18z', TINTA, 2.6, VERM)}${t('M0 -14L-8 26M-8 26L16 40L12 66M-8 26L-28 44L-52 42M0 -8L22 6L38 -8M0 -8L-20 8L-10 26', TINTA, 8)}<circle cx="8" cy="-34" r="15" fill="${TINTA}"/></g>`;
  return `<svg class="capa" viewBox="0 0 240 330" aria-hidden="true">${t('M20 8Q120 4 230 9Q233 160 230 322Q120 326 20 322Q17 160 20 8z', TINTA, 4, '#f3c94b')}<g opacity=".13">${t(tr, TINTA, 2)}</g>${t('M20 8H46V322H20z', TINTA, 0, '#d9a92f')}${furos}
    ${t('M62 34Q130 31 214 35Q216 70 213 112Q130 115 63 111Q61 70 62 34z', TINTA, 3, PAPEL)}${t('M74 102H202', '#c9d6dd', 2)}<text x="138" y="60" text-anchor="middle" font-family="Patrick Hand" font-size="17" fill="#6b665b">Caderno ${m.ordem}</text><text x="138" y="92" text-anchor="middle" font-family="Caveat Brush" font-size="${m.nome.length > 16 ? 22 : 26}" fill="${TINTA}">${m.nome}</text>
    ${t('M58 284Q120 278 216 284', TINTA, 3)}${boneco}${t('M186 318Q184 338 190 352L178 346L168 354Q172 336 170 318z', TINTA, 2.6, VERM)}${concluido ? `<g transform="translate(140 178) rotate(-14) scale(.92)">${selo('CADERNO', 'CONCLUÍDO')}</g>` : ''}</svg>`;
}
export const selo = (a: string, b: string) => `<g class="selo"><path d="M-104 -42Q0 -48 104 -42Q108 0 104 42Q0 48 -104 42Q-108 0 -104 -42z" fill="rgba(255,253,246,.86)" stroke="${VERM}" stroke-width="6"/><path d="M-95 -33Q0 -38 95 -33Q98 0 95 33Q0 38 -95 33Q-98 0 -95 -33z" fill="none" stroke="${VERM}" stroke-width="2.4"/><text text-anchor="middle" font-family="Caveat Brush" fill="${VERM}"><tspan x="0" y="-5" font-size="31">${a}</tspan><tspan x="0" y="25" font-size="34">${b}</tspan></text></g>`;
// Ícone de cada mecânica no laboratório
const PECAS: Record<string, string> = {
  papel: t('M6 40H62V50L55 46L48 52L41 46L34 52L27 47L20 53L13 47L6 51z', TINTA, 3, PAPEL) + t('M78 48l12 -4l4 11l-13 3zM98 66l11 2l-3 10l-10 -3zM74 74l9 5l-6 7z', TINTA, 2.6, PAPEL) + t('M10 44H58', VERM, 2, 'none', 'stroke-dasharray="5 5"'),
  mola: t('M34 82L62 75L34 67L62 59L34 51L62 43', TINTA, 7) + t('M34 82L62 75L34 67L62 59L34 51L62 43', VERM, 3) + t('M26 36H70V43H26z', TINTA, 3, PAPEL) + t('M48 26V6M39 14L48 5L57 14', VERM, 4),
  regua: t('M22 4V34M94 4V34', GRAF, 2.4) + t('M12 34H104V54H12z', TINTA, 3, PAPEL) + t('M22 34v7M32 34v7M42 34v11M52 34v7M62 34v7M72 34v11M82 34v7M92 34v7', TINTA, 2) + t('M12 54H104', VERM, 4) + t('M58 62V86M50 79L58 87L66 79M50 69L58 61L66 69', GRAF, 3),
  lapis: t('M28 58L62 36L84 40L88 58L54 82L32 78z', TINTA, 3, '#ffd440') + t('M54 82L88 58', TINTA, 2.4) + `<circle cx="42" cy="68" r="17" fill="#f3dcb8" stroke="${TINTA}" stroke-width="3"/><circle cx="42" cy="68" r="5" fill="${TINTA}"/>` + t('M98 40h14M100 52h12M96 64h12', GRAF, 2.6),
  dobra: t('M4 74H52Q82 70 92 40V74z', TINTA, 3, PAPEL) + t('M62 72L90 48V73z', GRAF, 0, '#cfc9b9') + t('M52 34Q92 -6 116 30M108 24L117 32L117 19', VERM, 3, 'none', ''),
  misto: t('M8 78H112', TINTA, 3) + t('M18 78V58H40V78M18 58L40 78M40 58L18 78', TINTA, 2.6) + t('M52 78L66 73L52 68L66 63L52 58', VERM, 3.4) + t('M78 78Q100 74 106 50V78z', TINTA, 2.6, PAPEL) + t('M14 40Q34 12 58 44Q80 2 110 34', VERM, 2.6, 'none', 'stroke-dasharray="4 8"'),
};
export const peca = (id: string) => `<svg viewBox="0 0 120 92" aria-hidden="true">${PECAS[id] ?? ''}</svg>`;
