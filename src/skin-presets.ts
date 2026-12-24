// RABISCO — catálogo experimental. Nenhum preço, compra ou economia implementados.
import { PADRAO, type Skin } from './skins';
export type VisualKind = 'urban' | 'courier' | 'ninja' | 'scout' | 'engineer' | 'graffiti' | 'origami' | 'star' | 'circuit' | 'samurai' | 'eclipse' | 'royal' | 'snow' | 'newyear' | 'carnival' | 'pumpkin';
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
  preset('abobora','Abóbora de Papel','Capuz de abóbora, traços de caneta e cachecol.','sazonal','pumpkin','cachecol','laranja'),
];
const BY_ID = new Map(PRESETS.map(p => [p.id,p]));
export const presetOf = (s: Skin): SkinPreset | undefined => s.preset ? BY_ID.get(s.preset) : undefined;
export const COLECOES: [SkinPreset['grupo'], string][] = [['original', 'Original'], ['colecao', 'Comuns'], ['especial', 'Especiais'], ['sazonal', 'Sazonais']];
export const choosePreset = (id: string): Skin => ({ ...(BY_ID.get(id)?.skin ?? PADRAO) });
