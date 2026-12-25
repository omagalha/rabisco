import { ouvir } from '../atos';
// O que o resultado da corrida não guarda: até onde ele correu sem errar, e até onde correu com um erro só.
// Cair conta como erro. Sem isto, "500 m sem erros" no modo sem fim só valeria para quem encerrasse a corrida de propósito.
// Escuta os acontecimentos que o motor já avisa; não olha nada a cada quadro.
export function provas(metros: () => number) {
  const m: number[] = [];
  ouvir(a => { if (a.t === 'inicio') m.length = 0; else if ((a.t === 'colisao' || a.t === 'escorregou') && m.length < 2) m.push(metros()); });
  return (fim: number) => ({ limpo: m[0] ?? fim, umErro: m.length ? m[1] ?? fim : 0 });
}
