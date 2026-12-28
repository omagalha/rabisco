import { ESTILO_DO_TEMA } from '../cenario';
import { expande } from '../conteudo/trechos';
import type { Pista } from '../level';
import { TIPOS, folgaMinima, grupoDe, type TipoObstaculo, type TipoId } from '../obstaculos';
import { REGRAS, regraDe } from '../regras';
import type { Chave, Fragmento, Placa, Ramo } from '../rotas';
import { impressao } from '../replay/identidade';
// Oficina do Desenhista: a pista enquanto está sendo desenhada. Só dados e contas: nada aqui conhece tela, armazenamento ou o jogo rodando.
// Cada peça tem um número que não muda e um lugar. O texto que o motor entende (level.ts) sai daqui, sempre: não existe um segundo formato de pista.
// Distâncias em unidades do mundo (60 = 1 m), contadas do começo da trilha em que a peça está.
export type Sinal = string;                       // a letra da peça em obstaculos.ts, ou P (página), [ e ] (papel rasgado), { (bifurcação)
export interface Peca { id: number; t: Sinal; x: number; n?: number; par?: number; tema?: number; ramos?: RamoDaPista[] } // par: os dois lados do papel rasgado
export type SoltoTipo = 'frag' | 'bilhete' | 'enfeite';
export interface Solto { id: number; t: SoltoTipo; x: number; y: number; s?: string; e?: string; z?: number } // nada aqui tem colisão. y = altura a partir do chão; z = tamanho do enfeite, em porcento
export interface Trilha { pecas: Peca[]; soltos: Solto[]; fim: number } // fim = comprimento. A chegada fica ali
export interface RamoDaPista { ramo: Ramo; placa: string; chave?: Chave; trilha: Trilha }
export interface Revisao { n: number; digital: string; quando: number }
export interface Projeto {
  id: string; nome: string; descricao: string; autor: string; criada: number; mudada: number;
  mundo: number; papel: number; dificuldade: 1 | 2 | 3 | 4 | 5; // mundo = estilo, de 0 a 6; papel = tema da primeira página; dificuldade = a que o autor pretende
  trilha: Trilha; prox: number; revisoes: Revisao[]; vencida?: { digital: string; tempo: number; pontos: number; quando: number }; origem?: { id: string; autor: string; revisao: number };
}
export const LIMITES = { metros: 1500, pecas: 150, paginas: 6, bifurcacoes: 4, bilhetes: 10, enfeites: 40, fragmentos: 6, nome: 28, descricao: 140, autor: 20, bilhete: 34, placa: 24, pistas: 60, arquivo: 128 * 1024 };
export const GRADE = 10;                          // tudo cai em múltiplos de 10
export const naGrade = (v: number) => Math.round(v / GRADE) * GRADE;

// ——— Peças ———
const POR = new Map(TIPOS.map(t => [t.sinal, t as TipoObstaculo & { id: TipoId }]));
export const tipoDe = (t: Sinal) => POR.get(t);
export const ehObstaculo = (p: { t: Sinal }) => POR.has(p.t);
export const frente = (t: Sinal) => { const q = POR.get(t); return q ? (q.pista ?? 0) + (q.ladeira ? REGRAS.descida.largura : 0) : 0; }; // o que a peça ocupa antes do obstáculo: pista de impulso ou ladeira
export const compr = (p: Peca) => Math.max(...p.ramos!.map(r => r.trilha.fim)); // os caminhos de uma bifurcação têm sempre o mesmo comprimento: o do maior
export function largura(p: Peca): number { if (p.t === '{') return compr(p); const q = POR.get(p.t); return q ? frente(p.t) + (q.familia === 'g' ? p.n! : q.largura) : 0; }
export function sobe(p: Peca, ramo?: Ramo): number { // quanto o chão muda de altura depois dela
  if (p.t === '{') return altura((p.ramos!.find(r => r.ramo === ramo) ?? p.ramos![0]).trilha); const q = POR.get(p.t); if (!q) return 0;
  return q.familia === 'w' || q.familia === 'm' ? p.n! : q.familia === 'd' ? -p.n! : (q.degrau ?? 0) - (q.ladeira ?? 0);
}
export const altura = (t: Trilha): number => t.pecas.reduce((a, p) => a + sobe(p), 0);
export const alturaObs = (p: Peca) => { const q = POR.get(p.t)!; return 'wdm'.includes(q.familia) ? p.n! : q.altura; };
// Chão livre que precisa existir entre duas peças, já descontada a pista que a segunda traz consigo
export const precisa = (a: Peca, b: Peca) => { const A = POR.get(a.t)!, B = POR.get(b.t)!; return Math.max(folgaMinima(grupoDe(A.id), grupoDe(B.id), alturaObs(a)) - frente(b.t), b.t === 'f' ? 200 : 0); };
const nomeBase: Record<string, string> = { P: 'Nova página', '[': 'Começo do papel', ']': 'Fim do papel', '{': 'Bifurcação' };
export const nomePeca = (t: Sinal) => nomeBase[t] ?? POR.get(t)?.nome ?? t;

