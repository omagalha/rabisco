import { MAX, STAGES, type Flow } from './flow';
// Indicador de Flow: contador de combo, pincelada de tinta e o anúncio de cada estágio.
const $ = (id: string) => document.getElementById(id)!;
const RISCO = '<svg viewBox="0 0 200 14" preserveAspectRatio="none"><path d="M3 9C38 3 70 11 104 6S168 4 197 8"/></svg>';
const PINGOS = '<svg class="pingos" viewBox="0 0 400 110"><ellipse cx="58" cy="60" rx="44" ry="21"/><circle cx="26" cy="42" r="13"/><circle cx="30" cy="78" r="9"/><circle cx="72" cy="88" r="10"/><ellipse cx="346" cy="52" rx="38" ry="19"/><circle cx="376" cy="70" r="13"/><circle cx="352" cy="30" r="10"/><circle cx="12" cy="28" r="6"/><circle cx="108" cy="14" r="4"/><circle cx="300" cy="94" r="7"/><circle cx="388" cy="24" r="5"/><circle cx="272" cy="12" r="3.5"/></svg>';
export class Hud {
  private combo = 0; private stage = -1; private box = $('combo'); private tag = $('flow'); private news = $('news');
  reset(cor: string) { this.combo = 0; this.stage = -1; this.box.textContent = ''; this.news.innerHTML = ''; $('hud').style.setProperty('--cor', cor); }
  update(f: Flow) {
    if (f.combo !== this.combo) {
      const up = f.combo > this.combo, big = 1.18 + .07 * f.stage; this.box.getAnimations().forEach(a => a.cancel());
      if (up) { if (f.combo > 1) { this.box.textContent = 'x' + f.combo; this.box.animate([{ transform: `rotate(-9deg) scale(${big})` }, { transform: 'rotate(1deg) scale(.95)', offset: .6 }, { transform: 'rotate(-3deg) scale(1)' }], { duration: 260, easing: 'ease-out' }); } }
      else this.box.animate([{ transform: 'rotate(-3deg)', opacity: 1 }, { transform: 'translateY(46px) rotate(24deg)', opacity: 0 }], { duration: 380, easing: 'ease-in' }).onfinish = () => { if (this.combo < 2) this.box.textContent = ''; };
      this.combo = f.combo; ($('ink') as HTMLElement).style.transform = `scaleX(${Math.max(.03, f.progress)})`;
    }
    if (f.stage !== this.stage) {
      const s = STAGES[f.stage], up = this.stage >= 0 && f.stage > this.stage; this.stage = f.stage;
      $('fname').textContent = s.nome; $('fmult').textContent = '×' + String(s.pontos).replace('.', ',');
      this.tag.dataset.s = this.box.dataset.s = String(f.stage); if (up) this.announce(f.stage);
    }
  }
  private announce(i: number) {
    const top = i === MAX, txt = top ? [...STAGES[i].nome].map((c, k) => `<i style="animation-delay:${k * 28}ms">${c === ' ' ? '&nbsp;' : c}</i>`).join('') : STAGES[i].nome;
    this.news.innerHTML = `<div class="${top ? 'top' : ''}">${top ? PINGOS : ''}<b>${txt}</b>${RISCO}</div>`;
    const el = this.news.firstElementChild!; el.addEventListener('animationend', e => { if (e.target === el) el.remove(); });
  }
}
