import { doFuturo, type Transacao } from './carteira';
import type { Save } from '../save';
// Cada recompensa e cada compra, com um nome único no mundo: o número do jogo salvo + a chave do que foi pago.
// O nome sai do fato, e não de um sorteio: vencer a mesma fase em dois aparelhos dá o mesmo nome, e por isso uma operação repetida se reconhece.
// Hoje ninguém envia esta lista. É a peça que um livro-caixa no servidor usaria (docs/online-futuro.md). E um nome único não prova que a corrida existiu: quem prova é o servidor, refazendo-a.
export interface Operacao { id: string; grafite: number; xp: number; quando: number; tipo: Transacao['tipo'] }
export function operacoes(s: Save): Operacao[] {
  const j = s.nuvem?.jogo, e = s.economia; if (!j || !e || doFuturo(e)) return []; const l = new Map<string, Operacao>(); // sem número na nuvem, não há nome que sirva fora deste aparelho
  for (const t of e.historico) if (t.chave) l.set(`${j}/${t.chave}`, { id: `${j}/${t.chave}`, grafite: t.grafite, xp: t.xp, quando: t.quando, tipo: t.tipo }); return [...l.values()];
}
