# Etapa 31: Além do Caminho (v0.31.0)

Três percursos experimentais com escolha de caminho e nove fragmentos escondidos. Ficam em **Seus cadernos → Além do Caminho**. As 45 fases, a física, o Flow, os pontos e a economia não mudaram. Aprovado pelo Thales e publicado em 28/12/2026.

## Como se joga
- Antes da bifurcação aparecem duas placas, e os caminhos à frente ficam a lápis. Uma faixa no chão mostra a zona da escolha.
- **↑ vai por cima, ↓ vai por baixo.** Vale o último gesto dentro da zona. Sem gesto, por baixo. A placa vermelha mostra a escolha atual.
- **Caminho escondido:** abre para quem faz uma certa manobra com nota ÓTIMO ou PERFEITO antes da bifurcação. Aberto, basta seguir em frente; ↑ e ↓ continuam valendo.
- Os controles são os de sempre.

| Percurso | Distância | Rotas | Fragmentos |
|---|---|---|---|
| A Escolha | 164 m | 2 | 2 |
| Entre as Margens | 255 m | 4 (duas bifurcações) | 4 |
| O Traço Esquecido | 181 m | 3, uma escondida | 3 |

## O que cada caminho dá
Simulação de 28/12/2026, 100 corridas por perfil. **Não é gente jogando.** "Chega" é a parcela que conclui.

| A Escolha | Iniciante chega | Casual chega | Pontos do especialista | Tempo |
|---|---|---|---|---|
| Por cima | 81% | 96% | 1.760 | 27,7 s |
| Por baixo | 84% | 98% | 1.362 | 27,3 s |

| O Traço Esquecido | Iniciante chega | Casual chega | Pontos do especialista | Tempo |
|---|---|---|---|---|
| Por cima | 70% | 91% | 1.763 | 30,4 s |
| Por baixo | 74% | 91% | 1.363 | 30,2 s |
| Escondido | 69% | 93% | 1.167 | 29,0 s |

| Entre as Margens (60 corridas) | Iniciante chega | Casual chega | Pontos do especialista | Tempo |
|---|---|---|---|---|
| cima, cima | 50% | 85% | 2.749 | 41,7 s |
| cima, baixo | 67% | 95% | 2.456 | 41,4 s |
| baixo, cima | 50% | 92% | 2.157 | 40,2 s |
| baixo, baixo | 73% | 97% | 1.962 | 39,7 s |

Por cima rende mais pontos; por baixo é mais rápido e mais seguro; o escondido é o mais rápido, rende menos pontos e tem o fragmento da história. **Em A Escolha e O Traço Esquecido a diferença de segurança é pequena** (3 a 4 pontos para o iniciante): só gente jogando dirá se ela se sente.

## Fragmentos
Nove: desenhos, páginas perdidas, pistas e recados. Cada um tem um ID permanente e entra uma vez só. Quem larga a corrida no meio fica com o que achou. Nenhum texto diz quem é o Desenhista.

Três peças só de aparência, sem preço: **Lenço Emendado** (3 fragmentos), **Linha de Margem** (6) e **Chave de Papel** (9).

A tela mostra rotas feitas, melhor marca em cada rota, fragmentos e **quantos segredos faltam, sem dizer onde**. O caminho escondido só aparece na lista depois de percorrido.

## Fora do alcance, de propósito
Além do Caminho não paga Grafite nem XP, não conta estrelas da campanha, missões, figurinhas, história nem recorde geral. Também não tem ranking, treino nem duelo por link. As gravações funcionam.

## Por dentro
- **Um caminho só por vez.** Ao cruzar a marca, o caminho escolhido é montado à frente do corredor e o outro deixa de existir. O piso em que ele está só cresce. Por isso ninguém fica preso, e a física não sabe que houve escolha.
- **Formato:** o texto da fase ganhou chaves. O percurso continua sendo o texto inteiro.
  ```
  900 h 980 { cima: 600 w160 … | baixo: 600 d160 … | secreto(grampo,2): 600 … } 700 b 600
  ```
