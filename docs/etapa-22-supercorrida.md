# Etapa 22 — Supercorrida: Corra ou Caia (v0.22.0)

Um precipício grande demais para um salto comum. Antes dele há 26 m de pista: cada gesto para a direita dá um impulso, e o gesto para cima, na beirada, solta o **Long Leap**. Por enquanto, só no laboratório (`/?lab`). Nenhuma fase, o modo sem fim ou a Corrida do Dia usam a peça.

## Como está dividido

| Arquivo | O que faz |
|---|---|
| `src/regras.ts`, `supercorrida` e `borracha.corrida` | Todos os números |
| `src/supercorrida.ts` | O embalo (`Impulso`), a força do salto, `alcance()` e `precisa()` |
| `src/obstaculos.ts` | As três peças: `precipicio`, `precipicio-alto`, `precipicio-baixo` |
| `src/input.ts` | Leitura dos gestos. O da direita só existe dentro da pista de impulso |
| `src/physics.ts` | Entrada, impulso, lançamento, voo, pouso, beirada e queda |
| `src/skeleton.ts` | Corrida no limite e as poses do salto (`LEAP`) |
| `src/supercorrida-desenho.ts` | Pista, setas, CORRE!, PULA!, bandeira, vento e marcas no chão |
| `src/game.ts` | Sons, tinta, câmera lenta e acontecimentos |

## Como cadastrar um trecho novo

A pista de impulso já vem dentro da peça. No percurso, escreve-se só o tamanho do vão:

| Sinal | Peça | Vão | Do outro lado |
|---|---|---|---|
| `s600` | Grande precipício | 400 a 720 | mesma altura |
| `a500` | Salto elevado | 360 a 600 | 110 acima |
| `c720` | Salto descendente | 480 a 860 | 260 abaixo, pede ↓ para rolar |

Exemplo: `'800 h 620 s560 1100 b 620 s600 1500'`. São 60 unidades por metro.

- **Antes:** pelo menos 200 livres (400 depois de uma queda). Nada pode ficar em cima da pista.
- **Depois:** pelo menos 760, porque o embalo ainda sobra. Nos percursos usei 1.000 ou mais.
- `npm run validar` confere as fases da campanha, `npm test` confere os percursos do laboratório e `npm run supercorrida` joga cada um com cinco perfis.

Impulso necessário para passar pulando bem na beirada (1 = corrida normal, máximo 2,4):

| Vão | mesma altura | acima | abaixo |
|---|---|---|---|
| 500 | 1,69 | 1,94 | 1,37 |
| 600 | 1,92 | 2,15 | 1,59 |
| 700 | 2,13 | não permitido | 1,79 |

Um teste garante que todo vão permitido pode ser atravessado com impulso de até 2,25.

## Regras

- **Estágios:** 80%, 110%, 140%, 175%, 210% e 240%, os da referência. São independentes do Flow.
- **Impulso:** o primeiro gesto soma mais (0,185) e o último menos (0,075). Acima de uns 7 gestos por segundo não rende mais, de propósito: é esforço, não castigo para a mão.
- **Parou:** depois de 0,28 s sem gesto, perde 0,6 por segundo.
- **Um gesto, um impulso:** uma passada longa vale um só. Para valer outro, solta o dedo ou volta para a esquerda. Dois polegares alternados funcionam. No teclado, segurar a seta vale um.
- **Diagonal:** até 45° para cima ainda é corrida. Pular pede um gesto claramente para cima.
- **Salto:** a força sai só do embalo, com a mesma gravidade de todos os pulos. PERFEITO dá 2% a mais.
- **Cedo:** cada instante antes da beirada é distância perdida. A mais de 0,45 s dela, vira só um pulinho, que custa embalo e nunca cai no vão.
- **Faltou pouco:** a mão alcança a beirada até 130 abaixo dela. ↑ sobe, como na etapa 12, e ela dá um respiro.
- **Borracha:** encosta na entrada, tenta acompanhar e perde terreno acima de 115%. Na pista ela nunca captura, e o aviso de 1,2 s só começa a contar depois do salto.

## Medidas (simulação, 300 corridas por linha)

São jogadores simulados, com reação, ritmo e erro diferentes. Não são pessoas.

| Perfil | Gestos por segundo | Impulsos dados | Tempo na pista | Velocidade no salto | Alcance na mesma altura |
|---|---|---|---|---|---|
| Iniciante | 3,3 | 8,5 | 3,7 s | 181% | 9,4 m |
| Casual | 4,4 | 10 | 3,3 s | 214% | 12 m |
| Intermediário | 5,4 | 12 | 3,1 s | 231% | 13,4 m |
| Experiente | 6,3 | 13,5 | 3,0 s | 239% | 14,2 m |
| Perfeito | 7 | 15 | 2,9 s | 240% | 14,3 m |

Quem atravessa (entre parênteses, quantos precisaram se agarrar na beirada):

| Vão | Iniciante | Casual | Intermediário em diante |
|---|---|---|---|
| s400 | 98% (0%) | 99% (0%) | 99 a 100% |
| s580 | 89% (37%) | 99% (0%) | 99 a 100% |
| s640 | 75% (44%) | 99% (4%) | 99 a 100% |
| s700 | 61% (57%) | 98% (16%) | 99 a 100% |
| a500 | 93% (43%) | 99% (0%) | 99 a 100% |
| a560 | 78% (56%) | 99% (6%) | 99 a 100% |
| c720 | 87% (35%) | 99% (0%) | 99 a 100% |
| c800 | 69% (46%) | 99% (4%) | 99 a 100% |

