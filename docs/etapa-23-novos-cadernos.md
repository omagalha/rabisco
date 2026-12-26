# Etapa 23 — Novos cadernos, obstáculos e Supercorrida (v0.23.0)

A campanha vai de 15 para 25 fases: Caderno 4, **Dobras e Cortes**, e Caderno 5, **Página Rasgada**. A Supercorrida entra oficialmente. Nada das 15 fases antigas mudou.

## As dez fases

| Fase | O que ela traz | Precipícios | Momento |
|---|---|---|---|
| 4-1 A Primeira Dobra | Rampas e molas; dobra → Dash Vault → régua | – | três impulsos seguidos e a descida inteira |
| 4-2 Ganhe Impulso | Apresenta a Supercorrida, com aviso escrito e vão de 7 m | 3 (420, 500, 560) | o primeiro precipício |
| 4-3 Entre Recortes | Réguas móveis, lápis e ilhas de precisão | – | ilha, régua, ilha |
| 4-4 Mais Alto que o Papel | Andares; mola → Wall Run → Precision Jump | 2 (um para cima, um para baixo) | o salto descendente com rolamento |
| 4-5 Além da Dobra | Tudo o que o caderno ensinou | 2 | a margem e o avião |
| 5-1 Papel Frágil | Chão que cede; lápis → salto → plataforma frágil | – | três folhas seguidas |
| 5-2 Sem Chão | 19 buracos, ilhas e beiradas | 1 (600) | o rasgo que atravessa a folha |
| 5-3 A Borracha Não Perdoa | Ela começa e continua perto | 1 (560) | a pista que abre distância |
| 5-4 Corra ou Caia | Os três tipos de precipício; parede → corrida curta → descida | 4 (até 640) | o maior precipício do jogo |
| 5-5 O Último Traço | Todas as peças; folhas que caem em sequência; papel rasgado → precipício | 2 | a página inteira cede |

Sete das dez fases têm Supercorrida. Todo precipício passa com 3,6 gestos por segundo e quase 1 s de demora para começar, em três estágios do Flow: há um teste para isso.

## Decisões

- **"45 estrelas" continua sendo 45.** As figurinhas que falam em três primeiros cadernos, 15 fases ou 45 contam só as fases originais. As que dizem apenas "na campanha" ou "fases diferentes" (5, 15 e 30 estrelas; 10 e 25 desafios…) aceitam também as fases novas: ficaram mais fáceis, nunca mais difíceis.
- **Fases novas valem para as figurinhas de parkour, Flow e borracha** e pagam Grafite e XP pela tabela de sempre. Cada prêmio tem a própria chave, então nada paga duas vezes.
- **O caderno 4 abre para quem já terminou o 3**, sem migração: o desbloqueio é calculado, não salvo.
- **As fases de Supercorrida ficaram com folga de propósito.** O jogador simulado troca de gesto melhor do que uma pessoa. Prefiro apertar depois de ver gente jogando.
- **Dois papéis por caderno**, com o mesmo desenho e outras cores. A virada de página muda o clima sem dobrar o que se baixa.

## Números

Simulação com a física de verdade, 200 corridas por linha. **São jogadores simulados, não pessoas.** Reação p10: em 90% dos obstáculos há pelo menos esse tempo entre enxergar um como o próximo e chegar nele. Folga mínima: a menor distância da borracha, na corrida típica que terminou. Refaça com `npm run expansao`.

