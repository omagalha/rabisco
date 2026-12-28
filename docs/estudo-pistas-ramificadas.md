# Estudo: pistas ramificadas, fragmentos secretos e Oficina do Desenhista

> Os caminhos e os fragmentos foram feitos na v0.31.0. O que vale é [etapa-31-alem-do-caminho.md](etapa-31-alem-do-caminho.md); este estudo continua útil para a Oficina.

Preparado na v0.26.0. **Nada daqui está implementado.** É uma recomendação técnica, para decidir antes de escrever código.

## 1. Como uma pista funciona hoje

- A pista é um texto (`h 480 x250 900`). `Montador` (src/level.ts) lê peça por peça e acumula **um** eixo x: uma lista de pisos em ordem, uma lista de obstáculos em ordem, um fim.
- O corredor guarda o índice do piso em que está (`fi`). "Próximo obstáculo" é o primeiro da lista ainda não resolvido.
- Dependem dessa linha única: física, borracha (persegue por x), câmera (olha o próximo piso), barra de progresso, clímax da borracha (fração de x), objetivos do tipo "todas as peças", simulador, validador, laudo do treino e comparação com o fantasma.
- Um replay guarda **gestos e o passo em que aconteceram**, não posições. A pista entra por uma impressão digital do texto. Se o texto muda, o replay antigo é recusado em vez de sair errado.

Medido hoje: o texto de uma fase tem em média 240 letras, e o maior tem 414. A fase com mais obstáculos tem 52.

## 2. Caminhos alternativos

### Três jeitos de fazer

| | Como | Vantagem | Problema |
|---|---|---|---|
| A. Duas pistas sobrepostas | os dois caminhos existem ao mesmo tempo, um em cima do outro | dá para ver e cair de um para o outro | quebra "próximo obstáculo", busca de piso, pés, apagamento e borracha: quase todo o motor muda |
| B. Grafo com comprimentos diferentes | cada caminho tem o seu tamanho | liberdade total de desenho | x deixa de medir progresso: barra, clímax, fantasma e duelo perdem o sentido |
| **C. Costura na bifurcação** | a pista à frente só é montada quando ele escolhe; os dois caminhos ocupam **o mesmo comprimento em x** e se reencontram | o motor continua vendo uma linha só. O modo sem fim já monta pista à frente do corredor desse jeito | não dá para trocar de caminho no meio |

**Recomendação: C.** O caminho não escolhido aparece como desenho de fundo, sem colisão.

### Regras para a C funcionar

1. **A escolha é um gesto ou uma manobra que já existe**, nunca um botão. Exemplo: fazer a fresta leva para cima; passar direto leva para baixo. Assim o replay não precisa guardar nada novo: o gesto já diz o caminho.
2. **A decisão sai da física, num passo exato**, nunca da câmera, da tela ou do relógio.
3. **Os dois ramos têm o mesmo comprimento em x.** O validador confere. O tempo pode ser diferente: é essa a graça do atalho.
4. **No máximo duas bifurcações por fase**, com dois ramos cada. São quatro percursos possíveis, e o simulador joga os quatro. Com quatro bifurcações seriam dezesseis.
5. **300 unidades de chão livre antes e 500 depois** da bifurcação, sem obstáculo, para a montagem nunca aparecer na tela.
6. **Desafios do tipo "todas as peças" contam o ramo jogado.** Estrelas precisam ser possíveis nos dois ramos.
7. **A impressão digital inclui os dois ramos**, mesmo o não jogado.

Escrita sugerida: `900 { alto: x250 460 n400 700 | baixo: h 460 b 700 } 900`. É um texto só, e uma fase sem chaves continua idêntica à de hoje, com a mesma impressão digital.

### Riscos

| Risco | Tamanho | Como tratar |
|---|---|---|
| Fases antigas mudarem sem querer | alto | nenhuma fase antiga ganha chaves; `npm test` já compara as 25 antigas com a impressão anotada |
| Um ramo ser sempre melhor | alto | o simulador mede os dois, por nível de jogador, antes de publicar |
| Fantasma num caminho e jogador no outro | médio | mesmo x: a diferença de tempo continua valendo. O fantasma é desenhado apagado, com uma seta para cima ou para baixo |
| Treino e laudo recomeçarem no ramo errado | baixo | o treino refaz os gestos desde o começo, então a escolha é refeita junto |
| Câmera subir ou descer demais | médio | limitar a diferença de altura entre os ramos a 250 |
| Memória do cenário | baixo | só o ramo escolhido vira desenho reaproveitado |