// ——— Criar ———
const sorteia = () => Date.now().toString(36) + Math.floor(Math.random() * 36 ** 6).toString(36).padStart(6, '0');
export const novoIdPista = () => 'p' + sorteia();
export const vazia = (fim = 6000): Trilha => ({ pecas: [], soltos: [], fim });
export function novo(o: Partial<Projeto> = {}): Projeto { const q = Date.now(); return { id: novoIdPista(), nome: 'Pista nova', descricao: '', autor: '', criada: q, mudada: q, mundo: 0, papel: 0, dificuldade: 2, trilha: vazia(), prox: 1, revisoes: [], ...o }; }
export const copia = <T>(v: T): T => structuredClone(v);

// Um percurso escrito (uma fase, um modelo) vira pista para editar. O contrário de percurso()
export function dePercurso(texto: string, temas: readonly number[] = [0], P: Projeto = novo()): Projeto {
  const T = expande(texto).replace(/([{}|])/g, ' $1 ').trim().split(/\s+/); let i = 0, pg = 0; P.papel = temas[0] ?? 0;
  const trilha = (fimEm: string): Trilha => { const tr: Trilha = { pecas: [], soltos: [], fim: 0 }; let x = 0, papel: Peca | null = null; for (; i < T.length && !fimEm.includes(T[i]); i++) {
    const tk = T[i]; if (/^\d+$/.test(tk)) { x += +tk; continue; } const p: Peca = { id: P.prox++, t: tk[0], x };
    if (tk === 'P') p.tema = temas[Math.min(++pg, temas.length - 1)] ?? P.papel; else if (tk === '[') papel = p; else if (tk === ']') { if (!papel) throw new Error('papel sem começo'); p.par = papel.id; papel.par = p.id; papel = null; }
    else if (tk === '{') { p.ramos = []; i++; while (T[i] !== '}') { const m = /^(cima|baixo|secreto)(?:\((\w+),(\d)\))?:$/.exec(T[i++]); if (!m) throw new Error(`caminho desconhecido: ${T[i - 1]}`); p.ramos.push({ ramo: m[1] as Ramo, placa: '', ...(m[2] ? { chave: { manobra: m[2] as Chave['manobra'], nota: +m[3] as Chave['nota'] } } : {}), trilha: trilha('|}') }); if (T[i] === '|') i++; } }
    else { const q = POR.get(p.t); if (!q) throw new Error(`peça desconhecida: ${tk}`); if (q.medida) p.n = +tk.slice(1); }
    tr.pecas.push(p); x += largura(p); } tr.fim = x; return tr; }; P.trilha = trilha(''); return P;
}
export const papeisDo = (mundo: number) => ESTILO_DO_TEMA.flatMap((e, i) => e === mundo ? [i] : []); // as cores de papel que cada mundo tem

