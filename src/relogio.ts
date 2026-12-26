// A hora do jogo e o ambiente de testes. Tudo que depende de data pergunta aqui, e em nenhum outro lugar.
// Ambiente de testes: ?evento=ano-novo e/ou ?data=2026-12-31. Usa uma cópia dos jogos salvos, guardada à parte: nada do que se faz ali volta para os jogos de verdade.
const Q = new URLSearchParams(location.search), dia = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?$/.exec(Q.get('data') ?? '');
// A Papelaria também tem bancada: ?loja=20000 põe Grafite na cópia, e &valendo mostra os personagens já com os bloqueios
export const lojaPedida = Math.max(0, Math.min(50000, Math.floor(+(Q.get('loja') ?? 0)) || 0)), valendo = Q.has('loja') && Q.has('valendo');
// ?cadernos abre os cinco cadernos e todas as fases, só nesta bancada, para testar sem ter de vencer tudo antes
export const TUDO_ABERTO = Q.has('cadernos');
export const BANCADA = !!dia || Q.has('evento') || Q.has('loja') || TUDO_ABERTO, SALVA = BANCADA ? 'rabisco.teste' : 'rabisco.saves';
export const LAB_2 = Q.has('lab2'); // Laboratório 2.0: grampo, descida de papel, treino e diagnóstico. Fora do menu, sem prêmios e sem mexer nos jogos salvos
export const eventoPedido = Q.get('evento') ?? '';
const desvio = dia ? new Date(+dia[1], +dia[2] - 1, +dia[3], +(dia[4] ?? 12), +(dia[5] ?? 0)).getTime() - Date.now() : 0; // o relógio anda normalmente a partir da data pedida
export const agora = () => Date.now() + desvio;
if (BANCADA) try { if (!localStorage.getItem(SALVA)) { const v = localStorage.getItem('rabisco.saves'); if (v) localStorage.setItem(SALVA, v); } } catch { /* sem armazenamento: a bancada começa em branco */ }
