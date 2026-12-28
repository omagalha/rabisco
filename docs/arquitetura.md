# RABISCO: como criar conteúdo sem mexer no motor (v0.28.3)

O motor recebe uma **Pista** (percurso, temas, velocidade, regras da borracha) e devolve um **Resultado**. Nome, mundo, estrelas e desbloqueio nunca chegam a ele.

```
conteudo/  →  modos.ts  →  motor (game, physics, eraser, flow, camera, render…)
fases, mundos,   escolhe a pista,        │ avisa cada Ato (atos.ts)
trechos, metas   registra o resultado ←──┘ resultado.ts → progresso.ts → save.ts
```

| Quero mudar… | Arquivo |
|---|---|
| Fases e mundos | `src/conteudo/index.ts` e uma pasta por mundo |
| Trechos prontos | `src/conteudo/trechos.ts` |
| Condições de objetivo, estrela e desafio | `src/conteudo/objetivos.ts` |
| Temas e trilhas existentes | `src/conteudo/temas.ts` |
| Obstáculos | `src/obstaculos.ts` |
| Dificuldade geral | `src/regras.ts` |
| Modos de jogo | `src/modos.ts` |
| Câmera (só visual) | `src/camera.ts` |
| Pose do boneco (só visual) | `src/skeleton.ts`, `src/gait.ts`; pano em `src/cloth.ts` |
| Gravações e desafios | `src/replay/` |
| Modo sem fim | `src/infinito/` (edições 1 e 2 congeladas) |
| Progresso e migração | `src/progresso.ts`, `src/migra.ts` |
| Multiplayer | `src/salas/` no jogo, `salas/` no servidor (`etapa-30-multiplayer.md`) |
| Comunidade | `src/comunidade/` no jogo, `servidor/conferente.ts` no servidor (`etapa-29-comunidade.md`) |
| Contas | `src/conta/` e `supabase/` (só `nuvem.ts` fala com a internet) |

## Cadastrar uma fase
1. Crie `src/conteudo/caderno-1/fase-02.ts`:

```ts
import type { Fase } from '../tipos';
export const FASE_02: Fase = {
  id: 'caderno-1-fase-02',       // mundo + "-" + nome. Permanente: é a chave do progresso salvo
  revisao: 1,                    // suba ao mudar percurso ou metas; o recorde antigo é arquivado
  nome: 'Lápis Apontado', mundo: 'caderno-1', ordem: 2, dificuldade: 2,
  distancia: 107,                // em metros. Errou? O validador diz o valor certo
  temas: ['escolar'],            // um por página
  percurso: '700 h 600 @vaults 200 b 500 g160 400 @deslize 400',
  objetivos: [{ tipo: 'concluir' }],
  estrelas: [[{ tipo: 'concluir' }], [{ tipo: 'precisao', min: 75 }], [{ tipo: 'sem-erros' }]],
  desafios: [{ id: 'triz', nome: 'Por um triz', condicoes: [{ tipo: 'fugas', min: 1 }] }],
  desbloqueio: [{ fase: 'caderno-1-fase-01' }],
};
```

2. Acrescente `FASE_02` em `src/conteudo/caderno-1/index.ts`.
3. `npm run validar`, depois `npm run balanco 300 caderno-1-fase-02`, e jogue em `?dev=play`.

A fase aparece sozinha no mapa. As posições dos nós e os desenhos de cada caderno estão em `LUGARES` e `MAPAS`, em `src/desenhos.ts`. Um caderno com mais de cinco fases ganha outra página no mapa sozinho.

### A linguagem do percurso
Lida da esquerda para a direita, separada por espaços. 60 unidades = 1 metro; a corrida normal faz 335 por segundo.

| Peça | Significado |
|---|---|
| `600` | corre 600 |
| `h` `k` `t` `b` | caixa baixa, caixa larga, caixa alta, régua |
| `g160` `w140` `d190` | buraco (100 a 230), parede (60 a 220), queda (140 a 500) |
| `m300` | mola com parede de 230 a 420 logo depois |
| `f300` | página dobrada com vão de 240 a 380 |
| `j` `l` | régua móvel que para embaixo (↑) ou em cima (↓) |
| `p` | lápis rolante |
| `[ 300 h 300 ]` | papel rasgado: cede atrás de quem passa, e errar em cima dele é cair (regra 2). Só chão plano dentro, e 200 firmes depois |
| `P` | nova página, com o próximo tema |
| `@vaults` `@vaults*2` | um trecho, uma ou mais vezes |

