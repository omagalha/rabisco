export type Dir = 'up' | 'down';
// O swipe dispara assim que o dedo anda a distância escolhida nos ajustes, sem esperar soltar.
export function bindInput(el: HTMLElement, rotated: () => boolean, reach: () => number, on: (d: Dir) => void) {
  let id = -1, ox = 0, oy = 0;
  el.addEventListener('pointerdown', e => { if ((e.target as HTMLElement).closest('button')) return; id = e.pointerId; ox = e.clientX; oy = e.clientY; });
  addEventListener('pointermove', e => {
    if (e.pointerId !== id) return;
    const dx = e.clientX - ox, dy = e.clientY - oy;
    const v = rotated() ? -dx : dy, h = rotated() ? dy : dx;
    if (Math.abs(v) < reach() || Math.abs(v) < Math.abs(h)) return;
    on(v < 0 ? 'up' : 'down');
    ox = e.clientX; oy = e.clientY;
    id = -1;
  });
  const end = (e: PointerEvent) => { if (e.pointerId === id) id = -1; };
  addEventListener('pointerup', end); addEventListener('pointercancel', end);
  addEventListener('keydown', e => {
    if (e.repeat) return;
    if (['ArrowUp', 'KeyW', 'Space'].includes(e.code)) on('up');
    else if (['ArrowDown', 'KeyS'].includes(e.code)) on('down');
  });
}
