import { TIPOS, type Kind, type TipoId, type TipoObstaculo } from './obstaculos';
import { REGRAS, type Borracha } from './regras';
import { combinacoes, linear, ramificada, Rotas, type Fragmento, type Placa } from './rotas';
export type { Kind };
// Pista escrita em texto, lida da esquerda para a direita:
//   600 = corre 600   h, k, t, b = peças do catálogo   gN, wN, dN = buraco, parede e queda com a medida N   P = nova página
//   mN, fN = mola com parede de N, página dobrada com vão de N   j, l = régua móvel que para embaixo ou em cima   p = lápis rolante
//   sN, aN, cN = Supercorrida: 26 m de pista de impulso e um precipício de N, com o outro lado no mesmo nível, acima ou abaixo
//   nN, rN = Laboratório 2.0: vão de N com um grampo no meio; descida de papel e, na ponta dela, um vão de N
//   { cima: … | baixo: … } = bifurcação, lida por rotas.ts
//   [ 300 h 300 ] = trecho de papel rasgado, que cede atrás de quem passa
// Este arquivo só monta a geometria. O que cada peça é está em obstaculos.ts; as fases estão em conteudo/.
export interface Floor { x0: number; x1: number; y: number; papel?: boolean; rampa?: boolean; desce?: number } // papel cede depois do contato; rampa sobe até a borda; desce = quanto o chão baixa, em curva, do começo ao fim deste piso
export interface Obs { kind: Kind; x0: number; x1: number; y: number; h: number; done: boolean; perfect: boolean; fino: boolean; hit: number; hint: string; tipo: TipoId; pista?: number; fundo?: number }
export interface Level { regra?: number; floors: Floor[]; obs: Obs[]; boxes: Obs[]; bars: Obs[]; pages: number[]; temas: number[]; end: number; bilhetes: { x: number; y: number; s: string; d?: boolean }[]; // d = escrito pelo Desenhista
  final: boolean; papel: boolean; estilo: number; estilos?: number[]; marcas: Marca[]; versao: number; corrida?: boolean; rotas?: Rotas } // estilos: um por página, só no modo sem fim; versao sobe quando a pista cresce ou é aparada. rotas: só nas pistas com bifurcação
export interface Marca { x: number; y: number; s: string; recorde: boolean } // aviso de distância no caminho, ou o recorde do jogador
// O que o motor precisa saber para rodar uma corrida. Só isto: nome, mundo, estrelas e desbloqueio não chegam aqui.
// regra: versão das regras desta pista (docs/etapa-28-3-papel-rasgado.md). 1, ou nada = as de sempre; 2 = errar em cima do papel rasgado é cair
export interface Pista { percurso: string; regra?: number; temas?: readonly number[]; velocidade?: number; borracha?: Partial<Borracha> | false; bilhetes?: readonly (readonly [number, string])[]; desenhista?: readonly [number, string]; final?: boolean; estilo?: number; fonte?: Fonte; pronta?: () => Level; fragmentos?: readonly Fragmento[]; placas?: readonly Placa[] } // pronta: pista finita que outro módulo já montou (a Corrida do Dia)

const POR_SINAL = new Map(TIPOS.map(t => [t.sinal, t]));
export const pecas = (percurso: string) => percurso.trim().split(/\s+/);
// Uma peça do texto: obstáculo, distância livre ou virada de página. null = não reconhecida
export function le(tk: string): { tipo: (typeof TIPOS)[number]; n: number } | { corre: number } | 'pagina' | '[' | ']' | null {
  if (tk === 'P') return 'pagina'; if (tk === '[' || tk === ']') return tk; if (/^\d+(\.\d+)?$/.test(tk)) return { corre: +tk };
  const t = POR_SINAL.get(tk[0]), n = tk.slice(1); if (!t || (t.medida ? !/^\d+(\.\d+)?$/.test(n) : n !== '')) return null; return { tipo: t, n: +n };
}

