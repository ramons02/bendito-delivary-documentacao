# Modelo de Dados: Montar e registrar pedido

Fase 1 do plano. Esta história cria as tabelas `pedido` e `item_pedido` e garante a origem `PEDIDO` no lançamento, pela migration `V13__cria_pedido_e_item_pedido.sql`. O dia é das HU-001 e HU-002, o lançamento das HU-003, HU-004, HU-005 e HU-007, e o item do cardápio da HU-014 (tabela `item_cardapio`, migration V1).

## Pedido

`PedidoModel`, em `business/pedido`, estende `BaseModel` do `core/` (`id` Long, `dataHoraCriacao`, `ativo`).

| Campo | Coluna | Regra |
|---|---|---|
| `id` | `id` | `BIGSERIAL`, gerado na gravação |
| `diaId` | `dia_id` | `BIGINT NOT NULL`, referência a `dia(id)` |
| `numero` | `numero` | `INTEGER NOT NULL`, maior que zero, único por dia (`UNIQUE (dia_id, numero)`). Maior número do dia mais 1, calculado sob a trava do dia |
| `lancamentoId` | `lancamento_id` | `BIGINT NOT NULL UNIQUE`, referência a `lancamento(id)`. A venda ligada ao pedido |
| `cliente` | `cliente` | `VARCHAR(60) NOT NULL`, sem espaços nas pontas e não vazio (`CHECK (btrim(cliente) = cliente AND cliente <> '')`) |
| `telefone` | `telefone` | `VARCHAR(11)`, nulo ou `CHECK (telefone ~ '^[0-9]{10,11}$')` |
| `observacao` | `observacao` | `VARCHAR(100)`, nula ou não vazia, sem espaços nas pontas |
| `registradoEm` | `registrado_em` | `TIMESTAMPTZ NOT NULL`, igual ao `registrado_em` da venda ligada |
| `criadoEm` | `data_hora_criacao` | Do `BaseModel`, `DEFAULT now()` |
| `ativo` | `ativo` | Sempre verdadeiro. Não há exclusão de pedido |

Índice: `(dia_id, registrado_em)`, para as leituras do dia (HU-010 e HU-017).

## Item do pedido

`ItemPedidoModel`, em `business/pedido`. Não estende `BaseModel`, porque só existe dentro do pedido e não tem rota própria.

| Campo | Coluna | Regra |
|---|---|---|
| `id` | `id` | `BIGSERIAL` |
| `pedidoId` | `pedido_id` | `BIGINT NOT NULL`, referência a `pedido(id)` |
| `posicao` | `posicao` | `INTEGER NOT NULL`, de 1 em diante, na ordem em que o item foi acrescentado. `UNIQUE (pedido_id, posicao)` |
| `itemCardapioId` | `item_cardapio_id` | `BIGINT NOT NULL`, referência a `item_cardapio(id)`. `UNIQUE (pedido_id, item_cardapio_id)` |
| `nome` | `nome` | `VARCHAR(60) NOT NULL`, o nome do item no momento do registro |
| `precoUnitario` | `preco_unitario` | `NUMERIC(10,2) NOT NULL`, maior que zero, o preço no momento do registro |
| `quantidade` | `quantidade` | `INTEGER NOT NULL`, `CHECK (quantidade BETWEEN 1 AND 999)` |

`subtotal` não é coluna: é `preco_unitario * quantidade`, calculado na leitura, com duas casas.

## Lançamento (extensão)

A V13 garante que a coluna `origem` do lançamento (HU-003, V4) aceita exatamente `MANUAL` e `PEDIDO`: remove qualquer restrição de valores sobre a coluna que a V4 tenha criado, procurada pelo catálogo, qualquer que seja o nome dela, e cria `lancamento_origem_valida CHECK (origem IN ('MANUAL', 'PEDIDO'))`. Nenhum dado muda, porque até aqui toda venda é `MANUAL`.

`OrigemLancamento` (`MANUAL`, `PEDIDO`) é o enum que o `LancamentoService` usa para gravar a origem. A venda do pedido tem:

| Campo do lançamento | Valor |
|---|---|
| `tipo` | `VENDA` |
| `valor` | O total do pedido |
| `canal` | O canal escolhido |
| `formaPagamento` | A forma escolhida |
| `valorRecebido` e `troco` | Os da HU-004 quando a forma é `DINHEIRO`; nulos nas demais |
| `descricao` | `Pedido N, <cliente>`, com N sem zeros à esquerda e o cliente já aparado. Cabe nos 80 caracteres da HU-003: `Pedido ` (7) mais até 10 dígitos, `, ` (2) e até 60 caracteres somam no máximo 79 |
| `origem` | `PEDIDO` |
| `registradoEm` | O horário do `Clock`, o mesmo gravado no pedido |
| `categoria` e `origemRecurso` | Nulos (HU-005) |

## Campos derivados expostos pelo contrato

- `total`: o `valor` da venda ligada. Igual à soma de `preco_unitario * quantidade` dos itens, garantido pelo serviço e conferido por teste.
- `canal`, `formaPagamento`, `valorRecebido`, `troco`: lidos da venda ligada.
- `subtotal` de cada item: `preco_unitario * quantidade`.

## Regras de integridade

- Pedido e venda são gravados na mesma transação, aberta em `PedidoService.registrar`; não existe pedido sem venda nem venda de origem `PEDIDO` sem pedido.
- Só se grava pedido em dia `EM_ANDAMENTO`, conferido pela `DiaLancamentoGuard` com a linha do dia travada.
- Os itens do cardápio usados são lidos com `FOR SHARE` na mesma transação; todos precisam existir e estar ativos.
- O número é único no dia e não é reaproveitado.
- Nada muda depois da gravação por esta história. O cancelamento é o estorno da venda ligada (HU-017).
- Não há exclusão física de pedido nem de item do pedido.

## Relação entre as entidades

```text
Dia de caixa (1) ---- (0..N) Pedido (1) ---- (1) Lançamento (VENDA, origem PEDIDO)
Pedido       (1) ---- (1..N) Item do pedido (N) ---- (1) Item do cardápio
```

## Estados

O pedido não tem estado gravado nesta história. Cancelado, que vem do estorno da venda ligada, é definido pela HU-017.

## Exemplo

Cardápio: `Marmita grande` a R$ 28,00 e `Suco natural` a R$ 8,00. Pedido 4 do dia 17 para Maria, com 2 marmitas e 1 suco, em dinheiro, recebendo R$ 100,00:

- Itens: posição 1, `Marmita grande`, R$ 28,00, quantidade 2, subtotal R$ 56,00; posição 2, `Suco natural`, R$ 8,00, quantidade 1, subtotal R$ 8,00.
- Total: R$ 64,00.
- Venda: valor R$ 64,00, `WHATSAPP_BALCAO`, `DINHEIRO`, recebido R$ 100,00, troco R$ 36,00, descrição `Pedido 4, Maria`, origem `PEDIDO`.
- O dinheiro em gaveta sobe R$ 64,00 e o total de entradas sobe R$ 64,00 (Artigo VIII).
