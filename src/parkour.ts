import type { Floor, Obs } from './level';
// Cérebro do parkour: olha a situação e escolhe a manobra. Para mudar o estilo do jogo, mexa só aqui.
export type Move = 'speed' | 'kong' | 'lazy' | 'dash' | 'wallrun' | 'climb' | 'flip' | 'roll' | 'slide' | 'precision' | 'jump' | 'mola' | 'dobra' | 'barreira' | 'longleap' | 'grampo' | 'descida' | 'tictac';
export const NOME: Record<Move, string> = {
  speed: 'Speed Vault', kong: 'Kong Vault', lazy: 'Lazy Vault', dash: 'Dash Vault', wallrun: 'Wall Run', climb: 'Wall Climb',
  flip: 'Front Flip', roll: 'Safety Roll', slide: 'Slide', precision: 'Precision Jump', jump: 'Salto', mola: 'Spring Jump', dobra: 'Page Leap', barreira: 'Hurdle', longleap: 'Long Leap', grampo: 'Laché', descida: 'Paper Slide', tictac: 'Tic-Tac',
};
// Velocidades em px/s: a corrida vai de 335 (Normal) a 452 (Flow Máximo). stage é o estágio do Flow, de 0 a 4.
// O Flow só abre a janela das acrobacias; a trajetória é a mesma, então nenhuma escolha deixa o caminho impossível.
export const VEL = { lenta: 348, alta: 380 }, LIVRE = .8, LARGO = 90, ALTO = 58, CURTA = 260;

export function vaultMove(o: Obs, speed: number, perfect: boolean, tempo: number, stage: number): Move {
  const janela = [0, 0, .14, .17, .2][stage]; // quanto mais Flow, mais cedo o swipe já vale um Dash
  if (o.x1 - o.x0 >= LARGO) return 'kong';                                 // largo: mergulha com as duas mãos
  if (speed < VEL.lenta) return 'lazy';                                    // devagar: passa sentado, de lado
  if (o.h >= ALTO || (perfect && speed > VEL.alta && tempo < janela)) return 'dash'; // alto, ou swipe perfeito embalado: pés na frente
  return 'speed';
}
// Swipe no tempo certo e com embalo corre parede acima; cedo, tarde ou devagar vai na mão. No Flow a janela é maior.
export const wallMove = (speed: number, perfect: boolean, tempo: number, stage: number): Move =>
  speed >= 300 && (perfect || (stage >= 3 && tempo > .06 && tempo < .38)) ? 'wallrun' : 'climb';
export function gapMove(landing: Floor | undefined, speed: number, perfect: boolean, stage: number): Move {
  if (landing && landing.x1 - landing.x0 < CURTA) return 'precision';      // plataforma curta: mira e crava os dois pés
  return speed >= VEL.alta && (perfect || stage >= 4) ? 'flip' : 'jump';    // no Flow Máximo, todo buraco vira mortal
}
