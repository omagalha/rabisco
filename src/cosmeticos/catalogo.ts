import { PRESETS } from '../skin-presets';
import type { Raridade } from '../conquistas/tipos';
import type { Classe, Colecao, Forma, Item, Lugar } from './tipos';
// Catálogo da Papelaria. Uma linha por item. O ID é para sempre: é ele que fica no jogo salvo de quem comprou.
// Para acrescentar: uma linha aqui e um desenho em cosmeticos/desenho/. npm test avisa se faltar um dos dois. Veja docs/etapa-21-papelaria.md
export const COLECOES: readonly { id: Colecao; nome: string; frase: string; cor: string }[] = [
  { id: 'traco', nome: 'Traço Original', frase: 'Os primeiros que saíram do papel.', cor: '#d6322c' },
  { id: 'sombras', nome: 'Sombras do Caderno', frase: 'Quem mora no canto escuro da página.', cor: '#3a3f63' },
  { id: 'grafite', nome: 'Era do Grafite', frase: 'Feito no muro, não na carteira.', cor: '#d6327f' },
  { id: 'orbita', nome: 'Fora da Órbita', frase: 'Para quem pula mais alto que a margem.', cor: '#2468b0' },
  { id: 'realeza', nome: 'Realeza do Flow', frase: 'Brilha mais quando ninguém erra.', cor: '#c08a12' },
  { id: 'ultima', nome: 'Última Página', frase: 'Não está à venda. Só se chega correndo.', cor: '#1c1c22' },
  { id: 'virada', nome: 'Virada de Página', frase: 'Caderno novo, vida nova.', cor: '#7a3fbf' },
  { id: 'natal', nome: 'Natal Rabiscado', frase: 'Alguém desenhou neve no Brasil.', cor: '#2f8a48' },
  { id: 'assombrado', nome: 'Caderno Assombrado', frase: 'A tinta anda sozinha.', cor: '#c65a10' },
];
const livre: Forma = { por: 'livre' }, nivel = (n: number): Forma => ({ por: 'nivel', nivel: n }), feito = (id: string): Forma => ({ por: 'conquista', id }), evento = (id: string, quantos: number): Forma => ({ por: 'evento', evento: id, quantos }), achados = (n: number): Forma => ({ por: 'fragmentos', quantos: n });
const C: Raridade = 'comum', I: Raridade = 'incomum', R: Raridade = 'rara', E: Raridade = 'epica', L: Raridade = 'lendaria';
type Linha = readonly [id: string, nome: string, desc: string, r: Raridade, c: Colecao, f: Forma | number]; // número = preço em Grafite
const faz = (classe: Classe, l: readonly Linha[], lugar?: Lugar): Item[] => l.map(([id, nome, desc, raridade, colecao, f]) => ({ id, classe, ...(lugar ? { lugar } : {}), nome, desc, raridade, colecao, forma: typeof f === 'number' ? { por: 'grafite', preco: f } : f }));
// Personagens: nome e descrição continuam em skin-presets.ts; aqui, só o que é da Papelaria
const PESSOAS: readonly (readonly [string, Raridade, Colecao, Forma | number])[] = [
  ['rabisco', C, 'traco', livre], ['urbano', C, 'grafite', 500], ['mensageiro', C, 'traco', 600], ['origami', I, 'traco', 900], ['explorador', I, 'traco', 1200], ['arquiteto', I, 'traco', 1300], ['grafite', I, 'grafite', 1500],
  ['nanquim', R, 'sombras', 2400], ['circuito', R, 'orbita', 3000], ['ronin', R, 'sombras', 3500], ['natal', R, 'natal', 2800], ['carnaval', R, 'grafite', 2600], ['abobora', R, 'assombrado', 2500], ['virada', R, 'virada', evento('ano-novo', 3)],
  ['astral', E, 'orbita', 6000], ['eclipse', E, 'sombras', 8000], ['rei', L, 'realeza', 15000], ['inapagavel', L, 'ultima', nivel(100)], ['mestre', L, 'ultima', feito('quarenta-cinco-estrelas')],
  ['postit', C, 'traco', 450],
  ['clipes', I, 'traco', 950],
  ['pincel-seco', I, 'grafite', 1400],
  ['marionete', R, 'traco', 2200],
  ['fosforo', R, 'grafite', 2700],
  ['borrao-vivo', R, 'sombras', 3200],
  ['giz-fantasma', R, 'assombrado', 3000],
  ['corvo-tinta', E, 'sombras', 5200],
  ['escafandro', E, 'traco', 6300],
  ['relogio-bolso', E, 'ultima', nivel(60)],
  ['cavaleiro-margem', E, 'ultima', nivel(35)],
  ['dragao-papel', L, 'ultima', nivel(85)],
];
export const ITENS: readonly Item[] = [
  ...PESSOAS.map(([id, raridade, colecao, f]): Item => { const p = PRESETS.find(q => q.id === id)!; return { id, classe: 'personagem', nome: p.nome, desc: p.desc, raridade, colecao, forma: typeof f === 'number' ? { por: 'grafite', preco: f } : f }; }),
  ...faz('lenco', [
    ['lenco-classico', 'Vermelho Clássico', 'O lenço do Rabisco. Combina com qualquer um.', C, 'traco', livre], ['lenco-grafite', 'Lenço de Grafite', 'Cinza de lápis 6B, com o risco aparente.', C, 'grafite', 400], ['lenco-eletrico', 'Azul Elétrico', 'Solta faísca na ponta.', I, 'orbita', 1000],
    ['lenco-papel', 'Papel Rasgado', 'Uma tira de folha pautada, arrancada na pressa.', I, 'traco', 1300], ['lenco-bengala', 'Bengala Doce', 'Listrado de vermelho e branco. Não morda.', I, 'natal', 1200], ['lenco-neon', 'Lenço Neon', 'Verde que acende no escuro do gibi.', R, 'grafite', 2200],
    ['lenco-fluor', 'Tinta Fluorescente', 'Marca-texto derramado, ainda pingando.', R, 'grafite', 2500], ['lenco-gelo', 'Lenço de Gelo', 'Trincado, mas não derrete.', R, 'natal', 3000], ['lenco-xadrez', 'Bandeirada', 'Xadrez de linha de chegada, para quem já cruzou muitas.', R, 'ultima', nivel(25)],
    ['lenco-emendado', 'Lenço Emendado', 'Três pedaços de folhas diferentes, costurados a lápis.', R, 'ultima', achados(3)], ['lenco-virada', 'Lenço da Virada', 'Roxo da meia-noite, com faíscas douradas.', R, 'virada', evento('ano-novo', 1)], ['lenco-ouro', 'Lenço Dourado', 'Brilha quando a luz da página passa.', E, 'realeza', 6000], ['lenco-arcoiris', 'Arco-íris', 'A caixa inteira de lápis de cor.', E, 'grafite', 6500],
    ['lenco-chamas', 'Lenço em Chamas', 'Queima da ponta para trás. Nunca acaba.', E, 'sombras', 7000], ['lenco-astral', 'Lenço Astral', 'Tem um céu inteiro dentro.', L, 'orbita', 14000] ]),
  ...faz('acessorio', [
    ['bone-escolar', 'Boné Escolar', 'Azul e amarelo, aba para a frente.', C, 'traco', 300], ['lapis-orelha', 'Lápis na Orelha', 'Nunca se sabe quando vai precisar.', C, 'traco', 300], ['bandana', 'Bandana', 'Pano vermelho, nó atrás.', C, 'grafite', 350], ['gorro', 'Gorro de Lã', 'Tricotado por uma avó desenhada.', C, 'traco', 400],
    ['chapeu-palha', 'Chapéu de Palha', 'Sombra para quem corre ao meio-dia.', C, 'traco', 450], ['chapeu-festa', 'Chapéu de Festa', 'O elástico é a pior parte.', C, 'virada', 500], ['antenas', 'Antenas', 'Pegam três canais e um sinal estranho.', C, 'orbita', 550],
    ['fones', 'Fones de Ouvido', 'Grandes, laranja e no último volume.', I, 'grafite', 900], ['capuz', 'Capuz', 'Moletom puxado para a frente.', I, 'sombras', 1000], ['gorro-natal', 'Gorro de Natal', 'A ponta não para quieta.', I, 'natal', 1000], ['orelhas-gato', 'Orelhas de Gato', 'Cai sempre de pé. Quase sempre.', I, 'sombras', 1100],
    ['chapeu-explorador', 'Chapéu de Explorador', 'Já esteve em cadernos que ninguém abriu.', I, 'traco', 1200], ['chapeu-bruxa', 'Chapéu de Bruxa', 'Torto do jeito certo.', I, 'assombrado', 1300], ['bone-rabiscador', 'Boné de Rabiscador', 'Para quem passou do primeiro traço.', I, 'ultima', nivel(10)],
    ['cartola', 'Cartola', 'Alta, preta e com fita vermelha.', R, 'realeza', 2000], ['bone-helice', 'Boné com Hélice', 'Gira. Não voa.', R, 'orbita', 2200], ['chifres', 'Chifres', 'Pequenos, vermelhos e mal-intencionados.', R, 'assombrado', 2400], ['chapeu-magico', 'Chapéu de Mágico', 'Pontudo, com estrelas costuradas.', R, 'sombras', 2600], ['aureola', 'Auréola', 'Flutua um pouco acima da culpa.', R, 'realeza', 3200],
    ['capelo', 'Capelo de Formatura', 'Terminou os três cadernos. Pode jogar para o alto.', R, 'ultima', feito('caderno-gibi')], ['chifres-rena', 'Chifres de Rena', 'O nariz vermelho vem junto.', R, 'natal', evento('natal', 2)],
    ['capacete-futuro', 'Capacete Futurista', 'Visor laranja, casco de papel duro.', E, 'orbita', 5500], ['coroa', 'Coroa', 'De ouro, com três pedras. Pesa pouco.', E, 'realeza', 6000], ['louros', 'Coroa de Louros', 'Três estrelas em sete fases. Ninguém dá, você leva.', E, 'ultima', feito('v2-sete-paginas-ouro')] ], 'cabeca'),
  ...faz('acessorio', [
    ['oculos-redondos', 'Óculos Redondos', 'Aro dourado. Dá a impressão de quem leu.', C, 'traco', 350], ['bigode', 'Bigode', 'Desenhado por cima, como em toda foto de livro.', C, 'traco', 450], ['oculos-escuros', 'Óculos Escuros', 'Mesmo de noite. Principalmente de noite.', C, 'grafite', 500],
    ['tapa-olho', 'Tapa-olho', 'O olho está ótimo. É estilo.', I, 'sombras', 900], ['mascara-ninja', 'Máscara Ninja', 'Só sobra o olhar.', I, 'sombras', 1200], ['monoculo', 'Monóculo', 'Com correntinha, para perder menos.', R, 'realeza', 2100], ['mascara-fantasma', 'Máscara de Fantasma', 'Papel branco e dois buracos.', R, 'assombrado', 2300],
    ['oculos-virada', 'Óculos da Virada', 'Lentes de estrela, para ver os fogos.', R, 'virada', evento('ano-novo', 2)], ['visor-neon', 'Visor Neon', 'Mostra a página em outra cor. Diz que mostra.', E, 'orbita', 5000] ], 'rosto'),
  ...faz('acessorio', [
    ['mochila', 'Mochila Escolar', 'Vermelha, com um chaveiro que balança.', I, 'traco', 1000], ['bolsa-carteiro', 'Bolsa de Carteiro', 'Atravessada, cheia de bilhetes.', I, 'traco', 1100], ['tubo', 'Tubo de Projetos', 'Tem uma planta enrolada lá dentro.', I, 'traco', 1200], ['asas-morcego', 'Asas de Morcego', 'Batem sozinhas. Não levantam ninguém.', R, 'assombrado', 3000],
    ['asas-papel', 'Asas de Papel', 'Dobradas à mão, uma por uma.', E, 'realeza', 7000], ['mochila-jato', 'Mochila a Jato', 'O fogo é desenho. O barulho, imaginação.', E, 'orbita', 7500], ['pena-ouro', 'Pena de Ouro', 'Dois mil e quinhentos PERFEITOS. Caligrafia de mestre.', L, 'ultima', feito('v2-2500-perfeitos')] ], 'costas'),
  ...faz('acessorio', [
    ['gravata', 'Gravata', 'Torta desde o primeiro obstáculo.', C, 'traco', 350], ['gravata-borboleta', 'Gravata-borboleta', 'Vermelha, com bolinhas.', C, 'realeza', 400], ['chave-papel', 'Chave de Papel', 'Recortada de uma página perdida. Ninguém sabe o que abre.', E, 'ultima', achados(9)], ['broche', 'Broche de Estrela', 'Quinze estrelas e uma no peito.', I, 'ultima', feito('quinze-estrelas')], ['medalha', 'Medalha das Cem', 'Cem fases vencidas. Ela tilinta.', L, 'ultima', feito('v2-vitorias-100')] ], 'tronco'),
  ...faz('rastro', [
    ['rastro-tinta', 'Tinta', 'O de sempre, na cor do seu lenço.', C, 'traco', livre], ['rastro-tracejado', 'Linha Tracejada', 'Recorte aqui.', C, 'traco', 450], ['rastro-grafite', 'Risco de Grafite', 'Três riscos de lápis que se cruzam.', C, 'grafite', 500], ['rastro-nanquim', 'Pincelada de Nanquim', 'Grossa, preta e com respingo.', I, 'sombras', 1100], ['rastro-neve', 'Neve', 'Flocos que ficam para trás.', I, 'natal', 1200], ['rastro-papel', 'Papel Picado', 'Alguém vai ter que varrer.', I, 'virada', 1400],
    ['rastro-morcegos', 'Revoada', 'Morceguinhos de tinta.', R, 'assombrado', 2600], ['rastro-neon', 'Traço Neon', 'Um fio de luz com brilho em volta.', R, 'grafite', 2800], ['rastro-estrelas', 'Poeira de Estrelas', 'Caem devagar e apagam.', R, 'orbita', 3300], ['rastro-arcoiris', 'Arco-íris', 'Cinco cores, lado a lado.', E, 'grafite', 6000], ['rastro-chamas', 'Pista em Chamas', 'Fogo baixo, rente ao chão.', E, 'sombras', 7500],
    ['rastro-margem', 'Linha de Margem', 'A margem vermelha do caderno, que resolveu sair do lugar.', R, 'ultima', achados(6)], ['rastro-ouro', 'Tinta Dourada', 'Metade do caminho até o fim. Merece ouro.', E, 'ultima', nivel(50)], ['rastro-cometa', 'Cauda de Cometa', 'Quanto mais rápido, mais comprida.', L, 'orbita', 16000] ]),
  ...faz('flow', [
    ['flow-tinta', 'Tinta', 'A onda de sempre, sem enfeite.', C, 'traco', livre], ['flow-esquadro', 'Esquadro', 'Formas de geometria girando em volta.', I, 'traco', 1300], ['flow-folhas', 'Folhas ao Vento', 'Páginas soltas acompanham a corrida.', I, 'traco', 1500], ['flow-estrelas', 'Estrelas em Órbita', 'Cinco estrelas dando voltas.', R, 'orbita', 3000], ['flow-relampago', 'Relâmpago', 'Raios curtos estalam nas costas.', R, 'grafite', 3400], ['flow-fantasmas', 'Assombração', 'Dois fantasminhas curiosos.', R, 'assombrado', 2800],
    ['flow-chamas', 'Aura de Fogo', 'Labaredas de lápis vermelho.', E, 'sombras', 7000], ['flow-real', 'Selo Real', 'Um brasão dourado por trás de você.', E, 'realeza', 8000], ['flow-constelacao', 'Constelação', 'As estrelas se ligam enquanto o Flow durar.', L, 'orbita', 18000], ['flow-imparavel', 'Traço Imparável', 'Sombras de tinta repetem cada movimento. Só no nível 75.', L, 'ultima', nivel(75)] ]),
  ...faz('vitoria', [
    ['vitoria-classica', 'Clássica', 'Passa a linha e segue correndo.', C, 'traco', livre], ['vitoria-bracos', 'Braços ao Alto', 'Os dois braços para cima. Simples e certo.', C, 'traco', 400], ['vitoria-mortal', 'Mortal', 'Um mortal depois da chegada, porque dá.', C, 'traco', 600], ['vitoria-desliza', 'De Joelhos', 'Desliza e risca o papel.', I, 'grafite', 900], ['vitoria-confete', 'Confete', 'Papel picado para todo lado.', I, 'virada', 1000],
    ['vitoria-carimbo', 'Carimbo', 'PASSOU, em vermelho, bem grande.', R, 'realeza', 2500], ['vitoria-aviao', 'Avião de Papel', 'Sai da sua mão e dá uma volta.', R, 'orbita', 2800], ['vitoria-fogos', 'Fogos', 'Três rojões de tinta.', R, 'virada', evento('ano-novo', 4)], ['vitoria-assinatura', 'Assinatura', 'Um floreio com a sua cor, de ponta a ponta.', E, 'realeza', 5500], ['vitoria-estouro', 'Página Estourada', 'Combo de cem. O papel não aguenta.', L, 'ultima', feito('combo-100')] ]),
];
const POR_ID = new Map(ITENS.map(i => [i.id, i])); export const item = (id: string | undefined): Item | undefined => id ? POR_ID.get(id) : undefined;
export const daColecao = (c: Colecao) => ITENS.filter(i => i.colecao === c);
// Alto valor: pede confirmação
export const PEDE_CONFIRMA = 1500;
const FAIXA: Record<Raridade, readonly [number, number]> = { comum: [300, 600], incomum: [800, 1500], rara: [2000, 3500], epica: [5000, 8000], lendaria: [12000, 20000] };
// Defeitos de cadastro. Roda nos testes, não no aparelho
export function validaItens(l: readonly Item[], ref: { conquista: (id: string) => boolean; evento: (id: string) => boolean; nivelMax: number }): string[] {
  const r: string[] = [], ids = new Set<string>(), nomes = new Set<string>(); for (const i of l) { const f = i.forma, n = `${i.classe}|${i.nome}`; if (ids.has(i.id)) r.push('ID repetido: ' + i.id); ids.add(i.id); if (nomes.has(n)) r.push('nome repetido: ' + i.nome); nomes.add(n); if (!/^[a-z0-9-]+$/.test(i.id)) r.push('ID inválido: ' + i.id); if ((i.classe === 'acessorio') !== !!i.lugar) r.push('acessório sem lugar: ' + i.id); if (!i.nome || !i.desc || i.desc.length > 62) r.push('texto: ' + i.id); if (!COLECOES.some(c => c.id === i.colecao)) r.push('coleção: ' + i.id);
    if (f.por === 'grafite' && !(Number.isSafeInteger(f.preco) && f.preco >= FAIXA[i.raridade][0] && f.preco <= FAIXA[i.raridade][1])) r.push('preço fora da faixa: ' + i.id); if (f.por === 'nivel' && !(f.nivel >= 1 && f.nivel <= ref.nivelMax)) r.push('nível impossível: ' + i.id); if (f.por === 'conquista' && !ref.conquista(f.id)) r.push('conquista que não existe: ' + i.id); if (f.por === 'evento' && !ref.evento(f.evento)) r.push('evento que não existe: ' + i.id); if (f.por !== 'grafite' && 'preco' in f) r.push('item de habilidade com preço: ' + i.id); if (f.por === 'premium') r.push('premium ainda não pode ser cadastrado: ' + i.id); if (i.colecao === 'ultima' && (f.por === 'grafite' || f.por === 'livre')) r.push('Última Página não se vende: ' + i.id); }
  return r;
}
