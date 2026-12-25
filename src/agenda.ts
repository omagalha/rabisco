import { emDia } from './desafia';
import { cartaz, manda } from './cartaz';
import { MESES, SEMANA, ateMeiaNoite, curta, falta, mais, partes, segunda, semanaEm, type Dia } from './desafios/datas';
import { vigente, type Vigente } from './desafios/eventos';
import { COMPLETO, CORREU, FESTA, JOGOU, desafio, sequencia } from './desafios/motor';
import { pistaDoDia, receita } from './desafios/percurso';
import { DIF, type EstadoDesafios, type Item } from './desafios/tipos';
import { estrela, pedra, pontas, visto } from './desenhos';
import { GRAFITE } from './economia/tabela';
import { pontos, relogio } from './medidas';
import { saldoDe } from './paga';
import { agora } from './relogio';
import type { Save } from './save';
// A central de desafios: cinco divisórias de um caderno. Só carrega quando alguém abre. Lê o estado pronto; não decide nada.
export type Aba = 'hoje' | 'semana' | 'corrida' | 'evento' | 'calendario';
const ABAS: readonly [Aba, string][] = [['hoje', 'Hoje'], ['semana', 'Semana'], ['corrida', 'Corrida do Dia'], ['evento', 'Evento'], ['calendario', 'Calendário']], TINTA = '#1c1c22', VERM = '#d6322c', GRAF = '#8d887c';
const VAZIO = (): Save => ({ fases: {} }) as Save;
const num = (v: number, u?: string) => u === 'm' ? v >= 1000 ? `${(Math.floor(v / 100) / 10).toString().replace('.', ',')} km` : `${Math.floor(v)} m` : u === 's' ? v >= 60 ? relogio(v) : `${Math.floor(v)} s` : u === '%' ? `${Math.floor(v)}%` : pontos(Math.floor(v));
const feito = `<svg class="carimbado" viewBox="-60 -26 120 52" aria-hidden="true"><path d="M-54 -20Q0 -24 54 -19Q57 0 53 20Q0 23 -53 19Q-57 0 -54 -20z" fill="none" stroke="${VERM}" stroke-width="4"/><text text-anchor="middle" y="11" font-family="Caveat Brush" font-size="31" fill="${VERM}">FEITO</text></svg>`;
const lapis = `<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M4 26L8 17L22 3L27 8L13 22z" fill="#ffd440" stroke="${TINTA}" stroke-width="2.2" stroke-linejoin="round"/><path d="M4 26L6 21.500L9 24z" fill="${TINTA}"/></svg>`, festa = `<svg viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="11.500" fill="none" stroke="#7a3fbf" stroke-width="2.6"/><path d="M15 8v14M8 15h14M10 10l10 10M20 10L10 20" stroke="#7a3fbf" stroke-width="2.2" stroke-linecap="round"/></svg>`;

