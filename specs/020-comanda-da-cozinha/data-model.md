# Modelo de Dados: Comanda da cozinha

Fase 1 do plano. Esta história não cria tabela, coluna, rota nem migration. Ela lê o `PedidoDTO` que a janela do pedido já tem: a resposta do registro (spec 015) ou a leitura de um pedido (spec 016), com `cancelado` (spec 016).

## Comanda

Não é gravada. É montada na tela por `montarComanda(pedido)`, em `src/utils/comanda.js`, e usada pela comanda impressa desta história e pela comanda em texto da HU-022.

| Campo | Origem no `PedidoDTO` | Regra |
|---|---|---|
| `numero` | `numero` | Sem mudança |
| `dataHora` | `registradoEm` | `dd/mm/aaaa às hh:mm` por `dataHoraCupom` (spec 016), sem fuso do aparelho |
| `canal` | `canal` | Nome mostrado por `nomeCanal` (spec 016), de `constants/venda.js` |
| `cliente` | `cliente` | Sem mudança |
| `itens` | `itens` | Lista de `{ quantidade, nome }`, na ordem do pedido, com o nome gravado |
| `observacao` | `observacao` | O texto, ou `null` quando nulo ou vazio |
| `cancelado` | `cancelado` | Sem mudança |

Ficam de fora, de propósito: `precoUnitario`, `subtotal`, `total`, `formaPagamento`, `valorRecebido`, `troco`, `telefone`, `id`, `diaId`, `lancamentoId` e `canceladoEm`.

## Comanda impressa

| Parte | Origem |
|---|---|
| `Cozinha` | Texto fixo |
| `Pedido N`, em destaque | `numero` |
| `Pedido cancelado` | Só quando `cancelado` é `true` |
| Data e hora e canal, na mesma linha | `dataHora` e `canal` |
| `Cliente: <nome>` | `cliente` |
| Linha de item: quantidade em destaque e nome | `itens` |
| Quadro `Observação` com o texto em destaque | `observacao`, só quando não é nula |

## Modelo de impressão

Estado da `JanelaPedido`, não gravado.

| Estado | Valor ao abrir | O que a área do modelo mostra |
|---|---|---|
| `modelo` | `cupom` | `cupom`: o `CupomPedido` da spec 016; `comanda`: o `ComandaPedido` |
| `imprimindoAmbos` | `false` | `true`: o cupom e a comanda, nesta ordem, até o `afterprint` |

O seletor e `Imprimir cupom e comanda` só existem no estado pronto da janela (spec 016). Nos estados carregando, falha e não encontrado, a janela é a da spec 016 sem mudança. Reabrir a janela volta `modelo` a `cupom`; `Tentar de novo` não muda `modelo`, que já é `cupom`, porque o seletor não aparece antes do estado pronto.

## Regras de integridade

- Trocar o modelo, imprimir e imprimir os dois não gravam nada e não chamam a API: nenhuma linha de `pedido`, `item_pedido` ou `lancamento` muda.
