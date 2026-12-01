# Modelo de Dados: Painel de resumo do dia

Fase 1 do plano. Descreve o resumo do dia e de onde ele lê, sem detalhes de implementação de banco. O dia de caixa é descrito na HU-001 e na HU-002, a venda na HU-003, o valor recebido e o troco na HU-004 e a saída na HU-005. Esta história não cria tabela nem coluna: o resumo é calculado a cada leitura a partir dos lançamentos. A única mudança de banco é um índice.

## Resumo do dia

O resumo não é armazenado, não é editável e não tem identificador próprio. É a soma dos lançamentos de um dia, devolvida junto do estado e do início do dia. No back-end, o `ResumoDiaDTO` e o `FormaPagamentoTotalDTO` ficam em `business/dia`, e o `ResumoDiaTotais` guarda as somas lidas do banco.

| Campo | Descrição | Regra |
|---|---|---|
| `diaId` | Dia ao qual o resumo pertence | `Long`, o do dia consultado |
| `estado` | Situação do dia | `EM_ANDAMENTO` ou `ENCERRADO`, lido do dia |
| `dataInicio` | Data em que o dia começou | Lida do dia, nunca calculada aqui |
| `horaInicio` | Hora em que o dia começou | Lida do dia, nunca calculada aqui |
| `vendasEmDinheiro` | Vendas pagas em dinheiro | Soma de `valor` dos lançamentos `VENDA` com `forma_pagamento` igual a `DINHEIRO`. Não inclui `valor_recebido` nem `troco` |
| `saidasDaGaveta` | Saídas que saíram da gaveta | Soma de `valor` dos lançamentos `SAIDA` com `origem_recurso` igual a `GAVETA`, incluindo as sangrias |
| `dinheiroEmGaveta` | Dinheiro em gaveta | `vendasEmDinheiro` menos `saidasDaGaveta`. Pode ser negativo |
| `porFormaPagamento` | Total de cada forma digital | Cinco itens, na ordem `PIX`, `CARTAO_CREDITO`, `CARTAO_DEBITO`, `VOUCHER_VR`, `PAGO_ONLINE_APP`, cada um com a soma de `valor` das vendas dessa forma, `0.00` quando não há |
| `recebimentosDigitais` | Recebimentos digitais | Soma dos cinco totais de `porFormaPagamento` |
| `totalEntradas` | Total de entradas | Soma de `valor` de todos os lançamentos `VENDA` |
| `despesas` | Despesas | Soma de `valor` dos lançamentos `SAIDA` com `categoria` diferente de `SANGRIA` |
| `sangrias` | Sangrias | Soma de `valor` dos lançamentos `SAIDA` com `categoria` igual a `SANGRIA` |
| `resultado` | Resultado do dia | `totalEntradas` menos `despesas`. Pode ser negativo. A sangria não entra |
| `dinheiroEmGavetaNegativo` | Indicador de saldo negativo da gaveta | Verdadeiro quando `dinheiroEmGaveta` é menor que zero |
| `resultadoNegativo` | Indicador de resultado negativo | Verdadeiro quando `resultado` é menor que zero |

Todos os valores são decimais exatos com duas casas, devolvidos como texto, como `"55.00"`, e os negativos com o sinal de menos. As somas de valores com duas casas já têm duas casas, então nada é arredondado.

## Fonte dos dados

A consulta lê só a tabela `lancamento`, filtrada pelo `dia_id` do dia consultado, e os campos de que precisa:

| Coluna lida | Origem | Uso |
|---|---|---|
| `dia_id` | HU-001 | Filtro do dia |
| `tipo` | HU-001 | Separa venda de saída |
| `valor` | HU-001 e HU-003 | O que é somado |
| `forma_pagamento` | HU-003 | Separa dinheiro de cada forma digital |
| `categoria` | HU-005 | Separa sangria de despesa |
| `origem_recurso` | HU-005 | Separa saída da gaveta de saída por Conta/PIX |

O dia, com `estado`, `data_inicio` e `hora_inicio`, é lido da tabela `dia`, pela busca por identificador da HU-002. Nenhuma coluna é escrita.

A consulta não lê `valor_recebido` nem `troco`, e por isso eles não podem entrar nos totais, mesmo por engano.

## Regras de integridade

- O resumo é somente leitura: nenhuma operação desta história grava em `dia` nem em `lancamento`.
- Os valores de um resumo vêm de uma única consulta agregada, então são consistentes entre si.
- `dinheiroEmGaveta` é `vendasEmDinheiro` menos `saidasDaGaveta`, sem o troco que estava na gaveta antes das vendas. Esse troco só entra no valor esperado do fechamento, na HU-008.
- Venda e saída formam dois grupos disjuntos que cobrem todos os lançamentos, e despesa e sangria formam dois grupos disjuntos que cobrem todas as saídas. Por isso `totalEntradas` é `vendasEmDinheiro` mais `recebimentosDigitais`, e `despesas` mais `sangrias` é a soma de todas as saídas.
- Os lançamentos de outros dias não entram nos totais.
- As movimentações estornadas deixam de somar quando a HU-007 acrescenta a coluna `estornado_em` e a condição `estornado_em IS NULL` à consulta. Antes disso nenhum lançamento está estornado.
- Não há limite de saldo: o dinheiro em gaveta e o resultado podem ser negativos, e o servidor só os sinaliza.

## Índice

A migration `V7__cria_indice_de_lancamento_por_dia` cria o índice de `lancamento` por `dia_id`, porque a consulta agregada lê todos os lançamentos de um dia e as migrations anteriores só criam a chave estrangeira, que não cria índice no PostgreSQL. A migration não altera dados e não altera colunas.

## Exemplo

Dia com vendas de R$ 100,00 em dinheiro, R$ 50,00 em PIX, R$ 30,00 em cartão de crédito, R$ 20,00 em cartão de débito, R$ 10,00 em voucher e R$ 40,00 em pago online, e com saídas de R$ 30,00 de Pagamento de Motoboy pela gaveta, R$ 20,00 de Compra de Insumos por Conta/PIX e R$ 15,00 de Sangria.

- Vendas em dinheiro: R$ 100,00. Saídas da gaveta: R$ 30,00 mais R$ 15,00, que dá R$ 45,00. Dinheiro em gaveta: R$ 100,00 menos R$ 45,00, que dá R$ 55,00.
- Recebimentos digitais: R$ 50,00 mais R$ 30,00 mais R$ 20,00 mais R$ 10,00 mais R$ 40,00, que dá R$ 150,00.
- Total de entradas: R$ 100,00 mais R$ 150,00, que dá R$ 250,00.
- Despesas: R$ 30,00 mais R$ 20,00, que dá R$ 50,00. Sangrias: R$ 15,00.
- Resultado: R$ 250,00 menos R$ 50,00, que dá R$ 200,00.

Se uma venda de R$ 80,00 em dinheiro foi recebida com R$ 100,00 e teve R$ 20,00 de troco, só os R$ 80,00 entram em vendas em dinheiro, no dinheiro em gaveta e no total de entradas.

## Relação entre as entidades

```text
Dia de caixa (1) ---- (0..N) Lançamento ---- somados em ---- Resumo do dia (calculado)
```

## Estados

O resumo não tem estados. Ele reflete o dia no instante da leitura, e o estado do dia, em andamento ou encerrado, apenas acompanha o resumo.
