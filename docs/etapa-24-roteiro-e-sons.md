# Etapa 24: falas e sons para produção

## Sem dublagem

Decisão de Thales (25/12/2026): ninguém é dublado. A história se conta com balões, expressão corporal, mensagens à mão e pequenos sons característicos.

## Personagens

| Quem | Jeito | Som característico (ainda por fazer) |
|---|---|---|
| Rabisco | não fala. Responde com o corpo: olha as mãos, recua, pula | respiração e passos |
| O Desenhista | nunca aparece. Só mãos, instrumentos e letra | o lápis riscando |
| A borracha | cumpre uma função. Para, inclina, bate, desiste | atrito de borracha no papel |
| Pingo | curioso, engraçado, medroso, nessa ordem | pingos agudos e curtos, que tremem quando ele se assusta |
| Dobra | calmo, criativo, engenhoso | um estalo leve de papel, sem pressa |
| Narração | curta e seca | a pena no papel (`dialogue_ink`) |

## Falas, na ordem

| Cena | Quem | Texto |
|---|---|---|
| Prólogo | bilhete do Desenhista | Isso não deveria acontecer. |
| Título | narração | Ele era apenas um desenho. / Até decidir que não queria ser apagado. |
| Antes da 1-3 | narração | Outros desenhos começaram aqui. / Nenhum passou da margem. |
| Fase 1-4 | recado | Volte para onde foi desenhado. |
| Depois da 1-5 | narração | A página termina. O traço continua. |
| Antes da 2-1 | narração | Alguém já tinha desenhado este salto. |
| Fase 2-2 | recado | Esse traço não estava previsto. |
| Antes da 2-4 | anotação, depois narração | Desvio detectado. / O desvio também estava no papel. |
| Depois da 2-5 | narração | Do outro lado da dobra, alguém cochicha. (na cena: psiu!) |
| Antes da 3-2 | Pingo | Espera… você também consegue sair do lugar? |
| | Rabisco | (olha as mãos, dá dois pulinhos) |
| | Pingo | Então continua correndo. Antes que ele perceba. |
| Fase 3-4 | recado | Ainda posso corrigir isso. |
| Depois da 3-5 | Pingo, depois narração | Pode ir. Eu vigio daqui. Bem daqui. Atrás do quadro. / Entre os quadros, outros olhos se abriram. |
| Antes da 4-2 | Dobra | Uma página não precisa terminar na margem. / Às vezes, basta dobrá-la. |
| Fase 4-4 | recado | Todo desenho tem um destino. |
| Depois da 4-5 | Dobra, depois narração | Não olhe o vão. Olhe a outra folha. / Dobra ficou na margem, vendo o avião diminuir. |
| Antes da 5-1 | narração | Aqui, ela passou muitas vezes. |
| Antes da 5-3 | aviso antigo, depois narração | NÃO APAGAR. / Alguém pediu antes dele. |
| Fase 5-4 | recado | O seu não deveria ser correr. |
| Depois da 5-5 | narração | Ainda existem páginas que ninguém abriu. |

## Sons para o Muse

WAV, mono, 48 kHz, sem silêncio no começo. Todos têm um provisório por código.

| Arquivo | Duração | Como deve soar |
|---|---|---|
| pencil_creation.wav | 1,2 s | grafite firme em papel, idas e voltas curtas. Toca três vezes seguidas |
| rabisco_awakening.wav | 0,9 s | um sopro e duas ou três notas pequenas, de espanto |
| drawer_presence.wav | 1,8 s | grave quase inaudível; uma cadeira ou manga roçando a mesa. Suspense, sem susto |
| eraser_reveal.wav | 1,2 s | algo pesado pousando no papel, com borracha arrastando no fim |
| dialogue_ink.wav | 0,04 s | um toque seco de pena. Repete muito: bem discreto |
| mystery_discovery.wav | 1,1 s | três notas que não se resolvem |
| chapter_reveal.wav | 1,1 s | folha grande virando e um acorde curto |
| story_transition.wav | 0,7 s | sopro de papel passando |

Chegou um arquivo? Coloque em `public/sfx/` e escreva o nome em `HISTORIA_PRONTOS`, em `src/audio.ts`.
