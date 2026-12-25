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
// v0.23.1: Cadernos 4 e 5 e Supercorrida. "45 estrelas" continua sendo das 15 fases originais: a de 75 é outra figurinha.
// Nenhuma pede um contador novo no jogo salvo. As da Supercorrida valem na corrida em que acontecem ou, para quem já tinha feito, pelo que o jogo guardou: um desafio da fase cumprido ou a terceira estrela, que exige zero erros.
const k = (id: string, nome: string, descricao: string, categoria: Conquista['categoria'], raridade: Conquista['raridade'], icone: string, meta: number, medir: Conquista['medir']): Conquista => ({ id: 'v3-' + id, nome, descricao, categoria, raridade, icone, meta, oculta: false, medir });
type R = NonNullable<Contexto['corrida']>['resultado'];
const fase = (c: Contexto, id: string) => c.save.fases?.['caderno-' + id], venceu = (c: Contexto, id: string) => n(fase(c, id)?.vitorias) > 0, limpa = (c: Contexto, id: string) => venceu(c, id) && n(fase(c, id)?.estrelas) >= 3, desafio = (c: Contexto, id: string, d: string) => !!fase(c, id)?.desafios?.includes(d);
const doLivro = (c: Contexto, livro: number) => Object.entries(c.save.fases ?? {}).filter(([id, f]) => id.startsWith(`caderno-${livro}-`) && n(f?.vitorias) > 0).map(q => q[1]), soma3 = (l: readonly { estrelas: number }[]) => l.reduce((a, f) => a + Math.min(3, n(f.estrelas)), 0);
// agora: o que a corrida de campanha mostrou, mesmo sem chegar ao fim. antes: o que o jogo salvo prova sozinho
const fez = (agora: (r: R) => boolean, antes: (c: Contexto) => boolean) => (c: Contexto) => Number((c.corrida?.modo === 'campanha' && agora(c.corrida.resultado)) || antes(c));
const alguma = (l: string, f: (c: Contexto, id: string) => boolean) => (c: Contexto) => l.split(' ').some(id => f(c, id));
const COM_VAO = '4-fase-02 4-fase-04 4-fase-05 5-fase-02 5-fase-03 5-fase-04 5-fase-05', COM_DESCIDA = '4-fase-04 4-fase-05 5-fase-04'; // vencer uma destas fases exige atravessar; sem erro numa destas exige rolar
export const DOS_NOVOS: readonly Conquista[] = [
  k('caderno-dobras', 'Além da Margem', 'Conclua as cinco fases de Dobras e Cortes.', 'campanha', 'epica', 'caderno', 5, c => doLivro(c, 4).length),
  k('caderno-rasgada', 'Sobrou Ele', 'Conclua as cinco fases de Página Rasgada.', 'campanha', 'epica', 'caderno', 5, c => doLivro(c, 5).length),
  k('dobras-impecavel', 'Dobra Perfeita', 'Conquiste as 15 estrelas de Dobras e Cortes.', 'campanha', 'epica', 'estrela', 15, c => soma3(doLivro(c, 4))),
  k('rasgada-impecavel', 'Sem um Arranhão', 'Conquiste as 15 estrelas de Página Rasgada.', 'campanha', 'epica', 'estrela', 15, c => soma3(doLivro(c, 5))),
  k('setenta-cinco-estrelas', 'Estante de Ouro', 'Conquiste as 75 estrelas dos cinco cadernos.', 'campanha', 'lendaria', 'estrela', 75, c => [1, 2, 3, 4, 5].reduce((a, i) => a + soma3(doLivro(c, i)), 0)),
  k('primeira-travessia', 'Para o Outro Lado', 'Atravesse um grande precipício da campanha.', 'parkour', 'incomum', 'salto', 1, fez(r => n(r.travessias) >= 1, alguma(COM_VAO, venceu))),
  k('travessia-perfeita', 'No Limite da Folha', 'Faça uma travessia perfeita na campanha.', 'parkour', 'rara', 'alvo', 1, fez(r => n(r.travessiasPerfeitas) >= 1, c => desafio(c, '4-fase-02', 'travessia-perfeita') || desafio(c, '4-fase-05', 'travessia-perfeita') || desafio(c, '5-fase-04', 'duas-perfeitas'))),
  k('impulso-maximo', 'Pernas de Grafite', 'Atravesse um precipício no impulso máximo.', 'parkour', 'epica', 'raio', 1, fez(r => n(r.impulsoMaximo) >= 1, alguma('4-fase-04 5-fase-04', (c, id) => desafio(c, id, 'impulso-maximo')))),
  k('role-do-outro-lado', 'Pouso de Mestre', 'Role ao cair do outro lado de um grande salto.', 'parkour', 'rara', 'rolamento', 1, fez(r => n(r.rolamentos) >= 1, c => desafio(c, '4-fase-04', 'role-do-outro-lado') || alguma(COM_DESCIDA, limpa)(c))),
  k('quatro-precipicios', 'Corra e Não Caia', 'Atravesse 4 precipícios na mesma fase, sem se pendurar.', 'parkour', 'epica', 'salto', 1, fez(r => n(r.travessias) >= 4, c => desafio(c, '5-fase-04', 'quatro-travessias') || limpa(c, '5-fase-04'))),
  k('papel-inteiro', 'Pisada Leve', 'Passe por 5 trechos rasgados sem errar, na mesma fase.', 'parkour', 'rara', 'pegada', 1, fez(r => n(r.rasgos) >= 5, c => desafio(c, '5-fase-01', 'rasgos-limpos') || limpa(c, '5-fase-01'))),
  k('ultimo-traco-limpo', 'O Último Traço, Limpo', 'Conclua O Último Traço sem nenhum erro.', 'campanha', 'lendaria', 'lapis', 1, c => Number((concluiu(c) && c.corrida!.fase === 'caderno-5-fase-05' && c.corrida!.resultado.erros === 0) || desafio(c, '5-fase-05', 'sem-erros') || limpa(c, '5-fase-05'))),
];
