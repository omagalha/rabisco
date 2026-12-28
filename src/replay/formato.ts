import type { Skin } from '../skins';
// O que é uma corrida gravada, e como ela vira bytes. Nada aqui conhece o jogo rodando, a tela ou o armazenamento.
// Uma corrida = quem, onde e quando (Meta) + os gestos (o que refaz tudo) + a trilha (por onde passou, amostrada) + os acontecimentos.
export const FORMATO = 1;                 // sobe quando os bytes mudam de forma; a versão antiga ganha uma entrada em MIGRA
export const LIMITE = { bytes: 96 * 1024, passos: 40 * 60 * 120, gestos: 20000, atos: 8000, texto: 60 };
export const AMOSTRA = 12;                // um ponto da trilha a cada tantos passos da física: dez por segundo
export const GESTOS = ['up', 'down', 'right', 'retoma', 'sem-aula'] as const; export type Gesto = typeof GESTOS[number]; // os dois últimos não são do dedo: voltar da pausa e pular o tutorial também mudam o andamento
export const ATOS = ['perfeito', 'erro', 'maximo', 'supercorrida', 'salto', 'resgate', 'derrota', 'chegada', 'escorregou'] as const; export type AtoGravado = typeof ATOS[number];
export type ModoGravado = 'campanha' | 'infinito' | 'dia';
export interface Resumo { fim: 'win' | 'caught' | 'fell' | 'parou'; pontos: number; tempo: number; precisao: number | null; notas: number[]; erros: number; combo: number; metros: number; pct: number }
export interface Meta {
  id: string; quando: number; modo: ModoGravado; pista: string; fisica: number;   // pista = impressão digital do percurso (identidade.ts)
  fase?: string; dia?: string; extra?: string; semente?: string; aula: boolean; repete?: string; rota?: string; // rota = os caminhos escolhidos, em ordem (cima.baixo), nas pistas com bifurcação. Os gestos já dizem isso: serve para conferir e para mostrar. repete = o id da corrida cuja pista foi repetida
  passos: number; skin: Skin; r: Resumo;
}
export interface Trilha { x: Float64Array; y: Float64Array; st: Uint8Array; pontos: Float64Array } // o ponto i é o de depois de i × AMOSTRA passos
export interface Corrida { meta: Meta; gestos: [passo: number, g: Gesto][]; trilha: Trilha; atos: [passo: number, a: AtoGravado][] }
export type Motivo = 'tamanho' | 'marca' | 'futuro' | 'integridade' | 'estrutura';
export class CorridaInvalida extends Error { constructor(readonly motivo: Motivo, texto = '') { super(`corrida inválida: ${motivo}${texto && ', ' + texto}`); } }
export const invalida = (m: Motivo, t = ''): never => { throw new CorridaInvalida(m, t); };

