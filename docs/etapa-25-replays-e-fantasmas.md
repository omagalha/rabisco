# Etapa 25: corridas gravadas, fantasma e desafio por link (v0.25.0 e v0.25.1)

A primeira parte (v0.25.0) grava, repete e traz o fantasma. A segunda (v0.25.1) manda a corrida para outra pessoa: está no fim, em **Desafio**.

## A ideia

A física anda em passos iguais de 1/120 s e não sorteia nada. Então basta guardar **em que passo cada gesto aconteceu**: com a mesma pista, a corrida sai igual, em qualquer taxa de quadros. Junto vai a **trilha** (posição dez vezes por segundo), que serve para comparar tempos, para provar que a repetição está saindo igual e para mostrar a corrida quando ela não puder mais ser refeita.

## Quem faz o quê (`src/replay/`)

| Arquivo | Papel | No multiplayer |
|---|---|---|
| `formato.ts` | bytes, versão, integridade e validação | o mesmo formato viaja pela rede |
| `identidade.ts` | que pista é, que física é, ainda dá para refazer? | identifica a partida |
| `gravador.ts` | escuta a corrida e anota | igual |
| `reproducao.ts` | refaz a corrida | o servidor usa para conferir um resultado |
| `adversario.ts` | quem corre ao lado: `Fantasma`, `Marionete` | entra um terceiro, `Remoto`, com a mesma interface |
| `comparacao.ts` | diferença de tempo e de pontos no mesmo lugar | igual |
| `armazem.ts`, `estante.ts` | onde ficam e quais ficam | – |
| `visor.ts`, `corridas.ts`, `rival.ts`, `duelo.ts` | telas | – |

No motor (`game.ts`) entraram só ganchos: contador de passos, aviso de gesto, aviso de passo e o modo mudo. Sem eles ligados, nada muda.

## Formato 1

`RBSC` · formato (1 byte) · CRC-32 (4 bytes) · corpo. No corpo, números em base 128:

1. Tamanho e JSON do cabeçalho: id, data, modo, pista, física, fase ou dia ou semente, tutorial ligado, passos, aparência e resultado.
2. Gestos: `passos desde o anterior × 8 + tipo` (↑, ↓, →, voltou da pausa, pulou o tutorial).
3. Acontecimentos: `passos × 16 + tipo` (perfeito, erro, Flow Máximo, Supercorrida, Long Leap, resgate, derrota, chegada, escorregou).
4. Trilha: x, y, estado e pontos, um valor a cada 12 passos, só as diferenças.

Limites: 96 KB, 40 minutos, 20.000 gestos. Passou disso, a corrida vale, mas não é gravada. Uma fase ocupa de 1 a 3 KB; 15 minutos de infinito, 27 KB.

Quem lê desconfia de tudo: confere tamanho, marca, versão, soma, cada número, cada texto, e joga fora campo desconhecido.

## Versões

- **Formato** (`FORMATO`): mudou o jeito de guardar, sobe, e a versão antiga ganha uma conversão em `MIGRA`.
- **Física** (`FISICA`): mudou física, borracha, Flow ou pontos, sobe. `npm test` refaz 50 corridas de referência e acusa se alguém mudar a conta sem subir o número (`tools/fisica.json`).
- **Pista**: impressão digital do percurso. Papel, bilhetes e recados não entram na conta.

| O que mudou | Assistir | Disputar | A marca |
|---|---|---|---|
| nada | igual ao original | sim | fica |
| a física | simplificado, pela trilha | não | fica |
| a fase | não, e a lista diz por quê | não | fica |

Nenhuma atualização apaga gravação.

## O que fica guardado

Num banco do navegador separado do jogo salvo (IndexedDB), por jogo salvo: melhor tempo e melhor pontuação de cada fase; maior distância do infinito e a melhor tentativa naquela pista; os melhores das últimas 14 Corridas do Dia; as últimas cinco; até 20 favoritas. Teto de 5 MB por jogo salvo: sem espaço, saem primeiro as últimas, depois as dos dias. Recorde e favorita nunca saem sozinhos. Apagar um jogo salvo leva as corridas dele. O jogo salvo só ganha `corridas: { id }`.

## Regras

- Tempo e pontos são comparações separadas, cada uma com o próprio vencedor. Tempo só existe para quem chega.
- "NOVO RECORDE!" só aparece se bater a marca do jogo salvo, não apenas o fantasma.
- Pista repetida do infinito: soma nos totais e rende o normal da corrida, mas não vale recorde de distância nem o bônus dele. Figurinhas e desafios contam.
- Assistir não chama nenhuma função de marca, moeda, XP, figurinha ou desafio.
- Prólogo e laboratório não são gravados.

