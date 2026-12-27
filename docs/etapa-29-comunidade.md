# v0.29.0: Comunidade (perfil, cartão e rankings)

Em prévia, só no `rabisco-dev`. **Rankings públicos de verdade ainda não devem abrir**: veja "O que ainda passa" e o checklist de `producao.md`.

## O que o jogador vê
Menu → **Comunidade**, com três abas. Ela só aparece onde a conta está ligada.
- **Rankings:** Sem fim, Semana, Do Dia e Fases; por distância, pontos, tempo ou precisão. Vinte por folha e "Você: 46º" embaixo.
- **Meu perfil:** o cartão de jogador, o que os outros veem, até três carimbos, compartilhar ou guardar a imagem (1080×1350), fechar o perfil.
- **Jogadores:** busca pelo começo do apelido (3 letras ou mais) ou pelo código inteiro.

Não há botão de amigos nem de multiplayer: a tela tem lugar para eles, mas nada de mentira.

**O perfil nasce fechado.** Fechado, a pessoa não aparece em busca nem ranking e nenhuma corrida dela sobe. Cada parte (nível, estrelas, figurinhas, recordes, entrada) pode ser escondida. Nunca saem: e-mail, número interno da conta, o jogo salvo. A data de entrada é só mês e ano.

**Conferido e informado.** Só os recordes são conferidos. Nível, estrelas, cadernos e carimbos são o que o aparelho diz, e a tela avisa isso ao mostrar outra pessoa.

## Como uma corrida entra
1. No sem fim, o servidor sorteia a pista (`largar`). A tela diz antes se a corrida vale. Recorde antigo ou importado não entra sozinho.
2. O jogador corre. **Nenhum pedido de rede durante a corrida.**
3. Só sobe a corrida que melhora uma marca. Sem internet, ela espera na fila (até 20) e sobe depois.
4. A função `corrida` descobre quem é pela sessão, recusa barato o que nem precisa simular e **refaz a corrida inteira** com o mesmo motor do jogo.
5. Bateu tudo: grava os números **do servidor**. Sinal estranho: fica em revisão, fora do ranking.

| Tentativa | O que acontece |
|---|---|
| Pontos, tempo, notas, erros ou distância trocados | `adulterada` |
| Semente escolhida pela pessoa | `sem_largada` |
| Terminou antes de dar tempo de correr | `rapido_demais` |
| Mesma corrida de novo, por qualquer conta | `corrida_repetida` |
| Cópia de outra pessoa com retoques (até 20 ms em média) | revisão |
| Gestos exatos demais (variação menor que 7 ms em 12 ou mais) | revisão |
| Mais gestos por segundo do que uma mão faz | `frequencia` |
| Outra física ou outra edição da pista | `versao` |
| Dia errado na Corrida do Dia (tolerância de fuso: 14 h) | `fora_do_dia` |
| Mais de 200 envios ou 300 largadas por dia, ou dois envios em 2 s | recusado até passar |

Tabelas separadas por pista e física: `infinito/s3/f2`, `dia/<pista>/f1`, `fase/<pista>/f<física>`. A semana vira na segunda, em Brasília. Empate: vale o segundo critério; se ainda empatar, quem fez primeiro.

**A distância é a do instante da queda.** Na tela de resultado o corpo ainda anda até 3 m depois de cair; o ranking não conta isso. Diferença de até 5 m entre os dois é aceita e vale a do servidor.

## O que ainda passa
- Um robô que jogue com variação parecida com a humana.
- Câmera lenta: a pessoa joga devagar e envia a gravação. O servidor só confere se passou tempo suficiente, não se passou tempo demais.
- Treinar a pista sorteada: ela vale por 24 h antes do envio.
- Copiar um desafio de amigo com retoques grandes. Ou sem retoque nenhum, se o amigo ainda não enviou a corrida dele: entra quem mandar primeiro.
- Várias contas da mesma pessoa.
- Nível, estrelas e carimbos do perfil, que são declarados.
- Corridas acima de 30 minutos não entram (é limite, não trapaça).

Por isso: nada de prêmio por posição enquanto o topo não for olhado por gente.

