# Etapa 18 — Álbum de conquistas

200 conquistas disponíveis e 5 reservadas (desafio diário). Base: os pacotes `RABISCO_Conquistas_v1` e `v2`; o motor, os IDs e quase todas as condições vieram de lá.

## Onde fica cada coisa

| Arquivo | O que faz |
|---|---|
| `src/conquistas/catalogo.ts`, `expansao.ts` | as 100 da v1 e as 100 da v2: texto, raridade, meta e condição |
| `src/conquistas/reservadas.ts` | as que dependem de algo que o jogo ainda não tem |
| `src/conquistas/motor.ts` | avalia, normaliza dados salvos, entrega cartões sem vazar segredo |
| `src/conquistas/provas.ts` | até onde ele correu sem errar e com um erro só |
| `src/premia.ts` | liga o motor ao jogo salvo |
| `src/avisos.ts` | fila de avisos depois da corrida |
| `src/album.ts`, `src/figurinhas.ts` | a tela e os desenhos. Baixam só quando usados |

O motor da corrida (física, pista, borracha, Flow, pontos) não mudou nenhuma linha.

## Como criar uma conquista

1. Uma linha no catálogo (ou uma lista nova somada em `TUDO`): ID permanente, nome, descrição, categoria, raridade, meta e `medir`.
2. Uma linha em `CENA`, em `figurinhas.ts`, com o mesmo ID.
3. `npm test` acusa ID, nome ou descrição repetidos, meta inválida, cena faltando ou igual a outra.
4. `npm run conquistas` joga de verdade e mostra se ela sai, para quem e em quanto tempo.

Se depender de algo que ainda não existe, preencha `reserva`: ela fica fora do álbum, do total e da avaliação.

## Quando a conta é feita

Uma vez no fim de cada corrida registrada e uma vez ao abrir um jogo salvo. Nunca durante a corrida. As 200 condições custam cerca de 0,1 ms no computador de teste.

Não valem: laboratório, `?dev`, `?test`, ensaios, demonstração e corrida largada no meio da campanha.

## O que foi corrigido nos pacotes

**Impossíveis como vieram**

- *Meio Quilômetro sem Rasura* e *Caderno sem Marcas* (500 m e 1.500 m sem erro no sem fim). Cair conta como erro e a borracha só alcança quem erra, então toda corrida que termina tem erro. Agora vale a distância até o primeiro erro.
- *Calma, Atleta!* pedia queda entre 40 e 75 m sem nenhum acerto; o mínimo possível é 1. Agora aceita até 2.
- "Encerrar e guardar", no sem fim, não contava como fim de corrida. Agora conta, porque a corrida entra nos recordes.
- *Só um Rabisco Torto* passou a valer no momento em que ele passa de 1 km com um erro, e não só se terminar assim.

**Repetidas na prática**

- As metas de 5, 10 e 15 fases abriam sempre junto com a de concluir cada caderno, porque um caderno só destrava o outro. Viraram 3, 8 e 12. Os IDs ficaram. *Cinco Páginas* virou *Primeiras Páginas*.

**Raridades**: 34 mudaram, por escada invertida (25 PERFEITOS seguidos era rara, 20 era lendária) ou porque a medida mostrou outra coisa (10 manobras numa corrida era épica e sai na primeira fase).

## Medida

`npm run conquistas 15 1`: cinco jogadores simulados, 15 horas de jogo cada, mais 18 jeitos de jogar de propósito (errar tudo, não usar as mãos, cair e segurar…). As 200 saíram ao menos uma vez. É a física real, mas não são pessoas: robô não cansa, então as marcas longas do sem fim são mais difíceis do que os números sugerem.

## Salvamento

`conquistas` é um campo novo, opcional, em cada um dos três jogos. O resto não muda. `desbloqueadas` só cresce; IDs desconhecidos são mantidos; um formato mais novo nunca é sobrescrito. No que já estava salvo, a data é a do reconhecimento, e a figurinha diz isso. O que o jogo antigo não guardava (manobras da campanha, PERFEITOS seguidos, combinações numa corrida) começa a contar agora.
