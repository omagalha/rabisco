# Pendências e decisões em aberto

Atualizado em 28/12/2026, com a v0.31.0 em produção. Nada daqui começa sem autorização do Thales. Resumo da última noite de trabalho: [relatórios](relatorio-noite-2026-12-27.md).

## Prioridade 1: conferir no aparelho
- **Jogar a v0.31.0 num celular de verdade**, principalmente quedas altas e o Caderno 7. O Claude só testa em simulação e no Chromium sem placa de vídeo.
- **Ano-Novo:** o evento começa sozinho à 0h de 30/12 e termina à 0h de 7/1. Vale olhar o menu nesses dois dias.

## O que falta para ligar contas, Comunidade e Multiplayer na produção
A v0.30.0 foi para a produção em 27/12/2026 **sem** essas três partes: elas não aparecem no menu, porque o banco de testes não pode ser o oficial. Falta criar o `rabisco-prod` (checklist em `docs/producao.md`), a política de privacidade e, para o multiplayer, um servidor contratado. **Plano completo, custos e seis decisões do Thales:** [plano-producao-online.md](plano-producao-online.md) (28/12/2026, só plano).

## Prioridade 2: decisões do Thales
- **Oficina (v0.32.0, em prévia):** criar uma pista inteira no celular e dizer onde o dedo se atrapalha. Decidir se vai para a produção. As pistas ficam só no aparelho; levá-las para a nuvem da conta é etapa futura. [Detalhes](etapa-32-oficina.md).
- **Além do Caminho (v0.31.0):** aprovado e publicado em 28/12. Falta jogar no celular. Vale reparar se dá tempo de ler as placas, se os dois caminhos parecem diferentes de verdade e se o escondido está bem escondido. [Detalhes](etapa-31-alem-do-caminho.md).
- **Decidido em 27/12:** responsável pessoa física nos testes; sem despesa nova, US$ 50 por mês só como teto futuro; aplicativo em branch separada; sem chat aberto no começo. Faltam idade mínima, domínio e quem modera ([plano](plano-producao-online.md)).
- **Contas (v0.28.0, em prévia):** e-mail e entrada já funcionam no iPhone; **mudar no painel a validade do código para 600 segundos**: medido em 27/12, ele vale 1 hora (Authentication → Sign In / Providers → Email → Email OTP Expiration).
- **Nuvem (v0.28.2, em prévia):** testar no iPhone, com e sem internet e com dois aparelhos.
- **Papel rasgado fatal (v0.28.3, em prévia):** jogar 5-1, 5-5 e 7-4 no iPhone. Decidido em 27/12: a dificuldade nova fica. Na simulação, o casual conclui de 13 a 20 pontos a menos nessas três ([tabela](etapa-28-3-papel-rasgado.md)).
- **Sem Última Página, edição 3:** a regra nova abriu uma tabela de recordes nova; os da 2.0 ficam guardados. **Aprovada em 27/12.**
- **Comunidade (v0.29.0, em prévia):** se o botão no menu fica onde está. Ranking público só depois do [que ainda passa](etapa-29-comunidade.md).
- **Multiplayer (v0.30.0, alfa):** testar em casa em três celulares, um deles iPhone ([passo a passo](etapa-30-multiplayer.md)); depois, decidir as quatro perguntas do fim do documento. Hospedagem: [comparação](etapa-30-hospedagem.md); decisão de 27/12: não contratar ainda.
- **Painel do dono e rankings abertos:** só [projeto](projeto-painel-administrativo.md). Decidido em 27/12: ele quer o painel; ver ranking é livre, disputar pede conta.
- **Antes de abrir contas ao público:** Turnstile, `rabisco-prod`, política de privacidade e o resto do checklist em `docs/producao.md`.
- **Sem Última Página 2.0: manter ou aliviar?** Na simulação, descida, grampo e dobra não têm beirada para se segurar, e pesam mais para o jogador intermediário: distância mediana de 8.999 m no clássico para 4.696 m no 2.0 (60 corridas por perfil). Ninguém fica diante de passagem impossível. Mudar exige a edição 4 das pistas.
- **Chapéu do Natal** (`chifres-rena`): o item depende do evento de Natal, que está desligado. Hoje ninguém consegue ganhá-lo. Ligar o Natal em 2027 ou dar outro caminho?
- **21 sons ainda são feitos por código**, à espera de arquivo: 7 da Supercorrida, 6 dos Cadernos 4 e 5 e 8 da história. A lista está no alto de `src/audio.ts`.

## Prioridade 3: visual, pode esperar
- Nas entradas de vault (`lazy` e `dash`), as pernas passam para a frente muito depressa, em 2 ou 3 quadros. Suavizar pede redesenhar as poses e a avaliação dele.
- Mão e pé encurtam até 8 unidades encostados na parede do salto entre paredes. Quase não se vê.
- No rolamento, um elo do lenço estica em 7% dos quadros.
- Em quedas de 450 a 500, o chão de baixo aparece cerca de 0,6 s antes do gesto, contra 1,5 s do obstáculo comum. Mostrar antes poria o corredor atrás do placar.
- Estrelas de algumas fases ficam sobre os rabiscos do mapa ("Quebrando a Geometria", "Papel Frágil").

## Não é defeito
- **Aceleração em descidas seguidas.** Intencional, por decisão do Thales na v0.27.1. Veja `docs/mecanicas.md`.

## Nunca testado
- Celular de verdade, pelo Claude.
- Firefox e Safari de verdade. Só o motor de cálculo do Safari foi conferido, na v0.25.

## Antes do lançamento comercial
- Economia num servidor seguro: hoje a carteira vive no aparelho e pode ser editada.
- Política dos 17 personagens liberados para teste.
- Preços definitivos da Papelaria.

## Ideias já estudadas
- Pistas com caminhos alternativos: `docs/estudo-pistas-ramificadas.md`. É a ideia que mais empolga o Thales a longo prazo.
- Temporadas e ranking do modo sem fim: o formato já está pronto (`docs/etapa-27-sem-ultima-pagina-2.md`, parte 4); falta o servidor.

## Pequenas coisas
- Não há `package-lock.json` no repositório; as versões estão fixas no `package.json`. Incluir o arquivo muda como a Vercel instala: faça numa prévia.
