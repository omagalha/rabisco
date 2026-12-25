export type Dir = 'up' | 'down' | 'right';
// O gesto vale assim que o dedo anda a distância escolhida nos ajustes, sem esperar soltar, e leva a hora exata em que aconteceu.
// Diagonal conta: fora da Supercorrida o jogo só tem cima e baixo, então basta o movimento não ser quase deitado (até uns 60° da vertical).
const DEITADO = .6;
// Lê o caminho de um dedo. h = para a direita, v = para baixo, em pixels da tela já virada
export class Gesto {
  private oh = 0; private ov = 0; private feito: Dir | '' = '';
  constructor(h: number, v: number) { this.oh = h; this.ov = v; }
  private aqui(h: number, v: number) { this.oh = h; this.ov = v; }
  // Fora da pista de impulso: exatamente a regra de sempre
  normal(H: number, V: number, reach: number): Dir | '' {
    const h = H - this.oh, v = V - this.ov, d: Dir = v < 0 ? 'up' : 'down';
    if (this.feito === d) { this.aqui(H, V); return ''; } // continua indo para o mesmo lado: é o mesmo gesto
    if (Math.abs(v) < reach * (this.feito && this.feito !== 'right' ? 1.4 : 1) || Math.abs(v) < Math.abs(h) * DEITADO) return '';
    this.aqui(H, V); return this.feito = d;
  }
  // Na pista de impulso: deitado é impulso, e pular pede um movimento claramente para cima. Uma passada longa vale um impulso só;
  // para valer outro, o dedo precisa soltar ou voltar para a esquerda. solta = o dedo saiu da tela agora
  corrida(H: number, V: number, reach: number, solta = false): Dir | '' {
    const h = H - this.oh, v = V - this.ov, a = Math.abs(h), b = Math.abs(v), deita = Math.max(9, reach * .8), ergue = reach * 1.15;
    if (this.feito === 'right') { if (h < -7 && a > b * .8) { this.feito = ''; this.aqui(H, V); return ''; } if (h > 0 && a >= b) { this.aqui(H, V); return ''; } } // ainda a mesma passada
    else if (h >= deita && a > b) { this.aqui(H, V); return this.feito = 'right'; }
    if (b >= ergue && b > a * 1.3) { const d: Dir = v < 0 ? 'up' : 'down', novo = this.feito !== d; this.aqui(H, V); this.feito = d; return novo ? d : ''; }
    if (this.feito !== 'right' && h < 0 && a > b) { this.aqui(H, V); this.feito = ''; return ''; } // voltando para tomar outro impulso
    if (solta && this.feito !== 'right' && h > 0 && a >= b * .7 && Math.hypot(h, v) >= deita) return this.feito = 'right'; // diagonal na dúvida: correr, nunca pular sem querer
    return '';
  }
}
// corrida() = está numa pista de impulso? Só ali o gesto para a direita existe, e ali valem vários dedos ao mesmo tempo
export function bindInput(el: HTMLElement, rotated: () => boolean, reach: () => number, corrida: () => boolean, on: (d: Dir, hora: number) => void) {
  let id = -1; const dedos = new Map<number, Gesto>(), lado = (e: PointerEvent): [number, number] => rotated() ? [e.clientY, -e.clientX] : [e.clientX, e.clientY];
  el.addEventListener('pointerdown', e => { if ((e.target as HTMLElement).closest('button')) return; id = e.pointerId; if (dedos.size > 4) dedos.clear(); dedos.set(id, new Gesto(...lado(e))); });
  const olha = (e: PointerEvent, solta = false) => { const c = corrida(), q = dedos.get(e.pointerId); if (!q || (!c && e.pointerId !== id)) return; const d = c ? q.corrida(...lado(e), reach(), solta) : q.normal(...lado(e), reach()); if (d) on(d, e.timeStamp); };
  addEventListener('pointermove', e => { if (!dedos.has(e.pointerId)) return; for (const q of e.getCoalescedEvents?.() ?? []) if (q.timeStamp <= e.timeStamp) olha(q); olha(e); });
  addEventListener('pointerup', e => { olha(e, true); dedos.delete(e.pointerId); if (e.pointerId === id) id = -1; }); // peteleco: num aparelho lento, o caminho inteiro pode chegar só na soltura
  addEventListener('pointercancel', e => { dedos.delete(e.pointerId); if (e.pointerId === id) id = -1; });
  addEventListener('keydown', e => {
    if (e.repeat) return; // segurar a tecla não corre: cada impulso é um toque
    if (['ArrowUp', 'KeyW', 'Space'].includes(e.code)) on('up', e.timeStamp);
    else if (['ArrowDown', 'KeyS'].includes(e.code)) on('down', e.timeStamp);
    else if (corrida() && ['ArrowRight', 'KeyD'].includes(e.code)) on('right', e.timeStamp);
  });
}
