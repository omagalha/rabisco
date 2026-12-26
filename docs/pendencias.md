# Pendências e decisões em aberto

Atualizado em 26/12/2026, com a v0.27.0 em produção. Nada daqui começa sem autorização do Thales.

## Esperando a avaliação dele, jogando a v0.27.0
- Descida, grampo e dobra derrubam cedo demais no modo sem fim? Na simulação, a distância mediana do jogador intermediário foi de 8.999 m no clássico para 3.717 m. Mudar isso agora exige a edição 3 das pistas.
- As manobras novas chegam cedo ou tarde demais?
- A troca de caderno engasga num celular de verdade?

## Defeito conhecido
- **Salto de velocidade em descidas seguidas.** Se ele entra numa rampa ainda com sobra da anterior, a velocidade pula (por exemplo, de 470 para 700). Num percurso perfeito acontece 11 vezes, em 6 fases do Caderno 7 (01, 05, 07, 08, 09 e 10); nenhuma fica impossível.
  - Onde: `src/physics.ts`, `desliza()` e o trecho `floor.desce` em `update`. `descV` e `descY` não são refeitos quando `emb` ainda não zerou.
  - Corrigir pede `FISICA 2`, novo balanceamento do Caderno 7 e uma regra para replays e desafios antigos que passam por essas rampas. Merece uma etapa própria.

## Nunca testado
- Celular de verdade, pelo Claude. Só simulação e Chromium sem placa de vídeo.
- Firefox.

## Antes do lançamento comercial
- Economia num servidor seguro: hoje a carteira vive no aparelho e pode ser editada.
- Política dos 17 personagens liberados para teste.
- Preços definitivos da Papelaria.

## Ideias já estudadas
- Pistas com caminhos alternativos: `docs/estudo-pistas-ramificadas.md`. É a ideia que mais empolga o Thales a longo prazo.
- Temporadas e ranking do modo sem fim: o formato já está pronto (`docs/etapa-27-sem-ultima-pagina-2.md`, parte 4); falta o servidor.

## Pequenas coisas
- Não há `package-lock.json` no repositório; as versões estão fixas no `package.json`. Incluir o arquivo muda como a Vercel instala: faça numa prévia.