- **O validador cobra:** caminhos do mesmo comprimento e terminando na mesma altura, chão livre antes, depois e na junção, a chave do secreto existir no trecho anterior e cada rota ser vencível.
- **Replay:** a rota sai dos gestos e das notas, que já eram gravados. A gravação guarda também a rota declarada; se a refeita for outra, não passa.
- **Servidor:** o conferente refaz a corrida e devolve rota e fragmentos calculados por ele. Falta só ligar a um ranking, se um dia houver. A função no `rabisco-dev` **não foi republicada**: continua no motor da v0.30.0, que atende tudo que ela confere hoje.
- **Save:** campo novo `alem`, ao lado dos outros. A v0.30.0 abre o jogo salvo e não o apaga.
- **Para a Oficina (v0.32.0):** `src/rotas.ts` lê e valida o texto, aceita até quatro bifurcações, devolve todas as combinações e a pista reta de cada uma. O editor pode usar isso como está.
- Arquivos: `src/rotas.ts` (regras), `src/rotas-desenho.ts` (desenho), `src/alem.ts` (progresso e textos), `src/alem-telas.ts` (telas), `src/conteudo/alem.ts` (percursos).

## Pesquisa de repositórios
Nada foi instalado. Do arquivo que o Thales mandou:

| Situação | Itens |
|---|---|
| **Já existe** | Colyseus, Supabase, Playwright; motor sem tela para o servidor; semente fixa e geradores por versão; medidas de visibilidade (`npm run visao`) e de derrota por peça |
| **Adaptado agora** | Linha de Fuga (rota alta e baixa que se reencontram); fragmentos por ID estável; rota conferida pelos comandos; a ideia do fast-check, com gestos ao acaso escritos por nós |
| **Prototipar depois** | Corrimão de Grafite, Folha Elevatória, Ponte de Clipe, Margem Fechando, Relógio do Traço |
| **Adiar para a Oficina** | LDtk e Tiled como referência de editor, Zod, SortableJS, perfect-freehand, Rough.js |
| **Adiar para o online** | OpenSkill, Artillery, i18next, PartyKit |
| **Descartar** | Matter.js, Godot e outros motores (trocariam a nossa física); Nakama (repete o que Supabase e Colyseus já fazem) |

## Testes
Rodados em 28/12/2026, no computador do Claude. **Nenhum celular de verdade.**

| O que | Resultado |
|---|---|
| Motor (`npm test`) | 589 certos, 0 falhas |
| Fases (`npm run validar`) | 45 fases e 9 rotas, 0 erros |
| Nove rotas, com o Flow livre e travado em cada um dos cinco estágios | 54 de 54 vencidas sem erro |
| Pista com escolha comparada, passo a passo, com a pista reta das mesmas escolhas | 36 de 36 idênticas |
| Gravação, código e conferência do servidor | 18 de 18 iguais; rota falsa recusada |
| Gestos ao acaso | 120 corridas, ninguém preso nem sem chão |
| Menor tempo entre decidir e o primeiro obstáculo | 1,39 s |
| Fragmentos | os nove alcançáveis; pegar não muda pontos nem tempo; nenhum repetido |
| Navegador, telas de 568×320 a 1180×820 | 17 grupos certos, inclusive jogar sem internet, assistir e voltar no replay |
| Conta, nuvem e salas (Supabase local) | 12 grupos certos |
| Prova do servidor das salas | 65 de 65 |
| Save na v0.30.0 e de volta | nada se perde |

Um teste antigo (`conta_resgate`) falhou só porque a segunda-feira trocou as missões da semana: ele supunha uma missão de metros. Foi corrigido o teste, não o jogo.

**Mudou na bancada:** `npm test` e `npm run validar` agora dividem o trabalho entre processos, com os mesmos testes. O download inicial cresceu 9 KB.

**Não testado:** celular de verdade, Safari, e se as placas dão tempo de ler para quem nunca jogou.
