# Compatibilidade de replays, fantasmas e desafios

Uma gravação guarda os gestos, não o vídeo. Ela sai igual enquanto a física e a pista forem as mesmas. Detalhes do formato: [`etapa-25-replays-e-fantasmas.md`](etapa-25-replays-e-fantasmas.md).

## Situação na v0.28.3
| | Valor | Desde |
|---|---|---|
| Física (`FISICA`) | 1 | v0.25.0 |
| Física das pistas com papel rasgado (`REGRA_PAPEL`) | 2 | v0.28.3 |
| Formato da gravação | 1 | v0.25.0 |
| Formato do desafio por link | 1 | v0.25.1 |
| Sem fim clássico e Corrida do Dia | edição 1, congelada | v0.17.0 |
| Sem Última Página 2.0 | edição 2, congelada | v0.27.0 |
| Sem Última Página de agora | edição 3: pistas da 2, papel com a regra 2 | v0.28.3 |

**Toda gravação e todo desafio feitos desde a v0.25.0 continuam valendo.** A v0.27.1 mexeu só na câmera e na pose do boneco. Na v0.28.3, corridas antigas em papel rasgado são refeitas com a regra 1. Quem assistir a uma corrida antiga vê a mesma corrida com o enquadramento novo.

## O que quebra e o que não quebra
| Mudança | Assistir | Disputar | O que fazer |
|---|---|---|---|
| câmera, desenho, som, telas | igual | sim | nada |
| física, borracha, Flow ou pontos | simplificado, pela trilha | não | subir `FISICA`, com autorização |
| percurso de uma fase | não, e a lista explica | não | evitar; fase nova ganha ID novo |
| gerador do sem fim | igual | sim | criar uma edição nova, nunca mudar a 1 ou a 2 |

Marcas anteriores à v0.25 não têm fantasma: nunca foram gravadas. Nenhuma atualização apaga gravação.

## Como é conferido
`npm test` refaz corridas de referência e compara com `tools/fisica.json`. Se acusar, quase sempre é a mudança que está errada: não regrave o arquivo. `npm run navegador` abre um jogo salvo de versões antigas e repete as corridas.

**Não testado:** iPhone de verdade e Firefox.
