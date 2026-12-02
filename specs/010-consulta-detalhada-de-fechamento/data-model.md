# Modelo de Dados: Consulta detalhada de fechamento

Fase 1 do plano. Descreve o detalhe do dia encerrado e de onde cada parte é lida, sem detalhes de implementação de banco. Esta história não cria tabela, coluna nem índice: o detalhe é montado a cada leitura. Não há migration.

## Detalhe do dia encerrado

Não é armazenado, não é editável e não tem identificador próprio. No back-end, o `DetalheDiaDTO`, o `FechamentoDetalheDTO`, o `ItemVendidoDetalheDTO`, o `ItensVendidosTotalDTO` e o `PedidoDetalheDTO` ficam em `business/dia`.

| Parte | De onde vem | Regra |
|---|---|---|
| `diaId`, `estado`, `dataInicio`, `horaInicio`, `encerradoEm` | Tabela `dia` (HU-001 e HU-002), pela busca sem bloqueio da HU-002 | O `estado` precisa ser `ENCERRADO`, senão `DIA_NAO_ENCERRADO` |
| `resumo` | `IResumoDiaService` da HU-006 | O mesmo objeto da rota do resumo, sem as movimentações estornadas (HU-007) |
| `fechamento` | Colunas `troco_inicial`, `valor_esperado`, `valor_contado` e `diferenca` da tabela `dia` (HU-008), lidas pelo `IDetalheDiaRepository` | Todas nulas ou todas preenchidas |
| `movimentacoes` | `ILancamentoService.listar` da HU-007 | Os `itens` da listagem, com `estornado` e `estornadoEm` |
| `itensVendidos` e `itensVendidosTotal` | `IItensVendidosService.listarPorDia` da HU-018, que devolve a `RelacaoItensVendidos` | Vazios até a HU-018 |
| `pedidos` | Tabela de pedidos da HU-015, com a marca de cancelado da HU-017, lida pelo `IDetalheDiaRepository` | Vazia até a HU-015 e a HU-017 |

## Fechamento

| Campo | Descrição | Regra |
|---|---|---|
| `trocoInicial` | Troco que estava na gaveta antes das vendas | Registrado pela HU-008. Zero quando deixado em branco |
| `valorEsperado` | Valor esperado em gaveta | Registrado pela HU-008. Igual a `resumo.dinheiroEmGaveta` mais `trocoInicial` (Artigo VIII) |
| `valorContado` | Valor contado na gaveta | Registrado pela HU-008 |
| `diferenca` | Quebra de caixa | `valorContado` menos `valorEsperado` (Artigo VIII) |
| `situacao` | Situação da diferença | Calculada no serviço: `SOBRA` se `diferenca` maior que zero, `FALTA` se menor, `EXATO` se zero. Não é armazenada |

As quatro primeiras vêm das colunas `troco_inicial`, `valor_esperado`, `valor_contado` e `diferenca` da tabela `dia`, gravadas pela HU-008 (`NUMERIC(14,2)`). A situação não é gravada: o serviço a deriva, como a spec 008 define. A coerência das fórmulas é conferida por teste.

Dia encerrado sem conferência (antes da HU-008): os cinco campos são nulos.

## Pedido do dia encerrado

| Campo | Descrição | Regra |
|---|---|---|
| `id` | Identificador do pedido | `Long` (HU-015) |
| `numero` | Número do pedido no dia | Sequencial no dia, recomeça em 1 (Artigo VIII) |
| `registradoEm` | Data e hora do registro | Fuso do restaurante |
| `cliente` | Nome do cliente | Obrigatório no pedido (HU-015) |
| `quantidadeItens` | Quantidade de itens | Soma das quantidades dos itens do pedido |
| `formaPagamento` | Forma de pagamento | Código da HU-003 |
| `total` | Total do pedido | Soma de preço gravado por quantidade (Artigo VIII) |
| `cancelado` | Pedido cancelado | Marca da HU-017 |

Ordem: do mais recente para o mais antigo, por `registradoEm` e, no mesmo instante, por `numero` decrescente.

## Item vendido

| Campo | Regra |
|---|---|
| `nome` | Nome gravado no pedido (HU-018) |
| `quantidade` | Soma das quantidades nos pedidos não cancelados |
| `valor` | Soma de preço gravado por quantidade nos pedidos não cancelados |

Ordem: da maior quantidade para a menor e, empatados, pelo nome. `itensVendidosTotal` soma a quantidade e o valor da relação.

## Regras de integridade

- O detalhe é somente leitura: nenhuma operação desta história grava em `dia`, `lancamento` ou nas tabelas de pedido.
- Todas as partes vêm da mesma transação somente de leitura com isolamento `REPEATABLE_READ`, aberta no `obterDetalhe`.
- O detalhe só existe para dia `ENCERRADO`. Como o dia encerrado não recebe escrita (HU-002), as leituras seguintes devolvem sempre o mesmo detalhe.
- As movimentações estornadas aparecem em `movimentacoes` e ficam fora de `resumo` e de `itensVendidos` (o pedido cancelado tem a venda estornada, Artigo VIII).

## Exemplo

O dia do modelo de dados da HU-006 (dinheiro em gaveta R$ 55,00, digitais R$ 150,00, entradas R$ 250,00, despesas R$ 50,00, sangrias R$ 15,00, resultado R$ 200,00), encerrado com R$ 50,00 de troco que estava na gaveta e R$ 110,00 contados:

- Esperado em gaveta: R$ 55,00 mais R$ 50,00, que dá R$ 105,00.
- Diferença: R$ 110,00 menos R$ 105,00, que dá R$ 5,00, situação `SOBRA`, etiqueta `Sobra de R$ 5,00`.
- Com R$ 100,00 contados: diferença -R$ 5,00, `FALTA`, etiqueta `Falta de R$ 5,00`.
- Com R$ 105,00 contados: diferença R$ 0,00, `EXATO`, etiqueta `Exato`.

## Relação entre as entidades

```text
Dia encerrado (1) ---- (0..N) Lançamento (com estorno)
              (1) ---- (0..1) Fechamento (HU-008)
              (1) ---- (0..N) Pedido (HU-015, cancelado pela HU-017)
                         Detalhe do dia = dia + resumo + fechamento + movimentações + itens vendidos + pedidos (calculado)
```

## Estados

O detalhe não tem estados. Ele só existe para o dia no estado `ENCERRADO`, que não muda mais.
