import { Game, STEP } from '../game';
import type { Obs, Pista } from '../level';
import type { TipoId } from '../obstaculos';
import { REGRAS } from '../regras';
import type { Corrida, Gesto } from '../replay/formato';
// O que deu errado, medido. Refaz a corrida em silêncio, olha cada erro e compara o gesto com a hora certa. Só afirma cedo ou tarde quando o gesto foi visto
export type Veredito = 'cedo' | 'tarde' | 'nada' | 'trocado' | 'embalo' | 'outro';
export interface Falha { passo: number; x: number; tipo: TipoId | null; veredito: Veredito; ms: number | null; titulo: string; dica: string; papel?: boolean } // papel: foi em cima do papel rasgado, e por isso acabou ali
interface Visto { passo: number; d: Gesto; alvo: Obs | null; tt: number; st: string; ang: number; giro: number }
const NOMES: Partial<Record<TipoId, string>> = { 'caixa-baixa': 'Caixa', 'caixa-larga': 'Caixa larga', 'caixa-alta': 'Caixa alta', 'regua-desce': 'Régua móvel', 'regua-sobe': 'Régua móvel', regua: 'Régua', buraco: 'Buraco', parede: 'Parede', queda: 'Queda', mola: 'Mola', 'pagina-dobrada': 'Dobra', 'lapis-rolante': 'Lápis', precipicio: 'Precipício', 'precipicio-alto': 'Precipício', 'precipicio-baixo': 'Precipício', grampo: 'Grampo', ladeira: 'Descida', fresta: 'Paredes', chamine: 'Paredes' };
const seg = (ms: number) => `${(Math.abs(ms) / 1000).toFixed(2).replace('.', ',')} s`, MARGEM = 60 * 1000 / 120 / 1000; // até meio segundo depois do erro, o gesto ainda é o dele: chegou tarde
const ideal = (o: Obs) => { const j = REGRAS.janelas[o.tipo] ?? REGRAS.janelas[o.kind]; return (j.perfeito[0] + j.perfeito[1]) / 2; };

