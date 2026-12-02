# Modelo de Dados: Copiar a comanda em texto

Esta história não cria tabela, coluna nem migration, e não grava nada.

## Entrada: o pedido da janela

O `PedidoDTO` da spec 015, com os campos da spec 016, que a `JanelaPedido` já tem (resposta do registro ou leitura de um pedido), passado por `montarComanda(pedido)` da spec 020. Campos usados:

| Campo | Uso no texto |
|---|---|
| `numero` | `COZINHA, PEDIDO <numero>` |
| `registradoEm` | Data e hora `dd/mm/aaaa às hh:mm`, o `dataHora` de `montarComanda` (por `dataHoraCupom` da spec 016), sem fuso do aparelho |
| `canal` | Nome mostrado do canal, o `canal` de `montarComanda` (por `nomeCanal` da spec 016) |
| `cliente` | `Cliente: <cliente>` |
| `itens[].quantidade`, `itens[].nome` | `<quantidade> x <nome>`, na ordem de `itens`, nome gravado no pedido |
| `observacao` | `OBSERVAÇÃO: <observacao>`, só quando não é nula nem vazia |
| `cancelado` | Não entra no texto; a seção com o botão não aparece quando é `true` (HU-021) |

Campos não usados, de propósito: `telefone`, `formaPagamento`, `total`, `valorRecebido`, `troco`, `itens[].precoUnitario`, `itens[].subtotal`, `lancamentoId`, `canceladoEm`.

## Saída: a comanda em texto

Texto simples, só na área de transferência do aparelho. Exemplo com o pedido do guia rápido:

```text
COZINHA, PEDIDO 1
01/12/2026 às 12:35, WhatsApp/Balcão
Cliente: Maria

2 x Marmita grande
1 x Suco natural
OBSERVAÇÃO: sem pimenta
```

## Estado da tela

| Estado do botão | Texto mostrado | Passa para |
|---|---|---|
| Inicial | `Copiar comanda em texto` | Copiado ou Falha, ao tocar |
| Copiado | `Copiado` | Inicial, 2 segundos depois do último toque |
| Falha | `Não foi possível copiar` | Inicial, 2 segundos depois do último toque |

Um toque em qualquer estado copia de novo. Fechar a janela descarta o estado.