// Monta a geometria peça por peça. A campanha monta tudo de uma vez; o modo sem fim vai acrescentando à frente do corredor
export class Montador {
  x = 0; y = 0; private seen = new Set<Kind>();
  readonly lv: Level = { papel: false, final: false, estilo: 0, versao: 0, bilhetes: [], marcas: [], floors: [{ x0: -1200, x1: 0, y: 0 }], obs: [], boxes: [], bars: [], pages: [-1200], temas: [], end: 0 };
  pagina(tema?: number, estilo = 0) { const lv = this.lv; lv.pages.push(this.x); if (tema !== undefined) { lv.temas.push(tema); (lv.estilos ??= []).push(estilo); } }
  poe(percurso: string) {
    const { floors, obs, boxes, bars } = this.lv;
    for (const tk of pecas(percurso)) {
      const q = le(tk), x = this.x; if (!q) throw new Error(`peça desconhecida na pista: "${tk}"`);
      const f = floors[floors.length - 1];
      if (q === 'pagina') this.pagina();
      else if (q === '[') { this.lv.papel = true; if (f.x1 === f.x0) f.papel = true; else floors.push({ x0: x, x1: x, y: this.y, papel: true }); }
      else if (q === ']') floors.push({ x0: x, x1: x, y: this.y });
      else if ('corre' in q) this.x += q.corre;
      else {
        const { familia: kind, largura, altura, dica, pista = 0, degrau = 0, ladeira = 0, fundo } = q.tipo as TipoObstaculo & { id: TipoId }; if (pista) { this.x += pista; f.x1 = this.x; this.lv.corrida = true; } if (ladeira) { const L = REGRAS.descida.largura; this.x += L; floors.push({ x0: x, x1: this.x, y: this.y, desce: ladeira }); this.y -= ladeira; } const w = kind === 'g' ? q.n : largura, h = kind === 'w' || kind === 'd' || kind === 'm' ? q.n : altura; if (q.tipo.id === 'pagina-dobrada') f.rampa = true;
        const z = this.x, o: Obs = { kind, x0: z, x1: z + w, y: this.y, h, done: false, perfect: false, fino: false, hit: 0, hint: this.seen.has(kind) ? '' : dica, tipo: q.tipo.id }; if (pista) o.pista = pista; if (fundo) o.fundo = fundo; obs.push(o); if (kind === 'b') bars.push(o); else if (kind === 'h' && o.tipo !== 'lapis-rolante') boxes.push(o); this.seen.add(kind); this.x += w;
        if (kind === 'm') f.x1 = this.x;
        if (kind === 'w' || kind === 'm') this.y += q.n; else if (kind === 'd') this.y -= q.n; else this.y += degrau;
        if (kind === 'g' || kind === 'w' || kind === 'd' || kind === 'm') floors.push({ x0: this.x, x1: this.x, y: this.y });
      }
      floors[floors.length - 1].x1 = this.x;
    }
  }
}
// De onde vem uma pista sem fim. Só a posição do corredor decide QUANDO gerar; O QUE é gerado sai da semente, e nunca de como a pessoa joga
export interface Fonte { alimenta(m: Montador, base: number): void; vive?(metros: number): void; jogo?: unknown; proximo?: number } // acrescenta o próximo trecho; base = quanto as coordenadas já foram recentradas; proximo = o papel da página que ainda nem foi escrita

export function buildLevel(pista: Pista): Level {
  if (pista.pronta) return pista.pronta(); if (ramificada(pista.percurso)) return comRotas(pista);
  const m = new Montador(), lv = m.lv; m.poe(pista.percurso); lv.end = m.x; lv.floors[lv.floors.length - 1].x1 = m.x + 3000; lv.final = !!pista.final; lv.estilo = pista.estilo ?? 0;
  const chao = (q: number) => lv.floors.reduce((a, f) => f.x0 <= q ? f.y : a, 0); lv.bilhetes = (pista.bilhetes ?? []).map(([n, s]) => ({ x: n * 60, y: chao(n * 60), s })); if (pista.desenhista) { const [n, s] = pista.desenhista; lv.bilhetes.push({ x: n * 60, y: chao(n * 60), s, d: true }); lv.bilhetes.sort((a, b) => a.x - b.x); }
  lv.temas = lv.pages.map((_, i) => pista.temas?.[i] ?? pista.temas?.[pista.temas.length - 1] ?? Math.min(i, 2)); return lv;
}

// Com bifurcações: o fim, as páginas e os bilhetes saem de uma pista de referência (todos os caminhos têm o mesmo comprimento), e a geometria vai sendo montada conforme ele escolhe
function comRotas(pista: Pista): Level {
  const ref = buildLevel({ ...pista, percurso: linear(pista.percurso, combinacoes(pista.percurso)[0]), fragmentos: undefined }), m = new Montador(), lv = m.lv;
  lv.end = ref.end; lv.final = ref.final; lv.estilo = ref.estilo; lv.temas = ref.temas; lv.bilhetes = ref.bilhetes; lv.papel = /\[/.test(pista.percurso); lv.corrida = /(^|\s)[sac]\d/.test(pista.percurso) || undefined; lv.rotas = new Rotas(m, pista); return lv;
}

const { rampa: RAMPA, regua: REGUA } = REGRAS.ambiente;
// Quanto a página dobrada levanta o chão neste ponto, ou quanto a descida de papel o abaixa
export function subida(f: Floor, x: number) { if (f.desce) { const k = Math.max(0, Math.min(1, (x - f.x0) / (f.x1 - f.x0))); return -f.desce * k * k * (3 - 2 * k); } if (!f.rampa) return 0; const k = Math.max(0, Math.min(1, (x - f.x1 + RAMPA.largura) / RAMPA.largura)); return RAMPA.altura * k * k * (1.6 - .6 * k); }
// Altura da régua móvel, de 0 (embaixo) a 1 (em cima), em função da distância até ela. Depende do espaço, não do relógio: chega sempre do mesmo jeito
export function alturaRegua(o: Obs, x: number) { const d = Math.max(0, o.x0 - x) % REGUA.ciclo, m = REGUA.ciclo / 2, s = (v: number) => { const t = Math.max(0, Math.min(1, v)); return t * t * (3 - 2 * t); }, troca = d < m ? s((d - REGUA.firme) / REGUA.muda) : 1 - s((d - m - REGUA.firme) / REGUA.muda); return o.kind === 'b' ? 1 - troca : troca; }