const vale = (id: string) => id[0] === 'd' ? 'diario' as const : id[0] === 's' ? 'semanal' as const : 'evento' as const, bolsa = (n: number) => `<button class="bolsa" data-a="perfil" aria-label="${n} de Grafite. Abrir Meu Caderno">${pedra()}<b>${pontos(n)}</b><small>de Grafite</small></button>`;
export class Agenda {
  private aba: Aba = 'hoje'; private mes = ''; private recado = ''; private foto: Promise<Blob | null> | null = null;
  constructor(private save: () => Save | null, private pinta: () => void, private rival: () => boolean) {}
  entra(a?: Aba) { this.aba = a ?? 'hoje'; this.mes = ''; this.recado = ''; if (this.aba === 'corrida') this.revela(); }
  private get h(): { e: EstadoDesafios; dia: Dia } | null { return emDia(this.save() ?? VAZIO()); }
  act(a: string, v: string) {
    this.recado = ''; if (a === 'aba') { this.aba = v as Aba; this.mes = ''; if (this.aba === 'corrida') this.revela(); }
    else if (a === 'mes') this.vira(+v); else if (a === 'levar') { void this.leva(); return; } this.pinta();
  }
  passa(d: number) { if (this.aba === 'calendario') { this.vira(d); this.pinta(); } }
  html() {
    const h = this.h; if (!h) return `<div class="agenda"><section class="divisorias"><header><button data-a="home">Menu</button></header></section><section class="pagina-a"><p class="nada">Estes desafios foram salvos por uma versão mais nova do jogo.<br>Atualize a página para vê-los.</p></section></div>`;
    const { e, dia } = h, v = vigente(dia), n = (l: Item[]) => `${l.filter(i => i.feito).length}/${l.length}`, conta: Record<Aba, string> = { hoje: n(e.hoje.itens), semana: n(e.semana.itens), corrida: e.corridas[dia]?.chegadas ? visto(true) : '', evento: v ? n(e.eventos[v.chave] ?? []) : '', calendario: '' };
    const corpo = this.aba === 'hoje' ? this.hoje(e, dia) : this.aba === 'semana' ? this.semana(e, dia) : this.aba === 'corrida' ? this.corrida(e, dia, v) : this.aba === 'evento' ? this.evento(e, dia, v) : this.calendario(e, dia);
    return `<div class="agenda"><section class="divisorias"><header><button data-a="home">Menu</button><h2>Desafios</h2></header><nav>${ABAS.map(([k, nome]) => `<button data-a="agenda-aba:${k}" aria-pressed="${this.aba === k}"><span>${nome}</span><small>${conta[k]}</small></button>`).join('')}</nav>${bolsa(saldoDe(this.save())?.grafite ?? 0)}</section><section class="pagina-a a-${this.aba}">${corpo}</section></div>`;
  }
  // Uma tarefa: caixinha, texto, risco de grafite, pontas de lápis para a dificuldade. Tocar leva aonde ela se faz
  private tarefa(i: Item, k: number) {
    const d = desafio(i.id); if (!d) return ''; const sim = !!i.feito, vai = d.grupo === 'dia' ? 'agenda-aba:corrida' : d.grupo === 'infinito' ? 'semfim' : d.grupo === 'pessoa' ? 'skin' : 'mundos', melhor = d.tipo === 'corrida' && d.meta > 1;
    return `<button class="tarefa ${sim ? 'sim' : ''}" style="--i:${k}" data-a="${sim ? 'nada' : vai}" aria-label="${d.texto}. ${DIF[d.dif]}, vale ${GRAFITE[vale(d.id)][d.dif]} de Grafite. ${sim ? 'Feito' : `${num(i.n, d.unidade)} de ${num(d.meta, d.unidade)}`}">${visto(sim)}<span class="oque"><b>${d.texto}</b>${sim ? '' : `<span class="risco"><i style="--v:${Math.min(1, i.n / d.meta)}"></i></span><small>${d.meta === 1 ? 'Ainda não' : `${melhor ? 'Melhor: ' : ''}${num(i.n, d.unidade)} de ${num(d.meta, d.unidade)}`}</small>`}</span>${sim ? feito : `<span class="nivel">${pontas(d.dif, 3)}<small class="vale">${pedra()}${GRAFITE[vale(d.id)][d.dif]}</small></span>`}</button>`;
  }
  private hoje(e: EstadoDesafios, dia: Dia) {
    const n = e.hoje.itens.filter(i => i.feito).length, s = sequencia(e.contas, dia), nome = SEMANA[semanaEm(dia)];
    return `<header class="topo-a"><h2>${nome[0].toUpperCase() + nome.slice(1)}, ${curta(dia)}</h2><small>${n === 3 ? 'trocam à meia-noite' : `valem por mais ${falta(ateMeiaNoite(dia, agora()))}`}</small></header><div class="tarefas">${e.hoje.itens.map((i, k) => this.tarefa(i, k)).join('')}</div><p class="margem">${n === 3 ? 'Página completa. Amanhã tem outra.' : s > 1 ? `${s} dias seguidos rabiscando.` : 'Faça os que quiser. A página de amanhã vem em branco.'}</p>`;
  }
  private semana(e: EstadoDesafios, dia: Dia) {
    const fim = mais(segunda(dia), 6), d = 6 - semanaEm(dia); return `<header class="topo-a"><h2>Semana de ${curta(segunda(dia))} a ${curta(fim)}</h2><small>${d ? `faltam ${d} ${d === 1 ? 'dia' : 'dias'}` : 'acaba hoje'}</small></header><div class="tarefas cinco">${e.semana.itens.map((i, k) => this.tarefa(i, k)).join('')}</div>`;
  }
  private corrida(e: EstadoDesafios, dia: Dia, v: Vigente | null) {
    const r = receita(dia, v?.evento.corrida), m = e.corridas[dia], b = m?.melhor, q = (val: string, n: string) => `<div><b>${val}</b><span>${n}</span></div>`;
    return `<header class="topo-a"><h2>Corrida do Dia</h2><small>${curta(dia)} · acaba em ${falta(ateMeiaNoite(dia, agora()))}</small></header><p class="sobre">${v?.evento.corrida ? `Percurso especial: ${v.evento.nome}. ` : ''}A mesma pista para todo mundo, até a meia-noite. ${['Tranquila', 'Média', 'Difícil'][r.dificuldade - 1]}, ${Math.round(planta(dia, v).metros / 10) * 10} m.${m?.chegadas ? '' : ` <span class="vale">A primeira chegada vale ${pedra()}${GRAFITE.corridaDoDia}</span>`}</p>${planta(dia, v).svg}
      <div class="seis">${q(m?.tempo ? relogio(m.tempo) : '–', 'Melhor tempo')}${q(m?.pontos ? pontos(m.pontos) : '–', 'Maior pontuação')}${q(m?.precisao ? m.precisao + '%' : '–', 'Precisão')}${q(m?.combo ? String(m.combo) : '–', 'Maior combo')}${q(String(m?.tentativas ?? 0), m?.tentativas === 1 ? 'Tentativa' : 'Tentativas')}${q(b ? pontos(b.pontos) : m ? `${m.pct}%` : '–', b ? 'Recorde da pista' : 'Mais longe')}</div>
      <footer>${b ? '<button data-a="agenda-levar">Compartilhar</button>' : ''}${this.rival() ? '<button class="dois" data-a="contra:dia">Contra<br>meu recorde</button>' : ''}<span class="recado">${this.recado}</span><button class="tinta verm" data-a="correr-dia"><b>${m ? 'Correr de novo' : 'Correr'}</b></button></footer>`;
  }
  private evento(e: EstadoDesafios, dia: Dia, v: Vigente | null) {
    if (!v) return `<div class="nada">${festa}<p>Nada marcado nesta página.<br>Quando tiver festa no caderno, ela aparece aqui.</p></div>`;
    return `<header class="topo-a faixa-e" style="--papel-e:${v.evento.papel};--tinta-e:${v.evento.tinta}"><h2>${v.evento.nome}</h2><small>${v.evento.frase}<br>até ${curta(v.ate)}</small></header><div class="tarefas cinco">${(e.eventos[v.chave] ?? []).map((i, k) => this.tarefa(i, k)).join('')}</div>`;
  }
  // ——— Calendário ———
  private vira(d: number) { const h = this.h; if (!h) return; const [a, m] = (this.mes || h.dia.slice(0, 7)).split('-').map(Number), n = a * 12 + m - 1 + d, k = `${Math.floor(n / 12)}-${String(n % 12 + 1).padStart(2, '0')}`; if (k <= h.dia.slice(0, 7) && k >= this.primeiro(h.e, h.dia)) this.mes = k; }
  private primeiro(e: EstadoDesafios, dia: Dia) { return Object.keys(e.calendario).sort()[0] ?? dia.slice(0, 7); }
  private calendario(e: EstadoDesafios, dia: Dia) {
    const mes = this.mes || dia.slice(0, 7), [a, m] = partes(`${mes}-01`), n = new Date(a, m, 0).getDate(), vazios = semanaEm(`${mes}-01`), M = e.calendario[mes] ?? {}, C = e.contas, marcas = (b: number) => `${b & COMPLETO ? estrela(true, 700) : b & JOGOU ? visto(true) : ''}${b & CORREU ? lapis : ''}${b & FESTA ? festa : ''}`, d = (v: number, nome: string) => `<div><b>${pontos(v)}</b><span>${nome}</span></div>`;
    return `<header class="topo-a mes"><button data-a="agenda-mes:-1" ${mes > this.primeiro(e, dia) ? '' : 'disabled'} aria-label="Mês anterior">‹</button><h2>${MESES[m - 1]} ${a}</h2><button data-a="agenda-mes:1" ${mes < dia.slice(0, 7) ? '' : 'disabled'} aria-label="Próximo mês">›</button></header>
      <div class="agendao"><div class="dias" style="--linhas:${Math.ceil((n + vazios) / 7)}">${['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map(q => `<i>${q}</i>`).join('')}${'<span></span>'.repeat(vazios)}${Array.from({ length: n }, (_, k) => { const x = `${mes}-${String(k + 1).padStart(2, '0')}`, b = M[k + 1] ?? 0; return `<span class="${x === dia ? 'hoje' : ''} ${b ? 'foi' : ''}" aria-label="Dia ${k + 1}${b & COMPLETO ? ', todos os desafios' : b & JOGOU ? ', jogou' : ''}${b & CORREU ? ', Corrida do Dia' : ''}${b & FESTA ? ', evento' : ''}"><small>${k + 1}</small><em>${marcas(b)}</em></span>`; }).join('')}</div>
      <aside>${d(C.dias, C.dias === 1 ? 'dia jogado' : 'dias jogados')}${d(sequencia(C, dia), 'seguidos agora')}${d(C.maior, 'maior sequência')}${d(C.diarias + C.semanais + C.eventos, 'desafios feitos')}${d(C.corridas, 'Corridas do Dia')}</aside></div>
      <p class="legenda">${visto(true)}jogou ${estrela(true, 701)}fez os três ${lapis}Corrida do Dia ${festa}evento</p>`;
  }
  // ——— Compartilhar o resultado do dia ——— a imagem fica pronta ao abrir a divisória: o iPhone só deixa compartilhar logo depois do toque
  private revela() { const h = this.h, b = h?.e.corridas[h.dia]?.melhor; this.foto = h && b ? cartaz(planta(h.dia, vigente(h.dia)).cartao(pontos(b.pontos)), 'Alcança essa?', `Corrida do Dia ${curta(h.dia)} · ${relogio(b.tempo)} · ${b.precisao}% · combo ${b.combo}`).catch(() => null) : null; }
  private async leva() { const h = this.h, b = h?.e.corridas[h.dia]?.melhor; if (!h || !b) return; const r = await manda(this.foto, `rabisco-corrida-${h.dia}.png`, `Corrida do Dia ${curta(h.dia)} no RABISCO: ${pontos(b.pontos)} pontos em ${relogio(b.tempo)}, com ${b.precisao}% de precisão. A pista é a mesma para todo mundo hoje. Passa?`); if (r) { this.recado = r; this.pinta(); } }
}
// A pista vista de lado, inteira: altura do chão e onde estão os obstáculos. É a cara do dia
let ultima: { k: string; metros: number; svg: string; cartao: (n: string) => string } | null = null;
function planta(dia: Dia, v: Vigente | null) {
  const k = dia + (v?.evento.corrida ?? ''); if (ultima?.k === k) return ultima; const l = pistaDoDia(receita(dia, v?.evento.corrida)).pronta!(), W = 600, H = 74, F = l.floors.filter(f => f.x1 > 0 && f.x0 < l.end), ys = F.map(f => f.y), a = Math.min(...ys), b = Math.max(...ys, a + 240), X = (x: number) => (Math.max(0, Math.min(l.end, x)) / l.end * W).toFixed(1), Y = (y: number) => (H - 14 - (y - a) / (b - a) * (H - 34)).toFixed(1);
  const CORES = ['#fff3b8', '#a9cbe0', '#ffd0a6', '#a9cbe0', '#ffd0a6']; let chao = '', obs = '', folhas = ''; l.pages.forEach((x, i) => { const x0 = +X(x), x1 = +X(l.pages[i + 1] ?? l.end); folhas += `<rect x="${x0}" y="2" width="${(x1 - x0).toFixed(1)}" height="${H - 4}" fill="${CORES[l.temas[i]]}" opacity=".55"/>${i ? `<path d="M${x0} 2V${H - 2}" stroke="${GRAF}" stroke-width="1.6" stroke-dasharray="4 4"/>` : ''}`; });
  F.forEach((f, i) => { const p = F[i - 1]; chao += `${p && f.x0 - p.x1 < 5 ? 'L' : 'M'}${X(f.x0)} ${Y(f.y)}L${X(f.x1)} ${Y(f.y)}`; }); for (const o of l.obs) if ('hbm'.includes(o.kind)) { const y = +Y(o.y); obs += o.kind === 'b' ? `M${X(o.x0)} ${y - 9}h5` : o.kind === 'm' ? `M${X(o.x1)} ${y}l-3 -3l3 -3l-3 -3` : `M${X(o.x0)} ${y - 1}v-5h4v5`; }
  const dentro = `${folhas}<path d="${chao}" fill="none" stroke="${TINTA}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="${obs}" fill="none" stroke="${VERM}" stroke-width="1.8" stroke-linecap="round"/><path d="M${W - 3} ${Y(F[F.length - 1].y)}v-26l-15 6l15 6" fill="${VERM}" stroke="${TINTA}" stroke-width="2" stroke-linejoin="round"/>`;
  return ultima = { k, metros: l.end / 60, svg: `<svg class="planta" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${dentro}</svg>`,
    cartao: n => `<svg viewBox="0 0 132 132"><rect width="132" height="132" fill="#fffdf6" stroke="${TINTA}" stroke-width="3"/><text x="66" y="20" text-anchor="middle" font-family="Caveat Brush" font-size="13" fill="${GRAF}">Corrida do Dia</text><text x="66" y="50" text-anchor="middle" font-family="Caveat Brush" font-size="32" fill="${VERM}">${n}</text><svg x="6" y="62" width="120" height="56" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${dentro}</svg></svg>` };
}
