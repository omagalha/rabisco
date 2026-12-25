import { REGRAS } from './regras';
// Supercorrida: o embalo que nasce de deslizar o dedo para a direita, várias vezes, antes de um precipício. Todos os números estão em REGRAS.supercorrida.
// É uma velocidade à parte do Flow: enquanto v for maior que zero, é ela que manda no corredor. Fora dessas pistas v é sempre zero, e nada do resto do jogo muda.
const S = REGRAS.supercorrida, clamp = (v: number, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const ESTAGIOS = S.estagios, TOPO = S.estagios[S.estagios.length - 1].vel;
export type Momento = 'entrou' | 'impulso' | 'estagio' | 'maximo' | 'lancou' | 'cruzou' | 'beirada' | 'faltou';

export class Impulso {
  v = 0;                                    // multiplicador da corrida; 0 = desligado
  ativo = false; voando = false;            // dentro da pista; no ar depois do Long Leap
  toques = 0; estagio = 0; pico = 0;        // gestos que valeram, estágio atual, maior velocidade alcançada
  t = 0; desde = 9; e = 0; prep = 0;        // tempo na pista, tempo desde o último gesto, esforço de 0 a 1 (só para desenho e som), postura de preparação de 0 a 1
  critico = false; private alvo = 0; private cedo = 0;
  entra(mult: number) { this.ativo = true; this.voando = false; this.v = mult; this.alvo = S.estagios[0].vel; this.toques = this.estagio = 0; this.pico = this.t = 0; this.desde = 9; this.critico = false; if (this.cedo > 0) { this.cedo = 0; this.toca(); } }
  guarda() { this.cedo = .4; }              // deslizou um triz antes de a pista começar: vale assim que ela começar
  // Um gesto. Quem desliza mais rápido do que a mão alcança (ou um toque contado duas vezes) não ganha a mais. Falso = não valeu
  toca(): boolean {
    if (!this.ativo || this.voando || this.desde < S.duplicado) return false; const cheio = clamp((this.alvo - S.estagios[0].vel) / (TOPO - S.estagios[0].vel));
    this.alvo = Math.min(TOPO, this.alvo + (S.ganho[0] + (S.ganho[1] - S.ganho[0]) * cheio) * clamp(this.desde / S.cadencia, .25, 1)); this.desde = 0; this.toques++; return true;
  }
  perde(k: number) { this.alvo = Math.max(S.estagios[0].vel, this.alvo - k); }
  voa() { this.voando = true; }
  solta() { this.ativo = this.voando = false; } // chegou do outro lado: o embalo vai embora aos poucos
  zera() { this.ativo = this.voando = false; this.v = 0; }
  // Devolve o que mudou neste passo, para som e efeito
  update(dt: number, mult: number): 'estagio' | 'maximo' | '' {
    let r: 'estagio' | 'maximo' | '' = ''; if (this.cedo > 0) this.cedo -= dt; if (!this.v && !this.e && !this.prep) return r;
    if (this.ativo) {
      this.t += dt; this.desde += dt;
      if (!this.voando) { if (this.desde > S.folga && this.toques) this.alvo = Math.max(S.estagios[0].vel, this.alvo - S.perda * dt); this.v += (this.alvo - this.v) * (1 - Math.exp(-dt * (this.toques ? S.resposta : S.freio))); }
      this.pico = Math.max(this.pico, this.v); let n = 0; while (n < S.estagios.length - 1 && this.v >= S.estagios[n + 1].vel - .04) n++;
      if (n > this.estagio) r = n === S.estagios.length - 1 ? 'maximo' : 'estagio'; this.estagio = n;
    } else if (this.v) { this.v += (mult - this.v) * (1 - Math.exp(-dt * S.inercia)); if (Math.abs(this.v - mult) < .015) this.v = 0; }
    const e = this.ativo ? clamp((this.v - 1) / (TOPO - 1)) : this.v ? clamp((this.v - Math.max(1.05, mult)) / (TOPO - 1)) : 0, p = this.ativo && !this.toques ? 1 : 0;
    this.e += (e - this.e) * (1 - Math.exp(-dt * 12)); if (!e && this.e < .01) this.e = 0; this.prep += (p - this.prep) * (1 - Math.exp(-dt * (p ? 14 : 9))); if (!p && this.prep < .01) this.prep = 0; return r;
  }
}
// O salto: com mais embalo sai mais alto e, por isso, fica mais tempo no ar. Mesma gravidade de todos os pulos
export const saida = (v: number, fino = false) => (S.salto.min + S.salto.mais * clamp((v - 1) / (TOPO - 1))) * (fino ? S.salto.fino : 1);
// Até onde ele chega pulando com o embalo v, para um piso que está degrau acima (ou abaixo) do ponto de partida
export function alcance(v: number, ritmo = 1, degrau = 0, fino = false) { const vy = saida(v, fino), q = vy * vy - 2 * REGRAS.corpo.gravidade * degrau; return q <= 0 ? 0 : REGRAS.corpo.base * ritmo * v * (vy + Math.sqrt(q)) / REGRAS.corpo.gravidade; }
// O menor embalo que atravessa um vão pulando na beirada. Infinity = impossível
export function precisa(vao: number, degrau = 0, ritmo = 1) { for (let v = .8; v <= TOPO + 1e-9; v += .01) if (alcance(v, ritmo, degrau) >= vao) return Math.round(v * 100) / 100; return Infinity; }
