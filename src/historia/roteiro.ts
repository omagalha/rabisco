import type { Save } from '../save';
// O índice da história: que cenas existem e em que ponto da campanha cada uma cabe. É só isto que o jogo carrega sempre; desenhos e textos baixam quando alguém vai assistir.
// Uma cena nova = uma linha aqui, os textos em textos.ts e os quadros em cenas/. O motor do jogo não muda.
export type CenaId = 'prologo' | 'titulo' | 'c1-marcas' | 'c1-fim' | 'c2-abre' | 'c2-desvio' | 'c2-fim' | 'c3-pingo' | 'c3-fim' | 'c4-dobra' | 'c4-fim' | 'c5-abre' | 'c5-nao-apagar' | 'c5-fim';
export interface Entrada { id: CenaId; capitulo: number; antes?: string; depois?: string } // antes = passa na primeira vez que a fase é aberta; depois = na primeira vez que ela é vencida
export interface Historia { vistas: string[]; lidas?: string[] } // vistas = já passaram (mesmo puladas); lidas = o que o jogador já encontrou no Diário
const f = (c: number, n: number) => `caderno-${c}-fase-0${n}`;
export const ROTEIRO: readonly Entrada[] = [
  { id: 'prologo', capitulo: 0, antes: f(1, 1) }, { id: 'titulo', capitulo: 0 },
  { id: 'c1-marcas', capitulo: 1, antes: f(1, 3) }, { id: 'c1-fim', capitulo: 1, depois: f(1, 5) },
  { id: 'c2-abre', capitulo: 2, antes: f(2, 1) }, { id: 'c2-desvio', capitulo: 2, antes: f(2, 4) }, { id: 'c2-fim', capitulo: 2, depois: f(2, 5) },
  { id: 'c3-pingo', capitulo: 3, antes: f(3, 2) }, { id: 'c3-fim', capitulo: 3, depois: f(3, 5) },
  { id: 'c4-dobra', capitulo: 4, antes: f(4, 2) }, { id: 'c4-fim', capitulo: 4, depois: f(4, 5) },
  { id: 'c5-abre', capitulo: 5, antes: f(5, 1) }, { id: 'c5-nao-apagar', capitulo: 5, antes: f(5, 3) }, { id: 'c5-fim', capitulo: 5, depois: f(5, 5) },
];
const venceu = (s: Save, fase?: string) => !!fase && (s.fases[fase]?.vitorias ?? 0) > 0;
export const vista = (s: Save, id: string) => !!s.historia?.vistas.includes(id);
// Está no Diário? O prólogo sempre; o resto, quando já passou ou quando a fase dela já foi vencida (quem jogou antes da história existir). Nunca é gravado: sai do progresso
export function liberada(s: Save, id: string) { const e = ROTEIRO.find(q => q.id === id); return !!e && (id === 'prologo' || vista(s, id) || venceu(s, e.antes ?? e.depois)); }
// A cena que passa antes desta corrida, se houver. Quem já venceu a fase não é interrompido; e o prólogo é só para quem nunca correu
export function cenaAntes(fase: string, s: Save | null): CenaId | null {
  const e = s && ROTEIRO.find(q => q.antes === fase); if (!e || vista(s, e.id) || venceu(s, fase)) return null;
  return e.id === 'prologo' && (s.total.partidas > 0 || !!s.semFim?.partidas || !!s.semFimT || !!Object.keys(s.desafios?.corridas ?? {}).length) ? null : e.id;
}
export const cenaDepois = (fase: string, s: Save | null): CenaId | null => { const e = s && ROTEIRO.find(q => q.depois === fase); return e && !vista(s, e.id) ? e.id : null; };
export function anota(s: Save, id: string) { const h = s.historia ??= { vistas: [] }; if (!h.vistas.includes(id)) h.vistas.push(id); }
// Quantas cenas liberadas ainda não foram vistas nem encontradas no Diário: a bolinha vermelha
export const porVer = (s: Save | null) => s ? ROTEIRO.filter(e => e.id !== 'titulo' && liberada(s, e.id) && !vista(s, e.id) && !s.historia?.lidas?.includes(e.id)).length : 0;
export function encontradas(s: Save) { const h = s.historia ??= { vistas: [] }, l = ROTEIRO.filter(e => liberada(s, e.id)).map(e => e.id); if (l.every(i => h.lidas?.includes(i))) return false; h.lidas = l; return true; }
// Recados do Desenhista escritos nas próprias páginas das fases (campo `desenhista` de cada fase)
export const RECADOS: readonly { fase: string; texto: string }[] = [
  { fase: f(1, 4), texto: 'Volte para onde foi desenhado.' }, { fase: f(2, 2), texto: 'Esse traço não estava previsto.' }, { fase: f(3, 4), texto: 'Ainda posso corrigir isso.' },
  { fase: f(4, 4), texto: 'Todo desenho tem um destino.' }, { fase: f(5, 4), texto: 'O seu não deveria ser correr.' },
];