// Acompanha uma corrida qualquer, ao vivo ou refeita. Só escuta
export class Olheiro {
  readonly falhas: Falha[] = []; private g1: Visto[] = []; private vistos = new Set<Obs>(); private erros: number; private espera: { f: Falha; o: Obs; d: 'up' | 'down'; ate: number } | null = null; private deslizou = -1; private rampa = 0;
  constructor(private g: Game) { this.erros = g.errors; for (const o of g.level.obs) if (o.hit || o.done) this.vistos.add(o); }
  gesto(d: Gesto) {
    const p = this.g.p, alvo = p.nextObs(); this.g1.push({ passo: this.g.passos, d, alvo, tt: alvo ? p.timeTo(alvo) : 9, st: p.st, ang: p.bal?.a ?? 0, giro: p.bal?.w ?? 0 }); if (this.g1.length > 40) this.g1.shift();
    const e = this.espera; if (e && d === e.d) { const atraso = (this.g.passos - e.f.passo) * STEP; e.f.veredito = 'tarde'; e.f.ms = Math.round((atraso + Math.max(0, ideal(e.o))) * 1000); e.f.titulo = `${NOMES[e.o.tipo]}: ${d === 'up' ? '↑' : '↓'} tarde demais`; e.f.dica = `O dedo chegou ${seg(e.f.ms)} depois da hora. Adiante um pouco.`; this.espera = null; }
  }
  passo() {
    const g = this.g, p = g.p; if (this.espera && g.passos > this.espera.ate) this.espera = null;
    if (p.floor.desce) { if (this.rampa !== p.floor.x0) { this.rampa = p.floor.x0; this.deslizou = -1; } if (p.st === 'descida' && this.deslizou < 0) this.deslizou = p.x - p.floor.x0; }
    if (g.errors === this.erros) return; this.erros = g.errors; if (p.st === 'hang') return; // pendurado é o mesmo tombo, já contado ou salvo
    const o = p.tt?.o ?? g.level.obs.find(q => q.hit && !this.vistos.has(q)) ?? null; // na fresta dá para escorregar mais de uma vez na mesma
    if (o) this.vistos.add(o); const f = this.explica(o); if ((g.level.regra ?? 1) >= 2 && p.floor.papel && p.trinca > 0) f.papel = true; this.falhas.push(f);
  }
  private explica(o: Obs | null): Falha {
    const g = this.g, p = g.p, f: Falha = { passo: g.passos, x: o?.x0 ?? p.x, tipo: o?.tipo ?? null, veredito: 'outro', ms: null, titulo: 'Tropeço', dica: 'Tente o trecho de novo.' }; if (!o) return f; const nome = NOMES[o.tipo] ?? 'Obstáculo';
    if (o.pista) { const m = { parado: ['Faltou correr', 'Deslize → várias vezes na pista de impulso.'], impulso: ['Faltou embalo', 'Emende mais → até aparecer "No limite!".'] }; const q = p.imp.toques < 3 ? m.parado : p.salto.ate < p.salto.vao - 13 ? m.impulso : null; if (q) return { ...f, veredito: 'embalo', titulo: `${nome}: ${q[0].toLowerCase()}`, dica: q[1] }; }
    if (o.tipo === 'grampo') {
      const s = [...this.g1].reverse().find(v => v.alvo === o && v.st === 'balanco' && v.d === 'up'); if (s) { const meio = (REGRAS.grampo.perfeito[0] + REGRAS.grampo.perfeito[1]) / 2, ms = Math.round((meio - s.ang) / Math.max(1, s.giro) * 1000); return { ...f, veredito: 'cedo', ms, titulo: 'Grampo: soltou cedo', dica: `Faltavam ${seg(ms)}. Espere o corpo passar por baixo e subir até o arco vermelho.` }; }
      const a = this.g1.find(v => v.alvo === o && v.d === 'up'); if (a && a.tt >= REGRAS.grampo.cedo) return { ...f, veredito: 'cedo', ms: Math.round((a.tt - .2) * 1000), titulo: 'Grampo: ↑ cedo demais', dica: 'Longe assim é só um pulo. Deslize ↑ já perto da beirada.' }; this.aguarda(f, o, 'up'); return { ...f, veredito: 'nada', titulo: 'Grampo: não agarrou', dica: 'Deslize ↑ perto da beirada para alcançar a barra.' };
    }
    if (o.tipo === 'fresta' || o.tipo === 'chamine') { // perdeu o apoio no meio da subida, ou bateu sem pular
      if (p.tt) { this.aguarda(f, o, 'up'); return { ...f, veredito: 'nada', ms: null, titulo: 'Paredes: perdeu o apoio', dica: 'Os pés seguram só um instante. Deslize ↑ assim que tocar em cada parede.' }; }
      const a = this.g1.find(v => v.alvo === o && v.d === 'up'); if (!a) { this.aguarda(f, o, 'up'); return { ...f, veredito: 'nada', titulo: 'Paredes: sem gesto', dica: 'Deslize ↑ chegando perto, e outra vez a cada parede.' }; }
    }
    if (o.tipo === 'ladeira') {
      if (this.deslizou < 0) return { ...f, veredito: 'embalo', titulo: 'Descida: faltou deslizar', dica: 'Correndo não dá velocidade. Deslize ↓ na entrada da folha.' };
      const u = this.deslizou / REGRAS.descida.largura; if (u > .45) return { ...f, veredito: 'embalo', titulo: 'Descida: embalo curto', dica: `Você só deslizou na metade de baixo. Quanto antes o ↓, mais rápido na ponta.` };
    }
    const d: 'up' | 'down' = o.kind === 'b' || o.kind === 'd' ? 'down' : 'up', L = this.g1.filter(v => v.alvo === o), certo = [...L].reverse().find(v => v.d === d), errado = L.find(v => (v.d === 'up' || v.d === 'down') && v.d !== d && v.tt < .6), S = d === 'up' ? '↑' : '↓';
    if (certo && o.kind !== 'd') { const ms = Math.round((certo.tt - ideal(o)) * 1000); if (ms > 20) return { ...f, veredito: 'cedo', ms, titulo: `${nome}: ${S} cedo demais`, dica: `Foi ${seg(ms)} antes da hora. Deixe chegar mais perto.` }; if (ms < -20) return { ...f, veredito: 'tarde', ms: -ms, titulo: `${nome}: ${S} tarde demais`, dica: `Foi ${seg(ms)} depois da hora. Adiante um pouco.` }; return { ...f, titulo: `${nome}: na hora certa`, dica: 'O gesto foi bom, mas faltou velocidade para completar.' }; }
    if (errado) return { ...f, veredito: 'trocado', titulo: `${nome}: gesto trocado`, dica: `Você deslizou ${d === 'up' ? '↓' : '↑'}. Aqui é ${S}.` };
    const r: Falha = { ...f, veredito: 'nada', titulo: `${nome}: sem gesto`, dica: `Nenhum gesto chegou a tempo. Aqui é ${S}.` }; this.aguarda(r, o, d); return r;
  }
  private aguarda(f: Falha, o: Obs, d: 'up' | 'down') { this.espera = { f, o, d, ate: f.passo + MARGEM * 120 }; }
}
export interface Laudo { falhas: Falha[]; fim: Corrida['meta']['r']['fim']; pontos: number[] } // pontos: passos em que dá para recomeçar um treino, com chão livre à frente
export function examina(c: Corrida, monta: () => Pista): Laudo {
  const g = new Game(false, c.meta.aula, monta()), pontos: number[] = []; g.cala(); const o = new Olheiro(g); let i = 0; g.aoGesto = d => { o.gesto(d); };
  while (g.passos < c.meta.passos && !(g.over && g.overT > .6)) { while (i < c.gestos.length && c.gestos[i][0] <= g.passos) { const d = c.gestos[i++][1]; if (d === 'retoma') g.retoma(); else if (d === 'sem-aula') g.semAula(); else g.swipe(d); } const e = g.errors; g.update(STEP); if (g.errors !== e || g.passos % 6 === 0) o.passo(); if (g.passos % 240 === 0) g.limpa(); if (g.passos % 12 === 0 && livre(g)) pontos.push(g.passos); }
  o.passo(); return { falhas: o.falhas, fim: c.meta.r.fim, pontos };
}
const livre = (g: Game) => { const p = g.p, q = p.nextObs(); return !g.over && p.st === 'run' && !p.floor.desce && !p.imp.v && (!q || (q.x0 - (q.pista ?? 0) - (q.tipo === 'ladeira' ? REGRAS.descida.largura : 0) - p.x) / p.speed > (p.emb ? .95 : .7)); };
// Uns três segundos antes do erro, num ponto em que o corredor está de pé e com chão livre
export const recuo = (l: Laudo, f: Falha) => { const lim = f.passo - 330; return [...l.pontos].reverse().find(q => q <= lim) ?? 0; };
