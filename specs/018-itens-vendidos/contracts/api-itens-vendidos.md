# Contrato de API: Itens vendidos

Contrato da interface entre o front-end e o back-end para ler a relação de itens vendidos de um dia, e da leitura interna usada pelo detalhe (HU-010) e pela exportação (HU-011). O caminho completo depende do prefixo da API, mostrado aqui como `/api`.

A rota exige sessão de administrador. Sem sessão válida, responde `401` antes de qualquer outra verificação (HU-013).

## Ler a relação de itens vendidos de um dia

`GET /api/v1/dias/{diaId}/itens-vendidos`

O `diaId` chega como texto e é conferido pelo `IdRotaFormato` da HU-007: só dígitos ASCII `[0-9]+` dentro do alcance de `Long`, com zeros à esquerda aceitos (`017` é o dia `17`). `+17`, `-1`, espaços, dígitos de outros alfabetos, `abc`, `atual` e números fora do alcance respondem `404`.

Ordem das verificações, cada uma só se a anterior passou:

1. Sessão, senão `401` `NAO_AUTENTICADO`.
2. Formato do `diaId` e existência do dia, senão `404` `DIA_NAO_ENCONTRADO`.

Vale para o dia em andamento e para o dia encerrado. O servidor lê na transação somente de leitura com isolamento `REPEATABLE_READ` aberta no ponto de entrada. Não cria, não encerra e não altera nada.

### Resposta de sucesso

Código `200`. O corpo é a relação, direto.

```json
{
  "diaId": 17,
  "itens": [
    { "nome": "Marmita grande", "quantidade": 3, "valor": "84.00" },
    { "nome": "Suco natural", "quantidade": 1, "valor": "8.00" }
  ],
  "total": { "quantidade": 4, "valor": "92.00" }
}
```

O exemplo é o do modelo de dados: pedidos 1 e 2 válidos, pedido 3 cancelado e uma venda sem pedido.

| Campo | Tipo | Descrição |
|---|---|---|
| `diaId` | número (Long) | Dia consultado |
| `itens` | lista | Um item por nome gravado no pedido, com `nome` (texto), `quantidade` (inteiro) e `valor` (texto decimal), somados dos pedidos cuja venda ligada não está estornada. Da maior quantidade para a menor; na mesma quantidade, pelo nome em ordem alfabética do português, sem diferenciar maiúsculas de minúsculas nem acentos. Vazia quando não há pedido não cancelado |
| `total.quantidade` | inteiro | Soma das `quantidade` de `itens`. `0` com a lista vazia |
| `total.valor` | texto decimal | Soma dos `valor` de `itens`. `"0.00"` com a lista vazia |

Todos os valores são texto decimal com duas casas, como `"84.00"`.

Exemplo de dia sem pedidos, ou com todos os pedidos cancelados:

```json
{ "diaId": 18, "itens": [], "total": { "quantidade": 0, "valor": "0.00" } }
```

### Respostas de erro

| Código | Código de erro | Situação |
|---|---|---|
| `401` | `NAO_AUTENTICADO` | Sem sessão de administrador válida |
| `404` | `DIA_NAO_ENCONTRADO` | O `diaId` não tem formato válido ou o dia não existe |
| `500` | `ERRO_INTERNO` | Falha inesperada ao ler a relação |

| Código de erro | Status | Mensagem fixa | Exceção |
|---|---|---|---|
| `DIA_NAO_ENCONTRADO` | `404` | `Dia não encontrado.` | `EntidadeNaoEncontradaException`, constante única da HU-002 |

Formato `ApiResponse` do `GlobalExceptionHandler`:

```json
{
  "sucesso": false,
  "mensagem": "Dia não encontrado.",
  "dados": null,
  "erros": ["Dia não encontrado."]
}
```

Os códigos da coluna `Código de erro` são os nomes usados nesta especificação e nos testes; o corpo não os leva. A rota não recebe corpo, então não tem `400`. Esta história não cria mensagem fixa nova no servidor. Nenhuma alteração no `core/`.

## Leitura interna

