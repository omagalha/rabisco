# Etapa 30: multiplayer privado (v0.30.0, alfa)

Salas de 2 a 4 pessoas, só para teste. **Na produção o Multiplayer fica desligado, e nada foi contratado.** O estudo que veio antes está em [estudo-multiplayer.md](estudo-multiplayer.md).

## Como testar em casa
Precisa de um computador ligado no mesmo Wi-Fi dos celulares.

1. Baixe a branch `claude/eloquent-hawking-4and5d` e, na pasta do jogo, rode `npm install` e depois `npm run sala`.
2. Na primeira vez ele pede duas informações públicas do **rabisco-dev** (no painel do Supabase, botão "Connect"): a Project URL e a Publishable key. Nunca a chave secreta.
3. Ele mostra um endereço parecido com `http://192.168.0.10:2567`. Abram esse endereço nos celulares. No Windows, se o firewall perguntar, permita em redes **privadas**.
4. Cada pessoa entra com a própria conta: Meu Caderno → Conta. É outro endereço, então o jogo salvo começa vazio ali; os da prévia e da produção ficam como estão.
5. Uma pessoa toca em **Multiplayer → Criar sala** e passa o código. As outras digitam e tocam em **Entrar**. Todos tocam em **Pronto!**.

`Ctrl+C` desliga. Na prévia da Vercel, o menu Multiplayer aparece e explica que não há sala aberta: a Vercel não roda esse tipo de servidor.

**Pelo 4G:** só com o servidor na internet. Um túnel temporário (`npx cloudflared tunnel --url http://localhost:2567`) serve para um teste, mas deixa o computador acessível a quem tiver o endereço enquanto estiver ligado. Não foi testado. Desligue depois.

## Como funciona
| Parte | Decisão |
|---|---|
| Entrar | Conta obrigatória; código de seis letras ou convite por link. A sala não aparece em lista |
| Anfitrião | Escolhe o modo e a fase, entre as que ele já abriu. Se cair ou sair, passa para quem está há mais tempo |
| Largada | Todos em "Pronto!", cada aparelho monta a pista, contagem no relógio do servidor |
| Corrida | Vence quem termina em menos tempo. **No empate, decidem os pontos**: quem corre limpo chega no mesmo instante que outro limpo |
| Sobrevivência | Pista sorteada pelo servidor (edição atual do sem fim), igual para todos. Vence quem for mais longe |
| Adversários | Fantasmas mais claros, sem contato; nome só no começo. Quem está à frente fica ainda mais claro |
| Papelzinho | Posição e metros de diferença, comparados no mesmo instante da corrida |
| Pausa | Não existe. O botão pergunta se quer largar, e a corrida segue |
| Queda | O jogo continua no aparelho. Voltou em até 15 s, tudo vale. Quem **recarrega a página** no meio perde aquela corrida e volta para a sala depois |
| Fim | Classificação igual para todos, revanche sem sair da sala |
| Jogo salvo | Nada muda: sem Grafite, XP, recorde, missão ou gravação |

Física, Flow, pontos, fases e pistas do sem fim não mudaram.

## Servidor
`salas/` é o servidor (Colyseus); `src/salas/` é a parte do jogo e o que os dois usam. O aparelho manda **só os gestos**, com o passo em que foram feitos. O servidor corre a corrida de cada um com o mesmo código da física e é dele o resultado. Personagem e acessórios são só um enfeite na ficha: a conta do servidor nem os recebe.

**Recusado na prova:** posição ou vitória inventada, gesto mudado depois, comando repetido ou fora de ordem, enxurrada, relógio acelerado, câmera lenta contínua, sessão falsa ou vencida, a mesma conta duas vezes, quinta pessoa, página de outro endereço, chute de códigos em série.

### Trapaças que permanecem
1. **Robô** que joga no lugar da pessoa, com gestos possíveis. O servidor não distingue.
2. **Câmera lenta curta**, menos de 0,25 s por obstáculo. Passa porque um celular fraco também engasga assim. Não melhora o tempo de chegada, mas dá mais tempo para reagir: na prova, um trapaceiro passou 19 de 50 s assim. O servidor anota as freadas, sem punir.
3. **Olhar a tela do outro** ou combinar resultado.
4. **Programa alterado** que mostra a pista antes ou destaca obstáculos: o aparelho precisa da pista para desenhar.

Entre amigos não importa. **Antes de valer ranking ou prêmio, importa.**

## O que foi testado
**Simulado neste computador**, com atraso, variação e quedas de mentira (`cd salas && npm install && npm run prova`): 65 verificações, todas certas. Corridas de 2, 3 e 4 pessoas, rede boa, comum, ruim e péssima, anfitrião que cai, entrada simultânea, revanche, adulteração. Largada com até 34 ms de diferença.

**No Chromium, com quatro páginas e contas do Supabase local** (`conta_salas`): entrar, correr, largar, cair, recarregar, revanche e sobrevivência, em 568×320, 667×375, 844×390 e em pé. Também pelo endereço da rede, sem `https`, como será em casa.

**Celular modesto, só imitado:** processador 6 vezes mais lento, 568×320, quatro na pista. A conta de cada quadro ficou entre 8 e 11 ms (mediana), com 95% abaixo de 17 a 25 ms. É jogável na simulação; o celular de verdade decide.

**Regressão do jogo inteiro:** 561 testes do motor, 45 fases sem erro, 15 grupos no navegador e 11 de conta, todos certos ao final. Dois testes falharam na primeira rodada por defeito do próprio teste e foram corrigidos: um esperava a aba Conta cedo demais, o outro comparava metros medidos antes e depois do tombo. O custo do quadro no jogo sozinho não subiu em relação à v0.27.0.

**Defeito achado e corrigido:** com a sala cheia, quem recarregava a página não conseguia voltar.

### Não testado
- **Nenhum celular de verdade**, nem iPhone nem Android.
- Internet de verdade: 4G e casas diferentes foram só simuladas.
- `npm run sala` no Windows ou no Mac.
- Safari. A física usa seno e exponencial, que podem mudar no último dígito entre navegadores. O resultado é sempre o do servidor, mas um iPhone poderia mostrar uma chegada levemente diferente da classificação. **É o principal ponto a olhar no primeiro teste.**

## Decisões para depois do teste
1. O empate decidido por pontos ficou bom?
2. Os fantasmas atrapalham a leitura?
3. Convidado sem conta poderá entrar? Hoje, não.
4. Onde hospedar: [hospedagem](etapa-30-hospedagem.md).
