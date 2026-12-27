import { le, pecas, type Fonte, type Montador } from '../level';
import { METRO } from '../medidas';
import { folgaMinima, grupoDe, type Grupo, type TipoId } from '../obstaculos';
import { REGRAS } from '../regras';
import type { Game } from '../game';
import { faixaDe, ficha, type Ficha } from './catalogo';
import { CATALOGO_2, ESTREIAS_2, GRANDES, type Categoria2, type Estreia2, type Sabe, type Trecho2 } from './catalogo2';
import { FAIXAS, alvoEm, faixaEm, marcoDepois } from './faixas';
import { Sorteio } from './sorteio';
// Sem Última Página 2.0. A corrida é uma viagem pelos sete cadernos: cada capítulo tem o papel, o som, os recados e as peças de um deles.
// Como no gerador clássico, a pista sai só da semente e da edição: não olha o relógio, os quadros nem quem está jogando.
// O clássico (gerador.ts) continua existindo, sem mudança: refaz as corridas antigas e escreve a Corrida do Dia.
export const EDICAO_2 = 2;
export type Momento2 = 'preparo' | 'desafio' | 'climax' | 'respiro' | 'estreia' | 'grande' | 'vista';
export interface Gerado2 { id: string; cat: Categoria2 | 'estreia' | 'livre'; momento: Momento2; dif: number; alvo: number; faixa: number; metro: number; percurso: string; y: number; estilo: number; onda: number }
export interface Opcoes2 { recorde?: number; faixa?: number; so?: readonly string[]; inicio?: number; dicas?: Record<string, string> } // dicas: outro texto para o bilhete de uma estreia; não muda a pista
const TETO = 900, PISO = -900, POUSO = 100;
export const NOMES = ['O Primeiro Rabisco', 'Fora das Linhas', 'Entre Quadros', 'Dobras e Cortes', 'Página Rasgada', 'Traços Impossíveis', 'Além das Margens'] as const;
export const PAPEIS_DE: readonly (readonly number[])[] = [[0], [1, 3], [2, 4], [5, 6], [7, 8], [9, 10], [11, 12]]; // os papéis de cada caderno
export const ESTILO_2 = [0, 1, 2, 1, 2, 3, 3, 4, 4, 5, 5, 6, 6];                                                       // tema → caderno
// Quanto cada caderno puxa para cada tipo de trecho. Colunas: os sete cadernos, na ordem
const PUXA: Record<Categoria2, readonly number[]> = {
  corrida: [1, 1, 1, 1, 1, 1, 1], caixas: [1.5, .9, 1.4, .8, .9, .6, .7], plataformas: [1.2, 1.1, .9, 1, 1.7, 1.1, 1], escalada: [1, 1.6, .8, 1.2, .7, 1.3, 1], quedas: [.8, 1.1, 1, 1, .9, 1.2, 1.1], moveis: [.6, 1, 1.9, .8, .9, .5, .4], molas: [.6, 1.7, .8, 2.3, .5, .5, .4],
  misto: [1.1, 1, 1.1, 1, .9, .7, .8], supercorrida: [1, 1, 1, 1, 1, 1, 1], frageis: [.3, .3, .3, .4, 2.8, .2, .4], descidas: [.5, .4, .5, .8, .5, .5, 3.4], grampos: [.4, .7, .6, .6, .7, 2.5, .8], paredes: [.4, .8, .5, .5, .4, 2.7, .8],
};
const ASSINA: readonly (readonly Categoria2[])[] = [['caixas', 'plataformas'], ['molas', 'escalada'], ['moveis', 'caixas'], ['molas'], ['frageis', 'plataformas'], ['paredes', 'grampos'], ['descidas']]; // o que fecha as ondas de cada um
const SEM_VOLTA: readonly TipoId[] = ['pagina-dobrada', 'grampo', 'ladeira'];                                            // errar aqui é cair, sem beirada para se segurar: entram com mais parcimônia
const GRANDE_EM = [3, 4, 6], ENTRE_GRANDES = 950, GRANDE_LONGE = 2300;                                                 // a Supercorrida mora nos cadernos que já a usam na campanha
const RECADOS: readonly (readonly string[])[] = [
  ['cadê a última folha?', 'esta página não acaba', 'já passei por aqui?', 'numerar as folhas depois', 'ele ainda está correndo'], ['escala: infinita', 'continua na folha seguinte', 'ninguém aprovou este trecho', '~fim da obra~', 'medir de novo amanhã'],
  ['continua no próximo quadro…', 'e no próximo…', 'quem está virando as páginas?', '~FIM~', 'ele não olha para trás'], ['dobre e continue', 'recorte na linha', 'falta uma dobra', 'para onde vai o avião?'], ['esta folha já foi apagada', 'ela cede', 'não pare aqui', '~última folha~'],
  ['este degrau desce subindo', 'olhe de novo', 'o chão mudou de ideia', 'vista de cima, ou de baixo'], ['sem escala', 'vento a favor', 'o mapa termina antes', 'continua na próxima folha'],
];
const ASSENTA: Partial<Record<Grupo, number>> = { d: 660, r: 1040, s: 1080, n: 600, x: 460, m: 520, f: 520, w: 420 }; // chão até ele estar de pé e correndo, depois de cada peça: a página só vira depois disso
// Espaço entre o fim de uma peça e o começo do texto da outra. A rampa da descida e a pista de impulso já vêm dentro delas
// embalo = quantas descidas seguidas; sobra = quanto ele ainda está mais rápido que o normal por causa delas, em unidades por segundo, no pior caso (Flow Máximo).
// É a mesma conta da física: a altura vira velocidade, e a velocidade some aos poucos no plano. Enquanto sobra, todo salto cai mais longe.
// Um detalhe da física de hoje (FISICA 1), que vale também no Caderno 7: se ele entra noutra rampa ainda com sobra, a conta recomeça do alto da primeira. RAPIDO é o teto que o gerador se dá
const TOPO = 452, SOME = 6, RAPIDO = 1040, NO_AR: Partial<Record<Grupo, number>> = { g: .8, f: .85, m: .8, w: .8, n: .9, x: .8, d: .95, p: .8, h: .45, b: .35 }; // segundos que cada peça tira ele do chão
// No ar o embalo não se gasta: do espaço entre duas peças só conta o chão que sobra depois do pouso (segundos de voo, e quanto do voo é a própria peça)
const VOO: Partial<Record<Grupo, readonly [number, number]>> = { r: [.74, 0], d: [.62, 0], g: [.74, 150], f: [.74, 250], p: [.72, 60], m: [.85, 60], x: [.4, 0], n: [.6, 0], w: [.2, 0] };
export function gasta(sobra: number, espaco: number, a: Grupo | null = null) { const V = a && VOO[a]; let chao = espaco - (V ? Math.max(0, V[0] * (TOPO + sobra) - V[1]) : 0); for (; chao > 0 && sobra > SOME; chao -= 60) sobra -= REGRAS.descida.inercia * sobra / (TOPO + sobra) * Math.min(60, chao); return sobra > SOME ? sobra : 0; }
export function folga2(a: Grupo, b: Grupo, altura: number, embalo: number, sobra = 0) { const f = Math.ceil((NO_AR[a] ?? 0) * sobra / 10) * 10 + folgaMinima(a, b, altura) - (b === 'r' ? REGRAS.descida.largura : b === 's' ? REGRAS.supercorrida.pista : 0); return a === 'd' ? f + POUSO : a === 'r' ? Math.max(f, 600 + 90 * Math.min(3, embalo)) : a === 'n' || a === 'x' ? Math.max(f, 380) : f; }
const tipoDe = (tk: string) => { const [l, a] = faixaDe(tk); return (le(l + (a || '')) as { tipo: { id: TipoId } }).tipo.id; };
export class Gerador2 implements Fonte {
  private obst: Sorteio; private cor: Sorteio; private nota: Sorteio;
  private roteiro: number[] = []; private cap = 0; private desde = 0; private dura = 0;      // roteiro: os papéis, um por capítulo, sempre com folga à frente
  private proximoMarco = marcoDepois(0); private bandeira = false; private antes: Grupo | null = null; private altura = 200; private embalo = 0; private sobra = 0; private topoV = TOPO; private desceu = 0;
  private gestos: ('↑' | '↓')[] = []; private ids: string[] = []; private cats: string[] = []; private fila: Momento2[] = []; private onda = 0; private estreou = false; private falta: Estreia2[]; private sabe = new Set<Sabe>(['caixa-baixa', 'caixa-larga', 'caixa-alta', 'regua']);
  private ultimoVao = 0; private ultimaVista = 0; private metro = 0;
  feitos: Gerado2[] = []; guarda = false; recusas: Record<string, number> = {}; trechos = 0; readonly viradas: { metro: number; estilo: number }[] = [];
  constructor(readonly semente: string | number, private o: Opcoes2 = {}) {
    this.obst = new Sorteio(semente, 'pista2'); this.cor = new Sorteio(semente, 'cadernos'); this.nota = new Sorteio(semente, 'nota2'); this.falta = [...ESTREIAS_2]; this.planeja(); this.dura = this.cor.entre(150, 210);
    if (o.inicio || o.faixa !== undefined || o.so) { for (const q of ESTREIAS_2) this.sabe.add(q.peca); for (const t of ['precipicio-alto', 'precipicio-baixo'] as const) this.sabe.add(t); this.falta = []; }
  }
  // Uma volta passa pelos sete cadernos. A primeira começa num dos três primeiros; nas seguintes, cada caderno volta com o outro papel dele
  private planeja() {
    const c = this.cor, volta = Math.floor(this.roteiro.length / 7); let l: number[];
    if (!volta) { const a = c.um([0, 1, 2]); l = c.mistura([0, 1, 2, 3, 4, 5, 6].filter(e => e !== a)); if (l[0] === 4 || l[0] === 5) { const i = l.findIndex(e => e !== 4 && e !== 5); [l[0], l[i]] = [l[i], l[0]]; } l = [a, ...l]; }
    else { const u = this.roteiro.slice(-3).map(t => ESTILO_2[t]), resto = c.mistura([0, 1, 2, 3, 4, 5, 6].filter(e => !u.includes(e))); l = [...resto.slice(0, 2), ...c.mistura([...resto.slice(2), ...u])]; } // os três últimos só voltam depois de mais dois
    for (const e of l) { const P = PAPEIS_DE[e], ja = this.roteiro.filter(t => ESTILO_2[t] === e); this.roteiro.push(ja.length ? P[(P.indexOf(ja[ja.length - 1]) + 1) % P.length] : c.um(P)); }
  }
  get temas(): readonly number[] { return this.roteiro.slice(0, 2); }                        // o que precisa estar desenhado para começar
  get proximo() { return this.roteiro[this.cap + 1]; }                                       // o próximo papel: a tela vai preparando enquanto se corre neste
  private get tema() { return this.roteiro[this.cap]; } private get estilo() { return ESTILO_2[this.tema]; }
  // Acrescenta um trecho: a corrida até ele e os obstáculos
  alimenta(m: Montador, base: number) {
    const lv = m.lv, R = this.obst; if (!lv.temas.length) { lv.temas.push(this.tema); lv.estilos = [this.estilo]; m.poe('320'); this.trechos = 0; }
    const metro = this.metro = Math.round((m.x + base) / METRO) + (this.o.inicio ?? 0), fx = this.o.faixa ?? faixaEm(metro), F = FAIXAS[fx], alvo = this.o.faixa !== undefined ? F.alvo[1] : alvoEm(metro);
    if (!this.fila.length) this.novaOnda(F.desafios, metro); let momento = this.fila.shift()!; const x0 = m.x, estilo = this.estilo; let id = 'respiro', cat: Gerado2['cat'] = 'livre', dif = 0, texto = '';
    if (momento === 'respiro' || momento === 'vista') { texto = this.respira(m, metro, momento === 'vista', F.respiro); this.antes = null; this.embalo = 0; if (momento === 'vista') id = 'vista'; }
    else {
      const nova = momento === 'climax' || momento === 'grande' || (this.estreou && metro > 200) ? -1 : this.falta.findIndex(e => metro >= e.de && (!e.estilos || e.estilos.includes(estilo) || metro >= e.prazo) && (!e.depois || this.sabe.has(e.depois)));
      if (nova >= 0) { // peça inédita: sozinha, com pista de sobra
        const e = this.falta.splice(nova, 1)[0], corpo = this.concretiza(e.percurso, 1, 480), ult = grupoDe(ficha(e.percurso).tipos[0]); momento = 'estreia'; this.estreou = true; this.sabe.add(e.peca); if (e.peca === 'precipicio') { this.ultimoVao = metro; this.sabe.add('precipicio-alto'); this.sabe.add('precipicio-baixo'); }
        id = e.id; cat = 'estreia'; dif = 1; const fim = ult === 'r' || ult === 's' ? 760 : ult === 'n' ? 420 : 260; texto = `${e.antes} ${corpo} ${fim}`; if (e.dica) lv.bilhetes.push({ x: m.x + e.antes - 420, y: m.y, s: this.o.dicas?.[e.id] ?? e.dica }); this.anota(id, 'estreia', e.percurso); this.antes = null; this.embalo = 0; this.sobra = gasta(this.sobra, fim, ult); m.poe(texto);
      } else {
        const quer = momento === 'preparo' ? Math.max(1, alvo - 1.8) : momento === 'climax' ? Math.min(9, alvo + 1.1) : alvo, t = this.escolhe(quer, m.y, momento);
        if (!t) { this.recusa('nada serviu: corrida livre'); id = 'seguro'; texto = String(R.entre(420, 560)); m.poe(texto); }
        else { id = t.id; cat = t.cat; dif = t.dif; const f = ficha(t.percurso), min = this.antes ? folga2(this.antes, grupoDe(f.tipos[0]), this.altura, this.embalo, this.sobra) : 0, livre = Math.max(F.reacao * (1 + this.sobra / 900), min) + R.entre(20, 90) | 0; this.sobra = gasta(this.sobra, livre, this.antes); if (t.cat === 'supercorrida') this.ultimoVao = metro; texto = `${livre} ${this.concretiza(t.percurso, F.aperto, F.reacao)}`; m.poe(texto); this.anota(id, t.cat, t.percurso); this.antes = grupoDe(f.tipos[f.tipos.length - 1]); }
      }
    }
    this.trechos++; if (this.guarda) this.feitos.push({ id, cat, momento, dif, alvo, faixa: fx, metro, percurso: texto, y: m.y, estilo, onda: this.onda }); void x0; this.marca(m, base);
  }
  // Uma onda: aquece, aperta, chega ao ponto alto e solta. A Supercorrida, quando vem, é o ponto alto, e depois dela sempre há uma folha inteira livre
  private novaOnda(quantos: readonly [number, number], metro: number) {
    const R = this.obst; this.onda++; this.estreou = false; const n = R.entre(quantos[0], quantos[1], 1), desde = metro - this.ultimoVao, sorte = R.u();
    const grande = !this.o.so && this.sabe.has('precipicio') && (GRANDE_EM.includes(this.estilo) ? desde >= ENTRE_GRANDES && sorte < .75 : desde >= GRANDE_LONGE && sorte < .5);
    this.fila = grande ? ['preparo', ...Array<Momento2>(Math.max(1, n - 1)).fill('desafio'), 'grande', 'vista'] : ['preparo', ...Array<Momento2>(n).fill('desafio'), 'climax', metro - this.ultimaVista > 1000 ? 'vista' : 'respiro'];
  }
  // Papel livre. É só aqui que a página vira: depois de ele estar de pé, e com pista de sobra até a próxima peça
  private respira(m: Montador, metro: number, vista: boolean, faixa: readonly [number, number]): string {
    const R = this.obst, x0 = m.x, vira = metro - this.desde >= this.dura, pe = (this.antes ? ASSENTA[this.antes] ?? 380 : 380) + 90 * this.embalo; if (vista) this.ultimaVista = metro;
    const livre = Math.max(R.entre(faixa[0], faixa[1]), vista ? R.entre(1150, 1500) : 0, vira ? pe + R.entre(420, 520) : 0, this.antes === 'r' || this.antes === 's' ? pe + 100 : 0); this.sobra = gasta(this.sobra, livre, this.antes); m.poe(String(livre));
    if (this.nota.u() < (vista ? .8 : vira ? 0 : .35)) m.lv.bilhetes.push({ x: x0 + (vista ? Math.min(livre - 500, pe + 160) : 130), y: m.y, s: this.nota.um(RECADOS[vira ? ESTILO_2[this.proximo] : this.estilo]) });
    if (vira) { this.cap++; if (this.cap + 3 > this.roteiro.length) this.planeja(); this.desde = metro; this.dura = this.cap < 7 ? this.cor.entre(170, 220) : this.cor.entre(260, 380); const fim = m.x; m.x = x0 + pe; m.pagina(this.tema, this.estilo); this.viradas.push({ metro: Math.round(metro + pe / METRO), estilo: this.estilo }); if (this.viradas.length > 6) this.viradas.shift(); m.x = fim; }
    return String(livre);
  }
  // Acompanha a altura e a velocidade dele peça a peça
  private altitude(l: string, tk: string) { if (l === 'r' && !this.sobra) { this.topoV = TOPO; this.desceu = 0; } this.desceu -= ficha(tk).sobe[0]; if (l === 'r') this.sobra = Math.sqrt(this.topoV ** 2 + 2 * REGRAS.descida.embalo * Math.max(0, this.desceu)) - TOPO; }
  // A que velocidade ele chegaria no fundo deste trecho, no pior caso
  private pico(f: Ficha) { const n = f.tipos.filter(q => q === 'ladeira').length; return n ? Math.sqrt(TOPO ** 2 + 2 * REGRAS.descida.embalo * ((this.sobra ? Math.max(0, this.desceu) : 0) + Math.max(n * REGRAS.descida.altura, -f.sobe[0]))) : 0; }
  // Troca os sorteados por números e garante os espaços: nunca menos que o medido para as duas peças, nem que o tempo de reação da faixa
  private concretiza(percurso: string, aperto: number, reacao: number) {
    const R = this.obst, P = pecas(percurso), perto = (i: number, d: number) => { while (P[i] === '[' || P[i] === ']') i += d; return P[i]; };
    return P.map((tk, i) => {
      if (tk === '[' || tk === ']') return tk; const [l, a, b, fixo] = faixaDe(tk), v = a === b ? a : R.entre(a, b); if (l) { if (l === 'd') this.altura = v; this.embalo = l === 'r' ? this.embalo + 1 : 0; this.altitude(l, l + (v || '')); return l + (v || ''); } const de = perto(i - 1, -1), ate = perto(i + 1, 1); if (!de || !ate || !faixaDe(de)[0] || !faixaDe(ate)[0]) return String(v); // na borda do papel rasgado há dois pedaços de chão seguidos
      const g = grupoDe(tipoDe(de)), min = folga2(g, grupoDe(tipoDe(ate)), this.altura, this.embalo, this.sobra), n = fixo ? this.sobra ? Math.max(v, min) : v : Math.max(Math.round(v * aperto / 10) * 10, Math.round(reacao * (1 + this.sobra / 900) / 10) * 10, min); this.sobra = gasta(this.sobra, n, g); return String(n);
    }).join(' ');
  }
  private escolhe(quer: number, y: number, momento: Momento2): Trecho2 | null {
    const e = this.estilo, so = this.o.so, C = so ? [...CATALOGO_2, ...GRANDES].filter(t => so.includes(t.id)) : momento === 'grande' ? GRANDES : CATALOGO_2, mistura = .45 * Math.min(1, this.metro / 4000); // quanto mais longe, mais os cadernos se misturam
    for (const folga of momento === 'grande' ? [9] : [.8, 1.4, 2.4, 4]) { // se nada serve, aceita um pouco mais longe da dificuldade pedida
      const L: [Trecho2, number][] = []; for (const t of C) {
        const d = Math.max(0, Math.abs(t.dif - quer) - (ASSINA[e].includes(t.cat) ? 1 : 0)); if (d > folga && !so) continue; const f = ficha(t.percurso); if (f.tipos.some(q => !this.sabe.has(q)) || (t.percurso.includes('[') && !this.sabe.has('papel'))) { this.recusa('peça ainda não apresentada'); continue; }
        if (y + f.sobe[1] > TETO || y + f.sobe[0] < PISO) { this.recusa('alto ou baixo demais'); continue; } if (this.pico(f) > RAPIDO) { this.recusa('rápido demais'); continue; } const ja = this.ids.lastIndexOf(t.id), ha = ja < 0 ? 99 : this.ids.length - ja; if (ha <= (so ? 0 : momento === 'grande' ? 0 : 9)) { this.recusa('repetido há pouco'); continue; }
        const G = [...this.gestos, ...f.gestos]; let seg = 0, maior = 0; for (let i = 0; i < G.length; i++) { seg = i && G[i] === G[i - 1] ? seg + 1 : 1; if (i >= this.gestos.length) maior = Math.max(maior, seg); } if (maior > 7 && !so && momento !== 'grande') { this.recusa('mesmo gesto vezes demais'); continue; }
        const nc = this.cats.slice(-6).filter(c => c === t.cat).length, vol = y > 380 && f.sobe[1] < 0 ? 3 : y > 380 && f.sobe[0] > 0 ? .3 : y < -450 && f.sobe[0] > 0 ? 2.6 : y < -450 && f.sobe[1] < 0 ? .3 : 1, semVolta = f.tipos.filter(q => SEM_VOLTA.includes(q)).length, dele = (momento === 'climax' || momento === 'preparo') && ASSINA[e].includes(t.cat) ? 1.8 : 1;
        L.push([t, (1.2 - d / folga * .8) * PUXA[t.cat][e] ** (1 - mistura) * dele * (nc ? .5 ** nc : 1) * (this.cats[this.cats.length - 1] === t.cat ? .5 : 1) * (maior > 4 ? .35 : 1) * (ha < 20 ? .5 : 1) * .74 ** semVolta * vol]);
      }
      if (L.length > (folga < 2 ? 2 : 0)) return this.obst.peso(L);
    } return null;
  }
  // Chamado duas vezes por segundo: faixa de dificuldade, marcos, recorde e o nome do caderno em que ele acabou de entrar
  agora = 0; jogo: Game | null = null; private vivo = marcoDepois(0); private passou = false;
  vive(metros: number) {
    const m = metros + (this.o.inicio ?? 0), g = this.jogo; if (!g) return; if (m >= this.vivo) { g.marco(this.vivo); this.vivo = marcoDepois(this.vivo); } const r = this.o.recorde ?? 0; if (r >= 60 && !this.passou && m > r) { this.passou = true; g.bateu(r); }
    while (this.viradas.length && m >= this.viradas[0].metro) g.caderno(this.viradas.shift()!.estilo, NOMES);
    const f = this.o.faixa ?? faixaEm(m); if (f === this.agora) return; this.agora = f; g.era.ajusta(FAIXAS[f].borracha); g.faixa(f, FAIXAS[f].nome);
  }
  private recusa(m: string) { if (this.guarda) this.recusas[m] = (this.recusas[m] ?? 0) + 1; }
  private anota(id: string, cat: string, percurso: string) { this.ids.push(id); this.cats.push(cat); this.gestos.push(...ficha(percurso).gestos); if (this.ids.length > 24) this.ids.shift(); if (this.cats.length > 10) this.cats.shift(); if (this.gestos.length > 10) this.gestos.splice(0, this.gestos.length - 10); }
  private marca(m: Montador, base: number) {
    const zero = (this.o.inicio ?? 0) * METRO, chao = (x: number) => { let y = 0; for (const f of m.lv.floors) if (f.x0 <= x) y = f.y; return y; }, ate = m.x + base + zero, em = (q: number) => q * METRO - base - zero;
    while (this.proximoMarco * METRO < ate) { const q = this.proximoMarco, x = em(q); this.proximoMarco = marcoDepois(q); if (x > 0) m.lv.marcas.push({ x, y: chao(x), s: q < 1000 ? `${q} m` : `${q / 1000} km`, recorde: false }); }
    const r = this.o.recorde ?? 0; if (!this.bandeira && r >= 60 && r * METRO < ate) { this.bandeira = true; const x = em(r); if (x > 0) { m.lv.marcas.push({ x, y: chao(x), s: 'seu recorde', recorde: true }); m.lv.marcas.sort((a, b) => a.x - b.x); } }
  }
}
// O papel em que uma corrida começa e o seguinte. O resto é desenhado durante a corrida
export const papeisDe2 = (semente: string | number): readonly number[] => new Gerador2(semente).temas;
