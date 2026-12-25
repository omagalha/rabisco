import type { Item } from './tipos';
// Liberação experimental, separada da propriedade. Enquanto TESTE for true, os 17 personagens de antes da Papelaria podem ser usados por todos, mesmo sem serem do jogador.
// Para aplicar os bloqueios: trocar para false. Nada mais precisa mudar, e o que cada um comprou ou ganhou continua dele.
export const LIBERACAO = { teste: true };
export const DE_TESTE: ReadonlySet<string> = new Set(['rabisco', 'urbano', 'mensageiro', 'nanquim', 'explorador', 'arquiteto', 'grafite', 'origami', 'astral', 'circuito', 'ronin', 'eclipse', 'rei', 'natal', 'virada', 'carnaval', 'abobora']);
export const experimental = (i: Item) => LIBERACAO.teste && i.classe === 'personagem' && DE_TESTE.has(i.id);
