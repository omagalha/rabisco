# Projeto: painel do dono e rankings abertos

**Só projeto. Nada disto existe ainda, e nada começa sem autorização do Thales.**

## Painel administrativo
Um endereço separado do jogo, só para o Thales. Fica fora do pacote do jogo, para ninguém encontrar nem uma pista dele lá.

| Área | O que faz |
|---|---|
| Apelidos | Lista de novos e denunciados; aprovar, trocar por um nome neutro, bloquear palavra |
| Corridas suspeitas | As que o conferente marcou, com motivo e replay; confirmar ou tirar do ranking |
| Denúncias | Quem foi denunciado, por quê, quantas vezes; arquivar ou agir. Quem denunciou nunca aparece para o denunciado |
| Contas | Suspender dos rankings e das salas, com prazo e motivo; desfazer |
| Eventos | Ligar, desligar e marcar datas, com prévia |

### Segurança
- Entrada por conta e **segundo fator** (aplicativo de códigos), obrigatório.
- Quem é administrador fica numa tabela que o jogo não lê nem escreve. Nunca em dado que a pessoa possa editar na própria conta.
- Toda ação passa por uma função do servidor que confere sessão, segundo fator e permissão. A chave secreta fica só no servidor.
- **Diário que não se apaga:** quem, quando, o quê, por quê, e como estava antes.
- Suspender não apaga nada: jogo salvo, moedas e campanha continuam da pessoa. Ela vê o motivo e como contestar.
- O painel mostra o mínimo. E-mail só quando for preciso, e a consulta fica no diário.

### Ordem sugerida
1. Tabelas de administrador e diário, e a entrada com segundo fator.
2. Corridas suspeitas e apelidos: já existem dados para isso.
3. Botão de denunciar no jogo e a fila de denúncias.
4. Suspensões. 5. Eventos.

## Rankings para quem não tem conta
Decisão do Thales em 27/12/2026: **ver é livre, disputar pede conta.**

- Uma função de leitura no servidor entrega só: posição, apelido, aparência e resultado, **de quem abriu o próprio perfil**. Perfil fechado some dali na hora.
- Nunca saem: e-mail, número interno da conta, código do jogador, datas de uso, jogo salvo.
- Só o topo (100 primeiros), com limite de pedidos e resposta guardada por 1 minuto, para não virar coleta de dados.
- O visitante vê o convite "assine o caderno para disputar". Ele não busca jogador pelo nome.
- Antes de abrir: avisar no perfil, em palavras simples, que "aberto" passa a incluir quem não tem conta, e **pedir de novo a escolha** de quem já abriu. Quem abriu antes aceitou outra coisa.
- Pede também a política de privacidade pronta e a moderação de apelidos funcionando.

## Decisões pendentes
1. Alguém além do Thales terá acesso?
2. Quanto tempo guardar denúncias e o diário?
3. Suspensão da conta vale para as salas privadas ou só para os rankings?
