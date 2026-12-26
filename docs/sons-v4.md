# Pacote de sons V4 (v0.26.1)

11 arquivos em `public/sfx/`, exatamente como vieram. Os acertos acontecem em `src/audio.ts`, depois de decodificar. Nenhum som anterior foi trocado ou apagado.

| Som | Quando toca | Sem o arquivo |
|---|---|---|
| tictac_apoio 01/02 | o pé encosta na parede (25 ms antes de o corpo assentar, que é quando o desenho encosta) | passo e grave por código |
| tictac_impulso 01/02 | cada empurrão; mais forte no PERFEITO | chiado por código |
| tictac_escorrega | os pés cedem, 0,3 s depois do apoio; toca a 0,8 da velocidade para acompanhar a escorregada inteira | chiado por código |
| grampo_agarra 01/02 | a mão fecha no grampo | `regua_para` |
| grampo_solta 01/02 | ele solta; cedo demais sai mais baixo e mais grave | `jump` |
| descida_impulso | salto na ponta da descida, no lugar do pulo | `jump` |
| descida_grafite_loop | laço enquanto ele desliza no papel | `eraser_rub` repetido |

- **Variações:** rodízio, nunca a mesma duas vezes seguidas, com uma diferença de tom de 1 a 2%. Nas paredes o tom sobe 2% por apoio.
- **Laço:** `deslizar(f)` roda a cada quadro. De 335 a 955 de velocidade, o volume vai de 0,12 a 0,34 e o tom de 0,84 a 1,22. Entra em 35 ms, sai em 70 ms.
- **Escorregar:** 30 ms de saída no fim do arquivo (ele vinha cortado) e também quando o jogador empurra no meio da raspada.
- **Uma voz só:** os sons das três manobras dividem uma voz (`manobra`). O que chega encerra o anterior em 30 ms.
- **Cair da folha:** antes tocava a pancada de caixa no ar. Agora é a raspada, e a batida dos pés quando chegam ao chão.
- **Pausa, replay e ajustes:** `silencia()` para o laço e a manobra; o replay usa os mesmos eventos, e pular no tempo não dispara os sons do caminho.
- **Download:** só quem abre os Cadernos 6 e 7 ou o laboratório. A mesma lista agora traz mola, régua e lápis (V3), que esses dois cadernos usavam sem pedir.
- Virada de página, acerto e final dos Cadernos 6 e 7 chegaram depois, na v0.27.0: docs/sons-v5.md.
