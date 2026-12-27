# v0.28.3: papel rasgado, risco real

Em prévia. Física nova só onde há papel rasgado; o resto do jogo segue a física 1, sem mudança.

## A regra
- **Errou em cima do papel, ele rompe.** A folha estala por 0,14 s, abre embaixo do Rabisco e ele cai com os pedaços. Não há beirada nem segunda chance.
- BOM, ÓTIMO e PERFEITO valem como antes. Gesto a mais não é erro e nunca derruba.
- O rasgo ainda vem colado atrás dele, mas sozinho não derruba ninguém. Antes, em jogadas lentas, derrubava.
- Tropeçar no chão firme antes da folha não condena. O buraco que vem antes dela continua tendo beirada: é outro obstáculo.

## Como o jogador fica sabendo
Borda serrilhada, picote vermelho e etiqueta FRÁGIL na entrada, visível antes da folha; bilhete na primeira ("esta folha não aguenta um erro"); o papel range quando ele chega. Embaixo dos pés, as rachaduras crescem, a folha afunda de leve e as fibras balançam. É só desenho: não muda onde ele pisa. "Reduzir movimento" desliga o balanço.

## Onde existe
Fases 5-1, 5-3, 5-4, 5-5, 7-4 e 7-10, o teste do laboratório e trechos do Sem Última Página.

## Quanto ficou mais difícil
Medido com jogadores simulados, 200 corridas por perfil. Sem erro, todas se vencem nos cinco estágios de velocidade (30 de 30). `npm run papel` refaz a conta.

| Fase | Casual conclui | Intermediário conclui | Experiente conclui |
|---|---|---|---|
| 5-1 Papel Frágil | 67% → 47% | 91% → 83% | 100% → 99% |
| 5-3 A Borracha Não Perdoa | 72% → 69% | 96% → 94% | 100% → 100% |
| 5-4 Corra ou Caia | 83% → 80% | 98% → 96% | 100% → 100% |
| 5-5 O Último Traço | 61% → 48% | 95% → 85% | 99% → 98% |
| 7-4 Folhas Soltas | 60% → 45% | 89% → 80% | 99% → 98% |
| 7-10 Além das Margens | 67% → 62% | 89% → 87% | 99% → 99% |

Quem mais sente é o iniciante (5-1: 19% → 9%). Nada foi facilitado para compensar.

## Sem Última Página: edição 3
As pistas são as mesmas da edição 2, semente por semente; só a regra do papel muda. As edições 1 e 2 ficam congeladas e a Corrida do Dia continua na 1. Os recordes da 2.0 ficam guardados e visíveis; a tabela nova começa vazia. Distância mediana (150 corridas por perfil): iniciante 342 → 342 m, casual 1.153 → 1.088, intermediário 3.830 → 3.717.

## Compatibilidade
- A regra viaja com a pista: `regra` 1 (de sempre) ou 2. A corrida grava o número em `fisica`.
- Gravação antiga em fase com papel continua sendo assistida e examinada com a regra 1. Desafio antigo por link corre com a regra daquele dia; vale o duelo, não conta no progresso.
- Marcas, estrelas, vitórias e carteira ficam. Ao lado delas, `porRegra` guarda a marca de cada regra. A v0.27.1 abre o jogo salvo e não perde o campo.
- O treino usa a mesma regra e não dá prêmio nem marca.

## Arquivos
`src/regras.ts` (números e `regraDe`), `src/physics.ts` (`estala`, `rompe`), `src/game.ts`, `src/render.ts` (`papelNovo`), `src/infinito/edicoes.ts`, `src/progresso.ts`. Testes: `tools/testes.mjs`, `tools/navegador/papel_rasgado.py`.

## Limites
- Celular de verdade: não testado. As medidas usam jogadores simulados, não pessoas.
- Os dois sons (estalo e ruptura) são feitos por código, provisórios.
