import { conta as jogador } from './conta';
import { valendo } from './comunidade/valendo';
import { ABERTO, convite } from './salas/endereco';
import type { AoVivo } from './salas/corrida';
import { Automatico } from './automatico';
import '@fontsource/caveat-brush/latin-400.css';
import '@fontsource/patrick-hand/latin-400.css';
import './style.css';
import { Game } from './game';
import { bindInput, type Dir } from './input';
import { Renderer, THEMES } from './render';
import { Animator, type Rig } from './skeleton';
import { carregar, deslizar, music, perseguir, rolar, setVolume, sfx, silencia, trazer, trazHistoria, trazManobras } from './audio';
import { Hud } from './hud';
import { hexOf, PADRAO } from './skins';
import { active, calmo, cfg, persist } from './save';
import { UI, type Pose, type Screen } from './ui';
import { ESTILOS, ESTILO_DO_TEMA, adianta, aosPoucos, faixasDe, falta, kitPronto, paginaPronta, preparar, temaPronto, usarTemas } from './cenario';
import { logotipo, vestir } from './traco';
import { DO_PROLOGO, Tutorial } from './tutorial';
import { anota, cenaAntes, cenaDepois, type CenaId } from './historia/roteiro';
import type { Kit, Palco } from './historia';
import { Estante } from './replay/estante';
import { Gravador } from './replay/gravador';
import { FISICA, impressao, novoId, situacao as situacaoDe } from './replay/identidade';
import { confronta, Disputa, maisLonge, melhorPontos, melhorTempo, type Placar, type Tipo } from './replay/comparacao';
import type { Adversario } from './replay/adversario';
import type { Corrida as Gravada, Meta, Resumo } from './replay/formato';
import type { Visor } from './replay/visor';
import { Rival } from './replay/rival';
import type { Falha, Laudo, Treino } from './treino';
import type { Oficina } from './oficina';
import type { Trecho } from './oficina/largada';
import { acha, decodifica, guardaBytes, leBytes, podaRecebidos, refaz, type Desafio } from './replay/desafio';
import { CorridaInvalida } from './replay/formato';
import { nomeDe } from './ui';
import { gerada, type Duelo } from './replay/duelo';
import { receita } from './desafios/percurso';
import { avisa } from './atos';
import { ABERTAS, MUNDOS, PRIMEIRA, abreMundo, buscaFase, faseAberta, mundoAberto, mundoAtual, mundoDe, pista, proxima } from './conteudo';
import type { Fase } from './conteudo/tipos';
import { CAMPANHA, CORRIDA_DO_DIA, DO_ALEM, INFINITO, LABORATORIO, OFICINA, PROLOGO, SALA, TREINO, type Ensaio, type Partida } from './modos';
import { desafia, emDia, type Fim } from './desafia';
import { vigente } from './desafios/eventos';
import { diaDe, type Dia } from './desafios/datas';
import { anota as anotaHabilidades } from './habilidades';
import { LAB_2, agora as hora } from './relogio';
import { sementeNova } from './infinito/gerador';
import { ATUAL, edicaoDe, papeisDe, regraDaEdicao, type Edicao } from './infinito/edicoes';
import { abreMarcas, marcasDaEdicao, prova, TEMPORADAS, temporadaEm } from './infinito/temporadas';
import { fimSemFim, novoSemFim, registraSemFim, type Marca_ } from './infinito/registro';
import { resultado } from './resultado';
import { Avisos } from './avisos';
import { premia } from './premia';
import { economia, recebe, type Corrida as Paga } from './paga';
import { recebeItens } from './estojo';
import { ehAlem, leAlem, recolhe, registraAlem } from './alem';
import { enfeitado, pintor, trazPintor } from './cosmeticos/pintor';
import { MAX, STAGES } from './flow';
import { provas } from './conquistas/provas';
import type { Corrida } from './conquistas/tipos';
import type { Skin } from './skins';
import type { Save } from './save';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const stage = $('stage'), hud = $('hud'), abertura = $('abertura'), logo0 = $<HTMLCanvasElement>('logo0'), espia = $<HTMLCanvasElement>('espia'); vestir(stage);
const estante = new Estante(), recebidas = new Estante(undefined, 'r:', podaRecebidos), entra = () => { void estante.entra(active()); void recebidas.entra(active()); }; entra(); // recebidas: duelos que outras pessoas mandaram, à parte das corridas do jogador
const view = new Renderer($<HTMLCanvasElement>('c'));
let rotated = false, mode: 'boot' | 'menu' | 'play' | 'pause' | 'volta' | 'end' | 'lab' | 'cena' | 'replay' | 'oficina' = 'boot', game: Game, anim: Animator, rig: Rig, time = 0; const planted = [false, false];

// Em pé, a tela inteira gira 90°: funciona mesmo com a rotação do celular travada.
function fit() {
  const w = innerWidth, h = innerHeight, antes = rotated; rotated = h > w; if (antes !== rotated) pause(); // virou o aparelho no meio da corrida: espera o jogador
  const L = Math.max(w, h), A = Math.min(w, h); stage.style.setProperty('--u', Math.max(.78, Math.min(1.75, A / 390, L / 740)).toFixed(3)); stage.toggleAttribute('data-gira', rotated);
  stage.style.width = (rotated ? h : w) + 'px'; stage.style.height = (rotated ? w : h) + 'px';
  stage.style.transform = rotated ? `translateX(${w}px) rotate(90deg)` : 'none'; view.resize(rotated ? h : w, rotated ? w : h);
}
const Q = new URLSearchParams(location.search), lab = Q.has('lab') || LAB_2; if (lab) trazManobras();
let oficial = !lab && !Q.has('dev') && !Q.has('test'), traje: Skin | null = null, hoje: Dia = diaDe(hora()); // só corrida de verdade vale figurinha: nada de laboratório, bancada ou teste. traje e hoje = a aparência e o dia no começo da corrida
const provar = provas(() => Math.max(0, Math.floor(game.percorrido / 60)));
let fase = lab ? ABERTAS.laboratorio[0] : PRIMEIRA, partida: Partida | null = null; // a fase escolhida e a corrida em andamento
let janela = ''; // os papéis que a viagem do modo sem fim tem na memória
async function escolheFase(id: string) { const f = await buscaFase(id); if (f) { fase = f; usarTemas(pista(f).temas!); } return !!f; }
function start(g: Game, chase = true) { aosPoucos(false); view.adesivos = view.etiquetas = null; janela = ''; game = g; g.aoDeslocar = d => { anim.desloca(d); view.desloca(d); }; if (!chase) g.era.on = false; anim = new Animator(); view.snap(0, 0); rig = anim.update(g.v, 0); planted[0] = planted[1] = false; }
const meter = new Hud(), tutorial = new Tutorial($('bilhete'), $('gesto'));
let auto = new Automatico(0), graf = -1; // no automático, o nível desce sozinho se o aparelho não acompanhar
const applyCfg = () => { setVolume(cfg.musica, cfg.efeitos); view.tremor = cfg.tremor; view.calmo = calmo(); stage.toggleAttribute('data-calmo', view.calmo); if (graf !== cfg.graficos) { graf = cfg.graficos; auto = new Automatico(((navigator as { deviceMemory?: number }).deviceMemory ?? 8) <= 3 ? 1 : 0); muda = false; view.alivio = 0; view.quality = 1; view.setNivel(graf ? graf - 1 : auto.nivel); view.resize(); } };

