# Contrato de API: Ler um pedido e imprimir o cupom

Contrato entre o front-end e o back-end para ler um pedido do dia, usado na reimpressão, e contrato da janela do pedido. O caminho completo depende do prefixo da API, mostrado aqui como `/api`. A rota exige sessão de administrador; sem sessão válida, responde `401` (HU-013).

## Ler um pedido

`GET /api/v1/dias/{diaId}/pedidos/{pedidoId}`

Só leitura: não cria, não altera e não exclui nada. Funciona para pedido de dia em andamento e de dia encerrado. O `diaId` e o `pedidoId` chegam como texto e são conferidos pelo `IdRotaFormato` da HU-007: só dígitos ASCII dentro do alcance de `Long`, zeros à esquerda aceitos (`017` é o mesmo que `17`). `+17`, `-1`, espaços, `abc` e dígitos de outro alfabeto valem como não encontrados, nunca `500`.

### Ordem das verificações

0. Sessão: sem sessão válida, `401` antes de qualquer outra verificação (HU-013).
1. Formato do `diaId` e existência do dia, sem trava: `404` `Dia não encontrado.`.
2. Formato do `pedidoId` e existência do pedido naquele dia: `404` `Pedido não encontrado.`. Pedido de outro dia também é não encontrado.
3. Leitura da venda ligada e montagem da resposta, na mesma transação somente de leitura (`REPEATABLE_READ`) aberta em `PedidoService.buscar`.

### Resposta de sucesso

Código `200`. O corpo é o pedido, direto, com os campos da resposta do registro da spec 015 e os campos `cancelado` e `canceladoEm`.

```json
{
  "id": 312,
  "diaId": 17,
  "numero": 4,
  "registradoEm": "2026-12-01T12:35:09-03:00",
  "cliente": "Maria",
  "telefone": "91988887777",
  "observacao": "sem pimenta",
  "canal": "WHATSAPP_BALCAO",
  "formaPagamento": "DINHEIRO",
  "total": "64.00",
  "valorRecebido": "100.00",
  "troco": "36.00",
  "lancamentoId": 4821,
  "cancelado": false,
  "canceladoEm": null,
  "itens": [
    { "itemCardapioId": 3, "nome": "Marmita grande", "precoUnitario": "28.00", "quantidade": 2, "subtotal": "56.00" },
    { "itemCardapioId": 7, "nome": "Suco natural", "precoUnitario": "8.00", "quantidade": 1, "subtotal": "8.00" }
  ]
}
```

| Campo | Tipo | Descrição |
|---|---|---|
| `cancelado` | booleano | `true` quando a venda ligada está estornada (`estornado_em` não nulo), pela HU-007 ou pelo cancelamento da HU-017 |
| `canceladoEm` | data e hora com fuso, ou nulo | O `estornado_em` da venda ligada, no fuso do restaurante; nulo quando não cancelado. O cupom não o mostra |
| Demais campos | | Como na resposta do registro da spec 015: nome e preço gravados de cada item, na ordem do pedido, e valores da venda ligada |

### Extensão da resposta do registro

A resposta `201` de `POST /api/v1/dias/{diaId}/pedidos` (spec 015) passa a trazer `"cancelado": false` e `"canceladoEm": null`, porque usa o mesmo `PedidoDTO`. A lista e o cancelamento da spec 017 devolvem o mesmo `PedidoDTO`, com os dois campos. Nenhum outro campo, mensagem ou regra do registro muda.

### Respostas de erro

| Código | Código de erro | Situação |
|---|---|---|
| `401` | `NAO_AUTENTICADO` | Sem sessão de administrador válida |
| `404` | `DIA_NAO_ENCONTRADO` | `diaId` com formato inválido ou inexistente |
| `404` | `PEDIDO_NAO_ENCONTRADO` | `pedidoId` com formato inválido, inexistente ou de outro dia |
| `500` | `ERRO_INTERNO` | Falha inesperada |

Os códigos da coluna `Código de erro` são nomes usados nesta especificação e nos testes; o corpo não os leva. Formato `ApiResponse` do `GlobalExceptionHandler` (`sucesso` falso, `mensagem` e `erros` com a mensagem).

| Código de erro | Mensagem fixa | Exceção |
|---|---|---|
| `DIA_NAO_ENCONTRADO` | `Dia não encontrado.` | `EntidadeNaoEncontradaException`, constante única da HU-002 |
| `PEDIDO_NAO_ENCONTRADO` | `Pedido não encontrado.` | `PedidoNaoEncontradoException`, que estende `EntidadeNaoEncontradaException` e devolve a constante nova `PEDIDO_NAO_ENCONTRADO` de `MensagensPedido` |

Com a constante nova, `MensagensPedido` passa de 13 para 14 constantes. Nenhuma alteração no `core/` é necessária.

