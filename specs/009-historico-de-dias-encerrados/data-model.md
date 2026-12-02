# Modelo de Dados: Histórico de dias encerrados

Fase 1 do plano. Esta história não cria tabela, coluna nem migration. Ela lê o dia de caixa (HU-001 e HU-002), os lançamentos (HU-003 a HU-005), a coluna de estorno (HU-007) e os valores da conferência gravados no fechamento (HU-008). O histórico é calculado a cada leitura.

## Filtro do período

| Campo | Descrição | Regra |
|---|---|---|
| `dataInicial` | Primeira data de início aceita | Opcional. Texto `AAAA-MM-DD` em dígitos ASCII, data existente no calendário. Vazio vale como não informado. Inválida: `400` `DATA_INICIAL_INVALIDA` |
| `dataFinal` | Última data de início aceita | Opcional. Mesma regra. Inválida: `400` `DATA_FINAL_INVALIDA` |

Regras:

- Um dia entra no período quando `dataInicial <= dataInicio <= dataFinal`, com cada lado ignorado se a data não foi informada. A data de início é a do dia, nunca a do encerramento.
- Data inicial posterior à final não é erro: nenhum dia entra.
- Ordem das verificações: `dataInicial`, depois `dataFinal`.

## Item do histórico (`HistoricoItemDTO`)

Um por dia encerrado no período. Os campos da HU-002 continuam iguais.

| Campo | Descrição | Regra |
|---|---|---|
| `id` | Identificador do dia | `Long`, número no JSON |
| `dataInicio` | Data de início | `AAAA-MM-DD`, lida do dia |
| `horaInicio` | Hora de início | `HH:MM:SS`, lida do dia |
| `encerradoEm` | Momento do encerramento | Data e hora com fuso do restaurante, lida do dia |
| `totalLancamentos` | Quantidade de lançamentos | Conta todos, inclusive os estornados |
| `totalEntradas` | Total de entradas | Soma de `valor` das vendas não estornadas |
| `totalDespesas` | Despesas | Soma de `valor` das saídas não estornadas com `categoria` diferente de `SANGRIA` |
| `totalSangrias` | Sangrias | Soma de `valor` das saídas não estornadas com `categoria` igual a `SANGRIA` |
| `resultado` | Resultado do dia | `totalEntradas` menos `totalDespesas`. Pode ser negativo |
| `diferenca` | Diferença do fechamento | Valor contado menos valor esperado, como gravados pela HU-008. Nulo quando o dia não tem valor contado |
| `situacaoDiferenca` | Situação da diferença | `SOBRA` se `diferenca` maior que zero, `FALTA` se menor, `EXATO` se zero, nulo se `diferenca` nulo |

## Totais do período (`TotaisPeriodoDTO`)

| Campo | Descrição | Regra |
|---|---|---|
| `quantidadeDias` | Quantidade de dias | Quantidade de itens da lista |
| `totalEntradas` | Entradas do período | Soma de `totalEntradas` dos itens |
| `totalDespesas` | Despesas do período | Soma de `totalDespesas` dos itens |
| `totalSangrias` | Sangrias do período | Soma de `totalSangrias` dos itens |
| `resultado` | Resultado do período | Soma de `resultado` dos itens, igual a `totalEntradas` menos `totalDespesas` |

Sem itens, `quantidadeDias` é `0` e os valores são `"0.00"`.

## Histórico (`HistoricoDTO`)

| Campo | Descrição | Regra |
|---|---|---|
| `hoje` | Data de hoje do restaurante | `AAAA-MM-DD`, do relógio e do fuso do servidor |
| `historicoVazio` | Se não existe nenhum dia encerrado | Verdadeiro quando não há nenhum dia `ENCERRADO`, com qualquer filtro |
| `totais` | Totais do período | `TotaisPeriodoDTO` |
| `itens` | Dias do período | Lista de `HistoricoItemDTO`, do `encerradoEm` mais recente para o mais antigo, maior `id` primeiro no empate |

Todos os valores financeiros são decimais exatos devolvidos como texto com duas casas, como `"722.50"`, com o sinal de menos nos negativos. Nada é arredondado.

## Fonte dos dados

| Origem | Colunas lidas | Dono |
|---|---|---|
| `dia` | `id`, `data_inicio`, `hora_inicio`, `estado`, `encerrado_em` | HU-001 e HU-002 |
| `dia` | valor esperado e valor contado (ou a diferença) do fechamento | HU-008, nome das colunas na spec 008 |
| `lancamento` | `dia_id`, `tipo`, `valor`, `categoria` | HU-001, HU-003 e HU-005 |
| `lancamento` | `estornado_em` | HU-007 |

A consulta não lê `valor_recebido` nem `troco`, que nunca entram em total.

## Estados

O histórico só lê dias no estado `ENCERRADO`. O dia `EM_ANDAMENTO` nunca aparece. Nada aqui muda estado.
