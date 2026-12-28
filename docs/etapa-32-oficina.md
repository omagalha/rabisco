# Etapa 32: Oficina do Desenhista (v0.32.0)

Um editor de pistas dentro do jogo, feito para o celular. Fica em **Menu → Oficina**. Em prévia desde 28/12/2026; a produção continua na v0.31.0 (`estavel-v0.31.0`). As 45 fases, a física, o Flow, os pontos, a economia e os jogos salvos não mudaram.

## Como se usa
1. **Nova pista:** nove pontos de partida (em branco e oito modelos) ou uma das seis pistas prontas.
2. **Pôr:** escolha a peça na gaveta e toque em **Pôr aqui**. Ela entra na linha vermelha, já com distância boa. Também dá para arrastar da gaveta para a folha.
3. **Acertar:** toque na peça. **Distância** leva o resto da pista junto; **Mover** mexe só nela. Dá para digitar o número. Tudo que se faz arrastando também se faz por botão.
4. **O sinal lá em cima** abre o exame, com os problemas, as sugestões e a prova do corredor de teste.
5. **Testar:** do começo (com borracha), daqui, ou só uma peça até acertar três vezes, em três velocidades.
6. **Exportar** gera um arquivo `.rabisco`. Quem recebe abre em Oficina → Importar.

| Limite | Valor |
|---|---|
| Comprimento | 1.500 m |
| Peças | 150 |
| Bifurcações | 4 |
| Páginas | 6 |
| Bilhetes, enfeites, fragmentos | 10, 40 e 6 |
| Pistas por aparelho | 60 |
| Corridas gravadas por pista | 6, e a melhor vitória nunca sai |
| Arquivo | 128 KB |

## O que quer dizer cada cor
| Cor | Significa |
|---|---|
| Verde | Nenhuma regra quebrada **e** o corredor de teste chegou ao fim por todos os caminhos |
| Amarelo | Dá para passar, mas há algo a rever; ou o corredor de teste não chegou ao fim, o que **não prova** que é impossível |
| Vermelho | Quebra uma distância mínima já medida, ou há uma peça em que nenhuma hora de gesto passou, em nenhuma das três velocidades |
| Cinza | Ainda não provada |

- **O exame** (`exame.ts`) usa as regras do validador da campanha e responde na hora. No fim, chama o próprio validador como rede de segurança.
- **A prova** (`prova.ts`) joga a pista com o motor do jogo: um robô por caminho, uma varredura de horas de gesto em cada peça e três perfis de jogador. Leva de 1 a 4 segundos, fora da linha do desenho. No nível gráfico Baixo, só roda quando pedida.
- **A dificuldade medida é estimativa.** Nas 45 fases, ela acompanha pouco a dificuldade que declaramos: a taxa média de vitória simulada cai só de 87% (nível 1) para 68% (nível 5). A tela diz isso.
- **Só vencer do começo ao fim, com a borracha, prova a pista.** Isso fica marcado na revisão que foi vencida.

## Sugestões
O assistente propõe, mostra **antes e depois** na própria folha e só muda quando o autor toca em Aplicar. Depois ainda dá para desfazer.

## Como é por dentro
Tudo em `src/oficina/`, baixado só quando a Oficina abre.

| Arquivo | Papel |
|---|---|
| `modelo.ts` | A pista editável e as mudanças. Cada mudança é um dado: dá para mostrar, aplicar e desfazer. `pista(P)` devolve o mesmo formato das fases |
| `formato.ts` | Arquivo `.rabisco`: escreve, e lê com desconfiança |
| `exame.ts`, `prova.ts`, `operario.ts`, `provador.ts` | Regras, jogadas simuladas e o processo separado que as roda |
| `largada.ts` | Começar no meio da pista e treinar uma peça |
| `catalogo.ts`, `modelos.ts`, `enfeites.ts`, `demos/` | Peças, modelos, desenhos de fundo e pistas prontas |
| `armario.ts` | Onde as pistas ficam: banco `rabisco-oficina` e rascunho em `rabisco.oficina.rascunho` |
| `editor.ts`, `index.ts`, `marcas.ts`, `oficina.css` | A folha de edição, as telas, os números nas peças e o estilo |

