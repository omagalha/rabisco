// npm run compras [amostras] — usa os ganhos de corridas simuladas (tools/economia.mjs) e gasta na Papelaria com a compra de verdade: quando chega cada raridade, quando acaba o catálogo e se a conta fecha
process.env.SO_POTE = '1'; process.argv[2] ??= '20'; const { M, C, vida, nomes } = await import('./economia.mjs'), { K, I, S } = M, V = K.ITENS.filter(i => i.forma.por === 'grafite'), preco = i => i.forma.preco, u0 = M.dado(4242).u;
const total = V.reduce((a, i) => a + preco(i), 0), DIAS = 180, p = (v, n) => String(v).padStart(n), med = l => [...l].sort((a, b) => a - b)[l.length >> 1];
// Jeitos de gastar. Devolvem o próximo item desejado, ou nada para juntar
const JEITOS = {
  'compra o que der': (r, saldo) => r.filter(i => preco(i) <= saldo).sort((a, b) => preco(b) - preco(a))[0],
  'do mais barato ao mais caro': r => [...r].sort((a, b) => preco(a) - preco(b))[0],
  'junta para o Rei do Flow': r => r.find(i => i.id === 'rei') ?? r[0],
};
let tentativas = 0, furos = 0; const fmt = d => d > DIAS ? '–' : d + 'º';
function gasta(porDia, jeito) {
  const s = { skin: { ...M.PADRAO }, fases: {}, total: M.novoTotal() }, saldo0 = M.economia(s, 1).saldo /* sempre s.economia: a compra desfeita devolve uma carteira nova */, marco = {}; S.recebeItens(s, 1); let antes = 0, gasto = 0, n = 0;
  porDia.forEach((g, d) => { if (g > antes) C.credita(s.economia, { chaves: ['d/' + d], origem: 'sim', grafite: g - antes, ref: '', quando: d + 2 }); antes = g;
    for (;;) { const r = V.filter(i => !I.possui(s.itens, i.id)), q = r.length ? jeito(r, s.economia.saldo) : null; if (!q || preco(q) > s.economia.saldo) break; tentativas++; const c = S.comprar(s, q.id, d + 2, () => u0() > .02); if (!c.ok) { if (c.por !== 'gravar') { furos++; break; } continue; } gasto += preco(q); n++; if (S.comprar(s, q.id, d + 2).ok) furos++; marco[q.raridade] ??= d + 1; marco[q.id] ??= d + 1; for (const k of [10, 25, 50, V.length]) if (n >= k) marco['n' + k] ??= d + 1; }
    if (s.economia.saldo !== saldo0 + g - gasto || s.economia.saldo < 0) furos++; });
  return { marco, n, saldo: s.economia.saldo };
}
const VIDAS = [[0, 10], [1, 10], [1, 30], [1, 60], [3, 60]].map(([k, m]) => ({ n: `${nomes[k]} ${m} min`, l: [1, 2].map(z => vida(k, m, { semente: z + 20, ate: DIAS, para: 999 }).porDia) })); // cada vida é jogada uma vez e gasta de três jeitos
console.log(`${V.length} itens à venda, ${total.toLocaleString('pt-BR')} de Grafite no total\n`);
for (const [nome, j] of Object.entries(JEITOS)) { console.log('— ' + nome + ' —\n' + 'jogador'.padEnd(22) + ['1ª comum', 'incomum', 'rara', 'épica', 'lendária', 'Rei', '10 itens', '25', '50', 'todos'].map(t => p(t, 10)).join(''));
  for (const v of VIDAS) { const l = v.l.map(d => gasta(d, j)), q = c => fmt(med(l.map(x => x.marco[c] ?? 999))); console.log(v.n.padEnd(22) + ['comum', 'incomum', 'rara', 'epica', 'lendaria', 'rei', 'n10', 'n25', 'n50', 'n' + V.length].map(c => p(q(c), 10)).join('')); } }
console.log(`\n${tentativas} compras tentadas, 2% com gravação falhando de propósito: ${furos} erros de conta ou item em dobro`); if (furos) process.exit(1);
