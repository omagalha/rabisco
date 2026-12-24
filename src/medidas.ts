// Medidas mostradas ao jogador. Nada aqui interfere na física nem na pontuação.
// Escala: o corredor em pé tem 105 unidades do mundo e representa uma pessoa de 1,75 m. Logo, 60 unidades = 1 metro.
export const METRO = 60;
export const metros = (x: number) => Math.max(0, Math.floor(x / METRO));
// Precisão geral = soma dos valores-base ÷ máximo possível, sem os multiplicadores do Flow.
//   PERFEITO 100, ÓTIMO 75, BOM 40, ERRO 0  →  (100·P + 75·O + 40·B) ÷ (100 · (P + O + B + E))
// Sem nenhuma ação avaliada não existe precisão: devolve null, e a tela mostra um traço.
export function precisao(notas: readonly number[], erros: number): number | null {
  const n = notas[1] + notas[2] + notas[3] + erros; return n > 0 ? Math.round((notas[1] * 40 + notas[2] * 75 + notas[3] * 100) / n) : null;
}
export const pontos = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
export const relogio = (s: number) => { const t = Math.max(0, Math.floor(s)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