| Fase | Perfil | Conclui | Vão/papel | Borracha | Erros | Sem erro | 3 estrelas | Reação p10 | Gestos | Beirada | Folga mín. | Tempo |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 4-1 A Primeira Dobra | Iniciante |  46% |  32% |  23% | 1.9 |   6% |   0% | 1.02 s | 25 | 0.1 | 2.0 m | 53 s |
| 4-1 A Primeira Dobra | Casual |  83% |  13% |   4% | 1.0 |  30% |   1% | 0.97 s | 26 | 0.1 | 3.5 m | 50 s |
| 4-1 A Primeira Dobra | Intermediário |  96% |   4% |   0% | 0.3 |  71% |  43% | 0.88 s | 26 | 0.0 | 5.2 m | 48 s |
| 4-1 A Primeira Dobra | Experiente |  99% |   1% |   0% | 0.1 |  93% |  93% | 0.87 s | 26 | 0.0 | 5.2 m | 48 s |
| 4-2 Ganhe Impulso | Iniciante |  61% |  19% |  20% | 1.8 |  11% |   0% | 1.28 s | 42 | 0.3 | 0.7 m | 56 s |
| 4-2 Ganhe Impulso | Casual |  96% |   2% |   3% | 0.8 |  44% |   4% | 1.24 s | 47 | 0.1 | 2.3 m | 51 s |
| 4-2 Ganhe Impulso | Intermediário |  99% |   1% |   1% | 0.2 |  80% |  40% | 1.09 s | 53 | 0.0 | 2.6 m | 49 s |
| 4-2 Ganhe Impulso | Experiente | 100% |   0% |   0% | 0.0 |  97% |  94% | 1.09 s | 57 | 0.0 | 2.7 m | 48 s |
| 4-3 Entre Recortes | Iniciante |  25% |  28% |  48% | 2.5 |   1% |   0% | 0.58 s | 31 | 0.2 | 1.8 m | 55 s |
| 4-3 Entre Recortes | Casual |  78% |   7% |  16% | 1.6 |  18% |   1% | 0.55 s | 31 | 0.2 | 2.2 m | 52 s |
| 4-3 Entre Recortes | Intermediário |  98% |   1% |   2% | 0.5 |  57% |  21% | 0.50 s | 32 | 0.1 | 4.9 m | 48 s |
| 4-3 Entre Recortes | Experiente | 100% |   0% |   0% | 0.1 |  91% |  90% | 0.50 s | 32 | 0.0 | 4.9 m | 48 s |
| 4-4 Mais Alto que o Papel | Iniciante |  54% |  19% |  28% | 2.1 |   4% |   0% | 0.97 s | 43 | 0.2 | 1.0 m | 59 s |
| 4-4 Mais Alto que o Papel | Casual |  91% |   6% |   4% | 0.9 |  39% |   3% | 0.92 s | 46 | 0.1 | 2.4 m | 55 s |
| 4-4 Mais Alto que o Papel | Intermediário |  99% |   1% |   1% | 0.4 |  65% |  35% | 0.90 s | 50 | 0.1 | 2.7 m | 52 s |
| 4-4 Mais Alto que o Papel | Experiente |  99% |   1% |   0% | 0.1 |  94% |  92% | 0.90 s | 53 | 0.0 | 2.8 m | 51 s |
| 4-5 Além da Dobra | Iniciante |  21% |  31% |  49% | 3.0 |   1% |   0% | 1.00 s | 55 | 0.4 | 0.7 m | 82 s |
| 4-5 Além da Dobra | Casual |  78% |  14% |   9% | 1.7 |  14% |   0% | 0.93 s | 59 | 0.1 | 2.1 m | 76 s |
| 4-5 Além da Dobra | Intermediário |  96% |   4% |   1% | 0.6 |  55% |  30% | 0.92 s | 63 | 0.1 | 2.7 m | 70 s |
| 4-5 Além da Dobra | Experiente |  99% |   1% |   0% | 0.1 |  87% |  87% | 0.91 s | 66 | 0.0 | 2.8 m | 70 s |
| 5-1 Papel Frágil | Iniciante |  24% |  61% |  16% | 2.3 |   3% |   0% | 1.09 s | 23 | 0.1 | 2.8 m | 55 s |
| 5-1 Papel Frágil | Casual |  64% |  32% |   5% | 1.4 |  28% |   1% | 0.97 s | 24 | 0.1 | 4.1 m | 52 s |
| 5-1 Papel Frágil | Intermediário |  93% |   7% |   1% | 0.4 |  71% |  33% | 0.92 s | 24 | 0.0 | 5.0 m | 51 s |
| 5-1 Papel Frágil | Experiente | 100% |   0% |   0% | 0.1 |  93% |  92% | 0.92 s | 24 | 0.0 | 5.0 m | 51 s |
| 5-2 Sem Chão | Iniciante |  17% |  52% |  31% | 2.0 |   1% |   0% | 0.79 s | 41 | 0.6 | 0.7 m | 68 s |
| 5-2 Sem Chão | Casual |  68% |  18% |  15% | 1.0 |  30% |   2% | 0.58 s | 42 | 0.4 | 2.3 m | 61 s |
| 5-2 Sem Chão | Intermediário |  96% |   3% |   2% | 0.4 |  70% |  44% | 0.58 s | 44 | 0.2 | 2.8 m | 58 s |
| 5-2 Sem Chão | Experiente | 100% |   0% |   1% | 0.1 |  91% |  89% | 0.58 s | 45 | 0.1 | 2.9 m | 58 s |
| 5-3 A Borracha Não Perdoa | Iniciante |  12% |  25% |  64% | 2.8 |   0% |   0% | 1.05 s | 43 | 0.2 | 0.7 m | 67 s |
| 5-3 A Borracha Não Perdoa | Casual |  67% |   9% |  25% | 1.7 |  13% |   0% | 0.93 s | 45 | 0.1 | 1.5 m | 63 s |
| 5-3 A Borracha Não Perdoa | Intermediário |  96% |   2% |   3% | 0.5 |  60% |  35% | 0.91 s | 48 | 0.1 | 2.5 m | 59 s |
| 5-3 A Borracha Não Perdoa | Experiente | 100% |   0% |   0% | 0.1 |  91% |  91% | 0.90 s | 49 | 0.0 | 2.6 m | 59 s |
| 5-4 Corra ou Caia | Iniciante |  18% |  32% |  51% | 3.3 |   0% |   0% | 1.08 s | 64 | 0.9 | 0.7 m | 82 s |
| 5-4 Corra ou Caia | Casual |  81% |  11% |   9% | 1.5 |  21% |   0% | 0.95 s | 69 | 0.2 | 2.1 m | 72 s |
| 5-4 Corra ou Caia | Intermediário |  97% |   3% |   1% | 0.5 |  59% |  31% | 0.93 s | 76 | 0.1 | 2.5 m | 67 s |
| 5-4 Corra ou Caia | Experiente |  99% |   2% |   0% | 0.1 |  93% |  92% | 0.92 s | 83 | 0.0 | 2.7 m | 66 s |
| 5-5 O Último Traço | Iniciante |   7% |  47% |  47% | 3.3 |   0% |   0% | 1.00 s | 62 | 0.3 | 0.7 m | 101 s |
| 5-5 O Último Traço | Casual |  60% |  23% |  18% | 2.2 |   8% |   0% | 0.92 s | 66 | 0.2 | 2.2 m | 89 s |
| 5-5 O Último Traço | Intermediário |  93% |   6% |   2% | 0.7 |  51% |  33% | 0.91 s | 70 | 0.1 | 2.6 m | 83 s |
| 5-5 O Último Traço | Experiente |  98% |   2% |   0% | 0.2 |  87% |  87% | 0.91 s | 74 | 0.0 | 2.7 m | 83 s |

