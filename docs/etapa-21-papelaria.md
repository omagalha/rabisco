# Etapa 21 — Papelaria, Coleção e personalização (v0.21.0)

São 110 itens em nove coleções: 88 à venda por Grafite, 17 que só se ganham jogando e 5 de todo mundo. Nenhum muda a corrida. Não há pagamento de verdade em lugar nenhum.

## Como está dividido

| Arquivo | O que faz |
|---|---|
| `src/cosmeticos/tipos.ts` | O contrato de um item. Não existe campo para velocidade, salto ou resistência |
| `src/cosmeticos/catalogo.ts` | Uma linha por item: ID, nome, raridade, coleção, preço ou condição |
| `src/cosmeticos/inventario.ts` | O que é do jogador, favoritos e novidades |
| `src/cosmeticos/liberacao.ts` | A chave do modo de teste dos 17 personagens |
| `src/cosmeticos/desenho/` | Os desenhos. Só baixam para quem usa ou abre a loja |
| `src/estojo.ts` | Liga tudo ao jogo salvo: comprar, entregar prêmios, vestir |
| `src/vitrine.ts` | A tela da Papelaria, da Coleção e do provador |

A física, o Flow, a borracha e o gerador não importam nada disso. Um teste automático falha se algum dia importarem.

## Como cadastrar um cosmético novo

1. **Uma linha em `catalogo.ts`**, no grupo certo:
   `['chapeu-novo', 'Chapéu Novo', 'Descrição curta.', I, 'traco', 1200],`
   O último campo é o preço, ou então `nivel(30)`, `feito('id-da-conquista')`, `evento('id-do-evento', 2)` ou `livre`.
2. **Um desenho com o mesmo ID** em `cosmeticos/desenho/`: `acessorios.ts`, `panos.ts` (lenços), `rastros.ts`, `flow.ts` ou `vitorias.ts`. O começo de cada arquivo explica as coordenadas. O acessório é preso ao osso e acompanha sozinho todas as manobras.
3. **`npm test`**. Ele aponta desenho que falta, ID repetido, preço fora da faixa da raridade, conquista ou evento que não existe.
4. **`?loja=20000`** no endereço para ver e provar com Grafite de teste, sem tocar no jogo salvo de verdade.

Personagem novo: a aparência vai em `skin-presets.ts` e `skin-decor.ts`, e a linha em `PESSOAS`, no catálogo.

O ID é para sempre, porque é ele que fica no jogo salvo. Preço, nome e desenho podem mudar depois.

## Preços e condições

Faixas pedidas, todas respeitadas: comum 300–600, incomum 800–1.500, rara 2.000–3.500, épica 5.000–8.000, lendária 12.000–20.000.

| Raridade | Itens à venda | Soma |
|---|---|---|
| Comum | 19 | 8.350 |
| Incomum | 25 | 28.700 |
| Rara | 25 | 67.500 |
| Épica | 15 | 98.500 |
| Lendária | 4 | 63.000 |
| **Total** | **88** | **266.050** |

