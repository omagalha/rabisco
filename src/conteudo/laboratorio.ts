import type { Fase } from './tipos';
// Percursos experimentais das mecânicas novas. Ficam fora da campanha: abrem só por ?lab, não salvam nada e não abrem nada.
// Cada um segue a mesma ideia: apresenta a peça sozinha, repete com menos espaço, mistura com o que já existe.
const exp = (n: number, id: string, nome: string, tema: Fase['temas'][0] | Fase['temas'], dificuldade: Fase['dificuldade'], distancia: number, percurso: string, bilhetes?: Fase['bilhetes'], borracha?: Fase['borracha']): Fase => ({
  id: `laboratorio-${id}`, revisao: 1, nome, mundo: 'laboratorio', ordem: n, dificuldade, distancia, percurso, temas: typeof tema === 'string' ? [tema] : tema, bilhetes, ...(borracha === undefined ? {} : { borracha }),
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 80 }], [{ tipo: 'sem-erros' }]], desafios: [], desbloqueio: [],
});
export const EXPERIMENTOS: readonly Fase[] = [
  exp(1, 'papel', 'Papel rasgado', 'escolar', 3, 170, '700 [ 640 ] 460 [ 420 h 420 ] 500 g150 [ 460 ] 440 [ 380 b 400 h 380 ] 520 g160 [ 360 k 420 b 360 ] 460 [ 340 h 380 t 380 b 340 ] 600', [[5, 'não para em cima']]),
  exp(2, 'mola', 'Mola desenhada', 'planta', 2, 162, '700 m240 760 m280 700 d240 760 m320 520 h 480 d300 700 m260 460 m300 520 b 460 g160 520 d350 700 m400 700 d260 600', [[5, 'pisa e sobe']]),
  exp(3, 'regua', 'Régua móvel', 'escolar', 3, 177, '1100 j 900 l 900 j 760 l 760 l 700 h 620 j 640 j 620 l 560 g150 700 l 620 j 640', [[6, 'olha o ritmo dela']]),
  exp(4, 'lapis', 'Lápis rolante', 'quadrinhos', 2, 166, '1000 p 820 p 760 h 620 p 700 b 560 p 640 p 700 g160 640 p 600 k 560 p 520 b 480 p 640', [[6, 'vem vindo…']]),
  exp(5, 'dobra', 'Página dobrada', 'planta', 3, 163, '760 f240 700 f300 680 h 560 f300 640 b 520 f340 700 d190 640 f300 520 f300 560 w120 520 f380 700', [[5, 'corre até a ponta']]),
  exp(6, 'misto', 'Tudo junto', ['escolar', 'quadrinhos', 'planta'], 5, 323, '800 p 640 [ 420 h 420 ] 560 m300 620 f300 640 l 600 d260 640 P 500 j 640 p 560 g160 [ 380 b 400 h 360 ] 520 m340 560 f340 620 d320 660 P 420 [ 400 k 420 ] 480 f360 [ 420 ] 460 m280 480 l 520 p 560 d240 640 j 560 f380 760'),
  // Supercorrida (etapa 22). s, a, c já trazem os 26 m de pista de impulso: aqui só se escreve o que vem antes e depois
  exp(7, 'corrida', 'Aprendendo a correr', 'escolar', 1, 119, '700 s400 1200 s440 1300', [[2, 'dedo para a direita, várias vezes'], [47, 'de novo, mais rápido']], false),
  exp(8, 'vazio', 'Salto sobre o vazio', 'planta', 2, 150, '800 h 620 s560 1100 b 620 s600 1500'),
  exp(9, 'acima', 'Acima das margens', 'escolar', 3, 153, '700 a420 1150 k 620 a500 1100 d150 1400', [[2, 'lá em cima']]),
  exp(10, 'queda', 'Queda de página', 'quadrinhos', 3, 143, '700 c600 1250 h 700 c720 1500', [[2, 'e role ao cair']]),
  exp(11, 'triz', 'Por um triz', 'quadrinhos', 4, 133, '600 s580 1000 h 620 s620 1400', undefined, { longe: 300, corrida: { perto: 110, minimo: 48, chega: 420, ganho: 140, empate: 1.2 } }),
  exp(12, 'limite', 'Limite do traço', ['escolar', 'quadrinhos', 'planta'], 5, 276, '600 s660 1000 h 460 P 300 a560 1000 b 560 P 300 c800 1100 k 560 s700 1500'),
];
// Laboratório 2.0 (?lab2): Balanço no Grampo e Descida de Papel. Ideia do Gameplay Lab 2.0; física, medidas e percursos feitos aqui
export const LAB2: readonly Fase[] = [
  exp(13, 'grampo', 'Pendurado', 'escolar', 1, 84, '900 n340 1100 n340 1000 n380 1000', [[4, '↑ agarra… ↑ solta'], [28, 'olha o arco vermelho'], [52, 'um pouco mais longe']], false),
  exp(14, 'balanco', 'De grampo em grampo', 'planta', 3, 134, '800 n380 520 n400 460 n420 900 h 480 n400 420 b 520 n440 440 n460 900'),
  exp(15, 'descida', 'Ladeira abaixo', 'escolar', 1, 118, '900 r320 1200 r340 1200 r360 1100', [[6, '↓ para deslizar'], [38, 'quanto antes, mais rápido']], false),
  exp(16, 'ladeiras', 'Folhas em queda', 'quadrinhos', 3, 162, '800 r340 900 h 460 r360 760 b 520 r350 700 g170 560 r380 1100'),
  exp(17, 'misto2', 'Linha contínua', ['escolar', 'planta', 'quadrinhos'], 4, 256, '700 n380 640 h 420 r340 760 n400 520 b 480 P 460 n420 560 w120 620 r360 820 g160 460 n400 320 P 300 r380 700 n440 520 k 480 n420 1000'),
  exp(18, 'fresta', 'Entre duas folhas', 'planta', 1, 66, '900 x250 1000 x230 1000 v420 1100', [[4, '↑ em cada parede'], [26, 'o toque é a hora certa'], [41, 'mais alto agora']], false),
  exp(19, 'chamine', 'Chaminé de papel', 'escolar', 4, 93, '800 v420 700 h 460 v560 760 b 460 x250 640 g160 520 v700 1000'),
];
