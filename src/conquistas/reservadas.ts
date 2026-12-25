import type { Conquista } from './tipos';
// Reservadas: o desafio diário ainda não existe no jogo. Elas têm ID e texto guardados, mas não aparecem, não contam e não são avaliadas.
// Quando o modo existir: trocar medir pela condição de verdade, apagar reserva e desenhar a figurinha.
const d = (id: string, nome: string, descricao: string, raridade: Conquista['raridade'], meta: number): Conquista => ({ id: 'diario-' + id, nome, descricao, categoria: 'diario', raridade, icone: 'calendario', meta, oculta: false, medir: () => 0, reserva: 'desafio diário' });
export const DIARIAS: readonly Conquista[] = [
  d('primeiro', 'Folha do Dia', 'Complete seu primeiro desafio diário.', 'comum', 1),
  d('sete', 'Semana de Provas', 'Complete 7 desafios diários.', 'incomum', 7),
  d('trinta', 'Calendário Riscado', 'Complete 30 desafios diários.', 'rara', 30),
  d('limpo', 'Nota Azul do Dia', 'Complete um desafio diário sem erros.', 'rara', 1),
  d('cem', 'Diário de Bordo', 'Complete 100 desafios diários.', 'epica', 100),
];
