# Mecânicas

Situação na v0.27.1. Os números ficam em `src/regras.ts` e as peças em `src/obstaculos.ts`; se este texto divergir, vale o código. 60 unidades = 1 metro.

## Implementadas
| Peça | Gesto | Manobra | Se errar | Onde aparece |
|---|---|---|---|---|
| Caixa baixa, larga e alta | ↑ | speed, lazy, dash, kong | tropeço | todos os modos |
| Régua | ↓ | slide | tropeço | todos |
| Buraco (100 a 230) | ↑ na beirada | salto, mortal, precision | beirada ou queda | todos |
| Parede (60 a 220) | ↑ | escalada, wall run | bate e escala devagar | todos |
| Queda alta (140 a 500) | ↓ antes do chão | rolamento | pouso duro | todos |
| Mola | ↑ em cima | salto da mola | bate na parede | Cadernos 2, 4 e 6; sem fim |
| Página dobrada | ↑ na ponta | salto da dobra | queda | Cadernos 2, 4 e 5; sem fim |
| Régua móvel | ↑ ou ↓, conforme parar | kong ou slide | tropeço | Cadernos 3 a 7; sem fim |
| Lápis rolante | ↑ | barreira | tropeço | Cadernos 3 a 7; sem fim |
| Papel rasgado | nenhum | cobra ritmo | cai quem perde ritmo | Cadernos 5 e 7; sem fim 2.0 |
| Supercorrida | → → → e ↑ | Long Leap | queda | Cadernos 4, 5 e 7; sem fim 2.0 |
| Fresta e Chaminé | ↑ em cada parede | salto entre paredes | escorrega e tenta de novo | Cadernos 6 e 7; sem fim 2.0 |
| Grampo | ↑ agarra, ↑ solta | balanço | queda | Cadernos 6 e 7; sem fim 2.0 |
| Descida de Papel | ↓ desliza, ↑ salta | descida | queda | Caderno 7; sem fim 2.0 |

A Corrida do Dia e o sem fim clássico não usam Supercorrida, Fresta, Chaminé, Grampo nem Descida.

## Descidas seguidas: aceleração intencional
Entrar numa rampa ainda com sobra da anterior soma velocidade (por exemplo, de 470 para 700). **É assim de propósito**, por decisão do Thales na v0.27.1: a dificuldade deve recompensar reflexo e domínio. Num percurso perfeito acontece 11 vezes, em 6 fases do Caderno 7 (01, 05, 07, 08, 09 e 10).

Não corrigir nem reduzir. Quem precisa acompanhar é a câmera: ela prevê a velocidade de saída da rampa e abre o quadro antes. `npm run visao` mede, e `npm test` cobra um mínimo.

## Câmera (só visual, não entra na física)
- Abre o quadro conforme a velocidade; embalado por descidas, abre mais e mais cedo.
- Antes de uma queda funda, abre até caber o chão de baixo, sem pôr o corredor atrás do placar.

## Experimentais
Só em endereços de teste, sem prêmio: `?lab2` (laboratório de manobras), `?dev=play` (bancada), `?dev=infinito`.

## Caminhos alternativos (v0.31, em prévia)
Três percursos fora dos cadernos, com escolha por ↑ ou ↓, um caminho escondido e fragmentos: [`etapa-31-alem-do-caminho.md`](etapa-31-alem-do-caminho.md).

## Planejadas
Ideias guardadas da pesquisa: Corrimão de Grafite, Folha Elevatória, Ponte de Clipe e Margem Fechando.
