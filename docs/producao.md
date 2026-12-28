# Preparar o ambiente de produção

Nada aqui foi contratado nem ligado. O jogo oficial (v0.30.0) segue **sem conta e sem banco**. Plano completo e custos: [plano-producao-online.md](plano-producao-online.md).

## Dois ambientes, nunca misturados
| | Desenvolvimento | Produção |
|---|---|---|
| Banco | `rabisco-dev` | `rabisco-prod` (**ainda não existe**) |
| Vercel | só prévias (Preview) | só Production |
| Contas | de teste | de verdade |

Os jogos do `rabisco-dev` não vão para a produção: lá todos criam conta de novo, e o jogo do aparelho sobe outra vez.

## Variáveis
| Nome | Onde | Segredo? |
|---|---|---|
| `VITE_SUPABASE_URL` | Vercel, um valor por ambiente | não |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Vercel, um valor por ambiente | não |
| Senha do Brevo, chave secreta do Turnstile | **só** no painel do Supabase | sim |
| `service_role`, `sb_secret_…`, senha do banco | em lugar nenhum do jogo | sim |

Tudo o que começa com `VITE_` vai para dentro do jogo e qualquer um lê.

## Migrações
Em `supabase/migrations`, numeradas e nunca editadas depois de aplicadas. Ordem: banco local (`npx supabase db reset --local`) → `npm run conta` → `rabisco-dev` → prévia → `rabisco-prod` → produção. O banco muda antes do jogo, e toda migração aceita a versão anterior do jogo.

## Abrir a produção (quando ele autorizar)
1. Criar o `rabisco-prod`, de preferência no plano Pro (backup diário, sem pausa).
2. Aplicar as migrações e rodar `tools/conta.mjs` com contas de ensaio.
3. Ligar SMTP, modelos de e-mail, validade de 600 segundos, limites e Turnstile.
4. Pôr as duas variáveis no alvo Production da Vercel, com os valores do `rabisco-prod`.
5. Prévia apontada para ele, checklist, autorização, publicação.

## Backup e recuperação
- **Plano grátis:** o Supabase não oferece cópia diária; recomenda exportar com `supabase db dump`. **Pro:** cópia diária, 7 dias.
- Antes de cada migração na produção: `supabase db dump` guardado fora do Supabase e fora do GitHub, porque tem e-mails.
- **Ensaiar a volta** num projeto vazio antes de abrir ao público. Cópia nunca testada não conta.
- **Um jogador perdeu o jogo:** Meu Caderno → Conta → Cópias; depois, as cópias da nuvem. Nunca editar saldo à mão no banco.
- **Banco fora do ar:** o jogo continua nos aparelhos e a fila sobe quando ele voltar.
- **Voltar o banco um dia:** aparelhos à frente da nuvem caem em Conflito e o jogador escolhe. Nada se perde sozinho.

## Monitorar
Sem serviço novo, uma vez por semana: Supabase → Advisors, Logs → Auth (erros e códigos) e Usage; Brevo → entregues e devolvidos. Sinais de alarme: pico de códigos pedidos, muitos `conflito` ou `muitos_hoje`, banco acima de 70%.
Erros dentro do jogo ainda não são recolhidos. Um serviço para isso recebe dados do jogador e muda a política de privacidade: decisão do Thales.

## Checklist de segurança
- [x] RLS em todas as tabelas; testes de invasão entre contas
- [x] Nenhuma chave secreta no código, no GitHub ou no jogo
- [x] Limite de tamanho, de ritmo e diário
- [x] Apagar a conta apaga os dados; baixar os próprios dados
- [ ] Código valendo 600 segundos (hoje, 3.600 no painel)
- [ ] Turnstile
- [ ] Testes no iPhone e num Android fraco
- [ ] Domínio próprio no remetente (SPF, DKIM e DMARC)
- [ ] Backup e volta ensaiados
- [ ] Verificação em duas etapas nas contas do Supabase, Vercel, GitHub, Brevo e Cloudflare
- [ ] Política de privacidade revista por advogado e publicada

## Turnstile (barreira contra robôs)
O Supabase já aceita o Turnstile; o jogo só precisa mostrar o desafio e mandar a resposta junto com o pedido do código. **Ainda não está no jogo**, porque depende de chaves que não existem.

A ordem importa: ligar no Supabase antes de o jogo mandar a resposta **impede todo mundo de entrar**.
1. **Thales, pelo celular:** em dash.cloudflare.com, criar conta grátis → Turnstile → adicionar widget. Nome `RABISCO`, modo Managed, domínios `rabisco-jade.vercel.app`, o endereço da prévia e `localhost`.
2. Enviar ao Claude só a **Sitekey**, que é pública. A **Secret Key** não vai para o chat.
3. Claude põe o desafio na tela de entrada e publica a prévia.
4. **Só então**, no Supabase: Settings → Authentication → Bot and Abuse Protection → Enable CAPTCHA protection → Turnstile → colar a Secret Key.
5. Testar a entrada. Se falhar, desligar a chave do passo 4 e tudo volta.

Na tela de entrada, o jogo passará a falar com a Cloudflare: entra na política de privacidade. Quem joga sem conta não passa por isso.

## Custo conforme cresce
Tamanho medido no banco local: um jogo salvo comum tem de 10 a 13 mil letras e ocupa cerca de 3 KB, já comprimido. Com 10 cópias, uns 35 KB por jogo; com folga para índices e jogos maiores, conto **100 KB por conta**. As contas abaixo são estimativa, não medição com público.

| Contas ativas por mês | Banco | Gravações por dia (5 por pessoa ativa no dia, 20% ativos) | Supabase |
|---|---|---|---|
| 100 | 10 MB | 100 | grátis |
| 1.000 | 100 MB | 1.000 | grátis pelo espaço; Pro pela segurança |
| 5.000 | 500 MB | 5.000 | limite do grátis: Pro, US$ 25/mês |
| 50.000 | 5 GB | 50.000 | Pro, US$ 25/mês, se o servidor pequeno aguentar |
| 100.000 | 10 GB | 100.000 | Pro com excedente e talvez servidor maior |

- O **e-mail** aperta antes do banco: o plano grátis do Brevo tem limite diário de envios. Cada entrada gasta um.
- A Vercel no plano gratuito é para uso não comercial: rever antes de ganhar dinheiro com o jogo.
- Multiplayer é à parte: Colyseus Cloud a partir de US$ 15 por mês por localidade.
- Preços vistos em dezembro de 2026; conferir em supabase.com/pricing antes de contratar. No Pro, manter o teto de gasto ligado.

Fontes: [backups](https://supabase.com/docs/guides/platform/backups), [Turnstile no Supabase](https://supabase.com/docs/guides/auth/auth-captcha), [limites](https://supabase.com/docs/guides/auth/rate-limits), [sessões](https://supabase.com/docs/guides/auth/sessions), [Colyseus](https://colyseus.io/pricing).
