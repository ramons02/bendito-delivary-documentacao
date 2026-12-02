# Modelo de Dados: Avisar o cliente pelo WhatsApp

Fase 1 do plano. Esta história não cria tabela, coluna, rota nem migration, e não grava nada no servidor nem no navegador. Ela só lê o `PedidoDTO` que a janela do pedido já tem (specs 015 e 016).

## Campos lidos do pedido

| Campo do `PedidoDTO` | Uso |
|---|---|
| `numero` | As três mensagens |
| `cliente` | As três mensagens |
| `itens[].quantidade` e `itens[].nome` | Linhas `<quantidade> x <nome>` de `Pedido recebido`, na ordem do pedido, com o nome gravado |
| `observacao` | Linha `Observação: <texto>` de `Pedido recebido`, só quando não for nula nem vazia |
| `total` | `Total: <total>` de `Pedido recebido`, no formato de moeda do cupom |
| `formaPagamento` | `Pagamento: <nome mostrado>` de `Pedido recebido`, pelo `nomeForma` da spec 016 |
| `telefone` | `Cliente: <telefone mascarado>` e o link; nulo esconde o link e mostra o aviso para copiar |
| `cancelado` | Verdadeiro esconde a seção inteira |

Não são usados: `precoUnitario`, `subtotal`, `valorRecebido`, `troco`, `canal`, `registradoEm`, `canceladoEm`, `lancamentoId`.

## Mensagem (só na tela)

| Etapa (`chave`) | Rótulo da opção | Conteúdo |
|---|---|---|
| `recebido` | `Pedido recebido` | Saudação com cliente e número, itens, observação, total, pagamento e lema |
| `entrega` | `Saiu para entrega` | Saudação com cliente e número, saída para entrega e lema |
| `retirada` | `Pronto para retirada` | Saudação com cliente e número, pronto para retirada no balcão e lema |

Estado: a etapa escolhida vive no estado da seção e volta a `recebido` a cada abertura da janela. Não há transição gravada.

## Telefone mostrado

| Dígitos | Máscara | Exemplo |
|---|---|---|
| 11 | `(DD) NNNNN-NNNN` | `91988887777` vira `(91) 98888-7777` |
| 10 | `(DD) NNNN-NNNN` | `9133334444` vira `(91) 3333-4444` |

A spec 015 garante que o telefone gravado tem 10 ou 11 dígitos; outro tamanho não ocorre e, se ocorrer, é mostrado sem máscara.

## Link

`https://wa.me/55<telefone>?text=<mensagem codificada por encodeURIComponent>`. Não é gravado.