// Uma folha passa por cima e revela a cena nova já em andamento
function passaFolha() { const f = $('folha'); f.classList.remove('passa'); if (view.calmo) return; void f.offsetWidth; f.classList.add('passa'); }
const ui = new UI($('ui'), {
  play(f) { if (chamando) return; if (!f && !treino && oficina?.testando) { oficina.denovo(); return; } if (!f && treino) { tentativa(); return; } if (!f && rival && (rival.nome || rival.onde === 'campanha')) { revanche(); return; } rival = null; if (f) fase = f; const s = active(), c = lab ? null : cenaAntes(fase.id, s), vai = () => corre((lab ? LABORATORIO : ehAlem(fase) ? DO_ALEM : CAMPANHA).prepara({ fase }, active())); if (!c) vai(); else if (c === 'prologo') jogaPrologo(vai); else encena(c, vai); },
  semFim() { rival = null; const v = valendo.semente(); if (v) proxSemente = v; else if (!pronta(proxSemente)) { const t = [0, 1, 2, 3, 4].filter(temaPronto); if (t.length) proxSemente = sementeCom(new Set(t)); } valendo.larga(proxSemente); corre(INFINITO.prepara({ semente: proxSemente }, active())); voltas++; },
  preparaSemFim() { trazer(0); trazManobras(); const l = [proxSemente, ...valendo.sementes]; if (l.some(s => !pronta(s))) usarTemas([...new Set([...game.level.temas, ...l.map(s => papeisDe(ATUAL, s)[0])])]); },
  dia(outra) { if (chamando) return; if (outra && rival?.onde === 'dia') { revanche(); return; } rival = null; const s = active(), d = (s && emDia(s)?.dia) || diaDe(hora()); corre(CORRIDA_DO_DIA.prepara({ data: d, extra: vigente(d)?.evento.corrida }, s)); },
  preparaDia() { trazer(0); const s = active(), d = (s && emDia(s)?.dia) || diaDe(hora()); usarTemas([...new Set([...CORRIDA_DO_DIA.prepara({ data: d, extra: vigente(d)?.evento.corrida }, s).pista.temas!, ...game.level.temas])]); },
  encerra() { finish(); },
  resume() { ui.show(''); hud.hidden = false; mode = 'volta'; voltaT = 0; voltaN = 0; },
  quit(s = 'home') { if (treino) { fimDoTreino(false); return; } if (oficina?.testando) { oficina.volta(); return; } largou(); passaFolha(); lobby(lab ? 'lab' : s); },
  fases: () => ABERTAS[fase.mundo], atual: () => fase, borracha: () => { const e = mundoDe(fase.mundo)?.estilo ?? 0; return view.borracha(ESTILOS[e] ? e : 0); },
  abre: m => (sonsDe(mundoDe(m)?.estilo), abreMundo(m)).then(l => l.length > 0, () => false),
  prepara(f) { if (cenaAntes(f.id, active())) void trazCenas(); if (lab) trazer(0); else sonsDe(mundoDe(f.mundo)?.estilo); usarTemas([...pista(f).temas!, ...game.level.temas]); }, // desenha os cenários enquanto o jogador lê os detalhes
  changed() { applyCfg(); if (mode === 'menu' && (ui.screen === 'skin' || ui.screen === 'vitrine')) { game.troca(hexOf(ui.skin)); } },
  oficina: { abre: abreOficina, testando: () => !!oficina?.testando },
  palco: { // o que o multiplayer pede ao jogo: desenhar a pista, largar, parar
    async prepara(p) { if (p.fonte) { trazer(0); trazManobras(); } else sonsDe(p.estilo); await papeis_(p.temas ?? [0]); },
    larga(p, cria) { largou(); rival = null; disputa = null; adv = null; rec = null; view.rival = null; placa.abre(null); partida = { modo: SALA, fase: null, pista: p, aula: false, ensaio: true }; traje = { ...ui.skin }; sfx.recomeca(); passaFolha(); usarTemas(p.temas ?? [0]); start(new Game(false, false, p)); aoVivo = cria(game); errors = 0; venceu = false; bracos = 0; chegou = false; mode = 'play'; ui.show(''); hud.hidden = false; meter.reset(hexOf(ui.skin), game.level.pages, game.level.end, 0); tutorial.comeca(false); },
    para() { aoVivo = null; view.vivos = []; mode = 'end'; hud.hidden = true; silencia(); aosPoucos(false); fimT = time; ui.show('salas'); }, correndo: () => !!aoVivo, menu: () => { passaFolha(); partida = null; lobby(); }, el: $('placar-v'), conta: $('retoma'), bipe: u => sfx.ui(u ? 'ui_confirm' : 'ui_click') },
  pose, nivel: () => view.nivel, abriu: reconhece, mudou: s => { avisos.tela(s); jogador.tela(s); valendo.tela(s); }, retrato: s => miniatura(JSON.stringify(s), 3),
  corridas: { estante, rivais, duela, assiste, repete, situacao, veio: () => rival, gravada: () => gravada, recebidas, recebe: recebeDuelo, aceita, revanche, abreRecebida, desafio: () => desafio && { meta: desafio.c.meta, vale: desafio.d.vale, porque: desafio.porque, aberto: desafio.aberto } },
  treino: { treinando: () => !!treino, examina: examinaUltima, treina: treinaFalha },
  lab2: LAB_2 ? { corridas: () => estante.fichas.map(f => f.meta).filter(m => m.r.erros > 0 || m.r.fim !== 'win').reverse().map(m => ({ m, nome: TR?.nomeDaCorrida(m) ?? '' })), abre: abreLaudo } : null,
  historia: { ver: id => encena(id as CenaId, () => { passaFolha(); lobby('perfil'); }), prologo: () => jogaPrologo(() => { passaFolha(); lobby('perfil'); }), traz: () => { void trazCenas(); }, pula: () => { acabaPrologo(); }, noPrologo: () => partida?.modo === PROLOGO && (mode === 'pause' || mode === 'play') },
});
const avisos = new Avisos($('aviso'), id => { void ui.abreAlbum(id); }, aba => { if (aba.startsWith('item')) void ui.abreVitrine('colecao', aba.slice(5)); else if (aba === 'perfil') void ui.abrePerfil(); else void ui.abreAgenda(aba as 'hoje'); });
// Jogo salvo aberto: o que ele já prova vira figurinha, num recado só
function reconhece() { const s = active(); entra(); veste(); if (!s || !oficial) return; const antes = s.conquistas, n = premia(s), tinha = !!s.economia && !!s.itens; economia(s); const itens = recebeItens(s); if (enfeitado(s.skin)) void trazPintor(); if (itens.length || s.conquistas !== antes || !tinha || (s.economia?.acerto && !s.economia.acerto.visto)) persist(); if (!s.economia?.acerto || s.economia.acerto.visto) avisos.poe(n, true); } // o acerto de contas já fala das figurinhas
// Fim de corrida: chamado depois de atualizar as marcas e antes de gravar
function ganha(c: Omit<Corrida, 'registrada' | 'skin'>) { const s = active(); if (s && oficial) avisos.poe(premia(s, { ...c, registrada: true, skin: traje ?? undefined })); }
// Grafite e XP: por último, com as marcas, os desafios e as figurinhas já no lugar. Vai tudo na mesma gravação
function rendeu(q: Omit<Paga, 'id' | 'dia' | 'limpo'>) { const s = active(); if (!s || !oficial) return null; const r = recebe(s, { ...q, id: corridaId, dia: hoje, limpo: provar(q.r.metros).limpo }); avisos.itens(recebeItens(s)); if (r && r.depois.titulo !== r.antes.titulo) avisos.titulo(r.depois.nivel, r.depois.titulo); return r; }
let corridaId = '';
// Desafios: contam ao fim de qualquer corrida de verdade. Quem larga no meio ainda soma o que fez (saltos, metros), mas não prova façanha nem conta como partida
const conta = (q: Omit<Fim, 'dia' | 'sequencia' | 'limpo' | 'skin'>) => { const s = active(); if (!s || !oficial) return null; const r = desafia(s, { ...q, dia: hoje, sequencia: game.sequencia, limpo: provar(q.r.metros).limpo, skin: traje }); avisos.missoes(r); return r; };
// Além do Caminho: fragmentos achados e as peças que eles abrem. Achar de novo não repete nada
function colheu(s: Save | null, ids: readonly string[]): string[] { if (!s || !ids.length) return []; s.alem = leAlem(s.alem); const n = recolhe(s.alem, ids, hora()); if (n.length && oficial) avisos.itens(recebeItens(s)); return n; }
function finishAlem() {
  mode = 'end'; hud.hidden = true; if (game.over !== 'win') sfx.derrota(); fimT = time; const P = partida!, f = P.fase!, s = P.ensaio ? null : active(), r = resultado(game), rota = game.rota, achados = [...game.level.rotas?.achados ?? []]; guarda(r); let reg = null, novos: string[] = [];
  if (s) { s.alem = leAlem(s.alem); reg = registraAlem(s.alem, f, r, rota); novos = colheu(s, achados); persist(); } // só o campo alem: nada de fases, total, desafios, figurinhas, Grafite ou XP
  ui.end({ r, reg, fase: f, liberou: null, caderno: null, ganhou: null, alem: { reg, rota, novos } });
}
function largou() {
  if (mode !== 'pause' || !partida || partida.ensaio || partida.modo === LABORATORIO || game.over || game.tempo < 1) return; const inf = partida.modo === INFINITO, r = inf ? fimSemFim(game, '') : resultado(game);
  if (partida.modo === DO_ALEM) { if (colheu(active(), game.level.rotas?.achados ?? []).length) persist(); return; } // largou no meio: o que ele achou é dele
  const m = inf ? 'infinito' : partida.modo === CORRIDA_DO_DIA ? 'dia' : 'campanha';
  if (conta({ modo: m, fase: partida.fase?.id, concluiu: false, largou: true, r })) { ganha({ modo: 'diario', resultado: { ...r, fim: 'parou' } }); rendeu({ modo: m, fase: partida.fase?.id, concluiu: false, largou: true, r }); persist(); }
}
// Evento no ar: o enfeite do fundo baixa só nesse período
function hojeDia() { const s = active(); return (s && emDia(s)?.dia) || diaDe(hora()); } // o mesmo dia para tudo: desafios, Corrida do Dia e enfeite
setInterval(() => { if (mode === 'menu' && !document.hidden) veste(); }, 15000); // menu aberto na virada da meia-noite: o enfeite entra ou sai sozinho
let vestido = ''; function veste() { const e = vigente(hojeDia())?.evento.enfeite ?? ''; if (e === vestido) return; vestido = e; if (!e) { view.enfeite = null; return; } void import('./enfeites').then(m => { if (vestido === e) view.enfeite = m.enfeite(e); }, () => { vestido = ''; }); }
const sonsDe = (e: number | undefined) => { if (e) trazer(e as 1 | 2 | 3 | 4 | 5 | 6); }; // os sons de cada caderno chegam junto com ele
// ——— História ——— as cenas passam entre uma corrida e outra, nunca durante. Só baixam quando vão passar; se não chegarem a tempo, o jogo segue sem elas
let CENAS: typeof import('./historia') | null = null, palco: Palco | null = null, chamando = false, depoisDoPrologo: (() => void) | null = null;
const trazCenas = () => { trazHistoria(); return CENAS ? Promise.resolve(CENAS) : import('./historia').then(m => CENAS = m, () => null); };
const kit = (): Kit => ({ temas: THEMES, papel: i => view.papel(i), borracha: e => view.borracha(ESTILOS[e] ? e : 0), skin: ui.skin, calmo: view.calmo, nivel: view.nivel, som: (n, f) => { sfx.historia(n, f); }, vira: passaFolha });
function encena(id: CenaId, depois: () => void) {
  if (chamando) return; chamando = true; void Promise.race([trazCenas(), new Promise<null>(ok => setTimeout(ok, 2600, null))]).then(m => {
    chamando = false; if (!m) { depois(); return; } silencia(); hud.hidden = true; tutorial.comeca(false); passaFolha();
    const k = kit(), este: Palco = palco = m.abre($('cena'), id, k, () => { const s = active(); if (s) { anota(s, id); persist(); } palco = null; mode = 'end'; depois(); este.fecha(); }); ui.show(''); mode = 'cena'; // k.skin é a do momento em que a cena abre
  });
}
function jogaPrologo(depois: () => void) { encena('prologo', () => { depoisDoPrologo = depois; doPrologo(); }); }
function doPrologo(extra?: string) { corre(PROLOGO.prepara({ extra }, active())); game.era.gap = game.era.dist = 205; } // ela já começa à vista
function acabaPrologo() { const d = depoisDoPrologo ?? (() => { lobby(); }); depoisDoPrologo = null; partida = null; mode = 'end'; hud.hidden = true; ui.show(''); encena('titulo', d); }
// ——— Corridas gravadas ——— a estante guarda as deste jogo salvo; rival diz contra quem é a corrida; adv é quem corre ao lado
interface Quem { onde: 'campanha' | 'dia' | 'infinito'; fase?: Fase; edicao?: Edicao } // edicao: no modo sem fim, de qual gerador. Sem ela, o atual
let aoVivo: AoVivo | null = null; // só durante uma corrida de sala
let rec: Gravador | null = null, rival: { onde: Quem['onde']; tipo: Tipo; id: string; nome?: string } | null = null, adv: Adversario | null = null, disputa: Disputa | null = null, noVao: Placar | null = null, chegou = false, gravada = '', visor: Visor | null = null;
const placa = new Rival($('rival')), trazFantasma = () => import('./replay/adversario');
// A pista de uma corrida gravada, como ela é hoje, e como montar outra igual
// regra: a que vale hoje nessa pista. O que é montado aqui usa a regra da gravação: uma corrida antiga em papel rasgado é refeita como foi
function situacao(m: Meta) { const p = pistaDe(m); return situacaoDe(m, p.id, p.regra); }
const serve = (m: Meta) => { const s = situacao(m); return s === 'ok' || s === 'antiga'; };
function pistaDe(m: Meta): { id: string; regra: number; monta: () => Partida['pista']; temas: readonly number[] } {
  if (m.modo === 'infinito') { const edicao = edicaoDe(m.pista); if (!edicao) return { id: '', regra: FISICA, monta: () => { throw new Error('edição desconhecida'); }, temas: [0] }; return { id: impressao('infinito', { percurso: '' }, { semente: m.semente, edicao }), regra: regraDaEdicao(edicao), monta: () => INFINITO.prepara({ semente: m.semente, repete: m.id, edicao }, null).pista, temas: papeisDe(edicao, m.semente!) }; } // cada corrida é refeita pelo gerador que a escreveu
  if (m.modo === 'dia') { const P = () => CORRIDA_DO_DIA.prepara({ data: m.dia as Dia, extra: m.extra }, null).pista; return { id: impressao('dia', { percurso: '' }, receita(m.dia as Dia, m.extra)), regra: FISICA, monta: P, get temas() { return P().temas!; } }; } // a pista só é montada se alguém for mesmo correr nela
  const f = Object.values(ABERTAS).flat().find(q => q.id === m.fase); if (!f) return { id: m.pista, regra: m.fisica, monta: () => { throw new Error('caderno fechado'); }, temas: [0] }; const regra = pista(f).regra!; return { id: impressao('campanha', gerada(f)), regra, monta: () => pista(f, Math.min(m.fisica, regra)), temas: pista(f).temas! };
}
function rivais(q: Quem): { tempo: Meta | null; pontos: Meta | null; longe: Meta | null } {
  const L = estante.fichas.map(f => f.meta).filter(m => m.modo === q.onde && (q.onde === 'campanha' ? m.fase === q.fase?.id : q.onde === 'dia' ? m.dia === hojeDia() : !m.repete && edicaoDe(m.pista) === (q.edicao ?? ATUAL))).filter(m => situacao(m) === 'ok'); return { tempo: melhorTempo(L), pontos: melhorPontos(L), longe: maisLonge(L) };
}

