// Regras do Flow: tudo que depende de combo passa por aqui.
export interface Stage { nome: string; min: number; vel: number; pontos: number }
export const STAGES: Stage[] = [
  { nome: 'Normal', min: 0, vel: 1, pontos: 1 },
  { nome: 'Ritmo', min: 3, vel: 1.05, pontos: 1.25 },
  { nome: 'Impulso', min: 6, vel: 1.15, pontos: 1.5 },
  { nome: 'Flow', min: 10, vel: 1.25, pontos: 2 },
  { nome: 'Flow Máximo', min: 15, vel: 1.35, pontos: 3 },
];
export const MAX = STAGES.length - 1;
const SOBE = .11, DESCE = .28;                       // quanto a velocidade muda por segundo
// Precisão do gesto: 1 = BOM (passou), 2 = ÓTIMO (na janela), 3 = PERFEITO (no miolo da janela). Errar zera o combo.
export type Nota = 1 | 2 | 3;
export const NOTAS = ['', 'BOM', 'ÓTIMO', 'PERFEITO'];
const PONTOS = [0, 40, 75, 100], RECUO = [0, 10, 30, 34]; // recuo = quanto a borracha se afasta
// Miolo da janela, em segundos até o obstáculo (no rolamento, segundos antes do chão)
export const MIOLO = { h: [.1, .185], b: [.135, .235], w: [.15, .25], g: [0, .09], d: [0, .15] };

export class Flow {
  combo = 0; best = 0; stage = 0; mult = 1;
  // Intensidade contínua de 0 a 1: alimenta câmera, rastro, linhas e trilha
  get level() { return Math.max(0, Math.min(1, (this.mult - 1) / (STAGES[MAX].vel - 1))); }
  // Preenchimento do indicador: cada estágio ocupa um quarto da pincelada
  get progress() { const a = STAGES[this.stage], b = STAGES[this.stage + 1]; return b ? (this.stage + (this.combo - a.min) / (b.min - a.min)) / MAX : 1; }
  hit(nota: Nota) {
    this.combo++; this.best = Math.max(this.best, this.combo); const before = this.stage;
    while (this.stage < MAX && this.combo >= STAGES[this.stage + 1].min) this.stage++;
    return { pontos: Math.round(PONTOS[nota] * STAGES[this.stage].pontos), recuo: RECUO[nota], subiu: this.stage > before };
  }
  fail() { this.combo = 0; this.stage = 0; }
  update(dt: number) { const v = STAGES[this.stage].vel; this.mult = this.mult < v ? Math.min(v, this.mult + SOBE * dt) : Math.max(v, this.mult - DESCE * dt); }
}
