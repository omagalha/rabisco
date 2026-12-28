import { doFuturo } from '../economia/carteira';
import type { Item } from '../desafios/tipos';
import { ESQUEMA, migra, type Dados } from '../migra';
import type { Save } from '../save';
// O jogo salvo como vai para a nuvem, e a comparação entre dois. Sem rede, tela nem armazenamento.
// Regra da casa: nunca se junta, soma nem mistura. Um lado inteiro vale; o outro vira cópia de segurança.
export interface Vinculo { dono: string; jogo: string; rev: number; marca: string; quando: number; tentou?: string; feito?: string; tentouFeito?: string } // feito = a essência do que a nuvem tem, para saber se ele jogou depois; tentouFeito = a do que foi mandado. dono = id da conta; jogo = número deste jogo salvo; rev e marca = o que a nuvem tinha na última vez; tentou = o que foi mandado e pode ter ficado sem resposta
export interface Versoes { v: number; esquema: number }
export const GRANDE = 400000; // bytes: o mesmo limite do servidor
// Impressão digital de 64 bits. Só para saber se mudou; não protege nada
export function marcaDe(t: string): string {
  let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909);
  return (b >>> 0).toString(16).padStart(8, '0') + (a >>> 0).toString(16).padStart(8, '0');
}
// O texto que viaja: o jogo inteiro, menos o vínculo, que é deste aparelho
export function embrulha(s: Save, q: Versoes): string { const { nuvem: _, ...save } = s; return JSON.stringify({ v: q.v, esquema: q.esquema, save }); }
// Só o que o jogador fez. O sorteio do dia, avisos já vistos e contas de hoje mudam sozinhos ao abrir o jogo: não podem virar envio nem conflito.
// Depois do ~ vem o andamento dos desafios, que zera na virada do dia: por isso só conta como novidade quando há algo feito (veja semNovidade)
export function essencia(s: Save): string {
  const { nuvem: _, corridas: _c, economia: e, desafios: d, conquistas: c, itens: i, ...resto } = s, { ultimo: _u, ...contas } = d?.contas ?? { ultimo: '' };
  const l = (k: string, c?: Item[]) => { const x = (c ?? []).filter(i => i.n > 0 || i.feito).map(i => `${i.id}:${i.n}`).join(); return x && `${k}=${x}`; };
  return marcaDe(JSON.stringify([resto, e && [e.ganho, e.gasto, e.xp, e.seq, e.titulo, e.emblema, e.doDia], d && [contas, Object.keys(d.livro ?? {}).length], c && Object.keys(c.desbloqueadas ?? {}).sort(), i && [Object.keys(i.tem ?? {}).sort(), i.favoritos ?? []]])) + '~' + [l(d?.hoje?.chave ?? '', d?.hoje?.itens), l(d?.semana?.chave ?? '', d?.semana?.itens), Object.entries(d?.eventos ?? {}).map(([k, v]) => l(k, v)).filter(Boolean).join(';')].join('|');
}
export function semNovidade(antes: string, agora: string): boolean { const [a, x = ''] = antes.split('~'), [b, y = ''] = agora.split('~'), X = x.split('|'); return a === b && y.split('|').every((p, i) => !p || p === X[i]); }
export type Aberto = { save: Save } | { erro: 'novo' | 'ruim' };
const objeto = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const doDepois = (v: unknown) => objeto(v) && typeof v.versao === 'number' && v.versao > 1;
export function desembrulha(t: string, pontuacao: number): Aberto {
  let d: unknown; try { d = JSON.parse(t); } catch { return { erro: 'ruim' }; }
  if (!objeto(d) || typeof d.v !== 'number' || typeof d.esquema !== 'number' || !objeto(d.save)) return { erro: 'ruim' }; const s = d.save;
  if (d.v > pontuacao || d.esquema > ESQUEMA || doFuturo(s.economia) || doDepois(s.itens) || doDepois(s.semFimT) || doDepois(s.alem)) return { erro: 'novo' }; // guardado por um jogo mais novo que este: ninguém mexe
  if (!objeto(s.skin) || !objeto(s.fases) || !objeto(s.total) || typeof s.runs !== 'number') return { erro: 'ruim' };
  delete s.nuvem; const q: Dados = { v: d.v, esquema: d.esquema, active: 0, slots: [s as unknown as Save] }; try { migra(q, pontuacao); } catch { return { erro: 'ruim' }; } return { save: q.slots[0]! };
}
export function novoNumero(): string { const b = crypto.getRandomValues(new Uint8Array(16)); b[6] = b[6] & 15 | 64; b[8] = b[8] & 63 | 128; const h = [...b].map(x => x.toString(16).padStart(2, '0')).join(''); return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`; }

export interface Linha { id: string; vaga: number; rev: number; marca: string; quando: number; fases: number; estrelas: number; xp: number } // um jogo na nuvem, sem o conteúdo
export type Situacao = 'solto' | 'outra' | 'novo' | 'igual' | 'mudou' | 'nuvem' | 'diverge' | 'sumiu';
export const mesma = (n: Vinculo, l: Linha) => l.rev === n.rev && l.marca === n.marca; // a nuvem está como este aparelho a deixou (a revisão sozinha não basta: um jogo tirado e guardado de novo recomeça do 1)
// solto = de visitante; outra = de outra conta; novo = vinculado, mas ainda não chegou lá; mudou = só aqui; nuvem = só lá; diverge = nos dois
export function situacao(n: Vinculo | undefined, dono: string, marca: string, la: readonly Linha[] | null, feito = ''): Situacao {
  if (!n) return 'solto'; if (n.dono !== dono) return 'outra'; const aqui = marca !== n.marca && !(feito && n.feito && semNovidade(n.feito, feito)), l = la?.find(x => x.id === n.jogo);
  if (!la) return n.rev ? aqui ? 'mudou' : 'igual' : 'novo'; // sem internet: só o que este aparelho sabe
  if (!l) return n.rev ? 'sumiu' : 'novo'; if (l.marca === marca) return 'igual'; return mesma(n, l) ? aqui ? 'mudou' : 'igual' : aqui ? 'diverge' : 'nuvem';
}
// Os números lado a lado
export interface Ficheiro { nivel: number; xp: number; grafite: number; fases: number; estrelas: number; figurinhas: number; itens: number; recorde: number; corridas: number; jogou?: number } // jogou: a última vez que ele ganhou alguma coisa
export interface Par { nome: string; aqui: number; la: number }
const NOMES: readonly [Exclude<keyof Ficheiro, 'jogou'>, string][] = [['nivel', 'Nível'], ['xp', 'XP'], ['grafite', 'Grafite'], ['fases', 'Fases'], ['estrelas', 'Estrelas'], ['figurinhas', 'Conquistas'], ['itens', 'Cosméticos'], ['recorde', 'Sem fim (m)'], ['corridas', 'Corridas']];
export const lados = (aqui: Ficheiro, la: Ficheiro): Par[] => NOMES.map(([k, nome]) => ({ nome, aqui: aqui[k], la: la[k] }));
