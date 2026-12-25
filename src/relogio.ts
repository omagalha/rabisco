// A hora do jogo e o ambiente de testes. Tudo que depende de data pergunta aqui, e em nenhum outro lugar.
// Ambiente de testes: ?evento=ano-novo e/ou ?data=2026-12-31. Usa uma cópia dos jogos salvos, guardada à parte: nada do que se faz ali volta para os jogos de verdade.
const Q = new URLSearchParams(location.search), dia = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?$/.exec(Q.get('data') ?? '');
export const BANCADA = !!dia || Q.has('evento'), SALVA = BANCADA ? 'rabisco.teste' : 'rabisco.saves';
export const eventoPedido = Q.get('evento') ?? '';
const desvio = dia ? new Date(+dia[1], +dia[2] - 1, +dia[3], +(dia[4] ?? 12), +(dia[5] ?? 0)).getTime() - Date.now() : 0; // o relógio anda normalmente a partir da data pedida
export const agora = () => Date.now() + desvio;
if (BANCADA) try { if (!localStorage.getItem(SALVA)) { const v = localStorage.getItem('rabisco.saves'); if (v) localStorage.setItem(SALVA, v); } } catch { /* sem armazenamento: a bancada começa em branco */ }
