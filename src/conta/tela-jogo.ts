import type { Conta } from '.';
import { CONQUISTAS, resumo } from '../conquistas';
import { MUNDOS } from '../conteudo';
import { nivelDe } from '../economia/niveis';
import { tudoSemFim } from '../infinito/temporadas';
import { pontos } from '../medidas';
import { active, slots, type Save } from '../save';
import type { Cofre } from './cofre';
import { lados, type Ficheiro, type Situacao } from './jogo';
// O jogo salvo dentro da aba Conta: situação, comparação, lista da nuvem e cópias. Só desenha
const FASES = MUNDOS.flatMap(m => m.lista);
export function ficheiro(s: Save): Ficheiro {
  const f = FASES.map(id => s.fases[id]).filter(x => (x?.vitorias ?? 0) > 0), q = tudoSemFim(s), e = s.economia, xp = e?.xp ?? 0;
  return { nivel: nivelDe(xp).nivel, xp, grafite: e?.saldo ?? 0, fases: f.length, estrelas: f.reduce((a, x) => a + x.estrelas, 0), figurinhas: Math.min(CONQUISTAS.length, resumo(s.conquistas).obtidas), itens: Object.keys(s.itens?.tem ?? {}).length, recorde: Math.floor(q?.distancia ?? 0), corridas: s.runs };
}
export const quando = (t: number) => { const d = new Date(t); return t && !isNaN(+d) ? `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')} às ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` : 'nunca'; };
const DIZ: Record<Situacao, [string, string]> = {
  solto: ['Só neste aparelho', 'Este jogo ainda não tem dono. Guarde na nuvem para não perder.'], outra: ['De outra conta', 'Este jogo pertence a outra conta. Dá para jogar, mas só ela pode guardar.'], novo: ['Ainda não guardado', 'O jogo é seu, mas ainda não chegou à nuvem.'], igual: ['Guardado', 'A nuvem está igual a este aparelho.'],
  mudou: ['Falta guardar', 'Você jogou depois da última vez.'], nuvem: ['Mais novo na nuvem', 'Outro aparelho guardou depois deste.'], diverge: ['Diferente da nuvem', 'Você jogou aqui e em outro aparelho. Compare e escolha um.'], sumiu: ['Fora da nuvem', 'Este jogo foi tirado da nuvem.'] };
