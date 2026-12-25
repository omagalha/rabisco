import { concluiu, n } from './metricas';
import type { Conquista, Contexto } from './tipos';
// Desafios diários: as cinco que esperavam desde a v0.18.0, com os mesmos IDs, e a próxima leva, ainda reservada.
// Reservada não aparece no álbum, não conta e não é avaliada. Para ligar: apagar o campo reserva e desenhar a figurinha em figurinhas.ts.
type Conta = 'diarias' | 'limpas' | 'completos' | 'semanas' | 'corridas';
const d = (id: string, nome: string, descricao: string, raridade: Conquista['raridade'], meta: number, conta: Conta, reserva?: string): Conquista => ({ id: 'diario-' + id, nome, descricao, categoria: 'diario', raridade, icone: 'calendario', meta, oculta: false, medir: (c: Contexto) => n(c.save.desafios?.contas?.[conta]), ...(reserva ? { reserva } : {}) });
export const DIARIAS: readonly Conquista[] = [
  d('primeiro', 'Folha do Dia', 'Complete seu primeiro desafio diário.', 'comum', 1, 'diarias'),
  d('sete', 'Semana de Provas', 'Complete 7 desafios diários.', 'incomum', 7, 'diarias'),
  d('trinta', 'Calendário Riscado', 'Complete 30 desafios diários.', 'rara', 30, 'diarias'),
  d('limpo', 'Nota Azul do Dia', 'Complete um desafio diário em uma corrida sem erros, com 10 acertos ou mais.', 'rara', 1, 'limpas'),
  d('cem', 'Diário de Bordo', 'Complete 100 desafios diários.', 'epica', 100, 'diarias'),
  // Sugestões da etapa 19. "Dever de Casa" ficou de fora: o nome já é de outra conquista, e a condição é a mesma de Folha do Dia
  d('aluno', 'Aluno Exemplar', 'Complete todos os desafios de um dia.', 'incomum', 1, 'completos', 'próxima leva'),
  d('dez', 'Caderno em Dia', 'Complete 10 desafios diários.', 'incomum', 10, 'diarias', 'próxima leva'),
  d('semana', 'Semana Produtiva', 'Complete todos os desafios de uma semana.', 'epica', 1, 'semanas', 'próxima leva'),
  d('corrida', 'Contra o Relógio', 'Conclua sua primeira Corrida do Dia.', 'comum', 1, 'corridas', 'próxima leva'),
];
// Etapa 23: Cadernos 4 e 5 e Supercorrida. Prontas e testáveis, mas fora do álbum até o Thales autorizar. "45 estrelas" continua sendo das 15 fases originais: a de 75 é outra figurinha.
// Contam só o que o jogo já guarda (fases) ou o que a própria corrida devolve; nenhuma pede um contador novo no jogo salvo.
const AGUARDA = 'aguarda autorização (etapa 23)';
const k = (id: string, nome: string, descricao: string, categoria: Conquista['categoria'], raridade: Conquista['raridade'], icone: string, meta: number, medir: Conquista['medir'], oculta = false): Conquista => ({ id: 'v3-' + id, nome, descricao, categoria, raridade, icone, meta, oculta, medir, reserva: AGUARDA });
const doLivro = (c: Contexto, livro: number) => Object.entries(c.save.fases ?? {}).filter(([id, f]) => id.startsWith(`caderno-${livro}-`) && n(f?.vitorias) > 0).map(q => q[1]), soma3 = (l: readonly { estrelas: number }[]) => l.reduce((a, f) => a + Math.min(3, n(f.estrelas)), 0), fez = (f: (r: NonNullable<Contexto['corrida']>['resultado']) => unknown) => (c: Contexto) => Number(concluiu(c) && !!f(c.corrida!.resultado));
export const DOS_NOVOS: readonly Conquista[] = [
  k('caderno-dobras', 'Além da Margem', 'Conclua as cinco fases de Dobras e Cortes.', 'campanha', 'epica', 'caderno', 5, c => doLivro(c, 4).length),
  k('caderno-rasgada', 'Sobrou Ele', 'Conclua as cinco fases de Página Rasgada.', 'campanha', 'epica', 'caderno', 5, c => doLivro(c, 5).length),
  k('dobras-impecavel', 'Dobra Perfeita', 'Conquiste as 15 estrelas de Dobras e Cortes.', 'campanha', 'epica', 'estrela', 15, c => soma3(doLivro(c, 4))),
  k('rasgada-impecavel', 'Sem um Arranhão', 'Conquiste as 15 estrelas de Página Rasgada.', 'campanha', 'epica', 'estrela', 15, c => soma3(doLivro(c, 5))),
  k('setenta-cinco-estrelas', 'Estante de Ouro', 'Conquiste as 75 estrelas dos cinco cadernos.', 'campanha', 'lendaria', 'estrela', 75, c => [1, 2, 3, 4, 5].reduce((a, i) => a + soma3(doLivro(c, i)), 0)),
  k('primeira-travessia', 'Para o Outro Lado', 'Atravesse seu primeiro grande precipício e chegue ao fim da fase.', 'parkour', 'incomum', 'salto', 1, fez(r => n(r.travessias) >= 1)),
  k('travessia-perfeita', 'No Limite da Folha', 'Faça uma travessia perfeita e chegue ao fim da fase.', 'parkour', 'rara', 'alvo', 1, fez(r => n(r.travessiasPerfeitas) >= 1)),
  k('impulso-maximo', 'Pernas de Grafite', 'Atravesse um precipício no impulso máximo e chegue ao fim da fase.', 'parkour', 'epica', 'raio', 1, fez(r => n(r.impulsoMaximo) >= 1)),
  k('role-do-outro-lado', 'Pouso de Mestre', 'Role ao cair de um grande salto e chegue ao fim da fase.', 'parkour', 'rara', 'rolamento', 1, fez(r => n(r.rolamentos) >= 1)),
  k('quatro-precipicios', 'Corra e Não Caia', 'Atravesse 4 precipícios na mesma fase, sem se pendurar.', 'parkour', 'epica', 'salto', 1, fez(r => n(r.travessias) >= 4)),
  k('papel-inteiro', 'Pisada Leve', 'Passe por 5 trechos rasgados sem errar, na mesma fase.', 'parkour', 'rara', 'pegada', 1, fez(r => n(r.rasgos) >= 5)),
  k('ultimo-traco-limpo', 'O Último Traço, Limpo', 'Conclua O Último Traço sem nenhum erro.', 'campanha', 'lendaria', 'lapis', 1, c => Number(concluiu(c) && c.corrida!.fase === 'caderno-5-fase-05' && c.corrida!.resultado.erros === 0)),
];
