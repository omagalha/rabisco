import type { Fase } from './tipos';
// Além do Caminho (v0.31): percursos com bifurcação, fora dos cadernos. Não abrem nada, não contam estrelas da campanha e não pagam Grafite nem XP.
// Todos os caminhos de uma bifurcação têm o mesmo comprimento e terminam na mesma altura: o validador cobra. Os IDs das fases e dos fragmentos são para sempre.
const f = (ordem: number, id: string, nome: string, dificuldade: Fase['dificuldade'], distancia: number, temas: Fase['temas'], percurso: string, mais: Pick<Fase, 'fragmentos' | 'placas' | 'bilhetes' | 'desenhista'>): Fase => ({
  id: `alem-${id}`, revisao: 1, nome, mundo: 'alem', ordem, dificuldade, distancia, percurso: percurso.trim().replace(/\s+/g, ' '), temas, ...mais,
  objetivos: [{ tipo: 'concluir' }], estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 80 }], [{ tipo: 'sem-erros' }]], desafios: [], desbloqueio: [],
});
export const ALEM: readonly Fase[] = [
  // Uma escolha só, longe de tudo, com chão de sobra antes e depois
  f(1, 'a-escolha', 'A Escolha', 2, 164, ['escolar'], `
    800 h 640 b 600 g150 960
    { cima: 600 w200 500 h 440 g170 480 w100 480 t 440 d300 804
    | baixo: 600 d230 740 b 620 h 620 m230 1140 }
    620 h 560 b 520 k 600`, {
    placas: [{ cima: 'difícil, mais pontos', baixo: 'seguro, mais calmo' }], bilhetes: [[4, 'nem toda linha é reta']],
    fragmentos: [{ id: 'escolha-margem', bifurcacao: 0, ramo: 'cima', metro: 82.5, altura: 150 }, { id: 'escolha-bilhete', bifurcacao: 0, ramo: 'baixo', metro: 93.2, altura: 150 }] }),
  f(2, 'entre-as-margens', 'Entre as Margens', 3, 255, ['planta', 'quadrinhos'], `
    800 k 560 w120 640 d190 1000
    { cima: 600 x250 560 g170 480 h 440 g160 520 d250 804
    | baixo: 600 r340 940 b 520 m230 586 }
    620 h 460 P 500 b 960
    { cima: 600 n380 520 t 440 n400 480 h 794
    | baixo: 600 b 760 p 860 b 1282 }
    600 k 520 g150 640`, {
    placas: [{ cima: 'paredes e saltos', baixo: 'descida veloz' }, { cima: 'grampos', baixo: 'por baixo das réguas' }],
    fragmentos: [{ id: 'margens-canto', bifurcacao: 0, ramo: 'cima', metro: 91.7, altura: 150 }, { id: 'margens-pagina', bifurcacao: 0, ramo: 'baixo', metro: 84.6, altura: 150 }, { id: 'margens-recado', bifurcacao: 1, ramo: 'cima', metro: 195.9, altura: 100 }, { id: 'margens-dobra', bifurcacao: 1, ramo: 'baixo', metro: 191, altura: 150 }] }),
  f(3, 'o-traco-esquecido', 'O Traço Esquecido', 4, 181, ['grafite', 'rasgada'], `
    900 h 560 g160 620 n360 960
    { cima: 600 w200 480 k 460 g180 480 w100 460 h 440 d300 770
    | baixo: 600 d230 760 b 620 h 620 m230 1160
    | secreto(grampo,2): 600 r320 1000 m230 900 h 464 }
    640 b 520 P 480 h 560 g160 700`, {
    placas: [{ cima: 'difícil, mais pontos', baixo: 'seguro, mais calmo', secreto: '…' }], bilhetes: [[4, 'alguém passou a borracha aqui'], [29, 'segure firme o que sobrou']],
    fragmentos: [{ id: 'esquecido-esboco', bifurcacao: 0, ramo: 'cima', metro: 89.3, altura: 150 }, { id: 'esquecido-aviso', bifurcacao: 0, ramo: 'baixo', metro: 98.9, altura: 150 }, { id: 'esquecido-pagina', bifurcacao: 0, ramo: 'secreto', metro: 93.1, altura: 60 }] }),
];
