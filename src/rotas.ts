import type { Dir } from './input';
import { Montador, type Level, type Pista } from './level';
import type { Move } from './parkour';
import type { Nota } from './flow';
// Pistas com mais de um caminho. O texto continua sendo a pista inteira, e as chaves guardam a escolha:
//   900 h 980 { cima: 600 w160 … | baixo: 600 d160 … | secreto(grampo,2): 600 … } 700 b 600
//   cima e baixo existem sempre; secreto só abre para quem fez aquela manobra, com aquela nota ou melhor, desde a bifurcação anterior (nota: 1 BOM, 2 ÓTIMO, 3 PERFEITO).
// Como funciona: o corredor sempre corre numa pista só. Ao cruzar a marca da bifurcação, o caminho escolhido é montado à frente dele, e o outro não existe mais.
// Por isso ninguém fica preso entre dois caminhos, a física não sabe que há escolha, e uma pista sem chaves passa pelo código de sempre. Veja docs/etapa-31-alem-do-caminho.md
// A escolha sai dos gestos (o último ↑ ou ↓ dentro da zona), e a chave do secreto, das notas. Os dois já estão na gravação: o replay e o servidor refazem a mesma rota.
export type Ramo = 'cima' | 'baixo' | 'secreto';
export const RAMOS: readonly Ramo[] = ['cima', 'baixo', 'secreto'];
export interface Chave { manobra: Move; nota: Nota }
export interface Caminho { ramo: Ramo; percurso: string; chave?: Chave }
export interface Arvore { troncos: string[]; bifurcacoes: Caminho[][] } // sempre um tronco a mais que bifurcações
export interface Fragmento { readonly id: string; readonly metro: number; readonly altura: number; readonly bifurcacao?: number; readonly ramo?: Ramo } // sem bifurcacao = no tronco. altura = do chão até ele: 60 está no caminho, 150 pede um salto
export type Placa = Partial<Record<Ramo, string>>;
export const ZONA = 620;          // o quanto antes da marca o gesto já escolhe
export const ANTES = 860;         // chão livre que o tronco precisa ter antes da marca: a zona inteira e o fim da manobra anterior
export const DEPOIS = 560;        // chão livre no começo de cada caminho: quem pulou para escolher já pousou
export const JUNTA = 300;         // chão livre no fim de cada caminho, antes de o tronco continuar
export const MAX_BIFURCACOES = 4; // folga para a Oficina; as pistas de hoje usam até duas
const TROCA = 30;                 // decide um pouco antes de o chão acabar: nem na maior velocidade ele chega à ponta

export const ramificada = (percurso: string) => percurso.includes('{');
// Lê o texto. Só a forma: medidas e folgas são assunto do validador
export function leRotas(percurso: string): Arvore {
  const A: Arvore = { troncos: [], bifurcacoes: [] }, erro = (t: string): never => { throw new Error(t); }; let tronco: string[] = [], caminhos: (Omit<Caminho, 'percurso'> & { l: string[] })[] | null = null;
  for (const tk of percurso.trim().split(/\s+/)) {
    const m = /^(cima|baixo|secreto)(?:\((\w+),([123])\))?:$/.exec(tk);
    if (tk === '{') { if (caminhos) erro('uma bifurcação dentro de outra'); A.troncos.push(tronco.join(' ')); tronco = []; caminhos = []; }
    else if (tk === '}') {
      if (!caminhos) erro('"}" sem "{"'); const c = caminhos!, r = c.map(q => q.ramo); if (!r.includes('cima') || !r.includes('baixo')) erro('a bifurcação precisa de "cima" e "baixo"'); if (new Set(r).size !== r.length) erro('caminho repetido na bifurcação');
      A.bifurcacoes.push(c.map(({ l, ...q }) => ({ ...q, percurso: l.join(' ') }))); caminhos = null;
    } else if (m) { if (!caminhos) erro(`"${tk}" fora de uma bifurcação`); const ramo = m[1] as Ramo; if ((ramo === 'secreto') !== !!m[2]) erro(ramo === 'secreto' ? 'o caminho secreto precisa de uma chave: secreto(manobra,nota):' : `"${ramo}" não tem chave`); caminhos!.push({ ramo, l: [], ...(m[2] ? { chave: { manobra: m[2] as Move, nota: +m[3] as Nota } } : {}) }); }
    else if (tk === '|') { if (!caminhos?.length) erro('"|" fora de lugar'); }
    else if (caminhos) { if (!caminhos.length) erro(`"${tk}" antes do nome do caminho`); caminhos[caminhos.length - 1].l.push(tk); } else tronco.push(tk);
  }
  if (caminhos) erro('faltou fechar "}"'); A.troncos.push(tronco.join(' ')); return A;
}
// A pista comum que resulta de uma sequência de escolhas. Serve para validar, simular e conferir: correr nela é correr na original com aquelas escolhas
export function linear(percurso: string, escolhas: readonly Ramo[]): string {
  const A = leRotas(percurso); return A.troncos.map((t, i) => i ? `${A.bifurcacoes[i - 1].find(c => c.ramo === escolhas[i - 1])?.percurso ?? (() => { throw new Error(`a bifurcação ${i} não tem o caminho "${escolhas[i - 1]}"`); })()} ${t}` : t).join(' ').trim();
}
export function combinacoes(percurso: string): Ramo[][] { return ramificada(percurso) ? leRotas(percurso).bifurcacoes.reduce<Ramo[][]>((l, b) => l.flatMap(q => b.map(c => [...q, c.ramo])), [[]]) : [[]]; }
export const nomeDaRota = (r: readonly Ramo[]) => r.join('.');

