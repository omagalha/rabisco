// Nível = quanto o jogador já correu, treinou e venceu. Só aparência e título: nada aqui chega à física, à borracha ou à pontuação.
export const NIVEL_MAX = 100; // para passar disso basta subir o número e dar um título à faixa nova; o XP além do último nível continua guardado
export const TITULOS: readonly (readonly [ate: number, nome: string])[] = [[5, 'Primeiro Traço'], [10, 'Rabiscador'], [20, 'Explorador de Páginas'], [30, 'Corredor de Grafite'], [40, 'Mestre das Margens'], [50, 'Especialista em Flow'], [60, 'Artista do Movimento'], [70, 'Lenda do Caderno'], [80, 'Traço Imparável'], [90, 'Fora das Linhas'], [99, 'Mestre do Rabisco'], [100, 'O Inapagável']];
// XP para ir do nível n ao seguinte. Cada degrau é um pouco maior que o anterior, sem salto
export const custo = (n: number) => 300 + 75 * (n - 1);
const SOMA: number[] = [0, 0]; for (let n = 1; n < NIVEL_MAX; n++) SOMA[n + 1] = SOMA[n] + custo(n); // SOMA[n] = XP total com que se chega ao nível n
export const xpDoNivel = (n: number) => SOMA[Math.max(1, Math.min(NIVEL_MAX, n))];
export const titulo = (n: number) => (TITULOS.find(t => n <= t[0]) ?? TITULOS[TITULOS.length - 1])[1];
export interface Nivel { nivel: number; titulo: string; tem: number; precisa: number; parte: number } // tem e precisa: XP dentro deste nível. No último, precisa é 0
export function nivelDe(xp: number): Nivel {
  let n = 1; while (n < NIVEL_MAX && xp >= SOMA[n + 1]) n++; const tem = Math.max(0, xp - SOMA[n]), precisa = n < NIVEL_MAX ? custo(n) : 0;
  return { nivel: n, titulo: titulo(n), tem, precisa, parte: precisa ? tem / precisa : 1 };
}
