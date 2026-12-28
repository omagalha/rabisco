# RABISCO

Runner de parkour com stickman, desenhado como num caderno. Uma borracha persegue quem erra. Vite + TypeScript + Canvas 2D, sem motor de jogo e sem servidor. O dono é o Thales: ele dirige o projeto, joga e decide; o código é com você. Fale com ele em português do Brasil, em mensagens curtas, que ele lê no celular.

- Produção: https://rabisco-jade.vercel.app/ (v0.31.0 em 28/12/2026; contas, Comunidade e Multiplayer ficam desligados lá até existir o banco oficial)
- Pendências e decisões em aberto: `docs/pendencias.md`. Futuro: `docs/roadmap.md`
- Cada etapa tem um documento em `docs/`. Leia o da área antes de mexer nela; `docs/arquitetura.md` explica como criar fases.

## Como trabalhar
1. **Nenhuma etapa começa sem autorização dele.** Terminou uma, relate e pare. Ideias novas viram anotação, não código.
2. **Publicar é sempre em duas partes:** primeiro a prévia, com relatório; produção só depois de ele autorizar aquela versão.
3. **Trabalhe numa branch, nunca direto no `main`.** O `main` é a produção: um envio para ele pode publicar sozinho na Vercel.
4. Depois de publicar em produção, guarde o commit em `estavel-vX.Y.Z`.
5. **Nunca invente resultado de teste.** Diga o que foi simulado, o que foi medido no navegador e o que não foi testado (celular de verdade, por exemplo).
6. Não inicie backend, contas, ranking online nem multiplayer sem ele pedir.

## O que não pode mudar sem ele autorizar
- **Física, Flow, dificuldade e pontos.** `FISICA` está em `src/replay/identidade.ts`. Mudar qualquer conta invalida replays e desafios já feitos. Nenhum sistema de replay pode alterar a física do jogador.
- **Jogos salvos.** Nunca apagar nem perder recordes, estrelas, saldos, inventários ou gravações. São três jogos salvos por aparelho. Campo novo entra ao lado dos antigos, e uma versão anterior do jogo ainda precisa abrir o save.
- **IDs e percursos das fases.** Saves, conquistas, replays e links dependem deles.
- **Conquistas:** condição, ID e prêmio das existentes ficam como estão. As secretas continuam secretas. Figurinha nova só com autorização. As que falam em "15 fases" ou "45 estrelas" contam só as fases originais.
- **Pistas do modo sem fim.** As edições 1 (clássica, também da Corrida do Dia), 2 e 3 (pistas da 2 com o papel fatal) estão congeladas. Mudou o gerador, crie a edição 4 (`docs/etapa-27-sem-ultima-pagina-2.md`).
- **Os 17 personagens** estão liberados só para teste. Não dar em definitivo nem bloquear: a política sai antes do lançamento comercial. Os preços da Papelaria também são de teste.
- **Pistas da Oficina.** Moram no banco `rabisco-oficina` do aparelho. Uma pista guardada ou exportada precisa continuar abrindo; formato novo pede versão nova (`src/oficina/formato.ts`). Testar uma pista nunca dá prêmio.

## Princípios do jogo
- Sem pay-to-win: dinheiro só muda a aparência. Anúncio nunca interrompe corrida. Sem sistema de energia.
- Replays e treinos não dão progresso, moeda nem XP.
- Animação e movimento vêm primeiro: velocidade, peso, equilíbrio. O personagem é um stickman articulado por código, sem sprites.
- Estética artesanal de caderno. Nenhum efeito pode atrapalhar a leitura dos obstáculos.
- Celular em primeiro lugar: desempenho, toque e telas a partir de 568×320.
- A borracha precisa dar medo e ser tão marcante quanto o Rabisco.

## História
- Rabisco quase não fala; o lenço vermelho é o símbolo dele. Sem dublagem.
- Preserve o mistério sobre quem é o Desenhista e a possibilidade de a borracha obedecer a outra pessoa. Não resolva nem explique isso em texto, cena ou nome.
- Toda cena pode ser pulada, e a história nunca atrapalha a ação.

## Comandos
```
npm install
npm run dev          abre na rede: use o endereço "Network" no celular, no mesmo Wi-Fi
npm run build        confere os tipos e compila
npm test             testes do motor, sem navegador (uns 2 minutos, em paralelo)
npm run navegador    testes no Chromium (veja tools/navegador/roda.py)
npm run validar      confere as fases
npm run rotas        simula os caminhos de Além do Caminho, por perfil
npm run sala         multiplayer em casa: jogo e servidor das salas neste computador
npm run conferente   refaz o motor do servidor: rode ao mudar física, fase ou gerador
npm run infinito2 -- robo | perfis | variedade | viradas | longo | trechos | pista <semente>
```
Rode `npm test` e `npm run build` antes de qualquer envio. Mexeu em tela, som, save, replay ou link: rode também os testes de navegador da área.
Se `npm test` acusar mudança em `tools/fisica.json`, quase sempre é a sua mudança que está errada. Não regrave o arquivo para o teste passar.

## Endereços de teste
- `?cadernos` abre todas as fases numa cópia do save · `?lab2` laboratório de manobras · `?dev=play` bancada · `?dev=infinito` modo sem fim · `?test=1` expõe `window.rab` para os testes · `?data=2026-12-31` simula uma data

## Código
- 60 unidades = 1 metro. A simulação anda em passos fixos de 1/120 s e tem de dar o mesmo resultado em qualquer aparelho: nada de `Math.random`, relógio ou quadros dentro dela.
- `physics.ts` movimento · `game.ts` corrida · `eraser.ts` borracha · `infinito/` modo sem fim · `conteudo/` fases · `replay/` gravações e desafios · `rotas.ts` e `alem.ts` bifurcações e fragmentos · `oficina/` editor de pistas · `salas/` multiplayer (o servidor fica em `salas/` na raiz) · `cenario.ts` e `render.ts` desenho · `audio.ts` sons · `save.ts` e `migra.ts` jogos salvos · `ui.ts` telas
- Nomes, comentários e commits em português, como no resto do projeto.
