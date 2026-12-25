import type { Move } from '../parkour';
import type { Dia } from './datas';
// Contratos dos desafios. Nada aqui conhece a tela, o motor da corrida ou o localStorage.
export type Dif = 1 | 2 | 3; export const DIF = ['', 'Fácil', 'Média', 'Difícil'];
// O que uma corrida deixa de prova. Vale para a campanha, o modo sem fim e a Corrida do Dia
export interface Feito {
  modo: 'campanha' | 'infinito' | 'dia'; fase?: string; concluiu: boolean; largou?: boolean; estrelas: number; dia: Dia; // largou: saiu no meio; só soma, não prova façanha
  metros: number; tempo: number; pontos: number; precisao: number; erros: number; combo: number; flow: number; sequencia: number; perfeitos: number; otimos: number; acertos: number; resgates: number; fugas: number; limpo: number; // limpo: metros até o primeiro erro
  manobras: Partial<Record<Move, number>>; pessoa: string; grupo: string; // quem correu: ID do personagem e a coleção dele
  diarias: number; // quantos desafios diários esta mesma corrida completou (só os semanais usam)
}
// O que o jogador já tem, para nunca receber um pedido impossível
export interface Perfil { fases: number; cadernos: number; alcance: number; tres: number; pessoas?: number; grupos?: readonly string[] } // fases vencidas, cadernos abertos (1 a 3), melhor distância no modo sem fim, fases com 3 estrelas, quantos personagens pode usar e de que grupos (ausente: todos)
export interface Desafio {
  id: string; texto: string; dif: Dif; grupo: string; meta: number; unidade?: 'm' | 's' | '%';
  // soma: junta de corrida em corrida. corrida: vale a melhor corrida, não soma. conjunto: conta coisas diferentes
  tipo: 'soma' | 'corrida' | 'conjunto'; medir: (f: Feito) => number; quais?: (f: Feito) => readonly string[]; pode?: (p: Perfil) => boolean;
}
export interface Item { id: string; n: number; v?: string[]; feito?: number } // v: o que já entrou no conjunto; feito: quando completou
export interface Ciclo { chave: Dia; itens: Item[] }
export interface MarcaDoDia { ed: string; tentativas: number; chegadas: number; pontos: number; tempo: number | null; precisao: number; combo: number; pct: number; melhor?: Cartao } // ed: edição do percurso
export interface Cartao { pontos: number; tempo: number; precisao: number; combo: number; erros: number; perfeitos: number; quando: number } // a melhor chegada inteira, como iria para um ranking
export interface Contas { dias: number; atual: number; maior: number; ultimo: Dia | ''; diarias: number; limpas: number; completos: number; semanais: number; semanas: number; corridas: number; eventos: number }
export interface EstadoDesafios {
  versao: 1; visto: Dia; hoje: Ciclo; semana: Ciclo; recentes: string[]; eventos: Record<string, Item[]>;
  corridas: Record<Dia, MarcaDoDia>; calendario: Record<string, Record<string, number>>; contas: Contas; livro: Record<string, number>; // livro: recompensas a que ele já tem direito (recompensas.ts)
}