## 3. Fragmentos secretos

- **O que são:** pedaços de papel em lugares que pedem uma manobra a mais. Um a três por fase.
- **Na pista:** posição fixa (metro, altura e raio), numa lista à parte, como os bilhetes. Pegar é estar perto num passo da física. **Não muda velocidade, pontos, Flow nem borracha.**
- **Impressão digital:** eles ficam fora da conta que identifica a pista, porque não mudam a corrida. Assim dá para pôr fragmentos numa fase antiga sem invalidar os replays dela. Eles precisam de uma versão própria.
- **No save:** um campo opcional por fase, com um bit por fragmento. Saves antigos continuam válidos sem migração.
- **No replay:** nada novo é gravado. Quem refaz a corrida refaz a coleta. Isso também permite conferir no servidor se um fragmento foi mesmo pego.
- **Fora do que conta:** treino, replay e duelo de ensaio não coletam, como já acontece com moedas e XP.
- **Risco principal:** fragmento em lugar que só existe com sorte. Regra: o simulador precisa pegar todos.
- **Princípio:** nunca à venda, e nunca com vantagem na corrida.

## 4. Replays e multiplayer

O motor já é determinístico: passo fixo, sorteio só nas partículas, e a mesma corrida sai igual no motor do Chrome e no do Safari. Isso decide a estratégia.

- **Replays:** com as regras da seção 2, o formato atual serve sem mudança. Uma pista com ramos é uma pista nova, com impressão digital nova.
- **Desafios por link:** iguais. O link continua levando só gestos.
- **Multiplayer, recomendação:** cada aparelho simula os dois corredores e troca só os gestos, com o número do passo. São poucos bytes por gesto. Quando um gesto chega atrasado, só o boneco do outro é corrigido; o seu nunca espera a rede.
- **Ramos no multiplayer:** nenhuma mensagem a mais. O gesto já carrega a escolha.
- **Validação no servidor:** refazer a corrida pelos gestos, sem tela. É o mesmo código do terminal.

| Risco | Como tratar |
|---|---|
| Um motor arredondar diferente | já conferido em V8 e JavaScriptCore; **falta conferir no do Firefox** |
| Versões diferentes jogando juntas | só entra na sala quem tem a mesma `FISICA` e a mesma impressão da pista |
| Trapaça por gestos perfeitos | não dá para impedir só com a física: precisa de limites estatísticos no servidor |
| Conta e identidade | depende do backend, que não foi iniciado |

## 5. Oficina do Desenhista

Boa parte já existe: a fase é texto, o validador aponta erros com o metro exato, e o simulador diz se dá para vencer e o que é difícil demais.

**Fluxo recomendado**

1. Editor por peças, com arrastar, sobre o mesmo texto de hoje. Nada de formato novo.
2. O validador roda a cada mudança e pinta a peça com problema.
3. Antes de compartilhar, o autor precisa **vencer a própria fase**. O replay dele vai junto e serve de prova.
4. Primeira versão: rascunhos no aparelho e envio por link. Uma fase cabe em poucas centenas de letras.
5. Segunda versão: galeria pública, com backend, denúncia e curadoria.

**Limites desde o começo:** até 800 m, 60 obstáculos, quatro páginas; só temas do jogo; borracha dentro de uma faixa segura.

| Risco | Como tratar |
|---|---|
| Texto livre ofensivo nos bilhetes | na versão por link, só frases de uma lista. Texto livre só com moderação |
| Fase montada para dar Grafite fácil | fase da Oficina não rende Grafite, XP nem figurinha |
| Fase impossível | o replay do autor é refeito por quem recebe |
| Texto malformado de um link | o mesmo leitor com limites que já protege os desafios |

## 6. Ordem recomendada

1. **Fragmentos secretos** nos Cadernos 6 e 7. Menor risco e nenhuma mudança no motor.
2. **Uma bifurcação no laboratório**, com a costura C, e só um par de ramos.
3. **Bifurcações em fases novas**, depois de aprovadas no laboratório. Nunca nas 25 antigas.
4. **Oficina por link**, sem galeria.
5. **Backend**, contas e economia segura.
6. **Multiplayer** e galeria da Oficina.

Testes que precisam existir antes do passo 3: os dois ramos com o mesmo comprimento; os quatro percursos vencidos pelo simulador; gravar e refazer escolhendo cada ramo; a escolha no mesmo passo a 30, 60 e 120 quadros; e treino recomeçando no ramo certo.
