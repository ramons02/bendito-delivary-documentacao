# Contrato de API: Pedidos do dia e cancelamento

Contrato entre o front-end e o back-end para listar os pedidos de um dia e cancelar um pedido. O caminho completo depende do prefixo da API, mostrado aqui como `/api`. As rotas ficam no recurso de pedidos da HU-015, cujo registro continua em `POST /api/v1/dias/{diaId}/pedidos`. As duas exigem sessão de administrador; sem sessão válida, respondem `401` antes de qualquer outra verificação (HU-013).

## Formato dos identificadores do caminho

O `diaId` e o `pedidoId` chegam como texto e são conferidos pelo `IdRotaFormato` da HU-007: só dígitos ASCII `[0-9]+` dentro do alcance de `Long`, zeros à esquerda aceitos (`017` é `17`). `+17`, `-1`, espaços e dígitos de outros alfabetos são tratados como não encontrados. Um valor inválido nunca vira `500`.

## Listar os pedidos de um dia

`GET /api/v1/dias/{diaId}/pedidos`

Devolve todos os pedidos do dia, cancelados inclusive, do mais recente para o mais antigo por `registradoEm` e, no mesmo instante, por `numero` decrescente, sem paginação. Funciona para o dia em andamento e para o encerrado. Não cria, não encerra e não altera nada. O estado do dia e os pedidos são lidos na mesma transação somente de leitura, com isolamento `REPEATABLE_READ`.

### Resposta de sucesso

Código `200`.

```json
{
  "diaId": 17,
  "estado": "EM_ANDAMENTO",
  "itens": [
    {
      "id": 313,
      "diaId": 17,
      "numero": 2,
      "registradoEm": "2026-12-01T12:50:31-03:00",
      "cliente": "Bruno",
      "telefone": null,
      "observacao": null,
      "canal": "TELEFONE",
      "formaPagamento": "DINHEIRO",
      "total": "20.00",
      "valorRecebido": "20.00",
      "troco": "0.00",
      "lancamentoId": 4830,
      "cancelado": true,
      "canceladoEm": "2026-12-01T13:05:00-03:00",
      "itens": [
        { "itemCardapioId": 4, "nome": "Marmita pequena", "precoUnitario": "20.00", "quantidade": 1, "subtotal": "20.00" }
      ]
    },
    {
      "id": 312,
      "diaId": 17,
      "numero": 1,
      "registradoEm": "2026-12-01T12:35:09-03:00",
      "cliente": "Ana",
      "telefone": "91988887777",
      "observacao": "sem pimenta",
      "canal": "WHATSAPP_BALCAO",
      "formaPagamento": "PIX",
      "total": "56.00",
      "valorRecebido": null,
      "troco": null,
      "lancamentoId": 4821,
      "cancelado": false,
      "canceladoEm": null,
      "itens": [
        { "itemCardapioId": 3, "nome": "Marmita grande", "precoUnitario": "28.00", "quantidade": 2, "subtotal": "56.00" }
      ]
    }
  ]
}
```

| Campo | Tipo | Descrição |
|---|---|---|
| `diaId` | número (Long) | Dia listado |
| `estado` | texto | `EM_ANDAMENTO` ou `ENCERRADO` |
| `itens` | lista | Pedidos do dia, na ordem descrita. Vazia quando o dia não teve pedidos |
| `itens[]` | objeto | O `PedidoDTO` da spec 015, com os mesmos campos e regras, mais os dois abaixo |
| `itens[].cancelado` | booleano | Verdadeiro exatamente quando a venda ligada está estornada |
| `itens[].canceladoEm` | data e hora com fuso, ou nulo | O `estornadoEm` da venda ligada, no fuso do restaurante. Nulo quando não cancelado |

O `PedidoDTO` tem `cancelado` e `canceladoEm`, acrescentados pela spec 016, em todas as respostas que o trazem: o registro da spec 015 (sempre `false` e `null`), a leitura de um pedido da spec 016, cada item desta lista e o cancelamento abaixo.

### Respostas de erro

| Código | Código de erro | Situação |
|---|---|---|
| `401` | `NAO_AUTENTICADO` | Sem sessão de administrador válida |
| `404` | `DIA_NAO_ENCONTRADO` | `diaId` com formato inválido ou inexistente, `Dia não encontrado.` |
| `500` | `ERRO_INTERNO` | Falha inesperada |

A rota não recebe corpo, então não tem `400` nem `422`.

## Cancelar um pedido

`POST /api/v1/dias/{diaId}/pedidos/{pedidoId}/cancelamento`

Sem corpo; um corpo enviado é ignorado. Estorna a venda ligada ao pedido pelo `estornar` da HU-007, na mesma transação, o que grava a data e a hora do momento em `estornado_em` e deixa o pedido cancelado. Não altera nenhum outro dado do pedido nem da venda, não exclui nada e não pode ser desfeito.

### Ordem das verificações

Cada passo só roda se o anterior passou, tudo na transação aberta em `PedidoService.cancelar`:

