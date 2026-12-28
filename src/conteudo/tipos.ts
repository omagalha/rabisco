import type { Borracha } from '../regras';
import type { Condicao } from './objetivos';
import type { TemaId, TrilhaId } from './temas';
import type { Fragmento, Placa } from '../rotas';
// Contrato do conteúdo. Uma fase é só dado: nada aqui importa o motor.
export type Requisito = { fase: string; estrelas?: number } | { mundo: string; estrelas: number } | { mundo: string; concluir: true }; // concluir uma fase, somar estrelas num caderno ou terminar o caderno inteiro
export interface Fase {
  id: string;                          // permanente: é a chave do progresso salvo. Nunca renomeie nem reaproveite
  revisao: number;                     // suba quando percurso, regras ou metas mudarem: o recorde antigo é arquivado
  nome: string; mundo: string; ordem: number;
  dificuldade: 1 | 2 | 3 | 4 | 5;
  distancia: number;                   // em metros; o validador confere com o percurso
  percurso: string;                    // veja level.ts; @nome insere um trecho
  temas: readonly TemaId[];            // um por página do percurso
  velocidade?: number;                 // multiplica a corrida: de 0,85 a 1,15. Sem ela, 1
  borracha?: Partial<Borracha> | false; // só o que muda em relação a regras.ts; false = sem perseguição
  trilha?: TrilhaId;
  bilhetes?: readonly (readonly [metro: number, texto: string])[]; // anotações soltas na página, em metros
  desenhista?: readonly [metro: number, texto: string]; // recado do Desenhista, em lápis vermelho. Só aparece no papel: não muda a corrida
  fragmentos?: readonly Fragmento[];   // só em Além do Caminho: onde cada um está. O que são, em alem/fragmentos.ts
  placas?: readonly Placa[];           // uma por bifurcação: o que o desenho avisa sobre cada caminho
  final?: boolean;                     // última do mundo: na chegada, o caderno fecha
  objetivos: readonly Condicao[];      // obrigatórios: sem todos, a fase não conta como concluída
  estrelas: readonly [Condicao[], Condicao[], Condicao[]]; // cada estrela tem as próprias condições
  desafios: readonly Desafio[];        // opcionais, cumpridos um a um
  desbloqueio: readonly Requisito[];
  tutorial?: boolean;                  // ensina os gestos na primeira vez
}
export interface Desafio { id: string; nome: string; condicoes: readonly Condicao[] }
export interface Mundo {
  id: string; nome: string; ordem: number; tema: TemaId; desbloqueio: readonly Requisito[];
  estilo: 0 | 1 | 2 | 3 | 4 | 5 | 6;           // como o mundo reage: 0 caderno, 1 prancha técnica, 2 quadrinhos, 3 dobras e colagem, 4 página rasgada, 5 geometria impossível, 6 mapa além das margens (efeitos, virada de página, chegada, borracha)
  lista: readonly string[];            // ids das fases, na ordem: a estante mostra o progresso sem baixar o caderno
  fim: readonly [titulo: string, fio: string]; // o que a tela de conclusão diz
  fases: () => Promise<readonly Fase[]>; // as fases chegam só quando o mundo é aberto
}
