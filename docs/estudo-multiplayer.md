# Estudo: multiplayer privado de 2 a 4 (v0.30.0)

**Estudo feito antes da v0.30.0, guardado como estava.** O que existe hoje está em [etapa-30-multiplayer.md](etapa-30-multiplayer.md): a prova saiu de `provas/salas` para `salas/`, e alguns números mudaram. O projeto geral do online está em `online-futuro.md`.

## Resposta curta
Dá para fazer, com a física de hoje **sem mudar nada nela**. Quatro corredores simulados, cada um com o seu relógio e uma internet ruim, correram a mesma pista; servidor e aparelhos chegaram ao mesmo resultado passo a passo. Falta decidir a hospedagem (é paga) e fazer as telas.

## Como funciona
| Parte | Decisão |
|---|---|
| Entrar | Quem cria a sala recebe um código de 6 letras e manda para os amigos. Sala não aparece em lista. Precisa de conta: a sala confere a sessão do Supabase. Cada conta ocupa um lugar |
| Começar | Todos tocam em "pronto", a sala fecha e conta 4 s. Cada aparelho acerta o relógio com o servidor antes |
| Pista | Mesma fase, mesma física. No sem fim, a semente é do servidor e só aparece na contagem |
| Correr | Cada aparelho corre a **própria** corrida na hora: rede ruim nunca trava nem empurra ninguém. Só os gestos sobem, com o passo em que foram feitos |
| Ver os outros | Como fantasmas, de 0,15 a 0,8 s atrás conforme a rede. Mais claros e atrás do corredor, para não atrapalhar a leitura. Sem contato entre corredores |
| Quem ganha | O servidor corre a corrida de cada um com os gestos recebidos e conta os passos (120 por segundo). Rede não decide empate |
| Aparência | É só um nome guardado na sala. A simulação do servidor nem a recebe: skin não tem como dar vantagem |
| Cair da rede | A corrida continua no aparelho. Voltou em até 10 s, os gestos sobem e tudo vale. Não voltou, sai, e os outros terminam |
| Parar no meio | Não existe pausa: a corrida não espera. Mais de 1,5 s atrás por 3 s seguidos, está fora |

**Quem guarda o quê.** Colyseus: a sala viva, que some no fim. Supabase: contas e, no futuro, o resultado final gravado pelo servidor da sala. O código da física é o mesmo arquivo dos dois lados, em TypeScript.

## O que a prova mediu
`cd salas && npm install && npm run prova`. Tudo neste computador, com atraso, variação e quedas de mentira. **Não foi testado em celular nem pela internet de verdade.** 35 verificações, todas certas.

| Rede (ida e volta) | Diferença na largada | Erro da posição do outro | Atraso com que ele aparece |
|---|---|---|---|
| Boa, 20 a 35 ms | 0 ms | mediana 0,00 m, pior 0,11 m | até 0,16 s |
| Celular comum, 60 a 140 ms | 16 ms | mediana 0,00 m, pior 0,14 m | até 0,31 s |
| Ruim, 180 a 300 ms com soluços | 31 ms | mediana 0,00 m, 95% até 0,06 m, pior 1,35 m | até 0,71 s |

- **Dados:** cerca de 1,5 KB por segundo por pessoa, uns 90 KB por minuto.
- **Servidor:** menos de 1 s de processador para acompanhar 20 pessoas durante 56 s. Para vocês três, sobra em qualquer máquina.
- **Recusados na prova:** relógio acelerado, gesto mudado depois, câmera lenta, mensagem estragada, enxurrada, sessão falsa ou vencida, quinta pessoa, código errado.
- **Defeito achado e corrigido na própria prova:** gesto reenviado por rede lenta era tomado por gesto do passado. Agora cada um tem número.

## O que ainda passa
Robô que joga no lugar da pessoa; alguém olhar a tela do outro; combinar resultado. Em sala de amigos não importa. **Antes de valer ranking ou prêmio, importa.** Falta também limitar tentativas de adivinhar código (são 481 milhões de códigos) na porta de entrada.

## Hospedagem: decisão do Thales
Supabase e Vercel, como estão, não rodam a sala: ela precisa de um processo sempre ligado.

| Caminho | Bom | Ruim |
|---|---|---|
| Colyseus Cloud | feito para isso, menos manutenção | a partir de US$ 15 por mês por localidade, sem plano grátis (lido em 27/12/2026) |
| Servidor próprio pequeno | mais barato, o programa é livre (MIT) | atualização, segurança e certificado ficam conosco |
| Um computador de casa, só para testar | grátis | precisa ficar ligado e exposto à internet; não recomendo além de um teste |

Sugestão: escolher um local no Brasil ou perto. De longe funciona, mas os outros aparecem mais atrasados.

## Ordem sugerida para a v0.30.0
1. Telas: criar sala, entrar com código, lista de quem chegou, contagem, chegada.
2. Fantasmas ao vivo no desenho (o jogo já desenha um; a conta para três precisa ser medida em celular).
3. Servidor de teste fora de produção, com limite de tentativas e registro de erros.
4. Você, sua namorada e sua cunhada em três celulares, no Wi-Fi e no 4G.
5. Só então pensar em produção.

Não começar por ranking, sala pública ou prêmio.

## Mais adiante, só ideia
- **Torneios:** chave de salas de 4; passam os 2 primeiros. O resultado já sai conferido.
- **Ranking de partidas:** precisa de muita gente para achar adversário do mesmo nível; hoje não há.
- **Recompensas:** só com carteira no servidor, e só aparência.
- **Corridas da Oficina:** a sala pede a pista pelo nome; quando houver pista de jogador, ela viaja congelada e conferida. O formato de caminhos alternativos (v0.31) muda o formato da pista: melhor decidi-lo antes da Oficina.

## Decisões pendentes
1. Onde hospedar e quanto gastar por mês.
2. Convidado sem conta pode entrar numa sala? (Na prova, não.)
3. Quais pistas: só fases já abertas por todos, qualquer fase, ou sem fim?
4. Partida privada dá Grafite ou XP? Sugestão: não, para não virar fazenda de moedas.
5. A borracha persegue cada um na própria corrida, como hoje?
