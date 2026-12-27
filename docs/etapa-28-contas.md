# Etapa 28: contas (v0.28.0)

A fundação da parte online. Quem quiser cria uma conta com e-mail e apelido, dentro do Meu Caderno. **O progresso ainda não vai para a nuvem:** continua só no aparelho. Situação: em prévia, à espera da autorização do Thales.

## O que muda para o jogador
- O Meu Caderno ganhou a aba **Conta**. Um só caminho serve para criar e para entrar: e-mail, código do e-mail, apelido.
- Com conta: apelido no crachá, código de jogador permanente, data de criação, conexão, situação, trocar apelido, baixar os dados, sair e apagar a conta.
- Perdeu o acesso? Pede outro código no mesmo e-mail. Não há senha para esquecer nem para vazar.
- Sem conta, nada muda: o jogo não faz **nenhum pedido** ao servidor. Com conta, só conversa com ele ao abrir o Meu Caderno, nunca durante a corrida.

## O que já existia no aparelho (auditoria)
| Dado | Onde mora | Quantos |
|---|---|---|
| Progresso, recordes, economia, inventário, conquistas, desafios, história, estatísticas | `localStorage`, `rabisco.saves` e a cópia `rabisco.saves.copia` | um por jogo salvo (3) |
| Configurações | `rabisco.cfg` | um por aparelho |
| Já viu a abertura | `rabisco.visto` | um por aparelho |
| Gravações e fantasmas | IndexedDB `rabisco-corridas` | por jogo salvo, pelo `corridas.id` |
| Conta (novo) | `rabisco.sessao`, `rabisco.conta`, `rabisco.conta.pedido` | um por aparelho; somem ao sair |

Quem escreve nesses dados é `save.ts` (com `migra.ts`) e `replay/armazem.ts`. A conta não lê nem grava nada disso, com uma exceção de leitura: o nome das peças que o personagem veste.

## Arquitetura
```
Meu Caderno → conta/tela.ts     desenha a aba
              conta/index.ts    estado: visitante, código, apelido, dentro, vencida
              conta/regras.ts   validação e recados, sem rede
              conta/nuvem.ts    único arquivo que fala com o Supabase; baixado só quando preciso
                    ↓ HTTPS, chave pública
              Supabase: Auth + tabela jogadores (RLS)
```
- **Sem as variáveis de ambiente, a conta não existe.** `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` estão só nas prévias da Vercel. A produção não as tem.
- **Falha de rede nunca encerra a sessão.** Só uma recusa do servidor pede para entrar de novo. Cada pedido desiste em 12 segundos.
- O motor, as fases e os jogos salvos não foram tocados.

## Banco
Migração: `supabase/migrations/20261226200700_jogadores.sql`. Uma tabela.

| Campo de `jogadores` | Quem escreve |
|---|---|
| `id` (o da conta), `codigo` (8 caracteres, nunca muda) | servidor |
| `apelido` (3 a 16; único sem contar acento nem maiúscula; muda uma vez por dia) | jogador |
| `aparencia` (nomes das peças; é enfeite, não prova posse) | jogador |
| `criado_em`, `apelido_em`, `atualizado_em` | servidor |

Funções: `exportar_meus_dados()` e `excluir_minha_conta(código)`. O e-mail fica só no Auth do Supabase. Não guardamos nome, idade, telefone nem senha.

### Segurança
- RLS em tudo: cada um lê, cria e muda só a própria ficha. O jogador não pode apagar por fora, nem escrever id, código ou datas.
- Não existe campo de moeda, inventário ou recorde no servidor: não há o que adulterar.
- Tabela nova nasce fechada; cada permissão é dada à mão na migração.
- A compilação **para** se alguém puser uma chave secreta numa variável `VITE_`.
- Limites: apelido uma vez por dia, aparência a cada 2 segundos, e os do próprio Supabase para pedir e errar códigos.
- O painel do Supabase mostra dois avisos sobre `rls_auto_enable`. É uma função que o próprio Supabase criou no projeto, do tipo gatilho de evento, que não roda por chamada direta. Não é nossa e não foi mexida.

## Sincronização: o projeto de então
> A v0.28.1 guarda na nuvem à mão e **não junta** os dois lados: `docs/etapa-28-1-nuvem.md`.

Três gavetas que nunca se misturam:

| Gaveta | O quê | Regra |
|---|---|---|
| **Só do aparelho** | gráficos, vibração, controles, volume; gravações por enquanto | nunca sobe sozinha |
| **Sincronizada** | campanha, estrelas, desafios, álbum, inventário e personalização, Grafite e XP, recordes pessoais, história | cópia de segurança do jogador; **não prova nada** |
| **Competitiva confiável** | saldo competitivo, compras, recordes de ranking | só o servidor escreve, depois de refazer a corrida (`refaz`, em `src/replay/desafio.ts`) |

O que vem do `localStorage` pode ter sido editado: serve para a gaveta do meio, nunca para a de baixo. A Grafite de hoje **não** vira saldo competitivo.