## Limites conhecidos

- **Marcas anteriores à v0.25 não têm fantasma**: nunca foram gravadas.
- **Replay local não é prova.** O CRC pega arquivo estragado, não trapaça. Um ranking só pode aceitar uma corrida depois que um servidor a refizer.
- Conferido em dois motores: gravado no do Chrome e refeito no do Safari (JavaScriptCore, pelo Bun), 303 de 303 iguais. Falta o Safari do iPhone de verdade. Se algum aparelho divergir, o jogo percebe antes da largada e o fantasma segue a trilha gravada.


## Desafio (v0.25.1)

Não há servidor nem conta: a corrida viaja dentro do próprio link, depois do `#`. Essa parte do endereço o navegador não manda para site nenhum.

| Arquivo | Papel |
|---|---|
| `desafio.ts` | formato do link, leitura, `refaz` (a conferência) e a regra dos dez últimos |
| `envio.ts` | compartilhar, copiar, salvar arquivo |
| `ui.ts` | telas: mandar, abrir, confronto e o rodapé do duelo |
| `corridas.ts` | a lista Duelos, em Minhas Corridas |

### Formato do desafio 1

`base64url( "RD" · versão (1 byte) · CRC-32 · corpo )`. No corpo, números em base 128: modo, tutorial e o que vale (tempo ou pontos); física; pista; fase, dia ou semente; id; data; aparência; passos; resultado; gestos.

**Não vai a trilha**: quem recebe a refaz. Uma fase fica com 270 letras em média (522 a maior de 100), e 15 minutos de infinito, com 2 mil. Acima de 2.000 letras o jogo manda um `.txt` com o mesmo código; a leitura aceita até 60 mil. A versão do desafio é separada da do replay: link antigo continua abrindo enquanto a física e a pista forem as mesmas. `tools/desafio-1.txt` guarda um link de verdade desta versão, e `npm test` o abre a cada vez.

### O que acontece com um desafio que chega

1. Tamanho, marca, versão, soma, cada número e cada texto. Campo desconhecido não existe no formato.
2. A fase existe? O dia já chegou? A física e a pista são as de hoje? Se não, a tela diz por que não dá para disputar.
3. **A corrida é refeita inteira**, em fatias de 10 ms, e o resultado que sai tem de ser igual ao declarado: passos, fim, pontos, erros, combo e notas. O que aparece no confronto é o resultado refeito, nunca o do link.

Isso pega número inventado. **Não prova quem jogou nem como**: gestos feitos por um programa passam, porque são gestos válidos. Por isso um desafio não dá prêmio, e o ranking (0.27.0) precisa de servidor e conta.

### O que muda no jogo salvo de quem recebe

Do desafio, nada: nenhum valor do link entra em marcas, moedas, XP, figurinhas ou itens. O que conta é a corrida do próprio jogador, pelas regras de sempre:

| Pista | Vale como |
|---|---|
| fase aberta | corrida normal da campanha |
| fase trancada | só o duelo: não marca, não paga, não grava e não destranca |
| Corrida do Dia de hoje | tentativa de hoje |
| pista de outro dia | só o duelo |
| infinito | pista repetida (rende o normal, sem recorde de distância) |

Quem nunca jogou vê as dicas de movimento durante o primeiro duelo, em qualquer fase. A história continua abrindo na primeira vez que ele tocar em jogar.

Os dez últimos recebidos ficam no mesmo banco das corridas, separados por jogo salvo, e são conferidos de novo cada vez que se abre.

### Decisões

- O adversário aparece com o nome do **personagem**. Não há apelido digitado: seria texto livre de desconhecidos na tela, sem moderação.
- O link sai do endereço da página que está aberta. Mandado de uma prévia, aponta para a prévia, que pede login da Vercel.
- No iPhone, o jogo instalado na tela de início guarda os dados separado do Safari, e link abre no Safari. Por isso existe **Abrir um desafio**: colar a mensagem, o link ou o arquivo dentro do jogo instalado.
- Link que chega no meio de uma corrida espera a pessoa voltar ao menu.

### Para o multiplayer

`refaz` é a peça que um servidor usará para aceitar um resultado. O confronto e o placar já trabalham com "alguém que não sou eu", e não com "meu fantasma".