// Espera os papéis da pista ficarem desenhados, sem prender a tela mais que um instante
const papeis_ = async (t: readonly number[]) => { usarTemas([...new Set([...t, ...game.level.temas])]); for (let i = 0; i < 40 && !t.every(temaPronto); i++) { preparar(); await new Promise(f => setTimeout(f, 16)); } };
async function contra(P: Partida, id: string, tipo: Tipo, onde: Quem['onde'], mesma: () => Partida['pista'], de?: { c: Gravada; nome: string }): Promise<void> {
  if (chamando) return; chamando = true; let c: Gravada | null = null, a: Adversario | null = null; try { const [m, q] = await Promise.all([trazFantasma(), de?.c ?? estante.le(id), papeis_(P.pista.temas ?? [0])]); c = q; if (c) a = await m.chama(c, mesma); } catch (e) { console.error('fantasma', e); } chamando = false; rival = c ? { onde, tipo, id, ...(de ? { nome: de.nome } : {}) } : null; corre(P); if (!c || !a) return;
  adv = a; noVao = null; disputa = new Disputa(c, tipo, game.infinito ? 250 * 60 : game.level.end / 5); placa.abre(disputa); // sem a gravação, é uma corrida normal: ninguém fica esperando
}
function duela(q: Quem, tipo: Tipo) {
  const s = active(), R = rivais(q), m = tipo === 'tempo' ? R.tempo : R.pontos; if (!s || !m) { rival = null; if (q.onde === 'campanha') ui.jogaDeNovo(q.fase); return; }
  if (q.onde === 'campanha') { fase = q.fase!; void contra(CAMPANHA.prepara({ fase }, s), m.id, tipo, 'campanha', () => pista(fase)); } else { const d = hojeDia(), P = () => CORRIDA_DO_DIA.prepara({ data: d, extra: m.extra }, s); void contra(P(), m.id, tipo, 'dia', () => P().pista); }
}
// A mesma pista do sem fim, outra vez, contra quem já correu nela
function repete(id: string) { const s = active(), f = estante.fichas.find(q => q.id === id)?.meta; if (!s || !f?.semente) return; const igual = estante.fichas.map(q => q.meta).filter(m => m.pista === f.pista && situacao(m) === 'ok'), m = maisLonge(igual) ?? f, edicao = edicaoDe(f.pista) ?? ATUAL, P = () => INFINITO.prepara({ semente: f.semente, repete: f.repete ?? f.id, edicao }, s); void contra(P(), m.id, 'tempo', 'infinito', () => P().pista); }
// ——— Treino ——— o laudo de uma corrida (a que acabou agora ou, no Laboratório 2.0, uma das gravadas) e o treino de um trecho dela. Lê gravações; não escreve em lugar nenhum
// ultima: a corrida de campanha que acabou de acabar. antes: para onde voltar quando o treino termina
let TR: typeof import('./treino') | null = null, ultima: { c: Gravada; monta: () => Partida['pista']; nome: string } | null = null, antes: { partida: Partida | null; rival: { onde: 'campanha' | 'dia' | 'infinito'; tipo: Tipo; id: string; nome?: string } | null } | null = null; const trazTR = async () => TR ??= await import('./treino'); if (LAB_2) void trazTR(); let laudo: { c: Gravada; monta: () => Partida['pista']; l: Laudo; nome: string } | null = null, treino: Treino | Trecho | null = null; const quadroT = document.createElement('div'); quadroT.id = 'treino'; quadroT.hidden = true; $('rival').after(quadroT);
async function abreLaudo(id: string): Promise<{ nome: string; falhas: Falha[] } | null> {
  try { const f = estante.fichas.find(q => q.id === id); if (!f || !TR) return null; if (f.meta.fase && !await buscaFase(f.meta.fase)) return null; const p = pistaDe(f.meta), c = await estante.le(id); if (!c || !serve(f.meta)) return null; laudo = { c, monta: p.monta, l: TR.examina(c, p.monta), nome: TR.nomeDaCorrida(c.meta) }; return { nome: laudo.nome, falhas: laudo.l.falhas }; } catch (e) { console.error('laudo', e); return null; }
}
async function examinaUltima(): Promise<Falha[]> { const u = ultima; if (!u) return []; try { const T = await trazTR(); if (laudo?.c !== u.c) laudo = { ...u, l: T.examina(u.c, u.monta) }; return laudo.l.falhas; } catch (e) { console.error('laudo', e); return []; } }
function treinaFalha(i: number) { const f = laudo?.l.falhas[i]; if (!laudo || !f || !TR) return; if (!LAB_2 && !antes) antes = { partida, rival }; treino = new TR.Treino(laudo.c, laudo.monta, laudo.l, f); usarTemas(laudo.monta().temas ?? [0]); tentativa(); }
function tentativa() {
  const T = treino!, g = T.prepara(); passaFolha(); partida = { modo: TREINO, fase: null, pista: { percurso: '' }, aula: false, ensaio: true }; rival = null; disputa = null; adv = null; view.rival = null; rec = null; placa.abre(null); traje = { ...ui.skin }; sfx.recomeca(); start(g); view.snap(g.p.x, g.p.chao); if (oficina?.testando) [view.adesivos, view.etiquetas] = camadasT; errors = g.errors; venceu = false; mode = 'play'; ui.show(''); hud.hidden = false; tutorial.comeca(false);
  meter.reset(hexOf(roupa()), g.level.pages, g.level.end, 0); quadroT.hidden = false; quadroT.className = ''; quadroT.innerHTML = `<b>${T.falha.titulo.split(':')[0]}</b><span>${[0, 1, 2].map(i => `<i class="${i < T.seguidos ? 'on' : ''}"></i>`).join('')}</span><small></small>`;
}
function olhaTreino(dt: number) {
  const T = treino!, q = T.olha(game, dt); if (!q) { const f = T.ultima; if (T.estado === 'errou' && f && !quadroT.lastElementChild!.textContent) quadroT.lastElementChild!.textContent = (f.tipo === T.falha.tipo ? f.titulo.split(': ')[1] : f.titulo) + (f.ms ? `, ${(f.ms / 1000).toFixed(2).replace('.', ',')} s` : ''); return; }
  if (q === 'errou') { quadroT.className = 'ruim'; T.ultima = null; } else if (q === 'passou') { quadroT.className = 'bom'; quadroT.querySelectorAll('i')[T.seguidos - 1]?.classList.add('on'); quadroT.lastElementChild!.textContent = 'isso!'; } else if (q === 'dominou') fimDoTreino(true); else tentativa();
}
function fimDoTreino(sim: boolean) { const T = treino!; treino = null; partida = null; quadroT.hidden = true; silencia(); passaFolha(); if (oficina?.testando) { oficina.treinou(sim, T.tentativa); return; } if (!LAB_2) { partida = antes?.partida ?? null; rival = antes?.rival ?? null; antes = null; mode = 'end'; hud.hidden = true; fimT = time; ui.fimDoTreino(sim ? `Trecho dominado na tentativa ${T.tentativa}!` : ''); return; } lobby('lab'); ui.laudo(laudo ? { nome: laudo.nome, falhas: laudo.l.falhas } : null, sim ? `Trecho dominado na tentativa ${T.tentativa}!` : ''); }
// ——— Desafio de outra pessoa ——— o que vem de fora é um palpite até ser refeito aqui. Daqui não sai nada para marcas, moedas ou itens: quem joga é o jogador
let desafio: { d: Desafio; c: Gravada; codigo: string; aberto: boolean; porque: string } | null = null, pendente = acha(location.hash) ?? '', sala_ = convite(location.hash) ?? '', lendo = false;
const PORQUE: Record<string, string> = { tamanho: 'Este desafio veio incompleto.', marca: 'Isto não é um desafio do RABISCO.', futuro: 'Este desafio é de outra versão do jogo. Atualize a página e tente de novo.', integridade: 'Este desafio veio estragado ou foi alterado.', estrutura: 'Não deu para ler este desafio.' };
async function recebeDuelo(texto: string): Promise<string> { // devolve o que deu errado, ou vazio
  const codigo = acha(texto); if (!codigo) return texto.trim() ? 'Não achei um desafio nesse texto.' : 'Copie a mensagem do desafio e tente de novo.'; if (lendo || chamando) return 'Um instante…'; lendo = true;
  try {
    const d = decodifica(codigo), m = d.meta, s = active(); let aberto = true, porque = ''; if (m.fase?.startsWith('alem-')) return 'Os percursos de Além do Caminho ainda não têm duelo.'; if (m.fase) { const f = await buscaFase(m.fase); if (!f) return 'Não consegui abrir essa fase. Confira a conexão.'; aberto = faseAberta(f, s?.fases ?? {}); porque = aberto ? '' : 'Esta fase ainda está trancada para você: o duelo vale, mas não conta no seu progresso.'; }
    if (m.dia) { if (!/^\d{4}-\d\d-\d\d$/.test(m.dia) || m.dia > hojeDia()) return PORQUE.estrutura; aberto = m.dia === hojeDia() && (m.extra ?? '') === (vigente(m.dia as Dia)?.evento.corrida ?? ''); porque = aberto ? '' : 'É a pista de outro dia: o duelo vale, mas não conta como Corrida do Dia.'; } if (m.semente) porque = 'Pista repetida: não vale recorde de distância.';
    const p = pistaDe(m), k = situacao(m); if (k === 'antiga') { aberto = false; porque = 'Desafio de antes da v0.28.3, quando o papel rasgado perdoava. Vocês correm com a regra daquele dia: o duelo vale, mas não conta no seu progresso.'; } else if (k !== 'ok') return 'Este desafio é de outra versão do jogo e não dá mais para disputar.'; const c = await refaz(d, p.monta, u => ui.conferindo(u)); desafio = { d, c, codigo, aberto, porque }; return '';
  } catch (e) { if (!(e instanceof CorridaInvalida)) console.error('desafio', e); return e instanceof CorridaInvalida ? PORQUE[e.motivo] : PORQUE.estrutura; } finally { lendo = false; }
}
function aceita() {
  if (!desafio || chamando) return; const { c, d, codigo, aberto } = desafio, m = c.meta, s = active(); if (!s) return; if (!recebidas.fichas.some(f => f.id === m.id) || !s.corridas) { void recebidas.poe(s, c, guardaBytes(codigo)); persist(); }
  const f = m.fase ? Object.values(ABERTAS).flat().find(q => q.id === m.fase) : null, P = (): Partida => f ? (q => ({ ...q, pista: pista(f, m.fisica) }))(CAMPANHA.prepara({ fase: f }, s)) : m.dia ? CORRIDA_DO_DIA.prepara({ data: m.dia as Dia, extra: m.extra }, s) : INFINITO.prepara({ semente: m.semente, repete: m.id, edicao: edicaoDe(m.pista) ?? undefined }, s), q = P(); if (f) fase = f;
  void contra({ ...q, aula: !s.tut, ensaio: !aberto }, m.id, d.vale, f ? 'campanha' : m.dia ? 'dia' : 'infinito', () => P().pista, { c, nome: nomeDe(m.skin) }); // ensaio: não marca, não paga e não grava. Quem nunca jogou aprende os movimentos ali mesmo, em qualquer fase
}
function revanche() { if (rival?.nome) aceita(); else if (rival?.onde === 'infinito') repete(rival.id); else if (rival) duela({ onde: rival.onde, fase }, rival.tipo); }
async function abreRecebida(id: string) { const b = await recebidas.cru(id); return b ? recebeDuelo('desafio=' + leBytes(b)) : 'Este desafio não está mais aqui.'; }
// O link chegou: some da barra de endereço e, assim que o menu estiver de pé, vira a tela de confronto
function vePendente() { if (sala_ && mode === 'menu') { const c = sala_; sala_ = ''; try { history.replaceState(null, '', location.pathname + location.search); } catch { /* sem histórico */ } if (ABERTO) void ui.abreSalas(c); return; } if (!pendente || mode !== 'menu') return; const c = pendente; pendente = ''; try { history.replaceState(null, '', location.pathname + location.search); } catch { /* sem histórico */ } ui.recebe('desafio=' + c); }
addEventListener('hashchange', () => { sala_ = convite(location.hash) ?? ''; if (sala_) { if (!aoVivo) { if (mode === 'end') lobby(); vePendente(); } return; } const c = acha(location.hash); if (c) { pendente = c; if (mode === 'end') lobby(); vePendente(); } });
// Fim da corrida: fecha a gravação, guarda e, se houve duelo, faz as contas. Nada disso mexe em marcas, moedas ou figurinhas
function guarda(r: Resumo & { pct: number }): Duelo | null {
  const s = active(), P = partida!, g = rec; rec = null; gravada = ''; ultima = null; const d = disputa ? { ele: disputa.c.meta, tipo: disputa.tipo, conf: confronta(r, disputa.c.meta.r), eu: r, ...(rival?.nome ? { nome: rival.nome } : {}) } : null; placa.abre(null); if (!g || !s || !oficial) return d;
  const modo = P.modo === INFINITO ? 'infinito' : P.modo === CORRIDA_DO_DIA ? 'dia' : 'campanha', c = g.fecha({ id: novoId(), quando: Date.now(), modo, pista: impressao(modo, modo === 'campanha' ? gerada(P.fase!) : P.pista, P), fisica: game.level.regra ?? FISICA, aula: P.aula, skin: { ...traje! }, ...(P.fase ? { fase: P.fase.id } : {}), ...(P.dia ? { dia: P.dia } : {}), ...(P.extra ? { extra: P.extra } : {}), ...(P.semente ? { semente: P.semente } : {}), ...(P.repete ? { repete: P.repete } : {}), ...(game.level.rotas ? { rota: game.rota } : {}) }, { fim: r.fim, pontos: r.pontos, tempo: r.tempo, precisao: r.precisao, notas: [...r.notas], erros: r.erros, combo: r.combo, metros: r.metros, pct: r.pct });
  if (c && !P.ensaio && P.modo !== DO_ALEM) valendo.chegou(c); // Além do Caminho não tem ranking
  if (c && modo === 'campanha' && P.modo !== DO_ALEM) { const f = P.fase!; ultima = { c, monta: () => pista(f), nome: f.nome }; } if (c && r.metros >= 30) { gravada = c.meta.id; void estante.poe(s, c); } return d; // quem mal saiu do lugar não ocupa espaço
}
// Assistir. O jogo salvo não é tocado: nenhuma das funções de prêmio, marca ou desafio é chamada daqui
async function assiste(id: string) {
  if (chamando) return; const f = estante.fichas.find(q => q.id === id); if (!f) return; chamando = true; const tela = ui.screen;
  try { if (f.meta.fase) { const q = await buscaFase(f.meta.fase); if (!q) throw new Error('sem a fase'); } const [m, c, N] = await Promise.all([import('./replay/visor'), estante.le(id), import('./replay/corridas')]), p = pistaDe(f.meta), k = situacao(f.meta); if (!c || k === 'pista') throw new Error('não dá para assistir'); await papeis_(p.temas); chamando = false;
    if (f.meta.modo === 'campanha') sonsDe(p.monta().estilo); else { trazer(0); if (edicaoDe(f.meta.pista) !== 1) trazManobras(); } silencia(); aosPoucos(false); janela = ''; passaFolha(); hud.hidden = false; hud.toggleAttribute('data-replay', true); view.rival = null; view.skin = { ...PADRAO, ...c.meta.skin }; ui.show('');
    const v = visor = new m.Visor($('visor'), c, p.monta, k === 'ok' || k === 'antiga', { view, painel: { reset: g => meter.reset(hexOf(c.meta.skin), g.level.pages, g.level.end), update: g => meter.update(g) }, girado: () => rotated, titulo: N.nomeDaCorrida(c.meta), sub: `${N.cent(c.meta.r.tempo)} · ${c.meta.r.pontos.toLocaleString('pt-BR')} pontos · ${N.FIM[c.meta.r.fim]}`, toque: n => sfx.ui(n), fecha: () => { visor = null; v.fecha(); hud.toggleAttribute('data-replay', false); silencia(); passaFolha(); lobby(tela === 'perfil' ? 'perfil' : 'home'); } }); mode = 'replay';
  } catch (e) { chamando = false; console.error('replay', e); ui.avisaCorrida('Não deu para abrir esta corrida agora.'); }
}
function corre(P: Partida) {
  entra();
  largou(); view.tidos = new Set(Object.keys(leAlem(active()?.alem).fragmentos)); { const s = active(); hoje = (s && emDia(s)?.dia) || diaDe(hora()); if (P.dia) hoje = P.dia; if (s && oficial) economia(s); corridaId = Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36); } veste();
  if (P.modo === CAMPANHA) sonsDe(P.pista.estilo); else if (P.modo !== PROLOGO) { trazer(0); if (P.modo === INFINITO && P.edicao !== 1) trazManobras(); } hud.toggleAttribute('data-prologo', P.modo === PROLOGO); if (P.modo === CAMPANHA && P.fase?.final && cenaDepois(P.fase.id, active())) void trazCenas(); partida = P; traje = { ...ui.skin }; sfx.recomeca(); passaFolha(); usarTemas(P.pista.temas ?? [0]); rec = null; start(new Game(false, P.aula, P.pista, a => { rec?.ato(a); avisa(a); }, P.modo.encerra)); if (oficial && !P.ensaio && P.modo !== LABORATORIO && active() || LAB_2 && P.modo === LABORATORIO) rec = new Gravador(game); disputa = null; chegou = false; view.rival = null; placa.abre(null); avisa({ t: 'inicio', fase: P.fase?.id ?? '', modo: P.modo.id }); errors = 0; venceu = false; bracos = 0; mode = 'play'; ui.show(''); hud.hidden = false; meter.reset(hexOf(roupa()), game.level.pages, game.level.end, P.modo === INFINITO ? marcasDaEdicao(active(), P.edicao ?? ATUAL)?.distancia ?? 0 : 0); tutorial.comeca(P.aula, P.modo === PROLOGO ? DO_PROLOGO : undefined);
}
const roupa = () => partida?.modo === PROLOGO && mode !== 'menu' ? PADRAO : ui.skin; // na origem dele, a aparência é a clássica
// Modo sem fim: a próxima pista é escolhida antes da hora, para os papéis dela já estarem desenhados quando a corrida começar.
// Se a pessoa recomeçar rápido demais, sorteia uma pista que use os papéis que já estão prontos: nunca há espera nem engasgo
let proxSemente = sementeNova(), voltas = 0, girou = -1e9;
valendo.chegaram = l => { if (mode === 'menu' || mode === 'end') usarTemas([...new Set([...game.level.temas.slice(0, 2), ...l.map(s => papeisDe(ATUAL, s)[0])])]); }; jogador.adeus = d => { valendo.esquece(d); };
valendo.serve = s => pronta(s);
const pronta = (s: string) => temaPronto(papeisDe(ATUAL, s)[0]); // basta o primeiro papel: os outros são desenhados no caminho
function sementeCom(t: Set<number>) { for (let i = 0; i < 400; i++) { const s = sementeNova(); if (t.has(papeisDe(ATUAL, s)[0])) return s; } return sementeNova(); }
function finishSemFim() {
  mode = 'end'; hud.hidden = true; if (game.over) sfx.derrota(); fimT = time; const s = partida!.ensaio ? null : active(), T = temporadaEm(hora()), E = partida!.edicao ?? ATUAL, r = fimSemFim(game, partida!.semente!, E), rep = partida!.repete, TE = E === T.edicao ? T : TEMPORADAS.find(q => q.edicao === E), novas = s && TE ? abreMarcas(s, TE.id) : null, M = novas ?? (s ? s.semFim ??= novoSemFim() : null), reg = M ? registraSemFim(M, r, !!rep || E !== T.edicao) : null, duelo = guarda({ ...r, pct: 0 }); // pista de outra edição só se corre de novo: soma nos totais dela, e o recorde não se mexe
  if (reg && novas && !rep && E === T.edicao) { novas.cadernos = Math.max(novas.cadernos, r.cadernos); prova(novas, reg.primeira ? ['distancia', 'pontos', 'combo', 'tempo'] as Marca_[] : reg.novos, estante.fichas.find(f => f.id === gravada)?.meta ?? null); }
  let ganhou = null; if (s) { conta({ modo: 'infinito', concluiu: false, r }); ganha({ modo: 'infinito', resultado: { ...r, sequencia: game.sequencia, ...provar(r.metros) } }); ganhou = rendeu({ modo: 'infinito', concluiu: false, antes: rep ? Math.max(reg!.antes.distancia, r.metros) : reg!.primeira ? 0 : reg!.antes.distancia, r }); persist(); } if (game.tutDone) fimDaAula();
  aosPoucos(false); proxSemente = sementeNova(); usarTemas([...new Set([...game.level.temas.slice(0, 2), papeisDe(ATUAL, proxSemente)[0], ...valendo.sementes.map(s => papeisDe(ATUAL, s)[0])])]); ui.fimSemFim({ r, reg, ganhou, duelo, repete: !!rep });
}
function finishDia() {
  mode = 'end'; hud.hidden = true; if (game.over !== 'win') sfx.derrota(); fimT = time; const r = resultado(game), conta_ = !partida!.ensaio, s = conta_ ? active() : null, duelo = guarda(r), saldo = conta_ ? conta({ modo: 'dia', concluiu: r.fim === 'win', r }) : null, m = saldo?.marca; let ganhou = null; if (s && oficial) { ganha({ modo: 'diario', resultado: r }); ganhou = rendeu({ modo: 'dia', concluiu: r.fim === 'win', primeira: r.fim === 'win' && m?.agora.chegadas === 1, antes: m?.antes?.pontos ?? 0, r }); persist(); } if (game.tutDone) fimDaAula(); ui.fimDia({ r, dia: partida!.dia!, saldo, ganhou, duelo });
}
// Retomada: três riscos rápidos com o mundo parado, e só então a corrida e os gestos voltam
let voltaT = 0, voltaN = 0;
function contagem(dt: number) {
  voltaT += dt; const n = Math.floor(voltaT / .33) + 1; if (n !== voltaN) { voltaN = n; $('retoma').innerHTML = n <= 3 ? `<span>${4 - n}</span>` : ''; }
  if (n > 3) { mode = 'play'; game.retoma(); }
}
// Miniaturas: cada personagem é desenhado uma vez só, um por quadro, e guardado
const MINIS = new Map<string, HTMLCanvasElement>();
function miniatura(k: string, x = 1) {
  if (MINIS.size > 160) MINIS.delete(MINIS.keys().next().value!); // folhear rankings traz gente nova sem parar
  let c = x > 1 ? undefined : MINIS.get(k); if (c) return c; const { foco = '', ...skin } = JSON.parse(k) as Skin & { foco?: string }; c = document.createElement('canvas');
  if (foco.includes(':')) { c.width = 304; c.height = 300; amostra(c, foco); MINIS.set(k, c); return c; }
  const v = new Renderer(c, false), a = new Animator(), g = new Game(true, false, '9999'); v.skin = skin; let r = a.update(g.v, 0);
  for (let i = 0; i < 52; i++) { g.advance(1 / 60); r = a.update(g.v, 1 / 60); v.stick.step(r, g.level, 1 / 60); }
  const d = Math.min(2, devicePixelRatio || 1); v.resize(152 / d * 1.25 * x, 168 / d * 1.25 * x); v.portrait(r, g.v.x, foco); if (x > 1 || enfeitado(skin) && !pintor.d) return c; MINIS.set(k, c); return c;
}
// Cartão de rastro, Flow e vitória: uma amostra do efeito com o corredor pequeno na frente
function amostra(c: HTMLCanvasElement, foco: string) {
  const [classe, id] = foco.split(':'), D = pintor.d, g = c.getContext('2d')!, a = new Animator(), jogo = new Game(true, false, '9999'), v = new Renderer(document.createElement('canvas'), false), ink = '#1c1c22', papel = '#f7f3e6', cor = '#e0322c'; let r = a.update(jogo.v, 0); for (let i = 0; i < 52; i++) { jogo.advance(1 / 60); r = a.update(jogo.v, 1 / 60); v.stick.step(r, jogo.level, 1 / 60); }
  const s = classe === 'vitoria' ? .98 : 1.62, x0 = r.hip.x; g.lineCap = g.lineJoin = 'round'; g.setTransform(s, 0, 0, s, (classe === 'flow' ? 158 : classe === 'vitoria' ? 48 : 232) - x0 * s, classe === 'vitoria' ? 262 : 268);
  if (classe === 'rastro') { const T = Array.from({ length: 26 }, (_, i) => ({ x: x0 - 178 + i * 7.1, y: r.hip.y + 8 + 13 * Math.sin(i * .3), t: .4 * (1 - i / 25) })); if (!D?.rastro(g, id, T, { life: .42, B: 0, fl: 1, ink, cor, t: 1.3, carga: 0, calmo: false })) for (const [q, w, o, al] of [[cor, 14, 0, .6], [ink, 4, 13, .5], [cor, 6, -14, .55]] as const) { g.strokeStyle = q; g.globalAlpha = al; for (let i = 1; i < T.length; i++) { g.lineWidth = Math.max(.5, w * (i / 25)); g.beginPath(); g.moveTo(T[i - 1].x, -T[i - 1].y + o); g.lineTo(T[i].x, -T[i].y + o); g.stroke(); } } }
  else if (classe === 'flow') { const m = [0, 1, 2, 3, 4].map(i => ({ t: 1.27 + i * .01, rig: [[r.hip, r.mid, r.neck, r.head], r.armF, r.armB, r.legF, r.legB].map(l => l.map(p => ({ x: p.x - (4 - i) * 9, y: p.y }))) })); if (!D?.aura(g, id, { x: r.mid.x, y: -r.mid.y, k: 1, t: 1.32, cor, ink, papel, carga: 0, rig: r, memoria: m })) { g.strokeStyle = cor; for (const [q, w, al] of [[78, 16, .25], [58, 5, .5]]) { g.lineWidth = w; g.globalAlpha = al; g.beginPath(); g.arc(r.mid.x, -r.mid.y, q, 0, 7); g.stroke(); } } }
  else if (D?.FESTAS[id]) { const F = D.FESTAS[id], u = F.pose ? .3 : id === 'vitoria-confete' ? .42 : .74; D.festa(g, id, { u, x: x0 - (F.acao === 'desliza' ? 60 : 0), y: 0, cx: x0 + (F.acao === 'desliza' ? 130 : 0), cy: 0, cor, ink, papel, carga: 0 }); if (F.pose) [r.armF, r.armB].forEach((l, i) => { const q = i ? -1 : 1; l[1] = { x: r.neck.x + q * 8, y: r.neck.y + 15 }; l[2] = { x: r.neck.x + q * 12, y: r.neck.y + 32 }; }); }
  g.globalAlpha = 1; if (id === 'vitoria-mortal') { g.strokeStyle = cor; g.lineWidth = 5; g.setLineDash([9, 9]); g.beginPath(); g.moveTo(x0 - 30, -20); g.quadraticCurveTo(x0 + 120, -270, x0 + 275, -14); g.stroke(); g.setLineDash([]); g.translate(x0 + 122, -118); g.rotate(2.5); g.translate(-r.mid.x, r.mid.y); } else if (id === 'vitoria-desliza') g.translate(130, 0); v.stick.draw(g, r, THEMES[0]);
}
function pintaMinis() {
  const l = $('ui').querySelectorAll<HTMLCanvasElement>('.tela:not(.sai) canvas[data-mini]:not([data-ok])'); let nova = false;
  for (const c of l) { const k = c.dataset.mini!; if (!MINIS.has(k)) { if (nova) break; nova = true; } const m = miniatura(k), e = Math.min(c.width / m.width, c.height / m.height) * (k.includes('"foco"') ? 1.16 : 1.02); /* de corpo inteiro, com folga para chapéu, chama e chifre */ c.getContext('2d')!.drawImage(m, (c.width - m.width * e) / 2, c.height - m.height * e * .98, m.width * e, m.height * e); c.dataset.ok = '1'; }
}
// As miniaturas das cenas e os retratos do Diário: um por quadro, guardados
const CAPAS = new Map<string, HTMLCanvasElement>();
function pintaDiario() {
  if (!CENAS) return; const c = $('ui').querySelector<HTMLCanvasElement>('.tela:not(.sai) canvas[data-cena]:not([data-ok]),.tela:not(.sai) canvas[data-quem]:not([data-ok])'); if (!c) return; c.dataset.ok = '1'; if (c.dataset.quem) { CENAS.retrato(c, c.dataset.quem, kit()); return; }
  const k = c.dataset.cena! + JSON.stringify(ui.skin); let m = CAPAS.get(k); if (!m) CAPAS.set(k, m = CENAS.capa(c.dataset.cena as CenaId, kit(), c.width, c.height)); c.getContext('2d')!.drawImage(m, 0, 0);
}
// Um som por toque: confirmar, voltar, virar página (abrir outra tela) ou clique simples
const SOM: Record<string, 'ui_confirm' | 'ui_back' | 'page_turn'> = { correr: 'ui_confirm', encerrar: 'ui_confirm', semfim: 'page_turn', album: 'page_turn', alem: 'page_turn', 'alem-aba': 'page_turn', 'alem-ler': 'page_turn', perfil: 'page_turn', loja: 'page_turn', itens: 'page_turn', 'vitrine-modo': 'page_turn', 'vitrine-cat': 'page_turn', 'vitrine-col': 'page_turn', 'vitrine-livro': 'ui_back', 'vitrine-usar': 'ui_confirm', 'vitrine-usar-tudo': 'ui_confirm', 'vitrine-nao': 'ui_back', 'perfil-aba': 'page_turn', 'perfil-secao': 'page_turn', 'perfil-ver': 'ui_confirm', 'perfil-prologo': 'ui_confirm', 'pula-prologo': 'ui_confirm', 'acerto-ok': 'ui_confirm', desafios: 'page_turn', comunidade: 'page_turn', 'comum-aba': 'page_turn', 'comum-folha': 'page_turn', 'comum-fecha': 'ui_back', 'comum-levar': 'ui_confirm', 'agenda-aba': 'page_turn', 'agenda-mes': 'page_turn', 'agenda-levar': 'ui_confirm', 'correr-dia': 'ui_confirm', 'album-virar': 'page_turn', 'album-sec': 'page_turn', 'album-fecha': 'ui_back', 'album-levar': 'ui_confirm', virar: 'page_turn', jogar: 'ui_confirm', continuar: 'ui_confirm', resultado: 'ui_confirm', mundos: 'page_turn', mundo: 'page_turn', mapa: 'page_turn', 'voltar-jogo': 'ui_confirm', 'skin-ok': 'ui_confirm', 'cfg-ok': 'ui_confirm', comecar: 'ui_confirm', nao: 'ui_confirm', aba: 'page_turn', lado: 'page_turn', slot: 'ui_confirm', home: 'ui_back', sair: 'ui_back', novo: 'page_turn', carregar: 'page_turn', skin: 'page_turn', cfg: 'page_turn' };
$('ui').addEventListener('click', e => { const b = (e.target as HTMLElement).closest<HTMLElement>('button'); sfx.calaConclusao(); if (b) sfx.ui(SOM[b.dataset.a?.split(':')[0] ?? ''] ?? 'ui_click'); }, true);

