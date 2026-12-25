# Etapa 15: mecânicas ambientais (v0.15.0)
Cinco mecânicas prontas no motor, em percursos de teste (`/?lab`). A campanha não usa nenhuma.

Regra comum: **tudo o que se move depende da distância até o corredor, não do relógio**. O mesmo trecho chega sempre igual, em qualquer aparelho e em qualquer estágio do Flow. Números em `REGRAS.ambiente` e `REGRAS.janelas`.

| Mecânica | Gesto | Se errar |
|---|---|---|
| Papel rasgado | nenhum: cobra ritmo | começa a ceder 0,16 s depois do contato e persegue a 97% da corrida normal. Quem não erra nunca é alcançado; quem perde ritmo em cima dele cai |
| Mola | ↑ ao pisar | bate na parede e escala devagar |
| Régua móvel | ↑ ou ↓, conforme onde ela parar | tropeço. Fica parada na posição final nos últimos 330 (0,7 a 1 s) |
| Lápis rolante | ↑ antes dele | tropeço |
| Página dobrada | ↑ na ponta | queda. O vão é grande demais para agarrar a beirada quando faltam mais de 235 |

Fora desta etapa: grafite escorregadio e gota de tinta (como descritos, mexem na resposta dos controles; precisam virar leitura, não punição) e ventilador (pede um gesto no ar que ainda não existe).

## Manobras em estudo
- **Balanço em barras:** ↑ agarra, ↑ solta. O segundo gesto no auge do arco daria a nota. Reaproveita `hang` e o arco da mola. A mais promissora.
- **Parede a parede:** poço estreito, ↑ a cada contato, três a cinco vezes em ritmo. Precisa que ele ande para trás por um instante: câmera e borracha supõem avanço.
- **Superfície inclinada:** `subida()` já dá chão com altura variável; falta velocidade que muda com a inclinação e desenho de chão inclinado longo.

## Sugestão de uso
Fora das Linhas (planta): mola e página dobrada. Entre Quadros (quadrinhos): lápis rolante e régua móvel. Página Rasgada: papel rasgado como regra do mundo.
