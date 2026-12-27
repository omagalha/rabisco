# Hospedagem do multiplayer

Pesquisa de 27/12/2026. **Nada foi contratado.** As páginas de preço dos fornecedores não abriram no ambiente do Claude: os números vêm de resultados de busca. **Confira no site antes de pagar.** Preços em dólar, sem IOF nem impostos.

## Resposta curta
Para o teste em família, o computador de casa basta. Quando quiser jogar pelo 4G, a sugestão é **uma máquina pequena em São Paulo, na faixa de US$ 5 por mês**. Colyseus Cloud dá menos trabalho e custa o triplo.

| Opção | Por mês | São Paulo? | Observação |
|---|---|---|---|
| **Vultr**, 1 processador e 1 GB | US$ 5 (site comparador, outubro/2026) | sim | 1 TB de tráfego. Atualização, segurança e certificado ficam conosco |
| **AWS Lightsail** | a partir de US$ 5; preço de São Paulo não confirmado | sim | em São Paulo, metade da franquia de dados; excedente US$ 0,15/GB |
| **Fly.io**, 512 MB | US$ 3,69 na região mais barata | preço não confirmado | varia por região. Publica direto do código |
| **Colyseus Cloud** | a partir de US$ 15 por localidade | não confirmado: anunciam 32 locais, sem lista | feito para isso. Crescer para várias máquinas soma US$ 100 (beta) |
| **Render** | US$ 7; tem grátis | **não** (Estados Unidos, Alemanha, Singapura) | |
| **Railway** | US$ 5, com US$ 5 de uso | América do Sul não encontrada | |
| **Hostinger KVM 1** | cerca de R$ 30 na promoção, R$ 60 na renovação | conferir | promoção pede contrato de 24 meses |

## Planos grátis
- **Render:** dorme após 15 minutos sem uso e leva cerca de 1 minuto para acordar; 750 horas por mês; fora do Brasil. Serve para experimentar, não para jogar bem.
- **Oracle Always Free:** 2 processadores ARM e 12 GB, segundo guias de 2026. Pode recolher máquina ociosa, e a nossa seria quase sempre ociosa. A região é escolhida no cadastro.
- **Colyseus Cloud e Fly.io:** sem plano grátis permanente encontrado.
- **Vercel e Supabase**, como usamos hoje, não rodam a sala.

## Capacidade
Medido aqui, sem internet: acompanhar uma pessoa ocupa cerca de **0,2% de um núcleo** só na física, e ela troca perto de 1,5 KB por segundo (uns 5 MB por hora). O servidor limita a 60 salas, 240 pessoas.
**Estimativa, não medida:** a máquina de 1 GB deve aguentar dezenas de salas com folga. Falta um teste de carga na máquina escolhida.

## Latência para o Brasil
**Valores típicos, não medidos por nós:** servidor em São Paulo, uns 10 a 60 ms de ida e volta; leste dos Estados Unidos, uns 120 a 180 ms; Europa, mais de 200 ms. O 4G soma mais.
A distância **não atrasa o seu corredor nem muda quem vence**. Ela só faz os outros aparecerem mais para trás: na prova, até 0,16 s com rede boa e perto de 0,8 s com rede ruim.

## Para crescer
1. Uma máquina em São Paulo.
2. Máquina maior: é só trocar o plano.
3. Várias máquinas: o Colyseus precisa de um Redis para saber em qual está cada sala. O código de hoje não faz isso.

Uma reinicialização do servidor encerra as corridas abertas. Publicar versão nova só com as salas vazias.

## Antes de ligar na internet
Endereço com `https`; `ORIGENS` só com o endereço do jogo; `PROXY=1` atrás de um proxy; só a chave **pública** do Supabase; alerta de gasto. E a sua autorização.
