import type { Fase } from './conteudo/tipos';
import { pista } from './conteudo';
import type { Game } from './game';
import type { Pista } from './level';
import { registra, type Registro } from './progresso';
import { sementeNova } from './infinito/gerador';
import { ATUAL, cria, regraDaEdicao, type Edicao } from './infinito/edicoes';
import { agora } from './relogio';
import { marcasDe, temporadaEm } from './infinito/temporadas';
import type { ResultadoCorrida } from './resultado';
import type { Dia } from './desafios/datas';
import { pistaDoDia, receita } from './desafios/percurso';
import type { Save } from './save';
export type Ensaio = { inicio?: number; faixa?: number; so?: readonly string[]; novos?: boolean }; // o que as bancadas pedem ao gerador
// Um modo decide de onde vem a pista, quando a corrida acaba e o que é guardado. O motor é o mesmo para todos.
export interface Partida { modo: Modo; fase: Fase | null; pista: Pista; aula: boolean; semente?: string; ensaio?: boolean; dia?: Dia; extra?: string; repete?: string; edicao?: Edicao } // edicao: só no modo sem fim. dia: só na Corrida do Dia. ensaio: corrida das ferramentas, não guarda nada
export interface Pedido { fase?: Fase; data?: Dia; extra?: string; semente?: string; ensaio?: Ensaio; repete?: string; edicao?: Edicao }   // o que quem chama já sabe; cada modo usa o que precisa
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
// Treino de um trecho, no Laboratório 2.0. O jogo chega pronto, já no ponto; nada é guardado
export const TREINO: Modo = {
  id: 'treino', nome: 'Treino',
  prepara() { throw new Error('o treino recebe um jogo já em andamento'); },
  registra: () => null,
};
// Corrida de sala, no multiplayer. A pista e o fim vêm do servidor; nada é guardado
export const SALA: Modo = {
  id: 'sala', nome: 'Multiplayer',
  prepara() { throw new Error('a sala entrega a pista pronta'); },
  registra: () => null,
};
// Teste de uma pista da Oficina: a pista vem pronta do editor. Sem XP, Grafite, figurinhas, marcas ou desafios
export const OFICINA: Modo = {
  id: 'oficina', nome: 'Oficina do Desenhista',
  prepara() { throw new Error('a Oficina entrega a pista pronta'); },
  registra: () => null,
};
// Sem Última Página: corre até a borracha alcançar. As marcas são guardadas por infinito/temporadas.ts, longe do progresso da campanha.
// Uma corrida nova é sempre da edição atual; as antigas pedem a edição em que foram feitas
export const INFINITO: Modo = {
  id: 'infinito', nome: 'Sem Última Página',
  prepara(p, s) { const semente = p.semente ?? sementeNova(), edicao = p.edicao ?? ATUAL, T = temporadaEm(agora()), fonte = cria(edicao, semente, p.ensaio ?? { recorde: p.repete || edicao !== T.edicao ? undefined : marcasDe(s, T.id)?.distancia }); fonte.guarda = !!p.ensaio; return { modo: this, fase: null, semente, edicao, pista: { percurso: '', regra: regraDaEdicao(edicao), temas: fonte.temas, fonte }, aula: !s?.tut && !p.ensaio, ensaio: !!p.ensaio, repete: p.repete }; }, // repete: a pista de uma corrida guardada, contra o fantasma dela
  registra: () => null,
};
// Corrida do Dia: uma pista finita saída do gerador, igual para todos naquela data. As marcas ficam em desafios/motor.ts, longe da campanha e do modo sem fim
export const CORRIDA_DO_DIA: Modo = {
  id: 'dia', nome: 'Corrida do Dia',
  prepara(p, s) { if (!p.data) throw new Error('a Corrida do Dia precisa de uma data'); const r = receita(p.data, p.extra); return { modo: this, fase: null, semente: r.semente, dia: p.data, extra: p.extra, pista: pistaDoDia(r), aula: !s?.tut }; },
  registra: () => null,
};
// Prólogo da história: um percurso curto para aprender correndo. Não guarda nada, não rende nada e a borracha assusta mas não alcança
export const PROLOGO: Modo = {
  id: 'prologo', nome: 'O Primeiro Traço',
  prepara(p) { const volta = p.extra === 'buraco', fim = 'g150 860 b 560 h 620 h 500 b 470 h 520 b 480 h 1300'; return { modo: this, fase: null, aula: true, ensaio: true, pista: { percurso: volta ? `900 ${fim}` : `1250 h 1000 b 960 h 820 b 760 h 640 h 760 ${fim}`, temas: [0], borracha: { longe: 300, erro: 80, repetido: 10, minimo: 64, aviso: 1e9 }, bilhetes: volta ? [[4, 'de novo, sem pressa']] : [[34, 'aqui era o lugar dele'], [150, 'ela vem por trás']] } }; }, // caiu no buraco? volta pouco antes dele
  registra: () => null,
};
// Além do Caminho: percursos com bifurcação. Guarda marcas por rota e fragmentos num campo próprio (alem.ts); não conta para a campanha e não rende Grafite nem XP
export const DO_ALEM: Modo = {
  id: 'alem', nome: 'Além do Caminho',
  prepara(p) { if (!p.fase) throw new Error('falta o percurso'); return { modo: this, fase: p.fase, pista: pista(p.fase), aula: false }; },
  registra: () => null,
};
export const CAMPANHA: Modo = {
  id: 'campanha', nome: 'Campanha',
  prepara(p, s) { if (!p.fase) throw new Error('a campanha precisa de uma fase'); return { modo: this, fase: p.fase, pista: pista(p.fase), aula: !!p.fase.tutorial && !s?.tut }; },
  registra: (p, r, s) => s && p.fase ? registra(s.fases, s.total, p.fase, r) : null,
};
