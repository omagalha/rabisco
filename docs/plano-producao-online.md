# Plano: ligar os recursos online na produção

Escrito em 28/12/2026. **Só plano.** Nada foi criado, contratado nem mudado na produção, que segue na v0.30.0 sem contas, Comunidade e Multiplayer. Cada fase abaixo pede uma autorização do Thales.

## Resumo
- **Custo provável:** cerca de US$ 31 por mês até 1.000 jogadores, US$ 80 com 10 mil e US$ 320 com 100 mil. [Tabela e premissas](#custos).
- **Ordem:** contas e nuvem primeiro; depois rankings com o painel; multiplayer por último. Cada parte liga sozinha e desliga sozinha.
- **O que mais trava não é técnico:** a política de privacidade e as regras para menores de idade precisam de advogado.
- **Três cuidados que não estavam anotados:**
  1. **Mudar o endereço do jogo faz o progresso sumir da tela.** O jogo salvo pertence ao endereço `rabisco-jade.vercel.app`. Num domínio novo, ou no aplicativo, ele começa vazio. A nuvem é a ponte: ligue as contas antes de mudar de endereço, e deixe o antigo no ar.
  2. **Nos aplicativos, o armazenamento da página pode ser apagado pelo sistema.** É preciso uma cópia nativa do jogo salvo antes de lançar.
  3. **Aplicativo não atualiza na hora.** Haverá gente em versões antigas, e ranking e sala só comparam quem tem a mesma física. Falta o aviso de "atualize para disputar".

## Fases
| Fase | O que entra | Só avança se |
|---|---|---|
| 0. Decisões | respostas do fim deste documento | política aprovada por advogado |
| 1. Banco oficial | `rabisco-prod`, e-mail, robôs, cópias; o jogo oficial ainda não o usa | provas de invasão certas e volta de cópia ensaiada |
| 2. Contas e nuvem | aba Conta na produção | duas semanas sem perda de progresso e e-mails chegando |
| 3. Painel e rankings | painel do dono, denúncia, bloqueio; depois a Comunidade | apelidos e suspeitas em dia |
| 4. Multiplayer | servidor em São Paulo e salas privadas | teste em família aprovado e teste de carga |
| 5. Aplicativos | Android, depois iPhone | jogo salvo nativo provado em aparelho de verdade |

**Falta no código:** hoje, pôr as duas variáveis do banco na produção faria Conta, Comunidade e o botão Multiplayer aparecerem juntos. Antes da fase 2 é preciso uma chave para cada parte. O aplicativo pode começar a ser testado fora das lojas antes disso, sem contas.

## 1. `rabisco-prod`
- **Plano Pro**, em São Paulo (`sa-east-1`), começando no servidor Micro. O grátis pausa parado e não tem cópia diária.
- **Numa organização separada**, só com ele. O plano pago vale para a organização inteira e cobra o servidor de cada projeto dela. Assim o `rabisco-dev` segue grátis e o `agora-crm` não é tocado.
- **Teto de gasto ligado.** Ele não cobre servidor maior, volta a qualquer instante (PITR) nem envio de registros: esses só mudam se alguém ligar.
- Verificação em duas etapas em Supabase, Vercel, GitHub, Brevo, Cloudflare e no e-mail do Thales.

## 2. Migrações
São quatro, já provadas: `jogadores`, `jogos`, `sincronia` e `comunidade`.
1. Subir todas do zero no banco local e rodar `npm run conta` e `npm run comunidade`.
2. Aplicar no `rabisco-prod`, na ordem, e comparar o esquema com o do `rabisco-dev`.
3. Provar de novo lá, com contas de ensaio criadas e apagadas pelo teste.
4. Publicar a função `corrida`. Hoje ela busca o `motor.js` no GitHub, preso a um commit. **Na produção, o motor deve ir dentro da função:** GitHub fora do ar não pode parar o ranking.

**Dados do `rabisco-dev` não vão.** Quem testou cria conta outra vez e guarda de novo o jogo do aparelho.
**Depois de aberto:** só mudanças que a versão anterior do jogo aceite; cópia do banco antes; nunca apagar coluna na mesma versão que deixa de usá-la. Com aplicativo, "versão anterior" passa a ser a mais velha ainda permitida.

## 3. Entrada e e-mail (Brevo)
- **Domínio próprio no remetente**, com SPF, DKIM e DMARC. Pode ser só para o e-mail: não obriga a mudar o endereço do jogo.
- Chave SMTP só da produção, guardada no painel do Supabase. Rastreio de links desligado.
- Código de 8 números valendo **600 segundos**.
- O Supabase começa em **30 e-mails por hora** com SMTP próprio. Subir aos poucos.
- O plano grátis do Brevo para em **300 por dia**. Mil pessoas criando conta no mesmo dia não recebem o código: assinar antes de divulgar.
- Provar entrega em Gmail, Outlook e iCloud. Reserva se o Brevo parar: Amazon SES; quem já entrou continua dentro.

## 4. Segurança e robôs
| Já existe | Falta |
|---|---|
| acesso por conta em todas as tabelas, com provas de invasão | **Turnstile**, na ordem de [producao.md](producao.md) |
| limites de tamanho, ritmo e por dia | apagar contas vazias, que pediram código e nunca assinaram |
| corrida refeita no servidor | bloquear conta e palavra |
| nenhuma chave secreta no jogo | varredura de segredos no GitHub: **o repositório é público** |

- O Turnstile grátis permite 20 widgets, 10 endereços cada. Um widget para prévias, outro para a produção. Se ele funciona dentro do aplicativo, **ninguém testou ainda**.
- Se uma chave vazar: trocar no painel, encerrar sessões, olhar os registros e avisar quem for preciso.
- As trapaças que ainda passam estão em [etapa-29](etapa-29-comunidade.md) e [etapa-30](etapa-30-multiplayer.md). Por isso, nada de prêmio por posição.

## 5. Salvamento automático
Pronto na v0.28.2, sem mudança de regra: nunca soma, nunca troca sem cópia, e o primeiro envio é um toque do jogador.
- **Antes de abrir:** iPhone e Android de verdade, dois aparelhos, sem internet, troca de conta.
- **Abrir aos poucos:** primeiro a família, depois um grupo pequeno, depois todos.
- **Se der errado:** desligar a parte online. O jogo do aparelho é sempre a verdade e continua lá.

## 6. Rankings e moderação
- Ver é livre, disputar pede conta (decisão de 27/12).
- Só abre com: denunciar e bloquear no jogo, fila de apelidos, corridas suspeitas no painel e alguém olhando.
- **Rotina mínima:** denúncias todo dia; o topo de cada tabela uma vez por semana.
- Mudou a física, começa outra tabela. A antiga fica guardada.

## 7. Painel do dono
Projeto em [projeto-painel-administrativo.md](projeto-painel-administrativo.md). **Endereço e projeto separados**, segundo fator obrigatório, diário que não se apaga. Primeira versão: apelidos, denúncias, corridas suspeitas e suspensão. Eventos ficam para depois. Fica pronto **antes** de abrir os rankings.

## 8. Servidor das salas
- **Uma máquina pequena em São Paulo**, a partir de US$ 5 por mês (Vultr, segundo comparador). O Colyseus Cloud dá menos trabalho, a partir de US$ 15 por local, mas não confirmei São Paulo: perguntar a eles antes.
- Na máquina própria, atualização, segurança e certificado ficam conosco.
- Recebe só a chave pública do `rabisco-prod`. Domínio com `https`, origens fechadas ao jogo, reinício automático.
- Limite atual do código: 60 salas, 240 pessoas. Passou disso, é preciso Redis e várias máquinas, que o código ainda não faz.
- **Antes de abrir:** teste de carga com 240 robôs na máquina escolhida e corridas reais por 4G.
- Servidor fora do ar não afeta campanha nem nuvem.

## 9. Vigiar e guardar cópias
| O quê | Como | Alarme |
|---|---|---|
| Jogo, banco e salas no ar | visita automática a cada 5 minutos | duas falhas seguidas |
| Entrada | registros do Supabase e entregas do Brevo | erros acima de 5%, ou pico de códigos |
| Nuvem | recusas e conflitos | subida fora do comum |
| Banco | painel de uso | 70% do espaço |
| Gasto | aviso em cada fornecedor | 50%, 80% e 100% do combinado |

Os números de alarme são um ponto de partida, a ajustar com o uso. Erros dentro do jogo pedem coleta própria, sem identificar a pessoa, e entram na política de privacidade.

**Cópias**
- Diária do Supabase, 7 dias (Pro).
- Semanal, e antes de cada migração: exportação criptografada, fora do Supabase e **nunca no GitHub**.
- **Ensaiar a volta** antes de abrir e a cada três meses.
- Até 10 mil jogadores, no pior caso volta-se um dia; o aparelho ainda tem o jogo e o jogador escolhe. A partir daí, considerar a volta a qualquer instante (PITR), cerca de US$ 100 por mês, que exige servidor Small.
- Conta apagada continua nas cópias até elas vencerem. Se uma cópia for usada, as exclusões precisam ser refeitas.

## 10. Privacidade e menores de idade
[Rascunho da política](privacidade-rascunho.md). **Não sou advogado, e não consegui abrir o texto oficial das leis daqui.** Levar estes pontos a um:
- **ECA Digital** (Lei 15.211/2025), em vigor desde 17/03/2026, com regras para jogos que crianças provavelmente acessam: caixas de recompensa proibidas, e interação entre jogadores limitada por padrão, dependendo do consentimento dos responsáveis. O RABISCO não tem conversa, mas tem **salas, apelidos e perfis**. Perguntar se isso conta como interação.
- **Nunca vender sorteio por dinheiro.** Hoje o jogo não vende nada.
- **LGPD:** dados de crianças, idade mínima, contato para pedidos, o que fazer em vazamento, contratos com Supabase, Brevo, Vercel e Cloudflare. Parte dos dados pode sair do Brasil, o que exige cláusulas próprias da ANPD.
- Publicar a política no jogo e num endereço aberto. As lojas também pedem.

## 11. Aplicativos (Capacitor)
O jogo vai **dentro** do aplicativo, sem abrir o site. Versão atual do Capacitor: 9.2.1, que pede Node 24.

| Ponto | O que precisa |
|---|---|
| Jogo salvo | cópia nativa além da atual; provar que sobrevive à atualização e à falta de espaço |
| Quem já joga no navegador | o aplicativo abre vazio; traz pela conta |
| Links de desafio, sala e cartaz | hoje usam o endereço da página, que no aplicativo não existe para os outros: fixar o público |
| Vibração | o iPhone não aceita a do navegador: usar a nativa |
| Entrada | já é por código, então não precisa de link que abre o aplicativo |
| Servidor das salas | aceitar também a origem do aplicativo |
| Botão voltar, ligação no meio da corrida, som, recorte da tela | testar em aparelho |

**Lojas**
- Apple, US$ 99 por ano; Google, US$ 25 uma vez. O iPhone exige um Mac com Xcode ou um serviço de compilação.
- Google: conta pessoal nova precisa de **12 pessoas testando por 14 dias seguidos** antes de publicar.
- Apple: conteúdo de jogador pede filtro, denúncia, bloqueio e resposta. Excluir a conta dentro do aplicativo já existe.
- Google: confirmar a exigência de uma página na internet para pedir a exclusão.
- Cosmético vendido no aplicativo normalmente passa pela loja, que cobra comissão. É assunto da monetização.

**Começo sem custo:** projeto Android numa branch, instalado direto no aparelho, com contas desligadas. Mostra cedo se o jogo salvo, o som e o desempenho aguentam.

## Custos
Em dólar por mês, **sem impostos, IOF nem câmbio**. "Jogador ativo" é quem abriu o jogo no mês.

| Jogadores ativos | Supabase | E-mail | Site | Salas | Domínio | **Provável** | **Folgado** |
|---|---|---|---|---|---|---|---|
| 100 | 25 | 0 | 0 | 5 | 1 | **31** | **61** |
| 1.000 | 25 | 0 | 0 | 5 | 1 | **31** | **70** |
| 10.000 | 30 | 18 | 20 | 10 | 1 | **79** | **212** |
| 100.000 | 177 | 82 | 20 | 40 | 1 | **320** | **1.035** |

As colunas do meio são do caso provável. Fora da conta: Apple (US$ 99 por ano), Google (US$ 25), advogado, Mac e o tempo de quem modera.

| Folgado | Supabase | E-mail | Site | Salas | Domínio |
|---|---|---|---|---|---|
| 100 | 25 | 0 | 20 | 15 | 1 |
| 1.000 | 25 | 9 | 20 | 15 | 1 |
| 10.000 | 130 (Small e PITR) | 46 | 20 | 15 | 1 |
| 100.000 | 229 (Large, PITR e disco) | 200 (chute) | 545 | 60 | 1 |

### Premissas
| | Provável | Folgado |
|---|---|---|
| Jogadores com conta | 50% | 100% |
| Códigos por conta, por mês | 1,5 | 3 |
| Site baixado por jogador, por mês | 10 MB | 25 MB |
| Abrem o jogo num dia qualquer | 20% | 20% |
| Desses, jogam em sala, 20 minutos | 10% | 25% |
| Gravações na nuvem por dia de jogo | 5 | 5 |
| Contas acumuladas para cada ativa | 4 | 4 |
| Espaço por conta | 100 KB | 100 KB |

**São hipóteses, não medições com público.** Medidos: o jogo inteiro tem 6,2 MB, e um jogo salvo com cópias, uns 35 KB (uso 100 por folga).

| Resultado | 100 | 1.000 | 10.000 | 100.000 |
|---|---|---|---|---|
| E-mails por mês | 75 a 300 | 750 a 3 mil | 7,5 a 30 mil | 75 a 300 mil |
| Tráfego do site | 1 a 2,5 GB | 10 a 25 GB | 100 a 250 GB | 1 a 2,5 TB |
| Banco | 0,04 GB | até 0,4 GB | 2 a 4 GB | 20 a 40 GB |
| Pessoas em sala no pico | 1 | 1 a 3 | 10 a 25 | 100 a 250 |

- **O tamanho do servidor do banco é julgamento meu**, sem teste de carga: Micro até 1.000, Small com 10 mil, Medium ou Large com 100 mil.
- **O que explode primeiro é o tráfego do site.** Vercel Pro inclui 1 TB; o excedente vai de US$ 0,15 a 0,35 por GB. Usei 0,35 porque não achei o preço de São Paulo. Servir os arquivos pela Cloudflare Pages, sem cobrança de tráfego segundo guias, tiraria quase todos os 525. Mudar o endereço do jogo exige o cuidado 1 do resumo.
- **O Vercel grátis é só para uso não comercial.** Ganhou dinheiro com o jogo, passa a US$ 20 em qualquer tamanho.
- **Dia de lançamento não é mês médio.** Um vídeo que dá certo pode juntar tudo em um dia: e-mail e salas são os primeiros a faltar.
- Com 100 mil no caso folgado, as salas passam do limite de 240: soma-se o trabalho de várias máquinas.
- **Teste fechado, sem público:** dá para começar com zero, no plano grátis, aceitando ficar sem cópia diária.

### Quanto confiar nos preços
| Preço | De onde veio |
|---|---|
| Supabase | documentação oficial, lida em 28/12/2026 |
| Limites do Turnstile | página oficial, por resumo de busca |
| Versão do Capacitor | registro oficial de pacotes |
| Colyseus Cloud | busca que cita a página oficial |
| Vercel, Vultr, Apple, Google | sites de terceiros |
| **Brevo** | terceiros que **discordam**: 100 mil e-mails vão de US$ 65 a 82; usei o maior. Para 300 mil não achei preço |

As páginas de preço não abrem neste ambiente. **Conferir cada uma antes de pagar.**

## Decisões do Thales
**Respondido em 27/12/2026:** responsável é pessoa física durante os testes, avaliando empresa antes do lançamento comercial; nenhuma despesa nova agora, e US$ 50 por mês é só o teto futuro; a v0.31.0 é caminhos alternativos e fragmentos; Android e iPhone vão numa branch separada, quando ele estiver no computador; a interação social começa sem chat aberto, com salas privadas, e as exigências legais são avaliadas antes do lançamento público. **Em aberto:** itens 2, 4 e 5.

1. **Responsável:** pessoa física ou empresa? Vale para a política, as lojas e o Google (conta de empresa não precisa dos 12 testadores).
2. **Idade mínima** para ter conta. Decidir com o advogado.
3. **Teto de gasto mensal.** Sugiro US$ 50 no começo.
4. **Domínio:** comprar um já para o e-mail? Sugiro que sim, sem mudar o endereço do jogo ainda.
5. **Quem modera** quando ele não puder?
6. **O que é a v0.31.0?** No roadmap, caminhos alternativos. O plano dele para quarta é multiplayer em família e começar o aplicativo. Sugiro testar o multiplayer, provar o Android numa branch e só então abrir a v0.31.0 como caminhos alternativos: eles mudam o formato da pista e merecem uma etapa só deles.

## Fontes
[Supabase: planos](https://supabase.com/docs/guides/platform/billing-on-supabase), [servidores](https://supabase.com/docs/guides/platform/compute-and-disk), [teto de gasto](https://supabase.com/docs/guides/platform/cost-control), [PITR](https://supabase.com/docs/guides/platform/manage-your-usage/point-in-time-recovery), [produção](https://supabase.com/docs/guides/deployment/going-into-prod) · [Turnstile](https://developers.cloudflare.com/turnstile/plans/) · [Colyseus](https://colyseus.io/pricing/) · Brevo: [1](https://yamm.com/blog/brevo-pricing/), [2](https://www.layer3labs.io/guides/brevo-pricing), [3](https://lumail.io/pricing-guides/brevo) · Vercel: [1](https://flexprice.io/blog/vercel-pricing-breakdown), [2](https://makerkit.dev/blog/tutorials/vercel-cost) · [Cloudflare Pages](https://nayankyada.com/blog/cloudflare-pages-pricing-2026-free-tier-limits-workers-costs-when-to-upgrade) · [Capacitor: armazenamento](https://capacitorjs.com/docs/guides/storage) · [Regras da Apple](https://developer.apple.com/app-store/review/guidelines/) · [Taxas das lojas](https://splitmetrics.com/blog/google-play-apple-app-store-fees/) · [Google: 12 testadores](https://appinstitute.com/google-play-closed-testing-12-testers/) · ECA Digital: [ANPD](http://www.gov.br/anpd/pt-br/assuntos/eca-digital/perguntas_respostas_eca_digital_30072026.pdf/@@display-file/file), [Conjur](https://www.conjur.com.br/2025-out-22/impactos-do-eca-digital-no-segmento-de-jogos-eletronicos/), [texto da lei](https://jurishand.com/lei-15211-de-17-setembro-2025) · [Transferência internacional, ANPD](https://www.gov.br/anpd/pt-br/acesso-a-informacao/institucional/atos-normativos/regulamentacoes_anpd/resolucao-cd-anpd-no-19-de-23-de-agosto-de-2024)
