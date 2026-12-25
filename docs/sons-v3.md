# Pacote de sons V3 (v0.17.1)

16 arquivos em `public/sfx/`, exatamente como vieram. Os acertos acontecem em `src/audio.ts` depois de decodificar, então trocar um arquivo por uma versão nova não exige nenhuma ferramenta.

| Som | Quando toca | Sem o arquivo |
|---|---|---|
| mola_comprime | ~0,09 s antes do disparo, com o gesto já feito (a mola solta no próprio contato) | nada |
| mola_solta 01/02 | lançamento | som por código |
| pagina_dobra 01/02 | salto da rampa; começa em 75 e 100 ms para o estalo cair no salto | som por código |
| regua_desliza | início da última troca de altura, uma vez por régua | som por código |
| regua_para | quando ela trava, a 330 de distância | nada |
| lapis_rola | laço único do lápis mais próximo, volume pela distância | batidinhas por código |
| impacto_tecnico | PERFEITO nas páginas do mundo técnico, no lugar de `perfect` | `perfect` |
| impacto_gibi 01–03 | PERFEITO nas páginas de gibi, em rodízio | `perfect` |
| virada_prancha, virada_quadro | entrada numa página desses mundos | `page_turn` |
| fim_prancha, fim_gibi | tela de conclusão, com a pancada no carimbo e a quebra na moldura | nada |

- O ÓTIMO continua com o `perfect` baixo em todos os mundos. O Caderno 1 e o laboratório (que não tem mundo) usam o PERFEITO de sempre.
- **Laço do lápis:** ele bate a cada 75,5 ms e o arquivo tem 850 ms, 11,26 batidas. O laço fecha em 830 ms (`EMENDA`), 11 batidas exatas. Uma versão nova do arquivo pede conferir esse número.
- `trazer(mundo)` baixa só o pacote do caderno aberto; modo sem fim e laboratório pedem os dois. Quem está no Caderno 1 não baixa nada disso.
- `silencia()` para os laços na pausa; `corta()`, ao minimizar; o resto para sozinho no quadro seguinte.
- Não testado no Safari de verdade: só no Chromium, inclusive com `webkitAudioContext` e decodificação por callback.
