import type { Fase } from './conteudo/tipos';
import { pista } from './conteudo';
import type { Game } from './game';
import type { Pista } from './level';
import { registra, type Registro } from './progresso';
import { Gerador, sementeNova, type Opcoes } from './infinito/gerador';
import type { ResultadoCorrida } from './resultado';
import type { Dia } from './desafios/datas';
import { pistaDoDia, receita } from './desafios/percurso';
import type { Save } from './save';
// Um modo decide de onde vem a pista, quando a corrida acaba e o que é guardado. O motor é o mesmo para todos.
export interface Partida { modo: Modo; fase: Fase | null; pista: Pista; aula: boolean; semente?: string; ensaio?: boolean; dia?: Dia } // dia: só na Corrida do Dia. ensaio: corrida das ferramentas, não guarda nada
export interface Pedido { fase?: Fase; data?: Dia; extra?: string; semente?: string; ensaio?: Opcoes }   // o que quem chama já sabe; cada modo usa o que precisa
export interface Modo {
  id: string; nome: string;
  prepara(p: Pedido, s: Save | null): Partida;                            // carrega ou gera o percurso
  encerra?(g: Game): boolean;                                             // vitória por outra regra além de chegar ao fim da pista
  registra(partida: Partida, r: ResultadoCorrida, s: Save | null): Registro | null; // pontuação, progresso e recompensas
}
// Laboratório: mesma corrida, sem tutorial e sem guardar nada. Abre com ?lab
export const LABORATORIO: Modo = {
  id: 'laboratorio', nome: 'Laboratório',
  prepara(p) { if (!p.fase) throw new Error('o laboratório precisa de um percurso'); return { modo: this, fase: p.fase, pista: pista(p.fase), aula: false }; },
  registra: () => null,
};
// Sem Última Página: corre até a borracha alcançar. As marcas são guardadas por infinito/registro.ts, longe do progresso da campanha
export const INFINITO: Modo = {
  id: 'infinito', nome: 'Sem Última Página',
  prepara(p, s) { const semente = p.semente ?? sementeNova(), fonte = new Gerador(semente, p.ensaio ?? { recorde: s?.semFim?.distancia }); fonte.guarda = !!p.ensaio; return { modo: this, fase: null, semente, pista: { percurso: '', temas: fonte.temas, fonte }, aula: !s?.tut && !p.ensaio, ensaio: !!p.ensaio }; },
  registra: () => null,
};
// Corrida do Dia: uma pista finita saída do gerador, igual para todos naquela data. As marcas ficam em desafios/motor.ts, longe da campanha e do modo sem fim
export const CORRIDA_DO_DIA: Modo = {
  id: 'dia', nome: 'Corrida do Dia',
  prepara(p, s) { if (!p.data) throw new Error('a Corrida do Dia precisa de uma data'); const r = receita(p.data, p.extra); return { modo: this, fase: null, semente: r.semente, dia: p.data, pista: pistaDoDia(r), aula: !s?.tut }; },
  registra: () => null,
};
export const CAMPANHA: Modo = {
  id: 'campanha', nome: 'Campanha',
  prepara(p, s) { if (!p.fase) throw new Error('a campanha precisa de uma fase'); return { modo: this, fase: p.fase, pista: pista(p.fase), aula: !!p.fase.tutorial && !s?.tut }; },
  registra: (p, r, s) => s && p.fase ? registra(s.fases, s.total, p.fase, r) : null,
};
