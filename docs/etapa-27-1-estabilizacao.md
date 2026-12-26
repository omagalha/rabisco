# v0.27.1: auditoria, polimento e estabilização

Nada mudou na física, no Flow, na dificuldade, nos pontos, nos percursos, nos jogos salvos, nas conquistas nem nos prêmios. `FISICA` continua 1.

## O que foi corrigido
| Problema | Onde | Como ficou |
|---|---|---|
| À beira de uma queda funda, o chão de baixo só aparecia 0,12 s antes do gesto | `camera.ts` | o quadro abre antes: 0,59 s no pior caso |
| Embalado por descidas, a câmera abria tarde | `camera.ts` | ela prevê a velocidade da saída da rampa: em tela 4:3, de 0,45 para 0,68 s no pior caso |
| Ao subir da mola para uma folha mais alta, o corpo ficava quase 1 m para trás e voltava num quadro | `skeleton.ts` | passou da beirada, a folha é chão, não parede |
| Pendurado na beirada, um joelho subia por dentro do corpo e da parede | `skeleton.ts` | a perna fica do lado de fora |
| O corpo afundava por dois quadros quando o pé de apoio ficava longe | `skeleton.ts` | o pé arrasta a ponta |
| Com o menu aberto à meia-noite, os fogos do evento não entravam nem saíam | `main.ts` | conferido a cada 15 s |
| O enfeite usava a data do aparelho, e o resto do evento, a data do jogo | `main.ts` | a mesma data para tudo |
| Botões de pose do provador pouco legíveis e "Flow Máx." estourando; letras de 10 px | `style.css` | fundo de papel, coluna maior, mínimo de 11,5 px |

## Medições
**Simulação, câmera de verdade, robô perfeito.** Aviso = tempo entre o obstáculo aparecer inteiro e a hora do gesto. 45 fases e 12 pistas do sem fim, com e sem Flow Máximo.

| Tela | Pior antes | Pior agora |
|---|---|---|
| 16:9 | 0,12 s | 0,59 s |
| celular comprido | 0,12 s | 0,59 s |
| tablet 4:3 | 0,35 s | 0,68 s |

A mediana segue entre 1,3 e 1,9 s. O corredor nunca fica cortado nem atrás do placar.

**Animação, simulada, todas as fases e o laboratório.** Maior tranco de um quadro para outro: de 105 para 50 unidades. Quadros com pé apoiado patinando: de 4.932 para 1.106.

**Sem fim 2.0, simulado.** 480 corridas do robô, 1.500 km: nenhuma passagem impossível. Três horas seguidas sem crescer na memória. 10.018 viradas de página, todas com ele correndo e pelo menos 1,62 s até a peça seguinte. Distância mediana, 60 corridas por perfil:

| Perfil | Clássico | 2.0 |
|---|---|---|
| Iniciante | 282 m | 298 m |
| Casual | 1.203 m | 1.217 m |
| Intermediário | 8.999 m | 4.696 m |
| Experiente | 12.872 m | 13.128 m |

**Desempenho, Chromium sem placa de vídeo, processador 4× mais lento.** Trabalho do jogo por quadro, mediana / 95%, em ms:

| Nível | v0.27.0 | v0.27.1 |
|---|---|---|
| Auto | 2,2 / 3,6 | 2,5 / 4,7 |
| Alto | 2,2 / 4,0 | 2,6 / 5,6 |
| Médio | 1,8 / 3,9 | 2,0 / 4,4 |
| Baixo | 2,1 / 4,4 | 2,6 / 4,5 |

Medindo de novo o Alto, alternando as versões: 2,2 e 2,0 contra 2,6 e 2,2. É um custo pequeno, em parte variação da medida. Memória igual (de 12,8 para 13,8 MB).

## Testes permanentes novos
- `npm test`: evento da virada de ponta a ponta (datas em sete fusos, relógio indo e voltando, saves antigos), aviso mínimo da câmera e qualidade da animação.
- `npm run navegador virada`: o evento pela interface, com relógio e fuso simulados.
- `npm run navegador estabilidade`: cartões que cabem na tela, 40 recomeços, perda de foco, sons contínuos e os quatro níveis gráficos com tudo equipado.
- `npm run visao` e `npm run animacao` mostram os números.

## Não testado
Celular de verdade, Firefox e Safari.
