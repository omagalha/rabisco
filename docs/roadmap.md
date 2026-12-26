# RABISCO: roadmap futuro

Referência para as próximas atualizações, definida por Thales em 25/12/2026, com a v0.25.2 em produção.

**Nada daqui está em andamento. Nenhuma etapa começa sem autorização dele.**

## Princípios inegociáveis

- Nunca implementar pay-to-win.
- Monetização exclusivamente cosmética.
- Nenhuma vantagem competitiva comprável.
- Anúncios jamais interrompem corridas.
- Nenhum sistema de energia limitando partidas.
- Preservar a identidade visual do RABISCO.

## Gameplay

- [ ] Salto entre paredes (Tic-Tac).
- [ ] Caminhos alternativos com diferentes riscos e dificuldades.
- [ ] Fragmentos secretos e fases ocultas.
- [ ] Virada de página durante momentos especiais.
- [ ] Novas manobras contextuais de parkour.

## Campanha

- [ ] Expandir os cadernos para 10 a 15 fases cada.
- [ ] Alcançar 100 fases oficiais para o lançamento comercial.
- [ ] Continuar adicionando cadernos após o lançamento.
- [ ] Expandir a história sem revelar prematuramente os mistérios.

## Multiplayer

- [ ] Corridas de 2, 4 e 8 jogadores.
- [ ] Salas privadas, partidas casuais e ranqueadas.
- [ ] Rankings mundiais e temporadas competitivas.
- [ ] Recompensas em Grafite por desempenho.
- [ ] Igualdade absoluta de atributos entre jogadores.

## Oficina do Desenhista

- [ ] Editor de pistas criadas pela comunidade.
- [ ] Validação obrigatória antes da publicação.
- [ ] Pistas compatíveis com multiplayer.
- [ ] Avaliações, favoritos e recordes.
- [ ] Progressão própria para criadores.
- [ ] Recompensas por qualidade e popularidade legítima.
- [ ] Destaque semanal das melhores pistas.

## Conteúdo contínuo

- [ ] Eventos sazonais seguindo o calendário.
- [ ] Novas skins, acessórios, conquistas e desafios.
- [ ] Cadernos temáticos e recompensas exclusivas.
- [ ] Internacionalização.

---

## Notas técnicas

Observações do Claude para quando cada etapa for discutida. Não são decisões.

- **100 fases.** Hoje são 5 cadernos com 5 fases, 25 ao todo. Com 10 a 15 fases por caderno, os 5 atuais chegam a 50 ou 75. Para 100, são precisos de 7 a 10 cadernos.
- **Fases novas em cadernos antigos** entram no fim, com IDs próprios. Os IDs e percursos atuais não mudam: saves, estrelas, conquistas, replays e desafios por link dependem deles. A última fase de cada caderno, hoje a 5, tem final e cena próprios, e concluir o caderno abre o seguinte: isso precisa de uma regra antes da expansão, para ninguém perder o que já abriu.
- **Conquistas de estrelas** continuam contando só as fases originais. Fases novas pedem conquistas novas.
- **Caminhos alternativos** são a mudança mais funda no motor, que supõe uma pista só. Decidir antes do multiplayer e da Oficina, porque os dois dependem do formato da pista. Fragmentos secretos vêm junto.
- **Contas e servidor (0.26.0)** vêm antes de rankings, multiplayer, Oficina e de qualquer Grafite competitivo. Hoje a carteira vive no aparelho e pode ser editada.
- **Corridas ranqueadas** só valem depois de refeitas no servidor. A peça para isso já existe (`src/replay/desafio.ts`, `refaz`). Ela pega resultado inventado, mas não um robô que jogue de verdade.
- **Oficina** precisa de moderação, limites de tamanho e proteção contra popularidade falsa, além da validação de que a pista pode ser vencida.
- **Internacionalização** fica mais barata se vier antes de triplicar as fases e a história: hoje os textos estão espalhados pelo código.

Avaliação das mecânicas do Laboratório 2.0: [`laboratorio-2.md`](laboratorio-2.md).

## Já previsto antes deste documento

0.26.0 contas e nuvem · 0.27.0 rankings · 0.28.0 multiplayer. Antes do lançamento comercial: economia num servidor seguro, política dos 17 personagens liberados para teste e preços da Papelaria.
