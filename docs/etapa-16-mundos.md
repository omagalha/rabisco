# Etapa 16 — Três cadernos, quinze fases

## Simulação (100 partidas por perfil e fase, sementes espalhadas)
São jogadores simulados com a física de verdade, não pessoas. Repita com `npm run campanha 100 caderno-2`.

| Fase | m | tempo | conclui: Iniciante / Casual / Interm. / Exper. / Espec. | Distraído | derrotas do Casual: buraco / borracha | precisão Casual / Interm. | 2ª estrela, Casual | 3ª estrela, Interm. |
|---|---|---|---|---|---|---|---|---|
| 1-1 O Primeiro Rabisco | 482 | 79 s | 14 / 74 / 95 / 100 / 100 | 32 | 8 / 18 | 79% / 88% | 33 | 20 |
| 1-2 Lápis Apontado | 313 | 50 s | 42 / 90 / 99 / 100 / 100 | 85 | 0 / 10 | 77% / 88% | 34 | 26 |
| 1-3 Fora da Margem | 275 | 43 s | 33 / 74 / 99 / 100 / 100 | 31 | 14 / 12 | 80% / 88% | 34 | 40 |
| 1-4 Sem Espaço para Errar | 289 | 48 s | 28 / 70 / 95 / 100 / 100 | 44 | 3 / 27 | 82% / 89% | 37 | 19 |
| 1-5 Última Folha | 451 | 72 s | 12 / 69 / 95 / 100 / 100 | 33 | 8 / 23 | 79% / 88% | 30 | 19 |
| 2-1 Projeto Inacabado | 265 | 42 s | 61 / 94 / 99 / 100 / 100 | 74 | 1 / 5 | 80% / 89% | 51 | 36 |
| 2-2 Além das Medidas | 299 | 48 s | 59 / 88 / 100 / 100 / 100 | 71 | 2 / 10 | 81% / 89% | 58 | 35 |
| 2-3 Sob Construção | 303 | 52 s | 38 / 87 / 98 / 100 / 100 | 56 | 5 / 8 | 82% / 91% | 49 | 43 |
| 2-4 Quebrando a Geometria | 319 | 46 s | 22 / 67 / 83 / 95 / 100 | 23 | 23 / 10 | 83% / 90% | 54 | 52 |
| 2-5 Sem Limites | 401 | 64 s | 28 / 69 / 90 / 98 / 100 | 36 | 20 / 11 | 80% / 89% | 40 | 31 |
| 3-1 Primeiro Quadro | 276 | 46 s | 60 / 89 / 100 / 100 / 100 | 84 | 2 / 9 | 79% / 89% | 43 | 40 |
| 3-2 Tudo em Movimento | 312 | 50 s | 29 / 77 / 97 / 100 / 100 | 67 | 5 / 18 | 77% / 88% | 28 | 29 |
| 3-3 Entre as Réguas | 343 | 54 s | 33 / 79 / 98 / 100 / 100 | 67 | 5 / 16 | 79% / 88% | 32 | 26 |
| 3-4 Fora do Roteiro | 365 | 59 s | 20 / 72 / 96 / 100 / 100 | 47 | 7 / 21 | 79% / 88% | 26 | 17 |
| 3-5 Fim do Capítulo | 416 | 67 s | 14 / 76 / 97 / 100 / 100 | 53 | 1 / 23 | 79% / 88% | 31 | 28 |

Falha por peça (Casual, 150 partidas):
```
2-1 | 19 peças | falha por tipo: Caixa baixa 6%, Parede 4%, Mola 3%, Queda alta 3%, Caixa larga 5%, Buraco 3%, Página dobrada 2%, Régua 6% | peça mais difícil: caixa-baixa no metro 141 (7%) | maior concentração de derrotas: buraco (1% das partidas)
2-2 | 27 peças | falha por tipo: Mola 3%, Caixa baixa 6%, Queda alta 3%, Régua 4%, Caixa larga 6%, Buraco 4%, Caixa alta 7% | peça mais difícil: caixa-baixa no metro 203 (8%) | maior concentração de derrotas: buraco (4% das partidas)
2-3 | 31 peças | falha por tipo: Parede 3%, Queda alta 5%, Régua 5%, Buraco 3%, Mola 5%, Caixa larga 4% | peça mais difícil: regua no metro 77 (7%) | maior concentração de derrotas: buraco (3% das partidas)
2-4 | 25 peças | falha por tipo: Página dobrada 3%, Caixa baixa 6%, Buraco 3%, Caixa larga 7%, Régua 6%, Queda alta 0%, Parede 4% | peça mais difícil: caixa-larga no metro 103 (7%) | maior concentração de derrotas: pagina-dobrada (3% das partidas)
2-5 | 36 peças | falha por tipo: Caixa baixa 6%, Mola 3%, Página dobrada 4%, Parede 3%, Queda alta 3%, Buraco 3%, Régua 7%, Caixa larga 7%, Caixa alta 3% | peça mais difícil: caixa-larga no metro 349 (9%) | maior concentração de derrotas: pagina-dobrada (4% das partidas)
3-1 | 19 peças | falha por tipo: Caixa baixa 5%, Caixa larga 6%, Régua 5%, Lápis rolante 7%, Régua móvel, para embaixo 6%, Régua móvel, para em cima 8%, Caixa alta 8%, Buraco 3% | peça mais difícil: lapis-rolante no metro 254 (11%) | maior concentração de derrotas: buraco (3% das partidas)
3-2 | 32 peças | falha por tipo: Lápis rolante 9%, Caixa baixa 5%, Régua 4%, Caixa larga 8%, Buraco 3%, Caixa alta 4% | peça mais difícil: lapis-rolante no metro 134 (20%) | maior concentração de derrotas: buraco (2% das partidas)
3-3 | 28 peças | falha por tipo: Régua móvel, para embaixo 5%, Régua móvel, para em cima 6%, Caixa baixa 4%, Caixa larga 5%, Buraco 2%, Régua 7%, Caixa alta 8% | peça mais difícil: regua-sobe no metro 167 (10%) | maior concentração de derrotas: buraco (3% das partidas)
3-4 | 37 peças | falha por tipo: Lápis rolante 9%, Régua móvel, para em cima 7%, Parede 2%, Queda alta 3%, Régua móvel, para embaixo 5%, Buraco 3%, Régua 7%, Caixa larga 7%, Caixa baixa 8%, Caixa alta 6% | peça mais difícil: lapis-rolante no metro 347 (14%) | maior concentração de derrotas: buraco (3% das partidas)
3-5 | 43 peças | falha por tipo: Caixa larga 6%, Lápis rolante 8%, Caixa baixa 5%, Régua móvel, para em cima 6%, Caixa alta 4%, Parede 3%, Régua móvel, para embaixo 8%, Buraco 4%, Régua 8%, Queda alta 3% | peça mais difícil: lapis-rolante no metro 391 (11%) | maior concentração de derrotas: buraco (3% das partidas)
```
O robô de tempo perfeito termina as 15 com três estrelas e cumpre todos os desafios, menos os dois que pedem um susto (`fugas`) ou um resgate: esses só acontecem errando antes, e `npm test` confirma que acontecem.

