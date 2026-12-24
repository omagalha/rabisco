// Fases escritas em texto. Para criar uma nova, basta editar as linhas:
//   600 = corre 600   h = caixa baixa   k = caixa larga   t = caixa alta   b = régua (deslize)   gN = buraco de N
//   Dois buracos com menos de 260 entre eles formam uma plataforma curta (Precision Jump)
//   wN = parede de altura N (escalada)    dN = queda de altura N (rolamento)   P = nova página
export type Kind = 'h' | 'b' | 'g' | 'w' | 'd';
export interface Floor { x0: number; x1: number; y: number }
export interface Obs { kind: Kind; x0: number; x1: number; y: number; h: number; done: boolean; perfect: boolean; fino: boolean; hit: number; hint: string }
export interface Level { floors: Floor[]; obs: Obs[]; boxes: Obs[]; bars: Obs[]; pages: number[]; end: number }

const HINT: Record<Kind, string> = {
  h: '↑ passa por cima', b: '↓ escorrega', g: '↑ pula na beirada', w: '↑ escala', d: '↓ rola ao cair',
};

export const FASE_1 = `
750 h 680 b 690 g150 690 w120 740 d180 720 k 540 b 520 g160 550 h 480 w160 580 t 500 d190 650 b 440 g160 510
P 390 b 400 k 440 w130 440 b 420 d190 520 g190 440 h 400 t 430 w180 400 g170 450 d220 550 b 400 g160 190 g160 190 g150 500 w140 430 k 410 d200 530
P 340 h 360 b 360 g200 400 t 370 w190 380 d190 580 k 380 g200 400 b 360 h 360 w140 370 w150 390 g150 190 g160 420 d250 620 t 340 b 340 k 370 g170 190 g190 320`;

export function buildLevel(src = FASE_1): Level {
  let x = 0, y = 0;
  const floors: Floor[] = [{ x0: -1200, x1: 0, y: 0 }], obs: Obs[] = [], pages = [-1200], seen = new Set<Kind>();
  const add = (kind: Kind, w: number, h: number) => {
    obs.push({ kind, x0: x, x1: x + w, y, h, done: false, perfect: false, fino: false, hit: 0, hint: seen.has(kind) ? '' : HINT[kind] });
    seen.add(kind); x += w;
  };
  const next = () => floors.push({ x0: x, x1: x, y });
  for (const tk of src.trim().split(/\s+/)) {
    const n = +tk.slice(1);
    if (tk === 'P') pages.push(x);
    else if (tk === 'h') add('h', 46, 46);
    else if (tk === 'k') add('h', 124, 42);
    else if (tk === 't') add('h', 40, 64);
    else if (tk === 'b') add('b', 84, 62);
    else if (tk[0] === 'g') { add('g', n, 0); next(); }
    else if (tk[0] === 'w') { add('w', 0, n); y += n; next(); }
    else if (tk[0] === 'd') { add('d', 0, n); y -= n; next(); }
    else x += +tk;
    floors[floors.length - 1].x1 = x;
  }
  floors[floors.length - 1].x1 = x + 3000;
  return { floors, obs, boxes: obs.filter(o => o.kind === 'h'), bars: obs.filter(o => o.kind === 'b'), pages, end: x };
}
