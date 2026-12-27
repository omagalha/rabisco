import type { Game } from '../game';
import type { Ligacao } from './ligacao';
import { DIRS, RITMO } from './pista';
// Segura o jogo deste aparelho no relógio da sala. A física não muda: o que se acerta é só quantos passos dela cabem em cada quadro.
// Engasgo curto: o jogo corre um pouco mais depressa até alcançar. Meio segundo ou mais (tela apagada, aplicativo trocado): pula para o agora, porque a corrida não espera ninguém
const PULA = 60;
export class Guia {
  fim = 0; x = 0; pulou = 0; private quadros = 0; private trilha = new Map<number, number>();
  constructor(private g: Game, private l: Ligacao) {
    g.aoGesto = d => { const i = DIRS.indexOf(d as never); if (i >= 0 && !this.fim) { l.gesto(g.passos, i); this.quadros = 9; } };
    g.aoPasso = () => { if (this.fim) return; if (!(g.passos % 6)) { this.trilha.set(g.passos, g.percorrido); this.trilha.delete(g.passos - 1440); } l.andou(g.passos); if (g.over) { this.fim = g.passos; this.x = g.percorrido; this.quadros = 9; } };
  }
  get largou() { return this.l.passo >= 0; }
  // Devolve quanto tempo o jogo andou neste quadro
  anda(dt: number): number {
    const g = this.g, alvo = this.l.passo; if (alvo < 0) { g.esquece(); return 0; } if (this.fim) { g.advance(dt); this.envia(); return dt; }
    const falta = alvo - g.passos - g.alpha, quer = dt * RITMO; let n = quer;
    if (falta > PULA + quer) { this.pulou++; g.esquece(); const solta = g.cala(); this.passa(falta); solta(); if (!g.over) g.assenta(); this.envia(); return falta / RITMO; } // o que passou sem ninguém olhar não faz barulho
    const erro = falta - quer; n = Math.max(0, erro > 6 ? quer * 1.35 : erro < -6 ? quer * .8 : quer + erro * .08); this.passa(Math.min(n, falta + 12)); this.envia(); return n / RITMO;
  }
  private passa(n: number) { for (let s = n / RITMO; s > 1e-6 && !this.g.over; s -= .05) this.g.advance(Math.min(s, .05)); }
  private envia() { if (++this.quadros < 3) return; this.quadros = 0; this.l.manda(); }
  // Quantas unidades eu estava à frente (ou atrás) do outro no mesmo passo da corrida: comparar com ele agora seria comparar com o passado dele
  frente(id: string): number | null { const u = this.l.ultimo(id); if (!u) return null; const a = this.trilha.get(u[0] - u[0] % 6); return a === undefined ? this.fim ? this.x - u[1] : null : a - u[1]; }
}
