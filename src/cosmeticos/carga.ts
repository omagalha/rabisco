// Quanto efeito desenhar: 0 = tudo (Alto), 1 = menos (Médio), 2 = o essencial (Baixo, "menos efeitos", ou Auto com o aparelho sofrendo).
// Vale só para rastro, aura e comemoração. Personagem, lenço e acessórios são a aparência de quem joga: iguais em qualquer nível.
export type Carga = 0 | 1 | 2;
export const cargaDe = (nivel: number, alivio: number, calmo: boolean): Carga => Math.max(0, Math.min(2, calmo ? 2 : nivel + alivio)) as Carga;
export const por = (c: Carga, alto: number, medio: number, baixo: number) => c === 0 ? alto : c === 1 ? medio : baixo;
