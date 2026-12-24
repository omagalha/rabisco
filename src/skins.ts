// Catálogo do personagem. preco 0 = grátis. Para vender skin no futuro, basta
// criar o item com preco > 0 e liberar o id no save quando for comprado.
export interface Item { id: string; nome: string; preco: number }
export interface Skin { acc: string; cor: string; traco: string; preset?: string }
export const ACESSORIOS: Item[] = [
  { id: 'cachecol', nome: 'Cachecol', preco: 0 }, { id: 'faixa', nome: 'Faixa', preco: 0 },
  { id: 'bone', nome: 'Boné', preco: 0 }, { id: 'capa', nome: 'Capa', preco: 0 },
];
export const CORES: (Item & { hex: string })[] = [
  { id: 'vermelho', nome: 'Vermelho', preco: 0, hex: '#e0322c' }, { id: 'laranja', nome: 'Laranja', preco: 0, hex: '#ff7a1a' },
  { id: 'verde', nome: 'Verde', preco: 0, hex: '#1fb155' }, { id: 'ciano', nome: 'Ciano', preco: 0, hex: '#19bfe0' },
  { id: 'roxo', nome: 'Roxo', preco: 0, hex: '#9a55ff' }, { id: 'rosa', nome: 'Rosa', preco: 0, hex: '#ff5aa5' },
];
export const TRACOS: (Item & { w: number })[] = [
  { id: 'lapis', nome: 'Lápis', preco: 0, w: .74 }, { id: 'caneta', nome: 'Caneta', preco: 0, w: 1 }, { id: 'marcador', nome: 'Marcador', preco: 0, w: 1.3 },
];
export const PADRAO: Skin = { acc: 'cachecol', cor: 'vermelho', traco: 'caneta' };
export const hexOf = (s: Skin) => (CORES.find(c => c.id === s.cor) ?? CORES[0]).hex;
export const widthOf = (s: Skin) => (TRACOS.find(c => c.id === s.traco) ?? TRACOS[1]).w;
