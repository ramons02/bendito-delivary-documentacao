# Contrato de API: Registrar pedido

Contrato entre o front-end e o back-end para registrar um pedido no dia em andamento. O caminho completo depende do prefixo da API, mostrado aqui como `/api`. A rota exige sessão de administrador; sem sessão válida, responde `401` (HU-013).

## Registrar um pedido

`POST /api/v1/dias/{diaId}/pedidos`

O `diaId` do caminho é o dia que a tela exibe. Ele chega como texto e é conferido pelo `IdRotaFormato` da HU-007: só dígitos ASCII dentro do alcance de `Long`, zeros à esquerda aceitos. Formato inválido responde `404` com `Dia não encontrado.`, nunca `500`.

O servidor confere os campos, trava a linha do dia e confere que é o dia em andamento (`DiaLancamentoGuard` da HU-002), lê os itens no cardápio, recalcula o total, numera o pedido, lança a venda ligada com origem `PEDIDO` e grava o pedido e os itens, tudo na mesma transação. Ou tudo é gravado, ou nada.

### Corpo da requisição

```json
{
  "cliente": "Maria",
  "telefone": "91988887777",
  "observacao": "sem pimenta",
  "canal": "WHATSAPP_BALCAO",
  "formaPagamento": "DINHEIRO",
  "valorRecebido": "100.00",
  "total": "64.00",
  "itens": [
    { "itemCardapioId": 3, "quantidade": 2 },
    { "itemCardapioId": 7, "quantidade": 1 }
  ]
}
```

| Campo | Tipo | Obrigatório | Regra |
|---|---|---|---|
| `cliente` | texto | sim | Espaços das pontas removidos. Não vazio, no máximo 60 caracteres |
| `telefone` | texto | não | Espaços das pontas removidos; vazio vale como ausente. Só dígitos ASCII, 10 ou 11. A tela tira a máscara antes de enviar |
| `itens` | lista | sim | Ao menos um elemento, sem o mesmo `itemCardapioId` duas vezes. A ordem da lista é a ordem do pedido |
| `itens[].itemCardapioId` | número ou texto | sim | Dígitos ASCII no alcance de `Long`, como o `IdRotaFormato` |
| `itens[].quantidade` | número ou texto | sim | Só dígitos ASCII, inteiro de 1 a 999 |
| `total` | texto decimal | sim | O total que a tela mostrou. Mesmo formato do `valor` da HU-003: sinal de menos opcional, dígitos e ponto com dígitos opcionais, sem notação científica nem sinal de mais, espaços das pontas removidos, no máximo duas casas, maior que `0.00` e no máximo `99999.99` |
| `canal` | texto | sim | Os cinco códigos da HU-003 |
| `formaPagamento` | texto | sim | Os seis códigos da HU-003 |
| `valorRecebido` | texto decimal | sim quando `formaPagamento` é `DINHEIRO`, proibido nas demais | As regras e mensagens da HU-004, e não menor que `total` |
| `observacao` | texto | não | Espaços das pontas removidos; vazia vale como ausente. No máximo 100 caracteres |

`itemCardapioId` e `quantidade` são lidos como texto pelo servidor, que aceita número ou texto no JSON; `2.5`, `"abc"`, `-1` e `true` são recusados com a mensagem do campo, nunca com `500`. A tela não envia número do pedido, horário, preço dos itens, troco nem origem. Campos desconhecidos são ignorados.

### Resposta de sucesso

