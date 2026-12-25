// Todos os números que definem a dificuldade, num lugar só. Mudou aqui? Rode `npm run balanco` e compare antes de publicar.
// As janelas são em segundos até o obstáculo (na queda, segundos antes do chão). Por serem tempo, valem igual em qualquer velocidade do Flow.
export type Faixa = readonly [number, number];
export const REGRAS = {
  corpo: { base: 335, gravidade: 1700, pulo: 620, quedaDura: 135 },          // quedas maiores que quedaDura pedem rolamento
  janelas: {                                                                  // fora do ÓTIMO, mas passou = BOM
    h: { otimo: [.05, .23], perfeito: [.1, .185] },
    b: { otimo: [.08, .3], perfeito: [.135, .235] },
    w: { otimo: [.08, .32], perfeito: [.15, .25] },
    g: { otimo: [-1, .15], perfeito: [0, .09] },
    d: { otimo: [0, .26], perfeito: [0, .095] },
    m: { otimo: [0, .22], perfeito: [.03, .125] },                            // mola: o dedo desliza um pouco antes de pisar nela
    'lapis-rolante': { otimo: [.065, .28], perfeito: [.1, .19] },            // salto por cima, sem apoiar a mão
  } as Record<string, { otimo: Faixa; perfeito: Faixa }>,
  tolerancia: { beirada: .09, rolamento: .07 },                               // gesto um triz depois da beirada ou do chão ainda vale, como BOM
  buffer: { ocupado: .3, parede: .4, ar: .16 },                               // por quanto tempo um gesto adiantado fica guardado
  pontos: [0, 40, 75, 100],                                                   // -, BOM, ÓTIMO, PERFEITO: multiplicados pelo estágio do Flow
  flow: [                                                                     // nome, combo mínimo, velocidade, multiplicador de pontos
    { nome: 'Normal', min: 0, vel: 1, pontos: 1 }, { nome: 'Ritmo', min: 3, vel: 1.05, pontos: 1.25 }, { nome: 'Impulso', min: 6, vel: 1.15, pontos: 1.5 },
    { nome: 'Flow', min: 10, vel: 1.25, pontos: 2 }, { nome: 'Flow Máximo', min: 15, vel: 1.35, pontos: 3 },
  ],
  borracha: {
    longe: 440, minimo: 40, limites: [1e9, 330, 200, 90],                     // folga máxima, menor folga sem derrota, e onde começam Atenção, Perigo e Crítico
    climax: { de: .6, ate: .92, longe: 315 },                                 // na reta final ela acompanha mais de perto: a folga máxima encolhe à vista de todos
    erro: 95, repetido: 45, parede: 60, pressao: 335, folego: 2, aviso: 1.2,  // custo do erro, quanto pesa a mais cada erro em sequência, custo por segundo parado, alívio por segundo, aviso antes de poder perder
    beirada: 80, escapa: 235, raspa: 50,                                      // onde ela chega quando ele se pendura; para onde vai quando ele escapa com PERFEITO no Crítico; quanto um BOM no Crítico custa
    recuo: [0, 3, 14, 22], fuga: [1, 1, 1.1, 1.25, 1.5],                     // quanto cada nota afasta, vezes o estágio do Flow
  },
  beirada: { reacao: .24, camera: .36, alcance: 150, segura: 1.15 },           // escorregou: por quanto tempo da queda ainda dá para se jogar, câmera lenta nesse instante, altura que a mão alcança e quanto ele aguenta pendurado
  ambiente: {
    papel: { espera: .16, avanco: .97 },                                      // papel rasgado: quanto demora a ceder e a que fração da corrida normal o rasgo persegue
    rampa: { largura: 130, altura: 46 },                                      // página dobrada
    regua: { firme: 330, muda: 150, ciclo: 960 },                             // régua móvel: nos últimos 330 já está parada na posição final; antes, troca de altura em 150 e repete a cada 960
    lapis: .45,                                                               // o lápis vem ao encontro a esta fração da velocidade do corredor
    mola: { antes: 150, sobra: 46 },                                          // a mola fica 150 antes da parede e joga 46 acima do topo
  },
  quadroMaximo: .05,                                                          // um travamento nunca avança mais que isto de uma vez: o jogo espera o jogador
};
export type Borracha = typeof REGRAS.borracha; // o que uma fase pode mudar