// Um caminho ainda a lápis: a geometria dele, para o desenho mostrar o que há adiante
export interface Esboco { ramo: Ramo; lv: Level; placa: string }
export interface Achado { id: string; x: number; y: number; t: number } // t = há quanto tempo foi pego; menor que 0 = ainda está lá
export class Rotas {
  readonly feitas: Ramo[] = []; marca = Infinity; quer: '' | 'cima' | 'baixo' = ''; aberto = false;    // marca = onde a próxima escolha se decide; aberto = o secreto desta bifurcação já pode ser usado
  esbocos: Esboco[] = []; antigos: Esboco[] = []; decidiu = 9; abriu = 9;                              // antigos = os recusados, que somem do papel; decidiu e abriu = tempos, só para o desenho
  fragmentos: Achado[] = []; achados: string[] = []; escolheu: ((r: Ramo) => void) | null = null;
  private A: Arvore; constructor(private m: Montador, private p: Pista) { this.A = leRotas(p.percurso); this.poe(this.A.troncos[0], -1); }
  get ultima() { return this.marca === Infinity; } get rota() { return nomeDaRota(this.feitas); } get temSecreto() { return this.esbocos.some(q => q.ramo === 'secreto'); }
  // Para onde ele vai se nada mudar até a marca
  get vai(): Ramo { return this.quer || (this.aberto ? 'secreto' : 'baixo'); }
  naZona(x: number) { return x >= this.marca - ZONA && x < this.marca - TROCA; }
  perto(x: number) { return x >= this.marca - ZONA - 380 && x < this.marca + 200 || this.decidiu < .5; }
  gesto(d: Dir, x: number) { if (d !== 'right' && this.naZona(x)) this.quer = d === 'up' ? 'cima' : 'baixo'; }
  // Uma manobra saiu. Devolve true quando é ela que abre o caminho secreto
  manobra(m: Move, nota: Nota): boolean { const c = this.ultima || this.aberto ? null : this.A.bifurcacoes[this.feitas.length].find(q => q.ramo === 'secreto')?.chave; if (!c || c.manobra !== m || nota < c.nota) return false; this.aberto = true; this.abriu = 0; return true; }
  // Um passo da corrida, depois da física. true = acabou de decidir
  passo(x: number, y: number, dt: number, colhe: boolean): boolean {
    this.decidiu += dt; this.abriu += dt; for (const f of this.fragmentos) if (f.t >= 0) f.t += dt; else if (colhe && Math.abs(f.x - x) < 46 && Math.abs(f.y - y - 55) < 46) { f.t = 0; this.achados.push(f.id); }
    if (x < this.marca - TROCA) return false; const r = this.vai, n = this.feitas.length; this.feitas.push(r); this.antigos = this.esbocos.filter(q => q.ramo !== r); this.decidiu = 0; this.quer = ''; this.aberto = false; this.abriu = 9;
    this.poe(`${this.A.bifurcacoes[n].find(c => c.ramo === r)!.percurso} ${this.A.troncos[n + 1]}`, n); this.escolheu?.(r); return true;
  }
  // Põe na pista o que vem até a próxima marca. O piso em que ele está só cresce: nada muda debaixo dos pés
  private poe(percurso: string, veio: number) {
    const m = this.m, lv = m.lv, n = this.feitas.length, de = m.x; m.poe(percurso); lv.versao++; const b = this.A.bifurcacoes[n]; this.marca = b ? m.x : Infinity; if (!b) lv.floors[lv.floors.length - 1].x1 = m.x + 3000;
    this.esbocos = (b ?? []).map(c => { const q = new Montador(); q.x = m.x; q.y = m.y; q.lv.floors[0] = { x0: m.x, x1: m.x, y: m.y }; q.poe(c.percurso); return { ramo: c.ramo, lv: q.lv, placa: this.p.placas?.[n]?.[c.ramo] ?? '' }; });
    for (const f of this.p.fragmentos ?? []) { const x = f.metro * 60; if (x < de || x >= m.x || f.ramo && (f.bifurcacao !== veio || f.ramo !== this.feitas[veio])) continue; this.fragmentos.push({ id: f.id, x, y: chaoEm(lv, x) + f.altura, t: -1 }); }
  }
}
export const chaoEm = (lv: Level, x: number) => lv.floors.reduce((a, f) => f.x0 <= x ? f.y : a, 0);
