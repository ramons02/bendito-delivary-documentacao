# Contrato de API: Movimentações do dia e estorno

Contrato da interface entre o front-end e o back-end para listar as movimentações de um dia e estornar uma delas. O caminho completo depende do prefixo da API, mostrado aqui como `/api`. As rotas ficam no recurso de lançamentos das HU-003 e HU-005, que não muda: o registro continua em `POST /api/v1/dias/{diaId}/lancamentos`.

As rotas exigem sessão de administrador. Sem sessão válida, respondem `401`. A autenticação é entregue pela HU-013 e fica registrada como dependência externa.

## Formato dos identificadores do caminho

O `diaId` e o `lancamentoId` chegam como texto (`String`) e são interpretados pelo serviço. Só valem dígitos ASCII `[0-9]+` dentro do alcance de `Long`: `+17`, `-1`, espaços e dígitos de outros alfabetos são tratados como não encontrados. Zeros à esquerda são aceitos, e `017` é o mesmo que `17`. É a regra do resumo da HU-006, extraída para `IdRotaFormato` e reaproveitada aqui. Um valor inválido nunca vira `500`.

## Listar as movimentações de um dia

`GET /api/v1/dias/{diaId}/lancamentos`

Devolve todas as movimentações do dia, inclusive as estornadas, da mais recente para a mais antiga por `registradoEm`, e por `id` decrescente no mesmo instante, sem paginação. Funciona para o dia em andamento e para o encerrado. Não cria, não encerra e não altera nada. O estado do dia e as movimentações são lidos na mesma transação somente de leitura, com isolamento `REPEATABLE_READ`, então vêm do mesmo instante.

### Resposta de sucesso

Código `200`.

```json
{
  "diaId": 17,
  "estado": "EM_ANDAMENTO",
  "itens": [
    {
      "id": 4824,
      "diaId": 17,
      "tipo": "SAIDA",
      "valor": "30.00",
      "canal": null,
      "formaPagamento": null,
      "valorRecebido": null,
      "troco": null,
      "categoria": "PAGAMENTO_MOTOBOY",
      "origemRecurso": "GAVETA",
      "descricao": null,
      "origem": "MANUAL",
      "registradoEm": "2026-12-01T12:10:44-03:00",
      "estornado": false,
      "estornadoEm": null
    },
    {
      "id": 4823,
      "diaId": 17,
      "tipo": "VENDA",
      "valor": "40.00",
      "canal": "IFOOD",
      "formaPagamento": "PIX",
      "valorRecebido": null,
      "troco": null,
      "categoria": null,
      "origemRecurso": null,
      "descricao": null,
      "origem": "MANUAL",
      "registradoEm": "2026-12-01T11:40:02-03:00",
      "estornado": true,
      "estornadoEm": "2026-12-01T12:41:17-03:00"
    },
    {
      "id": 4822,
      "diaId": 17,
      "tipo": "VENDA",
      "valor": "32.50",
      "canal": "WHATSAPP_BALCAO",
      "formaPagamento": "DINHEIRO",
      "valorRecebido": "50.00",
      "troco": "17.50",
      "categoria": null,
      "origemRecurso": null,
      "descricao": "Marmita grande",
      "origem": "MANUAL",
      "registradoEm": "2026-12-01T11:02:09-03:00",
      "estornado": false,
      "estornadoEm": null
    }
  ]
}
```

| Campo | Tipo | Descrição |
|---|---|---|
| `diaId` | número (Long) | Dia listado |
| `estado` | texto | `EM_ANDAMENTO` ou `ENCERRADO` |
| `itens` | lista | Movimentações do dia, na ordem descrita. Lista vazia quando o dia não tem movimentações |
| `itens[]` | objeto | Mesmos campos e regras da resposta de registro das HU-003, HU-004 e HU-005, mais os dois abaixo |
| `itens[].estornado` | booleano | Verdadeiro quando a movimentação foi estornada |
| `itens[].estornadoEm` | data e hora com fuso, ou nulo | Momento do estorno, no fuso do restaurante. Nulo quando não estornada |

O `LancamentoDTO` passa a ter `estornado` e `estornadoEm`, então a resposta de registro das HU-003 e HU-005 também os traz, como `false` e `null`, sem alterar nenhum campo existente.

### Respostas de erro

| Código | Código de erro | Situação |
|---|---|---|
| `401` | `NAO_AUTENTICADO` | Sem sessão de administrador válida |
| `404` | `DIA_NAO_ENCONTRADO` | O `diaId` não vale pelo formato acima ou não corresponde a nenhum dia |
| `500` | `ERRO_INTERNO` | Falha inesperada ao ler as movimentações |

A rota não recebe corpo, então não tem `400` nem `422`.

## Estornar uma movimentação

`POST /api/v1/dias/{diaId}/lancamentos/{lancamentoId}/estorno`