- **A física das peças não se edita.** O autor escolhe a peça, o lugar e, quando ela tem, o tamanho dentro da faixa já medida.
- **Enfeites não entram na pista.** São uma camada de desenho; o motor nem sabe que existem.
- **Revisões.** A pista tem um identificador e revisões numeradas pela impressão digital do percurso. Mudar nome, cenário ou enfeite não muda a revisão. Cada corrida guarda a pista como era, então a gravação antiga continua tocando igual.
- **Nada de prêmio.** O modo da Oficina não conhece carteira, XP, estrelas nem recordes. Os testes comparam o jogo salvo antes e depois.
- **Arquivo importado é dado, nunca código.** Só entram campos conhecidos, com tipo, faixa e quantidade certos. A soma acusa arquivo cortado ou mexido, mas não prova quem fez: isso exige conta e servidor.
- **Fechou no meio?** Cada mudança escreve o rascunho na hora. Ao reabrir, a pista volta como estava.

### Para produzir as fases da campanha
Com `?cadernos`, a ficha da pista ganha o botão **Percurso**, que dá o texto pronto para `src/conteudo/`. As 48 fases de hoje entram no editor e saem com o mesmo percurso e a mesma geometria (teste automático). Falta, para as próximas 55: objetivos, estrelas e desafios, que continuam escritos à mão.

## O que veio das referências
Nenhuma dependência nova e nenhum código copiado. Aproveitamos ideias.

