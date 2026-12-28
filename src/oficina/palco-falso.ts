// O motor fala com a janela do navegador ao abrir (som, ajustes). No operário da prova não há janela: aqui ficam as peças de mentira. Precisa ser o primeiro a carregar
const w = globalThis as unknown as Record<string, unknown>, nada = () => undefined, m = new Map<string, string>();
w.window ??= w; w.localStorage ??= { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); }, removeItem: (k: string) => { m.delete(k); } };
w.matchMedia ??= () => ({ matches: false, addEventListener: nada }); w.Image ??= class {}; w.document ??= { addEventListener: nada, hidden: false, fonts: { load: () => Promise.resolve([]) }, createElement: () => ({ getContext: () => null, style: {} }) };
export {};
