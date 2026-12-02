# Modelo de Dados: Resultado do dia e totais por período

Fase 1 do plano. Esta história não cria tabela, coluna, migration nem DTO. Ela lê, pelas rotas existentes, os campos abaixo, e só eles entram nos testes.

## Campos lidos

| Origem | Campo | Regra (Artigo VIII) | Dona |
|---|---|---|---|
| Resumo do dia | `totalEntradas` | Soma das vendas não estornadas | HU-006 |
| Resumo do dia | `despesas` | Soma das saídas não estornadas com categoria diferente de `SANGRIA` | HU-006 |
| Resumo do dia | `sangrias` | Soma das saídas não estornadas com categoria `SANGRIA` | HU-006 |
| Resumo do dia | `resultado` | `totalEntradas` menos `despesas`. Pode ser negativo | HU-006 |
| Resumo do dia | `resultadoNegativo` | Verdadeiro quando `resultado` é menor que zero | HU-006 |
| Histórico | `totais.quantidadeDias` | Quantidade de dias encerrados com data de início no período | HU-009 |
| Histórico | `totais.totalEntradas`, `totais.totalDespesas`, `totais.totalSangrias`, `totais.resultado` | Soma dos mesmos campos dos dias do período | HU-009 |
| CSV da lista | Linha `Total do período (N dias)` | Colunas `Entradas`, `Despesas`, `Sangrias` e `Resultado do dia` com as somas do período, vírgula decimal e `-` nos negativos | HU-011 |

Os valores do servidor são texto decimal com duas casas; os testes comparam por valor decimal (`BigDecimal` na API, comparação numérica do texto normalizado na tela), não por texto.

## Cor do cartão de totais

| Rótulo | Cor |
|---|---|
| `Dias` | Nenhuma |
| `Entradas` | Valor positivo |
| `Despesas` | Valor negativo |
| `Sangrias` | Nenhuma |
| `Resultado` | Valor negativo quando o texto recebido começa com `-`; valor positivo nos demais, inclusive `"0.00"` |

## Massa do teste de aceite de API

Datas relativas ao `hoje` do servidor. Valores em reais.

| Dia | Como nasce | Lançamentos | Entradas | Despesas | Sangrias | Resultado |
|---|---|---|---|---|---|---|
| A | Inserido no banco, data de início `hoje - 10`, encerrado e conferido exato | Venda de 500,00 em PIX | 500,00 | 0,00 | 0,00 | 500,00 |
| B | Rotas reais, data de hoje, encerrado com contado 50,00 (exato) | Venda de 100,00 em dinheiro; venda de 40,00 em PIX estornada; pedido de 28,00 em PIX com a venda ligada estornada (cancelado); Pagamento de Motoboy de 30,00 pela gaveta; Sangria de 20,00 | 100,00 | 30,00 | 20,00 | 70,00 |
| C | Rotas reais, data de hoje, encerrado com contado 0,00 (exato) | Venda de 50,00 em PIX; Compra de Insumos de 130,00 por Conta/PIX | 50,00 | 130,00 | 0,00 | -80,00 |

Totais esperados:

| Período | Dias | Entradas | Despesas | Sangrias | Resultado | Linha de total do CSV |
|---|---|---|---|---|---|---|
| `hoje` a `hoje` | 2 | 150,00 | 160,00 | 20,00 | -10,00 | `Total do período (2 dias);;;;150,00;160,00;20,00;-10,00;;;;` |
| `hoje - 10` a `hoje - 10` | 1 | 500,00 | 0,00 | 0,00 | 500,00 | `Total do período (1 dia);;;;500,00;0,00;0,00;500,00;;;;` |
| Sem filtro | 3 | 650,00 | 160,00 | 20,00 | 490,00 | `Total do período (3 dias);;;;650,00;160,00;20,00;490,00;;;;` |

O dinheiro em gaveta do dia B é 100,00 menos 30,00 menos 20,00, igual a 50,00; o do dia C é 0,00. O cardápio do pedido tem um item ativo de 28,00, criado pela rota da HU-014.
