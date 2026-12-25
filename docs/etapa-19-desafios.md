# Etapa 19 — Desafios, Corrida do Dia, calendário e eventos

86 desafios diários, 53 semanais, uma Corrida do Dia por data, calendário mensal e a infraestrutura de eventos, com a virada do ano (30/12 a 6/1) ligada para todos. O motor da corrida (`game.ts`, `physics.ts`, `flow.ts`, `eraser.ts`, `regras.ts`) e as 15 fases não mudaram nenhuma linha.

## Onde fica cada coisa

| Arquivo | O que faz |
|---|---|
| `src/relogio.ts` | a hora do jogo e o ambiente de testes |
| `src/desafios/datas.ts` | política de datas |
| `src/desafios/catalogo.ts` | todos os desafios, um por linha |
| `src/desafios/motor.ts` | sorteio, progresso, conclusão, calendário, sequência, marcas da Corrida do Dia |
| `src/desafios/percurso.ts` | receita da pista do dia |
| `src/desafios/eventos.ts` | eventos sazonais |
| `src/recompensas.ts` | o livro do que foi ganho, sem saldo nem preço |
| `src/desafia.ts` | liga tudo ao jogo salvo e ao resultado da corrida |
| `src/agenda.ts`, `src/enfeites.ts`, `src/cartaz.ts` | telas, decoração e imagem de compartilhar; baixam só quando usados |

## Criar um desafio

Uma linha em `catalogo.ts`: ID permanente (sem o prefixo), dificuldade, grupo, texto, meta e como medir.

- `soma`: junta de corrida em corrida. O texto não diz "na mesma corrida".
- `corrida`: vale a melhor corrida, não soma.
- `conjunto`: conta coisas diferentes (personagens, fases, dias).
- `pode`: o progresso mínimo para ele poder sair. Sem isto, sai até para quem acabou de começar.

`npm test` confere o cadastro, simula 730 dias em três níveis de progresso e completa cada um. `npm run desafios` joga de verdade e mostra os minutos por perfil, partindo do progresso mínimo.

## Criar um evento

1. Em `eventos.ts`: ID, nome, frase, período, cores, `enfeite` e `desafios` (IDs com `e-`). `corrida` dá uma pista especial ao período.
2. Em `enfeites.ts`, uma função para o enfeite, se ele ainda não existir.
3. Testar com `?evento=id`. Ligar para todos: `pronto: true`.

Natal, Carnaval, Páscoa, Festa Junina e Halloween já têm período e identidade, sem desafios nem enfeite. O aniversário do RABISCO espera uma data.

## Ambiente de testes

`?evento=ano-novo`, `?data=2026-12-31` ou `?data=2026-12-31T23:58`, juntos ou separados. Usa uma cópia dos jogos salvos (`rabisco.teste`): nada do que se faz ali volta para os de verdade. O menu mostra "teste" e a data.

## Política de datas

- O dia é o do calendário do aparelho e vira à meia-noite local. A semana vai de segunda a domingo.
- Uma corrida vale para o dia em que começou, mesmo que termine depois da meia-noite.
- Relógio até dois dias para trás (fuso, viagem): continua o dia mais novo já visto.
- Mais que isso: aceita a data de agora, para ninguém ficar preso no futuro. O que já foi ganho não se repete, porque cada prêmio tem a data na chave.
- Sem servidor não há como impedir quem adianta o relógio. Antes de pagar em Grafite por desafio, vale lembrar disto.

## Corrida do Dia

A semente é a data. O gerador do modo sem fim escreve de 570 a 1.030 m, com subida de dificuldade própria (três jeitos de dia), pelo menos dois mundos, e só fecha depois de um trecho de fôlego. A edição do percurso (`edicaoDaPista`) junta a versão do gerador e a da receita: marcas de edições diferentes não se comparam.

Recorde: quem chegou ganha de quem não chegou; depois, mais pontos; no empate, menos tempo. `melhor` guarda essa corrida inteira, no formato que um ranking receberia. Nada aqui entra nos recordes da campanha ou do sem fim.

1.100 datas seguidas (três anos), cada uma corrida com o Flow livre, no mínimo e no máximo: nenhuma impossível. Conclusão medida: Casual 74 a 85%, Intermediário 95 a 99%, Iniciante 7 a 18% por tentativa.

## Largar no meio

Saltos, metros e outros que somam continuam valendo. Combos, precisão, "partidas" e o dia jogado, não.

## Recompensas

`livro` guarda chaves como `diario/2026-12-25/2/d-combo-25` (origem, data, dificuldade, ID) e a hora. `concede` devolve verdadeiro só na primeira vez. Na etapa 20, uma tabela diz quanto vale cada chave, e o que já estiver no livro pode ser pago.

## Conquistas

As cinco reservadas foram ligadas, com os mesmos IDs. *Nota Azul do Dia* ganhou uma condição explícita: corrida sem erros e com 10 acertos ou mais. Das cinco sugestões, quatro estão cadastradas como reservadas (`próxima leva`). *Dever de Casa* ficou de fora: o nome já é de outra conquista, e a condição é a mesma de *Folha do Dia*.
