import type { SomDaHistoria } from '../audio';
import type { Theme } from '../render';
import type { Rig } from '../skeleton';
import { PADRAO, type Skin } from '../skins';
import { Stick } from '../stick';
import { acaso, prende, suave, entre } from './atores';
import type { CenaId } from './roteiro';
import { T, type Texto } from './textos';
// O palco: passa uma cena feita de quadros, um depois do outro. Cada quadro diz quanto dura, para onde a câmera olha, o que desenha, o que toca e quem fala.
// Nada aqui sabe de fases, pontos ou física: recebe uma cena, passa, avisa que acabou.
export interface Camera { x: number; y: number; z: number } // centro da tela no papel (y para cima) e aproximação. 1 = 390 de altura
export interface Fala { quem: 'pingo' | 'dobra' | 'desenhista' | 'narrador'; texto: Texto; x?: number; y?: number; em?: number; espera?: boolean } // x, y = de onde sai o balão ou onde fica o bilhete; em = quando começa; espera = só segue com um toque
export interface Quadro {
  dura: number; tema?: number; camera?: Camera | readonly [Camera, Camera]; desenha(p: Pincel, t: number): void; // t = segundos dentro do quadro
  fala?: Fala; sons?: readonly (readonly [quando: number, som: SomDaHistoria, ganho?: number])[]; entra?: 'corte' | 'papel' | 'apaga' | 'quadro' | 'vira';
}
export interface Cena { id: CenaId; tema: number; quadros: readonly Quadro[]; capa: readonly [quadro: number, t: number]; origem?: boolean } // capa = o instante que vira miniatura no Diário; origem = sempre com a aparência clássica
export interface Kit { temas: readonly Theme[]; papel(i: number): CanvasPattern; borracha(estilo: number): HTMLCanvasElement; skin: Skin; calmo: boolean; nivel: number; som(s: SomDaHistoria, ganho?: number): void; vira(): void }
const TELA = 390, LETRAS = 34; // altura do palco em unidades; letras por segundo
const PADRAO_CAM: Camera = { x: 0, y: 92, z: 1.3 };

// O que cada quadro recebe para desenhar
export class Pincel {
  g!: CanvasRenderingContext2D; tema!: Theme; i = 0; T = 0; esq = 0; dir = 0; topo = 0; base = 0; dt = 0; private stick = new Stick(); private px = NaN; private andou = 0;
  constructor(readonly kit: Kit, skin: Skin) { this.stick.skin = skin; this.stick.calmo = kit.calmo; }
  get tinta() { return this.tema.ink; } get papel() { return this.tema.paper; }
  recomeca() { this.px = NaN; }
  // O jogador, com a roupa que ele usa
  eu(r: Rig, vento = .3) {
    const s = this.stick; s.vento = vento; if (!(Math.abs(r.neck.x - this.px) < 90)) { s.reset(); for (let k = 0; k < 40; k++) s.step(r, null, 1 / 60); this.andou = 0; } else { this.andou = Math.min(.1, this.andou + this.dt); while (this.andou >= 1 / 60) { s.step(r, null, 1 / 60); this.andou -= 1 / 60; } } this.px = r.neck.x; this.g.lineCap = this.g.lineJoin = 'round'; s.draw(this.g, r, this.tema);
  }
  fundo(i = this.i, x0 = this.esq, x1 = this.dir) { // folha inteira, ou só um pedaço dela
    const g = this.g, t = this.kit.temas[i], q = this.kit.papel(i), h = this.base - this.topo; if (t.f === 2) q.setTransform(new DOMMatrix([1 / 1.5, 0, 0, h / 480 / 1.5, 0, this.topo])); g.fillStyle = q; g.fillRect(x0, this.topo, x1 - x0, h);
  }
  chao(x0 = this.esq - 10, x1 = this.dir + 10, y = 0, cor = this.tinta) { // o risco do chão, com a hachura leve embaixo
    const g = this.g; g.save(); g.lineCap = 'round'; g.strokeStyle = cor; g.lineWidth = 4.4; g.beginPath(); g.moveTo(x0, -y); for (let x = Math.ceil(x0 / 46) * 46; x < x1; x += 46) g.lineTo(x, -y + (acaso(x) - .5) * 2.4); g.lineTo(x1, -y); g.stroke(); g.globalAlpha = .34; g.lineWidth = 2; g.beginPath(); for (let x = Math.ceil(x0 / 23) * 23; x < x1 - 8; x += 23) { const h = 9 + 12 * acaso(x * 1.7); g.moveTo(x + 7, -y + 6); g.lineTo(x + 7 - h * .6, -y + 6 + h); } g.stroke(); g.restore();
  }
  texto(k: Texto) { return T(k); }
}