Código `201`. O corpo é o pedido gravado, direto.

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
  "itens": [
    { "itemCardapioId": 3, "nome": "Marmita grande", "precoUnitario": "28.00", "quantidade": 2, "subtotal": "56.00" },
    { "itemCardapioId": 7, "nome": "Suco natural", "precoUnitario": "8.00", "quantidade": 1, "subtotal": "8.00" }
  ]
}
```

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | número (Long) | Identificador do pedido |
| `diaId` | número (Long) | Dia do pedido |
| `numero` | número inteiro | Número do pedido no dia, de 1 em diante |
| `registradoEm` | data e hora com fuso | Momento do registro, no fuso do restaurante, igual ao da venda ligada |
| `cliente` | texto | Nome do cliente aparado |
| `telefone` | texto ou nulo | Só dígitos, ou nulo |
| `observacao` | texto ou nulo | Observação aparada, ou nula |
| `canal` | texto | Código do canal, lido da venda ligada |
| `formaPagamento` | texto | Código da forma, lido da venda ligada |
| `total` | texto decimal | Valor da venda ligada, igual à soma dos `subtotal` |
| `valorRecebido` | texto decimal ou nulo | Da venda ligada; nulo fora de `DINHEIRO` |
| `troco` | texto decimal ou nulo | Da venda ligada; `"0.00"` sem troco; nulo fora de `DINHEIRO` |
| `lancamentoId` | número (Long) | A venda ligada, que aparece na listagem da HU-007 com `origem` `PEDIDO` e `descricao` `Pedido N, <cliente>` |
| `itens` | lista | Na ordem do corpo, cada um com `itemCardapioId`, `nome` e `precoUnitario` gravados, `quantidade` e `subtotal` |

A HU-016 acrescenta a este DTO os campos `cancelado` e `canceladoEm`, que nesta resposta são sempre `false` e `null`, e a leitura de um pedido (spec 016); a HU-017 os reaproveita na lista dos pedidos do dia e no cancelamento (spec 017).

### Ordem das verificações

0. Sessão: sem sessão válida, `401` antes de qualquer outra verificação (HU-013).
1. Campos do corpo, sem acesso ao banco, nesta ordem: `cliente`, `telefone`, `itens`, `total`, `canal`, `formaPagamento`, `valorRecebido`, `observacao`. O servidor informa o primeiro problema.
   - Dentro de `itens`: lista ausente ou vazia; depois cada elemento, na ordem da lista, primeiro `itemCardapioId` e depois `quantidade`; depois item repetido.
   - Dentro de `total`: formato, casas decimais e maior que zero têm a mesma mensagem; depois o teto.
   - Dentro de `valorRecebido`: a ordem da HU-004 (presença ou proibição conforme a forma, formato, casas, teto) e por fim menor que `total`.
2. Existência do dia (`404`) e estado do dia com a linha travada (`422`), pela guarda da HU-002.
3. Itens no cardápio, lidos com `FOR SHARE`: todos existem e estão ativos (`400` em `itens`).
4. Total recalculado com os preços atuais igual ao `total` enviado, comparado por valor decimal (`64` e `64.00` são iguais) (`422`).
5. Número do pedido, venda ligada, pedido e itens.

Um corpo inválido responde `400` mesmo que o dia não exista ou esteja encerrado. Um item indisponível num dia encerrado responde a recusa do dia.

### Respostas de erro

| Código | Código de erro | Situação |
|---|---|---|
| `400` | `CAMPO_INVALIDO` | Campo faltando ou inválido, inclusive item indisponível no cardápio |
| `401` | `NAO_AUTENTICADO` | Sem sessão de administrador válida |
| `404` | `DIA_NAO_ENCONTRADO` | `diaId` com formato inválido ou inexistente |
| `422` | `DIA_ENCERRADO` | O dia está encerrado ou não é mais o dia em andamento |
| `422` | `PRECO_ALTERADO` | O total recalculado diverge do `total` enviado |
| `500` | `ERRO_INTERNO` | Falha inesperada, com a transação desfeita |

Os códigos da coluna `Código de erro` são nomes usados nesta especificação e nos testes; o corpo não os leva. A tela reconhece cada situação pelo status e pela mensagem fixa.

### Mensagens fixas de campo

Lançadas como `FieldValidationException`. O `GlobalExceptionHandler` devolve `400` no formato `ErrorResponse`, com `[campo] mensagem` em `message`. As mensagens novas ficam na constante `MensagensPedido`, sem o prefixo; as reaproveitadas vêm de `MensagensLancamento` (HU-003 e HU-004), sem cópia.

| Campo | Situação | Mensagem devolvida | Constante |
|---|---|---|---|
| `cliente` | Ausente, vazio ou só com espaços | `[cliente] Informe o nome do cliente.` | `MensagensPedido` |
| `cliente` | Mais de 60 caracteres | `[cliente] O nome do cliente deve ter no máximo 60 caracteres.` | `MensagensPedido` |
| `telefone` | Informado com outro formato que não 10 ou 11 dígitos | `[telefone] Informe o telefone com DDD, 10 ou 11 números.` | `MensagensPedido` |
| `itens` | Ausente ou vazia | `[itens] Adicione ao menos um item ao pedido.` | `MensagensPedido` |
| `itens` | Elemento nulo, ou `itemCardapioId` ausente ou com formato inválido | `[itens] Item do cardápio inválido.` | `MensagensPedido` |
| `itens` | `quantidade` ausente, não inteira ou fora de 1 a 999 | `[itens] A quantidade de cada item deve ser um número inteiro de 1 a 999.` | `MensagensPedido` |
| `itens` | O mesmo `itemCardapioId` duas vezes | `[itens] O mesmo item aparece mais de uma vez no pedido.` | `MensagensPedido` |
| `itens` | Item inexistente ou inativo no cardápio | `[itens] Um item escolhido não está mais disponível no cardápio.` | `MensagensPedido` |
| `total` | Ausente, formato inválido, mais de duas casas, zero ou negativo | `[total] Informe o total do pedido.` | `MensagensPedido` |
| `total` | Acima de 99999.99 | `[total] O total do pedido deve ser de no máximo R$ 99.999,99.` | `MensagensPedido` |
| `canal` | Ausente | `[canal] Escolha o canal de venda.` | `MensagensLancamento` |
| `canal` | Fora da lista | `[canal] Canal de venda inválido.` | `MensagensLancamento` |
| `formaPagamento` | Ausente | `[formaPagamento] Escolha a forma de pagamento.` | `MensagensLancamento` |
| `formaPagamento` | Fora da lista | `[formaPagamento] Forma de pagamento inválida.` | `MensagensLancamento` |
| `valorRecebido` | Forma `DINHEIRO` e campo ausente | `[valorRecebido] Informe quanto o cliente entregou, em reais.` | `MensagensLancamento` |
| `valorRecebido` | Forma diferente de `DINHEIRO` e campo informado | `[valorRecebido] O valor recebido só vale para pagamento em dinheiro.` | `MensagensLancamento` |
| `valorRecebido` | Formato inválido | `[valorRecebido] Informe um valor recebido válido, em reais.` | `MensagensLancamento` |
| `valorRecebido` | Mais de duas casas decimais | `[valorRecebido] Use no máximo duas casas decimais.` | `MensagensLancamento` |
| `valorRecebido` | Acima de 99999.99 | `[valorRecebido] O valor recebido deve ser de no máximo R$ 99.999,99.` | `MensagensLancamento` |
| `valorRecebido` | Menor que `total`, inclusive zero e negativo | `[valorRecebido] O valor recebido é menor que o total do pedido.` | `MensagensPedido` |
| `observacao` | Mais de 100 caracteres | `[observacao] A observação deve ter no máximo 100 caracteres.` | `MensagensPedido` |

São 12 mensagens de campo novas em `MensagensPedido` e 9 reaproveitadas de `MensagensLancamento`. Com a de `PRECO_ALTERADO`, abaixo, `MensagensPedido` tem 13 constantes. Um teste confere, texto a texto, que as constantes com o prefixo coincidem com esta tabela.

### Recusas fora dos campos

Formato `ApiResponse` do `GlobalExceptionHandler` (`sucesso` falso, `mensagem` e `erros` com a mensagem).

| Código de erro | Status | Mensagem fixa | Exceção |
|---|---|---|---|
| `DIA_NAO_ENCONTRADO` | `404` | `Dia não encontrado.` | `EntidadeNaoEncontradaException`, constante única da HU-002 |
| `DIA_ENCERRADO` | `422` | `Este dia está encerrado e não aceita lançamentos. A tela foi atualizada para o dia em andamento.` | `BusinessException`, constante única da guarda da HU-002 |
| `PRECO_ALTERADO` | `422` | `O preço de algum item mudou. Confira o total e registre de novo.` | `BusinessException`, constante nova em `MensagensPedido` |

Nenhuma alteração no `core/` é necessária.

## Garantias

- Pedido, itens e venda ligada são gravados juntos ou nenhum é.
- Nenhum pedido é gravado em dia encerrado nem em dia que deixou de ser o dia em andamento.
- O número é o maior do dia mais 1, único, sem lacuna entre registros simultâneos.
- O preço e o nome gravados em cada item não mudam depois, nem quando o cardápio muda.
- A venda ligada segue todas as regras da venda da HU-003 e da HU-004 e entra nos totais como qualquer venda.
- A rota não tem leitura, alteração nem exclusão: `GET`, `PUT`, `PATCH` e `DELETE` sobre `/api/v1/dias/{diaId}/pedidos` são recusados com resposta de erro (nunca `2xx`), sem efeito. A leitura dos pedidos do dia é da HU-017, que usa `GET` neste caminho e ajusta o passo de `GET` da T020 desta spec (spec 017, T015); depois dela, só `PUT`, `PATCH` e `DELETE` são recusados.

## Dependências

- HU-001 e HU-002: o dia, a leitura do dia atual, a guarda e as mensagens de dia.
- HU-003, HU-004 e HU-005: `ILancamentoService.registrarVenda`, `LancamentoDTO`, `MensagensLancamento`, os códigos de canal e de forma, o valor recebido e o troco.
- HU-007: `IdRotaFormato` e a coluna `estornado_em`, que a HU-017 usa para o cancelado.
- HU-014: o item do cardápio (`IItemCardapioRepository`, ao qual esta história acrescenta `listarPorIdsParaPedido`) e a listagem dos ativos (`GET /api/v1/itens-cardapio`, `cardapioService.listar()` na tela).
- HU-013: a autenticação e o `http.js` da tela.

## Contrato do front-end

- `pedidoService.registrarPedido(diaId, dados)` chama `POST /api/v1/dias/{diaId}/pedidos` e devolve o pedido gravado, ou a falha com o status e a mensagem.
- A tela pede o dia atual (`GET /api/v1/dias/atual`) e os itens ativos do cardápio (`GET /api/v1/itens-cardapio` por `cardapioService.listar()`, da HU-014) ao exibir a aba. Enquanto não chegam, `Carregando os itens do cardápio.` em `role="status"` e `Registrar pedido` desabilitado. Se algum falhar, `Não foi possível carregar o cardápio.` em `role="alert"`, com `Tentar de novo`, que pede os dois outra vez e fica desabilitado enquanto pede. Cada carga leva uma numeração crescente, e a tela só aplica a resposta da carga mais recente, inclusive das recargas pedidas por uma recusa.
- A lista mostra cada item ativo com nome e preço como botão; sem itens ativos, `Não há itens ativos. Cadastre itens na aba Cardápio.`; com busca sem resultado, `Nenhum item combina com a busca.`. A busca tem o rótulo `Buscar item` e o texto de exemplo `Digite parte do nome`.
- O pedido atual mostra `Nome do cliente`, `Telefone com DDD (opcional)`, `Itens` (com `Toque em um item do cardápio para adicionar.` quando vazio), cada linha com `<preço> cada`, `Diminuir <nome>`, `Quantidade de <nome>`, `Aumentar <nome>` (desabilitado em 999), o subtotal e `Remover`, a linha `Total do pedido`, `Canal de venda`, `Forma de pagamento`, o `BlocoTroco` em dinheiro, `Observação (opcional)`, `Limpar pedido` e `Registrar pedido`.
- Antes de enviar, a tela mostra de uma vez, junto de cada campo, as mensagens sem o prefixo: `Informe o nome do cliente.`, `Informe o telefone com DDD, 10 ou 11 números.`, `Adicione ao menos um item ao pedido.`, `Escolha o canal de venda.`, `Escolha a forma de pagamento.`, `Informe quanto o cliente entregou, em reais.`, `Informe um valor recebido válido, em reais.`, `Use no máximo duas casas decimais.`, `O valor recebido deve ser de no máximo R$ 99.999,99.`, `O valor recebido é menor que o total do pedido.` e, junto do total, `O total do pedido deve ser de no máximo R$ 99.999,99.`. Os campos `Nome do cliente` e `Observação (opcional)` limitam a digitação a 60 e 100 caracteres.
- Em sucesso (`201`): limpa o pedido, os campos, as mensagens e a busca, e mostra `Pedido N registrado.` em `role="status"`, que some ao tocar no próximo item, ao enviar de novo ou em `Limpar pedido`. Com a HU-016 (spec 016, T026), o aviso é retirado e a janela do pedido com o cupom abre no lugar dele.
- Em `400`: mostra a mensagem sem o prefixo junto do campo indicado e mantém tudo. `[total]` aparece junto do total. Com `[itens] Um item escolhido não está mais disponível no cardápio.`, a tela também recarrega o cardápio e tira as linhas cujo item não está mais entre os ativos.
- Em `422` com `PRECO_ALTERADO`: mostra a mensagem em `role="alert"` acima de `Registrar pedido`, recarrega o cardápio, atualiza o preço das linhas e o total, e mantém o restante. Linhas cujo item saiu do cardápio também são retiradas.
- Em `422` com `DIA_ENCERRADO` ou `404` com `DIA_NAO_ENCONTRADO`: mostra a mensagem em `role="alert"` acima de `Registrar pedido` e pede o dia atual de novo, mantendo o pedido montado; o próximo envio usa o `diaId` novo.
- Em `500` ou falha de rede: mostra `Não foi possível registrar o pedido. Tente de novo.` em `role="alert"` acima de `Registrar pedido` e mantém tudo.
- Enquanto envia, `Registrar pedido` fica desabilitado; volta ao fim, com sucesso ou recusa. O foco não é movido pelas mensagens.
