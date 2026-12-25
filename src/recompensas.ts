// Recompensas, separadas dos desafios. Hoje só existe o livro: a que o jogador tem direito, uma vez cada. Não há saldo, preço, loja nem compra.
// Na etapa 20, uma tabela dirá quanto vale cada chave; o que já estiver no livro poderá ser pago, e PAGO impede pagar de novo.
export type Recompensa = { tipo: 'grafite' | 'xp'; quanto: number } | { tipo: 'skin' | 'acessorio' | 'titulo' | 'figurinha'; id: string };
export type Livro = Record<string, number>; // chave → quando ganhou
// diario/2026-12-25/2/d-combo-25   semanal/2026-12-21/3/s-…   dia/2026-12-25   evento/ano-novo-2026/2/e-…   O número é a dificuldade
export const chaveDe = (origem: 'diario' | 'semanal' | 'dia' | 'completo' | 'evento', ...p: (string | number)[]) => [origem, ...p].join('/');
// Devolve true só na primeira vez. É aqui, e só aqui, que se decide se algo foi ganho
export function concede(l: Livro, chave: string, agora: number): boolean { if (Object.prototype.hasOwnProperty.call(l, chave)) return false; l[chave] = agora; return true; }
export const temDireito = (l: Livro, chave: string) => Object.prototype.hasOwnProperty.call(l, chave);