0. Sessão: sem sessão válida, `401` (HU-013).
1. `diaId` válido pelo formato e dia existente, senão `404` `DIA_NAO_ENCONTRADO`.
2. Dia em andamento, conferido pela `DiaLancamentoGuard` da HU-002, que trava a linha do dia, senão `422` `DIA_ENCERRADO`.
3. `pedidoId` válido pelo formato e pedido existente naquele dia, senão `404` `PEDIDO_NAO_ENCONTRADO`. Pedido de outro dia conta como não encontrado.
4. Venda ligada ainda não estornada, senão `422` `PEDIDO_JA_CANCELADO`, qualquer que tenha sido o caminho do estorno.
5. `ILancamentoService.estornar(diaId, lancamentoId)` da HU-007 e nova leitura do pedido.

A trava do dia serializa o cancelamento com outro cancelamento, com o estorno pela listagem (HU-007) e com o fechamento (HU-002 e HU-008). Por isso as recusas internas do `estornar` não ocorrem depois dos passos 2 a 4; se ocorrerem, a transação é desfeita e a resposta é `500`.

### Resposta de sucesso

Código `200`. O corpo é o pedido cancelado, direto, no formato de um item da lista, com `cancelado` `true` e `canceladoEm` preenchido.

### Respostas de erro

| Código | Código de erro | Situação |
|---|---|---|
| `401` | `NAO_AUTENTICADO` | Sem sessão de administrador válida |
| `404` | `DIA_NAO_ENCONTRADO` | O `diaId` não vale pelo formato ou não existe |
| `404` | `PEDIDO_NAO_ENCONTRADO` | O `pedidoId` não vale pelo formato, não existe ou é de outro dia |
| `422` | `DIA_ENCERRADO` | O dia está encerrado ou não é mais o dia em andamento |
| `422` | `PEDIDO_JA_CANCELADO` | A venda ligada já está estornada |
| `500` | `ERRO_INTERNO` | Falha inesperada, com a transação desfeita |

### Formato das recusas

Todas no formato `ApiResponse` do `GlobalExceptionHandler` (`sucesso` falso, `mensagem` e `erros` com a mensagem). Os códigos da coluna `Código de erro` são nomes desta especificação e dos testes; o corpo não os leva, e a tela reconhece cada situação pelo status e pela mensagem fixa.

| Código de erro | Status | Mensagem fixa | Exceção |
|---|---|---|---|
| `DIA_NAO_ENCONTRADO` | `404` | `Dia não encontrado.` | `EntidadeNaoEncontradaException`, constante da HU-002 |
| `DIA_ENCERRADO` | `422` | `Este dia está encerrado e não aceita lançamentos. A tela foi atualizada para o dia em andamento.` | `BusinessException`, constante da guarda da HU-002 |
| `PEDIDO_NAO_ENCONTRADO` | `404` | `Pedido não encontrado.` | `PedidoNaoEncontradoException`, subclasse de `EntidadeNaoEncontradaException` no módulo `pedido`, que sobrescreve `getMessage()`; exceção e constante da spec 016 |
| `PEDIDO_JA_CANCELADO` | `422` | `Este pedido já foi cancelado.` | `BusinessException`, constante nova em `MensagensPedido` |

É uma mensagem nova, `Este pedido já foi cancelado.`; `MensagensPedido` passa de 14 (depois da spec 016) para 15 constantes. Nenhuma alteração no `core/`.

## Efeito nos totais e nas outras telas

- A venda estornada sai do resumo do dia (HU-006), do fechamento (HU-008), do histórico (HU-009) e das exportações (HU-011), como qualquer estorno (HU-007).
- A venda continua na listagem de movimentações (HU-007) com `estornado` `true` e `estornadoEm`, sem `Estornar`.
- O número do pedido não é reaproveitado (spec 015).
- O pedido cancelado sai da relação de itens vendidos (HU-018) e aparece com `cancelado` verdadeiro no detalhe do dia encerrado (HU-010), que leem a mesma situação.

## Garantias

- A lista nunca altera dia, pedido nem lançamento e nunca traz pedido de outro dia.
- O cancelamento grava só `estornado_em` da venda ligada, uma única vez, e só em dia em andamento.
- Um pedido está cancelado se e somente se a venda ligada está estornada.
- `PUT`, `PATCH` e `DELETE` sobre `/api/v1/dias/{diaId}/pedidos` e `GET`, `PUT`, `PATCH` e `DELETE` sobre `/api/v1/dias/{diaId}/pedidos/{pedidoId}/cancelamento` são recusados com resposta de erro (nunca `2xx`), sem efeito.

## Dependências

- HU-001 e HU-002: o dia, a leitura do dia sem trava, a guarda e as mensagens de dia.
- HU-007: `IdRotaFormato`, `estornado_em` e `ILancamentoService.estornar`, que não mudam.
- HU-013: a sessão, o `http.js` e o `RotasProtegidasIT`.
- HU-015: o pedido, o `PedidoDTO`, o `PedidoMapper`, o `IPedidoRepository`, a `MensagensPedido`, o `PedidoController` e a `PedidosPage`.
- HU-016: a `JanelaPedido` aberta por `Reimprimir` no modo de reimpressão, a leitura de um pedido (`IPedidoRepository.buscarPorIdNoDia`), a `PedidoNaoEncontradoException` e os campos `cancelado` e `canceladoEm` do `PedidoDTO`.
- HU-021: as mensagens da janela aberta por `WhatsApp`.