Sem corpo; um corpo enviado é ignorado. Marca a movimentação como estornada, gravando a data e a hora do momento, no fuso do restaurante, em `estornado_em`. Não altera nenhum outro campo e não exclui nada. O estorno não pede motivo e não pode ser desfeito.

### Ordem das verificações

Cada passo só roda se o anterior passou, tudo na mesma transação, aberta no `LancamentoService.estornar`:

1. `diaId` válido pelo formato e dia existente, senão `404` `DIA_NAO_ENCONTRADO`.
2. Dia em andamento, conferido pela guarda `DiaLancamentoGuard` da HU-002, que trava a linha do dia, senão `422` `DIA_ENCERRADO`.
3. `lancamentoId` válido pelo formato e lançamento existente naquele dia, senão `404` `LANCAMENTO_NAO_ENCONTRADO`. Lançamento de outro dia conta como não encontrado.
4. Lançamento ainda não estornado, senão `422` `LANCAMENTO_JA_ESTORNADO`.
5. Grava `estornado_em` com `UPDATE ... WHERE id = ? AND dia_id = ? AND estornado_em IS NULL`, confere que uma linha mudou e devolve o lançamento.

A trava do dia serializa o estorno com outro estorno da mesma movimentação e com o fechamento do dia, então nunca há estorno gravado em dia encerrado nem dois estornos da mesma movimentação.

### Resposta de sucesso

Código `200`. O corpo é o lançamento estornado, direto, no formato de um item da listagem, com `estornado` igual a `true` e `estornadoEm` preenchido.

```json
{
  "id": 4823,
  "diaId": 17,
  "tipo": "VENDA",
  "valor": "40.00",
  "canal": "IFOOD",
  "formaPagamento": "PIX",
  "valorRecebido": null,
  "troco": null,
  "categoria": null,
  "origemRecurso": null,
  "descricao": null,
  "origem": "MANUAL",
  "registradoEm": "2026-12-01T11:40:02-03:00",
  "estornado": true,
  "estornadoEm": "2026-12-01T12:41:17-03:00"
}
```

### Respostas de erro

| Código | Código de erro | Situação |
|---|---|---|
| `401` | `NAO_AUTENTICADO` | Sem sessão de administrador válida |
| `404` | `DIA_NAO_ENCONTRADO` | O `diaId` não vale pelo formato ou não corresponde a nenhum dia |
| `404` | `LANCAMENTO_NAO_ENCONTRADO` | O `lancamentoId` não vale pelo formato, não existe ou é de outro dia |
| `422` | `DIA_ENCERRADO` | O dia informado está encerrado, ou não é mais o dia em andamento |
| `422` | `LANCAMENTO_JA_ESTORNADO` | A movimentação já foi estornada |
| `500` | `ERRO_INTERNO` | Falha inesperada, com a transação desfeita |

Os códigos da coluna `Código de erro` são os nomes usados nesta especificação e nos testes. O corpo não os leva, porque o `ApiResponse` atual não tem campo de código e o `core/` não muda por causa de um módulo. A tela reconhece cada situação pelo status e pela mensagem fixa.

### Formato das recusas

Todas as recusas usam o formato `ApiResponse`, como as recusas de dia da HU-002:

| Código de erro | Status | Mensagem fixa | Exceção |
|---|---|---|---|
| `DIA_NAO_ENCONTRADO` | `404` | Dia não encontrado. | `EntidadeNaoEncontradaException`, constante da HU-002 |
| `LANCAMENTO_NAO_ENCONTRADO` | `404` | Movimentação não encontrada. | `EntidadeNaoEncontradaException`, constante nova em `MensagensLancamento` |
| `DIA_ENCERRADO` | `422` | Este dia está encerrado e não aceita lançamentos. A tela foi atualizada para o dia em andamento. | `BusinessException`, constante da guarda da HU-002 |
| `LANCAMENTO_JA_ESTORNADO` | `422` | Esta movimentação já foi estornada. | `BusinessException`, constante nova em `MensagensLancamento` |

Exemplo, para `LANCAMENTO_JA_ESTORNADO`:

```json
{
  "sucesso": false,
  "mensagem": "Esta movimentação já foi estornada.",
  "dados": null,
  "erros": ["Esta movimentação já foi estornada."]
}
```

São duas mensagens novas no back-end. Nenhuma alteração no `core/` é necessária. As exceções vêm de `core/exceptions`.

## Efeito nos totais

- O resumo do dia da HU-006 (`GET /api/v1/dias/{diaId}/resumo`) passa a somar só `estornado_em IS NULL`, sem mudar nenhum campo da resposta.
- O histórico de dias encerrados da HU-002 (`GET /api/v1/dias/encerrados`) passa a somar só `estornado_em IS NULL` em `totalEntradas`, `totalDespesas`, `totalSangrias` e `resultado`. `totalLancamentos` continua contando todos.
- `totalLancamentos` do dia atual (HU-001) continua contando todos, e o dia só com movimentações estornadas pode ser encerrado (HU-002).

