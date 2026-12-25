# Etapa 17 — Sem Última Página (modo sem fim)

## Como funciona
| Parte | Arquivo |
|---|---|
| Sorteio com semente, um canal por assunto | `src/infinito/sorteio.ts` |
| Dificuldade por distância e marcos | `src/infinito/faixas.ts` |
| Trechos e estreias | `src/infinito/catalogo.ts` |
| Escolha, encaixe, mundos, avisos | `src/infinito/gerador.ts` |
| Marcas, por jogo salvo | `src/infinito/registro.ts` |
| Bancada `?dev=infinito` | `src/infinito/ferramentas.ts` |

1. O motor pede um trecho quando faltam 60 m de pista à frente (`Game.segue`), um por passo. O que fica 28 m atrás do corredor e da borracha é solto.
2. **A pista sai só da semente e de `VERSAO`.** Relógio, quadros e jeito de jogar não entram. Qualquer mudança que altere as pistas sobe `VERSAO`.
3. As coordenadas voltam 520 m sempre que passam de 1.040 m. O passo é múltiplo de todas as tramas do papel; a distância verdadeira é `base + x`.
4. Ondas: preparo, desafios, clímax, respiro. Peça nova sempre estreia sozinha e com pista de sobra; a ordem das últimas muda com a semente.
5. Encaixe: espaço mínimo medido entre as duas peças, somado à altura da queda, e nunca menos que o tempo de reação da faixa (0,75 s no Flow Máximo, no aperto máximo). Se nada serve, entra corrida livre.
6. A velocidade não sobe com a distância: quem acelera é o Flow. O que aperta é densidade, mistura e preço do erro, até os 5 km. Depois, para.
7. Cada corrida usa três papéis, um de cada mundo, desenhados antes de começar. A próxima semente é escolhida na tela de derrota.

`npm run infinito -- pista abc 1500` escreve uma pista; `robo`, `perfis`, `variedade` e `longo` são as medições abaixo.

