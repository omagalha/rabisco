# Etapa 26 (v0.26.0): Expansão do Parkour

Sete cadernos, 45 fases, 135 estrelas. As 25 fases antigas continuam idênticas.

## 1. Salto entre Paredes

Duas peças: `x230` a `x270` (Fresta, dois apoios) e `v390` a `v730` (Chaminé, quatro ou seis apoios). A parede da frente é o próprio degrau; a de trás é uma folha pautada pendurada.

**Como funciona**

- ↑ perto da parede começa a subida. Cada novo ↑ empurra para o outro lado, mais alto.
- Todo voo é balístico, com a mesma gravidade do resto do jogo, e chega exatamente no apoio desenhado.
- Os pés seguram 0,2 s. Depois escorregam. Aos 0,85 s ele solta, cai de pé diante da parede e pode tentar de novo. Conta um erro, não uma morte.
- A nota é a média dos empurrões. No toque é PERFEITO, perto é ÓTIMO, longe é BOM. Gesto adiantado fica guardado.
- `apoiosDe(H)` (src/physics.ts) diz onde ficam os apoios. Física, desenho e testes usam a mesma conta.

**Decisões**

| Decisão | Por quê |
|---|---|
| Errar não mata | é a manobra mais longa do jogo: cair do alto e perder tudo seria castigo demais |
| O corpo gira de verdade | a pose é sempre calculada de frente para a parede, e o corpo inteiro vira (`Rig.vira`). Chapéu, mochila e pano acompanham |
| Câmera, borracha e barra de progresso seguem o meio do vão | sem isso, tudo tremia com o vaivém |
| A folha é papel pautado em qualquer página | na primeira versão ela se confundia com a régua, que pede ↓ |
| O placar do duelo para dentro do vão | lá dentro a distância não mede quem está na frente |

## 2. Grampo e Descida na campanha

As regras aprovadas no Laboratório 2.0 não mudaram. O modo Sem Última Página e a Corrida do Dia continuam sem nenhuma das três manobras: elas mudariam pistas e recordes que já existem.

## 3. Os dois cadernos

**Caderno 6, Traços Impossíveis.** Papel isométrico, claro e escuro. Verticalidade, balanços, precisão. Nenhuma Supercorrida, de propósito.

| Fase | Proposta |
|---|---|
| 1. Um Pé em Cada Folha | aprender a fresta |
| 2. A Escada Que Volta | sobe e cai no mesmo lugar, um andar a mais por volta |
| 3. Pendurado no Traço | aprender o grampo |
| 4. Por um Fio | plataformas que encolhem |
| 5. Chaminé de Papel | subidas cada vez mais altas |
| 6. O Triângulo | parede, balanço e fio, em voltas mais curtas |
| 7. De Mão em Mão | até quatro grampos seguidos |
| 8. Perspectiva Falsa | réguas móveis, molas e lápis fora do lugar |
| 9. A Torre Que Não Existe | só sobe |
| 10. O Traço Impossível | tudo, e a parede mais alta no fim |

**Caderno 7, Além das Margens.** Um mapa de viagem, ao poente e à noite. Descidas, velocidade, precipícios. Supercorrida em quatro das dez fases (3, 6, 9 e 10).

| Fase | Proposta |
|---|---|
| 1. Ladeira Abaixo | aprender a descida |
| 2. Vento a Favor | ritmo |
| 3. O Primeiro Abismo | uma Supercorrida, e o resto prepara e aproveita |
| 4. Folhas Soltas | descida e papel rasgado |
| 5. Costa Abaixo | só desce |
| 6. O Cânion | vãos de todos os jeitos |
| 7. Contra a Correnteza | ondas: sobe na parede, desce na folha |
| 8. Linha do Horizonte | a mais rápida, sem Supercorrida |
| 9. Queda Livre | sobe uma vez para cair de verdade |
| 10. Além das Margens | os sete cadernos numa corrida, com o maior salto da campanha |

Toda fase tem apresentação, desenvolvimento, respiro, clímax e final. Os comentários em `src/conteudo/caderno-6` e `caderno-7` dizem qual trecho é qual.