- **Personagens**: Rabisco (comum, livre); Urbano (comum, 500); Mensageiro (comum, 600); Origami (incomum, 900); Explorador (incomum, 1.200); Arquiteto (incomum, 1.300); Grafite (incomum, 1.500); Nanquim (rara, 2.400); Circuito (rara, 3.000); Ronin de Papel (rara, 3.500); Noel Rabiscado (rara, 2.800); Folia de Tinta (rara, 2.600); Abóbora de Papel (rara, 2.500); Meia-noite (rara, 3 desafios do evento ano-novo); Astral (épica, 6.000); Eclipse (épica, 8.000); Rei do Flow (lendária, 15.000); O Inapagável (lendária, nível 100); Mestre do Caderno (lendária, todas as 45 estrelas).
- **Lenços**: Vermelho Clássico (comum, livre); Lenço de Grafite (comum, 400); Azul Elétrico (incomum, 1.000); Papel Rasgado (incomum, 1.300); Bengala Doce (incomum, 1.200); Lenço Neon (rara, 2.200); Tinta Fluorescente (rara, 2.500); Lenço de Gelo (rara, 3.000); Bandeirada (rara, nível 25); Lenço da Virada (rara, 1 desafio do evento ano-novo); Lenço Dourado (épica, 6.000); Arco-íris (épica, 6.500); Lenço em Chamas (épica, 7.000); Lenço Astral (lendária, 14.000).
- **Acessórios**: Boné Escolar (comum, 300); Lápis na Orelha (comum, 300); Bandana (comum, 350); Gorro de Lã (comum, 400); Chapéu de Palha (comum, 450); Chapéu de Festa (comum, 500); Antenas (comum, 550); Fones de Ouvido (incomum, 900); Capuz (incomum, 1.000); Gorro de Natal (incomum, 1.000); Orelhas de Gato (incomum, 1.100); Chapéu de Explorador (incomum, 1.200); Chapéu de Bruxa (incomum, 1.300); Boné de Rabiscador (incomum, nível 10); Cartola (rara, 2.000); Boné com Hélice (rara, 2.200); Chifres (rara, 2.400); Chapéu de Mágico (rara, 2.600); Auréola (rara, 3.200); Capelo de Formatura (rara, conquista do caderno Entre Quadros); Chifres de Rena (rara, 2 desafios do evento natal); Capacete Futurista (épica, 5.500); Coroa (épica, 6.000); Coroa de Louros (épica, conquista v2-sete-paginas-ouro); Óculos Redondos (comum, 350); Bigode (comum, 450); Óculos Escuros (comum, 500); Tapa-olho (incomum, 900); Máscara Ninja (incomum, 1.200); Monóculo (rara, 2.100); Máscara de Fantasma (rara, 2.300); Óculos da Virada (rara, 2 desafios do evento ano-novo); Visor Neon (épica, 5.000); Mochila Escolar (incomum, 1.000); Bolsa de Carteiro (incomum, 1.100); Tubo de Projetos (incomum, 1.200); Asas de Morcego (rara, 3.000); Asas de Papel (épica, 7.000); Mochila a Jato (épica, 7.500); Pena de Ouro (lendária, conquista v2-2500-perfeitos); Gravata (comum, 350); Gravata-borboleta (comum, 400); Broche de Estrela (incomum, conquista quinze-estrelas); Medalha das Cem (lendária, conquista v2-vitorias-100).
- **Rastros**: Tinta (comum, livre); Linha Tracejada (comum, 450); Risco de Grafite (comum, 500); Pincelada de Nanquim (incomum, 1.100); Neve (incomum, 1.200); Papel Picado (incomum, 1.400); Revoada (rara, 2.600); Traço Neon (rara, 2.800); Poeira de Estrelas (rara, 3.300); Arco-íris (épica, 6.000); Pista em Chamas (épica, 7.500); Tinta Dourada (épica, nível 50); Cauda de Cometa (lendária, 16.000).
- **Efeitos de Flow**: Tinta (comum, livre); Esquadro (incomum, 1.300); Folhas ao Vento (incomum, 1.500); Estrelas em Órbita (rara, 3.000); Relâmpago (rara, 3.400); Assombração (rara, 2.800); Aura de Fogo (épica, 7.000); Selo Real (épica, 8.000); Constelação (lendária, 18.000); Traço Imparável (lendária, nível 75).
- **Vitórias**: Clássica (comum, livre); Braços ao Alto (comum, 400); Mortal (comum, 600); De Joelhos (incomum, 900); Confete (incomum, 1.000); Carimbo (rara, 2.500); Avião de Papel (rara, 2.800); Fogos (rara, 4 desafios do evento ano-novo); Assinatura (épica, 5.500); Página Estourada (lendária, conquista combo-100).

O que se ganha por habilidade não tem campo de preço: não há como pôr à venda por engano.

## Compra

Confere se está à venda, se já é dele e se há saldo; desconta, registra no extrato, entrega e grava tudo junto. Se o aparelho não conseguir gravar, volta tudo ao que era e a tela avisa. De 1.500 para cima, pede confirmação. A carteira guarda a prova de cada compra: se o inventário se estragar, os itens voltam sem nova cobrança.

Prêmios de nível, conquista e evento são entregues ao abrir o jogo e depois de cada corrida, inclusive os que já eram devidos, uma vez só.

## Modo de teste dos 17 personagens

`LIBERACAO.teste = true`: todos podem usar os 17 de antes, mas isso não é registrado como propriedade. Para valer os bloqueios, trocar para `false`. O endereço com `?loja=20000&valendo` mostra como fica.

**Política em aberto, a definir antes do lançamento comercial.** Ninguém ganhou esses personagens em definitivo. Falta decidir o que acontece com quem já corre com um personagem que passaria a custar Grafite. Do jeito que está, essa pessoa volta para o Rabisco. Sugestão: dar de presente, uma vez, o personagem que estiver em uso no dia.

O Inapagável e o Mestre do Caderno são novos e já nascem com condição.

## Simulação de compras (`npm run compras`)

Dia em que cada um consegue, jogando todos os dias. São corridas simuladas, não gente. Duas vidas de 180 dias por jogador.

