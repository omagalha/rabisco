import { CONQUISTAS } from '../conquistas';
import { ABERTAS, MUNDOS } from '../conteudo';
import { desafio } from '../desafios/motor';
import type { Save } from '../save';
import { credita, marcaPremiada, pago, somaDoDia, type Economia, type LinhaDoAcerto, type Origem } from './carteira';
import { GRAFITE, LARGADA, PASSO, XP } from './tabela';
const FASES = MUNDOS.flatMap(m => m.lista);
// O que o jogo salvo prova e ainda não foi pago. A mesma conta serve ao fim de cada corrida, ao abrir um jogo antigo e a uma atualização futura: quem decide é a chave, não o momento.
export interface Devido { chave: string; origem: Origem; ref: string; nome: string; grafite: number; xp: number }
export const nomeDaFase = (id: string) => { const m = /^caderno-(\d+)-fase-0?(\d+)$/.exec(id); return m ? `Fase ${m[1]}-${m[2]}` : id; };
type Prova = Pick<Save, 'fases' | 'conquistas' | 'desafios'>;
export function devidos(s: Prova, e: Economia): Devido[] {
  const l: Devido[] = [], poe = (chave: string, origem: Origem, ref: string, nome: string, grafite: number, xp: number) => { if (!pago(e, chave)) l.push({ chave, origem, ref, nome, grafite, xp }); };
  for (const id of FASES) { // todas as fases cadastradas: um caderno novo passa a pagar sozinho, e cada prêmio tem a sua chave
    const f = s.fases[id]; if (!f) continue; const n = nomeDaFase(id);
    if (f.vitorias > 0) { poe(`fase/${id}`, 'fase', id, `${n} vencida`, GRAFITE.fase, XP.fase); if (f.estrelas >= 2) poe(`estrela/${id}/2`, 'estrela', id, `${n}: 2ª estrela`, GRAFITE.estrela2, XP.estrela2); if (f.estrelas >= 3) poe(`estrela/${id}/3`, 'estrela', id, `${n}: 3ª estrela`, GRAFITE.estrela3, XP.estrela3); }
    for (const d of new Set(f.desafios)) poe(`proeza/${id}/${d}`, 'proeza', id, ABERTAS[id.slice(0, 9)]?.find(q => q.id === id)?.desafios.find(q => q.id === d)?.nome ?? `${n}: desafio da fase`, GRAFITE.proeza, XP.proeza); }
  for (const m of MUNDOS) if (m.lista.every(id => (s.fases[id]?.vitorias ?? 0) > 0)) poe(`caderno/${m.id}`, 'caderno', m.id, `Caderno ${m.ordem} concluído`, GRAFITE.caderno, XP.caderno);
  const D = s.conquistas?.desbloqueadas; if (D) for (const c of CONQUISTAS) if (Object.prototype.hasOwnProperty.call(D, c.id)) poe(`figurinha/${c.id}`, 'figurinha', c.id, c.nome, GRAFITE.figurinha[c.raridade], XP.figurinha[c.raridade]);
  for (const k of Object.keys(s.desafios?.livro ?? {})) { const p = k.split('/'), o = p[0], dif = +p[2] as 1 | 2 | 3; // o livro dos desafios já garante uma vez só; a carteira confere de novo, por data
    if (o === 'dia') poe(k, 'dia', p[1], 'Corrida do Dia', GRAFITE.corridaDoDia, XP.corridaDoDia); else if ((o === 'diario' || o === 'semanal' || o === 'evento') && dif >= 1 && dif <= 3) poe(k, o, k, desafio(p[3])?.texto ?? 'Desafio', GRAFITE[o][dif], XP[o][dif]); }
  return l;
}
// Paga um por um: cada prêmio é uma transação com a sua referência
export function paga(s: Prova, e: Economia, quando: number): Devido[] { return devidos(s, e).filter(d => credita(e, { chaves: [d.chave], origem: d.origem, grafite: d.grafite, xp: d.xp, ref: d.ref, quando })); }

const GRUPO: Partial<Record<Origem, string>> = { fase: 'Fases concluídas', estrela: 'Estrelas a mais', caderno: 'Cadernos terminados', proeza: 'Desafios das fases', figurinha: 'Figurinhas do álbum', diario: 'Desafios do dia', semanal: 'Desafios da semana', dia: 'Corridas do Dia', evento: 'Desafios de evento' };
// Acerto de contas de um jogo salvo que já existia. Junta por assunto: uma transação por linha do resumo.
// primeira: também paga o que as somas antigas provam (chegadas repetidas, metros, recorde). Nunca paga o que não está registrado
export function acerta(s: Save, e: Economia, quando: number, primeira: boolean): LinhaDoAcerto[] {
  const G = new Map<Origem, Devido[]>(), sai: LinhaDoAcerto[] = [], visto: Record<string, true> = {}; for (const d of devidos(s, e)) { if (d.origem === 'semanal' || d.origem === 'diario') { const k = d.origem + d.chave.split('/').slice(1, 3).join('/'), n = d.origem === 'semanal' ? [0, 2, 2, 1][+d.chave.split('/')[2]] : 1; let i = 0; while (visto[k + '#' + i]) i++; if (i >= n) continue; visto[k + '#' + i] = true; } (G.get(d.origem) ?? G.set(d.origem, []).get(d.origem)!).push(d); }
  for (const [o, l] of G) { const g = l.reduce((a, d) => a + d.grafite, 0), xp = l.reduce((a, d) => a + d.xp, 0); if (credita(e, { chaves: l.map(d => d.chave), tipo: 'compensacao', origem: o, grafite: g, xp, ref: `${l.length}`, quando })) sai.push({ nome: GRUPO[o] ?? o, n: l.length, grafite: g, xp }); }
  if (primeira) {
    const T = s.total, q = s.semFim, voltas = Object.values(s.fases).map(f => Math.max(0, f.vitorias - 1)), g1 = voltas.reduce((a, n) => a + Math.min(n, 10) * GRAFITE.repete + Math.max(0, n - 10) * 4, 0), g2 = q ? Math.floor(Math.max(0, q.metros - LARGADA * q.partidas) / PASSO) + (q.partidas > 1 && q.distancia >= 250 ? GRAFITE.recorde : 0) : 0, m = Math.floor((T?.metros ?? 0) + (q?.metros ?? 0));
    const xp = Math.round(m / 6 + (T?.perfeitos ?? 0)), n = (T?.partidas ?? 0) + (q?.partidas ?? 0); if (credita(e, { chaves: ['acerto/corridas'], tipo: 'compensacao', origem: 'antes', grafite: g1 + g2, xp, ref: `${n}`, quando })) sai.push({ nome: 'Corridas que você já fez', n, grafite: g1 + g2, xp });
    if (q) marcaPremiada(e, q.distancia); const c = Object.values(s.desafios?.corridas ?? {}).reduce((a, x) => a + x.tentativas, 0); if (c) somaDoDia(e, 0, 0, c);
  }
  return sai;
}
