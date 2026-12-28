import './palco-falso';
import { leProjeto } from './formato';
import { prova } from './prova';
// A prova num operário (Web Worker): as simulações correm fora da tela, e o editor continua leve. Um pedido novo abandona o anterior
let vez = 0; const respira = new MessageChannel(), pausa = () => new Promise<void>(f => { respira.port1.onmessage = () => { f(); }; respira.port2.postMessage(0); });
const O = self as unknown as { postMessage(v: unknown): void; addEventListener(t: 'message', f: (e: MessageEvent) => void): void };
O.addEventListener('message', e => {
  const { n, pista } = e.data as { n: number; pista: unknown }; vez = n; if (!pista) return; void (async () => {
    try { const g = prova(leProjeto(pista)); let t = Date.now(); for (;;) { const r = g.next(); if (r.done) { O.postMessage({ n, prova: r.value }); return; } if (Date.now() - t > 60) { O.postMessage({ n, passo: r.value }); await pausa(); if (vez !== n) return; t = Date.now(); } } } catch (x) { O.postMessage({ n, erro: String(x) }); } })();
});
O.postMessage({ pronto: true });
