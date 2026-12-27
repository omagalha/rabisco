# Etapa 28.2: sincronização automática (v0.28.2)

O jogo guardado na nuvem passa a subir sozinho. Situação: em prévia, só com o `rabisco-dev`, à espera da autorização do Thales. Versão anterior recuperável: `estavel-v0.28.1`.

## Para o jogador
- O **primeiro** "Guardar na nuvem" continua sendo um toque dele: o jogo nunca se liga a uma conta sozinho. Depois disso, sobe sem pedir.
- Sobe o que muda o progresso: corrida, fase, figurinha, prêmio, compra, roupa, nível, desafio, missão. Olhar uma tela ou ganhar o sorteio do dia não conta.
- **Nunca durante corrida, pausa ou cena.** Sai na tela de resultado, no menu ou ao deixar a página.
- Meu Caderno → Conta → Jogo salvo: situação, data da última, botão **Automático** (ligado ou desligado), Tentar de novo, Cópias. No menu, só uma nuvenzinha ao lado do nível quando há algo a dizer.

| Situação | Quer dizer |
|---|---|
| Sincronizado | igual nos dois |
| Pendente | mudou só aqui; sobe daqui a pouco |
| Sincronizando | enviando |
| Offline | sem internet; protegido no aparelho |
| Conflito | mudou nos dois; o jogador decide |
| Erro | não deu; mostra o motivo e "Tentar de novo" |

## Arquitetura
**O jogo no aparelho é sempre a verdade.** A fila não guarda progresso, só o aviso "este jogo mudou". Se a fila se perder, a etiqueta do jogo a refaz.
```
conta/fila.ts       fila por conta e por jogo (rabisco.nuvem.fila), esperas e tentativas; sem rede
conta/sincronia.ts  quando enviar, trazer ou parar
conta/cofre.ts      compara, guarda, troca com cópia antes
resgate.ts          diz se um jogo salvo está inteiro e escolhe a cópia boa
economia/operacoes.ts  nome único de cada prêmio e compra
```
- **Agrupar.** Espera 2,5 s depois da última mudança e pelo menos 12 s entre envios do mesmo jogo. Um envio é um pedido só. Não há consulta periódica.
- **Falhas.** Novas tentativas em 5 s, 15 s, 1 min, 5 min e 15 min; depois da sexta falha, para. Volta com internet, ao reabrir, com nova mudança ou no botão.
- **Troca de conta.** O pedido leva o dono do jogo. Se a sessão for de outra pessoa, o servidor recusa.
- **Dois aparelhos.** Cada gravação diz de qual revisão partiu. Mudou só lá: o jogo desce sozinho, no menu, com cópia antes. Mudou nos dois: Conflito, com fases, estrelas, Grafite, XP, nível, conquistas, cosméticos e datas lado a lado. Vale um jogo inteiro; **nada se soma**.

## Recuperação
- Jogo salvo estragado é reconhecido ao abrir. O jogo usa a última gravação boa, guarda o texto estragado à parte e avisa no menu.
- Ao abrir uma versão nova, guarda uma foto do jogo como estava ("Antes de atualizar").
- Restaurar é sempre com confirmação e troca o jogo inteiro. Por isso não duplica moeda, compra nem prêmio.

| Onde | Limite |
|---|---|
| Aparelho | 6 cópias por conta, até 1,5 milhão de letras; 1 foto da versão anterior |
| Nuvem, por jogo | 3 últimas + 1 por dia dos 4 últimos dias + 3 que perderam uma escolha: no máximo 10 |

Com o aparelho sem espaço, a foto da versão anterior é a primeira a sair, para o jogo poder ser gravado.

## Economia
- Cada prêmio e compra novos guardam a chave do que foi pago; com o número do jogo, formam um nome único. A mesma chave não paga duas vezes.
- Nenhum preço, prêmio ou nível mudou.
- **Limite de confiança:** o jogo salvo sai do aparelho e pode ter sido editado. O servidor confere formato e tamanho, não a honestidade. Esse saldo nunca prova nada para ranking ou aposta. O Grafite competitivo terá carteira própria, só do servidor: `online-futuro.md`.