Percursos inteiros, do começo à chegada:

| Percurso | Iniciante | Casual | Experiente |
|---|---|---|---|
| Aprendendo a correr | 96% | 98% | 100% |
| Salto sobre o vazio | 81% | 100% | 100% |
| Acima das margens | 91% | 99% | 100% |
| Queda de página | 85% | 99% | 100% |
| Por um triz | 70% | 99% | 100% |
| Limite do traço | 24% | 95% | 100% |

- **Janela do salto, a 6 impulsos por segundo:** de 390 ms (vão de 700) a 530 ms (vão de 480) para atravessar. PERFEITO nos últimos 85 ms antes da beirada, ÓTIMO até 130 ms, e 80 a 90 ms de tolerância depois dela.
- **Borracha na pista:** a menor distância foi de 150 (iniciante) a 172 (perfeito), numa escala em que o normal é 440.

## Testes

- 311 verificações automáticas, e o validador com zero erros. As novas cobrem: gestos curtos, longos, diagonais, sem soltar e trocando de direção; 4.000 caminhos de dedo ao acaso fora da pista, lidos como antes; o mesmo salto a 30, 60, 90, 120 quadros e em ritmo irregular; os motivos de cada queda; a borracha; e o isolamento da campanha.
- No navegador, com eventos de toque: 15 de 15, incluindo 568×320, 667×375, 1024×768, celular em pé, dois polegares e teclado.
- 1.800 corridas de campanha e 48 do modo sem fim: idênticas à v0.21.0.
- Jogando dois percursos pelo laboratório, o jogo salvo não mudou em nada.

## Desempenho

Quadro inteiro, com a pintura, numa máquina sem placa de vídeo, em tela de densidade 2 (mediana / 95%):

| | Corrida comum | Supercorrida |
|---|---|---|
| Alto | 17 / 21–24 ms | 20 / 27–34 ms |
| Médio | 10 / 15 ms | 12 / 15–16 ms |
| Baixo | 4–5 / 6–8 ms | 5–6 / 8–9 ms |

A Supercorrida pesa de 15% a 25% a mais, porque a câmera abre e aparece mais cenário. Isto não mede FPS de celular. O arquivo principal foi de 356 para 377 KB (140 KB comprimido).

## Sons para produzir no Muse

O jogo já chama os sete eventos e hoje toca sons provisórios, feitos por código. Quando um arquivo chegar, ele vai em `public/sfx/` e o nome entra em `CORRIDA_PRONTOS`, em `src/audio.ts`.

WAV mono, 48 kHz, 16 bits, sem silêncio no começo. O som precisa estar no auge nos primeiros 20 ms, menos onde indicado.

| Arquivo | Duração | Quando toca | Como deve ser |
|---|---|---|---|
| `sprint_ready.wav` | 0,35 a 0,5 s | Entrou na pista | Fôlego puxado, sapato firmando no papel. Sobe |
| `sprint_boost.wav` | 0,08 a 0,14 s | Cada impulso, até 7 por segundo | Arranque seco de lápis. O jogo sobe o tom de 0,9 a 1,2 conforme acelera, então não pode ter cauda |
| `sprint_max.wav` | 0,4 a 0,6 s | Chegou ao impulso máximo, uma vez | Rajada que abre, com um estalo no começo |
| `long_leap.wav` | 0,4 a 0,6 s | O pé sai do chão | Impacto grave e curto, depois vento |
| `long_leap_air.wav` | 0,9 a 1,2 s | Junto com o salto, durante o voo | Vento contínuo que cai de tom. Entrada suave de 80 ms, para não brigar com o anterior |
| `long_leap_land.wav` | 0,4 a 0,7 s | Pousou do outro lado | Batida pesada no papel e respingo de tinta. O volume muda com o desempenho |
| `sprint_fail.wav` | 0,6 a 0,9 s | Não alcançou | Tom que desce, sem batida: o baque do fundo já existe |

## Acontecimentos prontos para as conquistas

Ninguém escuta ainda, e no laboratório nada vira conquista, Grafite ou XP.

| Conquista planejada | Acontecimento |
|---|---|
| Corra, Rabisco! | `supercorrida` |
| Dedo Nervoso | `impulso` com `estagio: 5` |
| Salto de Fé | `travessia` com `beirada: false` |
| Por Um Fio | `travessia` com `beirada: true` |
| Quebra de Barreiras | `travessia` com `perfeita: true` (nota PERFEITO e impulso de 220% ou mais) |
| Cadê o Chão? | `sem-travessia` com `motivo: 'impulso'` ou `'parado'` |
| Mais Rápido que a Borracha | `travessia` com `critico: true` (a borracha estava no Crítico na hora do salto) |

## Limitações

- Não foi testado em iPhone de verdade nem no Safari. O que mais depende do aparelho é a sensação do dedo: ritmo, cansaço e tamanho do gesto.
- Os perfis simulados não cansam nem se confundem. É provável que pessoas passem menos do que a tabela mostra, sobretudo nas primeiras tentativas.
- Os sons são provisórios.
- Sem tutorial próprio: quem ensina é o desenho do dedo, as setas e as palavras na página.
