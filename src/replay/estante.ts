import { armazem, type Armazem, type Ficha } from './armazem';
import { maisLonge, melhorPontos, melhorTempo } from './comparacao';
import { desempacota, empacota, type Corrida, type Meta } from './formato';
import { edicaoDe } from '../infinito/edicoes';
import { mesmaPista, novoId } from './identidade';
// As corridas de um jogo salvo: o que fica, o que sai e por quê. A regra é uma conta só, sem banco e sem tela, para poder ser testada.
export const ULTIMAS = 5, FAVORITAS = 20, DIAS = 14, TETO = 5 * 1024 * 1024; // bytes por jogo salvo
export type Papel = 'tempo' | 'pontos' | 'distancia' | 'classico' | 'dia' | 'ultima' | 'favorita' | 'pista';
// O que cada corrida é: vazio = pode sair
export function papeis(l: readonly Ficha[]): Map<string, Papel[]> {
  const o = new Map<string, Papel[]>(l.map(f => [f.id, []])), da = (m: Meta | null, p: Papel) => { if (m && !o.get(m.id)!.includes(p)) o.get(m.id)!.push(p); }, M = l.map(f => f.meta), grupos: Meta[][] = [];
  for (const m of M) { const g = grupos.find(q => mesmaPista(q[0], m)); if (g) g.push(m); else grupos.push([m]); }
  for (const g of grupos.filter(g => g[0].modo === 'campanha')) { da(melhorTempo(g), 'tempo'); da(melhorPontos(g), 'pontos'); }
  const dias = [...new Set(M.filter(m => m.modo === 'dia').map(m => m.dia!))].sort().slice(-DIAS); for (const g of grupos.filter(g => g[0].modo === 'dia' && dias.includes(g[0].dia!))) { da(melhorTempo(g), 'tempo'); da(melhorPontos(g) ?? maisLonge(g), 'dia'); }
  for (const e of new Set(M.filter(m => m.modo === 'infinito').map(m => edicaoDe(m.pista)))) { const inf = M.filter(m => m.modo === 'infinito' && edicaoDe(m.pista) === e), rec = maisLonge(inf.filter(m => !m.repete)); da(rec, e === 1 ? 'classico' : 'distancia'); if (rec) da(maisLonge(inf.filter(m => m.id !== rec.id && mesmaPista(m, rec))), 'pista'); } // cada edição do modo sem fim guarda o próprio recorde. E: // a melhor tentativa de bater o recorde na mesma pista também fica
  for (const m of [...M].sort((a, b) => b.quando - a.quando).slice(0, ULTIMAS)) da(m, 'ultima'); for (const f of l) if (f.favorita) da(f.meta, 'favorita'); return o;
}
// Quem sai para caber: primeiro quem não é nada; se ainda passar do teto, as mais antigas entre as que são só "últimas", depois as marcas dos dias. Recorde e favorita nunca saem sozinhos
export function poda(l: readonly Ficha[], teto = TETO): string[] {
  const p = papeis(l), sai = l.filter(f => !p.get(f.id)!.length).map(f => f.id); let n = l.reduce((a, f) => a + (sai.includes(f.id) ? 0 : f.bytes), 0);
  for (const so of [['ultima', 'pista'], ['ultima', 'pista', 'dia', 'tempo']] as Papel[][]) for (const f of [...l].sort((a, b) => a.meta.quando - b.meta.quando)) { if (n <= teto) return sai; if (sai.includes(f.id) || !p.get(f.id)!.every(q => so.includes(q)) || (f.meta.modo !== 'dia' && p.get(f.id)!.includes('tempo'))) continue; sai.push(f.id); n -= f.bytes; } return sai;
}
interface Dono { corridas?: { id: string } }
export class Estante {
  fichas: Ficha[] = []; private caderno = ''; private a: Armazem | null = null; private vez: Promise<unknown> = Promise.resolve(); erro = ''; private lidas = new Map<string, Corrida>();
  // prefixo separa coleções do mesmo jogo salvo: as próprias corridas e os duelos recebidos, cada uma com a sua regra de poda
  constructor(private abre: () => Promise<Armazem> = armazem, private prefixo = '', private regra: (l: readonly Ficha[]) => string[] = poda) {}
  get guarda() { return this.a?.guarda ?? true; } get bytes() { return this.fichas.reduce((n, f) => n + f.bytes, 0); } papeis() { return papeis(this.fichas); }
  private fila<T>(f: () => Promise<T>): Promise<T | null> { const r = this.vez.then(f).catch(e => { this.erro = String((e as Error)?.name ?? e); console.error('corridas', e); return null; }); this.vez = r; return r; } // uma operação por vez, e nenhuma falha chega ao jogo
  // Troca de jogo salvo. O que é de um nunca aparece no outro
  entra(s: Dono | null): Promise<unknown> { const c = s?.corridas ? this.prefixo + s.corridas.id : ''; if (c === this.caderno && this.a) return this.vez; this.caderno = c; this.fichas = []; this.lidas.clear(); return this.fila(async () => { this.a ??= await this.abre(); if (!c) return; const l = await this.a.lista(c); if (this.caderno === c) this.fichas = [...l, ...this.fichas.filter(f => !l.some(q => q.id === f.id))]; }); }
  // Guarda e faz a poda. O dono ganha um número de caderno na primeira vez; quem chama grava o jogo salvo
  poe(s: Dono, c: Corrida, bytes?: Uint8Array): Promise<unknown> { s.corridas ??= { id: novoId() }; const caderno = this.prefixo + s.corridas.id; if (caderno !== this.caderno) void this.entra(s); let b: Uint8Array; try { b = bytes ?? empacota(c); } catch (e) { this.erro = String(e); return Promise.resolve(); } const f: Ficha = { id: c.meta.id, caderno, meta: c.meta, bytes: b.length, favorita: false };
    this.fichas = this.fichas.filter(q => q.id !== f.id); this.fichas.push(f); return this.fila(async () => { this.a ??= await this.abre(); const sai = this.caderno === caderno ? this.regra(this.fichas) : []; if (sai.includes(f.id)) { this.fichas = this.fichas.filter(q => !sai.includes(q.id)); await this.a.tira(sai); return; }
      try { await this.a.poe(f, b); } catch (e) { this.fichas = this.fichas.filter(q => q.id !== f.id); throw e; } if (sai.length) { this.fichas = this.fichas.filter(q => !sai.includes(q.id)); await this.a.tira(sai); } }); }
  le(id: string): Promise<Corrida | null> { const j = this.lidas.get(id); if (j) return Promise.resolve(j); return this.fila(async () => { const b = await this.a!.le(id); if (!b) return null; const c = desempacota(b); if (this.lidas.size > 3) this.lidas.clear(); this.lidas.set(id, c); return c; }); }
  cru(id: string): Promise<Uint8Array | null> { return this.fila(() => this.a!.le(id)); } // os bytes como chegaram, para quem tem outro jeito de ler
  exclui(id: string) { this.fichas = this.fichas.filter(f => f.id !== id); this.lidas.delete(id); return this.fila(async () => { await this.a!.tira([id]); }); }
  favorita(id: string): boolean { const f = this.fichas.find(q => q.id === id); if (!f || (!f.favorita && this.fichas.filter(q => q.favorita).length >= FAVORITAS)) return false; f.favorita = !f.favorita; void this.fila(async () => { await this.a!.marca({ ...f }); }); return true; }
  // O jogador apagou o jogo salvo: as corridas dele vão junto
  esquece(s: Dono | null) { const c = s?.corridas && this.prefixo + s.corridas.id; if (!c) return Promise.resolve(null); if (c === this.caderno) { this.fichas = []; this.lidas.clear(); } return this.fila(async () => { this.a ??= await this.abre(); await this.a.tira((await this.a.lista(c)).map(f => f.id)); }); }
}