Dois buracos com menos de 260 entre eles formam uma plataforma curta. Uma parede deixa o chão mais alto até a próxima queda. O jogo é sempre um caminho só, então obstáculos não se sobrepõem.

### Bifurcações (só em Além do Caminho)
`{ cima: … | baixo: … | secreto(grampo,2): … }`. Os caminhos têm o mesmo comprimento e terminam na mesma altura. Antes da chave, 860 de chão livre; cada caminho começa com 560 e termina com 300 livres. `secreto` pede a manobra e a nota mínima (1 BOM, 2 ÓTIMO, 3 PERFEITO), que precisa existir no trecho anterior. Sem bifurcação dentro de bifurcação. `placas` traz o texto de cada caminho, e `fragmentos` a posição de cada um (`metro`, `altura`, e a bifurcação e o ramo onde está). Detalhes em [etapa-31-alem-do-caminho.md](etapa-31-alem-do-caminho.md).

### Opcionais
- `bilhetes`: `[[metro, 'texto']]`, anotações soltas na página. O validador avisa se ficarem atrás de uma régua ou parede.
- `final: true`: última fase do mundo. A folha acaba depois da chegada, ele salta para fora e o caderno fecha.
- `velocidade`: 0,85 a 1,15. Em ritmos diferentes de 1, confira as janelas com `npm run validar`: as medidas do catálogo foram tiradas no ritmo 1.
- `borracha`: só o que muda em `regras.ts`, por exemplo `{ longe: 360 }`; `false` tira a perseguição. Mexer nos limites pede cuidado: Crítico < Perigo < Atenção < longe.

## Adicionar um mundo
Crie `src/conteudo/caderno-4/index.ts` exportando `FASES` e uma linha em `MUNDOS`:
```ts
{ id: 'caderno-4', nome: '…', ordem: 4, tema: 'escolar', estilo: 0, desbloqueio: [{ mundo: 'caderno-3', concluir: true }],
  lista: cinco('caderno-4'), fim: ['título da conclusão', 'gancho'], fases: () => import('./caderno-4').then(m => m.FASES) }
```
`lista` traz os ids na ordem, para a estante mostrar o progresso sem baixar nada; o validador confere. `estilo` escolhe os efeitos. Um visual novo é um arquivo em `src/cenas/` (camadas do cenário + `Estilo`), registrado em `CENAS` (cenario.ts), em `THEMES` (render.ts) e em `temas.ts`.

O `import()` faz as fases baixarem só quando o mundo abre. Só cadastre mundos com fases prontas. A direção dos sete mundos (O Primeiro Rabisco, Fora das Linhas, Entre Quadros, Mancha de Tinta, Página Rasgada, Prova Final, Caderno Perdido) está no documento da etapa 13.

**Tema novo:** `temas.ts` (índice), `THEMES` em `render.ts` (cores), `CAMADAS`, `ARTE` e `URLS` em `cenario.ts` (fundo) e `solo()` em `render.ts` (textura do chão). Onomatopeias e retícula são exclusivas do tema 2.

## Trechos
Uma entrada em `TRECHOS`. Começa e termina com corrida livre, para encostar em qualquer outro. É a base prevista para o modo infinito. Teste com `npm run balanco 300 @misto` ou em `?dev=play`.

## Objetivos, estrelas e desafios
Todos usam a mesma `Condicao`: `concluir`, `sem-erros`, `pontos`, `precisao`, `combo`, `perfeitos`, `perfeitos-seguidos`, `vaults` (tipos diferentes), `fugas`, `resgates` (`min`), `flow-maximo` (`segundos`), `tempo` (`max`) e `manobra` (`manobra`, `min`).

- **objetivos**: obrigatórios. Sem todos, a corrida não conta como concluída.
- **estrelas**: três listas independentes, próprias de cada fase.
- **desafios**: opcionais, guardados um a um.

Condição nova: uma linha em `Condicao` e outra em `REGRA`. Se precisar de um dado novo, conte em `game.ts` e exponha em `resultado.ts`. O texto que o jogador lê vem de `TEXTO`. Para calibrar, use `npm run campanha`: a segunda estrela sai para cerca de um terço dos Casuais; a terceira, para 20 a 30% dos Intermediários.