// Página inicial: o stick corre numa pista vazia e faz manobras de vez em quando
let fimT = 0, nextMove = 2.5, moveN = 0;
function flip() { if (game.p.st === 'run') { game.p.swipe('up'); game.p.trick = true; } }
function lobby(s: Screen = 'home') { disputa = adv = null; view.rival = null; rec = null; placa.abre(null); andar = null; ensaio = ''; start(new Game(true, false, '400000'), false); mode = 'menu'; hud.hidden = true; tutorial.comeca(false); ui.show(s); vePendente(); }
// Provador: cada manobra tem a sua pistinha, corrida pelo mesmo robô da tela inicial. A roupa está sendo provada, então nada aqui conta nem é guardado
const vezes = (t: string, n = 60) => Array(n).fill(t).join(' '), PISTINHA: Partial<Record<Pose, [pista: string, estagio: number]>> = { correr: ['400000', 2], parar: ['400000', 0], flow: ['400000', MAX], mortal: ['400000', 3], vitoria: ['400000', 2], salto: [vezes('620 g150 420'), 1], kong: [vezes('560 k 420'), 2], slide: [vezes('560 b 380'), 2], parede: [vezes('640 w150 620 d150 480', 40), 2], rolo: [vezes('520 w150 460 d210 620', 40), 1] };
let ensaio: Pose | '' = '';
function ensaia(p: Pose) {
  const [pista, e] = PISTINHA[p] ?? PISTINHA.correr!; andar = null; ensaio = p; start(new Game(true, false, pista), false); const f = game.flow, v = Math.min(STAGES[e].vel, 1.14); f.stage = e; f.mult = v; f.update = () => { f.stage = e; f.mult = e === MAX ? STAGES[MAX].vel : v; }; f.fail = () => { f.combo = 0; }; f.hit = () => { f.combo++; return { pontos: 0, subiu: false }; }; nextMove = time + .7; moveN = 0; if (p === 'parar') { f.update = () => { f.mult = 0; }; f.mult = 0; game.p.set('idle'); }
}
let andar: (() => void) | null = null; // guarda o Flow de verdade enquanto o personagem descansa na personalização
function pose(p: Pose) {
  if (ui.screen === 'vitrine') { ensaia(p); return; } if (ensaio) { ensaio = ''; start(new Game(true, false, '400000'), false); }
  const f = game.flow; if (p === 'parar') { if (!andar) { const u = f.update; andar = () => { f.update = u; f.mult = .55; }; f.update = () => { f.mult = 0; }; f.mult = 0; } if (game.p.st !== 'idle') game.p.set('idle'); return; }
  andar?.(); andar = null; if (game.p.st === 'idle') game.p.set('run'); nextMove = p === 'mortal' ? time + .1 : time + 2.6;
}
function idleMoves() {
  if (ensaio) { if (time < nextMove) return; if (ensaio === 'mortal') { nextMove = time + 1.35; flip(); } else if (ensaio === 'vitoria') { nextMove = time + 2.5; comemora(ui.skin.vitoria); } return; }
  const c = ui.screen === 'skin'; if (c && ui.pose === 'parar') { if (game.p.st === 'run') game.p.set('idle'); return; } if (time < nextMove) return;
  if (c && ui.pose === 'correr') { nextMove = time + 1; return; }
  nextMove = time + (c ? 1.25 : 2.6); if (moveN++ % 2 && !c) game.p.swipe('down'); else if (c && moveN % 3 === 0) { if (game.p.st === 'run') game.p.swipe('up'); } else flip();
}

