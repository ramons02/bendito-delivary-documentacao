# Modelo de Dados: Itens vendidos

Fase 1 do plano. Esta história não cria tabela, coluna, índice nem migration: a relação é calculada a cada leitura a partir das tabelas da HU-015 (`pedido`, `item_pedido`, migration V13) e da HU-003 (`lancamento`, com `estornado_em` da HU-007). A V16, reservada no lote, fica sem uso.

## Item vendido

`ItemVendido`, registro imutável em `business/pedido`. Não estende `BaseModel`, porque não é gravado.

| Campo | Tipo | Origem |
|---|---|---|
| `nome` | `String` | `item_pedido.nome`, o texto exato gravado no registro do pedido |
| `quantidade` | `int` | `SUM(item_pedido.quantidade)` dos pedidos não cancelados do dia |
| `valor` | `BigDecimal`, duas casas | `SUM(item_pedido.preco_unitario * item_pedido.quantidade)` dos mesmos pedidos |

## Relação de itens vendidos

`RelacaoItensVendidos`, registro imutável em `business/pedido`, devolvido por `IItensVendidosService.listarPorDia(Long diaId)`.

| Campo | Tipo | Regra |
|---|---|---|
| `itens` | `List<ItemVendido>` | Quantidade decrescente; empate pelo nome com `Collator` do português do Brasil de força `PRIMARY`; persistindo, `String.compareTo`. Lista vazia quando não há pedido não cancelado |
| `quantidadeTotal` | `int` | Soma das `quantidade` de `itens`. `0` com a lista vazia |
| `valorTotal` | `BigDecimal`, duas casas | Soma dos `valor` de `itens`. `0.00` com a lista vazia |

## Consulta

```sql
SELECT ip.nome,
       SUM(ip.quantidade) AS quantidade,
       SUM(ip.preco_unitario * ip.quantidade) AS valor
FROM item_pedido ip
JOIN pedido p ON p.id = ip.pedido_id
JOIN lancamento l ON l.id = p.lancamento_id
WHERE p.dia_id = ?
  AND l.estornado_em IS NULL
GROUP BY ip.nome
```

A ordem não vem do SQL: o serviço ordena (pesquisa, "Agrupamento e ordem"). Vendas sem pedido não têm linha em `pedido` e ficam fora pela junção.

## DTO da rota

`ItensVendidosDTO`, `ItemVendidoDTO` e `TotalItensVendidosDTO`, em `business/pedido`, montados pelo `ItensVendidosMapper`, com os valores como texto decimal de duas casas (`setScale(2)` e `toPlainString`).

| Campo | Tipo | Regra |
|---|---|---|
| `diaId` | `Long` | O dia consultado |
| `itens[].nome` | texto | `ItemVendido.nome` |
| `itens[].quantidade` | inteiro | `ItemVendido.quantidade` |
| `itens[].valor` | texto decimal | `ItemVendido.valor` |
| `total.quantidade` | inteiro | `quantidadeTotal` |
| `total.valor` | texto decimal | `valorTotal` |

No detalhe da HU-010, a mesma relação vira `itensVendidos` (`ItemVendidoDetalheDTO`) e `itensVendidosTotal` (`ItensVendidosTotalDTO`), pelo `DetalheDiaMapper` dela, com os mesmos campos e valores. No CSV da HU-011, vira o bloco `Itens vendidos` pelo `ExportacaoCsvMapper` dela.

## Regras de integridade

- A leitura é somente leitura e não grava em nenhuma tabela.
- Pedido cancelado é o pedido cuja venda ligada tem `estornado_em` preenchido (specs 015 e 007). Os itens dele nunca entram.
- `valorTotal` é igual à soma de `lancamento.valor` das vendas ligadas a pedidos não cancelados do dia, porque o total do pedido é o valor da venda e é igual à soma dos subtotais dos itens (spec 015). Conferido por teste.
- O nome e o preço vêm de `item_pedido`, nunca de `item_cardapio`: mudar o cardápio não muda a relação de dia nenhum.

## Relação entre as entidades

```text
Dia (1) ---- (0..N) Pedido (1) ---- (1) Lançamento (venda, estornado_em)
Pedido (1) ---- (1..N) Item do pedido
Relação de itens vendidos do dia = soma por item_pedido.nome dos pedidos com a venda não estornada (calculada)
```

## Exemplo

Pedido 1 de Ana: 2 `Marmita grande` a R$ 28,00 e 1 `Suco natural` a R$ 8,00. Pedido 2 de Bia: 1 `Marmita grande` a R$ 28,00. Pedido 3 de Caio: 2 `Suco natural`, cancelado. Uma venda de R$ 30,00 sem pedido.

- `Marmita grande`: quantidade 3, valor R$ 84,00.
- `Suco natural`: quantidade 1, valor R$ 8,00.
- Total: quantidade 4, valor R$ 92,00, igual a R$ 64,00 mais R$ 28,00, os totais dos pedidos 1 e 2.