## Resultados simulados (nenhum é de gente jogando)
Robô de tempo perfeito, com o Flow livre, travado no mínimo e travado no máximo:
```
2400 corridas, 6400 km, 140044 encaixes diferentes, com erro: 0
```
Perfis, 60 corridas cada, até 30 minutos. **Jogador simulado não cansa**, então Intermediário para cima vai mais longe do que uma pessoa:
```
Iniciante     metros: 10% 81  mediana 313  média 390  90% 780  | 1.1 min | chega a cada faixa: 100% 62% 13% 2% 0% 0% | buraco 32% borracha 68% sem fim (30 min) 0% | pontos 2536 combo 13 precisão 65%
   falha por peça: caixa-baixa 11.6  caixa-larga 19.6  caixa-alta 15.8  buraco 9.2  regua 12.2  parede 9.6  queda 10.4  mola 4.3  lapis-rolante 17.5  regua-desce 30.0  pagina-dobrada 6.4  regua-sobe 5.6
   derrota em: regua 25%  buraco 22%  parede 12%  queda 10%  caixa-baixa 8%
Casual        metros: 10% 143  mediana 1230  média 1608  90% 3536  | 4.2 min | chega a cada faixa: 100% 90% 72% 48% 12% 0% | buraco 33% borracha 67% sem fim (30 min) 0% | pontos 19019 combo 40 precisão 77%
   falha por peça: caixa-baixa 6.8  caixa-larga 6.6  caixa-alta 5.8  buraco 3.6  regua 5.4  parede 3.7  queda 4.3  mola 3.4  lapis-rolante 9.7  regua-desce 6.3  pagina-dobrada 2.4  regua-sobe 3.3
   derrota em: regua 23%  buraco 17%  queda 17%  caixa-baixa 7%  pagina-dobrada 7%
Intermediário metros: 10% 1645  mediana 9574  média 8350  90% 12434  | 20.3 min | chega a cada faixa: 100% 97% 97% 92% 87% 78% | buraco 17% borracha 45% sem fim (30 min) 38% | pontos 259725 combo 190 precisão 88%
   falha por peça: caixa-baixa 1.7  caixa-larga 1.7  caixa-alta 2.0  buraco 1.2  regua 1.8  parede 1.1  queda 1.4  mola 1.1  lapis-rolante 3.8  regua-desce 1.9  pagina-dobrada 0.7  regua-sobe 2.1
   derrota em: pagina-dobrada 15%  caixa-baixa 12%  buraco 8%  lapis-rolante 5%  queda 5%
Experiente    metros: 10% 12703  mediana 12874  média 12360  90% 12961  | 28.8 min | chega a cada faixa: 100% 100% 100% 100% 100% 97% | buraco 5% borracha 2% sem fim (30 min) 93% | pontos 426083 combo 602 precisão 95%
   falha por peça: caixa-baixa 0.4  caixa-larga 0.4  caixa-alta 0.5  buraco 0.3  regua 0.3  parede 0.3  queda 0.3  mola 0.2  lapis-rolante 0.7  regua-desce 0.4  pagina-dobrada 0.2  regua-sobe 0.3
   derrota em: pagina-dobrada 5%  buraco 2%
Especialista  metros: 10% 12998  mediana 13019  média 13017  90% 13036  | 30.0 min | chega a cada faixa: 100% 100% 100% 100% 100% 100% | buraco 0% borracha 0% sem fim (30 min) 100% | pontos 460425 combo 1560 precisão 99%
   falha por peça: caixa-baixa 0.0  caixa-larga 0.0  caixa-alta 0.0  buraco 0.0  regua 0.0  parede 0.0  queda 0.0  mola 0.0  lapis-rolante 0.0  regua-desce 0.0  pagina-dobrada 0.0  regua-sobe 0.0
   derrota em: 
Distraído     metros: 10% 97  mediana 479  média 645  90% 1561  | 1.8 min | chega a cada faixa: 100% 77% 28% 13% 0% 0% | buraco 83% borracha 17% sem fim (30 min) 0% | pontos 5167 combo 21 precisão 78%
   falha por peça: caixa-baixa 8.3  caixa-larga 10.3  caixa-alta 9.9  buraco 8.6  regua 6.1  parede 10.3  queda 6.2  mola 5.0  lapis-rolante 12.8  regua-desce 8.8  pagina-dobrada 9.4  regua-sobe 11.1
   derrota em: buraco 35%  regua 18%  pagina-dobrada 13%  caixa-baixa 8%  parede 8%
```
Variedade:
```
1000 pistas de 6 km, 1000 sequências distintas, 180148 trechos, 15.5 trocas de mundo por pista
categorias caixas 19%  estreia 4%  plataformas 15%  quedas 7%  escalada 15%  misto 14%  molas 12%  moveis 14%
três ou mais da mesma categoria em seguida: 1%; trecho seguro por falta de opção: 0
menos usados dobra 323, regua-que-desce 501, lapis 510, regua-que-sobe 574, dobra-longa 577, mola 699, dobra-e-caixa 763, tres-vaults 888 | mais usados fuga-pelo-telhado 4658, ilhas 4850, oficina 5419, tempestade 6312, torre 6621, acrobacia 7182
recusas {
  'peça ainda não apresentada': 130354,
  'repetido há pouco': 587697,
  'mesmo gesto vezes demais': 66294,
  'alto ou baixo demais': 221509
} | nunca usados: nenhum
```
Tempo longo:
```
5 min: 2.1 km, 0 erros, tempo | no máximo 17 obstáculos, 11 pisos, 3 páginas e avisos | maior coordenada 62490 | 6.7 µs por passo (primeiros 10%: 16.1, últimos 10%: 1.8) | memória 0.72 MB
15 min: 6.5 km, 0 erros, tempo | no máximo 21 obstáculos, 13 pisos, 3 páginas e avisos | maior coordenada 62613 | 2.9 µs por passo (primeiros 10%: 11.8, últimos 10%: 0.9) | memória 0.13 MB
30 min: 13.0 km, 0 erros, tempo | no máximo 21 obstáculos, 15 pisos, 3 páginas e avisos | maior coordenada 62613 | 1.7 µs por passo (primeiros 10%: 7.4, últimos 10%: 0.8) | memória 0.11 MB
60 min: 26.1 km, 0 erros, tempo | no máximo 22 obstáculos, 15 pisos, 3 páginas e avisos | maior coordenada 62613 | 1.8 µs por passo (primeiros 10%: 5.4, últimos 10%: 1.4) | memória 0.05 MB
```
No navegador, em ritmo real e sem GPU: pior quadro 12,8 ms no modo sem fim e 12,9 ms na campanha. Recentrar as coordenadas muda no máximo 9 de 255 na cor de um pixel.

## Problemas achados e corrigidos
- Depois de quedas altas o corredor aterrissa mais longe, e a tabela de espaços só valia para quedas médias: 101 de 450 pistas tinham um trecho apertado demais. `folgaMinima` agora recebe a altura.
- A página dobrada, sem resgate de beirada, concentrava as derrotas: ficou mais rara.
- O recuo da borracha era lido fora das regras dela, e uma faixa não conseguia mudá-lo.

## Preparado, sem interface
`sementeDoDia(data)` para o desafio diário. Acontecimentos `marco`, `faixa` e `distancia` em `atos.ts`, e os acumulados em `SemFim`, para conquistas.

## Limitações
- Dificuldade e duração reais dependem de gente jogando.
- Desempenho, calor e bateria em corrida longa precisam de um celular de verdade.
- A semente aparece no resultado, mas ainda não dá para digitar uma fora da bancada.
