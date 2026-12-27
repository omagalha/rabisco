import { LIGADA } from '../conta';
// Onde fica o servidor das salas. Vazio: o multiplayer não existe nesta versão do jogo. "aqui": o mesmo computador que entregou a página (o teste em casa).
const E = import.meta.env.VITE_SALAS_URL as string | undefined; export const SERVIDOR = E === 'aqui' ? location.origin : E ?? '';
export const ABERTO = LIGADA && (!!SERVIDOR || __PREVIA__); // na prévia da Vercel, sem servidor, o menu abre e explica
// Convite: #sala=ABC234
export const leCodigo = (t: string) => { const m = /(?:^|sala=|[^A-Z0-9])([BCDFGHJKLMNPQRSTVWXZ2-9]{6})(?![A-Z0-9])/i.exec(t.trim()); return m ? m[1].toUpperCase() : null; };
export const convite = (hash: string) => /^#sala=/.test(hash) ? leCodigo(hash.slice(1)) : null;