## Contrato do front-end

- `pedidoService.listar(diaId)` chama `GET /api/v1/dias/{diaId}/pedidos` e devolve `{ diaId, estado, itens }`, preservando o status da falha. `pedidoService.cancelar(diaId, pedidoId)` chama `POST /api/v1/dias/{diaId}/pedidos/{pedidoId}/cancelamento` sem corpo e devolve o pedido cancelado, preservando o status e a mensagem da falha. Os dois usam o `http.js` da HU-013.
- A seção `Pedidos de hoje` fica na aba `Pedidos`, abaixo do pedido em montagem. A `PedidosPage` pede a lista do dia exibido quando a aba é exibida, depois que o dia em andamento chega; depois de registrar um pedido com sucesso; depois de um cancelamento com sucesso; depois das recusas de pedido não encontrado e de pedido já cancelado; depois de passar a exibir outro dia; e em `Tentar de novo`. Cada pedido de lista leva uma numeração crescente, e só a resposta do mais recente é aplicada.
- Enquanto a primeira lista do dia exibido não chegou, inclusive depois de passar a exibir outro dia: `Carregando os pedidos do dia.` em `role="status"`, sem linhas de outro dia e sem a mensagem de lista vazia.
- Lista vazia: `Ainda não houve pedidos hoje.`.
- Cada linha: `Pedido N`, o cliente, `hh:mm · 1 item · <forma>` ou `hh:mm · N itens · <forma>`, com o horário recortado do texto de `registradoEm` (sem fuso do dispositivo), a soma das `quantidade` de `itens` e o nome mostrado da forma de `constants/venda.js`, o `total` em reais e, com `cancelado` verdadeiro, a etiqueta `Cancelado`.
- Botões da linha: `Reimprimir` sempre; `WhatsApp` com `cancelado` falso (entregue com a HU-021); `Cancelar pedido` com `cancelado` falso e `estado` `EM_ANDAMENTO`. `Reimprimir` e `WhatsApp` abrem a `JanelaPedido` da HU-016 no modo de reimpressão, com `diaId`, `pedidoId` e `numero` da linha, e a janela lê o pedido (`pedidoService.buscarPedido`, spec 016); ao fechar a janela, o foco volta ao botão da linha que a abriu.
- `Cancelar pedido` mostra na linha `Confirmar cancelamento` e `Voltar`, com o foco em `Voltar`; só uma linha fica em confirmação por vez, e abrir a de outra fecha a anterior sem enviar nada. `Voltar` fecha sem enviar nada e devolve o foco a `Cancelar pedido`. Tocar em `Cancelar pedido` de qualquer linha apaga o aviso de cancelamento.
- Enquanto o cancelamento está em andamento, `Confirmar cancelamento` fica desabilitado e novos toques são ignorados.
- Sucesso (`200`): fecha a confirmação, troca a linha pelo pedido devolvido (com `Cancelado`, só `Reimprimir`), leva o foco a `Reimprimir` dela, chama `aoCancelarPedido` (a `PedidosPage` pede de novo a relação de itens vendidos da spec 018) e pede a lista de novo; se a lista falhar, a linha continua cancelada e vale o aviso de falha da lista.
- `422` com a mensagem de `DIA_ENCERRADO`, ou `404` com a de `DIA_NAO_ENCONTRADO`: mostra a mensagem, fecha a confirmação e pede o dia em andamento atual pela mesma recarga da `PedidosPage` da spec 015, mantendo o pedido em montagem; ao chegar o dia novo, passa a exibi-lo e pede a lista dele.
- `404` com `Pedido não encontrado.` ou `422` com `Este pedido já foi cancelado.`: mostra a mensagem, fecha a confirmação e pede a lista de novo.
- `500` ou falha de rede no cancelamento: mostra `Não foi possível cancelar o pedido.`, mantém a confirmação aberta, reabilita `Confirmar cancelamento` e nada muda.
- Os avisos do cancelamento aparecem no topo da seção em `role="alert"`, sem mover o foco, e somem ao tocar em `Cancelar pedido` de qualquer linha ou ao trocar de aba.
- `500` ou falha de rede da lista: `Não foi possível atualizar os pedidos.` em `role="alert"` com `Tentar de novo`, mantendo as últimas linhas e nunca a mensagem de lista vazia no lugar delas; na falha da primeira lista do dia exibido, só o aviso e o botão. O botão fica desabilitado enquanto o novo pedido está em andamento. O aviso some quando uma lista chega.
- `404` da lista: uma única recarga do dia em andamento, sem laço, seguida da lista do dia novo; se a recarga falhar, vale o tratamento de falha da `PedidosPage` da spec 015.
- Lista com `estado` `ENCERRADO`: as linhas aparecem sem `Cancelar pedido`, a confirmação aberta é fechada e a tela não troca de dia.
- Trocar de aba fecha a confirmação e apaga os avisos; ao voltar, a lista é pedida de novo.