// Comemoração: só depois da linha de chegada, com pontos, tempo e resultado já fechados. Na última fase de um caderno quem manda é a cena do salto
let bracos = 0; function comemora(id: string | undefined) {
  const F = id && pintor.d?.FESTAS[id]; if (!F || game.level.final) return; view.vitoria = { id, u: 0, x: game.v.x, y: game.v.y }; bracos = F.pose === 'bracos' ? .0001 : 0;
  if (F.acao === 'mortal') flip(); else if (F.acao === 'desliza' && game.p.st === 'run') game.p.set('slide', .95);
}
// Braços ao alto: muda só o desenho dos dois braços, um instante depois da animação
function levanta(dt: number) { if (!bracos) return; bracos += dt; const k = Math.min(1, bracos * 6) * Math.min(1, Math.max(0, (1.5 - bracos) * 5)); if (bracos > 1.5) { bracos = 0; return; } const n = rig.neck, b = Math.sin(time * 16) * .08; [rig.armF, rig.armB].forEach((l, i) => { const s = i ? -1 : 1, c = [l[0], { x: n.x + s * 8, y: n.y + 15 }, { x: n.x + s * (12 + b * 40), y: n.y + 32 }]; for (const j of [1, 2]) { l[j].x += (c[j].x - l[j].x) * k; l[j].y += (c[j].y - l[j].y) * k; } }); }

