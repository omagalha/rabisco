import { BONUS, GRAFITE, LARGADA, MINIMO, PASSO, XP, degrau, fatorDe } from './tabela';
// Quanto uma corrida rende. Só contas: não conhece a carteira, o salvamento nem a tela.
export interface CorridaPaga {
  modo: 'campanha' | 'infinito' | 'dia'; concluiu: boolean; primeira: boolean; // primeira: é a conclusão que vale o prêmio único, pago à parte
  metros: number; tempo: number; acertos: number; perfeitos: number; precisao: number; combo: number; flow: number; erros: number; limpo: number; variedade: number; // limpo: metros até o primeiro erro
  recorde: number;                       // quanto a marca pessoal subiu: .1 = 10%. 0: não houve
  vez: number;                           // quantas vezes esta fase já rendeu hoje, contando esta
}
export interface Linha { nome: string; grafite: number; xp: number; bonus?: boolean }
export interface Rendeu { linhas: Linha[]; grafite: number; xp: number; valeu: boolean }
export const valeu = (c: Pick<CorridaPaga, 'metros' | 'acertos' | 'tempo'>) => c.metros >= MINIMO.metros && c.acertos >= MINIMO.acertos && c.tempo >= MINIMO.tempo;
export function rende(c: CorridaPaga): Rendeu {
  const L: Linha[] = [], poe = (nome: string, grafite: number, xp = 0, bonus = true) => { if (grafite || xp) L.push({ nome, grafite, xp, ...(bonus ? { bonus } : {}) }); }; if (!valeu(c)) return { linhas: L, grafite: 0, xp: 0, valeu: false };
  const longe = c.metros - LARGADA, trecho = Math.floor(longe / PASSO), inf = c.modo === 'infinito', porte = c.concluiu ? 1 : inf && c.metros > 1000 ? Math.min(3, 1 + (c.metros - 1000) / 1500) : Math.min(1, longe / 300); // porte: bônus de qualidade só vem inteiro em corrida de verdade, e cresce nas muito longas: uma de dez minutos não pode render menos que dez de um
  const base = inf ? trecho : c.concluiu ? c.primeira ? 0 : GRAFITE.repete : Math.max(1, Math.min(GRAFITE.repete - 2, trecho)), xp = Math.round((c.metros / 8 + c.acertos + c.perfeitos) * longe / c.metros) + (c.concluiu ? XP.conclui : 0);
  poe(inf ? 'Distância' : c.concluiu ? 'Chegada' : 'Pelo caminho', base, xp, false);
  const q = (v: number) => Math.floor(v * porte), pr = degrau(BONUS.precisao, c.precisao); poe('Precisão', q(pr), Math.round(Math.min(1, porte) * (c.precisao >= 95 ? 30 : c.precisao >= 85 ? 20 : c.precisao >= 70 ? 10 : 0)));
  poe('Combo', q(degrau(BONUS.combo, c.combo))); poe('Flow Máximo', q(degrau(BONUS.flow, c.flow))); poe('Variedade', q(degrau(BONUS.variedade, c.variedade))); if (c.concluiu ? !c.erros : inf && c.limpo >= 800) poe('Sem erros', degrau(BONUS.limpo, 1), 15);
  const f = fatorDe(c.vez); if (f < 1) { const s = L.reduce((a, l) => a + l.grafite, 0), fica = Math.max(1, Math.round(s * f)); if (s > fica) L.push({ nome: `${c.vez}ª vez hoje`, grafite: fica - s, xp: 0 }); }
  if (c.recorde > 0) poe('Recorde', inf ? c.recorde >= .1 ? GRAFITE.recorde : c.recorde >= .03 ? GRAFITE.recorde / 2 : 2 : c.recorde >= .05 ? 5 : 1, c.recorde >= .03 ? XP.recorde : 5); // subir a marca de um em um metro não vale a pena
  return { linhas: L, grafite: L.reduce((a, l) => a + l.grafite, 0), xp: L.reduce((a, l) => a + l.xp, 0), valeu: true };
}
