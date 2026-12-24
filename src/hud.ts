import { MAX, STAGES, type Flow } from './flow';
import type { Game } from './game';
import { metros, pontos } from './medidas';
// Painel da corrida: Flow, pontos, distância, progresso, combo e o aviso de perigo. Só mexe na página quando algo muda.
const $ = (id: string) => document.getElementById(id)!;
const RISCO = '<svg viewBox="0 0 200 14" preserveAspectRatio="none"><path d="M3 9C38 3 70 11 104 6S168 4 197 8"/></svg>';
const PINGOS = '<svg class="pingos" viewBox="0 0 400 110"><ellipse cx="58" cy="60" rx="44" ry="21"/><circle cx="26" cy="42" r="13"/><circle cx="30" cy="78" r="9"/><circle cx="72" cy="88" r="10"/><ellipse cx="346" cy="52" rx="38" ry="19"/><circle cx="376" cy="70" r="13"/><circle cx="352" cy="30" r="10"/><circle cx="12" cy="28" r="6"/><circle cx="108" cy="14" r="4"/><circle cx="300" cy="94" r="7"/><circle cx="388" cy="24" r="5"/><circle cx="272" cy="12" r="3.5"/></svg>';
const MARCOS = [10, 20, 30, 50];
export class Hud {
  private combo = 0; private stage = -1; private pts = -1; private m = -1; private prog = -1; private fase = -1;
  private box = $('combo'); private tag = $('flow'); private news = $('news'); private ePts = $('pts'); private eDist = $('dist'); private feito = $('feito'); private aqui = $('aqui'); private perigo = $('perigo'); private hud = $('hud');
  reset(cor: string, paginas: number[], fim: number) {
    this.combo = 0; this.stage = this.pts = this.m = this.prog = this.fase = -1; this.box.textContent = ''; this.box.className = ''; this.news.innerHTML = ''; this.hud.style.setProperty('--cor', cor);
    $('trilho').querySelectorAll('u').forEach(u => u.remove()); for (const x of paginas) if (x > 0 && x < fim) { const u = document.createElement('u'); u.style.left = x / fim * 100 + '%'; $('trilho').append(u); } // virada de cada página
  }
  update(g: Game) {
    const f = g.flow;
    if (g.score !== this.pts) { const up = this.pts >= 0; this.pts = g.score; this.ePts.textContent = pontos(g.score); if (up) this.ePts.animate([{ transform: 'scale(1.14)' }, { transform: 'none' }], { duration: 170, easing: 'ease-out' }); }
    const m = metros(Math.min(g.p.x, g.level.end)); if (m !== this.m) { this.m = m; this.eDist.textContent = pontos(m) + ' m'; }
    const pr = Math.round(Math.max(0, Math.min(1, g.p.x / g.level.end)) * 300) / 300; if (pr !== this.prog) { this.prog = pr; this.feito.style.clipPath = `inset(-6px ${(1 - pr) * 100}% -6px 0)`; this.aqui.style.left = pr * 100 + '%'; }
    const fase = g.era.on && !g.over ? g.era.fase : 0; if (fase !== this.fase) { this.fase = fase; this.perigo.dataset.f = this.hud.dataset.f = String(fase); }
    if (f.combo !== this.combo) {
      const up = f.combo > this.combo, marco = up && MARCOS.includes(f.combo); this.box.getAnimations().forEach(a => a.cancel());
      if (up) { if (f.combo > 1) { this.box.innerHTML = `<small>x</small>${f.combo}`; this.box.className = 'on'; if (marco) { void this.box.offsetWidth; this.box.classList.add('marco'); } this.box.animate([{ transform: `rotate(-8deg) scale(${marco ? 1.7 : 1.2 + .04 * f.stage})` }, { transform: 'rotate(1deg) scale(.96)', offset: .6 }, { transform: 'rotate(-3deg)' }], { duration: marco ? 420 : 230, easing: 'ease-out' }); } }
      else this.box.animate([{ transform: 'rotate(-3deg)', opacity: 1 }, { transform: 'translateY(34px) rotate(16deg)', opacity: 0 }], { duration: 360, easing: 'ease-in' }).onfinish = () => { if (this.combo < 2) { this.box.className = ''; this.box.textContent = ''; } };
      this.combo = f.combo; $('ink').style.transform = `scaleX(${Math.max(.04, f.progress)})`;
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
    const el = this.news.firstElementChild!; setTimeout(() => el.remove(), top ? 1500 : 1050);
  }
}