// ——— Andar pela pista ———
export interface Onde { tr: Trilha; p: Peca | null; s: Solto | null; dono: Peca | null; ramo: Ramo | null; base: number } // dono, ramo = a bifurcação e o caminho em que ela está; base = onde a trilha dela começa
export function acha(P: Projeto, id: number): Onde | null {
  const olha = (tr: Trilha, dono: Peca | null, ramo: Ramo | null, base: number): Onde | null => {
    const p = tr.pecas.find(q => q.id === id); if (p) return { tr, p, s: null, dono, ramo, base }; const s = tr.soltos.find(q => q.id === id); if (s) return { tr, p: null, s, dono, ramo, base };
    for (const q of tr.pecas) for (const r of q.ramos ?? []) { const o = olha(r.trilha, q, r.ramo, q.x); if (o) return o; } return null;
  }; return olha(P.trilha, null, null, 0);
}
export type Escolhas = Record<number, Ramo>;       // por bifurcação, o caminho que está à vista
export const escolhido = (p: Peca, e: Escolhas) => p.ramos!.find(r => r.ramo === e[p.id]) ?? p.ramos![0];
export const bifurcacoes = (P: Projeto) => P.trilha.pecas.filter(p => p.t === '{');
export function* todas(P: Projeto): Generator<Peca> { for (const p of P.trilha.pecas) { yield p; for (const r of p.ramos ?? []) yield* r.trilha.pecas; } }
export function* todosSoltos(P: Projeto): Generator<Solto> { yield* P.trilha.soltos; for (const p of P.trilha.pecas) for (const r of p.ramos ?? []) yield* r.trilha.soltos; }
// Um item da pista vista por um caminho só, com o lugar dele no mundo inteiro
export interface Item { p: Peca; x0: number; x1: number; y: number; dono: Peca | null; ramo: Ramo | null }
export function itens(P: Projeto, e: Escolhas = {}): Item[] {
  const L: Item[] = []; let y = 0; for (const p of P.trilha.pecas) { L.push({ p, x0: p.x, x1: p.x + largura(p), y, dono: null, ramo: null }); if (p.t !== '{') { y += sobe(p); continue; }
    const r = escolhido(p, e); for (const q of r.trilha.pecas) { L.push({ p: q, x0: p.x + q.x, x1: p.x + q.x + largura(q), y, dono: p, ramo: r.ramo }); y += sobe(q); } } return L;
}
export const comprimento = (P: Projeto) => P.trilha.fim;

// ——— Texto para o motor ———
function escreve(tr: Trilha, fim: number, fundo: (p: Peca) => string): string {
  const o: string[] = []; let x = 0; for (const p of tr.pecas) { if (p.x > x) o.push(String(p.x - x)); o.push(fundo(p)); x = p.x + largura(p); } if (fim > x) o.push(String(fim - x)); return o.join(' ');
}
const simples = (p: Peca) => p.n !== undefined && POR.get(p.t)?.medida ? p.t + p.n : p.t;
// A pista inteira, com as bifurcações
export const percurso = (P: Projeto): string => escreve(P.trilha, P.trilha.fim, p => p.t !== '{' ? simples(p) : `{ ${p.ramos!.map(r => `${r.ramo}${r.chave ? `(${r.chave.manobra},${r.chave.nota})` : ''}: ${escreve(r.trilha, compr(p), simples)}`).join(' | ')} }`);
// Por um caminho só: para ver, simular e testar um trecho
export const reta = (P: Projeto, e: Escolhas): string => escreve(P.trilha, P.trilha.fim, p => p.t !== '{' ? simples(p) : escreve(escolhido(p, e).trilha, compr(p), simples));
export const papeis = (P: Projeto) => [P.papel, ...P.trilha.pecas.filter(p => p.t === 'P').map(p => p.tema ?? P.papel)];
export function pista(P: Projeto, e?: Escolhas): Pista {
  const texto = e ? reta(P, e) : percurso(P), B = bifurcacoes(P), frag: Fragmento[] = [], junta = (tr: Trilha, base: number, mais: object) => { for (const s of tr.soltos) if (s.t === 'frag') frag.push({ id: 'f' + s.id, metro: (base + s.x) / 60, altura: s.y, ...mais }); };
  junta(P.trilha, 0, {}); B.forEach((b, i) => { for (const r of b.ramos!) if (!e || escolhido(b, e) === r) junta(r.trilha, b.x, e ? {} : { bifurcacao: i, ramo: r.ramo }); });
  return { percurso: texto, regra: regraDe(texto), temas: papeis(P), estilo: P.mundo, bilhetes: P.trilha.soltos.filter(s => s.t === 'bilhete').sort((a, b) => a.x - b.x).map(s => [s.x / 60, s.s ?? ''] as const), ...(frag.length ? { fragmentos: frag } : {}), ...(B.length && !e ? { placas: B.map(b => Object.fromEntries(b.ramos!.map(r => [r.ramo, r.placa])) as Placa) } : {}) };
}
// Impressão digital: a mesma conta das corridas gravadas. Só o que muda a corrida entra; nome, cenário e enfeites, não
export const digital = (P: Projeto) => impressao('campanha', pista(P));
// Revisão: cada pista que alguém correu ou recebeu tem um número. Mudou o percurso, o número é outro; voltou ao de antes, volta o número
export function revisao(P: Projeto): number { const d = digital(P); return P.revisoes.find(r => r.digital === d)?.n ?? P.revisoes.reduce((a, r) => Math.max(a, r.n), 0) + 1; }
export function fixa(P: Projeto): number { const n = revisao(P), d = digital(P); if (!P.revisoes.some(r => r.digital === d)) { P.revisoes.push({ n, digital: d, quando: Date.now() }); if (P.revisoes.length > 40) P.revisoes.shift(); } return n; }
export const vencida = (P: Projeto) => !!P.vencida && P.vencida.digital === digital(P);
export function combina(P: Projeto): Escolhas[] { return bifurcacoes(P).reduce<Escolhas[]>((l, b) => l.flatMap(q => b.ramos!.map(r => ({ ...q, [b.id]: r.ramo }))), [{}]); }

