export type Dir = 'up' | 'down';
// O gesto vale assim que o dedo anda a distância escolhida nos ajustes, sem esperar soltar, e leva a hora exata em que aconteceu.
// Diagonal conta: o jogo só tem cima e baixo, então basta o movimento não ser quase deitado (até uns 60° da vertical).
const DEITADO = .6;
export function bindInput(el: HTMLElement, rotated: () => boolean, reach: () => number, on: (d: Dir, hora: number) => void) {
  let id = -1, ox = 0, oy = 0, feito: Dir | '' = '';
  el.addEventListener('pointerdown', e => { if ((e.target as HTMLElement).closest('button')) return; id = e.pointerId; ox = e.clientX; oy = e.clientY; feito = ''; });
  const olha = (e: PointerEvent) => {
    const dx = e.clientX - ox, dy = e.clientY - oy, v = rotated() ? -dx : dy, h = rotated() ? dy : dx, d: Dir = v < 0 ? 'up' : 'down';
    if (feito === d) { ox = e.clientX; oy = e.clientY; return; } // continua indo para o mesmo lado: é o mesmo gesto
    if (Math.abs(v) < reach() * (feito ? 1.4 : 1) || Math.abs(v) < Math.abs(h) * DEITADO) return;
    ox = e.clientX; oy = e.clientY; feito = d; on(d, e.timeStamp);
  };
  addEventListener('pointermove', e => { if (e.pointerId === id) for (const q of e.getCoalescedEvents?.() ?? []) if (q.timeStamp <= e.timeStamp && id >= 0) olha(q); if (e.pointerId === id) olha(e); });
  addEventListener('pointerup', e => { if (e.pointerId !== id) return; olha(e); id = -1; }); // peteleco: num aparelho lento, o caminho inteiro pode chegar só na soltura
  addEventListener('pointercancel', e => { if (e.pointerId === id) id = -1; });
  addEventListener('keydown', e => {
    if (e.repeat) return;
    if (['ArrowUp', 'KeyW', 'Space'].includes(e.code)) on('up', e.timeStamp);
    else if (['ArrowDown', 'KeyS'].includes(e.code)) on('down', e.timeStamp);
  });
}
