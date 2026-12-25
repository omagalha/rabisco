import { diaDe, mais, partes, type Dia } from './datas';
import type { Desafio } from './tipos';
// Eventos sazonais. Um evento é só dado: quando, com que cara e com quais desafios. Nada aqui altera fases, física ou recordes.
// pronto: true liga para todos os jogadores no período. Sem isso, só abre no ambiente de testes (?evento=id).
export type Enfeite = 'neve' | 'fogos' | 'serpentina' | 'ovos' | 'morcegos' | 'bandeirinhas' | 'balões';
export interface Evento {
  id: string; nome: string; frase: string; quando: (ano: number) => readonly [de: Dia, ate: Dia]; // ate entra na conta. Um período pode atravessar o ano
  tinta: string; papel: string; enfeite: Enfeite; pronto?: boolean; desafios?: readonly Desafio[];
  corrida?: string;                      // muda a semente da Corrida do Dia no período: percurso especial, igual para todos
  figurinhas?: readonly string[];        // IDs de conquistas temáticas, quando existirem
  premio?: string;                       // chave na tabela de recompensas da etapa 20
}
const d = (a: number, m: number, q: number) => diaDe(new Date(a, m - 1, q, 12));
// Domingo de Páscoa (algoritmo gregoriano); o Carnaval é contado a partir dele
export function pascoa(a: number): Dia { const g = a % 19, c = Math.floor(a / 100), h = (c - Math.floor(c / 4) - Math.floor((8 * c + 13) / 25) + 19 * g + 15) % 30, i = h - Math.floor(h / 28) * (1 - Math.floor(29 / (h + 1)) * Math.floor((21 - g) / 11)), j = (a + Math.floor(a / 4) + i + 2 - c + Math.floor(c / 4)) % 7, l = i - j, m = 3 + Math.floor((l + 40) / 44); return d(a, m, l + 28 - 31 * Math.floor(m / 4)); }
const E = (id: string, grupo: string, dif: 1 | 2 | 3, texto: string, meta: number, tipo: 'soma' | 'corrida', medir: Desafio['medir'], unidade?: 'm' | 's'): Desafio => ({ id: 'e-' + id, grupo, dif, texto, meta, tipo, medir, unidade });
export const EVENTOS: readonly Evento[] = [
  { id: 'ano-novo', nome: 'Virada de Página', frase: 'O caderno velho acabou. Tem um novo em branco.', quando: a => [d(a, 12, 30), d(a + 1, 1, 6)], tinta: '#7a3fbf', papel: '#2a2747', enfeite: 'fogos', pronto: true, corrida: 'virada', premio: 'evento-ano-novo', desafios: [
    E('virada-mortais', 'mortal', 1, 'Dê 12 mortais, um por badalada', 12, 'soma', q => q.manobras.flip ?? 0), E('virada-metros', 'distancia', 2, 'Corra 2 km para entrar no ano novo', 2000, 'soma', q => q.metros, 'm'),
    E('virada-corrida', 'dia', 2, 'Termine uma Corrida do Dia da Virada', 1, 'soma', q => +(q.modo === 'dia' && q.concluiu)), E('virada-fogos', 'perfeitos', 3, 'Solte 60 PERFEITOS no céu', 60, 'soma', q => q.perfeitos) ] },
  // Só o período e a identidade: falta criar desafios e desenhar os enfeites antes de ligar
  { id: 'natal', nome: 'Natal Rabiscado', frase: 'Alguém desenhou neve no Brasil.', quando: a => [d(a, 12, 15), d(a, 12, 26)], tinta: '#2f8a48', papel: '#17364a', enfeite: 'neve' },
  { id: 'carnaval', nome: 'Folia de Tinta', frase: 'Serpentina também é linha.', quando: a => [mais(pascoa(a), -51), mais(pascoa(a), -46)], tinta: '#d6327f', papel: '#fff0c8', enfeite: 'serpentina' },
  { id: 'pascoa', nome: 'Caça aos Rabiscos', frase: 'Tem ovo escondido na margem.', quando: a => [mais(pascoa(a), -7), mais(pascoa(a), 1)], tinta: '#7a5a2a', papel: '#e8f3df', enfeite: 'ovos' },
  { id: 'junina', nome: 'Arraiá do Caderno', frase: 'Olha a borracha! É mentira!', quando: a => [d(a, 6, 12), d(a, 6, 30)], tinta: '#c2571a', papel: '#24324f', enfeite: 'bandeirinhas' },
  { id: 'halloween', nome: 'Noite do Nanquim', frase: 'A tinta anda sozinha.', quando: a => [d(a, 10, 24), d(a, 11, 1)], tinta: '#c65a10', papel: '#241d33', enfeite: 'morcegos' },
];
export const eventoDe = (id: string) => EVENTOS.find(e => e.id === id);
// Período que contém o dia, ou null. Olha também o ano anterior: a virada começa em dezembro e termina em janeiro
export function periodo(e: Evento, dia: Dia): readonly [Dia, Dia] | null { const a = partes(dia)[0]; for (const y of [a - 1, a]) { const p = e.quando(y); if (dia >= p[0] && dia <= p[1]) return p; } return null; }
export const EVENTO_TESTE = { id: '' }; // preenchido por ?evento=id
export interface Vigente { evento: Evento; de: Dia; ate: Dia; chave: string } // chave: o mesmo evento em outro ano é outro evento
export function vigente(dia: Dia): Vigente | null {
  const t = eventoDe(EVENTO_TESTE.id); if (t) { const p = periodo(t, dia) ?? [dia, mais(dia, 6)] as const; return { evento: t, de: p[0], ate: p[1], chave: `${t.id}-teste` }; }
  for (const e of EVENTOS) if (e.pronto) { const p = periodo(e, dia); if (p) return { evento: e, de: p[0], ate: p[1], chave: `${e.id}-${p[0].slice(0, 4)}` }; } return null;
}
export const validaEventos = () => EVENTOS.flatMap(e => { const r: string[] = []; for (let a = 2026; a < 2040; a++) { const [x, y] = e.quando(a); if (x > y) r.push(`${e.id} ${a}: termina antes de começar`); } if (e.pronto && !e.desafios?.length) r.push(`${e.id}: ligado sem desafios`); if (!/^[a-z-]+$/.test(e.id)) r.push(`${e.id}: ID inválido`); return r; });
