# Modelo de Dados: Imprimir e reimprimir pedido

Fase 1 do plano. Esta história não cria tabela, coluna nem migration. Ela lê o pedido e os itens da spec 015 (tabelas `pedido` e `item_pedido`, migration V13) e a venda ligada (tabela `lancamento`, com `estornado_em` da spec 007, migration V8).

## Pedido lido

O `PedidoDTO` da spec 015 ganha dois campos, os mesmos em todas as respostas que o trazem (registro da spec 015, leitura desta spec, lista e cancelamento da spec 017):

| Campo | Origem | Regra |
|---|---|---|
| `cancelado` | `lancamento.estornado_em` da venda ligada | `true` quando não é nulo, `false` quando é nulo. Na resposta `201` do registro é sempre `false` |
| `canceladoEm` | `lancamento.estornado_em` da venda ligada | Data e hora com fuso do restaurante, ou nulo quando não cancelado. Na resposta `201` do registro é sempre nulo. Usado pela lista da HU-017; o cupom não o mostra |

Os demais campos seguem a spec 015: `id`, `diaId`, `numero`, `registradoEm`, `cliente`, `telefone`, `observacao`, `canal`, `formaPagamento`, `total`, `valorRecebido`, `troco`, `lancamentoId` e `itens` (com `itemCardapioId`, `nome`, `precoUnitario`, `quantidade` e `subtotal`, na ordem de `posicao`).

## Cupom

Não é gravado. É montado na tela a partir do pedido lido:

| Parte do cupom | Origem |
|---|---|
| `Bendito Fogão` e `Marmitaria delivery` | Texto fixo |
| `Pedido N` | `numero` |
| Data e hora | `registradoEm`, recortado como `dd/mm/aaaa às hh:mm` |
| `Pedido cancelado` | Só quando `cancelado` é `true` |
| `Cliente:` | `cliente` |
| Linha de item | `<quantidade> x <nome>`, `subtotal` e `<precoUnitario> cada` |
| `Total` | `total` |
| `Canal` | Nome mostrado de `canal`, de `constants/venda.js` |
| `Pagamento` | Nome mostrado de `formaPagamento`, de `constants/venda.js` |
| `Recebido` e `Troco` | `valorRecebido` e `troco`, só quando `formaPagamento` é `DINHEIRO` |
| `Observação:` | `observacao`, só quando não é nula |
| `Feito no dia, feito com amor!` | Lema da marca (Artigo III) |

## Estados da janela do pedido

| Estado | Quando | O que mostra |
|---|---|---|
| Pronto | Aberta pelo registro, ou leitura com `200` | Cupom, `Fechar` e `Imprimir` |
| Carregando | Aberta pela reimpressão, até a resposta | `Carregando o pedido.` e `Fechar` |
| Falha | Leitura com `500` ou falha de rede | `Não foi possível carregar o pedido.`, `Tentar de novo` e `Fechar` |
| Não encontrado | Leitura com `404` | `Pedido não encontrado.` e `Fechar` |

`Tentar de novo` leva de Falha a Carregando. Fechar, de qualquer estado, descarta a janela e qualquer resposta pendente. O `401` segue o tratamento de sessão vencida do `http.js` da HU-013, que leva à página inicial, como nas demais telas.

## Regras de integridade

- Imprimir e ler não gravam nada: nenhuma linha de `pedido`, `item_pedido` ou `lancamento` muda.
- A leitura só devolve o pedido quando ele pertence ao `diaId` do caminho.