// ——— Bytes ——— números pequenos ocupam um byte só
export class Escreve { private b = new Uint8Array(4096); n = 0; byte(v: number) { if (this.n === this.b.length) { const c = new Uint8Array(this.n * 2); c.set(this.b); this.b = c; } this.b[this.n++] = v; } num(v: number) { while (v > 127) { this.byte(v % 128 | 128); v = Math.floor(v / 128); } this.byte(v); } sinal(v: number) { this.num(v < 0 ? -v * 2 - 1 : v * 2); } junta(a: Uint8Array) { for (const v of a) this.byte(v); } get fim() { return this.b.slice(0, this.n); } }
export class Le { n = 0; constructor(private b: Uint8Array) {} byte() { return this.n < this.b.length ? this.b[this.n++] : invalida('estrutura', 'acabou antes da hora'); } num() { let v = 0, m = 1; for (let i = 0; i < 7; i++) { const c = this.byte(); v += (c & 127) * m; if (c < 128) return v; m *= 128; } return invalida('estrutura', 'número grande demais'); } sinal() { const v = this.num(); return v % 2 ? -(v + 1) / 2 : v / 2; } fatia(n: number) { if (n > this.b.length - this.n) invalida('estrutura', 'pedaço maior que o arquivo'); return this.b.slice(this.n, this.n += n); } get sobra() { return this.b.length - this.n; } }
export function soma(b: Uint8Array): number { let c = ~0; for (const v of b) { c ^= v; for (let k = 0; k < 8; k++) c = c >>> 1 ^ (c & 1 ? 0xedb88320 : 0); } return ~c >>> 0; } // CRC-32: pega arquivo cortado ou estragado. Não prova que a corrida é honesta
const MARCA = [82, 66, 83, 67], CAB = 9; // "RBSC", formato, soma
const QX = 4, QY = 2; // a trilha guarda x em quartos de unidade e y em meias: menos de um milímetro na tela
export function empacota(c: Corrida): Uint8Array {
  const e = new Escreve(), j = new TextEncoder().encode(JSON.stringify(confere(c.meta))); /* o que não puder ser lido depois nem chega a ser guardado */ e.num(j.length); e.junta(j);
  let a = 0; e.num(c.gestos.length); for (const [p, g] of c.gestos) { e.num((p - a) * 8 + GESTOS.indexOf(g)); a = p; }
  a = 0; e.num(c.atos.length); for (const [p, t] of c.atos) { e.num((p - a) * 16 + ATOS.indexOf(t)); a = p; }
  const { x, y, st, pontos } = c.trilha, n = x.length; e.num(n); let x0 = 0, d0 = 0, y0 = 0; for (let i = 0; i < n; i++) { const q = Math.round(x[i] * QX), d = q - x0; e.sinal(d - d0); d0 = d; x0 = q; } for (let i = 0; i < n; i++) { const q = Math.round(y[i] * QY); e.sinal(q - y0); y0 = q; }
  for (const l of [st, pontos]) for (let i = 0; i < n;) { let k = 1; while (i + k < n && l[i + k] === l[i]) k++; e.num(k); e.sinal(l[i] - (l === pontos && i ? l[i - 1] : 0)); i += k; }
  const corpo = e.fim, s = soma(corpo), o = new Uint8Array(CAB + corpo.length); o.set(MARCA); o[4] = FORMATO; new DataView(o.buffer).setUint32(5, s); o.set(corpo, CAB); return o;
}
// Formatos antigos: cada entrada recebe os bytes do corpo daquela versão e devolve os da seguinte
export const MIGRA: Record<number, (corpo: Uint8Array) => Uint8Array> = {};
export function desempacota(b: Uint8Array): Corrida {
  if (b.length < CAB + 4 || b.length > LIMITE.bytes) invalida('tamanho'); if (MARCA.some((v, i) => b[i] !== v)) invalida('marca'); if (b[4] > FORMATO || !b[4]) invalida('futuro'); let corpo: Uint8Array = b.slice(CAB); if (new DataView(b.buffer, b.byteOffset).getUint32(5) !== soma(corpo)) invalida('integridade');
  for (let v = b[4]; v < FORMATO; v++) corpo = (MIGRA[v] ?? (() => invalida('estrutura', 'sem migração')))(corpo);
  const l = new Le(corpo); let meta: Meta; try { meta = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(l.fatia(l.num()))) as Meta; } catch { return invalida('estrutura', 'cabeçalho'); } meta = confere(meta);
  const lista = <T extends string>(max: number, base: number, nomes: readonly T[]) => { const n = l.num(), o: [number, T][] = []; if (n > max) invalida('estrutura', 'itens demais'); for (let i = 0, p = 0; i < n; i++) { const v = l.num(), t = nomes[v % base]; p += Math.floor(v / base); if (!t || p > meta.passos) invalida('estrutura', 'item fora da corrida'); o.push([p, t]); } return o; };
  const gestos = lista(LIMITE.gestos, 8, GESTOS), atos = lista(LIMITE.atos, 16, ATOS), n = l.num(); if (n !== Math.floor(meta.passos / AMOSTRA) + 1) invalida('estrutura', 'trilha de outro tamanho');
  const x = new Float64Array(n), y = new Float64Array(n), st = new Uint8Array(n), pontos = new Float64Array(n); let q = 0, d = 0; for (let i = 0; i < n; i++) { d += l.sinal(); q += d; x[i] = q / QX; } q = 0; for (let i = 0; i < n; i++) { q += l.sinal(); y[i] = q / QY; }
  for (const a of [st, pontos]) for (let i = 0; i < n;) { const k = l.num(), v = l.sinal() + (a === pontos && i ? a[i - 1] : 0); if (!k || i + k > n || v < 0) invalida('estrutura', 'trilha'); a.fill(v, i, i + k); i += k; }
  if (l.sobra) invalida('estrutura', 'sobrou pedaço'); return { meta, gestos, atos, trilha: { x, y, st, pontos } };
}
// Só passa o que se conhece, com tipo e tamanho certos. O resto é jogado fora: um arquivo de fora nunca traz campo novo para dentro do jogo
export function confere(m: unknown): Meta {
  const o = (m && typeof m === 'object' ? m : invalida('estrutura', 'cabeçalho')) as Record<string, unknown>, num = (v: unknown, a = 0, b = 1e12) => typeof v === 'number' && Number.isFinite(v) && v >= a && v <= b ? v : invalida('estrutura', 'número'), txt = (v: unknown) => typeof v === 'string' && v.length <= LIMITE.texto && /^[\w.\-:]*$/.test(v) ? v : invalida('estrutura', 'texto'), talvez = (k: string) => o[k] === undefined ? {} : { [k]: txt(o[k]) };
  const r = (o.r && typeof o.r === 'object' ? o.r : invalida('estrutura', 'resultado')) as Record<string, unknown>, modo = o.modo as ModoGravado, fim = r.fim as Resumo['fim']; if (!['campanha', 'infinito', 'dia'].includes(modo) || !['win', 'caught', 'fell', 'parou'].includes(fim)) invalida('estrutura', 'modo'); if (!Array.isArray(r.notas) || r.notas.length !== 4) invalida('estrutura', 'notas');
  const sk = (o.skin && typeof o.skin === 'object' ? o.skin : {}) as Record<string, unknown>, skin: Record<string, string> = {}; for (const [k, v] of Object.entries(sk)) if (/^[a-zA-Z]{1,16}$/.test(k) && Object.keys(skin).length < 16) skin[k] = txt(v); if (!skin.acc || !skin.cor || !skin.traco) invalida('estrutura', 'aparência');
  const id = txt(o.id); if (!id) invalida('estrutura', 'sem id'); if (modo === 'campanha' && !o.fase || modo === 'dia' && !o.dia || modo === 'infinito' && !o.semente) invalida('estrutura', 'sem pista');
  return { id, quando: num(o.quando, 0, 1e14), modo, pista: txt(o.pista), fisica: num(o.fisica, 1, 1e6), ...talvez('fase'), ...talvez('dia'), ...talvez('extra'), ...talvez('semente'), ...talvez('repete'), ...talvez('rota'), aula: o.aula === true, passos: num(o.passos, 1, LIMITE.passos), skin: skin as unknown as Skin,
    r: { fim, pontos: num(r.pontos), tempo: num(r.tempo, 0, 1e5), precisao: r.precisao === null ? null : num(r.precisao, 0, 100), notas: (r.notas as unknown[]).map(v => num(v)), erros: num(r.erros), combo: num(r.combo), metros: num(r.metros), pct: num(r.pct, 0, 100) } };
}