## Garantias

- A leitura não grava nada.
- O cupom lido traz o nome e o preço gravados no pedido, mesmo depois de mudanças no cardápio.
- `POST`, `PUT`, `PATCH` e `DELETE` em `/api/v1/dias/{diaId}/pedidos/{pedidoId}` são recusados com resposta de erro (nunca `2xx`), sem efeito.
- A rota de registro `POST /api/v1/dias/{diaId}/pedidos` não muda. O `GET` nesse caminho da coleção lista os pedidos do dia (spec 017).

## Dependências

- HU-015: `PedidoController`, `PedidoService`, `IPedidoRepository`, `PedidoMapper`, `PedidoDTO` e `MensagensPedido`, que esta história estende.
- HU-007: `IdRotaFormato`, `ILancamentoRepository.buscarPorIdNoDia` e a coluna `estornado_em`.
- HU-002: `IDiaRepository.buscarPorId` sem trava e a constante `Dia não encontrado.`.
- HU-013: a autenticação, o `RotasProtegidasIT` e o `http.js` da tela.
- HU-011: `imprimir(modo)` em `src/utils/impressao.js` e a folha `src/styles/impressao.css`.
- HU-003: `constants/venda.js`, com os nomes mostrados de canal e de forma.
- HU-017 (spec 017): o botão `Reimprimir` da lista do dia (`ListaPedidos`), que abre a janela no modo de leitura com `diaId`, `pedidoId` e `numero`. Usa os mesmos `cancelado` e `canceladoEm`.

## Contrato do front-end

- `pedidoService.buscarPedido(diaId, pedidoId)` chama `GET /api/v1/dias/{diaId}/pedidos/{pedidoId}` e devolve o pedido, ou a falha com o status e a mensagem.
- `JanelaPedido` recebe `pedido` (aberta pelo registro) ou `diaId`, `pedidoId` e `numero` (aberta pela reimpressão), mais `onFechar` e o elemento de origem para devolver o foco.
- A janela é `role="dialog"`, `aria-modal="true"`, com o nome acessível `Pedido N`. Tem `Fechar` e, com o pedido pronto, `Imprimir`. Esc fecha como `Fechar`; tocar fora não fecha. Os botões têm a classe `nao-imprimir`.
- Aberta pelo registro: mostra o cupom do `PedidoDTO` da resposta `201`, sem nova leitura.
- Aberta pela reimpressão: mostra `Carregando o pedido.` em `role="status"` e pede o pedido. Em `200`, mostra o cupom. Em `404` (dia ou pedido), `Pedido não encontrado.` em `role="alert"`, só com `Fechar`. Em `500` ou falha de rede, `Não foi possível carregar o pedido.` em `role="alert"` com `Tentar de novo`, desabilitado enquanto lê. Em `401`, o `http.js` da HU-013 leva à página inicial. Cada leitura leva uma numeração crescente; só a resposta da mais recente é aplicada, e nenhuma depois de fechar.
- Cupom (`CupomPedido`), nesta ordem: `Bendito Fogão` e `Marmitaria delivery`; `Pedido N` e `dd/mm/aaaa às hh:mm`; `Pedido cancelado`, só se `cancelado`; `Cliente: <nome>`; por item, `<quantidade> x <nome>`, o subtotal e `<preço> cada`; `Total` com o total; `Canal` e `Pagamento` com os nomes mostrados de `constants/venda.js`; `Recebido` e `Troco`, só em `DINHEIRO` (troco `R$ 0,00` quando zero); `Observação: <texto>`, só quando houver; `Feito no dia, feito com amor!`. Valores no formato `R$ 1.234,56`.
- `Imprimir` chama `imprimir('pedido')` da spec 011 e não chama a API. Na mídia de impressão do modo `pedido`: só o cupom, fundo branco, texto preto, largura de 80 mm, sem a janela em volta, sem botões, cabeçalho, abas, formulário nem lista. Depois do `afterprint`, a tela continua como estava, com a janela aberta. Depois da HU-020, o modo `pedido` imprime o modelo escolhido no seletor, o cupom ou a comanda (spec 020).
- Foco: ao abrir, em `Imprimir` ou, sem ele, em `Fechar`; quando `Imprimir` aparece e o foco ainda está em `Fechar`, ele vai para `Imprimir`. O Tab circula só dentro da janela. Ao fechar, volta ao elemento de origem.
- No registro (`PedidosPage`), em `201`: limpa o pedido, os campos, as mensagens e a busca, reabilita `Registrar pedido` e só então o `FormPedido` chama `aoRegistrarPedido(pedido)`, com a qual a `PedidosPage` abre a janela com a resposta, com `Registrar pedido` como origem. O aviso `Pedido N registrado.` da spec 015 é retirado.
