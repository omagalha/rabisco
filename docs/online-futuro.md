# Projeto do que vem online

Só projeto. **Nada disto está feito**, e cada parte começa só com autorização do Thales.

## Regra geral
| Quem | Faz |
|---|---|
| Aparelho | corre, desenha, guarda. Funciona sem internet |
| Supabase | quem é a pessoa, dados que ficam, resultados aceitos |
| Colyseus | sala ao vivo: quem está, largada, posições, chegada |
| Verificador (servidor) | refaz a corrida e decide se vale |

A física não conhece a rede. A rede só entrega comandos e lê posições; `physics.ts` e `game.ts` não mudam por causa dela.

## Dados: três graus de confiança
1. **Do aparelho.** O jogo salvo. Pode ter sido editado. Vale para a campanha da pessoa e só.
2. **Declarado.** Um resultado enviado com a gravação dos comandos, à espera de conferência. Aparece só para quem mandou.
3. **Validado.** O servidor refez a corrida e chegou ao mesmo resultado. Só este entra em ranking, histórico competitivo e prêmio.

Nada sobe de grau sozinho. Importar um jogo salvo nunca cria dado validado.

## Tabelas imaginadas
| Tabela | Guarda | Quem escreve |
|---|---|---|
| `perfis_publicos` | apelido, código, aparência, títulos escolhidos; opcional e desligado por padrão | dona da conta |
| `amizades` | pedido, aceito, bloqueado | por função, com os dois lados |
| `corridas` | pista, edição, versão da física, comandos, resultado declarado, situação | por função |
| `marcas` | melhor corrida validada por pessoa, pista e temporada | só o verificador |
| `salas` | código, dono, pista, estado, validade | só o servidor da sala |
| `livro_caixa` | nome único da operação, valor, motivo | só o servidor |

Os jogos salvos (`jogos`) nunca são lidos por outras pessoas, nem para montar o perfil.

## Rankings
- **Mundial, semanal e entre amigos** são três consultas sobre as mesmas `marcas`; a semana é uma temporada (o formato já existe na etapa 27).
- Separados por pista, edição e versão da física. Mudou a física, começa outra tabela.
- A Corrida do Dia é a melhor estreia: pista igual para todos, curta e já calculável.

## Validar um resultado
1. O aparelho envia pista, versão da física e comandos, nunca só o tempo.
2. O servidor confere tamanho, duração e versão, e roda `refaz` (`src/replay/desafio.ts`). A simulação é em passos fixos e dá o mesmo resultado em qualquer aparelho.
3. Bateu: vira `validado`. Não bateu: recusado, sem punição automática.

**Pega** tempo inventado, saldo editado, física alterada e gravação de outra pista. **Não pega** um robô que jogue de verdade, câmera lenta na gravação nem a mesma corrida entregue por duas contas. Para isso: comandos repetidos entre contas, intervalos regulares demais, tempo real da sala, limite de envios e revisão humana do topo da tabela.

Pista gerada pelo servidor: a semente de uma corrida valendo prêmio só é revelada na largada.

## Multiplayer privado de 2 a 4 (v0.30.0)
- **Sala.** O dono cria e recebe um código curto. O Colyseus chama de sala privada: não aparece em listas e se entra pelo número. O código curto aponta para esse número, expira e tem limite de tentativas.
- **Entrada.** O jogo manda a sessão do Supabase; a sala confere a assinatura (`onAuth`) antes de aceitar.
- **Largada.** Todos carregam a mesma pista e semente; o servidor marca o instante.
- **Durante.** Cada aparelho simula a própria corrida na hora e envia comandos com o número do passo. Os outros aparecem como fantasmas, um pouco atrasados. Rede ruim nunca trava nem empurra o corredor.
- **Chegada.** O servidor refaz os comandos de cada um. Só depois sai o resultado.
- **Queda.** Prazo curto para voltar (`allowReconnection`); depois, a corrida dele termina onde parou.
- **Sem contato entre corredores** nesta versão: contato exigiria outra física.

**Hospedagem.** O Colyseus é livre e pode rodar em servidor próprio. O Colyseus Cloud parte de US$ 15 por mês por localidade e não tem plano grátis hoje. O Supabase e a Vercel atuais não rodam essa sala. **Nada contratado.**

## Recompensa competitiva
- Carteira separada, só do servidor. O Grafite do jogo salvo não entra nela.
- Cada prêmio tem nome único (`corrida/pessoa/motivo`), o que impede pagar duas vezes. `src/economia/operacoes.ts` já monta nomes assim.
- Só cosmético. Nada comprado muda velocidade, física ou resultado.
- Transferência entre pessoas pede estudo próprio (golpe, contas falsas, menores de idade).

## Ordem sugerida
Papel desmoronável (0.28.3) antes dos rankings: mexe em regra de jogo, e ranking pede regra estável. Depois: verificador → Corrida do Dia → perfis e amigos → salas.

## Decisões do Thales, quando chegar a hora
- Perfil público desligado por padrão?
- Idade mínima e apelidos ofensivos: quem modera?
- Quanto gastar por mês com servidor de sala.

Fontes, lidas em 27/12/2026: [salas privadas](https://docs.colyseus.io/matchmaker/visibility), [sala e reconexão](https://docs.colyseus.io/room), [entrada na sala](https://docs.colyseus.io/auth/room), [preço](https://colyseus.io/pricing), [JWT do Supabase](https://supabase.com/docs/guides/auth/jwts).