| Jogador | 10 itens (do mais barato) | 25 itens | 50 itens | Só o Rei do Flow (15.000) |
|---|---|---|---|---|
| Iniciante, 10 min | 7º | 51º | mais de 180 | 55º |
| Casual, 10 min | 4º | 30º | 135º | 32º |
| Casual, 30 min | 2º | 15º | 73º | 16º |
| Casual, 60 min | 1º | 9º | 45º | 10º |
| Experiente, 60 min | 1º | 7º | 35º | 8º |

Ninguém completa o catálogo em 180 dias. Quem compra assim que pode quase não chega às épicas: 81 dias ou mais. Quem junta chega ao Rei bem antes. As primeiras semanas rendem muito mais, por causa dos prêmios que só saem uma vez.

## Testes

- 273 verificações automáticas, 41 delas da Papelaria, incluindo 3.000 tentativas de compra ao acaso com 10% de gravações falhando.
- 1.842 compras simuladas, 2% com falha de gravação: nenhum erro de conta, nenhum item em dobro.
- 1.800 corridas de campanha e 48 do modo sem fim: resultado idêntico ao da v0.20.0. No navegador, a mesma fase e a mesma pista sem fim, com e sem cosméticos, deram resultado idêntico.
- 44 acessórios em 8 manobras, 14 lenços em 5 posições e 18 personagens em 8 posições, conferidos por imagem. Também queda, derrota pela borracha, chegada e os três cadernos.
- Navegador: compra, desistência, toque duplo, gravação interrompida, recarregar, três jogos salvos, sem internet, e a v0.20.0 abrindo o jogo salvo novo.
- Auto no jogo de verdade, com relógio controlado: aparelho rápido, cosmético pesado e cenário pesado, cada um com a reação esperada.
- Jogo salvo da v0.20.0 aberto na v0.21.0: saldo, XP, fases e aparência iguais.
- Telas de 844×390, 667×375 e 568×320. Em pé, só o menu.

## Efeitos e níveis de gráfico

Rastros, auras e comemorações seguem Alto, Médio e Baixo. Personagem, lenço e acessórios são iguais em todos.

| | Alto | Médio | Baixo |
|---|---|---|---|
| Rastro | Todas as camadas e pingos | Menos pingos, sem a camada extra | O traço principal e poucos pingos |
| Aura | Completa | Cerca de três quartos das peças | Só o essencial para reconhecer |
| Comemoração | 44 confetes | 30 | 18 |

A regra está em `src/cosmeticos/carga.ts`: quem desenha um efeito novo usa `por(carga, alto, médio, baixo)`. "Menos efeitos" equivale ao Baixo. `npm test` falha se um efeito novo não ficar mais leve no Baixo, ou se sumir.

**Auto** (`src/automatico.ts`): se o jogo ficar lento, primeiro cedem o rastro e a aura. Se não ajudar, eles voltam e quem desce é o cenário. Se nem isso ajudar, tudo volta e ele para de tentar. A troca espera um trecho livre, nunca no meio de uma manobra.

## Desempenho

Tempo para desenhar cada efeito, pintura incluída, numa máquina sem placa de vídeo, em tela de densidade 2. Média dos 12 rastros e das 9 auras, na primeira prévia e agora:

| | Alto | Médio | Baixo |
|---|---|---|---|
| Rastros | 0,29 → 0,18 ms | 0,23 → 0,09 ms | 0,08 → 0,04 ms |
| Rastro mais pesado | 0,63 → 0,28 ms | 0,47 → 0,16 ms | 0,14 → 0,06 ms |
| Auras | 0,15 → 0,14 ms | 0,13 → 0,09 ms | 0,06 → 0,04 ms |

O maior ganho veio de pintar cada fio do rastro como uma forma só, em vez de um traço por quadro.

No quadro inteiro, a diferença entre tudo equipado e nada equipado ficou menor que a variação de uma medida para outra (até uns 4 ms no Alto). O que pesa é o cenário. Isto não mede FPS de celular.

O arquivo principal foi de 330 para 356 KB (132 KB comprimido). A loja (12 KB) e os desenhos (35 KB) baixam à parte.

## Limitações

- Não foi testado em iPhone de verdade nem no Safari.
- O evento de Natal ainda não existe no jogo, então os Chifres de Rena não podem ser ganhos.
- Loja e desenhos precisam de internet na primeira vez. Sem ela, o personagem aparece sem os enfeites e a corrida segue normal.
- Tudo fica no aparelho: quem sabe mexer no navegador consegue se dar Grafite. Antes de vender qualquer coisa, a economia precisa ir para um servidor.
- A opção premium é só um encaixe no código. Nenhum item usa.
