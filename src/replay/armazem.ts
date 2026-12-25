import type { Meta } from './formato';
// Onde as corridas ficam: um banco do navegador, separado do jogo salvo. Se ele encher, falhar ou for apagado, o progresso não sente.
export interface Ficha { id: string; caderno: string; meta: Meta; bytes: number; favorita: boolean } // caderno = de qual dos três jogos salvos
export interface Armazem { lista(caderno: string): Promise<Ficha[]>; le(id: string): Promise<Uint8Array | null>; poe(f: Ficha, b: Uint8Array): Promise<void>; marca(f: Ficha): Promise<void>; tira(ids: readonly string[]): Promise<void>; readonly guarda: boolean } // guarda = sobrevive a fechar o jogo
const pede = <T>(r: IDBRequest<T>) => new Promise<T>((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const fecha = (t: IDBTransaction) => new Promise<void>((ok, no) => { t.oncomplete = () => ok(); t.onerror = t.onabort = () => no(t.error); });
class Banco implements Armazem {
  readonly guarda = true; constructor(private db: IDBDatabase) {}
  async lista(c: string) { return pede(this.db.transaction('fichas').objectStore('fichas').index('caderno').getAll(c) as IDBRequest<Ficha[]>); }
  async le(id: string) { const b = await pede(this.db.transaction('corridas').objectStore('corridas').get(id) as IDBRequest<Uint8Array | undefined>); return b ? new Uint8Array(b) : null; }
  async poe(f: Ficha, b: Uint8Array) { const t = this.db.transaction(['fichas', 'corridas'], 'readwrite'); t.objectStore('fichas').put(f); t.objectStore('corridas').put(b, f.id); await fecha(t); } // as duas coisas ou nenhuma
  async marca(f: Ficha) { const t = this.db.transaction('fichas', 'readwrite'); t.objectStore('fichas').put(f); await fecha(t); }
  async tira(ids: readonly string[]) { if (!ids.length) return; const t = this.db.transaction(['fichas', 'corridas'], 'readwrite'); for (const i of ids) { t.objectStore('fichas').delete(i); t.objectStore('corridas').delete(i); } await fecha(t); }
}
export class Memoria implements Armazem { // navegação privada ou aparelho sem banco: vale até fechar
  readonly guarda = false; private f = new Map<string, Ficha>(); private b = new Map<string, Uint8Array>();
  async lista(c: string) { return [...this.f.values()].filter(q => q.caderno === c).map(q => ({ ...q })); } async le(id: string) { return this.b.get(id) ?? null; } async poe(f: Ficha, b: Uint8Array) { this.f.set(f.id, { ...f }); this.b.set(f.id, b); } async marca(f: Ficha) { this.f.set(f.id, { ...f }); } async tira(ids: readonly string[]) { for (const i of ids) { this.f.delete(i); this.b.delete(i); } }
}
let aberto: Promise<Armazem> | null = null;
export const armazem = () => aberto ??= new Promise<Armazem>(ok => {
  try { const r = indexedDB.open('rabisco-corridas', 1), desiste = setTimeout(() => ok(new Memoria()), 4000); r.onupgradeneeded = () => { const d = r.result; d.createObjectStore('fichas', { keyPath: 'id' }).createIndex('caderno', 'caderno'); d.createObjectStore('corridas'); };
    r.onsuccess = () => { clearTimeout(desiste); r.result.onversionchange = () => r.result.close(); ok(new Banco(r.result)); }; r.onerror = r.onblocked = () => { clearTimeout(desiste); ok(new Memoria()); }; } catch { ok(new Memoria()); }
});