## Obstáculos
- **Dentro de uma família existente** (caixa, régua, buraco, parede, queda): uma linha em `OBSTACULOS`, com um sinal de uma letra. Colisão, desenho e simulador já funcionam. O desenho de caixa se adapta à largura e altura.
- **Família nova**: também `Kind`, `REGRAS.janelas`, colisão em `physics.ts`, desenho em `render.ts` (`obsPath`), alvo em `balanco.ts` (`ALVO`) e espaços em `APOS`.
- `folgaMinima` e `RECUPERA` foram medidos na física real. Se mudar a física, rode `npm run folga`.

## Modos
Um modo é um objeto `Modo`: `prepara` (carrega ou gera a pista), `encerra` (fim diferente de chegar ao fim da pista) e `registra` (pontuação, progresso, recompensa). Veja `CAMPANHA` e o modo de mentira em `tools/testes.mjs`. Em `main.ts`, `play()` usa `CAMPANHA`; é ali que a escolha de modo entrará.

## Conquistas
Feitas na etapa 18: veja `etapa-18-album.md`. São avaliadas no fim da corrida, com o resultado e o jogo salvo.

### Acontecimentos
O motor chama `avisa(ato)` e quem quiser usa `ouvir(fn)`:

| Ato | Quando |
|---|---|
| `inicio`, `fim`, `recorde` | começa, termina (`win`, `caught`, `fell`), bate recorde |
| `manobra` | cada obstáculo superado, com manobra, nota (3 = PERFEITO) e combo |
| `flow` | sobe de estágio (4 = Flow Máximo) |
| `colisao`, `escorregou`, `agarrou`, `resgate` | batida, saiu da borda, segurou, subiu de volta |
| `critico`, `fuga` | borracha encostou, escapou do bote |

## Desafios, calendário e eventos
Feitos na etapa 19: veja `etapa-19-desafios.md`. Tudo que depende de data pergunta a `relogio.ts` e segue `desafios/datas.ts`.

## Salvamento
`localStorage`, chaves `rabisco.saves` (três jogos) e `rabisco.cfg` (ajustes). Cada jogo tem:
- `record`, `pct`, `combo`, `runs`, `tut`, `skin`: o formato antigo, ainda usado nos cartões. Manter estes campos permite voltar à v0.12 sem perder nada.
- `fases[id]`: melhor pontuação, precisão e tempo, estrelas, desafios, partidas, vitórias.
- `total`: estatísticas globais. Contam a partir da v0.13; antes só existia o número de partidas.

Fases desbloqueadas são calculadas por `aberta()`, nunca salvas. `v` muda quando a conta dos pontos muda; `esquema`, quando o formato muda. As duas migrações estão em `migra.ts`, que arquiva recordes e nunca apaga.

## Desenhar uma fase na Oficina
Abra `?cadernos`, monte a pista em **Oficina** e, na ficha dela, toque em **Percurso**: sai o texto pronto para o campo `percurso`, com os papéis e os bilhetes. Objetivos, estrelas e desafios continuam escritos à mão. Por dentro: [etapa 32](etapa-32-oficina.md).

## Validar e testar
| Comando | O que faz |
|---|---|
| `npm run validar` | dados, arquivos e uma partida automática por fase. Sai com erro se algo estiver errado |
| `npm run rotas [n] [percurso]` | caminhos de Além do Caminho lado a lado, por perfil |
| `npm test` | contrato, validador, salvamento, atos, modos e a referência da Fase 1 |
| `npm test -- grava` | aceita um equilíbrio novo como referência. Só quando a mudança for de propósito |
| `npm run balanco [n] [perfil] [fase ou @trecho]` | dificuldade por perfil |
| `npm run campanha [n] [fase-03]` | todas as fases lado a lado: conclusão, derrotas, estrelas e desafios por perfil |
| `npm run visao [fases ou infinito]` | quanto tempo antes do gesto cada obstáculo aparece na tela, em três formatos de tela |
| `npm run animacao` | trancos, pé que patina, osso esticado e membro dentro do chão, manobra por manobra |
| `npm run navegador [teste]` | a interface de verdade no Chromium |
| `npm run folga` | remede espaços mínimos |
| `?dev=play` | manobras, trechos e fases, com colisões e janelas de precisão |
| `?dev=balanco` | relatório no navegador, com CSV |

Uma fase válida ainda pode ser injusta ou sem graça. O simulador estima; quem decide é uma pessoa jogando.

## Modo sem fim
Veja `docs/etapa-17-sem-ultima-pagina.md`. O motor recebe uma `Pista` com `fonte` em vez de percurso; `Montador` (level.ts) é o mesmo para os dois.