## Contas: o que foi revisto
| Item | Situação |
|---|---|
| Acesso às tabelas (RLS) | ligado em todas; cada conta só lê o que é dela; jogos só são gravados pelas funções |
| Uma conta tentando ler, gravar ou tirar jogo da outra | recusado, testado no banco real |
| Tamanho | 400 KB por jogo, 3 jogos por conta |
| Excesso | 2 s entre gravações, 600 gravações por conta por dia |
| Sessão | acesso de 1 hora, renovado sozinho; sem prazo final no plano grátis. Vencida, o jogo segue e pede para entrar de novo |
| Pedidos de código | espera na tela e limite do Supabase por endereço e por hora |
| **Validade do código** | **errada no painel: 1 hora, e não 600 segundos.** Medido: entrou com 3.550 s, recusou com 3.640 s |
| Robôs | sem barreira ainda; estudo do Turnstile em `producao.md` |
| Excluir a conta | apaga ficha, jogos, cópias e contagem de uso |

Os avisos do painel sobre `rls_auto_enable` são de uma função do próprio Supabase, que não roda por chamada direta. O aviso de senhas vazadas não se aplica: o jogo não usa senha. `interno.uso` sem regra é de propósito: ninguém de fora lê.

Migração: `supabase/migrations/20261227023543_sincronia.sql`, já aplicada no `rabisco-dev`. A v0.28.1 continua funcionando com ela.

## Testes
| O quê | Onde rodou | Resultado |
|---|---|---|
| Motor, física e saves (`npm test`) | sem navegador | tudo certo; impressão da física igual |
| Fases (`npm run validar`) | sem navegador | 0 erros, 0 avisos |
| Conta, nuvem, trocas, falhas, vários aparelhos, resgate, vitória e compra | Chromium + Supabase local | 221 verificações, todas ok |
| Regressão do resto do jogo | Chromium | 14 grupos, 411 verificações, todas ok |
| Regras do banco com a API de verdade (`tools/conta.mjs`) | `rabisco-dev` | 87 verificações ok; contas de ensaio apagadas |
| Save novo aberto pela v0.28.1 e pela v0.27.1, e de volta | Chromium | nada se perdeu |
| Celular de verdade | não testado | falta o seu iPhone |

## Desempenho
Medido no Chromium, em computador, com o processador freado; não é celular de verdade.

| O quê | Automático ligado | Desligado |
|---|---|---|
| Pedidos durante 15 s de corrida | 0 | 0 |
| Conta de cada quadro, mediana (4x mais lento) | 2,9 ms | 3,3 ms |
| Idem, 95% dos quadros | 7,1 ms | 7,4 ms |
| Memória depois da corrida | 17,0 MB | 17,9 MB |

A diferença a favor do ligado é ruído da medição: os dois empatam. Na hora de sincronizar um jogo muito grande (78 mil letras), com o processador 6x mais lento, a maior travada foi de 57 ms, com a corrida já terminada. Os três jogos nesse tamanho ocupam cerca de 420 mil letras no aparelho, com as cópias internas.

## Limitações
- **Celular de verdade não foi testado.**
- Fechar a página à força logo depois de correr pode deixar o envio para a próxima abertura. O progresso fica no aparelho.
- O navegador não acorda o jogo fechado: só sincroniza com ele aberto.
- Jogar em dois aparelhos sem internet sempre termina em escolha: um dos lados vira cópia.
- Visitante sem conta que perde o aparelho perde o progresso.
- Sem internet, o jogo precisa já estar aberto; recarregar a página sem rede depende do que o navegador guardou.
- O `rabisco-dev` pausa parado e não tem backup diário.

## Voltar atrás
- Produção não mudou: v0.27.1.
- Prévia: publicar `estavel-v0.28.1`; ela abre os jogos salvos por esta e funciona com o banco atual.
- Só o automático: o botão desliga em cada aparelho.