**Finais.** No 6, a figura impossível se abre e ele sai pelo erro do desenho. No 7, ele não salta: passa da margem e o chão nasce debaixo dos pés, enquanto outra linha, de outra cor, vem do outro lado. O mistério do Desenhista continua sem resposta.

**Estante.** Sete capas não cabiam numa tela de celular. Agora são prateleiras de quatro, e ela abre na do caderno em que o jogador está.

## 4. Treino oficial

- Na derrota da campanha, o resultado mostra o que houve no último erro e um botão discreto: **Treinar o trecho**.
- "Ver os erros" lista todos, cada um com o seu treino.
- Recomeça cerca de três segundos antes, refazendo a própria corrida: mesma velocidade, mesmo Flow.
- Três acertos seguidos dominam o trecho e devolvem a tela de derrota, com "Tentar de novo" pronto.
- Nada é salvo: nem moedas, XP, marcas, estatísticas ou gravações.
- O diagnóstico só é calculado depois que a tela de derrota já apareceu, e o módulo só baixa na primeira vez.
- Limite: por enquanto só na campanha. Sem Última Página e Corrida do Dia não têm o botão.

## 5. Progressão e compatibilidade

- `Save.habilidades` (opcional): quantas vezes, quantas perfeitas, o melhor numa corrida e a parede mais alta. Aparece na Ficha só para quem já usou.
- `src/conquistas/futuras.ts`: dez conquistas em rascunho. **Fora do jogo**: o álbum e o motor não conhecem o arquivo.
- As condições das conquistas antigas não mudaram. As que falam em "fases" ou "estrelas" da campanha já contavam qualquer caderno, e as de 15 fases e 45 estrelas continuam só com as originais.
- `FISICA` continua 1: replays e desafios antigos seguem válidos.
- O teste da impressão digital foi dividido: uma para as 25 fases antigas (a mesma da v0.25) e outra para as 20 novas.

## 6. Preparação futura

`docs/estudo-pistas-ramificadas.md`: caminhos alternativos, fragmentos secretos, replays e multiplayer com ramos, e Oficina do Desenhista. Só estudo.

## 7. Como testar

- `?cadernos`: os sete cadernos abertos, numa cópia do jogo salvo.
- `?lab2`: laboratório, com dois percursos novos de parede.
- `npm test`, `npm run validar`, `npm run parkour`.

## 8. Ciclos de melhoria

O que apareceu jogando e medindo, e o que mudou:

| Achado | Mudança |
|---|---|
| Depois de duas descidas seguidas ele chegava a 14 m/s e aterrissava quase em cima da próxima peça: sobrava de 0,06 a 0,17 s para o gesto | mais chão depois das descidas em oito fases do Caderno 7. Agora há pelo menos 0,38 s, e um teste garante isso |
| Um par de buracos logo depois da descida, na fase 7-10, derrubava sempre no mesmo lugar | virou um buraco só |
| A folha das frestas parecia uma régua | virou papel pautado, com margem |
| Ao sair de uma chaminé, o corredor encostava no topo da tela | a câmera desce menos nas quedas acima de 340. As quedas menores não mudaram |
| Escorregar duas vezes na mesma fresta aparecia como "Tropeço" no diagnóstico | agora diz o que foi, nas duas vezes |
| Depois de várias descidas, o treino recomeçava longe demais | agora aceita pontos com embalo e recomeça mais perto |
| Gesto adiantado no ar, entre paredes, era ignorado | fica guardado e vale BOM |
| A tela de derrota com diagnóstico passava da altura do celular | o diagnóstico ocupa o lugar da lista de desafios |
| O final do Caderno 6 passava por cima da figura | ele atravessa a abertura |

## 9. Sons provisórios

Os das três manobras chegaram na v0.26.1 (docs/sons-v4.md); virada, acerto e final dos Cadernos 6 e 7, na v0.27.0 (docs/sons-v5.md). Não há mais som provisório neles.

## Depois de publicar: a estante

Na primeira prévia, o botão flutuante da Vercel (só existe em prévias) cobria a seta que leva aos cadernos 5, 6 e 7, que era o único caminho até eles.
A estante agora também passa arrastando o dedo, com o mesmo gesto do Álbum, e as setas desceram para o canto de baixo.
Testado com toques de verdade em 844×390, 667×375, 568×320 e com o celular em pé: 36 de 36 verificações.