## Garantias

- A listagem nunca altera dia nem lançamento e nunca traz lançamento de outro dia.
- O estorno grava só `estornado_em`, uma única vez, e só em dia em andamento.
- Nenhum lançamento é excluído.
- A resposta traz `id` e `diaId` como números `Long`.

## Dependências

- HU-001 e HU-002: o dia, a leitura do dia por identificador sem trava, a guarda `DiaLancamentoGuard`, as mensagens de dia não encontrado e de dia encerrado, o histórico.
- HU-003, HU-004 e HU-005: o lançamento, o `LancamentoDTO`, os campos lidos e a constante `MensagensLancamento`.
- HU-006: a regra de formato do identificador, o índice por `dia_id` (V7) e a consulta do resumo, que passa a excluir os estornados.
- HU-013: a autenticação do administrador.
- HU-017: o pedido cuja venda é estornada fica cancelado, porque o cancelado é derivado de `estornado_em`; o cancelamento de pedido chama este estorno, que não muda.

## Contrato do front-end

- `lancamentoService.listar(diaId)` chama `GET /api/v1/dias/{diaId}/lancamentos` e devolve `{ diaId, estado, itens }`, preservando o status da falha.
- `lancamentoService.estornar(diaId, lancamentoId)` chama `POST /api/v1/dias/{diaId}/lancamentos/{lancamentoId}/estorno` e devolve o lançamento estornado, preservando o status e a mensagem da falha.
- A tela pede a listagem ao abrir o dia exibido, sempre que a aba de vendas do dia volta a ser exibida e depois de registrar uma venda, de registrar uma saída e de estornar uma movimentação, sem recarregar a página e sem atualização periódica. Cada pedido leva uma numeração crescente, e só a resposta do mais recente é aplicada.
- Enquanto a primeira listagem do dia exibido não chegou, inclusive depois de uma troca do dia exibido, a tela mostra `Carregando as movimentações do dia.` (`role="status"`), sem linhas de outro dia e sem `Ainda não houve lançamentos neste dia.`.
- Com a lista vazia, a tela mostra `Ainda não houve lançamentos neste dia.`.
- Cada linha mostra o que o modelo de dados descreve: horário `hh:mm`, `Venda` ou `Saída`, `<canal> · <forma>` ou `<categoria> · <origem>`, a descrição, o valor (`R$ 32,50` ou `Saiu R$ 60,00`), `Recebido R$ X, troco R$ Y` na venda em dinheiro com troco maior que zero, e, na estornada, a etiqueta `Estornada` e `Estornada em dd/mm/aaaa às hh:mm`. Datas e horas são recortadas do texto, sem fuso do dispositivo.
- `Estornar` aparece só nas linhas com `estornado` falso e quando `estado` é `EM_ANDAMENTO`. Ao tocar, a linha mostra `Confirmar estorno` e `Cancelar`, com o foco em `Cancelar`, e só uma linha fica em confirmação por vez: abrir a de outra linha fecha a anterior sem enviar nada. `Cancelar` fecha sem enviar nada e devolve o foco a `Estornar`.
- Enquanto o estorno está em andamento, `Confirmar estorno` fica desabilitado e novos toques são ignorados.
- Sucesso: a tela pede a listagem e o resumo do dia (HU-006) de novo e leva o foco à linha estornada.
- `422` com a mensagem de `DIA_ENCERRADO`, ou `404` com a de `DIA_NAO_ENCONTRADO`: a tela mostra a mensagem, recarrega o dia atual com `GET /api/v1/dias/atual` uma única vez, compartilhada com o painel, passa a exibir esse dia e pede a listagem e o resumo dele.
- `404` com a mensagem de `LANCAMENTO_NAO_ENCONTRADO`: a tela mostra a mensagem, fecha a confirmação e pede a listagem de novo.
- `422` com a mensagem de `LANCAMENTO_JA_ESTORNADO`: a tela mostra a mensagem, fecha a confirmação e pede a listagem e o resumo de novo.
- `500` ou falha de rede no estorno: a tela mostra `Não foi possível estornar a movimentação.`, mantém a confirmação aberta, reabilita `Confirmar estorno` e nada muda.
- `404` da listagem: o mesmo tratamento de troca de dia acima, uma vez por falha, sem laço. Se a recarga do dia atual falhar, vale o aviso de falha abaixo, com `Tentar de novo` repetindo a recarga.
- `500` ou falha de rede da listagem: a tela mostra `Não foi possível atualizar as movimentações.` com `Tentar de novo`, mantém as últimas linhas e nunca mostra a mensagem de dia sem lançamentos no lugar delas. Na falha da primeira listagem do dia exibido, mostra só o aviso e o botão. O botão fica desabilitado enquanto o novo pedido está em andamento.
- Os avisos são anunciados a leitor de tela (`role="alert"`) sem mover o foco.
