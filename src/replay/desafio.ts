import { Game, STEP } from '../game';
import type { Pista } from '../level';
import { precisao } from '../medidas';
import { confere, CorridaInvalida, Escreve, GESTOS, invalida, Le, LIMITE, soma, type Corrida, type Gesto, type Meta, type ModoGravado, type Resumo } from './formato';
import { Gravador } from './gravador';
import type { Tipo } from './comparacao';
// Desafio: uma corrida que cabe num link. Vão só os gestos e o resultado declarado. Quem recebe refaz a corrida e confere: se não der o mesmo resultado, não entra.
// Tem versão própria, separada da dos replays: link antigo continua abrindo enquanto houver conversão.
export const DESAFIO = 1, MAX_LINK = 2000, MAX_CODIGO = 60000; // letras. Acima do primeiro, vai como arquivo; acima do segundo, nem se tenta ler
export interface Desafio { meta: Meta; gestos: [number, Gesto][]; vale: Tipo }
const MODOS: readonly ModoGravado[] = ['campanha', 'infinito', 'dia'], FINS: readonly Resumo['fim'][] = ['win', 'caught', 'fell', 'parou'], MARCA = [82, 68]; // "RD"
const b64 = (b: Uint8Array) => { let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const de64 = (s: string) => { try { return Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)); } catch { return invalida('tamanho'); } };
export function codifica(c: Pick<Corrida, 'meta' | 'gestos'>, vale: Tipo): string {
  const e = new Escreve(), m = confere(c.meta), r = m.r, t = (s: string) => { e.num(s.length); for (const q of s) e.byte(q.charCodeAt(0)); }; e.byte(MODOS.indexOf(m.modo) | (m.aula ? 4 : 0) | (vale === 'pontos' ? 8 : 0)); e.num(m.fisica); t(m.pista); if (m.modo === 'dia') { t(m.dia!); t(m.extra ?? ''); } else t(m.modo === 'campanha' ? m.fase! : m.semente!);
  t(m.id); e.num(Math.floor(m.quando / 1000)); const S = Object.entries(m.skin).filter(([, v]) => typeof v === 'string'); e.num(S.length); for (const [k, v] of S) { t(k); t(v as string); }
  for (const v of [m.passos, FINS.indexOf(r.fim), r.pontos, r.erros, r.combo, ...r.notas, r.metros, r.pct, r.precisao === null ? 0 : r.precisao + 1]) e.num(v); let a = 0; e.num(c.gestos.length); for (const [p, g] of c.gestos) { e.num((p - a) * 8 + GESTOS.indexOf(g)); a = p; }
  const corpo = e.fim, o = new Uint8Array(7 + corpo.length); o.set(MARCA); o[2] = DESAFIO; new DataView(o.buffer).setUint32(3, soma(corpo)); o.set(corpo, 7); return b64(o);
}
// Aceita o link inteiro, a mensagem com o link no meio ou só o código
export const acha = (s: string): string | null => { if (s.length > MAX_CODIGO + 2000) return null; const q = /desafio=([\w-]{40,})/.exec(s) ?? /(?:^|\s)(UkQ[\w-]{40,})(?:\s|$)/.exec(s); return q ? q[1] : null; };
export function decodifica(s: string): Desafio {
  if (s.length < 40 || s.length > MAX_CODIGO) invalida('tamanho'); const b = de64(s); if (b.length < 20 || MARCA.some((v, i) => b[i] !== v)) invalida('marca'); if (b[2] !== DESAFIO) invalida('futuro'); const corpo = b.slice(7); if (new DataView(b.buffer, b.byteOffset).getUint32(3) !== soma(corpo)) invalida('integridade');
  const l = new Le(corpo), t = () => { const n = l.num(); if (n > LIMITE.texto) invalida('estrutura', 'texto'); return String.fromCharCode(...l.fatia(n)); }, k = l.byte(), modo = MODOS[k & 3] ?? invalida('estrutura', 'modo'), fisica = l.num(), pista = t(), a = t(), extra = modo === 'dia' ? t() : ''; const id = t(), quando = l.num() * 1000, ns = l.num(), skin: Record<string, string> = {}; if (ns > 16) invalida('estrutura', 'aparência'); for (let i = 0; i < ns; i++) { const c = t(); skin[c] = t(); }
  const [passos, f, pontos, erros, combo, n0, n1, n2, n3, metros, pct, pr] = Array.from({ length: 12 }, () => l.num()), n = l.num(); if (n > LIMITE.gestos) invalida('estrutura', 'gestos demais'); const gestos: Desafio['gestos'] = []; for (let i = 0, p = 0; i < n; i++) { const v = l.num(), g = GESTOS[v % 8]; p += Math.floor(v / 8); if (!g || p > passos) invalida('estrutura', 'gesto fora da corrida'); gestos.push([p, g]); } if (l.sobra) invalida('estrutura', 'sobrou pedaço');
  return { vale: k & 8 ? 'pontos' : 'tempo', gestos, meta: confere({ id, quando, modo, pista, fisica, aula: !!(k & 4), passos, skin, ...(modo === 'campanha' ? { fase: a } : modo === 'dia' ? { dia: a, ...(extra ? { extra } : {}) } : { semente: a }), r: { fim: FINS[f], pontos, tempo: passos * STEP, precisao: pr ? pr - 1 : null, notas: [n0, n1, n2, n3], erros, combo, metros, pct } }) };
}
// Corre de novo, com os gestos recebidos, e grava a trilha que o link não trouxe. O resultado que vale é o que sair daqui, e ele tem que bater com o declarado
export async function refaz(d: Desafio, pista: () => Pista, andou: (u: number) => void = () => {}): Promise<Corrida> {
  const { meta: m, gestos } = d; let gr: Gravador | null = null; const g = new Game(false, m.aula, pista(), a => gr?.ato(a)); g.cala(); gr = new Gravador(g); let i = 0, t = performance.now();
  while (g.passos < m.passos && !g.over) { while (i < gestos.length && gestos[i][0] <= g.passos) { const q = gestos[i++][1]; if (q === 'retoma') g.retoma(); else if (q === 'sem-aula') g.semAula(); else g.swipe(q); } g.update(STEP); if (!(g.passos % 240)) { g.limpa(); if (performance.now() - t > 10) { andou(g.passos / m.passos); await new Promise(f => setTimeout(f, 0)); t = performance.now(); } } }
  const r = m.r, fim = g.over || 'parou', metros = Math.max(0, Math.floor((g.infinito ? g.percorrido : Math.min(g.p.x, g.level.end)) / 60)), eu: Resumo = { ...r, fim, pontos: g.score, tempo: g.tempo, precisao: precisao(g.notas, g.errors), notas: [...g.notas], erros: g.errors, combo: g.best, metros };
  if (g.passos !== m.passos || fim !== r.fim || eu.pontos !== r.pontos || eu.erros !== r.erros || eu.combo !== r.combo || eu.notas.some((v, k) => v !== r.notas[k])) throw new CorridaInvalida('integridade', 'o resultado não bate com os gestos');
  const c = gr.fecha({ id: m.id, quando: m.quando, modo: m.modo, pista: m.pista, fisica: m.fisica, aula: m.aula, skin: m.skin, ...(m.fase ? { fase: m.fase } : {}), ...(m.dia ? { dia: m.dia } : {}), ...(m.extra ? { extra: m.extra } : {}), ...(m.semente ? { semente: m.semente } : {}) }, eu); if (!c) return invalida('estrutura', 'longa demais'); c.gestos = gestos; return c;
}
// Guardar os recebidos: o código como veio, e só os dez últimos
export const guardaBytes = (codigo: string) => new TextEncoder().encode(codigo), leBytes = (b: Uint8Array) => new TextDecoder().decode(b), RECEBIDOS = 10;
export const podaRecebidos = (l: readonly { id: string; favorita: boolean; meta: Meta }[]) => [...l].reverse().slice(RECEBIDOS).map(f => f.id);
