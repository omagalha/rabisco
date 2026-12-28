import type { Sinal } from './modelo';
// O que a Oficina oferece, por assunto. A física de cada peça é a do jogo e não muda aqui: o autor escolhe a peça, o lugar e, quando ela tem, o tamanho dentro da faixa já medida.
// d = desenho da ficha, numa caixa de 60 × 40 com o chão em y = 34. v = a parte em vermelho
export interface Oferta { id: string; nome: string; diz: string; gesto?: string; d: string; v?: string; t?: Sinal; n?: number; grupo?: { t: Sinal; n?: number; d: number }[]; fim?: number; solto?: 'frag' | 'bilhete' | 'enfeite'; e?: string }
export interface Assunto { id: string; nome: string; l: Oferta[] }
export const CATALOGO: Assunto[] = [
  { id: 'parkour', nome: 'Parkour', l: [
    { id: 'caixa', nome: 'Caixa', diz: 'A mais simples: um salto passa por cima. No Flow vira Kong ou mortal.', gesto: '↑', t: 'h', d: 'M2 34H58M20 34V14H40V34M20 14L40 34M40 14L20 34' },
    { id: 'larga', nome: 'Caixa larga', diz: 'Comprida: pede apoio das mãos e um pouco mais de antecedência.', gesto: '↑', t: 'k', d: 'M2 34H58M10 34V16H50V34M10 16L30 34L50 16' },
    { id: 'alta', nome: 'Caixa alta', diz: 'Mais alta que as outras. Quem demora bate.', gesto: '↑', t: 't', d: 'M2 34H58M21 34V8H39V34M21 8L39 34M39 8L21 34' },
    { id: 'parede', nome: 'Parede', diz: 'Sobe de nível. O tamanho muda quanto ele escala.', gesto: '↑', t: 'w', n: 140, d: 'M2 34H32V12H58M32 20H40M32 27H38', v: 'M22 26V10M17 15L22 9L27 15' },
    { id: 'queda', nome: 'Queda', diz: 'Desce de nível. Um rolamento na hora do pouso mantém a velocidade.', gesto: '↓', t: 'd', n: 200, d: 'M2 12H28V34H58', v: 'M40 12V28M35 23L40 29L45 23' },
    { id: 'plataforma', nome: 'Plataforma', diz: 'Uma parede e, adiante, uma queda: um pedaço de pista mais alto.', gesto: '↑ ↓', grupo: [{ t: 'w', n: 140, d: 0 }, { t: 'd', n: 140, d: 620 }], fim: 0, d: 'M2 34H16V14H44V34H58' },
    { id: 'regua', nome: 'Régua', diz: 'Uma régua pendurada na altura da cabeça: passe por baixo.', gesto: '↓', t: 'b', d: 'M2 34H58M22 2V22H38V2M22 8H28M22 14H28', v: 'M21 22H39' }] },
  { id: 'precisao', nome: 'Precisão', l: [
    { id: 'buraco', nome: 'Buraco', diz: 'Se cair, acabou. O tamanho muda a coragem de quem salta.', gesto: '↑', t: 'g', n: 150, d: 'M2 22H20V38M40 38V22H58', v: 'M16 14Q30 0 44 14M39 13L45 15L46 8' },
    { id: 'curta', nome: 'Plataforma curta', diz: 'Dois buracos com um chão pequeno no meio: pousa e já salta de novo.', gesto: '↑ ↑', grupo: [{ t: 'g', n: 150, d: 0 }, { t: 'g', n: 150, d: 190 }], fim: 0, d: 'M2 22H14V38M24 38V22H36V38M46 38V22H58' }] },
  { id: 'movimento', nome: 'Movimento', l: [
    { id: 'regua-sobe', nome: 'Régua que sobe', diz: 'Uma régua móvel que termina no alto: passe por baixo.', gesto: '↓', t: 'l', d: 'M2 34H58M20 2V14M40 2V14M16 14H44V20H16Z', v: 'M52 22V8M48 12L52 7L56 12' },
    { id: 'regua-desce', nome: 'Régua que desce', diz: 'A mesma régua, mas ela termina embaixo: salte.', gesto: '↑', t: 'j', d: 'M2 34H58M20 2V22M40 2V22M16 22H44V28H16Z', v: 'M52 8V22M48 18L52 23L56 18' },
    { id: 'lapis', nome: 'Lápis rolante', diz: 'Vem rolando ao encontro dele. Salte mais cedo do que parece.', gesto: '↑', t: 'p', d: 'M2 34H58M28 25a8 8 0 1 0 16 0a8 8 0 1 0 -16 0M36 17L52 10M43 29L58 22', v: 'M22 26H10M14 22L9 26L14 30' }] },
  { id: 'impulso', nome: 'Impulso', l: [
    { id: 'mola', nome: 'Mola', diz: 'Joga para cima de uma parede que ninguém escala.', gesto: '↑', t: 'm', n: 300, d: 'M2 34H42V4H58M14 34L24 30L14 26L24 22M12 20H27', v: 'M20 14V3M16 7L20 2L24 7' },
    { id: 'dobra', nome: 'Página dobrada', diz: 'Uma rampa de papel antes de um vão largo: o salto vai longe.', gesto: '↑', t: 'f', n: 300, d: 'M2 34H12Q22 33 28 22V38M50 38V34H58', v: 'M28 16Q40 4 52 24' }] },
  { id: 'perigo', nome: 'Perigo', l: [
    { id: 'papel', nome: 'Papel que desmorona', diz: 'O chão rasga atrás dos pés. Errar em cima dele é cair. Dentro, só peças de chão plano.', t: '[', d: 'M2 22H14M46 22H58', v: 'M14 22L18 20L22 24L26 20L30 24L34 20L38 24L42 20L46 22M18 30L22 34M34 30L38 36' }] },
  { id: 'acrobacias', nome: 'Acrobacias', l: [
    { id: 'grampo', nome: 'Grampo', diz: 'Agarre, balance e solte na hora certa para cruzar o vão.', gesto: '↑ ↑', t: 'n', n: 390, d: 'M2 26H12V38M48 38V26H58M30 2V8M26 8H34V14H26Z', v: 'M30 14L22 28' },
    { id: 'fresta', nome: 'Fresta', diz: 'Duas folhas penduradas: suba empurrando de uma para a outra.', gesto: '↑ ↑', t: 'x', n: 250, d: 'M2 34H40V8H58M22 0V24M22 24H28V0', v: 'M37 28L30 21L37 14' },
    { id: 'chamine', nome: 'Chaminé', diz: 'Uma fresta alta: vários saltos entre as paredes, sem deixar escorregar.', gesto: '↑ ↑ ↑', t: 'v', n: 520, d: 'M2 38H40V4H58M20 0V30M20 30H27V0', v: 'M37 33L29 27L37 21L29 15L37 9' }] },
  { id: 'velocidade', nome: 'Velocidade', l: [
    { id: 'descida', nome: 'Descida', diz: 'Uma ladeira de papel: escorregue, junte velocidade e salte da ponta.', gesto: '↓ ↑', t: 'r', n: 340, d: 'M2 6H8Q20 8 30 24H36V38M50 38V30H58', v: 'M14 4L26 14M20 14H27V7' },
    { id: 'super', nome: 'Supercorrida', diz: 'Uma pista de impulso e um precipício: deslize para a direita sem parar e salte.', gesto: '→ → ↑', t: 's', n: 520, d: 'M2 24H26V38M50 38V24H58', v: 'M4 16H18M14 12L19 16L14 20M10 10H20' },
    { id: 'super-sobe', nome: 'Supercorrida alta', diz: 'O outro lado é mais alto: precisa de embalo de verdade.', gesto: '→ → ↑', t: 'a', n: 460, d: 'M2 28H26V38M48 38V14H58', v: 'M4 20H18M14 16L19 20L14 24' },
    { id: 'super-desce', nome: 'Supercorrida funda', diz: 'O outro lado fica lá embaixo: um voo longo e um rolamento.', gesto: '→ → ↑ ↓', t: 'c', n: 640, d: 'M2 12H24V38M50 38V32H58', v: 'M4 4H18M14 0L19 4L14 8' }] },
  { id: 'exploracao', nome: 'Exploração', l: [
    { id: 'bifurcacao', nome: 'Bifurcação', diz: 'Dois caminhos: ↑ escolhe o de cima, ↓ ou nada escolhe o de baixo. Dá para ter um terceiro, secreto.', gesto: '↑ ou ↓', t: '{', d: 'M2 22H16L26 10H44L56 20M16 22L26 32H44L56 22', v: 'M8 16V6M5 9L8 5L11 9' },
    { id: 'fragmento', nome: 'Fragmento', diz: 'Um pedaço de página para quem explora. Não é obrigatório. Ponha onde um salto alcança.', solto: 'frag', d: 'M2 38H58M22 10L36 9L40 14L38 20L41 28L32 26L26 29L20 26L22 18Z', v: 'M25 22Q28 12 32 18T38 16' }] },
  { id: 'enfeites', nome: 'Cenário', l: [
    { id: 'pagina', nome: 'Nova página', diz: 'Daqui em diante, outra folha do mesmo mundo.', t: 'P', d: 'M6 6H28V34H6ZM32 6H54V34H32Z', v: 'M30 2V38' },
    { id: 'bilhete', nome: 'Bilhete', diz: 'Uma frase escrita na página. Só para ler: não se bate nela.', solto: 'bilhete', d: 'M10 8H50V30H10ZM16 15H42M16 21H36' },
    ...['estrela', 'nuvem', 'sol', 'lua', 'arvore', 'pinheiro', 'flor', 'casa', 'aviao', 'balao', 'seta', 'espiral', 'exclama', 'coracao', 'olho', 'lapis'].map((e): Oferta => ({ id: 'e-' + e, nome: '', diz: 'Um desenho no fundo da página. Ninguém bate nele.', solto: 'enfeite', e, d: '' }))] },
];
export const oferta = (id: string) => CATALOGO.flatMap(a => a.l).find(o => o.id === id);
