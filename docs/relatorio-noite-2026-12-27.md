# Relatórios da noite de 27/12/2026

Produção continua na v0.27.1 (`a48ba75`), sem nenhuma mudança. Tudo abaixo é prévia. Nada foi testado em celular de verdade: só motor sem tela, Chromium neste computador, Supabase local e `rabisco-dev`.

---
# 1. v0.28.2 — Sincronização e segurança
**Commit** `ab116cc` · branch `estavel-v0.28.2` · [prévia](https://rabisco-3vdk49b8s-omagalhas-projects.vercel.app)

**Mudou:** o progresso sobe sozinho; sem internet, espera numa fila; dois aparelhos diferentes geram conflito que o jogador resolve, com cópia antes de trocar; jogo salvo estragado pode ser recuperado.

**Arquitetura:** o jogo salvo do aparelho continua sendo o principal. Cada envio leva a revisão que conhecia; se a nuvem andou, ninguém sobrescreve. Saldos nunca são somados. Trocar de conta não leva progresso junto. [Detalhes](etapa-28-2-sincronizacao.md)

**Testes:** motor completo; 221 verificações de conta e nuvem no banco local; 411 de navegador; 87 no `rabisco-dev` com contas fictícias já apagadas. A v0.27.1 e a v0.28.1 abrem o jogo salvo novo sem perder nada.

**Desempenho:** nenhum pedido durante a corrida. Quadro mediano 2,9 ms com a nuvem ligada e 3,3 desligada: na prática, igual. **Consumo:** um jogo salvo ocupa cerca de 3 KB no banco.

**Problemas e limites:** o código por e-mail vale 1 hora, e o combinado eram 10 minutos (só muda no painel). O plano grátis não tem cópia diária do banco.

**No celular:** Supabase → `rabisco-dev` → Authentication → Sign In / Providers → Email → Email OTP Expiration = `600`.

**Antes de abrir ao público:** Turnstile, `rabisco-prod` separado, política de privacidade, idade mínima. [Checklist](producao.md)

---
# 2. v0.28.3 — Papel rasgado: risco real
**Commit** `6bdf931` · branch `estavel-v0.28.3` · [prévia](https://rabisco-ftp1ntopi-omagalhas-projects.vercel.app)

**Mudou:** errar em cima do papel rasgado agora derruba, com aviso antes, rachaduras e ruptura. Vale só onde há papel: 5-1, 5-3, 5-4, 5-5, 7-4, 7-10 e o sem fim. Gravações e desafios antigos seguem na regra antiga. [Detalhes](etapa-28-3-papel-rasgado.md)

**Dificuldade (simulada, jogador casual conclui):** 5-1 67 → 47%, 5-5 61 → 48%, 7-4 60 → 45%. As outras três caem de 3 a 5 pontos. Sem erro, todas se vencem nos cinco estágios de velocidade (30 de 30).

**Testes:** 552 do motor; 45 fases e 19 testes sem erro; 48 de 48 gravações das duas regras; todos os grupos de navegador. Os testes de conta e nuvem não foram repetidos nela, mas foram na 0.29.0, que a inclui.

**Limites:** sons do papel ainda feitos por código. A tabela do sem fim recomeça (edição 3); os recordes da 2.0 ficam guardados.

---
# 3. v0.29.0 — Comunidade
**Commit** `62eff31` · branch `estavel-v0.29.0` · [prévia](https://rabisco-60djs5nf7-omagalhas-projects.vercel.app)

**Mudou:** menu → Comunidade, com rankings, perfil opcional (nasce fechado) e busca; cartão de jogador que vira imagem; toda corrida do ranking é refeita no servidor. Temporadas competitivas: só projeto. [Detalhes, trapaças que ainda passam e custo](etapa-29-comunidade.md)

**Testes:** 561 do motor; 52 no servidor local com 5 mil jogadores fictícios; 262 de conta, nuvem e Comunidade; 430 de navegador; ensaio no `rabisco-dev` com 3 contas fictícias, já apagadas. A sua conta não foi tocada.

**Defeitos achados e corrigidos:** corrida honesta recusada por 1 m contado depois da queda; tela que prometia ranking e largava em outra pista.

**Limites:** ranking público **ainda não deve abrir**: falta moderação, e um robô bem feito ou câmera lenta ainda passam. A corrida de 29 minutos só foi medida no servidor local; no `rabisco-dev`, até 11.

**Banco:** migração `20261227142731_comunidade` e função `corrida`, só no `rabisco-dev`. Só acrescentam; nada antigo mudou de formato. As prévias 0.28.x continuam funcionando com ele.

---
# 4. v0.30.0 — Estudo do multiplayer
Sem prévia: não está no jogo. [Estudo](estudo-multiplayer.md) · prova em `provas/salas/`.

**Resultado:** viável sem mudar a física. Quatro corredores simulados, 35 verificações certas: sala privada com código, largada junta (até 31 ms de diferença em rede ruim), queda de 3 s recuperada, quatro tipos de trapaça recusados.

**Limites:** servidor e aparelhos estavam no mesmo computador, com internet ruim de mentira. Nada contratado.

---
# 5. Revisão geral
- **Segurança:** nenhuma chave secreta, senha ou e-mail seu no repositório ou no pacote do jogo. Nomes de outros jogadores são sempre tratados antes de ir para a tela. As tabelas da Comunidade não abrem direto para ninguém. Avisos do Supabase: `rls_auto_enable` (criada pelo próprio Supabase, sem uso no jogo) e proteção de senha vazada (não usamos senha).
- **Qualidade:** `npm test`, compilação e validação das fases sem erro.
- **Desempenho:** a v0.29.0 calcula cada quadro em 2,3 a 2,7 ms (mediana), contra 2,1 a 2,7 da v0.27.1 em produção, nos quatro níveis de gráfico: igual na prática. A memória não mudou.

---
# O que precisa da sua decisão
1. Jogar 5-1, 5-5 e 7-4 e dizer se a dificuldade do papel ficou boa.
2. Aprovar a edição 3 do sem fim (tabela nova).
3. Quais versões podem ir para produção. Contas, nuvem e Comunidade ficam desligadas em produção enquanto ela não tiver banco próprio, e pedem antes o checklist; o papel rasgado, não.
4. Quem modera apelidos e corridas em revisão.
5. Visitante sem conta pode ver os rankings? Hoje, não.
6. Multiplayer: onde hospedar e quanto gastar por mês.
