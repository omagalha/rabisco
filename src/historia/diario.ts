import { MUNDOS, mundoAberto } from '../conteudo';
import type { Save } from '../save';
import { liberada, RECADOS, ROTEIRO, vista, type CenaId } from './roteiro';
import { T, tituloDe } from './textos';
// Diário do Rabisco: o que ele já viveu. Só mostra o que foi liberado; do resto, nem o nome nem a quantidade
export type Secao = 'cenas' | 'quem' | 'recados' | 'pistas';
export const SECOES: readonly [Secao, string][] = [['cenas', 'Cenas'], ['quem', 'Personagens'], ['recados', 'Recados'], ['pistas', 'Pistas']];
const LINHA = ['Uma mão desenhou. Depois, uma mão veio apagar.', 'Dá para sair do lugar. Dá até para sair da folha.', 'Aqui tudo tem medida. Até o meu salto.', 'Tem mais gente entre os quadros.', 'Duas margens podem se encostar.', 'Não fui o primeiro.'];
type Quem = 'rabisco' | 'desenhista' | 'borracha' | 'pingo' | 'dobra';
const QUEM: readonly { id: Quem; nome: string; cena: CenaId; txt: string; depois?: [CenaId, string] }[] = [
  { id: 'rabisco', nome: 'Rabisco', cena: 'prologo', txt: 'Um traço que não quis ficar parado. O lenço vermelho veio por último.' },
  { id: 'desenhista', nome: 'O Desenhista', cena: 'prologo', txt: 'Nunca mostrou o rosto. Só a mão, o lápis e a letra.' },
  { id: 'borracha', nome: 'A borracha', cena: 'prologo', txt: 'Chega sempre pela esquerda.', depois: ['c1-fim', 'Às vezes para e olha, como quem espera uma ordem.'] },
  { id: 'pingo', nome: 'Pingo', cena: 'c3-pingo', txt: 'Gota de tinta. Curioso, engraçado e medroso, nessa ordem. Mora no vão entre os quadros.' },
  { id: 'dobra', nome: 'Dobra', cena: 'c4-dobra', txt: 'Papel dobrado muitas vezes. Fala pouco e resolve muito.' },
];
const PISTAS: readonly [CenaId, string][] = [
  ['prologo', 'O lápis veio da direita. A borracha veio da esquerda.'], ['c1-marcas', 'Outros desenhos pararam antes da margem. Nenhum estava terminado.'], ['c1-fim', 'Na beirada da folha, a borracha parou e ficou olhando.'],
  ['c2-abre', 'O salto já estava na planta antes de alguém saltar.'], ['c2-desvio', 'O desvio também estava desenhado. Com a mesma tinta velha.'], ['c3-pingo', 'Pingo falou “ele” e não quis dizer quem.'], ['c3-fim', 'Alguém largou um lápis e pegou outro.'],
  ['c4-dobra', 'Dobra tem vincos antigos. Alguém dobrou primeiro.'], ['c5-nao-apagar', 'A borracha chegou até o aviso. E foi embora.'], ['c5-fim', 'Num dos cadernos lá embaixo, alguma coisa corria.'],
];
export function diario(s: Save, sec: Secao) {
  const ok = (id: string) => liberada(s, id), nav = `<nav class="fichas">${SECOES.map(([k, n]) => `<button data-a="perfil-secao:${k}" aria-pressed="${sec === k}">${n}</button>`).join('')}</nav>`;
  if (sec === 'cenas') {
    const caps = [0, ...MUNDOS.filter(m => mundoAberto(m, s.fases) && ROTEIRO.some(e => e.capitulo === m.ordem && e.id !== 'titulo')).map(m => m.ordem)], falta = ROTEIRO.some(e => e.id !== 'titulo' && !ok(e.id));
    return `${nav}<div class="rola diario">${caps.map(c => { const l = ROTEIRO.filter(e => e.capitulo === c && e.id !== 'titulo' && ok(e.id)), m = MUNDOS.find(q => q.ordem === c); return `<section><h3>${m ? `Caderno ${c} · ${m.nome}` : 'Prólogo'}</h3>${l.length ? `<p class="linha-d">${LINHA[c]}</p>` : ''}<div class="cenas">${l.map(e => `<button class="cena-m" data-a="perfil-ver:${e.id}" aria-label="Assistir: ${tituloDe(e.id)}${vista(s, e.id) ? '' : ', ainda não vista'}"><canvas data-cena="${e.id}" width="300" height="150"></canvas><b>${tituloDe(e.id)}</b>${vista(s, e.id) ? '' : '<i class="ponto"></i>'}</button>`).join('')}${c === 0 ? `<button class="cena-m joga" data-a="perfil-prologo" aria-label="Jogar o prólogo"><span><svg viewBox="0 0 60 60" aria-hidden="true"><path d="M17 11Q32 20 49 30Q33 39 17 50Q19 30 17 11z" fill="#d6322c" stroke="#1c1c22" stroke-width="3.500" stroke-linejoin="round"/></svg></span><b>Jogar o prólogo</b></button>` : ''}${c && !l.length ? '<p class="nada-d">Nada anotado ainda.</p>' : ''}</div></section>`; }).join('')}${falta ? '<p class="fim-d">As outras páginas ainda estão coladas.</p>' : '<p class="fim-d">Continua em outro caderno.</p>'}</div>`;
  }
  if (sec === 'quem') return `${nav}<div class="rola diario"><ul class="quem-l">${QUEM.filter(q => ok(q.cena)).map(q => `<li><canvas data-quem="${q.id}" width="180" height="180"></canvas><div><b>${q.nome}</b><p>${q.txt}${q.depois && ok(q.depois[0]) ? ' ' + q.depois[1] : ''}</p></div></li>`).join('')}</ul></div>`;
  if (sec === 'recados') {
    const onde = (id: string) => { const m = MUNDOS.find(q => q.lista.includes(id)); return m ? `Fase ${m.ordem}-${m.lista.indexOf(id) + 1}` : ''; }, L: [number, string, string, string][] = [[0, T('prologo.nota'), 'Prólogo', 'd'], ...RECADOS.filter(r => (s.fases[r.fase]?.vitorias ?? 0) > 0).map((r): [number, string, string, string] => [+r.fase[8] + .5, r.texto, onde(r.fase), 'd'])];
    if (ok('c2-desvio')) L.push([2.8, T('c2-desvio.nota'), 'Caderno 2', 'd']); if (ok('c5-nao-apagar')) L.push([5.2, T('c5-nao-apagar.aviso'), 'Caderno 5, letra de outra pessoa', 'v']); for (const [c, k] of [[1, 'c1-fim'], [5, 'c5-fim']] as const) if (ok(k)) L.push([c + .9, T(`${k}.1`), `Fim do caderno ${c}`, 'n']);
    return `${nav}<div class="rola diario"><ul class="recados">${L.sort((a, b) => a[0] - b[0]).map(q => `<li class="${q[3]}"><b>${q[1]}</b><small>${q[2]}</small></li>`).join('')}</ul></div>`;
  }
  return `${nav}<div class="rola diario"><ol class="pistas">${PISTAS.filter(q => ok(q[0])).map(q => `<li>${q[1]}</li>`).join('')}</ol><p class="fim-d">Quem segura o lápis? Ainda não sei.</p></div>`;
}
