import { digital, type Projeto } from './modelo';
import { prova, type Passo, type Prova } from './prova';
// Pede a prova ao operário e guarda as respostas. Sem Web Worker, prova aqui mesmo, um pouquinho por quadro
export class Provador {
  private w: Worker | null = null; private n = 0; private feitas = new Map<string, Prova>(); andando: { digital: string; passo: Passo } | null = null; falhou = false; private aqui: Generator<Passo, Prova> | null = null; private vivo = false;
  constructor(private mudou: () => void) {}
  de(P: Projeto): Prova | null { return this.feitas.get(digital(P)) ?? null; }
  private da: Projeto | null = null; private semW = false; // semW: este aparelho (ou a falta de rede) não deu o operário
  // Chamar cedo baixa o operário enquanto há rede
  chama() {
    if (!this.w && !this.semW && typeof Worker === 'function') try { const w = this.w = new Worker(new URL('./operario.ts', import.meta.url), { type: 'module' }); w.onmessage = e => { const m = e.data as { n?: number; passo?: Passo; prova?: Prova; erro?: string; pronto?: boolean }; this.vivo = true; if (m.n !== this.n || !this.andando) return; if (m.prova) this.guarda(m.prova); else if (m.passo) { this.andando.passo = m.passo; this.mudou(); } else if (m.erro) { this.andando = null; this.falhou = true; console.error('prova', m.erro); this.mudou(); } }; w.onerror = () => { w.terminate(); this.w = null; this.semW = !this.vivo; if (this.semW) { if (this.andando && this.da) this.sozinho(this.da); } else { this.andando = null; this.falhou = true; this.mudou(); } }; } catch { this.w = null; }
  }
  private guarda(r: Prova) { this.feitas.set(r.digital, r); if (this.feitas.size > 24) this.feitas.delete(this.feitas.keys().next().value!); this.andando = null; this.mudou(); }
  pede(P: Projeto) {
    const d = digital(P); if (this.feitas.has(d) || this.andando?.digital === d) return; this.andando = { digital: d, passo: { feito: 0, total: 1 } }; this.falhou = false; const n = ++this.n; this.aqui = null;
    this.da = P; this.chama();
    if (this.w) this.w.postMessage({ n, pista: JSON.parse(JSON.stringify(P)) }); else this.sozinho(P); this.mudou();
  }
  private sozinho(P: Projeto) { this.aqui = prova(P); }
  quadro() { const g = this.aqui; if (!g || !this.andando) return; const t = performance.now(); let r = g.next(); while (!r.done && performance.now() - t < 5) r = g.next(); if (r.done) { this.aqui = null; this.guarda(r.value); } else { this.andando.passo = r.value; } }
  para() { if (!this.andando) return; this.n++; this.w?.postMessage({ n: this.n, pista: null }); this.andando = null; this.aqui = null; }
  solta() { this.w?.terminate(); this.w = null; this.vivo = this.semW = false; this.andando = null; this.aqui = null; }
}
