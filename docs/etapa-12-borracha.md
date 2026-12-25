# Etapa 12: a borracha (v0.12.0)
Todos os números estão em `src/regras.ts` (`borracha` e `beirada`).

- **Beirada:** quem sai andando da borda tem uma tentativa. Deslizar ↑ durante a câmera lenta faz ele se jogar e agarrar o outro lado; outro ↑ escala. Sem gesto a tempo, a queda é fatal. Agarrar leva a borracha ao Crítico; se ela já estava lá e o aviso de 1,2 s passou, ele é apagado pendurado.
- **Crítico:** ela se ergue e a sombra cobre o corredor. PERFEITO escapa (ela erra o bote e bate no papel), ÓTIMO segura, BOM custa 50 de folga: dois seguidos bastam para ser pego. Nele não há alívio automático.
- **Erros:** o custo cresce 45 a cada erro em sequência, e o recuo por acerto diminuiu.
- **Personalidade:** hesita quando você emenda acertos, bate na página no Perigo, arma o bote no Crítico e recua ao errar.
- **Som:** respiração, pancada, fuga e coração gerados por código; a trilha abafa com ela perto.

Simulação, 1.000 partidas por perfil (antes → depois). São jogadores simulados, não pessoas. O simulador passou a reagir ao escorregão com o mesmo tempo de reação que já usava na parede.

| Perfil | Conclui | Buraco | Borracha |
|---|---|---|---|
| Iniciante | 26 → 20% | 61 → 29% | 14 → 52% |
| Casual | 63 → 78% | 36 → 9% | 1 → 13% |
| Intermediário | 83 → 98% | 17 → 1% | 0 → 2% |
| Experiente | 96 → 100% | 4 → 0% | 0 → 0% |
| Distraído | 31 → 35% | 66 → 54% | 4 → 12% |
