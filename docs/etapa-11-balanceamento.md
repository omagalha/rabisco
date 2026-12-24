# Etapa 11: balanceamento (v0.11.0)

Todos os números vêm da física real do jogo, com jogadores **simulados** (1.200 partidas por perfil, sementes 1 a 1200). Eles servem para comparar versões, não substituem gente jogando. Repita com `npm run balanco` ou em `?dev=balanco`.

## O que já estava justo e não mudou
- Janela para passar em cada obstáculo: 333 a 650 ms, em todos os estágios do Flow. Nenhum fica impossível a 135%.
- Depois de um erro, quem joga bem sempre consegue o próximo obstáculo (228 erros forçados, em três estágios do Flow: nenhum causou outro inevitável).
- Um erro isolado se recupera em uns 5 acertos perfeitos. Quatro erros seguidos levam à derrota, com aviso de 1,2 s.
- Velocidades do Flow, pontos por nota, multiplicadores, buraco fatal e tolerância da beirada (90 ms).

## O que mudou
| Problema medido | Antes | Depois |
|---|---|---|
| Mesmos gestos, 30 quadros vs. 120: notas trocadas por partida | 8,9 | 0 |
| Idem, 60 vs. 120 | 5,8 | 0 |
| Falha nas quedas altas (só erro de tempo, 90 ms de variação) | 14,3% | 3,2% |
| PERFEITO nas quedas, largura | 170 ms | 104 ms (as outras têm 83 a 100) |
| Régua: deslizar sem parar até sair PERFEITO | funcionava | vale BOM |
| Especialista: tempo em que a borracha chega a Atenção | 0% | 11%, na reta final |
| Travada de 100 ms: quanto o jogo anda sem o jogador ver | 100 ms | até 58 ms |
| Gesto diagonal a 55°, peteleco, subir e descer sem soltar o dedo | ignorados | reconhecidos |

## Fase 1
Mesmos 52 obstáculos, mesmos tipos, mesmo comprimento: a pontuação máxima continua 13.575 e os recordes seguem valendo. Só a posição mudou.
- Segundos entre obstáculos a 335 un/s, por trecho (0-15, 15-35, 35-60, 60-85, 85-100%): antes 1,98 / 1,39 / 1,31 / 1,35 / 1,19; depois 2,12 / 1,65 / 1,31 / 1,31 / 1,07.
- O par de buracos seguidos saiu dos 30% e foi para o final. Obstáculos colados em quedas altas ganharam espaço.

## Perfis (conclusão / erros por partida / pontos)
| Perfil | Antes | Depois |
|---|---|---|
| Iniciante | 21% / 4,04 / 2.952 | 26% / 3,80 / 3.301 |
| Casual | 63% / 2,52 / 6.564 | 63% / 2,07 / 6.969 |
| Intermediário | 85% / 1,02 / 9.942 | 84% / 0,75 / 10.253 |
| Experiente | 96% / 0,20 / 12.363 | 96% / 0,15 / 12.436 |
| Especialista | 100% / 0 / 13.422 | 100% / 0 / 13.411 |
| Distraído | 29% / 3,14 / 4.313 | 30% / 3,02 / 4.633 |

## Limites
- A hipótese de que gestos colados são mais difíceis (até 65% mais variação) é do modelo, não foi medida em pessoas.
- No modelo, a falha por trecho continua quase plana, porque boa parte vem de distração, que não depende da fase. O que cresce de forma medida é a densidade.
- Buracos ainda causam quase todas as derrotas do Casual para cima.
