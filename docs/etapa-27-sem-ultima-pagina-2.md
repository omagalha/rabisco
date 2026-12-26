# Etapa 27: Sem Última Página 2.0 (v0.27.0)

A corrida sem fim virou uma viagem pelos sete cadernos. O gerador antigo continua no jogo, intacto.

## 1. Edições
| | Edição 1, clássico | Edição 2 |
| --- | --- | --- |
| Arquivo | `infinito/gerador.ts` | `infinito/gerador2.ts`, `catalogo2.ts` |
| Pista gravada como | `s1:semente` | `s2:semente` |
| Quem usa | gravações e desafios antigos, Corrida do Dia | toda corrida nova |

A edição sai do próprio texto da pista (`edicoes.ts`). Replay, "repetir a pista" e desafio usam o gerador da edição em que nasceram.
**Depois de publicada em produção, a edição 2 não pode mais mudar de pista:** `npm test` compara com `tools/fisica.json`. Mudou o gerador, crie a edição 3.

## 2. Como a pista é montada
- **Capítulos:** cada um é um caderno (papel, som, recados e peças da casa). Mediana de 357 m. Os sete aparecem até uns 1,6 km. Depois, os três últimos só voltam depois de outros dois, com o outro papel do caderno.
- **Estreias:** cada peça aparece primeiro sozinha, com pista de sobra e aviso, no caderno dela ou numa distância limite. Mediana: mola 561 m, lápis 664, dobra 771, descida 872, grampo 1.015, papel rasgado 1.020, fresta 1,3 km, Supercorrida 1,6 km, chaminé 1,9 km.
- **Ondas:** aquecimento, desafios, ponto alto, respiro. A cada quilômetro, mais ou menos, uma *vista*: folha comprida e livre.
- **Supercorrida:** é sempre o ponto alto de uma onda, seguida de vista. Uma a cada 1,6 km (nunca menos de 800 m).
- **Virada de página:** só dentro de papel livre, com ele correndo no chão. Em 10.018 viradas, nenhuma durante manobra, e pelo menos 1,62 s até a próxima peça.
- **Quanto mais longe,** mais os cadernos misturam peças uns dos outros.

## 3. Embalo de descidas seguidas (achado na física)
Na física de hoje (`FISICA 1`), se ele entra numa rampa ainda com sobra da anterior, a conta recomeça do alto da **primeira** rampa: a velocidade dá um salto na entrada (por exemplo, de 470 para 700).
Acontece na campanha também: 11 vezes num percurso perfeito, em 6 fases do Caderno 7 (01, 05, 07, 08, 09 e 10). Nenhuma fica impossível, e as fases foram equilibradas assim.
**Nada foi mudado na física.** O gerador prevê essa velocidade (`altitude`, `gasta`, `pico`), abre mais espaço depois dela e recusa trechos que passariam de 1.040 (na campanha o pico é 1.015).
**Na v0.27.1 o Thales decidiu que essa aceleração é intencional: não corrigir** (`docs/mecanicas.md`). Para registro, mudar exigiria `FISICA 2`: replays e desafios da versão anterior que passam por essas rampas deixariam de bater, e o Caderno 7 teria de ser medido de novo.

## 4. Recordes e temporadas
- `save.semFim`: recordes clássicos. Não mudam mais. Repetir uma pista clássica só soma partidas e metros.
- `save.semFimT.temporadas[id]`: marcas por temporada. Hoje existe uma, aberta: `livre-2`.
- Figurinhas, desafios, economia e Meu Caderno leem os dois juntos (`tudoSemFim`): melhor de um lado, soma do outro. Nenhuma condição mudou.
- A estante protege o melhor de cada edição.

**Pronto para um ranking futuro:** cada recorde guarda uma prova (valor, pista, versão da física, data e o id da gravação). Um servidor refaz a corrida e só então aceita a marca. Temporada nova é uma linha em `TEMPORADAS`, com datas e edição. Nada foi enviado a lugar nenhum: não há servidor.

## 5. Desenho sem engasgo
Os cenários são gravados como lista de comandos e pintados aos poucos (cerca de 2 ms por quadro) enquanto se corre no caderno anterior. No máximo três na memória. O resultado é igual pixel por pixel ao desenho de uma vez.

## 6. Medições
**Simulação, robô perfeito** (sementes novas, gerador final): 1.400 pistas, 5.600 corridas, 0 passagens impossíveis.
**Longa duração, simulada:** 15, 30, 60 e 180 minutos (79,7 km), 0 erros, no máximo 22 obstáculos e 17 pisos na memória.
**Perfis simulados, 100 corridas cada, distância mediana:**

| Perfil | Clássico | 2.0 | Cadernos vistos |
| --- | --- | --- | --- |
| Iniciante | 322 m | 329 m | 2 |
| Distraído | 479 m | 504 m | 3 |
| Casual | 1.145 m | 1.100 m | 5 |
| Intermediário | 8.999 m | 3.717 m | 7 |
| Experiente | 12.874 m | 13.121 m | 7 |
| Especialista | 13.019 m | 13.266 m | 7 |

O Intermediário cai antes porque descida, grampo e dobra não têm beirada para se segurar: errar ali é o fim. São 52% das derrotas dele.

**Navegador em tempo real, processador 4× mais lento, sem placa de vídeo** (trabalho do jogo por quadro, mediana / 95%): v0.26.1 3,7 / 7,0 ms; v0.27.0 4,5 / 10,7 ms no nível médio. Nos outros níveis a diferença é de 0,1 a 0,2 ms na mediana.
**Nada mudou fora do modo:** 6.750 corridas nas 45 fases, 200 datas da Corrida do Dia e 240 corridas clássicas com resultado idêntico ao da v0.26.1.

## 7. Ferramentas
`npm run infinito2 -- trechos | robo | perfis | variedade | viradas | longo | pista <semente>` e a bancada `?dev=infinito` (marque "clássico" para a edição 1).
