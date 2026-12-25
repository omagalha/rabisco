import type { Skin } from '../skins';
// Os desenhos dos cosméticos só baixam para quem usa ou abre a Papelaria. Enquanto não chegam (ou sem rede), o personagem aparece como sempre foi.
type Desenho = typeof import('./desenho'); export const pintor: { d: Desenho | null } = { d: null }; let pedido: Promise<boolean> | null = null;
export const trazPintor = (): Promise<boolean> => pedido ??= import('./desenho').then(d => { pintor.d = d; return true; }, () => { pedido = null; return false; });
export const enfeitado = (s: Skin) => !!(s.lenco || s.rastro || s.flow || s.vitoria || s.cabeca || s.rosto || s.costas || s.tronco);
