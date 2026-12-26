import type { Fase } from '../conteudo/tipos';
import { pista } from '../conteudo';
import { relogio, pontos } from '../medidas';
import type { Pista } from '../level';
import type { Confronto, Tipo } from './comparacao';
import type { Meta, Resumo } from './formato';
// O resultado de uma corrida contra alguém, e o quadro que o mostra
export interface Duelo { ele: Meta; eu: Resumo; tipo: Tipo; conf: Confronto; nome?: string } // nome: quem mandou o desafio; sem ele, é o próprio fantasma
const PISTAS = new Map<string, Pista>(); // a mesma pista em toda conta: a impressão digital é calculada uma vez por fase
export const gerada = (f: Fase) => { let p = PISTAS.get(f.id); if (!p) PISTAS.set(f.id, p = pista(f)); return p; };
const cent = (s: number) => `${Math.floor(s / 60)}:${(Math.floor((s % 60) * 100 + 1e-6) / 100).toFixed(2).padStart(5, '0').replace('.', ',')}`;
export function placar(d: Duelo): string {
  const { eu, ele, conf, nome } = d, r = ele.r, inf = ele.modo === 'infinito', L = (nome: string, a: string, b: string, dif: string, bom: boolean | null, forte = false) => `<tr class="${forte ? 'forte' : ''}"><th>${nome}</th><td>${a}</td><td>${b}</td><td class="${bom === null ? '' : bom ? 'bom' : 'ruim'}">${dif}</td></tr>`, s = (n: number, t: string) => n ? `${n > 0 ? '+' : '−'}${t}` : 'igual', dt = conf.tempo;
  const ganhou = inf ? conf.venceu.metros : d.tipo === 'tempo' ? conf.venceu.tempo : conf.venceu.pontos, empate = inf ? !conf.metros : d.tipo === 'tempo' ? dt !== null && Math.abs(dt) < .0001 : !conf.pontos;
  return `<div class="dados duelo"><h3 class="${empate ? '' : ganhou ? 'bom' : 'ruim'}">${empate ? nome ? 'Empate!' : 'Empate com o fantasma' : nome ? ganhou ? 'Você venceu o duelo!' : 'Duelo perdido' : ganhou ? inf ? 'Foi mais longe que ele!' : 'Fantasma vencido!' : 'O fantasma levou essa'}</h3><table><tr><td></td><td>Você</td><td>${nome ?? 'Fantasma'}</td><td></td></tr>
    ${inf ? L('Distância', `${pontos(eu.metros)} m`, `${pontos(r.metros)} m`, s(conf.metros, `${pontos(Math.abs(conf.metros))} m`), conf.metros ? conf.metros > 0 : null, true) : L('Tempo', eu.fim === 'win' ? cent(eu.tempo) : 'não chegou', r.fim === 'win' ? cent(r.tempo) : 'não chegou', dt === null ? '' : s(Math.abs(dt) < .005 ? 0 : dt, `${Math.abs(dt).toFixed(2).replace('.', ',')} s`), dt === null || Math.abs(dt) < .005 ? null : dt < 0, d.tipo === 'tempo')}
    ${L('Pontos', pontos(eu.pontos), pontos(r.pontos), s(conf.pontos, pontos(Math.abs(conf.pontos))), conf.pontos ? conf.pontos > 0 : null, !inf && d.tipo === 'pontos')}${L('Precisão', eu.precisao === null ? '–' : eu.precisao + '%', r.precisao === null ? '–' : r.precisao + '%', conf.precisao === null ? '' : s(conf.precisao, `${Math.abs(conf.precisao)}`), conf.precisao ? conf.precisao > 0 : null)}${L('Combo', String(eu.combo), String(r.combo), s(conf.combo, String(Math.abs(conf.combo))), conf.combo ? conf.combo > 0 : null)}</table></div>`;
}
export { relogio, cent };
