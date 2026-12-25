import { n } from './metricas';
import type { Conquista, Contexto } from './tipos';
// Desafios diários: as cinco que esperavam desde a v0.18.0, com os mesmos IDs, e a próxima leva, ainda reservada.
// Reservada não aparece no álbum, não conta e não é avaliada. Para ligar: apagar o campo reserva e desenhar a figurinha em figurinhas.ts.
type Conta = 'diarias' | 'limpas' | 'completos' | 'semanas' | 'corridas';
const d = (id: string, nome: string, descricao: string, raridade: Conquista['raridade'], meta: number, conta: Conta, reserva?: string): Conquista => ({ id: 'diario-' + id, nome, descricao, categoria: 'diario', raridade, icone: 'calendario', meta, oculta: false, medir: (c: Contexto) => n(c.save.desafios?.contas?.[conta]), ...(reserva ? { reserva } : {}) });
export const DIARIAS: readonly Conquista[] = [
  d('primeiro', 'Folha do Dia', 'Complete seu primeiro desafio diário.', 'comum', 1, 'diarias'),
  d('sete', 'Semana de Provas', 'Complete 7 desafios diários.', 'incomum', 7, 'diarias'),
  d('trinta', 'Calendário Riscado', 'Complete 30 desafios diários.', 'rara', 30, 'diarias'),
  d('limpo', 'Nota Azul do Dia', 'Complete um desafio diário em uma corrida sem erros, com 10 acertos ou mais.', 'rara', 1, 'limpas'),
  d('cem', 'Diário de Bordo', 'Complete 100 desafios diários.', 'epica', 100, 'diarias'),
  // Sugestões da etapa 19. "Dever de Casa" ficou de fora: o nome já é de outra conquista, e a condição é a mesma de Folha do Dia
  d('aluno', 'Aluno Exemplar', 'Complete todos os desafios de um dia.', 'incomum', 1, 'completos', 'próxima leva'),
  d('dez', 'Caderno em Dia', 'Complete 10 desafios diários.', 'incomum', 10, 'diarias', 'próxima leva'),
  d('semana', 'Semana Produtiva', 'Complete todos os desafios de uma semana.', 'epica', 1, 'semanas', 'próxima leva'),
  d('corrida', 'Contra o Relógio', 'Conclua sua primeira Corrida do Dia.', 'comum', 1, 'corridas', 'próxima leva'),
];
