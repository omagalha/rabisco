import type { Vaga } from './cosmeticos/tipos';
// As peças de montar o próprio rabisco: grátis, de todo mundo. O que se compra ou se ganha está em cosmeticos/catalogo.ts.
export interface Item { id: string; nome: string }
// O que o personagem veste. preset = personagem pronto; as vagas guardam o ID do cosmético equipado e valem com qualquer personagem. Vaga ausente: o que é do próprio personagem
export type Skin = { acc: string; cor: string; traco: string; preset?: string } & Partial<Record<Vaga, string>>;
export const ACESSORIOS: Item[] = [
  { id: 'cachecol', nome: 'Cachecol' }, { id: 'faixa', nome: 'Faixa' },
  { id: 'bone', nome: 'Boné' }, { id: 'capa', nome: 'Capa' },
];
export const CORES: (Item & { hex: string })[] = [
  { id: 'vermelho', nome: 'Vermelho', hex: '#e0322c' }, { id: 'laranja', nome: 'Laranja', hex: '#ff7a1a' },
  { id: 'verde', nome: 'Verde', hex: '#1fb155' }, { id: 'ciano', nome: 'Ciano', hex: '#19bfe0' },
  { id: 'roxo', nome: 'Roxo', hex: '#9a55ff' }, { id: 'rosa', nome: 'Rosa', hex: '#ff5aa5' },
];
export const TRACOS: (Item & { w: number })[] = [
  { id: 'lapis', nome: 'Lápis', w: .74 }, { id: 'caneta', nome: 'Caneta', w: 1 }, { id: 'marcador', nome: 'Marcador', w: 1.3 },
];
export const PADRAO: Readonly<Skin> = { acc: 'cachecol', cor: 'vermelho', traco: 'caneta' };
// A cor de cada lenço, para o rastro e o painel combinarem com ele mesmo antes de os desenhos chegarem
const COR_LENCO: Record<string, string> = { 'lenco-classico': '#e0322c', 'lenco-grafite': '#7b7b86', 'lenco-eletrico': '#1f6bff', 'lenco-papel': '#c9a86a', 'lenco-bengala': '#e0322c', 'lenco-neon': '#16c965', 'lenco-fluor': '#b4d400', 'lenco-gelo': '#4aa7cf', 'lenco-xadrez': '#4a4a58', 'lenco-virada': '#7a3fbf', 'lenco-ouro': '#d99a1a', 'lenco-arcoiris': '#ff9a1a', 'lenco-chamas': '#ff5a1a', 'lenco-astral': '#7d5bff' };
export const corDaPeca = (s: Skin) => (CORES.find(c => c.id === s.cor) ?? CORES[0]).hex; // a do boné, da capa e dos detalhes do personagem
export const hexOf = (s: Skin) => (s.lenco && COR_LENCO[s.lenco]) || corDaPeca(s);
export const widthOf = (s: Skin) => (TRACOS.find(c => c.id === s.traco) ?? TRACOS[1]).w;
