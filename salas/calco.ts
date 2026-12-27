// O código do jogo espera um navegador. Aqui não há tela, som nem armazenamento: estas peças vazias bastam para a física
const w = globalThis as unknown as Record<string, unknown>, nada = () => {}, G = new Map<string, string>();
w.window ??= w; w.location ??= { search: '', hash: '' }; w.addEventListener ??= nada; w.matchMedia ??= () => ({ matches: false }); w.document ??= { addEventListener: nada, createElement: () => ({ getContext: () => null, style: {} }) };
try { Object.defineProperty(w, 'localStorage', { configurable: true, value: { getItem: (k: string) => G.get(k) ?? null, setItem: (k: string, v: string) => { G.set(k, String(v)); }, removeItem: (k: string) => { G.delete(k); } } }); } catch { /* já existe */ }