// ——— Mudar ——— cada mudança é um dado: dá para mostrar antes, aplicar, desfazer e testar
export type Mudanca =
  | { o: 'poe'; t: Sinal; x: number; n?: number; abre?: boolean; ramo?: [dono: number, ramo: Ramo]; tema?: number } // abre: afasta o que vem depois para caber com folga
  | { o: 'poe-grupo'; pecas: { t: Sinal; n?: number; d: number }[]; fim: number; x: number; ramo?: [number, Ramo] } // um conjunto pronto (plataforma, plataforma curta): d = distância livre antes de cada uma
  | { o: 'move'; id: number; x: number }                 // só ela anda; as vizinhas ficam
  | { o: 'espaco'; id: number; mais: number }            // mais ou menos chão antes dela; o resto anda junto
  | { o: 'espaco-fim'; mais: number } | { o: 'fim-ramo'; id: number; ramo: Ramo; mais: number }
  | { o: 'medida'; id: number; n: number } | { o: 'apaga'; id: number } | { o: 'duplica'; id: number } | { o: 'fim'; x: number }
  | { o: 'solto'; s: Omit<Solto, 'id'>; ramo?: [number, Ramo] } | { o: 'muda-solto'; id: number; s: Partial<Omit<Solto, 'id' | 't'>> }
  | { o: 'tema'; id: number; tema: number } | { o: 'placa'; id: number; ramo: Ramo; s: string } | { o: 'chave'; id: number; chave: Chave } | { o: 'secreto'; id: number; liga: boolean } | { o: 'nivela'; id: number }
  | { o: 'papel-fim'; id: number; largura: number }
  | { o: 'mundo'; mundo: number } | { o: 'ficha'; nome?: string; descricao?: string; autor?: string; dificuldade?: Projeto['dificuldade'] }
  | { o: 'junto'; l: Mudanca[] };
