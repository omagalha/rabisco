// Personagens: aparência e texto. Raridade, coleção, preço e condição estão em cosmeticos/catalogo.ts.
import type { Lugar } from './cosmeticos/tipos';
import { PADRAO, type Skin } from './skins';
export type VisualKind = 'urban' | 'courier' | 'ninja' | 'scout' | 'engineer' | 'graffiti' | 'origami' | 'star' | 'circuit' | 'samurai' | 'eclipse' | 'royal' | 'snow' | 'newyear' | 'carnival' | 'pumpkin' | 'inapagavel' | 'mestre' | 'postit' | 'clip' | 'brush' | 'puppet' | 'match' | 'blot' | 'chalk' | 'raven' | 'diver' | 'clock' | 'knight' | 'dragon';
export interface SkinPreset {
  readonly id: string;
  readonly nome: string;
  readonly desc: string;
  readonly grupo: 'original' | 'colecao' | 'especial' | 'sazonal';
  readonly visual?: VisualKind;
  readonly skin: Readonly<Skin>;
}
type Group = SkinPreset['grupo'];
function preset(id: string, nome: string, desc: string, grupo: Group, visual: VisualKind, acc: string, cor: string, traco = 'caneta'): SkinPreset {
  return { id, nome, desc, grupo, visual, skin: { acc, cor, traco, preset: id } };
}
export const PRESETS: readonly SkinPreset[] = [
  {id:'rabisco',nome:'Rabisco',desc:'Silhueta e lenço vermelho originais.',grupo:'original',skin:{...PADRAO}},
  preset('urbano','Urbano','Fones e faixa discreta, corredor de rua.','colecao','urban','cachecol','ciano'),
  preset('mensageiro','Mensageiro','Boné, bolsa de entregas e detalhes em laranja.','colecao','courier','bone','laranja'),
  preset('nanquim','Nanquim','Máscara e capuz de tinta com detalhe vermelho.','colecao','ninja','cachecol','vermelho'),
  preset('explorador','Explorador','Óculos de proteção e mochila compacta.','colecao','scout','cachecol','verde'),
  preset('arquiteto','Arquiteto','Capacete de obra amarelo e colete de engenheiro.','colecao','engineer','cachecol','laranja'),
  preset('grafite','Grafite','Boné inclinado, máscara de pintura e marcas de tinta.','colecao','graffiti','bone','rosa'),
  preset('origami','Origami','Chapéu dobrado e pin de papel.','colecao','origami','cachecol','vermelho','lapis'),
  preset('astral','Astral','Capacete espacial, visor azul e módulo dorsal.','especial','star','cachecol','ciano'),
  preset('circuito','Circuito','Visor angular, trilhas geométricas e toque neon.','especial','circuit','cachecol','roxo'),
  preset('ronin','Ronin de Papel','Faixa, placa de papel e detalhe dourado.','especial','samurai','faixa','vermelho'),
  preset('eclipse','Eclipse','Auréola solar parcial e capa de nanquim.','especial','eclipse','capa','laranja'),
  preset('rei','Rei do Flow','Coroa dourada, broche e capa escarlate.','especial','royal','capa','vermelho'),
  preset('natal','Noel Rabiscado','Gorro, pompom e lenço natalino.','sazonal','snow','cachecol','vermelho'),
  preset('virada','Meia-noite','Cartola compacta, estrela dourada e gravata.','sazonal','newyear','cachecol','roxo'),
  preset('carnaval','Folia de Tinta','Adereço de pena, máscara e três cores vivas.','sazonal','carnival','cachecol','rosa'),
  preset('inapagavel','O Inapagável','Passou por cem níveis e nenhuma borracha.','especial','inapagavel','cachecol','vermelho'),
  preset('mestre','Mestre do Caderno','Quarenta e cinco estrelas. A boina é de lei.','especial','mestre','capa','vermelho'),
  preset('abobora','Abóbora de Papel','Capuz de abóbora, traços de caneta e cachecol.','sazonal','pumpkin','cachecol','laranja'),
  preset('postit','Post-it Veloz','Folha amarela, dobra e um recado urgente.','colecao','postit','cachecol','vermelho','caneta'),
  preset('clipes','Clipes','Arame de papelaria dobrado em torno do traço.','colecao','clip','cachecol','ciano','caneta'),
  preset('pincel-seco','Pincel Seco','Cerdas de tinta e um anel de cobre.','colecao','brush','cachecol','laranja','caneta'),
  preset('marionete','Marionete','Madeira rabiscada, costuras e olhos de botão.','colecao','puppet','cachecol','rosa','caneta'),
  preset('fosforo','Fósforo','Uma chama desenhada que nunca queima o caderno.','especial','match','cachecol','laranja','caneta'),
  preset('borrao-vivo','Borrão Vivo','Um respingo de tinta que aprendeu a correr.','especial','blot','cachecol','roxo','caneta'),
  preset('giz-fantasma','Giz Fantasma','Crânio de giz branco e traços de costela.','especial','chalk','cachecol','ciano','caneta'),
  preset('corvo-tinta','Corvo de Tinta','Bico de nanquim e penas dobradas no papel.','especial','raven','cachecol','roxo','caneta'),
  preset('escafandro','Escafandro','Capacete de latão, escotilha e cilindro de ar.','especial','diver','cachecol','laranja','caneta'),
  preset('relogio-bolso','Relógio de Bolso','O tempo corre, mas ele corre mais depressa.','especial','clock','cachecol','verde','caneta'),
  preset('cavaleiro-margem','Cavaleiro da Margem','Elmo de cartolina, pluma e brasão vermelho.','especial','knight','cachecol','vermelho','caneta'),
  preset('dragao-papel','Dragão de Papel','Chifres dobrados, focinho e escamas de tinta.','especial','dragon','cachecol','verde','caneta'),
];
const BY_ID = new Map(PRESETS.map(p => [p.id,p]));
// Que lugares o próprio personagem já ocupa. Um acessório equipado no mesmo lugar toma a vez da peça dele, para nada se cruzar na cabeça nem nas costas
const DELE: Record<VisualKind, readonly Lugar[]> = { urban: ['cabeca'], courier: ['cabeca'], ninja: ['rosto'], scout: ['rosto'], engineer: ['cabeca'], graffiti: ['rosto'], origami: ['cabeca'], star: ['cabeca', 'rosto'], circuit: ['rosto'], samurai: ['cabeca'], eclipse: ['rosto'], royal: ['cabeca'], snow: ['cabeca'], newyear: ['cabeca'], carnival: ['cabeca', 'rosto'], pumpkin: ['cabeca', 'rosto'], inapagavel: ['cabeca'], mestre: ['cabeca'], postit: ['cabeca', 'rosto'], clip: ['cabeca', 'rosto'], brush: ['cabeca', 'rosto'], puppet: ['cabeca', 'rosto'], match: ['cabeca', 'rosto'], blot: ['cabeca', 'rosto'], chalk: ['cabeca', 'rosto'], raven: ['cabeca', 'rosto'], diver: ['cabeca', 'rosto'], clock: ['cabeca', 'rosto'], knight: ['cabeca', 'rosto'], dragon: ['cabeca', 'rosto'] };
export const escondeCabeca = (k: VisualKind, s: Skin) => DELE[k].some(l => !!s[l]);
export const presetOf = (s: Skin): SkinPreset | undefined => s.preset ? BY_ID.get(s.preset) : undefined;
export const COLECOES: [SkinPreset['grupo'], string][] = [['original', 'Original'], ['colecao', 'Comuns'], ['especial', 'Especiais'], ['sazonal', 'Sazonais']];
export const choosePreset = (id: string): Skin => ({ ...(BY_ID.get(id)?.skin ?? PADRAO) });