A última estrela é possível em todas (o robô de tempo exato termina as dez sem erro e com três estrelas).

## Como abrir mais um caderno

1. **Tema**: uma linha em `conteudo/temas.ts` e outra, no mesmo índice, em `THEMES` (`render.ts`). Família `f`: 3 papel dobrado, 4 papel velho; as duas usam a trama pronta de `trama()`.
2. **Cena**: um arquivo em `src/cenas/` que exporta `CENA` com três camadas, `estilo` (virada, chegada, além, impacto, borracha, rastro) e, se quiser, `viva` para o que se mexe no fundo. Cadastre em `CENAS` e em `ESTILO_DO_TEMA` (`cenario.ts`). Só baixa quando uma corrida usa.
3. **Fases**: uma pasta `conteudo/caderno-N/` com cinco arquivos e o `index.ts`; uma linha em `MUNDOS`. Economia, estante e desbloqueio leem dali.
4. **Desenhos**: capa, mapa (`LUGARES`, `MAPAS`), carimbo (`seloDe`) e cena final em `desenhos.ts`; a classe `.mN` em `style.css`.
5. **Conferir**: `npm run validar`, `npm run expansao`, `npm test`.

Regras de percurso: 200 de chão firme depois de `]`; 200 livres antes de `s`, `a` ou `c` (400 depois de queda); 760 depois. Condições novas para estrelas e desafios: `travessias`, `travessias-perfeitas`, `impulso-maximo`, `rolamentos`, `rasgos`.