| Referência | O que aproveitamos | O que não |
|---|---|---|
| [LDtk](https://ldtk.io/docs/game-dev/json-overview/) | Definição da peça separada da peça posta, identificador próprio em cada pista, versão no arquivo, cópia de segurança do que não foi salvo | O editor em si: é de computador e de blocos |
| [Tiled](https://github.com/mapeditor/tiled) | Camadas: decoração separada do que colide | Mapa de blocos, que não serve a uma pista contínua |
| Excalidraw | Folha infinita, pinça, um dedo só para andar, histórico por cópias | A biblioteca, com 47 MB no pacote |
| [perfect-freehand](https://www.npmjs.com/package/perfect-freehand) | Traço de lápis nos enfeites | Desenho livre: exigiria moderação de imagem antes da Comunidade |
| [DDNet](https://ddnet.tw/rules/) | Autor testa antes de publicar; ver só o que colide; quem joga precisa entender a pista | Editar o comportamento das peças |

Não abri o código desses projetos; usei a documentação pública, o pacote no npm e o documento de pesquisa.

## As seis pistas de demonstração
Montadas **pela interface**, com toques na tela dados por um programa (Playwright), e exportadas pelo botão do editor. Nenhuma foi escrita à mão. Cada uma foi jogada do começo ao fim por um robô, com a borracha.

| Pista | Mundo | Metros | Toques | Iniciante / casual / intermediário chegam |
|---|---|---|---|---|
| Recreio | O Primeiro Rabisco | 157 | 74 | 90 / 100 / 100% |
| Telhado dos fundos | Fora das Linhas | 184 | 90 | 40 / 90 / 90% |
| Ladeira sem freio | Dobras e Cortes | 222 | 71 | 30 / 90 / 100% |
| Corre que rasga | Página Rasgada | 177 | 84 | 30 / 30 / 90% |
| Duas saídas | Traços Impossíveis | 173 | 71 | 55 / 95 / 100% |
| Além da margem | Além das Margens | 247 | 89 | 30 / 80 / 100% |

Jogadores simulados, 20 corridas por perfil. **Não é gente jogando.**

### O que o uso mostrou, e o que mudou
1. Pôr uma peça e depois acertar a distância pedia escolher a peça de novo. Agora os números dela aparecem ao lado de "Mais uma".
2. A distância da Supercorrida incluía a pista de impulso. Agora conta do chão livre.
3. Depois de pôr papel desmoronável, a linha saía de dentro dele. Agora fica dentro, e o papel cresce junto.
4. Não dava para pôr enfeite em cima de peça comprida. Com um enfeite na mão, tocar só aponta o lugar.
5. Arrastar da gaveta na diagonal rolava a gaveta em vez de levar a peça.
6. Mover deixava distâncias quebradas, como 624. A grade agora conta da peça anterior.
7. O caminho secreto nascia pedindo uma manobra que podia não existir antes dele.
8. Sem internet, a prova não rodava. Agora ela é baixada junto com a Oficina.
9. Em edições sorteadas, dois casos raros geravam uma pista que não reabriria: item depois da chegada e papel dentro de papel. Corrigidos na raiz.

## Comunidade: projeto, sem nada ligado
Nada disto existe no jogo. O que já está pronto para servir de base: impressão digital por revisão, corridas que o servidor sabe refazer (`corrida`, v0.29.0), texto que cabe num endereço (`paraLink`, sem botão) e origem registrada nas cópias.

| Parte | Como seria |
|---|---|
| Publicar | Só com conta e com a **revisão vencida pelo autor**. O servidor refaz a corrida antes de aceitar. Revisão publicada não muda; editar publica outra |
| Perfil do criador | O perfil público que já existe, com as pistas dele. Sem e-mail nem identificador interno |
| Curtir e favoritar | Só quem terminou a pista curte. Um voto por conta. Favorito é particular |
| Dificuldade | Medida nas corridas reais (quantos chegam e em quantas tentativas), com a estimativa do robô só enquanto houver pouca gente |
| Ranking e recorde | Por revisão, com a corrida refeita no servidor. O mesmo caminho da campanha |
| Denúncia e moderação | Nome, descrição, bilhetes e placas são os únicos textos livres. Filtro na entrada, fila de denúncias, esconder até revisar e registro de quem decidiu |
| Criador da semana | Escolha humana, a partir de uma lista. Não é prêmio por número de curtidas |
| Campeonatos | Lista fechada de revisões, com data de começo e fim |
| Multiplayer | A sala manda a pista junto com a semente; todos conferem a impressão. O limite de tamanho já cabe |

Tabelas previstas: `pistas`, `revisoes`, `curtidas`, `favoritos`, `denuncias`, `decisoes`. Ninguém escreve direto nelas: só pelas funções do servidor.

**Recompensas futuras, sem abrir brecha:**
- Nunca pagar por número de jogadas nem de curtidas: é o que contas falsas e repetição produzem.
- Se houver, que seja por marco único e cosmético (por exemplo, a primeira pista terminada por 50 contas diferentes).
- Contar uma vez por conta, só contas com alguma campanha jogada, e nunca o próprio autor ou o mesmo aparelho.
- Segurar o prêmio por alguns dias, para dar tempo de desfazer fraude.
- Só aparência. Grafite por criação fica de fora até haver números reais.

## Testes
Tudo em 28/12/2026, em simulação e no Chromium sem placa de vídeo.

| O quê | Resultado |
|---|---|
| Motor (`npm test`) | 610 verificações, todas certas |
| Fases (`npm run validar`) | 45 fases e 3 percursos, 0 erros |
| Oficina no navegador | 89 verificações: editar (49), jogar (21), guardar (19) |
| Regressão sem conta | Campanha, sem fim, replays, desafios, Papelaria, Além do Caminho, sons, Ano-Novo e estabilidade: todos certos |
| Contas, nuvem e salas (banco local) | 12 grupos, 308 verificações, todas certas |
| Servidor das salas | 65 de 65 |

Os da Oficina cobrem: criar do zero, as 27 fichas do catálogo, 1.488 m de pista, defeitos plantados, três caminhos, fragmento fora de alcance, desfazer e refazer, fechar no meio, 18 arquivos adulterados, 1.600 edições sorteadas, 568×320, celular em pé, pinça, sem internet, aparelho que não deixa guardar, replay de revisão antiga e as três velocidades.

## Desempenho
Com o processador do teste quatro vezes mais lento. É tempo de cálculo, não de celular.

| Medida | v0.31.0 | v0.32.0 |
|---|---|---|
| Um quadro da campanha (3-2), mediana | 2,7 a 2,9 ms | 2,7 ms |
| Baixar para começar a jogar (JavaScript principal) | 212 KB | 213 KB |
| Baixar ao abrir a Oficina | não havia | 90 KB, metade para o corredor de teste |

- Abrir a Oficina: cerca de 0,1 s, com os arquivos na própria máquina e sem a lentidão.
- Andar pela pista no editor: 2,4 a 3,1 ms por quadro, nos quatro níveis gráficos.
- Fazer uma mudança (refazer a pista e o exame): cerca de 13 ms.
- Parado, o editor não redesenha nada.
- Durante uma corrida da campanha, nada da Oficina é carregado.

## Limitações
- **Nada foi testado em celular de verdade**, nem no Safari ou no Firefox. A pinça e o arrasto foram testados com toque simulado no Chromium.
- As pistas ficam **só neste aparelho**. Não vão para a nuvem da conta. Apagar os dados do navegador apaga as pistas: exporte as importantes.
- Sem internet, a Oficina funciona se já tiver sido aberta com o jogo carregado. Abrir o jogo do zero sem rede continua impossível, como antes.
- O corredor de teste é bom de reflexo. "Passa" não quer dizer "é divertida".
- Com muitas bifurcações, a prova testa parte das combinações e avisa.
- Uma pista feita aqui não aceita objetivos, estrelas nem cenas.
- Não há seleção de várias peças ao mesmo tempo.
