// Conquistas: contratos. Veio dos pacotes v1 e v2 e foi adaptado ao que o jogo de fato registra. Nada aqui conhece o motor da corrida, a tela ou o localStorage.
export const MANOBRAS = ['speed','kong','lazy','dash','wallrun','climb','flip','roll','slide','precision','jump','mola','dobra','barreira'] as const;
export type Manobra = typeof MANOBRAS[number];
export type ContagemManobras = Partial<Record<Manobra, number>>;
export type Categoria = 'campanha' | 'parkour' | 'flow' | 'infinito' | 'borracha' | 'diario' | 'carreira' | 'segredo';
export type Raridade = 'comum' | 'incomum' | 'rara' | 'epica' | 'lendaria';
export const CADERNOS = ['caderno-1','caderno-2','caderno-3'] as const;
export type Caderno = typeof CADERNOS[number];
export const FASES = CADERNOS.flatMap(c => [1,2,3,4,5].map(n => c+'-fase-0'+n)); // as 15 originais. Toda conquista que fala em "15 fases", "três primeiros cadernos" ou "45" conta só estas, para sempre: caderno novo não encarece figurinha antiga
export const DA_CAMPANHA = /^caderno-\d+-fase-\d+$/; // qualquer fase da campanha, também as dos cadernos que vieram depois
export interface FaseSalva { vitorias: number; estrelas: number; desafios: readonly string[]; combo: number; precisao: number | null }
export interface Totais { partidas: number; vitorias: number; tempo: number; metros: number; perfeitos: number; erros: number; fugas: number; resgates: number; apagado: number; quedas: number }
export interface InfinitoSalvo { distancia: number; pontos: number; combo: number; tempo: number; precisao: number; faixa: number; flowMaximo: number; perfeitos: number; partidas: number; metros: number; segundos: number; erros: number; apagado: number; quedas: number; resgates: number; fugas: number; manobras: ContagemManobras }
export interface EstadoConquistas {
  versao: 1;
  desbloqueadas: Record<string, number>; // timestamp UTC da constatação, não da partida antiga
  melhores: Record<string, number>; // evidência máxima; nunca soma o mesmo resultado duas vezes
  manobrasVistas: Manobra[];
  historicas?: string[]; // reconhecidas pelo que já estava salvo: a data é a do reconhecimento, não a da façanha
  novas?: string[];      // ainda não vistas no álbum
}
export interface SaveConquistas {
  fases?: Record<string, FaseSalva>;
  total?: Totais;
  semFim?: InfinitoSalvo;
  conquistas?: EstadoConquistas;
  desafios?: { contas?: { diarias: number; limpas: number; completos: number; semanas: number; corridas: number } };
}
export interface ResultadoComum { fim: 'win' | 'caught' | 'fell' | 'parou'; metros: number; tempo: number; pontos: number; precisao: number | null; notas: readonly number[]; erros: number; combo: number; flowMaximo: number; resgates: number; fugas: number; manobras: ContagemManobras; sequencia?: number; pct?: number; limpo?: number; umErro?: number; travessias?: number; travessiasPerfeitas?: number; impulsoMaximo?: number; rolamentos?: number; rasgos?: number } // limpo e umErro: quantos metros correu até o primeiro e até o segundo erro (só no modo sem fim; veja provas.ts)
export interface SkinCorrida { acc: string; cor: string; traco: string; preset?: string; lenco?: string }
// Somente o adaptador pode estabelecer que a partida veio da interface legítima e foi registrada.
export type Corrida = {
  modo: 'campanha' | 'infinito' | 'laboratorio' | 'diario' | string;
  registrada: boolean;
  ensaio?: boolean;
  demo?: boolean;
  fase?: string;
  concluiu?: boolean; // retorno de registra().concluiu; NÃO confundir com apenas fim === 'win'
  resultado: ResultadoComum;
  skin?: SkinCorrida; // snapshot no início da partida, opcional
};
export interface Contexto {
  save: SaveConquistas;
  estado: EstadoConquistas;
  corrida?: Corrida;
}
export interface Conquista {
  id: string;
  nome: string;
  descricao: string;
  categoria: Categoria;
  raridade: Raridade;
  oculta: boolean;
  icone: string; // chave geométrica para o futuro álbum; não depende de emoji ou imagem externa
  meta: number;
  medir: (c: Contexto) => number;
  unidade?: 'm' | 's' | '%'; // como mostrar o progresso; sem isto, um número
  reserva?: string;      // o que falta existir no jogo para ela valer. Com isto preenchido, não aparece no álbum, não conta no total e não é avaliada
}
export interface Cartao {
  id: string; nome: string; descricao: string; categoria: Categoria; raridade: Raridade;
  icone: string; oculta: boolean; desbloqueada: boolean;
  progresso: number | null; meta: number | null; obtidaEm: number | null; historica: boolean; nova: boolean;
}
