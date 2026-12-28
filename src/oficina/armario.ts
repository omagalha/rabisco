import type { Corrida } from '../replay/formato';
import type { Pista } from '../level';
import { empacota, desempacota } from '../replay/formato';
import { leProjeto } from './formato';
import { LIMITES, type Projeto } from './modelo';
// Onde as pistas ficam: um banco do navegador só da Oficina, longe do jogo salvo e das corridas. Se ele falhar, o progresso não sente.
// Além dele há o rascunho: uma cópia escrita na hora, a cada mudança. Fechou no meio, acabou a bateria: a pista volta como estava
export interface Gravada { id: string; pista: string; revisao: number; quando: number; venceu: boolean; bytes: Uint8Array; retrato: Pista; tempo: number; pontos: number; pct: number } // retrato: a pista como era naquela corrida. Mudou a pista, a gravação continua valendo para a revisão dela
interface Guardada { id: string; mudada: number; dado: unknown }
const POR_PISTA = 6, RASCUNHO = 'rabisco.oficina.rascunho', pede = <T>(r: IDBRequest<T>) => new Promise<T>((ok, no) => { r.onsuccess = () => { ok(r.result); }; r.onerror = () => { no(r.error); }; }), fecha = (t: IDBTransaction) => new Promise<void>((ok, no) => { t.oncomplete = () => { ok(); }; t.onerror = t.onabort = () => { no(t.error); }; });
export class Armario {
  pistas: Projeto[] = []; ilegiveis = 0; guarda = false; falhou = false; recuperada = ''; private db: IDBDatabase | null = null; private mem = new Map<string, Gravada>(); // ilegiveis: pistas que não abriram. Ficam no banco, intocadas
  async abre() {
    this.db = await new Promise<IDBDatabase | null>(ok => { try { const r = indexedDB.open('rabisco-oficina', 1), desiste = setTimeout(() => { ok(null); }, 4000); r.onupgradeneeded = () => { r.result.createObjectStore('pistas', { keyPath: 'id' }); r.result.createObjectStore('corridas', { keyPath: 'id' }).createIndex('pista', 'pista'); }; r.onsuccess = () => { clearTimeout(desiste); r.result.onversionchange = () => { r.result.close(); this.db = null; }; ok(r.result); }; r.onerror = r.onblocked = () => { clearTimeout(desiste); ok(null); }; } catch { ok(null); } });
    this.guarda = !!this.db; this.pistas = []; this.ilegiveis = 0; if (this.db) for (const g of await pede(this.db.transaction('pistas').objectStore('pistas').getAll() as IDBRequest<Guardada[]>).catch(() => [])) { try { this.pistas.push(leProjeto(g.dado)); } catch (e) { this.ilegiveis++; console.error('pista guardada', e); } }
    const r = this.leRascunho(); if (r) { const i = this.pistas.findIndex(p => p.id === r.id); if (i < 0 || this.pistas[i].mudada < r.mudada) { if (i < 0) this.pistas.push(r); else this.pistas[i] = r; this.recuperada = r.id; await this.poe(r); } else this.limpaRascunho(); } this.ordena();
  }
  private ordena() { this.pistas.sort((a, b) => b.mudada - a.mudada); }
  tem = (id: string) => this.pistas.some(p => p.id === id); get cheio() { return this.pistas.length + this.ilegiveis >= LIMITES.pistas; }
  async poe(P: Projeto): Promise<boolean> {
    const i = this.pistas.findIndex(p => p.id === P.id); if (i < 0) this.pistas.push(P); else this.pistas[i] = P; this.ordena(); if (!this.db) return false;
    try { const t = this.db.transaction('pistas', 'readwrite'); t.objectStore('pistas').put({ id: P.id, mudada: P.mudada, dado: JSON.parse(JSON.stringify(P)) } satisfies Guardada); await fecha(t); this.falhou = false; const r = this.leRascunho(); if (r?.id === P.id && r.mudada <= P.mudada) this.limpaRascunho(); return true; } catch (e) { this.falhou = true; console.error('oficina: não guardou', e); return false; }
  }
  async tira(id: string) { this.pistas = this.pistas.filter(p => p.id !== id); if (this.leRascunho()?.id === id) this.limpaRascunho(); for (const [k, g] of this.mem) if (g.pista === id) this.mem.delete(k); if (!this.db) return; const l = await this.corridas(id), t = this.db.transaction(['pistas', 'corridas'], 'readwrite'); t.objectStore('pistas').delete(id); for (const g of l) t.objectStore('corridas').delete(g.id); await fecha(t); }
  // Rascunho: na hora, sem esperar o banco. Devolve falso quando o aparelho não deixa
  rascunha(P: Projeto): boolean { try { localStorage.setItem(RASCUNHO, JSON.stringify(P)); return true; } catch { return false; } }
  private leRascunho(): Projeto | null { try { const t = localStorage.getItem(RASCUNHO); return t ? leProjeto(JSON.parse(t)) : null; } catch { return null; } }
  limpaRascunho() { try { localStorage.removeItem(RASCUNHO); } catch { /* sem armazenamento */ } }
  // Corridas de teste gravadas: as últimas de cada pista, e a melhor vitória nunca sai
  async corridas(pista: string): Promise<Gravada[]> { const l = this.db ? await pede(this.db.transaction('corridas').objectStore('corridas').index('pista').getAll(pista) as IDBRequest<Gravada[]>).catch(() => []) : [...this.mem.values()].filter(g => g.pista === pista); return l.sort((a, b) => b.quando - a.quando); }
  async poeCorrida(P: Projeto, revisao: number, retrato: Pista, c: Corrida) {
    const g: Gravada = { id: c.meta.id, pista: P.id, revisao, quando: c.meta.quando, venceu: c.meta.r.fim === 'win', bytes: empacota(c), retrato: structuredClone(retrato), tempo: c.meta.r.tempo, pontos: c.meta.r.pontos, pct: c.meta.r.pct }; if (!this.db) this.mem.set(g.id, g); else { const t = this.db.transaction('corridas', 'readwrite'); t.objectStore('corridas').put(g); await fecha(t); }
    const l = await this.corridas(P.id), melhor = l.filter(q => q.venceu).sort((a, b) => b.pontos - a.pontos)[0], sobra = l.slice(POR_PISTA).filter(q => q !== melhor); if (sobra.length) { if (!this.db) for (const q of sobra) this.mem.delete(q.id); else { const t = this.db.transaction('corridas', 'readwrite'); for (const q of sobra) t.objectStore('corridas').delete(q.id); await fecha(t); } }
  }
  le = (g: Gravada): Corrida => desempacota(g.bytes);
}
export const leAutor = () => { try { return localStorage.getItem('rabisco.oficina.autor') ?? ''; } catch { return ''; } }, guardaAutor = (s: string) => { try { localStorage.setItem('rabisco.oficina.autor', s); } catch { /* sem armazenamento */ } };
