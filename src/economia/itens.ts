import type { Raridade } from '../conquistas/tipos';
// Contrato dos itens da etapa 21. Não há loja, item cadastrado nem bloqueio: os 17 personagens e todas as peças continuam livres.
// Só aparência. Um item nunca pode ter velocidade, salto, resistência ou qualquer número que a corrida leia: por isso não existe campo para isso aqui.
export type Classe = 'personagem' | 'lenco' | 'rastro' | 'aterrissagem' | 'vitoria' | 'acessorio' | 'titulo' | 'flow' | 'borracha';
export type Forma =
  | { por: 'grafite'; preco: number }                       // comum
  | { por: 'nivel'; nivel: number }                         // especial
  | { por: 'conquista'; id: string }                        // exclusiva: só jogando
  | { por: 'desafios'; quantos: number }                    // exclusiva: só jogando
  | { por: 'dinheiro'; produto: string };                   // premium: precisa de servidor antes de existir
export interface Item { id: string; classe: Classe; nome: string; raridade: Raridade; forma: Forma } // uma forma só: o que se ganha por habilidade não tem como ser vendido
export interface Situacao { nivel: number; saldo: number; conquistas: ReadonlySet<string>; desafios: number }
export function podeTer(i: Item, s: Situacao): boolean { const f = i.forma; return f.por === 'grafite' ? s.saldo >= f.preco : f.por === 'nivel' ? s.nivel >= f.nivel : f.por === 'conquista' ? s.conquistas.has(f.id) : f.por === 'desafios' ? s.desafios >= f.quantos : false; }
export function validaItens(l: readonly Item[], existe: (conquista: string) => boolean, nivelMax: number): string[] {
  const r: string[] = [], ids = new Set<string>(); for (const i of l) { if (ids.has(i.id)) r.push('ID repetido: ' + i.id); ids.add(i.id); if (!/^[a-z0-9-]+$/.test(i.id)) r.push('ID inválido: ' + i.id); const f = i.forma;
    if (f.por === 'grafite' && !(Number.isSafeInteger(f.preco) && f.preco > 0)) r.push('preço inválido: ' + i.id); if (f.por === 'nivel' && !(f.nivel >= 1 && f.nivel <= nivelMax)) r.push('nível impossível: ' + i.id); if (f.por === 'conquista' && !existe(f.id)) r.push('conquista que não existe: ' + i.id); if ((f.por === 'nivel' || f.por === 'conquista' || f.por === 'desafios') && 'preco' in f) r.push('item de habilidade com preço: ' + i.id); }
  return r;
}