**Correção de método:** até a etapa 15 as simulações usavam sementes em sequência (1, 2, 3…). O gerador repete padrões entre sementes vizinhas e um obstáculo qualquer parecia o dobro mais difícil. `npm run campanha` agora espalha as sementes; os números antigos variam até uns 5 pontos em relação a estes.

## Auditoria de desempenho
- Os "+8 %" de CPU relatados nas etapas 14 e 15 eram ruído: a mesma versão varia de 203 a 300 µs entre repetições, e **o número de operações de desenho por quadro é idêntico da v0.12 à v0.15** (69,9 traços, 13,9 preenchimentos, 6,3 imagens). Não havia o que otimizar.
- Memória: 60 reinícios seguidos e quatro voltas pelas 15 fases não crescem (código ~4,5 MB, telas entre 45 e 66 MB conforme o caderno).
- Física: 24 µs por quadro na 1-1, 37 na 3-5. Desenho por software, sem GPU: 1-5 e 3-5 empatam em ~7 ms.
- Código inicial: 195,9 → 211,6 kB (76,4 → 82,4 kB comprimido). Cada caderno (5 kB) e cada mundo visual (8 a 10 kB) só baixa quando é aberto.
- Desperdício encontrado e corrigido: lápis fora da tela eram desenhados.

## Decisões
- `planta` e `quadrinhos` continuam sendo páginas do Caderno 1. Os cadernos novos ganharam papéis próprios, `projeto` e `gibi`, e os alternam com os antigos.
- O que muda por mundo (efeito do acerto, virada de página, chegada, sujeira e resíduo da borracha, o que há depois da última folha) está em `src/cenas/`, num objeto `Estilo`. O Caderno 1 não passa por esse caminho e continua igual pixel por pixel.
- A moldura entre quadros some antes do chão para nunca parecer parede.
- Papel rasgado segue só no laboratório.
- Mola: vale o primeiro gesto. Antes, insistir rebaixava a nota.

## Sons a produzir (hoje são gerados por código)
| Arquivo | Duração | Comportamento |
|---|---|---|
| mola_comprime | 0,10–0,15 s | rangido curto de metal, quando ele pisa |
| mola_solta | 0,35–0,5 s | estalo agudo com cauda; 2 variações |
| pagina_dobra | 0,3–0,4 s | papel grosso chicoteando no salto; 2 variações |
| regua_desliza | 0,25–0,35 s | madeira ou plástico correndo num trilho; sobe e desce |
| regua_para | 0,08 s | batida seca, avisa que ela não vai mais mudar |
| lapis_rola | 0,8–1,0 s, em laço | madeira sextavada rolando, volume pela distância |
| impacto_tecnico | 0,15 s | lapiseira cravando no papel, PERFEITO na prancha |
| impacto_gibi | 0,2 s | carimbo de tinta com estalo, PERFEITO no gibi; 3 variações |
| virada_prancha | 0,4 s | folha grande desdobrando |
| virada_quadro | 0,25 s | corte seco com sopro curto |
| fim_prancha | 1,4 s | três dobras e uma pancada leve |
| fim_gibi | 1,2 s | moldura quebrando e silêncio de papel |
Formato: WAV mono, 44,1 kHz, sem silêncio no começo, pico em −3 dB.

## Limitações
- Dificuldade medida só com jogadores simulados.
- Desempenho medido sem GPU: celular de verdade ainda precisa confirmar.
