# Etapa 24: O Primeiro Traço (v0.24.0)

A campanha ganhou história. Nenhuma fase mudou: as cenas passam entre uma corrida e outra, nunca durante.

## Cenas

| Cena | Quando passa sozinha | O que acontece |
|---|---|---|
| O Primeiro Traço | antes da 1-1, só para quem nunca correu | ele é desenhado, sai do lugar, a mão troca o lápis pela borracha |
| (percurso) | em seguida | 220 m: saltar, deslizar, um buraco, a borracha à vista |
| Rabisco (título) | ao terminar o percurso | o nome, as duas frases, e um toque começa a fase 1 |
| Tentativas | antes da 1-3 | desenhos que ninguém terminou |
| Além da folha | depois da 1-5 | a borracha para na beirada e olha |
| O projeto | antes da 2-1 | o salto dele já estava na planta |
| Desvio detectado | antes da 2-4 | a fuga sai da rota prevista, e o resto dela também já estava desenhado |
| Do outro lado | depois da 2-5 | a borracha bate na dobra; alguém diz "psiu!" |
| Uma gota no canto | antes da 3-2 | Pingo |
| Quem fica | depois da 3-5 | Pingo fica; outros olhos se abrem; alguém pega outro lápis |
| Basta dobrar | antes da 4-2, a estreia da Supercorrida | Dobra encosta as duas margens |
| Papel também voa | depois da 4-5 | a despedida no avião; a conclusão antiga vem em seguida, igual |
| O que sobrou | antes da 5-1 | a região apagada |
| Não apagar | antes da 5-3 | a borracha chega ao aviso, levanta e vai embora |
| Outras páginas | depois da 5-5 | os outros cadernos lá embaixo |

- Cada uma passa sozinha uma vez, só se a fase ainda não foi vencida. Pular conta como vista.
- Recados do Desenhista em lápis vermelho, no papel de cinco fases: 1-4, 2-2, 3-4, 4-4 e 5-4.
- As duas cenas da origem e o percurso usam a aparência clássica. Nas outras, ele veste a skin do jogador.

## Regras que valem sempre

- Cena e prólogo não rendem Grafite, XP, figurinha, recorde nem partida.
- No prólogo a borracha não alcança ninguém. Cair no buraco volta pouco antes dele.
- A vitória é salva antes da cena de fim de caderno.
- Se a cena não baixar em 2,6 s, a corrida começa sem ela, e ela fica para a próxima vez.
- Sem Última Página e Corrida do Dia nunca têm cena.
- O que está liberado é calculado pelo progresso, nunca gravado. O jogo salvo só ganha `historia: { vistas, lidas }`. A v0.23.1 abre esse jogo sem perder nada.

## Diário do Rabisco

Em Meu Caderno, aba Diário: Cenas, Personagens, Recados e Pistas. Mostra só o que foi liberado; do resto, nem nome nem quantidade. Quem já tem progresso encontra lá as cenas das fases vencidas. "Jogar o prólogo" refaz tudo, sem alterar o jogo salvo.

## Como incluir uma cena

1. Uma linha em `src/historia/roteiro.ts` (id, capítulo, antes ou depois de qual fase).
2. Os textos em `src/historia/textos.ts`. Outra língua é outra tabela com as mesmas chaves.
3. Os quadros em `src/historia/cenas/`, e o nome na lista de `src/historia/index.ts`.

Um quadro tem `dura`, `camera` (parada ou de um ponto a outro), `desenha(p, t)`, `fala`, `sons` e `entra` (papel, apaga, quadro, vira, corte). `npm test` confere se tudo se liga.

## Em aberto de propósito

Duas dúvidas são regra da história e não podem ser respondidas sem autorização de Thales: a identidade do Desenhista, e a possibilidade de a borracha obedecer a outra pessoa.

Quem é o Desenhista e o que ele quer; se a mão do lápis e a da borracha são da mesma pessoa; quem escreveu NÃO APAGAR; quem foi o primeiro apagado; de onde vem o Flow; o que corre no caderno lá embaixo.

## Limites

- No nível Baixo, o letreiro do título é desenhado em resolução menor e a 30 traços por segundo: 2,1 a 2,6 ms por quadro, contra 4,2 ms da corrida 3-4 no mesmo teste.
- Desempenho medido em navegador de computador, com desenho por software. Não testado em iPhone.
- Os oito sons são provisórios, feitos por código. Lista em `etapa-24-roteiro-e-sons.md`.
