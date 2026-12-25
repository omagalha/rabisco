import { le, pecas, type Fonte, type Montador } from '../level';
import { METRO } from '../medidas';
import { folgaMinima, grupoDe, type Grupo, type TipoId } from '../obstaculos';
import { CATALOGO, ESTREIAS, faixaDe, ficha, type Categoria, type Trecho } from './catalogo';
import type { Game } from '../game';
import { ENTRE_PRECIPICIOS, ESTREIA_DO_VAO, EXPANSAO, PRIMEIRO_PRECIPICIO, TEMAS_NOVOS } from './expansao';
import { FAIXAS, alvoEm, faixaEm, marcoDepois } from './faixas';
import { Sorteio } from './sorteio';
// Gerador do modo sem fim. A pista sai só da semente e desta versão: não olha o relógio, os quadros nem quem está jogando.
// VERSAO sobe sempre que uma mudança altera as pistas; semente + versão identificam um percurso (é o que um desafio diário vai usar).
export const VERSAO = 1;
export type Momento = 'preparo' | 'desafio' | 'climax' | 'respiro' | 'estreia';
export interface Gerado { id: string; cat: Categoria | 'estreia'; momento: Momento; dif: number; alvo: number; faixa: number; metro: number; percurso: string; y: number }
export interface Opcoes { recorde?: number; faixa?: number; so?: readonly string[]; inicio?: number; ritmo?: number; novos?: boolean } // novos: liga os trechos e papéis dos Cadernos 4 e 5, ainda em experiência (expansao.ts); recorde só desenha a bandeira; ritmo acelera a subida da dificuldade (Corrida do Dia); os outros são das ferramentas
const POUSO = 100; // além do mínimo medido: tempo de levantar do rolamento e ainda ver o que vem
const TETO = 900, PISO = -500;                               // altitude: longe disso o cenário perde o chão
const PADROES: [Categoria, number, number, number][] = [['caixas', 1.25, 1, 1.3], ['plataformas', 1.1, 1.1, .9], ['escalada', .8, 1.4, .8], ['quedas', .9, 1.1, .9], ['moveis', .8, .7, 1.7], ['molas', .8, 1.5, .8], ['misto', 1, 1, 1], ['supercorrida', 1.5, 1.5, 1.5], ['frageis', 1.1, 1.1, 1.1]]; const puxa = (cat: string, e: number) => e < 3 ? PADROES.find(p => p[0] === cat)![1 + e] as number : e === 3 ? cat === 'molas' || cat === 'escalada' ? 1.6 : cat === 'supercorrida' ? 1.8 : 1 : cat === 'frageis' || cat === 'plataformas' ? 1.7 : cat === 'supercorrida' ? 1.8 : 1; // quanto cada mundo puxa para cada categoria
const AMBIENTE = [
  ['cadê a última folha?', 'esta página não acaba', 'já passei por aqui?', 'numerar as folhas depois', 'ele ainda está correndo'],
  ['escala: infinita', 'continua na folha seguinte', 'ninguém aprovou este trecho', '~fim da obra~', 'medir de novo amanhã'],
  ['continua no próximo quadro…', 'e no próximo…', 'quem está virando as páginas?', '~FIM~', 'ele não olha para trás'],
  ['dobre e continue', 'recorte na linha', 'falta uma dobra', 'para onde vai o avião?'],
  ['esta folha já foi apagada', 'ela cede', 'não pare aqui', '~última folha~'],
];
export class Gerador implements Fonte {
  private obst: Sorteio; private cor: Sorteio; private nota: Sorteio;
  readonly temas: readonly number[];                         // três páginas prontas por corrida: uma de cada mundo
  private mundo = 0; private desde = 0; private proximoMarco = marcoDepois(0); private bandeira = false;
  private antes: Grupo | null = null; private queda = 200; private gestos: ('↑' | '↓')[] = []; private ids: string[] = []; private cats: string[] = [];
  private fila: Momento[] = []; private falta: { em: number; id: string }[]; private sabe = new Set<TipoId>(['caixa-baixa', 'caixa-larga', 'caixa-alta', 'regua']);
  feitos: Gerado[] = []; guarda = false; recusas: Record<string, number> = {}; trechos = 0; // para as ferramentas; feitos só enche com guarda ligado
  constructor(readonly semente: string | number, private o: Opcoes = {}) {
    this.obst = new Sorteio(semente, `pista${VERSAO}`); this.cor = new Sorteio(semente, 'cor'); this.nota = new Sorteio(semente, 'nota'); this.temas = o.novos ? temasNovos(semente) : temasDa(semente);
    const novas = this.obst.mistura(['mola', 'dobra', 'lapis', this.obst.u() < .5 ? 'desce' : 'sobe']); this.falta = [{ em: 55, id: 'buraco' }, { em: 120, id: 'parede' }, { em: 170, id: 'queda' }, ...novas.map((id, i) => ({ em: 300 + i * 130, id })), { em: 860, id: novas.includes('desce') ? 'sobe' : 'desce' }];
    if (o.novos) { this.falta.push({ em: PRIMEIRO_PRECIPICIO, id: 'precipicio' }); this.falta.sort((a, b) => a.em - b.em); }
    if (o.inicio || o.faixa || o.so) { for (const q of Object.values(ESTREIAS)) this.sabe.add(q.peca); if (o.novos || o.so) this.sabeVaos(); this.falta = []; }
  }
  // Acrescenta um trecho: a corrida até ele e os obstáculos
  alimenta(m: Montador, base: number) {
    const lv = m.lv; if (!lv.temas.length) { lv.temas.push(this.temas[0]); lv.estilos = [ESTILO[this.temas[0]]]; m.poe('320'); this.trechos = 0; }
    const metro = Math.round((m.x + base) / METRO) + (this.o.inicio ?? 0), duro = metro * (this.o.ritmo ?? 1), fx = this.o.faixa ?? faixaEm(duro), F = FAIXAS[fx], alvo = this.o.faixa !== undefined ? F.alvo[1] : alvoEm(duro), R = this.obst;
    this.metro = metro; if (!this.fila.length) { const n = R.entre(F.desafios[0], F.desafios[1], 1); this.fila = ['preparo', ...Array<Momento>(n).fill('desafio'), 'climax', 'respiro']; }
    const momento = this.fila.shift()!, x0 = m.x; let id = 'respiro', cat: Gerado['cat'] = 'corrida', dif = 0, texto = '';
    if (momento === 'respiro') { texto = String(R.entre(F.respiro[0], F.respiro[1])); m.poe(texto); this.vira(m, metro, x0); this.antes = null; }
    else {
      const nova = this.falta[0]; let quer = momento === 'preparo' ? Math.max(1, alvo - 1.8) : momento === 'climax' ? Math.min(9, alvo + 1.2) : alvo;
      if (nova && metro >= nova.em && momento !== 'climax') { // peça inédita: sozinha, com pista de sobra
        this.falta.shift(); const e = nova.id === 'precipicio' ? ESTREIA_DO_VAO : ESTREIAS[nova.id]; this.sabe.add(e.peca); if (e === ESTREIA_DO_VAO) { this.sabeVaos(); this.ultimoVao = metro; } id = e.id; cat = 'estreia'; dif = 1; texto = `${e.antes} ${this.concretiza(e.percurso, 1, 480)} 260`; this.anota(id, 'estreia', e.percurso); this.antes = null; m.poe(texto);
      } else {
        const t = this.escolhe(quer, m.y); if (!t) { this.recusa('nada serviu: corrida livre'); id = 'seguro'; texto = String(R.entre(420, 560)); m.poe(texto); }
        else { id = t.id; cat = t.cat; dif = t.dif; const f = ficha(t.percurso), min = this.antes ? folgaMinima(this.antes, grupoDe(f.tipos[0]), this.queda) + (this.antes === 'd' ? POUSO : 0) : 0, livre = Math.max(F.reacao, min) + R.entre(20, 90), corpo = this.concretiza(t.percurso, F.aperto, F.reacao); if (t.cat === 'supercorrida') this.ultimoVao = metro; texto = `${livre} ${corpo}`; m.poe(texto); this.anota(id, t.cat, t.percurso); this.antes = grupoDe(f.tipos[f.tipos.length - 1]); }
      }
    }
    this.trechos++; if (this.guarda) this.feitos.push({ id, cat, momento, dif, alvo, faixa: fx, metro, percurso: texto, y: m.y });
    this.marca(m, base);
  }
  // Troca os sorteados por números e garante os espaços: nunca menos que o medido para as duas peças, nem que o tempo de reação da faixa
  private concretiza(percurso: string, aperto: number, reacao: number) {
    const R = this.obst, P = pecas(percurso), perto = (i: number, d: number) => { while (P[i] === '[' || P[i] === ']') i += d; return P[i]; }, tipo = (tk: string) => { const [l, a] = faixaDe(tk), q = le(l + (a || '')); return grupoDe((q as { tipo: { id: TipoId } }).tipo.id); };
    return P.map((tk, i) => { if (tk === '[' || tk === ']') return tk; const [l, a, b, fixo] = faixaDe(tk), v = a === b ? a : R.entre(a, b); if (l) { if (l === 'd') this.queda = v; return l + (v || ''); } if (fixo) return String(v); const g = tipo(perto(i - 1, -1)), min = folgaMinima(g, tipo(perto(i + 1, 1)), this.queda) + (g === 'd' ? POUSO : 0); return String(Math.max(Math.round(v * aperto / 10) * 10, reacao, min)); }).join(' ');
  }
  private escolhe(quer: number, y: number): Trecho | null {
    const e = ESTILO[this.temas[this.mundo]], C = this.o.so ? [...CATALOGO, ...EXPANSAO].filter(t => this.o.so!.includes(t.id)) : this.o.novos ? this.comNovos() : CATALOGO;
    for (const folga of [.8, 1.4, 2.4, 4]) { // se nada serve, aceita um pouco mais longe da dificuldade pedida
      const L: [Trecho, number][] = []; for (const t of C) {
        const d = Math.abs(t.dif - quer); if (d > folga && !this.o.so) continue; const f = ficha(t.percurso), novo = f.tipos.find(q => !this.sabe.has(q)); if (novo) { this.recusa('peça ainda não apresentada'); continue; }
        if (y + f.sobe[1] > TETO || y + f.sobe[0] < PISO) { this.recusa('alto ou baixo demais'); continue; } const ja = this.ids.lastIndexOf(t.id), ha = ja < 0 ? 99 : this.ids.length - ja; if (ha <= (this.o.so ? 0 : 7)) { this.recusa('repetido há pouco'); continue; }
        const G = [...this.gestos, ...f.gestos]; let seg = 0, maior = 0; for (let i = 0; i < G.length; i++) { seg = i && G[i] === G[i - 1] ? seg + 1 : 1; if (i >= this.gestos.length) maior = Math.max(maior, seg); } if (maior > 7 && !this.o.so) { this.recusa('mesmo gesto vezes demais'); continue; }
        const nc = this.cats.slice(-6).filter(c => c === t.cat).length, vol = y > 380 && f.sobe[1] < 0 ? 3 : y > 380 && f.sobe[0] > 0 ? .3 : y < -200 && f.sobe[0] > 0 ? 2.6 : y < -200 && f.sobe[1] < 0 ? .3 : 1; // puxa de volta para a altura do meio
        L.push([t, (1.2 - d / folga * .8) * puxa(t.cat, e) * (nc ? .42 ** nc : 1) * (this.cats[this.cats.length - 1] === t.cat ? .5 : 1) * (maior > 4 ? .35 : 1) * (ha < 16 ? .5 : 1) * (f.tipos.includes('pagina-dobrada') ? .45 : 1) * vol]);
      }
      if (L.length > (folga < 2 ? 2 : 0)) return this.obst.peso(L);
    } return null;
  }
  // O catálogo ampliado. Precipício só depois do aquecimento e longe do anterior; o resto entra como qualquer trecho
  private sabeVaos() { for (const t of ['precipicio', 'precipicio-alto', 'precipicio-baixo'] as const) this.sabe.add(t); }
  private ultimoVao = -1e9; private metro = 0;
  private comNovos(): readonly Trecho[] { const pode = this.metro >= PRIMEIRO_PRECIPICIO && this.metro - this.ultimoVao >= ENTRE_PRECIPICIOS; return [...CATALOGO, ...EXPANSAO.filter(t => t.cat !== 'supercorrida' || pode)]; }
  // Chamado duas vezes por segundo: em que faixa o corredor está. A borracha aperta junto, e só para quem já chegou lá
  agora = 0; jogo: Game | null = null;
  private vivo = marcoDepois(0); private passou = false;
  vive(metros: number) {
    const m = metros + (this.o.inicio ?? 0), g = this.jogo; if (g && m >= this.vivo) { g.marco(this.vivo); this.vivo = marcoDepois(this.vivo); } const r = this.o.recorde ?? 0; if (g && r >= 60 && !this.passou && m > r) { this.passou = true; g.bateu(r); }
    const f = this.o.faixa ?? faixaEm(metros + (this.o.inicio ?? 0)); if (f === this.agora || !this.jogo) return; this.agora = f; this.jogo.era.ajusta(FAIXAS[f].borracha); this.jogo.faixa(f, FAIXAS[f].nome);
  }
  private recusa(m: string) { if (this.guarda) this.recusas[m] = (this.recusas[m] ?? 0) + 1; }
  private anota(id: string, cat: string, percurso: string) { this.ids.push(id); this.cats.push(cat); this.gestos.push(...ficha(percurso).gestos); if (this.ids.length > 20) this.ids.shift(); if (this.cats.length > 10) this.cats.shift(); if (this.gestos.length > 10) this.gestos.splice(0, this.gestos.length - 10); }
  // Troca de mundo: só no meio de uma recuperação, e nunca antes de uns 200 m
  private vira(m: Montador, metro: number, x0: number) {
    const passou = metro - this.desde, troca = passou > 190 && (passou > 420 || this.cor.u() < .5); if (this.nota.u() < .4) { const s = this.nota.um(AMBIENTE[ESTILO[this.temas[this.mundo]]]); if (!troca) m.lv.bilhetes.push({ x: x0 + 130, y: m.y, s }); } if (!troca) return;
    this.desde = metro; this.mundo = (this.mundo + 1 + Math.floor(this.cor.u() * 2)) % 3; const t = this.temas[this.mundo], fim = m.x; m.x = x0 + Math.round((fim - x0) * .5); m.pagina(t, ESTILO[t]); m.x = fim;
  }
  private marca(m: Montador, base: number) {
    const chao = (x: number) => { let y = 0; for (const f of m.lv.floors) if (f.x0 <= x) y = f.y; return y; }, ate = m.x + base + (this.o.inicio ?? 0) * METRO, em = (q: number) => q * METRO - base - (this.o.inicio ?? 0) * METRO;
    while (this.proximoMarco * METRO < ate) { const q = this.proximoMarco, x = em(q); this.proximoMarco = marcoDepois(q); if (x > 0) m.lv.marcas.push({ x, y: chao(x), s: q < 1000 ? `${q} m` : `${q / 1000} km`, recorde: false }); }
    const r = this.o.recorde ?? 0; if (!this.bandeira && r >= 60 && r * METRO < ate) { this.bandeira = true; const x = em(r); if (x > 0) { m.lv.marcas.push({ x, y: chao(x), s: 'seu recorde', recorde: true }); m.lv.marcas.sort((a, b) => a.x - b.x); } }
  }
}
export const ESTILO = [0, 1, 2, 1, 2, 3, 3, 4, 4]; // tema → jeito do mundo
// Os três papéis de uma corrida. Sair disso no meio dela custaria um engasgo para desenhar o cenário novo
export function temasDa(semente: string | number): readonly number[] { const c = new Sorteio(semente, 'papel'); return c.mistura([0, c.u() < .5 ? 1 : 3, c.u() < .5 ? 2 : 4]); }
// Com os cadernos novos ligados: um papel de cada par novo e um dos antigos
export function temasNovos(semente: string | number): readonly number[] { const c = new Sorteio(semente, 'papel-novo'); return c.mistura([c.um([0, 1, 2, 3, 4]), ...TEMAS_NOVOS.map(p => p[c.u() < .5 ? 0 : 1])]); }
export const sementeNova = () => Math.floor(Math.random() * 1e9).toString(36);