export interface Feito { P: Projeto; foco: number | null }
const fimDe = (tr: Trilha) => tr.pecas.reduce((a, p) => Math.max(a, p.x + largura(p)), 0);
const empurra = (tr: Trilha, de: number, d: number) => { if (!d) return; for (const p of tr.pecas) if (p.x >= de) p.x += d; for (const s of tr.soltos) if (s.x >= de) s.x += d; tr.fim += d; };
const ordena = (tr: Trilha) => { tr.pecas.sort((a, b) => a.x - b.x); };
// Ninguém fica em cima de ninguém: quem sobra anda para a frente
function assenta(tr: Trilha) { ordena(tr); let x = 0; for (const p of tr.pecas) { if (p.x < x) { const d = x - p.x, i = tr.pecas.indexOf(p); for (const q of tr.pecas.slice(i)) q.x += d; for (const s of tr.soltos) if (s.x >= x) s.x += d; tr.fim += d; } x = p.x + largura(p); } if (tr.fim < x) tr.fim = x; }
const vizinhas = (tr: Trilha, p: Peca) => { const L = tr.pecas.filter(q => q === p || ehObstaculo(q) || q.t === '{'), i = L.indexOf(p); return [L[i - 1], L[i + 1]] as const; };
export const BOM = 420;                            // folga que a Oficina abre sozinha ao pôr uma peça: 1,25 s de corrida
const folgaBoa = (a: Peca | undefined, b: Peca) => !a ? Math.max(200, 720 - frente(b.t)) : a.t === '{' ? 300 : b.t === '{' ? 960 : Math.max(BOM, precisa(a, b) + 40);
function poePeca(P: Projeto, tr: Trilha, p: Peca, abre: boolean) {
  { const a = tr.pecas.reduce((k, q) => q.x + largura(q) <= p.x ? Math.max(k, q.x + largura(q)) : k, 0); p.x = Math.max(0, Math.min(tr.fim, a + naGrade(p.x - a))); } // a grade conta da peça anterior: as distâncias saem redondas
  const dentro = tr.pecas.find(q => q.x < p.x && q.x + largura(q) > p.x); if (dentro) p.x = dentro.x + largura(dentro); // caiu em cima de outra: vai para depois dela
  const L = largura(p), i = tr.pecas.findIndex(q => q.x >= p.x); if (i < 0) tr.pecas.push(p); else tr.pecas.splice(i, 0, p);
  if (!abre || p.t === 'P') { assenta(tr); return; }
  // zero de largura para medir os vizinhos no lugar de hoje; depois abre só o que falta
  const [a, b] = vizinhas(tr, p), ini = a ? a.x + largura(a) + folgaBoa(a, p) : folgaBoa(undefined, p); if (p.x < ini) { const d = ini - p.x; for (const q of tr.pecas) if (q !== p && q.x >= p.x) q.x += d; for (const s of tr.soltos) if (s.x >= p.x) s.x += d; tr.fim += d; p.x = ini; }
  const x1 = p.x + L, k = b ? x1 + folgaBoa(p, b) - b.x : 0; if (b && k > 0) { const de = b.x; for (const q of tr.pecas) if (q !== p && q.x >= de) q.x += k; for (const s of tr.soltos) if (s.x >= de) s.x += k; tr.fim += k; } else if (!b && tr.fim < x1 + 500) tr.fim = x1 + 500; assenta(tr); void P;
}
// O caminho cresceu ou encolheu: a bifurcação tem outro tamanho, e o tronco depois dela anda junto
const comRamo = <T>(P: Projeto, dono: Peca | null, f: () => T): T => { if (!dono) return f(); const a = compr(dono), r = f(), d = compr(dono) - a; if (d) { const fim = dono.x + a; for (const p of P.trilha.pecas) if (p !== dono && p.x >= fim) p.x += d; for (const s of P.trilha.soltos) if (s.x >= fim) s.x += d; P.trilha.fim += d; } return r; };
const trilhaDe = (P: Projeto, r?: [number, Ramo]): { tr: Trilha; dono: Peca | null } => { const dono = r ? P.trilha.pecas.find(p => p.id === r[0]) ?? null : null, q = dono?.ramos?.find(c => c.ramo === r![1]); return q ? { tr: q.trilha, dono } : { tr: P.trilha, dono: null }; };
const ramoNovo = (P: Projeto, ramo: Ramo, pecas: { t: Sinal; n?: number; d: number }[], fim: number): RamoDaPista => { let x = 0; const l = pecas.map(q => { const p: Peca = { id: P.prox++, t: q.t, x: x + q.d, ...(q.n !== undefined ? { n: q.n } : {}) }; x = p.x + largura(p); return p; }); return { ramo, placa: ramo === 'cima' ? 'difícil, mais pontos' : ramo === 'baixo' ? 'seguro, mais calmo' : '…', ...(ramo === 'secreto' ? { chave: { manobra: 'jump' as const, nota: 2 as const } } : {}), trilha: { pecas: l, soltos: [], fim: x + fim } }; };
// Depois de qualquer mudança: nada solto além da chegada, e papel nunca dentro de papel (dois que se encontram viram um só, maior)
function arruma(tr: Trilha) {
  for (const s of tr.soltos) s.x = Math.min(s.x, tr.fim); let fundo = 0, abre: Peca | null = null; const fora = new Set<Peca>();
  for (const p of tr.pecas) { if (p.t === '[') { if (fundo++) fora.add(p); else abre = p; } else if (p.t === ']') { if (--fundo || !abre) fora.add(p); else { abre.par = p.id; p.par = abre.id; abre = null; } } } if (fora.size) tr.pecas = tr.pecas.filter(p => !fora.has(p));
}
export function aplica(P0: Projeto, m: Mudanca): Feito { const P = copia(P0), foco = faz(P, m); arruma(P.trilha); for (const b of bifurcacoes(P)) for (const r of b.ramos!) arruma(r.trilha); P.mudada = Date.now(); return { P, foco }; }
function faz(P: Projeto, m: Mudanca): number | null {
  switch (m.o) {
    case 'junto': { let f: number | null = null; for (const q of m.l) f = faz(P, q) ?? f; return f; }
    case 'poe': {
      const { tr, dono } = trilhaDe(P, m.ramo), id = P.prox++;
      if (m.t === '[') return comRamo(P, dono, () => { const a: Peca = { id, t: '[', x: m.x, par: P.prox }, b: Peca = { id: P.prox++, t: ']', x: 0, par: id }, W = 900; poePeca(P, tr, a, false); const k = tr.pecas.indexOf(a), prox = tr.pecas[k + 1], falta = prox ? a.x + W + 260 - prox.x : a.x + W + 400 - tr.fim; if (falta > 0) { const de = a.x; for (const q of tr.pecas) if (q !== a && q.x >= de) q.x += falta; for (const s of tr.soltos) if (s.x >= de) s.x += falta; tr.fim += falta; } b.x = a.x + W; tr.pecas.splice(k + 1, 0, b); assenta(tr); return id; });
      if (m.t === '{') { if (dono) return null; const p: Peca = { id, t: '{', x: m.x, ramos: [] }; p.ramos = [ramoNovo(P, 'cima', [{ t: 'w', n: 160, d: 620 }, { t: 'g', n: 170, d: 520 }, { t: 'd', n: 160, d: 520 }], 740), ramoNovo(P, 'baixo', [{ t: 'h', d: 760 }, { t: 'b', d: 700 }], 700)]; poePeca(P, P.trilha, p, true); return id; }
      const p: Peca = { id, t: m.t, x: m.x, ...(m.n !== undefined ? { n: m.n } : {}), ...(m.tema !== undefined ? { tema: m.tema } : {}) }; comRamo(P, dono, () => { poePeca(P, tr, p, !!m.abre); }); return id;
    }
    case 'poe-grupo': { const { tr, dono } = trilhaDe(P, m.ramo); let foco = 0; comRamo(P, dono, () => { let ant: Peca | null = null; for (const q of m.pecas) { const p: Peca = { id: P.prox++, t: q.t, x: ant ? ant.x + largura(ant) + q.d : m.x, ...(q.n !== undefined ? { n: q.n } : {}) }; if (!ant) poePeca(P, tr, p, true); else { const ini = p.x; const de = ant.x + largura(ant); let cabe = largura(p) + q.d; const i = tr.pecas.indexOf(ant); for (const r of tr.pecas.slice(i + 1)) r.x += cabe; for (const s of tr.soltos) if (s.x > de) s.x += cabe; tr.fim += cabe; p.x = ini; tr.pecas.splice(i + 1, 0, p); cabe = 0; } foco ||= p.id; ant = p; } assenta(tr); }); return foco; }
    case 'move': {
      const q = acha(P, m.id); if (!q) return null; if (q.s) { q.s.x = Math.max(0, Math.min(q.tr.fim, naGrade(m.x))); return m.id; } const p = q.p!, tr = q.tr; if (p.t === '{' && q.dono) return null;
      return comRamo(P, q.dono, () => { let x = Math.max(0, Math.round(m.x)); if (p.par) { const o = tr.pecas.find(r => r.id === p.par); if (o) x = p.t === '[' ? Math.min(x, o.x - 200) : Math.max(x, o.x + 200); } tr.pecas.splice(tr.pecas.indexOf(p), 1); const L = largura(p), fimA = tr.fim;
        // o vão livre em que ela cai: encosta nas vizinhas em vez de empurrar; só empurra quando não cabe
        let a = 0, i = 0; for (; i < tr.pecas.length; i++) { const r = tr.pecas[i], fr = r.x + largura(r); if (r.x + largura(r) / 2 > x + L / 2 || r.x >= x + L) break; a = fr; } const b = i < tr.pecas.length ? tr.pecas[i].x : Infinity; p.x = Math.max(a, Math.min(a + naGrade(x - a), b - L)); tr.pecas.splice(i, 0, p);
        let y = 0; for (const r of tr.pecas) { if (r.x < y) r.x = y; y = r.x + largura(r); } tr.fim = Math.max(fimA, y); return m.id; });
    }
    case 'espaco': { const q = acha(P, m.id); if (!q?.p) return null; const p = q.p, i = q.tr.pecas.indexOf(p), a = q.tr.pecas[i - 1], livre = p.x - (a ? a.x + largura(a) : 0), d = Math.max(-livre, m.mais); comRamo(P, q.dono, () => { const L = q.tr.pecas.slice(i), de = p.x; for (const r of L) r.x += d; for (const s of q.tr.soltos) if (s.x >= de) s.x += d; q.tr.fim += d; }); return m.id; }
    case 'espaco-fim': P.trilha.fim = Math.max(fimDe(P.trilha), P.trilha.fim + m.mais); return null;
    case 'fim': P.trilha.fim = Math.max(fimDe(P.trilha), naGrade(m.x)); for (const s of P.trilha.soltos) s.x = Math.min(s.x, P.trilha.fim); return null;
    case 'fim-ramo': { const p = P.trilha.pecas.find(q => q.id === m.id), r = p?.ramos?.find(c => c.ramo === m.ramo); if (!p || !r) return null; comRamo(P, p, () => { if (r.trilha.fim < compr(p)) r.trilha.fim = compr(p); r.trilha.fim = Math.max(fimDe(r.trilha), r.trilha.fim + m.mais); }); return m.id; }
    case 'medida': { const q = acha(P, m.id); if (!q?.p) return null; const M = POR.get(q.p.t)?.medida; if (!M) return null; const p = q.p, a = largura(p); comRamo(P, q.dono, () => { p.n = Math.max(M[0], Math.min(M[1], naGrade(m.n))); const d = largura(p) - a; if (d) { const i = q.tr.pecas.indexOf(p); for (const r of q.tr.pecas.slice(i + 1)) r.x += d; for (const s of q.tr.soltos) if (s.x >= p.x + a) s.x += d; q.tr.fim += d; } }); return m.id; }
    case 'apaga': { const q = acha(P, m.id); if (!q) return null; if (q.s) { q.tr.soltos.splice(q.tr.soltos.indexOf(q.s), 1); return null; } q.tr.pecas = q.tr.pecas.filter(p => p.id !== m.id && p.id !== q.p!.par); return null; } // o chão que ela ocupava fica livre: nada anda
    case 'duplica': {
      const q = acha(P, m.id); if (!q) return null; const id = P.prox++; if (q.s) { q.tr.soltos.push({ ...q.s, id, x: Math.min(q.tr.fim, q.s.x + 180) }); return id; } const p = q.p!; if (p.par) return null;
      const c = copia(p); c.id = id; for (const r of c.ramos ?? []) { for (const k of r.trilha.pecas) k.id = P.prox++; for (const s of r.trilha.soltos) s.id = P.prox++; for (const k of r.trilha.pecas) if (k.t === '[') { const f = r.trilha.pecas.slice(r.trilha.pecas.indexOf(k)).find(z => z.t === ']'); if (f) { k.par = f.id; f.par = k.id; } } }
      const [a] = vizinhas(q.tr, p), livre = a ? p.x - a.x - largura(a) : BOM; c.x = p.x + largura(p); comRamo(P, q.dono, () => { const d = Math.max(GRADE, Math.min(livre, 900)), i = q.tr.pecas.indexOf(p), W = largura(c) + Math.max(d, ehObstaculo(p) ? precisa(p, p) : BOM), de = c.x; for (const r of q.tr.pecas.slice(i + 1)) r.x += W; for (const s of q.tr.soltos) if (s.x >= de) s.x += W; q.tr.fim += W; c.x += W - largura(c); q.tr.pecas.splice(i + 1, 0, c); assenta(q.tr); }); return id; // repete o mesmo ritmo: a mesma distância que a original tinha antes
    }
    case 'solto': { const { tr } = trilhaDe(P, m.ramo), id = P.prox++; tr.soltos.push({ ...m.s, id, x: Math.max(0, Math.min(tr.fim, naGrade(m.s.x))) }); return id; }
    case 'muda-solto': { const q = acha(P, m.id); if (!q?.s) return null; Object.assign(q.s, m.s); q.s.x = Math.max(0, Math.min(q.tr.fim, naGrade(q.s.x))); q.s.y = Math.max(0, Math.min(320, naGrade(q.s.y))); if (q.s.t === 'enfeite') q.s.z = Math.max(50, Math.min(200, Math.round(q.s.z ?? 100))); else delete q.s.z; if (q.s.t === 'bilhete') q.s.s = limpa(q.s.s, LIMITES.bilhete) || '…'; return m.id; }
    case 'tema': { if (m.id < 0) P.papel = m.tema; else { const q = acha(P, m.id); if (q?.p) q.p.tema = m.tema; } return m.id < 0 ? null : m.id; }
    case 'placa': { const r = acha(P, m.id)?.p?.ramos?.find(c => c.ramo === m.ramo); if (r) r.placa = limpa(m.s, LIMITES.placa); return m.id; }
    case 'chave': { const r = acha(P, m.id)?.p?.ramos?.find(c => c.ramo === 'secreto'); if (r) r.chave = { ...m.chave }; return m.id; }
    case 'secreto': { const p = acha(P, m.id)?.p; if (!p?.ramos) return null; if (!m.liga) comRamo(P, p, () => { p.ramos = p.ramos!.filter(r => r.ramo !== 'secreto'); }); else if (!p.ramos.some(r => r.ramo === 'secreto')) { const L = compr(p), h = altura(p.ramos[0].trilha), r = ramoNovo(P, 'secreto', h ? [{ t: h > 0 ? 'w' : 'd', n: Math.max(h > 0 ? 60 : 140, Math.min(h > 0 ? 220 : 500, Math.abs(h))), d: 760 }, { t: 'h', d: 700 }] : [{ t: 'h', d: 760 }], 300); if (r.trilha.fim < L) r.trilha.fim = L;
      { const T = P.trilha.pecas, i = T.indexOf(p), l = T.slice(T.slice(0, i).reduce((k, q, j) => q.t === '{' ? j + 1 : k, 0), i).filter(ehObstaculo).map(q => (tipoDe(q.t) as TipoObstaculo).manobras), certa = [...l].reverse().find(q => q.length === 1) ?? l[l.length - 1]; if (certa && !l.some(q => q.includes('jump'))) r.chave = { manobra: certa[0], nota: 2 }; } // a chave é uma manobra que dá para fazer antes dela
      comRamo(P, p, () => { p.ramos!.push(r); }); } return m.id; }
    // Os caminhos precisam terminar na mesma altura: acrescenta degraus no fim dos que ficaram diferentes do primeiro
    case 'nivela': { const p = acha(P, m.id)?.p; if (!p?.ramos) return null; comRamo(P, p, () => { const h = altura(p.ramos![0].trilha); for (const r of p.ramos!.slice(1)) for (let n = 0; n < 4; n++) { const d = h - altura(r.trilha); if (!d) break; const t = d > 0 ? 'w' : 'd', M = POR.get(t)!.medida!, tr = r.trilha, k = tr.pecas[tr.pecas.length - 1]; const v = Math.max(M[0], Math.min(M[1], Math.abs(d))), q: Peca = { id: P.prox++, t, x: 0, n: Math.abs(d) - v > 0 && Math.abs(d) - v < M[0] ? v - M[0] : v }; q.x = k ? k.x + largura(k) + folgaBoa(k, q) : 760; tr.pecas.push(q); tr.fim = Math.max(tr.fim, q.x + largura(q) + (t === 'd' ? 700 : 500)); if (Math.abs(d) < M[0]) break; } }); return m.id; }
    case 'mundo': { const L = papeisDo(m.mundo); if (!L.length) return null; P.mundo = m.mundo; P.papel = L[0]; let k = 0; for (const p of P.trilha.pecas) if (p.t === 'P') p.tema = L[++k % L.length]; return null; }
    case 'ficha': { if (m.nome !== undefined) P.nome = limpa(m.nome, LIMITES.nome) || 'Sem nome'; if (m.descricao !== undefined) P.descricao = limpa(m.descricao, LIMITES.descricao); if (m.autor !== undefined) P.autor = limpa(m.autor, LIMITES.autor); if (m.dificuldade) P.dificuldade = m.dificuldade; return null; }
    case 'papel-fim': { const q = acha(P, m.id), o = q?.p?.par ? q.tr.pecas.find(r => r.id === q.p!.par) : null; if (!q?.p || !o) return null; const a = q.p.t === '[' ? q.p : o, b = q.p.t === '[' ? o : q.p; return faz(P, { o: 'move', id: b.id, x: a.x + Math.max(200, m.largura) }) === null ? null : m.id; }
  }
}
// Texto que alguém escreveu: uma linha só, sem caracteres invisíveis nem que invertem a leitura, e no tamanho certo
export const limpa = (s: unknown, n: number) => (typeof s === 'string' ? s : '').normalize('NFC').replace(/[\p{Cc}\p{Cf}\p{Co}\p{Cs}\u2028\u2029]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, n).trim();
