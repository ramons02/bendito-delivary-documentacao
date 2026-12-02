# Modelo de Dados: Consultar e cancelar pedidos do dia

Fase 1 do plano. Esta história não cria tabela, coluna nem migration. Ela lê as tabelas `pedido` e `item_pedido` da HU-015 (migration V13) e a coluna `estornado_em` do lançamento da HU-007 (migration V8), e grava só `estornado_em`, pelo estorno da HU-007.

## Situação do pedido

Os dois campos entram no `PedidoDTO` pela spec 016, com a mesma regra; esta história os usa na lista e no cancelamento.

| Campo do DTO | Origem | Regra |
|---|---|---|
| `cancelado` | `lancamento.estornado_em IS NOT NULL`, pela junção `pedido.lancamento_id = lancamento.id` | Verdadeiro exatamente quando a venda ligada está estornada, por qualquer caminho |
| `canceladoEm` | `lancamento.estornado_em` | Data e hora com fuso do restaurante, ou nulo quando não cancelado |

Transição única, sem volta: não cancelado para cancelado, no momento do estorno da venda ligada. O estorno não pode ser desfeito (HU-007), então o cancelamento também não.

## Pedido na lista

Cada item da lista é o `PedidoDTO` da spec 015 com os dois campos acima:

| Campo | Origem |
|---|---|
| `id`, `diaId`, `numero`, `registradoEm`, `cliente`, `telefone`, `observacao`, `lancamentoId` | `pedido` |
| `canal`, `formaPagamento`, `total` (`valor`), `valorRecebido`, `troco` | Venda ligada |
| `itens` (`itemCardapioId`, `nome`, `precoUnitario`, `quantidade`, `subtotal`) | `item_pedido`, na ordem de `posicao` |
| `cancelado`, `canceladoEm` | Venda ligada, acima |

Ordem da lista: `registrado_em` decrescente e, no mesmo instante, `numero` decrescente. A leitura usa o índice `(dia_id, registrado_em)` da V13. Os itens de todos os pedidos do dia são lidos numa segunda consulta por `pedido_id = ANY(?)`, ordenada por `pedido_id` e `posicao`, sem uma consulta por pedido.

## Leituras e gravações novas no repositório do pedido

| Método de `IPedidoRepository` | SQL | Uso |
|---|---|---|
| `listarPorDia(diaId)` | `SELECT p.*, l.valor, l.canal, l.forma_pagamento, l.valor_recebido, l.troco, l.estornado_em FROM pedido p JOIN lancamento l ON l.id = p.lancamento_id WHERE p.dia_id = ? ORDER BY p.registrado_em DESC, p.numero DESC` | Lista |
| `listarItensPorPedidos(ids)` | `SELECT ... FROM item_pedido WHERE pedido_id = ANY(?) ORDER BY pedido_id, posicao` | Lista |

O cancelamento lê o pedido, antes e depois do estorno, pela leitura de um pedido da spec 016: `IPedidoRepository.buscarPorIdNoDia(pedidoId, diaId)` e a venda ligada por `ILancamentoRepository.buscarPorIdNoDia(lancamentoId, diaId)` da spec 007, montados pelo mesmo `PedidoMapper`. O registro da spec 015 devolve `cancelado` `false` e `canceladoEm` `null` pelo mesmo mapper (spec 016).

## Regras de integridade

- O cancelamento só grava `lancamento.estornado_em`, uma vez, pelo `estornar` da HU-007, sob a trava do dia.
- Nenhum dado do pedido nem dos itens muda. Nada é excluído.
- Pedido de dia encerrado não pode ser cancelado (guarda da HU-002).
- O total do pedido cancelado continua o mesmo; ele só deixa de somar porque a venda estornada não entra nos totais (Artigo VIII).

## Exemplo

Dia 17 com o pedido 1 de Ana (2 `Marmita grande` em PIX, R$ 56,00) e o pedido 2 de Bruno (1 `Marmita pequena` em dinheiro, R$ 20,00). Cancelar o pedido 2:

- A venda `Pedido 2, Bruno` ganha `estornado_em`, por exemplo `2026-12-01T13:05:00-03:00`.
- A lista passa a trazer o pedido 2 primeiro, com `cancelado` `true` e `canceladoEm` igual a esse horário, e o pedido 1 com `cancelado` `false`.
- O total de entradas e o dinheiro em gaveta do dia caem R$ 20,00 (HU-006); a venda continua na listagem de movimentações, marcada `Estornada em 01/12/2026 às 13:05` (HU-007).