`IItensVendidosService.listarPorDia(Long diaId)` devolve `RelacaoItensVendidos` (`itens`, `quantidadeTotal`, `valorTotal`), com a mesma soma, o mesmo filtro e a mesma ordem da rota. Não confere o dia: o chamador já conferiu. Participa da transação do chamador.

- HU-010: o `DetalheDiaService.obterDetalhe` a chama e o `DetalheDiaMapper` a transforma em `itensVendidos` e `itensVendidosTotal`, com os campos do contrato da spec 010.
- HU-011: o `ExportacaoDiaService.exportarDetalhe` a chama e o `ExportacaoCsvMapper.montarDetalhe` monta o bloco `Itens vendidos` só quando `itens` não é vazia.

## Garantias

- A rota nunca altera dia, lançamento nem pedido. `POST`, `PUT`, `PATCH` e `DELETE` sobre `/api/v1/dias/{diaId}/itens-vendidos` são recusados com resposta de erro (nunca `2xx`), sem executar nada. O `GlobalExceptionHandler` real devolve `500` ao que não tem rota, então o contrato exige só a recusa sem efeito, e o teste confere que nada mudou.
- `total.valor` é igual à soma dos valores das vendas ligadas a pedidos não cancelados do dia.
- Para o mesmo dia encerrado, `itens` e `total` desta rota são iguais a `itensVendidos` e `itensVendidosTotal` do detalhe (HU-010) e às linhas do bloco `Itens vendidos` do CSV (HU-011), na mesma ordem.
- Vendas sem pedido e itens de pedidos cancelados nunca aparecem.

## Dependências

- HU-002: busca do dia sem bloqueio e `Dia não encontrado.`.
- HU-007: `IdRotaFormato` e `estornado_em`, que marca o pedido cancelado.
- HU-015: `pedido`, `item_pedido` (nome e preço gravados) e `lancamento_id`.
- HU-017: cancelamento pela lista de pedidos, que estorna a venda ligada.
- HU-010 e HU-011: chamam a leitura interna.
- HU-013: autenticação e `http.js`.

## Contrato do front-end

- `itensVendidosService.obter(diaId)` chama `GET /api/v1/dias/{diaId}/itens-vendidos` pelo `http.js` e devolve a relação, ou a falha com o status e a mensagem.
- `TabelaItensVendidos` recebe `itens` e `total` como vieram do servidor. Com `itens` vazia, mostra `Ainda não há itens vendidos.`. Senão, a tabela com o cabeçalho `Item`, `Quantidade` e `Valor`, uma linha por item na ordem recebida, e o rodapé `Total de itens` com `total.quantidade` e `total.valor`, sem somar na tela. Valores como `R$ 84,00`, só formatando o texto decimal recebido.
- `ItensVendidosHoje`, na aba `Pedidos`, depois da lista de pedidos do dia, tem o título `Itens vendidos hoje` e recebe `diaId` e `recarga`. Pede a relação ao montar, quando `diaId` muda e quando `recarga` muda. Cada pedido leva uma numeração crescente, e só a resposta do mais recente é aplicada.
- No primeiro carregamento, mostra `Carregando os itens vendidos.` em `role="status"`, sem tabela e sem zeros. Numa recarga, mantém a tabela anterior até a resposta chegar.
- Em `404`, `500` ou falha de rede, esconde a tabela e mostra `Não foi possível carregar os itens vendidos.` em `role="alert"`, sem mover o foco, com `Tentar de novo`, que pede de novo e fica desabilitado enquanto pede. O formulário do pedido continua funcionando.
- A `PedidosPage` incrementa `recarga` depois de cada `201` do registro do pedido (`aoRegistrarPedido` do `FormPedido`, spec 016) e depois de cada cancelamento confirmado na lista de pedidos da HU-017 (`aoCancelarPedido` da `ListaPedidos`, spec 017). Quando a página passa ao dia em andamento atual, por recusa de dia encerrado no registro (HU-015), o `diaId` novo dispara a leitura.
- No detalhe do dia encerrado (HU-010), a `DetalheFechamento` usa `TabelaItensVendidos` com `itensVendidos` e `itensVendidosTotal` do detalhe, sob o título `Itens vendidos`, nas condições da spec 010.