## Moderação
Só pelo painel do Supabase (SQL Editor), por enquanto:
```sql
select c.id, j.apelido, c.modo, c.metros, c.pontos, c.sinais from interno.corridas c join public.jogadores j on j.id = c.dono where c.situacao = 'revisao' order by c.id;
select interno.julga(123, 'valida');    -- aceita
select interno.julga(123, 'removida');  -- tira, e a marca anterior volta se a gravação ainda existir
```
Falta: denunciar perfil, trocar apelido ofensivo, bloquear conta.

## Custo
| | Medido no Supabase local |
|---|---|
| Conferir uma fase | 228 a 391 ms, ~420 letras |
| Conferir a Corrida do Dia | 176 a 291 ms, ~290 letras |
| Conferir 10 min de sem fim | 518 a 873 ms, ~1.450 letras |
| Conferir 29 min de sem fim | 845 a 1.180 ms, ~4.400 letras |
| Abrir uma folha, com 5 mil jogadores | mediana 8 ms, pior 18 ms |
| Banco com 5 mil jogadores | perfis ~1 MB, corridas ~1,8 MB, marcas ~6 MB |

No `rabisco-dev`, visto daqui: conferência de 1,1 a 3,0 s com a viagem, folha do ranking ~570 ms. O processador gastou de 99 a 260 ms por instância da função; o teto é de cerca de 2 s por pedido. A corrida mais longa testada lá tinha 11 minutos: a de 29 só foi medida no local.

Cada corrida enviada custa uma chamada de função; o plano grátis dá 500 mil por mês. Só sobe quem melhora marca, então cabem milhares de jogadores ativos.

## Peças
| Onde | O quê |
|---|---|
| `src/comunidade/valendo.ts` | largadas, fila e envio. Vai no pacote principal |
| `src/comunidade/index.ts`, `cartao.ts` | telas e desenho do cartão. Baixados só ao abrir (7 KB) |
| `servidor/conferente.ts` | refaz e julga. Usa o motor do jogo, sem cópia |
| `supabase/functions/corrida/` | a função. `motor.js` é gerado por `npm run conferente` |
| `supabase/migrations/20261227142731_comunidade.sql` | tabelas, portas e limites |

**Mudou física, fase ou gerador:** rode `npm run conferente` e publique a função de novo, antes da prévia. `npm test` acusa se `motor.js` ficou para trás. No servidor, a função importa o `motor.js` do GitHub preso a um commit; ao republicar, troque o commit no endereço.

## Testes
- `npm run comunidade` (Supabase local, contas de mentira): isolamento, fraudes, versões, limites, 5 mil jogadores, paginação e empates.
- `python3 tools/navegador/roda.py conta_comunidade`: telas, cartão, fila sem internet, troca de conta e cinco tamanhos de tela.
- `npm test`: corridas honestas refeitas (fases, Corrida do Dia e sem fim), fraudes e `motor.js` em dia.

Dois defeitos achados e corrigidos na etapa: corrida honesta recusada por 1 m de diferença medido depois da queda; e a tela prometia "vale para o ranking" quando o cenário da pista sorteada ainda não estava pronto e outra pista era usada.

# Projeto: temporadas competitivas
Só projeto; **nada feito, nenhum prêmio ligado**.
- **Duração:** um mês, do dia 1º ao último, em Brasília. A semana atual continua como tabela curta. Tecnicamente é mais um `periodo` nas marcas (`2027-M01`).
- **Pista:** a edição do sem fim fica congelada durante o mês. Mudou a física, abre temporada nova.
- **Classificação por faixa, não por número exato:** Rascunho, Traço, Contorno, Nanquim e Obra (os 5% do topo). Assim ninguém perde a faixa por uma posição, e o topo é pequeno o bastante para ser olhado antes de fechar.
- **Fecho:** três dias para conferir o topo; só então a classificação é guardada, sem mudar mais.
- **Prêmios:** título, figurinha sazonal e cosmético exclusivo, só aparência. Prêmio por participar, além dos de faixa. Figurinha nova só com autorização. Nunca Grafite antes de existir carteira no servidor.
- **Eventos:** uma pista especial por fim de semana, no formato da Corrida do Dia.
- **Antes de ligar:** moderação com responsável definido, aviso de regras, idade mínima e um mês de teste sem prêmio.