## Gerador: preparado, desligado

`src/infinito/expansao.ts` traz 18 trechos novos (9 de Supercorrida, 9 de papel frágil e combinações) e os quatro papéis. Só entram com `{ novos: true }`, que apenas a bancada `?dev=infinito` usa. Um precipício só aparece depois de 700 m e a 700 m ou mais do anterior. Para ligar é preciso subir `VERSAO` (e `EDICAO`, na Corrida do Dia), porque as pistas passam a ser outras.

Provas: 400 sementes de 5 km e 730 Corridas do Dia idênticas às da v0.22.0; 450 km de pistas experimentais percorridos pelo robô sem erro.

## Conquistas

As 12 deste pacote entraram na v0.23.1. Veja `etapa-23-1-colecao.md`.

## Sons para o Muse

Hoje são feitos por código ou reaproveitados. Chegou o arquivo? Ponha em `public/sfx` e escreva o nome em `MUNDOS_PRONTOS` (`audio.ts`). Os sete da Supercorrida continuam na lista da etapa 22.

| Arquivo | Duração | Para quê |
|---|---|---|
| `virada_dobra.wav` | 0,4–0,6 s | virar a página no Caderno 4: papel dobrando e dois cortes de tesoura |
| `impacto_dobra.wav` | 0,10–0,15 s | acerto perfeito no Caderno 4: vinco seco, agudo |
| `fim_dobras.wav` | 2,6 s | fim do Caderno 4: três dobras em 0,2 s, 0,6 s e 1,0 s, decolagem em 1,4 s, carimbo em 2,2 s |
| `virada_rasgo.wav` | 0,5–0,7 s | virar a página no Caderno 5: rasgo comprido com peso |
| `impacto_rasgo.wav` | 0,12–0,18 s | acerto perfeito no Caderno 5: estalo grave de papel velho |
| `fim_rasgada.wav` | 3 s | fim do Caderno 5: a página cede de 0,3 s a 2 s, silêncio, carimbo em 2,4 s |

## Bancada

`?cadernos` no endereço abre os cinco cadernos para teste, numa cópia dos jogos salvos. O jogo de verdade não muda, e nada do que se ganha ali volta para ele.

## Limitações

- Não foi testado em iPhone nem em Safari de verdade; o desempenho foi medido em computador sem placa de vídeo. Ali, as fases novas custaram de 26% menos a 31% mais por quadro do que a fase 3-4, conforme a fase, os gráficos e os cosméticos.
- Os sons próprios dos dois cadernos são provisórios.
- As dez fases têm uma pista cada, sempre igual, como as anteriores.
- Conseguir "Atravesse no impulso máximo" pede por volta de 5,5 gestos por segundo.

## Atualização da v0.26

- Um caderno pode ter dez fases: use `dez('caderno-N')` em `MUNDOS`. O mapa ganha uma segunda folha; as posições dela ficam em `LUGARES_B` e os desenhos em `vb` (src/desenhos.ts).
- A estante mostra quatro cadernos por prateleira (`POR_PRATELEIRA`, src/ui.ts).
- `estilo` vai até 6. Ao criar outro, acrescente a cor do farelo em `FARELO` (src/game.ts), a tira dos bilhetes em `bilhete` (src/render.ts), os sons em src/audio.ts e a família do papel em `trama` (src/render.ts).
