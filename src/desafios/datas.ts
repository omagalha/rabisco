// Política de datas, num lugar só. O dia é o do calendário do aparelho: vira à meia-noite de onde o jogador está. A semana começa na segunda.
// Uma data é sempre o texto AAAA-MM-DD, que se compara e se guarda sem fuso. Contas de dias passam pelo meio-dia: horário de verão não come nem dobra um dia.
export type Dia = string;
const dois = (n: number) => String(n).padStart(2, '0');
export const diaDe = (t: number | Date): Dia => { const d = new Date(t); return `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`; };
export const partes = (d: Dia) => d.split('-').map(Number) as [ano: number, mes: number, dia: number];
export const ehDia = (v: unknown): v is Dia => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && (([a, m, d]) => { const q = new Date(a, m - 1, d, 12); return q.getMonth() === m - 1 && q.getDate() === d; })(partes(v));
export const mais = (d: Dia, n: number): Dia => { const [a, m, q] = partes(d); return diaDe(new Date(a, m - 1, q + n, 12)); };
export const entre = (a: Dia, b: Dia) => { const u = (d: Dia) => { const [y, m, q] = partes(d); return Date.UTC(y, m - 1, q) / 864e5; }; return u(b) - u(a); }; // quantos dias de a até b
export const semanaEm = (d: Dia) => { const [a, m, q] = partes(d); return (new Date(a, m - 1, q, 12).getDay() + 6) % 7; }; // 0 = segunda
export const segunda = (d: Dia): Dia => mais(d, -semanaEm(d));
// Relógio que andou para trás. Até dois dias (fuso, viagem, acerto): continua valendo o dia mais novo já visto, e nada é sorteado de novo.
// Mais que isso, o relógio estava errado antes: aceita a data de agora, para ninguém ficar preso no futuro. O que já foi ganho não se repete, porque cada prêmio tem a data na chave.
export const TOLERA = 2;
export function diaCorrente(visto: Dia | undefined, agora: number): Dia { const h = diaDe(agora); if (!visto || h >= visto) return h; return entre(h, visto) <= TOLERA ? visto : h; }
export function ateMeiaNoite(dia: Dia, agora: number) { const [a, m, d] = partes(dia); return Math.max(0, new Date(a, m - 1, d + 1).getTime() - agora); }
export function falta(ms: number) { const m = Math.ceil(ms / 6e4), h = Math.floor(m / 60); return h >= 48 ? `${Math.floor(h / 24)} dias` : h >= 1 ? `${h} h` : `${Math.max(1, m)} min`; }
export const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'], SEMANA = ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo'];
export const curta = (d: Dia) => { const [, m, q] = partes(d); return `${dois(q)}/${dois(m)}`; };
