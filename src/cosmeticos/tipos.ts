import type { Raridade } from '../conquistas/tipos';
// Contrato dos cosméticos. Um item é só dado: aparência, coleção e um jeito de conseguir. O desenho fica em cosmeticos/desenho/, longe do motor.
// Nunca pode ter velocidade, salto, resistência ou qualquer número que a corrida leia: por isso não existe campo para isso aqui.
export type Classe = 'personagem' | 'lenco' | 'rastro' | 'acessorio' | 'flow' | 'vitoria'; // para o futuro: aterrissagem, titulo, borracha
export type Lugar = 'cabeca' | 'rosto' | 'costas' | 'tronco'; // onde o acessório se prende ao esqueleto. Um por lugar
export type Vaga = Lugar | 'lenco' | 'rastro' | 'flow' | 'vitoria'; // o que se equipa além do personagem
export const VAGAS: readonly Vaga[] = ['lenco', 'cabeca', 'rosto', 'costas', 'tronco', 'rastro', 'flow', 'vitoria'];
export type Forma =
  | { por: 'livre' }                                        // de todo mundo, sempre
  | { por: 'grafite'; preco: number }
  | { por: 'nivel'; nivel: number }                         // daqui para baixo, só jogando: não têm preço e nunca terão
  | { por: 'conquista'; id: string }
  | { por: 'evento'; evento: string; quantos: number }      // tantos desafios feitos numa mesma edição do evento
  | { por: 'fragmentos'; quantos: number }                  // achados em Além do Caminho
  | { por: 'premium'; produto: string };                    // só o encaixe. Precisa de servidor, conta e pagamento oficial antes de existir; hoje nenhum item usa
export type Colecao = 'traco' | 'sombras' | 'grafite' | 'orbita' | 'realeza' | 'ultima' | 'virada' | 'natal' | 'assombrado';
export interface Item { readonly id: string; readonly classe: Classe; readonly lugar?: Lugar; readonly nome: string; readonly desc: string; readonly raridade: Raridade; readonly colecao: Colecao; readonly forma: Forma } // uma forma só: o que se ganha por habilidade não tem como ser vendido
export interface Situacao { nivel: number; conquistas: Readonly<Record<string, number>>; eventos: Readonly<Record<string, number>>; fragmentos?: number } // eventos: id do evento → mais desafios feitos numa só edição
// Cumpre a condição? Só para o que se ganha jogando; compra passa pela carteira
export function cumpre(f: Forma, s: Situacao): boolean { return f.por === 'livre' || (f.por === 'nivel' ? s.nivel >= f.nivel : f.por === 'conquista' ? Object.prototype.hasOwnProperty.call(s.conquistas, f.id) : f.por === 'evento' ? (s.eventos[f.evento] ?? 0) >= f.quantos : f.por === 'fragmentos' ? (s.fragmentos ?? 0) >= f.quantos : false); }
