# Laboratório 2.0 (v0.25.2)

Abre em `?lab2`. Fora do menu. Nasceu do pacote *RABISCO Gameplay Lab 2.0*; as ideias vieram dele, e a física, as medidas, as poses, os desenhos e os percursos foram feitos aqui, dentro do motor do jogo. Nenhum arquivo do pacote foi copiado.

O pacote sugeria o número v0.25.1, que já estava em uso (desafio por link).

## O que entrou

| | Como é |
|---|---|
| **Balanço no Grampo** (`nN`, vão de N) | ↑ perto da beirada vira o salto até a barra; ↑ outra vez solta. |
| **Descida de Papel** (`rN`, rampa e vão de N) | ↓ na entrada desliza; ↑ na ponta salta. |
| **Laudo** (`src/treino/diagnostico.ts`) | O que deu errado em cada tropeço, medido em segundos. |
| **Treino** (`src/treino/treino.ts`) | Recomeça uns três segundos antes do erro, quantas vezes precisar. Três acertos seguidos = dominado. |

Os números estão em `REGRAS.grampo` e `REGRAS.descida`. `npm run parkour` joga os cinco percursos com seis perfis simulados e mede as folgas.

## O que mudou em relação ao pacote

**Grampo**
- A entrada é um salto calculado até a barra, não um deslocamento guiado. As mãos chegam lá pela física.
- A velocidade da corrida entra no balanço: no Flow Máximo ele gira mais rápido.
- No pacote, soltar cedo ou passar do ponto encerrava a corrida por regra. Aqui, soltar cedo sai só com o embalo que o corpo tinha, e isso não atravessa. Quem não solta continua balançando, e é a borracha que cobra.
- Um triz adiantado (até uns 50 ms) espera a janela e vale BOM, como nos outros gestos do jogo. Um segundo toque logo depois de agarrar é ignorado.
- PERFEITO no Flow alto solta com mortal.

**Descida**
- O pacote usava aceleração fixa. Aqui a altura perdida vira velocidade, e quem desliza mais cedo chega mais rápido na ponta: de 335 (só correndo) a mais de 600.
- A rampa é uma curva, plana em cima e na ponta, e o corredor surfa agachado, com os pés presos na folha.

**Laudo e treino**
- Usam as gravações da etapa 25. A corrida é refeita em silêncio, e o treino começa no estado exato do original: velocidade, Flow, obstáculos.
- O laudo só diz "cedo" ou "tarde" quando viu o gesto. Sem gesto, diz que não houve gesto.
- Funcionam em qualquer corrida gravada, inclusive as do jogo normal (aba Treino do laboratório).

## Isolamento

- Nenhuma fase, trecho, Corrida do Dia ou modo sem fim usa as peças novas (há teste para isso).
- Nada de Grafite, XP, estrelas, figurinhas, recordes ou gravações. As corridas do laboratório ficam na memória até a próxima.
- A física antiga está idêntica: `FISICA` continua 1, e os replays e desafios existentes valem.
- Estados novos (`balanco`, `descida`) entraram no fim da lista do formato gravado.

## Números

Janela para soltar, em qualquer Flow: cerca de 350 ms no total e 85 ms de PERFEITO. Sucesso simulado (200 corridas por perfil):

| Percurso | Iniciante | Casual | Intermediário | Experiente | Especialista |
|---|---|---|---|---|---|
| Pendurado | 65% | 91% | 97% | 100% | 100% |
| De grampo em grampo | 44% | 83% | 94% | 99% | 100% |
| Ladeira abaixo | 66% | 82% | 92% | 99% | 100% |
| Folhas em queda | 48% | 66% | 80% | 92% | 99% |
| Linha contínua | 15% | 52% | 62% | 85% | 99% |

São modelos de imprecisão, não pessoas.

## O que ficou para depois, e por quê

| Ideia | Avaliação |
|---|---|
| **Caminhos Alternativos** | A mais valiosa a longo prazo, e a mais cara. O motor inteiro supõe uma pista só: piso, próximo obstáculo, câmera, borracha, progresso, impressão digital, fantasma e desafio. Pede uma etapa própria. Caminho seguro: um desvio curto, com os dois ramos terminando no mesmo ponto, e a escolha guardada como gesto. |
| **Fragmentos Secretos** | Simples de fazer, mas só fazem sentido com os caminhos. Vão junto. |
| **Salto entre Paredes** | O corredor anda para trás por instantes. Câmera, borracha, metros e fantasma supõem avanço. Dá para fazer como sequência presa à parede, sem recuar no eixo do progresso. Boa candidata à próxima rodada do laboratório. |
| **A Página Virando** | Uma segunda ameaça que alcança por trás disputa o papel da borracha. Melhor como cena de uma fase, com a borracha afastada, do que como regra geral. |
| **Supercorrida acessível** | Vale fazer como opção em Ajustes, com cadência limitada. Mexe em comparação de tempos, então precisa de decisão antes dos rankings. |
| **Oficina do Desenhista** | Só depois de contas, servidor e moderação. |

## Limites conhecidos

- Não foi testado num iPhone. Falta sentir o tempo de soltar, a leitura do arco e a fluidez.
- Os sons são provisórios. Para o Muse: agarrar (metal e papel), soltar (vento), descida (grafite, contínuo e discreto).
- No laboratório não há "ver replay" das corridas de lá.
