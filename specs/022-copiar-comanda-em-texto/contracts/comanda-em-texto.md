# Contrato do front-end: Copiar a comanda em texto

Esta história não tem contrato de API: não cria rota e não chama nenhuma. O contrato é o da tela.

## `textoComanda(pedido)` em `src/utils/comandaTexto.js`

Função pura. Recebe o `PedidoDTO` (spec 016), chama `montarComanda(pedido)` de `src/utils/comanda.js` (spec 020) e devolve o texto formatado a partir do resultado, com as linhas separadas por `\n`, nesta ordem:

1. `COZINHA, PEDIDO <numero>`
2. `<dataHora>, <canal>` da comanda (por `dataHoraCupom` e `nomeCanal` dentro de `montarComanda`), por exemplo `01/12/2026 às 12:35, WhatsApp/Balcão`
3. `Cliente: <cliente>`
4. linha vazia
5. uma linha por item, na ordem de `itens`: `<quantidade> x <nome>`
6. só quando `observacao` não é nula nem vazia: `OBSERVAÇÃO: <observacao>`, com o texto como gravado

Sem espaço no fim de linha, sem `\n` no fim. Nunca traz `R$`, `total`, `formaPagamento`, `valorRecebido`, `troco`, `telefone` nem o lema. O mesmo pedido dá sempre o mesmo texto, em qualquer fuso do aparelho.

## `copiarTexto(texto, recipiente)` em `src/utils/copiar.js` (da spec 021, sem mudança)

Resumo do contrato da spec 021, dona única.

Devolve uma promessa de booleano.

1. Se `navigator.clipboard?.writeText` existe, chama-o; se a promessa cumpre, devolve `true`.
2. Se não existe, ou se a promessa é recusada ou lança, usa o modo alternativo: `textarea` `readonly`, fora da vista, dentro de `recipiente` (o elemento da janela; sem ele, `document.body`), com o texto; `select()` e `setSelectionRange(0, texto.length)`; `document.execCommand('copy')`; remove o campo; devolve o foco ao elemento que o tinha antes. Devolve o resultado de `execCommand` como booleano, e `false` se ele lançar.

## `BotaoCopiar` (da spec 021, sem mudança)

Resumo do contrato da spec 021, dona única.

- Propriedades: `texto`, `rotulo`.
- `<button type="button">` com a classe `nao-imprimir`, nunca desabilitado; o resultado é anunciado por um elemento `role="status"` visualmente oculto, sem mover o foco.
- Ao tocar: chama `copiarTexto(texto, <elemento da janela>)`; com `true`, mostra `Copiado`; com `false`, `Não foi possível copiar`. Volta ao `rotulo` 2000 ms depois do último toque; um toque novo cancela o prazo anterior. Ao desmontar, cancela o prazo pendente.
- O foco continua no botão depois da cópia.

## Botão na janela

- Na seção `WhatsApp` (`AvisoWhatsApp`, da spec 021), na linha de ações, depois de `Copiar mensagem`: `<BotaoCopiar texto={textoComanda(pedido)} rotulo="Copiar comanda em texto" />`.
- A seção só aparece com o pedido carregado e não cancelado (spec 021); a janela da spec 016 não ganha outra condição.
- Copiar não chama `pedidoService` nem nenhum outro serviço.

## Textos fixos desta história

| Texto | Onde |
|---|---|
| `Copiar comanda em texto` | Rótulo do botão |
| `Copiado` | Botão, depois da cópia (texto do componente da spec 021) |
| `Não foi possível copiar` | Botão, quando os dois modos falham |
| `COZINHA, PEDIDO ` | Primeira linha do texto |
| `Cliente: ` | Terceira linha do texto |
| `OBSERVAÇÃO: ` | Linha da observação |

## Dependências

- Spec 016: `JanelaPedido`, `PedidoDTO`, `dataHoraCupom` e `nomeCanal` em `src/utils/cupom.js`, a trava de foco e o Esc da janela.
- Spec 017: `Reimprimir` e `WhatsApp` da lista, que abrem a janela.
- Spec 021: `AvisoWhatsApp`, `BotaoCopiar`, `copiarTexto`, `Copiar mensagem`, `Copiado` e `Não foi possível copiar`.
- Spec 020: `montarComanda(pedido)` em `src/utils/comanda.js`, o mesmo conteúdo da comanda impressa.