Como juntar dois aparelhos:
| Dado | Regra |
|---|---|
| Fases, estrelas, desafios, conquistas, história, peças | união: o que foi ganho em qualquer um vale |
| Recordes | o melhor, na mesma revisão da fase e mesma pontuação |
| Grafite e XP | nunca somar nem ficar com o maior; aplicar os lançamentos que faltam, cada um com id próprio |
| Personagem equipado | o mais recente |
| Gravações | só as favoritas, mais tarde, com limite de tamanho |

A primeira subida é sempre escolha do jogador, slot por slot, com cópia guardada antes e volta possível.

## Plano
- **v0.28.1:** tabela de jogos na nuvem (3 por conta, com número de versão), botão "Guardar na nuvem", tela que compara os dois lados antes de decidir, cópia antes de trocar. Tudo manual.
- **v0.28.2:** sincronização automática, com fila para quando não há internet e a união acima.
- Antes disso, decidir: um jogo salvo pertence a uma conta só? Se outra pessoa entrar no mesmo aparelho, o jogo do primeiro não pode subir para ela.

## Configuração manual (Thales)
**1. E-mail.** O SMTP do Brevo foi ligado no `rabisco-dev` em 26/12/2026 (remetente RABISCO). O registro do servidor mostra o limite subindo de 2 para 30 e-mails por hora. A senha mora só no painel do Supabase. Os modelos já foram colados pelo Thales. Para refazer em outro projeto:
   1. Authentication → Emails → Templates: em **Magic link** e em **Confirm sign up**, assunto `Seu código do RABISCO` e, no corpo, o conteúdo de `supabase/emails/codigo.html`.
   2. Authentication → Sign In / Providers → Email: código valendo 600 segundos, com 6 a 10 números (o jogo aceita todos; hoje são 8).

   O Claude não grava isso pelo conector: o Supabase só aceita pelo painel ou com um token de acesso da conta inteira, que alcançaria outros projetos.

**2. Antes da produção (com autorização):** criar o `rabisco-prod`, aplicar a mesma migração, ligar SMTP e CAPTCHA, escrever a política de privacidade e só então pôr as variáveis na Produção da Vercel.

## Custos
| | Hoje | Mais tarde |
|---|---|---|
| Supabase | US$ 0: até 50 mil contas ativas por mês | Pro, US$ 25/mês: não pausa, com backup diário |
| SMTP | US$ 0 nos planos grátis, com limite diário | conforme o volume |
| Vercel | nada muda | nada muda |

Nada pago foi criado. No plano grátis o projeto **pausa após cerca de 7 dias parado** e não tem backup. Para produção, o Pro é o recomendado.

## Testes
```
npx supabase start            precisa de Docker
npm run conta                 duas contas tentando invadir uma à outra
python3 tools/navegador/roda.py conta conta_telas
```

| O quê | Resultado | Como |
|---|---|---|
| Motor, física, fases, saves | 503 verificações, todas certas; referência da física intocada | simulado, sem navegador |
| Validador | 45 fases, 0 erros | simulado |
| Jogo inteiro (replays, desafios, Papelaria, sem fim, Ano-Novo, sons, saves antigos) | 411 verificações | Chromium |
| Conta pela interface: cadastro, código errado, sair, sessão vencida, sem internet, servidor fora, internet lenta, duas contas no mesmo aparelho, jogo salvo antigo, apagar | 47 verificações | Chromium e Supabase local, com caixa de correio de mentira |
| Tela em 5 tamanhos (568×320 a 1024×768, e em pé) e segredos no jogo compilado | 10 verificações | Chromium |
| Duas contas independentes tentando se invadir | 59 verificações | Supabase local |
| As mesmas tentativas no `rabisco-dev` | todas certas, menos as que pedem acesso direto ao banco e a caixa de correio | banco real; contas de ensaio apagadas |
| E-mail de verdade (Brevo → Gmail), código de 8 números, apelido e conta ativa | funcionou, em 26/12/2026 | **iPhone do Thales, no Safari, na prévia** |
| No iPhone: sair e voltar, modo avião, sessão depois de fechar | **não testado** | |


## Limitações
- Entrega de e-mail conferida só para o Gmail. Android e Firefox não foram testados.
- A sessão fica no `localStorage`, como é o padrão do Supabase: quem usa o mesmo navegador usa a mesma conta.
- Quem recebe um código e não assina o apelido fica com uma conta vazia no Auth.
- O e-mail da conta não pode ser trocado ainda.
- Apagar a conta vale na hora; os registros técnicos do Supabase expiram sozinhos.

## Voltar atrás
- **Produção:** não mudou. É a v0.27.1, guardada em `estavel-v0.27.1` (commit `a48ba75`).
- **Desligar só a conta:** apague as duas variáveis na Vercel e publique de novo. O jogo volta a ser todo offline.
- **Jogos salvos:** o formato não mudou; a v0.27.1 abre um jogo salvo pela v0.28.0. As chaves `rabisco.conta*` e `rabisco.sessao` são ignoradas por ela.
- **Banco:** `drop table public.jogadores` e as funções. Nada do jogo depende disso.