function pause() { if (aoVivo) return; /* a sala não espera ninguém */ if (mode === 'volta') { $('retoma').innerHTML = ''; mode = 'play'; } if (mode === 'play' && !game.over) { mode = 'pause'; silencia(); game.esquece(); hud.hidden = true; ui.show('pause'); } }
// No Laboratório 2.0 a corrida fica só na memória, o bastante para o laudo e o treino
function finishLab2() {
  mode = 'end'; hud.hidden = true; if (game.over !== 'win') sfx.derrota(); fimT = time; const P = partida!, r = resultado(game), monta = () => pista(P.fase!), c = rec?.fecha({ id: novoId(), quando: Date.now(), modo: 'campanha', pista: 'lab2', fisica: game.level.regra ?? FISICA, aula: false, skin: { ...traje! }, fase: P.fase!.id }, { fim: r.fim, pontos: r.pontos, tempo: r.tempo, precisao: r.precisao, notas: [...r.notas], erros: r.erros, combo: r.combo, metros: r.metros, pct: r.pct }) ?? null; rec = null;
  laudo = c && TR ? { c, monta, l: TR.examina(c, monta), nome: P.fase!.nome } : null; ui.end({ r, reg: null, fase: P.fase!, liberou: null, caderno: null, ganhou: null, duelo: null, falhas: laudo?.l.falhas ?? [] });
}
// ——— Oficina do Desenhista ——— o editor é um módulo à parte, baixado só quando alguém abre. Daqui ele recebe a folha para desenhar e o jogo para testar; nada do jogo salvo passa por ele
let oficina: Oficina | null = null;
async function abreOficina(): Promise<boolean> {
  try { const m = await import('./oficina'); if (mode !== 'menu') return true; oficina ??= new m.Oficina({
    view, stage, girado: () => rotated, tamanho: () => [stage.clientWidth, stage.clientHeight], toque: n => { sfx.ui(n); }, temas: l => { usarTemas(l); }, pronto: temaPronto, vira: passaFolha, calmo: () => view.calmo, nivel: () => view.nivel, pele: () => ({ ...ui.skin }), copia: LAB_2 || Q.has('cadernos') || Q.has('test'),
    abre() { ui.show(''); hud.hidden = true; mode = 'oficina'; silencia(); aosPoucos(false); }, sai() { passaFolha(); lobby(); },
    async corre(o) {
      if (chamando) return; chamando = true; sonsDe(o.pista.estilo); trazer(0); trazManobras(); await papeis_(o.pista.temas ?? [0]); chamando = false; if (!oficina?.testando) return; largou(); rival = null; disputa = adv = null; view.rival = null; placa.abre(null); partida = { modo: OFICINA, fase: null, pista: o.pista, aula: false, ensaio: true }; traje = { ...ui.skin }; sfx.recomeca(); passaFolha(); start(new Game(false, false, o.pista, a => { rec?.ato(a); })); o.prepara?.(game); if (game.p.x) view.snap(game.p.x, game.p.y);
      rec = o.grava ? new Gravador(game) : null; view.tidos = new Set(); [view.adesivos, view.etiquetas] = o.camadas; errors = game.errors; venceu = false; bracos = 0; chegou = false; mode = 'play'; ui.show(''); hud.hidden = false; meter.reset(hexOf(ui.skin), game.level.pages, game.level.end, 0); tutorial.comeca(false);
    },
    treina(T, camadas) { sonsDe(oficina!.mundo); trazer(0); trazManobras(); treino = T; camadasT = camadas; tentativa(); },
    async assiste(c, monta, titulo, camadas, fim) {
      if (chamando) return; chamando = true; try { const [m, N] = await Promise.all([import('./replay/visor'), import('./replay/corridas'), papeis_(monta().temas ?? [0])]); chamando = false; sonsDe(monta().estilo); trazManobras(); silencia(); passaFolha(); hud.hidden = false; hud.toggleAttribute('data-replay', true); view.rival = null; view.skin = { ...PADRAO, ...c.meta.skin }; view.tidos = new Set(); [view.adesivos, view.etiquetas] = camadas; ui.show('');
        const v = visor = new m.Visor($('visor'), c, monta, true, { view, painel: { reset: g => meter.reset(hexOf(c.meta.skin), g.level.pages, g.level.end), update: g => meter.update(g) }, girado: () => rotated, titulo, sub: `${N.cent(c.meta.r.tempo)} · ${c.meta.r.pontos.toLocaleString('pt-BR')} pontos · ${N.FIM[c.meta.r.fim]}`, toque: n => sfx.ui(n), fecha: () => { visor = null; v.fecha(); hud.toggleAttribute('data-replay', false); silencia(); passaFolha(); hud.hidden = true; mode = 'oficina'; fim(); } }); mode = 'replay'; } catch (e) { chamando = false; console.error('replay', e); fim(); }
    },
    para() { rec = null; partida = null; view.adesivos = view.etiquetas = null; hud.hidden = true; ui.show(''); silencia(); aosPoucos(false); passaFolha(); mode = 'oficina'; },
    laudo: async (c, monta) => (await trazTR()).examina(c, monta).falhas,
  }); await oficina.entra(); return true; } catch (e) { console.error('oficina', e); return false; }
}
let camadasT: [Renderer['adesivos'], Renderer['etiquetas']] = [null, null];
function finishOficina() {
  mode = 'end'; hud.hidden = true; if (game.over !== 'win') sfx.derrota(); fimT = time; const r = resultado(game), q = oficina!.meta, c = rec?.fecha({ id: novoId(), quando: Date.now(), modo: 'campanha', pista: q.digital, fisica: game.level.regra ?? FISICA, aula: false, skin: { ...traje! }, fase: `oficina:${q.id}`, ...(game.level.rotas ? { rota: game.rota } : {}) }, { fim: r.fim, pontos: r.pontos, tempo: r.tempo, precisao: r.precisao, notas: [...r.notas], erros: r.erros, combo: r.combo, metros: r.metros, pct: r.pct }) ?? null; rec = null; oficina!.acabou(r, c, game.p.x, [...game.level.rotas?.achados ?? []]);
}
function finish() {
  if (aoVivo) { ui.salas?.acabou(); return; }
  if (partida?.modo === PROLOGO) { if (game.over === 'fell') doPrologo('buraco'); else acabaPrologo(); return; }
  if (partida?.modo === OFICINA) { finishOficina(); return; } if (partida?.modo === LABORATORIO && LAB_2) { finishLab2(); return; } if (partida?.modo === INFINITO) { finishSemFim(); return; } if (partida?.modo === CORRIDA_DO_DIA) { finishDia(); return; } if (partida?.modo === DO_ALEM) { finishAlem(); return; }
  mode = 'end'; hud.hidden = true; if (game.over !== 'win') sfx.derrota(); fimT = time; const g = game, s = partida?.ensaio ? null : active(), r = resultado(g), duelo = partida?.modo === CAMPANHA ? guarda(r) : null, f = partida?.fase ?? fase, prog = s?.fases ?? {}, lista = ABERTAS[f.mundo], antes = lista.filter(q => faseAberta(q, prog)).length, livros = MUNDOS.filter(m => mundoAberto(m, prog)).length, reg = partida ? partida.modo.registra(partida, r, s) : null, liberou = lista.filter(q => faseAberta(q, prog))[antes] ?? null, caderno = MUNDOS.filter(m => mundoAberto(m, prog))[livros] ?? null; if (caderno) { sonsDe(caderno.estilo); void abreMundo(caderno.id).catch(() => null); } let ganhou = null;
  if (s && reg) { s.record = Math.max(s.record, r.pontos); s.pct = Math.max(s.pct, r.pct); s.combo = Math.max(s.combo, r.combo); s.runs++; if (partida?.modo === CAMPANHA) anotaHabilidades(s, r); if (partida?.modo === CAMPANHA) conta({ modo: 'campanha', fase: f.id, concluiu: reg.concluiu, estrelas: reg.concluiu ? reg.estrelas : 0, r }); if (partida?.modo === CAMPANHA) ganha({ modo: 'campanha', fase: f.id, concluiu: reg.concluiu, resultado: r }); if (partida?.modo === CAMPANHA) ganhou = rendeu({ modo: 'campanha', fase: f.id, concluiu: reg.concluiu, primeira: reg.primeira, antes: reg.antes, r }); persist(); if (reg?.novo) avisa({ t: 'recorde', fase: f.id, pontos: r.pontos }); } // o resumo do cartão continua no formato antigo
  if (g.tutDone) fimDaAula(); const prox = reg?.concluiu ? lista[lista.indexOf(f) + 1] : null; if (prox) usarTemas([...g.level.temas, ...pista(prox).temas!]); // já vai preparando a próxima
  const mostra = () => { mode = 'end'; fimT = time; ui.end({ r, reg, fase: f, liberou, caderno, ganhou, duelo, treina: !!ultima && r.erros > 0 && !reg?.concluiu }); if (ui.screen === 'caderno') sfx.conclusao(mundoDe(f.mundo)?.estilo ?? 0, view.calmo); }, cena = partida?.modo === CAMPANHA && reg?.primeira ? cenaDepois(f.id, s) : null; if (cena) encena(cena, mostra); else mostra();
}
function fimDaAula() { const s = active(); if (s && !s.tut) { s.tut = true; persist(); } }
$('pular').onclick = () => { sfx.ui('ui_click'); if (partida?.modo === PROLOGO) { acabaPrologo(); return; } game.semAula(); tutorial.comeca(false); fimDaAula(); };
const querSair = () => { if (!aoVivo || !ui.salas) return; if (ui.screen === 'salas') { ui.salas.saindo = false; ui.show(''); } else { ui.salas.pedeSaida(); ui.show('salas'); } };
$('pause').onclick = () => { sfx.ui('ui_click'); if (aoVivo) querSair(); else pause(); };
const gestos: { d: Dir; hora: number }[] = []; // esperam o próximo quadro, que os encaixa no passo certo da física
bindInput(stage, () => rotated, () => [34, 22, 13][cfg.swipe], () => mode === 'play' && !game.over && game.p.pedeCorrida, (d, hora) => { if (mode === 'play') gestos.push({ d, hora }); else if (mode === 'end' && oficina?.testando) { if (d === 'up' && time - fimT > .6) oficina.denovo(); } else if (mode === 'end' && ui.screen && d === 'up' && time - fimT > .6) { sfx.calaConclusao(); sfx.ui('ui_confirm'); ui.again(); } }); // no fim, deslizar para cima já recomeça
stage.addEventListener('pointerdown', () => { if (mode === 'play' && (game.over === 'caught' || game.over === 'fell' || (game.over === 'win' && game.level.final)) && game.overT > .4 && !treino) finish(); }); // toque pula a cena
addEventListener('resize', fit); document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); }); addEventListener('pagehide', pause); addEventListener('blur', pause);
addEventListener('keydown', e => { if (e.code === 'Escape') { if (aoVivo) querSair(); else if (mode === 'play') pause(); else if (mode === 'pause' && ui.screen === 'pause') { sfx.ui('ui_confirm'); mode = 'pause'; $('ui').querySelector<HTMLElement>('[data-a="voltar-jogo"]')?.click(); } } });
// Nenhum gesto do navegador durante o jogo: zoom de pinça, menu de toque longo, arrastar a página
for (const e of ['gesturestart', 'contextmenu', 'dragstart']) document.addEventListener(e, x => x.preventDefault());
document.addEventListener('touchmove', e => { if (rotated || !(e.target as HTMLElement).closest?.('.rola')) e.preventDefault(); }, { passive: false });
// Com a tela girada por código, a rolagem do navegador usaria o eixo errado: aqui ela é feita à mão, com um pouco de inércia
{ let el: HTMLElement | null = null, x = 0, v = 0, andou = 0, raf = 0;
  for (const R of [$('ui'), $('oficina')]) R.addEventListener('pointerdown', e => { cancelAnimationFrame(raf); el = rotated ? (e.target as HTMLElement).closest<HTMLElement>('.rola') : null; x = e.clientX; v = andou = 0; });
  addEventListener('pointermove', e => { if (!el) return; const d = e.clientX - x; x = e.clientX; el.scrollTop += d; v = v * .5 + d * .5; andou += Math.abs(d); });
  const solta = () => { const a = el; el = null; if (!a) return; const f = () => { a.scrollTop += v; v *= .94; if (Math.abs(v) > .3) raf = requestAnimationFrame(f); }; f(); }; addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
  for (const R of [$('ui'), $('oficina')]) R.addEventListener('click', e => { if (rotated && andou > 12) { e.stopPropagation(); e.preventDefault(); } }, true); }