const REDE = { nada: '–', conferindo: 'Conferindo…', ok: 'Conectado', sem: 'Sem internet' };
export function telaJogo(c: Conta, k: Cofre, armada: string, bancada: boolean): string {
  if (bancada) return '<p class="nada">Na bancada de testes não se guarda na nuvem.</p>';
  const o = c.ocupada, volta = (t: string) => `<div class="volta">${b('fecha', 'Voltar')}<h3>${t}</h3></div>`, b = (a: string, t: string, forte = false) => `<button${forte ? ' class="tinta verm"' : ''} data-a="perfil-jogo-${a}"${o ? ' disabled' : ''}>${forte ? `<b>${o ? 'Um instante…' : t}</b>` : t}</button>`, recado = `<p class="recado-d" role="status">${c.recado}</p>`, s = active(), d = (n: string, v: string) => `<div><span>${n}</span><b>${v}</b></div>`;
  if (k.vista === 'vincula' && s) return `<h3>Este jogo passa a ser seu</h3><p>O Jogo ${slots().indexOf(s) + 1} vai pertencer à sua conta, e <b>não poderá ir para outra depois</b>. Ele continua inteiro neste aparelho.</p>${recado}<footer>${b('vincula', 'Vincular e guardar', true)}${b('fecha', 'Agora não')}</footer>`;
  if (k.vista === 'compara' && k.outro) {
    const q = k.outro, i = k.onde(q.vinculo.jogo), daqui = slots()[i], la = ficheiro(q.save), nome = q.de === 'nuvem' ? 'Na nuvem' : q.de === 'anterior' ? 'Versão anterior' : 'Cópia', P = lados(daqui ? ficheiro(daqui) : la, la);
    return `<div class="decide"><h3>${daqui ? 'Qual jogo vale?' : 'Trazer este jogo?'}</h3><p>${daqui ? 'Vale um jogo inteiro: nada é somado. O outro fica em Cópias.' : q.lugar < 0 ? 'Os três lugares deste aparelho estão ocupados. Libere um em Carregar partida.' : `Ele entra no lugar ${q.lugar + 1}, que está vazio. Nenhum outro jogo muda.`}</p><table class="lados"><thead><tr><th></th>${daqui ? '<th>Aqui</th>' : ''}<th>${nome}<small>${quando(q.quando)}</small></th></tr></thead><tbody>${P.map(p => `<tr><th>${p.nome}</th>${daqui ? `<td class="${p.aqui > p.la ? 'mais' : ''}">${pontos(p.aqui)}</td>` : ''}<td class="${daqui && p.la > p.aqui ? 'mais' : ''}">${pontos(p.la)}</td></tr>`).join('')}</tbody></table><div>${c.recado ? recado : ''}<footer>${daqui || q.lugar >= 0 ? b('aceita', !daqui ? 'Trazer' : q.de === 'nuvem' ? 'Ficar com o da nuvem' : 'Voltar a esta cópia') : ''}${daqui && q.de === 'nuvem' ? b('mantem', 'Ficar com o do aparelho') : ''}${b('fecha', 'Deixar como está')}</footer></div></div>`;
  }
  if (k.vista === 'lista') return `${volta('Na nuvem')}${k.la?.length ? `<ul class="na-nuvem">${k.la.map(l => { const i = k.onde(l.id); return `<li><span><b>Nível ${nivelDe(l.xp).nivel}, ${l.fases} ${l.fases === 1 ? 'fase' : 'fases'}, ${l.estrelas} ${l.estrelas === 1 ? 'estrela' : 'estrelas'}</b><small>${quando(l.quando)}${i >= 0 ? ` · é o Jogo ${i + 1} daqui` : ' · não está neste aparelho'}</small></span>${b('ve:' + l.id, i >= 0 ? 'Comparar' : 'Trazer')}${b('tira:' + l.id, armada === 'tira' + l.id ? 'Apagar mesmo?' : 'Tirar')}</li>`; }).join('')}</ul>` : '<p>Nenhum jogo guardado ainda.</p>'}${recado}`;
  if (k.vista === 'copias') { const v = s?.nuvem, L = k.copias(), l = (t: string, q: number, a: string) => `<li><span><b>${t}</b><small>${quando(q)}</small></span>${b(a, 'Ver')}</li>`; return `${volta('Cópias de segurança')}${L.length || k.anteriores.length ? `<ul class="na-nuvem">${L.map(x => { const i = k.onde(x.vinculo.jogo); return l(`Neste aparelho${i >= 0 ? `, Jogo ${i + 1}${v?.jogo === x.vinculo.jogo ? ' (este)' : ''}` : ''}`, x.quando, 'copia:' + x.id); }).join('')}${k.anteriores.map(x => l('Na nuvem, versão anterior deste jogo', x.quando, 'anterior:' + x.rev)).join('')}</ul>` : '<p>Nenhuma ainda. Uma cópia é feita sozinha antes de cada troca.</p>'}${recado}`; }
  const e = k.estado(), n = s?.nuvem && s.nuvem.dono === c.ficha?.id ? s.nuvem : null, compara = e === 'diverge' || e === 'nuvem';
  return `<div class="campos">${d('Este jogo', s ? `Jogo ${slots().indexOf(s) + 1}` : 'Nenhum')}${d('Salvamento', s ? DIZ[e][0] : '–')}${d('Conexão', REDE[c.rede])}${d('Última sincronização', e === 'sumiu' || !n?.quando ? 'Nunca' : quando(n.quando))}${d('Na nuvem', k.la ? `${k.la.length} de 3 jogos` : '–')}</div>${c.recado ? recado : `<p>${s ? DIZ[e][1] : 'Comece um jogo, ou traga um da nuvem.'}</p>`}
    <footer class="tres">${s && e !== 'outra' ? b('guarda', compara ? 'Comparar' : 'Guardar na nuvem', true) : ''}${b('lista', 'Restaurar progresso')}${b('copias', 'Cópias')}</footer>`;
}
