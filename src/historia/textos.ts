import type { CenaId } from './roteiro';
// Tudo o que a história diz, num lugar só. Para traduzir: outra tabela com as mesmas chaves e a língua escolhida em `usa`.
const PT = {
  'pular': 'Pular', 'tocar': 'toque para continuar',
  'prologo': 'O Primeiro Traço', 'prologo.nota': 'Isso não deveria acontecer.',
  'titulo': 'Rabisco', 'titulo.1': 'Ele era apenas um desenho.', 'titulo.2': 'Até decidir que não queria ser apagado.',
  'c1-marcas': 'Tentativas', 'c1-marcas.1': 'Outros desenhos começaram aqui.', 'c1-marcas.2': 'Nenhum passou da margem.',
  'c1-fim': 'Além da folha', 'c1-fim.1': 'A página termina. O traço continua.',
  'c2-abre': 'O projeto', 'c2-abre.1': 'Alguém já tinha desenhado este salto.',
  'c2-desvio': 'Desvio detectado', 'c2-desvio.nota': 'Desvio detectado.', 'c2-desvio.1': 'O desvio também estava no papel.', 'c2-desvio.rota': 'rota prevista', 'c2-desvio.folha': 'folha 4 de 5',
  'c2-fim': 'Do outro lado', 'c2-fim.1': 'Do outro lado da dobra, alguém cochicha.', 'c2-fim.psiu': 'psiu!',
  'c3-pingo': 'Uma gota no canto', 'c3-pingo.1': 'Espera… você também consegue sair do lugar?', 'c3-pingo.2': 'Então continua correndo. Antes que ele perceba.',
  'c3-fim': 'Quem fica', 'c3-fim.1': 'Pode ir. Eu vigio daqui. Bem daqui. Atrás do quadro.', 'c3-fim.2': 'Entre os quadros, outros olhos se abriram.',
  'c4-dobra': 'Basta dobrar', 'c4-dobra.1': 'Uma página não precisa terminar na margem.', 'c4-dobra.2': 'Às vezes, basta dobrá-la.',
  'c4-fim': 'Papel também voa', 'c4-fim.1': 'Não olhe o vão. Olhe a outra folha.', 'c4-fim.2': 'Dobra ficou na margem, vendo o avião diminuir.',
  'c5-abre': 'O que sobrou', 'c5-abre.1': 'Aqui, ela passou muitas vezes.',
  'c5-nao-apagar': 'Não apagar', 'c5-nao-apagar.aviso': 'NÃO APAGAR.', 'c5-nao-apagar.1': 'Alguém pediu antes dele.',
  'c5-fim': 'Outras páginas', 'c5-fim.1': 'Ainda existem páginas que ninguém abriu.',
} as const;
export type Texto = keyof typeof PT;
const LINGUAS: Record<string, Partial<Record<Texto, string>>> = { pt: PT }; let lingua = 'pt';
export const usa = (l: string) => { if (LINGUAS[l]) lingua = l; };
export const T = (k: Texto): string => LINGUAS[lingua][k] ?? PT[k];
export const tituloDe = (id: CenaId) => T(id);
