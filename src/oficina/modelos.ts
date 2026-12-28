import { dePercurso, novo, vazia, type Projeto } from './modelo';
// Pontos de partida. São pistas comuns: tudo nelas pode ser mudado, apagado e trocado
export interface Modelo { id: string; nome: string; diz: string; mundo: number; temas: number[]; dificuldade: Projeto['dificuldade']; percurso: string; placas?: Record<string, string>[]; frag?: [x: number, y: number, bifurcacao?: number, ramo?: string][]; bilhetes?: [x: number, s: string][] }
export const MODELOS: Modelo[] = [
  { id: 'branco', nome: 'Pista em branco', diz: 'Só o chão, a largada e a chegada.', mundo: 0, temas: [0], dificuldade: 2, percurso: '' },
  { id: 'iniciante', nome: 'Iniciante', diz: 'Espaço de sobra e uma peça de cada vez.', mundo: 0, temas: [0], dificuldade: 1, percurso: '900 h 760 b 760 k 780 g130 780 w100 760 d140 860 h 700 b 760', bilhetes: [[420, 'respira e vai']] },
  { id: 'tecnico', nome: 'Parkour técnico', diz: 'Subir, descer e trocar de manobra sem perder o embalo.', mundo: 1, temas: [3, 1], dificuldade: 3, percurso: '800 k 480 w160 500 h 440 d190 620 t 460 b 460 g170 480 P 160 w120 460 k 480 w140 500 b 460 d300 760 t 440 g160 500 h 640' },
  { id: 'velocidade', nome: 'Velocidade extrema', diz: 'Descidas seguidas: a velocidade só cresce.', mundo: 6, temas: [11, 12], dificuldade: 4, percurso: '800 h 620 r320 900 h 760 r340 1100 b 760 P 200 r360 1200 k 780 g180 700 r340 1200 b 900' },
  { id: 'sobrevivencia', nome: 'Sobrevivência', diz: 'Pouco descanso e a borracha logo atrás.', mundo: 2, temas: [2, 4], dificuldade: 5, percurso: '700 h 400 b 400 t 420 g170 420 k 400 p 520 b 400 h 400 l 440 g190 440 P 120 t 380 b 400 j 440 w160 440 b 400 d190 520 h 380 p 520 g200 460 k 600' },
  { id: 'papel', nome: 'Papel desmoronável', diz: 'O chão cede atrás dos pés. Errar em cima dele é cair.', mundo: 4, temas: [7, 8], dificuldade: 4, percurso: '800 h 620 [ 420 h 520 b 480 ] 520 g150 620 [ 420 t 480 h 520 b 460 ] 560 P 200 k 600 [ 420 b 440 h 440 t 520 ] 700' },
  { id: 'caminhos', nome: 'Caminhos alternativos', diz: 'Uma escolha, um atalho secreto e fragmentos.', mundo: 5, temas: [9, 10], dificuldade: 3, percurso: '800 h 620 b 640 g150 980 { cima: 620 w160 520 h 460 g170 520 d160 740 | baixo: 760 b 700 h 700 k 740 | secreto(jump,2): 640 h 620 g180 600 g160 700 } 640 k 560 P 200 b 620 h 700', placas: [{ cima: 'difícil, mais pontos', baixo: 'seguro, mais calmo', secreto: '…' }], frag: [[1480, 150, 0, 'cima'], [2060, 150, 0, 'baixo'], [1700, 150, 0, 'secreto']] },
  { id: 'super', nome: 'Supercorrida', diz: 'Dois precipícios que só o embalo atravessa.', mundo: 6, temas: [11], dificuldade: 4, percurso: '800 h 620 b 640 s520 1000 k 560 g160 620 c640 1100 h 700' },
  { id: 'precisao', nome: 'Desafio de precisão', diz: 'Buracos, plataformas curtas e nenhum chão sobrando.', mundo: 3, temas: [5, 6], dificuldade: 5, percurso: '800 g150 420 g170 190 g150 480 h 420 g180 200 g160 190 g140 520 P 160 g200 460 w120 460 g170 190 g170 480 d180 600 g160 190 g150 200 g170 640' },
];
export function doModelo(id: string, autor = ''): Projeto {
  const m = MODELOS.find(q => q.id === id) ?? MODELOS[0], P = novo({ nome: m.id === 'branco' ? 'Pista nova' : m.nome, autor, mundo: m.mundo, papel: m.temas[0], dificuldade: m.dificuldade, trilha: vazia(3000) }); if (!m.percurso) return P;
  dePercurso(m.percurso, m.temas, P); const B = P.trilha.pecas.filter(p => p.ramos); B.forEach((b, i) => { for (const r of b.ramos!) r.placa = m.placas?.[i]?.[r.ramo] ?? '…'; });
  for (const [x, y, b, ramo] of m.frag ?? []) (b === undefined ? P.trilha : B[b].ramos!.find(r => r.ramo === ramo)!.trilha).soltos.push({ id: P.prox++, t: 'frag', x, y }); for (const [x, s] of m.bilhetes ?? []) P.trilha.soltos.push({ id: P.prox++, t: 'bilhete', x, y: 0, s }); return P;
}
