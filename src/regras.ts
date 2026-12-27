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
    precipicio: { otimo: [-1, .13], perfeito: [-.01, .085] },                 // Long Leap: a janela é a mesma nas três variações
    'precipicio-alto': { otimo: [-1, .13], perfeito: [-.01, .085] }, 'precipicio-baixo': { otimo: [-1, .13], perfeito: [-.01, .085] },
    'lapis-rolante': { otimo: [.065, .28], perfeito: [.1, .19] },            // salto por cima, sem apoiar a mão
  } as Record<string, { otimo: Faixa; perfeito: Faixa }>,
  supercorrida: {                                                             // o embalo antes de um precipício. Velocidades em vezes a corrida normal, como no Flow
    estagios: [{ nome: 'Preparação', vel: .8 }, { nome: 'Primeiro impulso', vel: 1.1 }, { nome: 'Aceleração', vel: 1.4 }, { nome: 'Alta velocidade', vel: 1.75 }, { nome: 'Supercorrida', vel: 2.1 }, { nome: 'Impulso máximo', vel: 2.4 }],
    pista: 1560,                                                              // tamanho da área de preparação: 26 m
    ganho: [.185, .075], cadencia: .135, duplicado: .04,                       // quanto cada gesto soma, do primeiro ao último estágio; acima de uns 7 por segundo não rende mais; dois em menos de 40 ms são o mesmo
    folga: .28, perda: .6,                                                     // parou de deslizar: depois de quanto tempo, e quanto perde por segundo
    resposta: 11, freio: 5, inercia: 2.1,                                     // quão depressa a velocidade segue o gesto, a freada na entrada e o embalo que sobra depois do pouso
    salto: { min: 620, mais: 270, fino: 1.02, cedo: .45, compressao: .07 },   // força do pulo sem embalo, quanto o embalo máximo soma, bônus do PERFEITO. Quem desliza para cima mais que isto antes da beirada dá só um pulinho
  },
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
    beirada: 80, escapa: 235, raspa: 50, corrida: { perto: 175, minimo: 62, chega: 340, ganho: 150, empate: 1.15 },                                      // corrida = na Supercorrida: até onde ela encosta na entrada, menor folga, quão depressa chega, quanto ele abre por segundo acima (ou perde abaixo) da velocidade de empate. Onde ela chega quando ele se pendura; para onde vai quando ele escapa com PERFEITO no Crítico; quanto um BOM no Crítico custa
    recuo: [0, 3, 14, 22], fuga: [1, 1, 1.1, 1.25, 1.5],                     // quanto cada nota afasta, vezes o estágio do Flow
  },
  beirada: { reacao: .24, camera: .36, alcance: 150, segura: 1.15 },           // escorregou: por quanto tempo da queda ainda dá para se jogar, câmera lenta nesse instante, altura que a mão alcança e quanto ele aguenta pendurado
  ambiente: {
    papel: { espera: .16, avanco: .97, estala: .14, perto: 34 },                                      // papel rasgado: quanto demora a ceder e a que fração da corrida normal o rasgo persegue
    rampa: { largura: 130, altura: 46 },                                      // página dobrada
    regua: { firme: 330, muda: 150, ciclo: 960 },                             // régua móvel: nos últimos 330 já está parada na posição final; antes, troca de altura em 150 e repete a cada 960
    lapis: .45,                                                               // o lápis vem ao encontro a esta fração da velocidade do corredor
    mola: { antes: 150, sobra: 46 },                                          // a mola fica 150 antes da parede e joga 46 acima do topo
  },
  // Expansão do Parkour (v0.26). Grampo: um balanço de verdade, com o corpo como pêndulo. Descida: a altura perdida vira velocidade
  grampo: {
    apoio: 130, altura: 150, raio: 69, quadril: 46,                           // onde o grampo fica, a partir da beirada; do grampo ao quadril; do quadril aos pés
    entrada: -.9, peso: 750, giro: [2.5, 3.3], embala: .8,                    // ângulo em que ele agarra, gravidade do balanço, velocidade de giro na chegada, amplitude que ele mesmo mantém com as pernas
    cedo: .42, adianta: -.17, duplo: -.55, bom: [.04, 1.3], otimo: [.2, 1.04], perfeito: [.44, .78], // até quanto antes da beirada o gesto já vira o salto para o grampo; antes de 'duplo' um segundo gesto é só o dedo tremendo; depois de 'adianta' o gesto espera a janela e vale BOM; janelas de soltar, em radianos
    folego: 1,                                                                // quanto tempo pendurado até a borracha começar a chegar
    salto: [0, 470, 540, 600], cai: [0, 34, 66, 92], vel: [280, 640],         // força de saída e onde pousa depois da beirada, por nota
  },
  descida: { largura: 560, altura: 230, embalo: 620, inercia: 1.5, antes: .75, cedo: .3 }, // tamanho da rampa; quanto da altura vira velocidade; quão depressa o embalo some no plano; a partir de quando o ↓ já vale; ↑ antes disto é só um pulinho
  // Salto entre Paredes: cada gesto empurra para o apoio do outro lado, mais alto. Os tempos são os do toque na parede: antes dele o gesto fica guardado
  paredes: {
    vao: 150, folha: 46, pe: 14.5, barra: 140,                                          // distância entre as duas faces, largura da folha pendurada, do centro do corpo à face, altura da barra da folha
    primeiro: 64, sobe: 126, sai: 120, sobra: 46,                             // altura do primeiro apoio; quanto sobe por salto, no máximo; de quanto abaixo do topo já dá para sair, e quanto passa da quina
    cedo: .42, tempo: .36,                                                    // até quanto antes da parede o gesto vale; duração de cada travessia
    perfeito: [-.07, .13], otimo: [-.15, .28],                                // em volta do instante do toque
    firme: .2, escorre: 480, larga: .85, folego: .4,                          // quanto tempo os pés seguram; depois ele escorrega, solta, e a borracha chega
  },
  quadroMaximo: .05,                                                          // um travamento nunca avança mais que isto de uma vez: o jogo espera o jogador
};
export type Borracha = typeof REGRAS.borracha; // o que uma fase pode mudar

// Versão das regras. FISICA vale para todas as pistas. A regra nova do papel rasgado (v0.28.3) só existe onde há papel: essas pistas gravam REGRA_PAPEL no campo "fisica" da corrida, e as outras seguem com FISICA.
// Assim, corrida nenhuma das outras fases mudou de versão, e as antigas de papel continuam sendo refeitas, vistas e disputadas com a regra em que foram feitas. Veja docs/etapa-28-3-papel-rasgado.md
export const FISICA = 1, REGRA_PAPEL = 2;
export const regraDe = (percurso: string) => /\[/.test(percurso) ? REGRA_PAPEL : FISICA;