export class Palco {
  private i = -1; private t = 0; private p: Pincel; private g: CanvasRenderingContext2D; private el: Record<'cv' | 'fala' | 'txt' | 'pula', HTMLElement>; private letras = 0; private dito = true; private n = 0; private lido = 0; private acabou = false; private tocou = 0; private pontos: HTMLElement[] = []; private fora: () => void;
  // fim(pulou): chamado uma vez, quando a cena termina ou é pulada
  constructor(private raiz: HTMLElement, private cena: Cena, private kit: Kit, private fim: (pulou: boolean) => void) {
    this.p = new Pincel(kit, cena.origem ? { ...PADRAO } : kit.skin);
    raiz.innerHTML = `<canvas></canvas><div class="fala" role="status" aria-live="polite" hidden><p></p><i aria-hidden="true"></i></div><button class="pula">${T('pular')}</button>`; raiz.hidden = false; raiz.dataset.cena = cena.id;
    this.el = { cv: raiz.children[0] as HTMLElement, fala: raiz.children[1] as HTMLElement, txt: raiz.children[1].firstElementChild as HTMLElement, pula: raiz.children[2] as HTMLElement }; this.g = (this.el.cv as HTMLCanvasElement).getContext('2d')!;
    const toque = (e: Event) => { if ((e.target as HTMLElement).closest('button')) this.pula(); else this.toque(); }, tecla = (e: KeyboardEvent) => { if (e.repeat) return; if (e.code === 'Escape') this.pula(); else if (['Space', 'Enter', 'ArrowRight', 'ArrowUp'].includes(e.code)) { e.preventDefault(); this.toque(); } };
    raiz.addEventListener('click', toque); addEventListener('keydown', tecla); this.fora = () => { raiz.removeEventListener('click', toque); removeEventListener('keydown', tecla); }; this.proximo();
  }
  get quadroAtual() { return this.i; }
  private get q() { return this.cena.quadros[this.i]; }
  private proximo() {
    if (++this.i >= this.cena.quadros.length) { this.i--; this.termina(false); return; } this.t = 0; this.tocou = 0; this.p.recomeca(); const f = this.q.fala; this.el.fala.hidden = true; this.dito = !f; this.letras = this.n = this.lido = 0; if (this.q.entra === 'vira' && this.i) this.kit.vira();
  }
  private abreFala(f: Fala) { // o texto inteiro já ocupa o lugar dele; as letras só vão ficando visíveis. Quem usa leitor de tela recebe a frase pronta
    const s = T(f.texto), d = this.el.fala; d.className = `fala ${f.quem} ${f.espera ? 'espera' : ''}`; d.setAttribute('aria-label', s); this.el.txt.innerHTML = s.split(' ').map(w => `<span>${[...w].map(c => `<b>${c}</b>`).join('')}</span>`).join(' '); this.pontos = [...this.el.txt.querySelectorAll('b')]; d.hidden = false; this.n = this.pontos.length; if (this.kit.calmo) this.letras = this.n;
  }
  private falando(dt: number) {
    const f = this.q.fala; if (!f || this.dito) return; const em = f.em ?? .3; if (this.t < em) return; if (!this.n) this.abreFala(f);
    const antes = Math.floor(this.letras); this.letras = Math.min(this.n, this.letras + dt * LETRAS); const ate = Math.floor(this.letras); for (let k = this.kit.calmo ? 0 : antes; k < ate; k++) this.pontos[k].className = 'on'; if (ate > antes && Math.floor(ate / 3) !== Math.floor(antes / 3) && ate < this.n) this.kit.som('dialogue_ink');
    this.el.fala.classList.toggle('pronta', this.letras >= this.n); if (this.letras >= this.n) { this.lido += dt; if (!f.espera && this.lido > .9 + this.n * .042) this.dito = true; }
    const c = this.camera(), w = this.raiz.clientWidth, h = this.raiz.clientHeight, e = h / TELA * c.z; if (f.quem !== 'narrador') { const L = this.el.fala.offsetWidth, x = w / 2 + ((f.x ?? 0) - c.x) * e, y = h / 2 - ((f.y ?? 120) - c.y) * e, q = prende(x, L / 2 + 14, w - L / 2 - 14); this.el.fala.style.transform = `translate(${Math.round(q - L / 2)}px,${Math.round(Math.max(8, y - this.el.fala.offsetHeight))}px)`; this.el.fala.style.setProperty('--rabo', `${Math.round(prende(x - q + L / 2, 26, L - 26))}px`); } else this.el.fala.style.transform = '';
  }
  toque() { // revela a frase inteira; depois, segue
    if (this.acabou || !this.q.fala || this.t < (this.q.fala.em ?? .3)) return; if (this.letras < this.n) { for (const b of this.pontos) b.className = 'on'; this.letras = this.n; return; } this.dito = true; this.t = Math.max(this.t, this.q.dura);
  }
  pula() { if (!this.acabou) this.termina(true); }
  private termina(pulou: boolean) { if (this.acabou) return; this.acabou = true; this.fora(); this.fim(pulou); }
  // Solta a memória do desenho. Quem abriu a cena chama depois de pôr a próxima tela no lugar
  fecha() { this.raiz.hidden = true; const c = this.el.cv as HTMLCanvasElement; c.width = c.height = 0; this.raiz.innerHTML = ''; }
  private camera(): Camera { const c = this.olha(), k = Math.min(1, this.raiz.clientWidth / (this.raiz.clientHeight || 1) / 1.75); return k < 1 ? { ...c, z: c.z * k } : c; } // tela mais quadrada, como a de um tablet: afasta para caber a cena inteira
  private olha(): Camera { const c = this.q.camera ?? PADRAO_CAM; if (!('length' in c)) return c; const u = suave(this.t, 0, this.q.dura), [a, b] = c; return this.kit.calmo ? b : { x: entre(a.x, b.x, u), y: entre(a.y, b.y, u), z: entre(a.z, b.z, u) }; }
  quadro(dt: number) {
    if (this.acabou) return; this.t += dt; this.p.T += dt; this.p.dt = dt; for (const s of this.q.sons ?? []) if (s[0] <= this.t && s[0] > this.tocou - 1e-9 && !(this.tocou && s[0] <= this.tocou)) this.kit.som(s[1], s[2]); this.tocou = this.t || 1e-9; this.falando(dt);
    if (this.dito && this.t >= this.q.dura) { this.proximo(); if (this.acabou) return; } this.pinta();
  }
  private pinta() {
    const c = this.el.cv as HTMLCanvasElement, w = this.raiz.clientWidth, h = this.raiz.clientHeight, d = Math.min(devicePixelRatio || 1, [2, 1.5, 1][this.kit.nivel] ?? 1); if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    desenhaQuadro(this.p, this.g, this.cena, this.q, this.t, c.width, c.height, this.camera(), this.i > 0 || this.cena.quadros[0].entra ? this.q.entra : undefined);
  }
}
export function desenhaQuadro(p: Pincel, g: CanvasRenderingContext2D, cena: Cena, q: Quadro, t: number, W: number, H: number, c: Camera, entra?: Quadro['entra']) {
  const e = H / TELA * c.z, w = W / e / 2, h = H / e / 2; p.g = g; p.i = q.tema ?? cena.tema; p.tema = p.kit.temas[p.i]; p.esq = c.x - w; p.dir = c.x + w; p.topo = -c.y - h; p.base = -c.y + h; g.setTransform(e, 0, 0, e, -p.esq * e, -p.topo * e); g.globalAlpha = 1; g.lineCap = g.lineJoin = 'round'; p.fundo(); q.desenha(p, t);
  const u = prende(t / .42); if (!entra || entra === 'corte' || entra === 'vira' || u >= 1) return; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  if (entra === 'papel' || p.kit.calmo) { g.globalAlpha = 1 - u; g.fillStyle = p.papel; g.fillRect(0, 0, W, H); g.globalAlpha = 1; return; }
  if (entra === 'apaga') { g.strokeStyle = p.papel; g.lineWidth = H / 6; g.beginPath(); for (let k = 0; k < 8; k++) { const y = H * (k + .5) / 8, a = W * prende(u * 1.5 - k * .06); if (a >= W) continue; g.moveTo(a + H / 10, y); g.lineTo(W + H / 8, y - H / 14); } g.stroke(); return; } // a borracha acabou de passar
  const k = 1 - (1 - u) ** 3; g.fillStyle = '#17131c'; const x = W * k; g.beginPath(); g.moveTo(x, 0); g.lineTo(W, 0); g.lineTo(W, H); g.lineTo(x - H * .12, H); g.fill(); // moldura de gibi que corre para o lado
}
// Miniatura parada, para o Diário
export function capaDe(cena: Cena, kit: Kit, W: number, H: number): HTMLCanvasElement { const c = document.createElement('canvas'); c.width = W; c.height = H; const [i, t] = cena.capa, q = cena.quadros[i], a = q.camera ?? PADRAO_CAM, p = new Pincel({ ...kit, calmo: false }, cena.origem ? { ...PADRAO } : kit.skin); p.T = t; const k = 'length' in a ? a[1] : a; desenhaQuadro(p, c.getContext('2d')!, cena, q, t, W, H, k); return c; }
