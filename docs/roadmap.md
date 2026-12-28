# RABISCO: roadmap

Definido pelo Thales. Revisto em 26/12/2026, com a v0.27.1 em produção; em 27/12/2026 foi publicada a v0.30.0, e em 28/12/2026 a v0.31.0.

**Nenhuma etapa começa sem autorização dele.**

## Princípios inegociáveis
- Nunca implementar pay-to-win. Nenhuma vantagem competitiva comprável.
- Monetização exclusivamente cosmética.
- Nenhum sistema de energia limitando partidas.
- Anúncios jamais interrompem corridas.
- Preservar a identidade visual do RABISCO.
- Qualidade antes de quantidade.
- Não revelar o mistério do Desenhista sem autorização dele.

## Implementado
- [x] 7 cadernos, 45 fases, 135 estrelas, história e diário
- [x] Salto entre paredes, grampo, descida de papel e Supercorrida
- [x] Sem Última Página 2.0 e Corrida do Dia
- [x] Gravações, fantasmas, desafio por link e treino
- [x] Grafite, XP, Papelaria, Coleção, Álbum e Meu Caderno
- [x] Missões, calendário e o evento Virada de Página

## Experimental
Só em endereços de teste: Laboratório 2.0 (`?lab2`) e bancadas (`?dev=`). Os 17 personagens estão liberados só para teste.

## Próximas etapas
| Versão | Etapa |
|---|---|
| 0.28.0 | Contas: publicada na v0.30.0, desligada até existir o banco oficial |
| 0.28.1 | Guardar o jogo na nuvem, à mão: publicada na v0.30.0, desligada até existir o banco oficial |
| 0.28.2 | Sincronização automática e segurança: publicada na v0.30.0, desligada até existir o banco oficial |
| 0.28.3 | Papel desmoronável com erro fatal, sinalização antecipada e compatibilidade com replays antigos: em produção na v0.30.0 |
| 0.29.0 | Perfis públicos e rankings, com a corrida conferida no servidor: publicada na v0.30.0, desligada até existir o banco oficial |
| 0.30.0 | Multiplayer privado para até quatro jogadores, com Colyseus: alfa pronta para o teste em casa, sem servidor contratado: [como testar](etapa-30-multiplayer.md) |
| 0.31.0 | Caminhos alternativos e fragmentos secretos: em produção, [detalhes](etapa-31-alem-do-caminho.md) |
| (sem número) | Aplicativo para Android e iPhone, numa branch separada, quando o Thales estiver no computador |
| 0.32.0 | Oficina do Desenhista e criação de pistas: em prévia, [detalhes](etapa-32-oficina.md) |
| 0.33.0 em diante | Expansão para pelo menos 100 fases |

## Objetivos futuros
- Progressão e recompensas para criadores de pistas
- Pistas comunitárias compatíveis com multiplayer
- Temporadas competitivas
- Eventos sazonais contínuos
- Internacionalização
- Monetização exclusivamente cosmética
- Lançamento comercial

## O que cada etapa já tem combinado
**Multiplayer.** Começa com salas privadas de 2 a 4 (0.30.0); projeto em `online-futuro.md`. Mais tarde, corridas de até 8. Salas privadas, casuais e ranqueadas. Recompensa em Grafite por desempenho. Igualdade absoluta de atributos.

**Oficina.** Validação obrigatória antes de publicar. Avaliações, favoritos e recordes. Recompensa por qualidade e popularidade legítima. Destaque semanal.

**100 fases.** De 10 a 15 por caderno, e cadernos novos depois do lançamento. A história cresce sem adiantar mistérios.

---

## Notas técnicas
Observações do Claude para quando cada etapa for discutida. Não são decisões.

- **Ordem de 0.30, 0.31 e 0.32.** O motor supõe uma pista só, e caminhos alternativos mudam o formato da pista. Multiplayer e Oficina dependem desse formato. Vale decidir o formato antes do multiplayer, mesmo que o conteúdo venha depois.
- **100 fases.** São 45 hoje: 5 cadernos com 5 e 2 com 10. Levar os cinco primeiros a 10 dá 70.
- **Fases novas em cadernos antigos** entram no fim, com IDs próprios. A última fase de cada caderno tem final e cena, e concluir o caderno abre o seguinte: isso pede uma regra antes, para ninguém perder o que já abriu.
- **Conquistas de "15 fases" e "45 estrelas"** continuam contando só as fases originais.
- **Contas (0.28)** vêm antes de qualquer Grafite competitivo: hoje a carteira vive no aparelho e pode ser editada.
- **Ranking e corrida ranqueada** só valem depois de refeitos no servidor. A peça existe (`src/replay/desafio.ts`, `refaz`). Ela pega resultado inventado, mas não um robô que jogue de verdade.
- **Oficina** precisa de moderação, limites de tamanho e proteção contra popularidade falsa.
- **Internacionalização** fica mais barata antes de triplicar fases e história: os textos estão espalhados pelo código.
