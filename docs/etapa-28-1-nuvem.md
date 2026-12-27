# Etapa 28.1: jogos salvos na nuvem (v0.28.1)

Quem tem conta pode guardar até três jogos salvos na nuvem e trazê-los para outro aparelho. **Tudo à mão:** nada sobe nem desce sem um toque. Situação: em prévia, só com o banco `rabisco-dev`, à espera da autorização do Thales.

## Para o jogador
Meu Caderno → Conta → **Jogo salvo**: qual jogo é, situação, conexão, última sincronização e quantos há na nuvem.

- **Guardar na nuvem.** Na primeira vez, um jogo de visitante pede confirmação: passa a ser daquela conta e não pode ir para outra. O jogo do aparelho não é apagado nem alterado; só ganha uma etiqueta de dono.
- **Restaurar progresso.** Lista os jogos da nuvem. Antes de trazer, mostra os números e o lugar onde entra. Só usa o lugar do mesmo jogo ou um lugar vazio; com os três ocupados, avisa e não mexe.
- **Diferença entre aparelho e nuvem.** Os dois lado a lado, com três saídas: ficar com o da nuvem, ficar com o do aparelho, deixar como está.
- **Cópias.** Antes de cada troca, o jogo que sai é copiado sozinho (as 6 últimas no aparelho). A nuvem guarda as 5 versões anteriores de cada jogo.

| Situação | Quer dizer |
|---|---|
| Só neste aparelho | jogo de visitante, sem dono |
| Ainda não guardado | tem dono, mas não chegou lá |
| Guardado | igual nos dois |
| Falta guardar | mudou só aqui |
| Mais novo na nuvem | mudou só lá |
| Diferente da nuvem | mudou nos dois |
| De outra conta | joga-se normalmente, mas só a dona guarda |
| Fora da nuvem | foi tirado de lá |

## Regras
1. **Nada se soma.** Vale um jogo inteiro ou o outro. Moedas, XP e prêmios de dois jogos nunca se juntam.
2. **Sem cópia, sem troca.** Se a cópia de segurança não couber no aparelho, nada muda.
3. **Um jogo, um dono.** O número do jogo é único no servidor; não há como mandá-lo para duas contas.
4. **Nada durante a corrida.** O jogo só fala com o servidor com o Meu Caderno aberto. Sem internet, tudo continua funcionando.
5. **Não prova nada.** O que sobe saiu do aparelho e pode ter sido editado. Não pode ser usado em ranking, saldo online ou compra. Está escrito na própria tabela.

A v0.28.0 imaginava juntar os dois lados por união. Ficou de fora: esta etapa só escolhe. A união só volta à mesa na sincronização automática, se o Thales quiser.

## O que sobe
O jogo salvo inteiro: fases, estrelas, desafios, figurinhas, XP, títulos, Grafite, itens, aparência, estatísticas, recordes, história. **Não sobem:** gravações e fantasmas, configurações (som, controles, gráficos) e o jogo da bancada de testes.

## Como funciona
```
conta/jogo.ts      o texto que viaja, a impressão digital, as situações (sem rede nem tela)
conta/copias.ts    cópias neste aparelho (rabisco.nuvem.copias)
conta/cofre.ts     guardar, comparar, restaurar, tirar
conta/tela-jogo.ts desenha
save.ts            campo novo `nuvem`: dono, número do jogo, revisão, impressão e data
```
- **Revisões.** Cada gravação sobe a revisão. O aparelho diz de qual partiu; se outro gravou antes, o servidor recusa e a comparação volta com o conteúdo novo.
- **Pedido repetido.** O mesmo conteúdo não grava duas vezes. Se a resposta se perdeu, o aparelho reconhece a gravação pela impressão digital.
- **Versões do jogo.** Jogo antigo é atualizado ao voltar, como no carregamento normal. Jogo de versão mais nova é recusado com o recado de atualizar a página.
- O campo `nuvem` entra ao lado dos antigos. A v0.27.1 abre o jogo e o devolve com a etiqueta inteira.

## Banco
Migração `supabase/migrations/20261227005305_jogos.sql`: tabelas `jogos` e `jogos_copias`, só de leitura e só para o dono. Gravar e tirar, apenas pelas funções `guardar_jogo` e `tirar_jogo`, que conferem dono, revisão, formato, tamanho (400 KB) e intervalo (2 s). Um pedido por vez em cada conta. "Baixar meus dados" passou a levar os jogos; apagar a conta apaga os jogos da nuvem e libera os do aparelho.

## Testes
| O quê | Resultado | Como |
|---|---|---|
| Motor, física, fases, saves e regras da nuvem | 511 verificações, todas certas; referência da física intocada | simulado |
| Validador | 45 fases, 0 erros | simulado |
| Jogo inteiro | 411 verificações | Chromium |
| Nuvem pela interface: três lugares, dois aparelhos, save antigo, conflito, internet caindo no meio, cópia de versão antiga, prêmios sem duplicar, aparelho sem espaço, troca de conta, exclusão | 60 verificações | Chromium (dois contextos) e Supabase local |
| Telas novas em 5 tamanhos | 5 verificações | Chromium |
| Conta (v0.28.0) de novo | 57 verificações | Chromium e Supabase local |
| Duas contas tentando invadir os jogos uma da outra, gravações ao mesmo tempo | 91 verificações | Supabase local |
| As mesmas no `rabisco-dev` | 84 verificações | banco real; contas de ensaio apagadas |
| **Celular de verdade** | **não testado** | falta o Thales guardar e restaurar no iPhone |

```
npx supabase start            precisa de Docker
npm run conta
python3 tools/navegador/roda.py conta conta_telas conta_nuvem conta_nuvem_telas
```

## Limitações
- Quem esquecer de guardar e perder o aparelho perde o que jogou desde a última vez. O automático é a v0.28.2.
- Não existe passar um jogo de uma conta para outra.
- Conta apagada em um aparelho: em **outro**, os jogos dela continuam jogáveis, mas presos à conta que não existe mais.
- As cópias do aparelho somem se o navegador apagar os dados do site.
- As gravações não acompanham o jogo restaurado: ficam no aparelho onde foram feitas.
- Relógio errado no celular não atrapalha: quem decide é a revisão, não a hora.
- O `rabisco-dev` pausa parado e não tem backup diário. **Não é banco de produção:** a produção pede o `rabisco-prod`.

## Voltar atrás
- **Produção:** não mudou (v0.27.1, `estavel-v0.27.1`).
- **Desligar:** sem as variáveis da Vercel, a conta e a nuvem somem; os jogos do aparelho ficam.
- **Banco:** `drop table public.jogos_copias, public.jogos` e as funções da migração; `exportar_meus_dados` volta à versão da migração anterior.
