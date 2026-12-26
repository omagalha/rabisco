# RABISCO

Runner de parkour com um stickman desenhado num caderno. Uma borracha persegue quem erra. Vite, TypeScript e Canvas 2D, sem motor de jogo e sem servidor.

**Jogar:** https://rabisco-jade.vercel.app/

## O que existe hoje
- 7 cadernos, 45 fases, 135 estrelas
- Sem Última Página (modo sem fim, edições clássica e 2.0) e Corrida do Dia
- Gravações, fantasmas, desafio por link e treino do trecho em que se errou
- Papelaria, Coleção, Álbum, Meu Caderno, missões e eventos sazonais
- Três jogos salvos por aparelho. Nada sai do aparelho: não há conta nem servidor

## Rodar
```
npm install
npm run dev          no celular, use o endereço "Network", no mesmo Wi-Fi
npm run build        confere os tipos e compila
npm test             testes do motor, sem navegador
npm run navegador    testes no Chromium
npm run validar      confere as fases
npm run visao        quanto tempo antes cada obstáculo aparece na tela
npm run animacao     trancos, pés que patinam e membros dentro do chão
```

## Documentos
| Quero saber… | Onde |
|---|---|
| como trabalhar no projeto e o que não pode mudar | [`CLAUDE.md`](CLAUDE.md) |
| como o código se organiza e como criar fases | [`docs/arquitetura.md`](docs/arquitetura.md) |
| o que cada manobra e obstáculo faz | [`docs/mecanicas.md`](docs/mecanicas.md) |
| se um replay ou desafio antigo ainda vale | [`docs/compatibilidade-replays.md`](docs/compatibilidade-replays.md) |
| o que mudou em cada versão | [`docs/historico.md`](docs/historico.md) |
| o que falta decidir ou corrigir | [`docs/pendencias.md`](docs/pendencias.md) |
| o que vem depois | [`docs/roadmap.md`](docs/roadmap.md) |
| detalhes de cada etapa | `docs/etapa-*.md` |

## Princípios
Sem pay-to-win e sem vantagem comprável. Sem energia limitando partidas. Anúncio nunca interrompe corrida. Visual de caderno feito à mão. Qualidade antes de quantidade.
