# Etapa 20 — Grafite, XP, níveis e Meu Caderno (v0.20.0)

## Onde está cada coisa
| Arquivo | O que faz |
|---|---|
| `src/economia/tabela.ts` | Todos os valores: Grafite, XP, bônus, limites, preços imaginários |
| `src/economia/carteira.ts` | Único lugar que muda saldo e XP. Histórico, chaves pagas, compra e reembolso (prontos, sem uso) |
| `src/economia/ganhos.ts` | Quanto uma corrida rende |
| `src/economia/devidos.ts` | O que o jogo salvo prova e ainda não foi pago; acerto de contas retroativo |
| `src/economia/niveis.ts` | Curva até o 100 e os doze títulos |
| `src/economia/itens.ts` | Contrato dos itens da etapa 21. Nenhum item cadastrado |
| `src/paga.ts` | Liga a economia ao jogo salvo e ao fim da corrida |
| `src/meu-caderno.ts` | Perfil: ficha, extrato e títulos. Só baixa quando alguém abre |

`npm run economia [amostras]` refaz as simulações. `npm test` cobre a carteira e os abusos.

## Regras
- Uma recompensa tem uma chave (`fase/…`, `estrela/…/2`, `figurinha/…`, `diario/data/nível/…`). Chave paga não paga de novo.
- No fim da corrida, marcas, desafios, figurinhas e Grafite entram na mesma gravação: ou fica tudo, ou nada.
- O histórico guarda 60 lançamentos. Os mais velhos viram uma soma por origem.
- Quem abre um jogo antigo recebe uma vez só, por jogo salvo, com resumo. Jogou depois numa versão anterior? Só a diferença é paga.
- Nível, título e Grafite não chegam à física, à borracha nem à pontuação. Um teste confere que o motor não importa nada da economia.

## Valores: o que mudou em relação à tabela pedida
| Atividade | Pedido | Ficou | Por quê |
|---|---|---|---|
| Figurinha comum / incomum / rara / épica / lendária | 10 / – / 30 / 75 / 150 | 5 / 10 / 15 / 40 / 100 | São 205, e na simulação dezenas saem na primeira meia hora: com os valores pedidos, 10 minutos já rendiam de 1.200 a 4.300 de Grafite |
| Eventos | variável | 30 / 60 / 120 | Entre o diário e o semanal |
| Desafio próprio de cada fase | não havia | 10 | São 45, uma vez cada |
| Repetir a mesma fase no mesmo dia | 10 | 10 até a 5ª vez, 60% até a 10ª, depois 40% | Só para fase já vencida. XP não diminui |
| Recorde no modo sem fim | 20 | 20 se subir 10%; 10 se subir 3%; 2 abaixo disso | Subir a marca de um em um metro não compensa |

O resto ficou como pedido. Bônus: de 0 a 22 por fase; até o triplo nas corridas sem fim muito longas.
Corrida de verdade: 120 m, 5 manobras certas e 12 s. Os primeiros 100 m não pagam.

## Simulação
14.280 corridas jogadas sem tela, com a física do jogo, em quatro perfis. As “vidas” sorteiam dessas corridas. São robôs: os perfis são hipótese, não medida de pessoas.

Dia em que chega ao nível (jogando todo dia):
| | 10 | 25 | 50 | 75 | 100 |
|---|---|---|---|---|---|
| Iniciante, 10 min | 3 | 24 | 112 | 259 | 457 |
| Iniciante, 30 min | 2 | 11 | 49 | 110 | 197 |
| Iniciante, 60 min | 1 | 6 | 27 | 61 | 108 |
| Casual, 10 min | 2 | 12 | 58 | 136 | 242 |
| Casual, 30 min | 1 | 6 | 26 | 61 | 110 |
| Casual, 60 min | 1 | 4 | 15 | 35 | 62 |
| Experiente, 60 min | 1 | 2 | 10 | 23 | 41 |

Nível 100: de 38 a 109 horas de jogo, conforme a habilidade.

Grafite e dia em que junta cada preço:
| | 1º dia | 7 dias | 30 dias | 300 | 1.000 | 3.000 | 8.000 | 12.000 |
|---|---|---|---|---|---|---|---|---|
| Iniciante, 10 min | 634 | 3.668 | 9.366 | 1º | 2º | 5º | 22º | 44º |
| Casual, 10 min | 1.055 | 5.483 | 14.665 | 1º | 1º | 3º | 13º | 22º |
| Casual, 30 min | 2.319 | 8.276 | 24.003 | 1º | 1º | 2º | 7º | 13º |
| Casual, 60 min | 4.096 | 11.534 | 35.120 | 1º | 1º | 1º | 4º | 8º |
| Experiente, 60 min | 4.928 | 14.483 | 44.995 | 1º | 1º | 1º | 3º | 5º |

Grafite por hora repetindo uma coisa só, sem prêmios únicos:
| | Iniciante | Casual | Experiente |
|---|---|---|---|
| Modo sem fim | 445 | 754 | 943 |
| Campanha variada | 356 | 737 | 1.276 |
| Só a fase 1-1 | 159 | 330 | 518 |
| Só a fase 2-1, a mais curta | 289 | 471 | 646 |
| Encerrar sempre aos 450 m | 393 | 601 | 826 |
| Encerrar aos 150 m | 100 | 111 | 120 |
| Largar antes dos 120 m | 0 | 0 | 0 |

## Limites conhecidos
- **O localStorage não protege nada.** Quem sabe mexer no navegador edita o próprio saldo. Isso serve para uma economia só de aparência. Não serve para ranking com prêmio nem para dinheiro de verdade: antes disso, saldo, compras e data precisam morar num servidor.
- Adiantar o relógio antecipa prêmios diários; quando os dias chegam, já estão pagos. Quem nunca voltar o relógio segue adiantado, mas precisa jogar cada dia.
- Risco de inflação: depois do primeiro mês, um casual de 30 minutos junta cerca de 600 por dia, para sempre. Sem itens novos na loja, o saldo só cresce.

## Para a etapa 21 (só planejamento; nada disto está no jogo)
Valores atuais mantidos até haver partidas reais. Preços sugeridos por Thales em 25/12/2026, com o dia em que cada jogador simulado junta o valor sem gastar nada antes:

| Raridade | Preço | Iniciante 10 min | Casual 10 min | Casual 30 min | Casual 60 min |
|---|---|---|---|---|---|
| Comum | 300–600 | 1º | 1º | 1º | 1º |
| Incomum | 800–1.500 | 1º–3º | 1º | 1º | 1º |
| Rara | 2.000–3.500 | 5º–8º | 2º–4º | 1º–2º | 1º |
| Épica | 5.000–8.000 | 13º–24º | 6º–13º | 3º–7º | 2º–4º |
| Lendária | 12.000–20.000 | 45º–81º | 22º–46º | 13º–25º | 8º–15º |
| Exclusiva | conquistas e eventos | – | – | – | – |

Ideias a planejar: coleções de personagens, efeitos e acessórios sazonais, para dar uso ao Grafite acumulado.
Antes do lançamento comercial: levar carteira, compras e data para um servidor seguro.