// Abertura: página em branco, o lápis desenha o nome, o corredor entra, a borracha espia, o menu chega.
// Quem já jogou vê uma versão curta. Um toque pula. Ela nunca espera mais do que o carregamento de verdade.
let bootT = 0, bootReal = 0, ready = 0, pular = false; const FONTS = ['Caveat Brush', 'Patrick Hand'], volta = (() => { try { return !!localStorage.getItem('rabisco.visto'); } catch { return false; } })();
for (const f of FONTS) void document.fonts.load(`20px '${f}'`).catch(() => null).then(() => ready++);
abertura.addEventListener('pointerdown', () => { pular = true; });
const curva = (v: number, a: number, b: number) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
function abre(dt: number) {
  bootReal += dt; const letras = ready >= FONTS.length || bootReal > 4; if (letras && (kitPronto() || bootReal > 5)) { if (!paginaPronta(0)) preparar(); } // fontes primeiro: os cenários têm texto
  const cena = letras && (paginaPronta(0) || bootReal > 8), dur = volta || view.calmo ? .85 : 2.5; if (letras) bootT += dt * (pular ? 6 : 1); if (!cena) bootT = Math.min(bootT, dur * .5); const u = Math.min(1, bootT / dur);
  if (letras) { // nasce no centro e vai para o lugar do menu antes de o corredor chegar
    const p = $('pouso'), L = stage.clientWidth, w0 = Math.min(L * .62, p.offsetWidth * 1.75), k = volta ? 1 : curva(u, .56, .74), w = w0 + (p.offsetWidth - w0) * k, x0 = (L - w0) / 2, y0 = stage.clientHeight * .44 - w0 * 95 / 560;
    logo0.style.width = w + 'px'; logo0.style.transform = `translate(${x0 + (p.offsetLeft - x0) * k}px,${y0 + (p.offsetTop - y0) * k}px)`;
  }
  if (letras) logotipo(logo0, view.calmo ? 1 : volta ? curva(u, 0, .75) : Math.min(1, u / .6));
  if (cena) {
    abertura.style.backgroundColor = `rgba(247,243,230,${(1 - curva(u, .48, .78)).toFixed(3)})`; view.draw(game, rig, dt * game.scale, time, -.14 + .39 * curva(u, .62, .98), 1.55);
    const e = curva(u, .56, .7) * (1 - curva(u, .86, .98)); if (!volta) { if (!espia.width || espia.dataset.ok !== '1') { const b = view.borracha(); espia.width = b.width; espia.height = b.height; espia.getContext('2d')!.drawImage(b, 0, 0); espia.dataset.ok = '1'; } espia.style.opacity = (e * .5).toFixed(2); espia.style.transform = `translateX(${(60 - 60 * e + 7 * Math.sin(bootT * 16)).toFixed(1)}px) scaleX(-1)`; }
  }
  if (u >= 1 && cena) {
    try { localStorage.setItem('rabisco.visto', '1'); } catch { /* sem armazenamento: só repete a abertura completa */ }
    reconhece(); if (!active()) void trazCenas(); mode = 'menu'; ui.show(lab ? 'lab' : 'home'); abertura.hidden = true; espia.remove(); vePendente();
  }
}

let errors = 0, quadro = 0, venceu = false;
// Quem corre ao lado anda no mesmo relógio. Terminada a corrida, ninguém mais se mexe por ele
function corredores(dt: number) {
  if (!disputa || !adv || mode !== 'play') return; adv.avanca(dt); view.rival = cfg.fantasma && adv.some > 0 ? { rig: adv.rig, dx: adv.base - game.base, alfa: adv.some, cor: adv.cor } : null; if (game.over === 'win' && !chegou) { chegou = true; const e = disputa.c.meta.r, s = active(), g = partida?.fase ? s?.fases[partida.fase.id] : partida?.dia ? s?.desafios?.corridas[partida.dia] : null, t = game.tempo < (e.fim === 'win' ? e.tempo : Infinity), p = game.score > e.pontos; if (disputa.tipo === 'tempo' ? t : p) meter.grita(rival?.nome ? 'Você venceu!' : (disputa.tipo === 'tempo' ? game.tempo < (g?.tempo ?? Infinity) : game.score > (g?.pontos ?? 0)) ? 'NOVO RECORDE!' : 'Fantasma vencido!'); }
  if (!game.over) placa.mostra(game.p.tt && noVao ? noVao : noVao = disputa.olha(game), dt, partida?.fase ? active()?.fases[partida.fase.id]?.pontos ?? 0 : partida?.dia ? active()?.desafios?.corridas[partida.dia]?.pontos ?? 0 : Infinity, game.score);
}
// Viagem pelos cadernos: só ficam na memória o papel de agora, o que vem e, na virada, o que ficou para trás. O próximo é desenhado aos poucos, em fatias
const FATIA = 2; // milissegundos por quadro
function viagem(g: Game, parado = false) {
  const p = g.proximoPapel; if (p === undefined) return; aosPoucos(true); const q = [...new Set([...g.level.temas, p])], k = q.join(); if (k !== janela) { janela = k; usarTemas(q); }
  if (adianta(parado ? 10 : falta(g.pageAt(g.p.x)) ? 6 : FATIA)) return; for (const t of q) if (view.aquece(t, ESTILO_DO_TEMA[t])) return;
}
// Um quadro: física em passos fixos, animação e desenho no instante exato entre dois passos
function tick(dt: number, agora = 0) { // agora = hora deste quadro; sem ela, o gesto vale desde o começo do quadro
  if (mode === 'oficina') { gestos.length = 0; if (++quadro % 4 === 0) preparar(); oficina?.quadro(dt); music(0, false); return; }
  if (mode === 'cena') { gestos.length = 0; palco?.quadro(dt); music(0, false); return; }
  if (gestos.length) { if (mode === 'play') for (const q of gestos) game.toque(q.d, agora ? Math.max(0, Math.min(.25, (agora - q.hora) / 1000)) : dt); gestos.length = 0; }
  if (mode === 'replay') { gestos.length = 0; if (document.hidden) visor?.pausa(); if (visor?.jogo.proximoPapel !== undefined) viagem(visor.jogo, !visor.tocando); else if (++quadro % 30 === 0) preparar(); visor?.quadro(dt); deslizar(visor?.tocando && !visor.procurando && !document.hidden ? visor.jogo.noPapel() : null); music(visor?.tocando ? visor.jogo.flow.level : 0, !!visor?.tocando && !document.hidden); return; }
  view.skin = roupa();
  if (mode === 'volta') contagem(dt);
  if (mode !== 'pause' && mode !== 'volta') {
    time += dt; if (mode === 'menu') idleMoves();
    if (aoVivo) { aoVivo.anda(dt); if (aoVivo) view.vivos = aoVivo.rivais(dt); } else if (mode !== 'end' || game.over) game.advance(dt); corredores(dt); rig = anim.update(game.v, dt * game.scale, game.era.on ? game.era.danger : 0);
    if (game.over === 'win' && !venceu && mode === 'play' && partida) { venceu = true; if (game.level.final && game.level.estilo > 2) hud.hidden = true; comemora(view.skin.vitoria); } levanta(dt * game.scale);
    for (let i = 0; i < 2; i++) { const on = rig.planted[i]; if (on && !planted[i]) game.footfall((i ? rig.legB : rig.legF)[3].x); planted[i] = on; }
    if (rig.pins[0].w > .45 || rig.pins[1].w > .45) game.contato(); // mão encostou na caixa
  }
  if ((mode === 'play' || mode === 'pause' || mode === 'volta') && game.proximoPapel !== undefined) viagem(game, mode === 'pause'); else if (mode !== 'boot' && ++quadro % (mode === 'play' ? 30 : 5) === 0) preparar(); // as outras páginas, ou um nível novo, são desenhadas aos poucos
  perseguir(mode === 'play' && !game.over && game.era.on && !document.hidden ? game.era.danger : -1); { const l = mode === 'play' && !document.hidden ? game.lapisPerto() : null; rolar(l?.qual ?? null, l?.perto); } deslizar(mode === 'play' && !document.hidden ? game.noPapel() : null);
  if (mode === 'boot') { abre(dt); return; }
  if (mode === 'menu' || mode === 'lab') { if (game.over && mode === 'menu') { if (ensaio) ensaia(ensaio); else lobby(lab ? 'lab' : 'home'); } if (ui.screen === 'mapa' || ui.screen === 'mundos' || ui.screen === 'alem' || ui.screen === 'lab' || ui.screen === 'semfim' || ui.screen === 'album' || ui.screen === 'desafios') return; if (ui.screen === 'comunidade' || ui.screen === 'salas') { pintaMinis(); return; } if (ui.screen === 'duelo' || ui.screen === 'confronto' || ui.screen === 'enviar') pintaMinis(); if (ui.screen === 'perfil') { pintaMinis(); pintaDiario(); return; } view.draw(game, rig, dt * game.scale, time, ui.screen === 'slots' ? .14 : ui.screen === 'skin' ? .22 : ui.screen === 'vitrine' ? .2 : .25, mode === 'lab' ? 1.3 : ui.screen === 'skin' ? 1.62 : 1.55); if (ui.screen === 'skin' || ui.screen === 'slots' || ui.screen === 'vitrine') pintaMinis(); return; }
  if (mode === 'play') {
    if (tutorial.update(game, dt) || (game.tutDone && game.over === 'win')) fimDaAula();
    if (game.errors > errors) game.tatil = [60]; // vibração: erro, pouso pesado, PERFEITO e Flow Máximo
    if (game.tatil) { if (cfg.vibrar && !game.alarm) navigator.vibrate?.(game.tatil); game.tatil = null; }
    if (game.alarm) { game.alarm = false; if (cfg.vibrar) navigator.vibrate?.([25, 60, 25]); }
    if (treino) olhaTreino(dt); else if (game.done) finish();
    troca(); meter.update(game);
  }
  if (mode === 'end' && (ui.screen === 'duelo' || ui.screen === 'enviar' || ui.screen === 'salas')) pintaMinis(); errors = game.errors;
  view.draw(game, rig, mode === 'pause' || mode === 'volta' ? 0 : dt * game.scale, time);
  music(game.flow.level, mode === 'play' && !document.hidden);
}

// Relógio: o aviso de quadro do navegador chega com pequenos atrasos; aqui ele é alisado sem nunca se afastar do tempo real
let last = 0, smooth = 1 / 60, debt = 0; const HIST = new Float32Array(90); let hi = 0;
function clock(t: number) {
  const raw = Math.min(.1, Math.max(0, (t - last) / 1000)); last = t; HIST[hi = (hi + 1) % 90] = raw;
  if (raw > smooth * 1.6 || raw < smooth * .55) { smooth += (raw - smooth) * .12; debt = 0; return raw; }
  smooth += (raw - smooth) * .06; debt += raw - smooth; const fix = debt * .12; debt -= fix; return smooth + fix;
}
// Gráficos no automático: a cada 30 quadros confere o ritmo. O que cede, e quando, está em automatico.ts
let folga = 0, muda = false;
// A mudança espera um trecho de corrida livre: nunca no meio de uma manobra nem em cima de um obstáculo
function troca() { if (!muda) return; const o = game.p.nextObs(); if (game.p.st === 'run' && (!o || game.p.timeTo(o) > .5)) { view.alivio = auto.alivio; view.setNivel(auto.nivel); muda = false; folga = 1; } }
function adapt() {
  if (muda || hi % 30 || mode !== 'play' || cfg.graficos) return; const a: number[] = []; for (let k = 0; k < 30; k++) a.push(HIST[(hi - k + 90) % 90]); a.sort((x, y) => x - y);
  if (folga) { folga--; return; } // deixa o novo nível assentar antes de medir
  muda = auto.mede(a[15], !!(view.skin.rastro || view.skin.flow));
}
// Onde o jogador parou. O caderno em que ele está começa a baixar já na abertura; o menu não espera por isso
{ const p = active()?.fases ?? {}, f = lab ? null : proxima(ABERTAS[fase.mundo], p), m = mundoAtual(p); if (f) fase = f; usarTemas([0, ...(f || lab || m.id === fase.mundo ? pista(fase).temas! : [])]); if (!lab) sonsDe(m.estilo); if (!lab && !ABERTAS[m.id]) void abreMundo(m.id).then(l => { const q = proxima(l, active()?.fases ?? {}) ?? l[l.length - 1]; if (q && mode !== 'play') { fase = q; usarTemas([0, ...pista(q).temas!]); ui.atualiza(); } }, () => null); } carregar(); applyCfg(); fit(); start(new Game(true, false, '400000'), false);
{ // álbum: passar o dedo de lado
  let x = 0, y = 0, id = -1; $('ui').addEventListener('pointerdown', e => { id = ui.screen === 'album' || ui.screen === 'desafios' || ui.screen === 'mundos' ? e.pointerId : -1; x = e.clientX; y = e.clientY; });
  $('ui').addEventListener('pointerup', e => { if (e.pointerId !== id) return; id = -1; const a = e.clientX - x, b = e.clientY - y, h = rotated ? b : a, v = rotated ? a : b; if (Math.abs(h) > 46 && Math.abs(h) > Math.abs(v) * 1.5) { girou = performance.now(); ui.arrasta(h < 0 ? 1 : -1); } });
  $('ui').addEventListener('click', e => { if (performance.now() - girou < 80) { e.stopPropagation(); e.preventDefault(); } }, true); }
const q = Q, api = { get oficina() { return oficina; }, cenario: { usarTemas, aosPoucos, temaPronto, preparar, adianta, faixasDe }, estante, get visor() { return visor; }, get adv() { return adv; }, get disputa() { return disputa; }, get rec() { return rec; }, pistaDe, recebe: recebeDuelo, recebidas, aceita, get desafio() { return desafio; }, vePendente, set pendente(v: string) { pendente = v; }, assiste, repete, duela, rivais, encena, get palco() { return palco; }, get chamando() { return chamando; }, tick, pose, ui, trazPintor, pintor, set oficial(v: boolean) { oficial = v; }, get oficial() { return oficial; }, start, view, escolheFase, get fase() { return fase; }, get pista() { return pista(fase); }, avisa, anim: () => anim, time: () => time, ensaio(semente: string, o: Ensaio, edicao: Edicao = ATUAL) { const P = INFINITO.prepara({ semente, ensaio: o, edicao }, active()); usarTemas(P.pista.temas!); corre(P); }, get fonte() { return partida?.pista.fonte ?? null; }, semente(s: string) { proxSemente = s; usarTemas(papeisDe(ATUAL, s)); }, begin(m: typeof mode) { mode = m; ui.show(''); hud.hidden = m !== 'play'; }, get game() { return game; }, get mode() { return mode; }, get rig() { return rig; }, get vp() { return game.v; } };
export type Api = typeof api;
if (q.has('test')) Object.assign(window, { rab: api });
else {
  let step = (dt: number, agora = 0) => tick(dt, agora), probe: ((raw: number, cpu: number) => void) | null = null;
  if (q.get('dev') === 'balanco') void import('./painel-balanco').then(d => d.abre()); else if (q.get('dev') === 'infinito') void import('./infinito/ferramentas').then(d => d.abre(api));
  else if (q.has('dev')) void import('./dev').then(async d => { const h = await d.open(api, q.get('dev') === 'play'); step = h.step; probe = h.probe; });
  requestAnimationFrame(function loop(t) { const dt = clock(t), a = performance.now(); step(dt, t); adapt(); probe?.(HIST[hi], performance.now() - a); requestAnimationFrame(loop); });
}
