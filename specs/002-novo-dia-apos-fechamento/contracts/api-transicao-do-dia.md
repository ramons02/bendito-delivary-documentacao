# Contrato de API: Transição do dia após o fechamento

Contrato da interface entre o front-end e o back-end para encerrar um dia, abrir o dia seguinte e impedir lançamentos no dia encerrado. O caminho completo depende do prefixo da API, mostrado aqui como `/api`.

As rotas exigem sessão de administrador. Sem sessão válida, respondem `401`. A autenticação é entregue pela HU-013 e fica registrada como dependência externa.

## Encerrar o dia em andamento

`POST /api/v1/dias/atual/encerrar`

Comportamento: encerra o dia em andamento e cria o novo dia em andamento na mesma transação. O dia encerrado recebe o momento do encerramento. O novo dia recebe a data e a hora locais do restaurante do momento do encerramento, nasce vazio e com os totais zerados. A operação é atômica: ou as duas mudanças acontecem, ou nenhuma acontece.

O corpo da requisição informa o dia que a tela exibe. O `diaId` é um número inteiro (`Long`) que viaja como texto decimal no corpo, e o serviço o interpreta: um valor ausente é recusado com `DIA_ID_OBRIGATORIO`, e um valor que não exista ou que não seja um número válido é recusado com `DIA_NAO_ENCONTRADO`, sem cair no erro genérico `500`. Com o dia existente, o servidor trava a linha do dia em andamento e compara o `id` recebido com o dele. Se forem diferentes, recusa com `DIA_JA_ENCERRADO` e não encerra nenhum dia. Isso impede que uma aba com o dia antigo encerre o dia novo, e também resolve a corrida entre duas abas, em que a segunda requisição passa a ver o dia novo.

```json
{ "diaId": "17" }
```

Ordem das verificações do fechamento, cada uma só roda se a anterior passou:

1. Campo: `diaId` presente, senão `400` `DIA_ID_OBRIGATORIO`.
2. Existência do dia: o `diaId` é um número válido e existe um dia com esse `id`, senão `404` `DIA_NAO_ENCONTRADO`.
3. Dia em andamento: se não existe dia em andamento, `404` `SEM_DIA_EM_ANDAMENTO`; se o dia informado existe mas não é o dia em andamento, `422` `DIA_JA_ENCERRADO`.
4. Dia sem movimentações: `422` `DIA_SEM_MOVIMENTACOES`.

A HU-008 estende este corpo com `valorContado`, `trocoInicial` e `valorEsperado`, verificados logo depois do `diaId` e antes da existência do dia, e acrescenta no fim a recusa `CONFERENCIA_DESATUALIZADA`, sem duplicar a transição. Com a HU-008, o corpo só com `diaId` passa a ser recusado com `400` do valor contado. O contrato completo está em `specs/008-fechar-caixa-do-dia/contracts/api-fechamento-do-caixa.md`.

Um dia só com movimentações estornadas pode ser encerrado, porque as movimentações continuam registradas. `DIA_SEM_MOVIMENTACOES` vale só para o dia sem nenhuma movimentação registrada.

### Resposta de sucesso

Código `200`.

```json
{
  "diaEncerrado": {
    "id": 17,
    "dataInicio": "2026-11-30",
    "horaInicio": "08:15:00",
    "estado": "ENCERRADO",
    "encerradoEm": "2026-11-30T23:48:12-03:00"
  },
  "diaEmAndamento": {
    "id": 18,
    "dataInicio": "2026-11-30",
    "horaInicio": "23:48:12",
    "estado": "EM_ANDAMENTO",
    "iniciadoEmDataAnterior": false,
    "totalLancamentos": 0
  }
}
```

| Campo | Tipo | Descrição |
|---|---|---|
| `diaEncerrado.id` | número inteiro (`Long`) | Identificador do dia encerrado |
| `diaEncerrado.dataInicio` | data no formato `AAAA-MM-DD` | Data de início que o dia tinha |
| `diaEncerrado.horaInicio` | hora no formato `HH:MM:SS` | Horário de início que o dia tinha |
| `diaEncerrado.estado` | texto | `ENCERRADO` |
| `diaEncerrado.encerradoEm` | data e hora com fuso | Momento do encerramento no fuso do restaurante |
| `diaEmAndamento.id` | número inteiro (`Long`) | Identificador do novo dia |
| `diaEmAndamento.dataInicio` | data no formato `AAAA-MM-DD` | Data local do momento do encerramento |
| `diaEmAndamento.horaInicio` | hora no formato `HH:MM:SS` | Hora local do momento do encerramento |
| `diaEmAndamento.estado` | texto | `EM_ANDAMENTO` |
| `diaEmAndamento.iniciadoEmDataAnterior` | booleano | Calculado pela regra da HU-001 |
| `diaEmAndamento.totalLancamentos` | inteiro | Quantidade de lançamentos do novo dia, igual a zero |

### Respostas de erro

| Código | Código de erro | Situação |
|---|---|---|
| `401` | `NAO_AUTENTICADO` | Sem sessão de administrador válida |
| `404` | `DIA_NAO_ENCONTRADO` | O `diaId` informado não existe ou não tem formato de número válido |
| `404` | `SEM_DIA_EM_ANDAMENTO` | Não existe dia em andamento para encerrar |
| `422` | `DIA_SEM_MOVIMENTACOES` | O dia em andamento não tem nenhuma movimentação registrada e não pode ser encerrado |
| `400` | `DIA_ID_OBRIGATORIO` | O corpo não informa o `diaId` |
| `422` | `DIA_JA_ENCERRADO` | O `diaId` informado não é o do dia em andamento: outra aba ou outro acesso encerrou o mesmo dia antes |
| `500` | `ERRO_INTERNO` | Falha inesperada, com a transação desfeita |

Os códigos da coluna `Código de erro` são os nomes usados nesta especificação e nos testes. O corpo não os leva, porque o `ApiResponse` atual não tem campo de código e o `core/` não muda por causa de um módulo. A tela reconhece cada situação pela mensagem fixa da tabela abaixo, mantida como constante única no back-end e conferida por teste. O corpo segue o formato de erro do `GlobalExceptionHandler`, com `ApiResponse.erro`:

| Código de erro | Mensagem fixa |
|---|---|
| `DIA_NAO_ENCONTRADO` | Dia não encontrado. |
| `SEM_DIA_EM_ANDAMENTO` | Não há dia em andamento para encerrar. |
| `DIA_ID_OBRIGATORIO` | Informe o dia que está sendo encerrado. (devolvida como `[diaId] Informe o dia que está sendo encerrado.`) |
| `DIA_SEM_MOVIMENTACOES` | Este dia não tem movimentações e não pode ser encerrado. |
| `DIA_JA_ENCERRADO` | Este dia já foi encerrado. A tela foi atualizada para o dia em andamento. |
| `DIA_ENCERRADO` | Este dia está encerrado e não aceita lançamentos. A tela foi atualizada para o dia em andamento. |

Exemplo, para `DIA_JA_ENCERRADO`:

```json
{
  "sucesso": false,
  "mensagem": "Este dia já foi encerrado. A tela foi atualizada para o dia em andamento.",
  "dados": null,
  "erros": ["Este dia já foi encerrado. A tela foi atualizada para o dia em andamento."]
}
```

`DIA_NAO_ENCONTRADO` e `SEM_DIA_EM_ANDAMENTO` são lançados como `EntidadeNaoEncontradaException`, que já responde `404`. A mensagem de `DIA_NAO_ENCONTRADO` é uma constante única no back-end, a mesma em qualquer rota que receba o id do dia. As regras `DIA_SEM_MOVIMENTACOES`, `DIA_JA_ENCERRADO` e `DIA_ENCERRADO` são lançadas como `BusinessException`, que responde `422` no formato `ApiResponse`. Não se usa `RuleValidationException` aqui, porque o `GlobalExceptionHandler` a devolve no formato `ErrorResponse`, com o texto em `message`, e a tela precisaria tratar dois formatos para a mesma recusa. `DIA_ID_OBRIGATORIO` é lançado como `FieldValidationException`, que responde `400` no formato `ErrorResponse`, com o texto `[diaId] Informe o dia que está sendo encerrado.` em `message`. A tela só interpreta o formato `ApiResponse` nas recusas de dia encerrado. Nenhuma alteração no `core/` é necessária.

## Recusar qualquer escrita em dia encerrado

Qualquer rota que crie, altere, estorne ou cancele um lançamento de um dia encerrado, das histórias HU-003, HU-005, HU-007 e HU-017, por exemplo `POST /api/v1/dias/{diaId}/lancamentos` e `POST /api/v1/dias/{diaId}/lancamentos/{id}/estorno`, valida o estado do dia na mesma transação da gravação. O `diaId` do caminho viaja como texto decimal e é interpretado pelo serviço. O pedido de criação identifica o dia pelo `diaId` do caminho, e é isso que permite recusar o lançamento de uma tela aberta antes do fechamento em vez de gravá-lo no dia novo.

| Código | Código de erro | Situação |
|---|---|---|
| `404` | `DIA_NAO_ENCONTRADO` | O `diaId` do caminho não existe ou não tem formato de número válido, com a mensagem fixa `Dia não encontrado.` |
| `422` | `DIA_ENCERRADO` | O dia informado está encerrado, ou não é mais o dia em andamento, e não aceita escrita |

A recusa de estorno depende da HU-007, que entrega a rota de estorno e a coluna `estornado_em` do lançamento. A guarda é a mesma, e os testes que dependem do estorno ficam condicionados à HU-007.

A escrita não é gravada. O front-end trata o `422` com a mensagem de dia encerrado, mostra o aviso e recarrega o dia atual.

O recurso do dia não expõe rota de alteração, exclusão, reabertura ou mudança de estado. O `DiaController` não reutiliza os endpoints genéricos de escrita do `GenericController` para o dia, e o único caminho de escrita do dia é a rota de encerramento. A lista e a consulta por identificador, quando existirem, são somente leitura.

## Ler o dia atual

`GET /api/v1/dias/atual`

Comportamento definido no contrato da HU-001, reutilizado aqui. Depois do encerramento, devolve o novo dia em andamento, com `totalLancamentos` igual a zero e os totais zerados.

## Listar dias encerrados

`GET /api/v1/dias/encerrados`

Comportamento: devolve os dias com estado `ENCERRADO`, do encerramento mais recente para o mais antigo, sem as movimentações, que pertencem ao detalhe da HU-010. É a leitura mínima que comprova a disponibilidade imediata no histórico. Filtros de período, paginação e a listagem completa pertencem à HU-009, que estende esta rota com `dataInicial` e `dataFinal` opcionais, `hoje`, `historicoVazio`, `totais` e, em cada item, `diferenca` e `situacaoDiferenca`, sem tirar nenhum campo daqui (ver `specs/009-historico-de-dias-encerrados/contracts/api-historico.md`).

### Resposta de sucesso

Código `200`.

```json
{
  "itens": [
    {
      "id": 17,
      "dataInicio": "2026-11-30",
      "horaInicio": "08:15:00",
      "encerradoEm": "2026-11-30T23:48:12-03:00",
      "totalLancamentos": 12,
      "totalEntradas": "842.50",
      "totalDespesas": "120.00",
      "totalSangrias": "50.00",
      "resultado": "722.50"
    }
  ]
}
```

| Campo | Tipo | Descrição |
|---|---|---|
| `itens[].id` | número inteiro (`Long`) | Identificador do dia encerrado |
| `itens[].dataInicio` | data no formato `AAAA-MM-DD` | Data de início do dia |
| `itens[].horaInicio` | hora no formato `HH:MM:SS` | Horário de início do dia |
| `itens[].encerradoEm` | data e hora com fuso | Momento do encerramento |
| `itens[].totalLancamentos` | inteiro | Quantidade de lançamentos registrados no dia encerrado, inclusive os estornados |
| `itens[].totalEntradas` | decimal como texto | Soma de todas as vendas do dia encerrado |
| `itens[].totalDespesas` | decimal como texto | Soma das saídas que não são sangria |
| `itens[].totalSangrias` | decimal como texto | Soma das sangrias |
| `itens[].resultado` | decimal como texto | Total de entradas menos total de despesas |

Os totais excluem os lançamentos estornados quando a coluna `estornado_em` da HU-007 existir; antes disso nenhum lançamento está estornado. A `totalLancamentos` conta todos, inclusive os estornados. Os valores financeiros seguem as regras do Artigo VIII e são os mesmos calculados pelo resumo do dia da HU-006 e pela apuração por período da HU-019. Como o dia encerrado não recebe escrita, os valores da listagem são sempre iguais aos do momento do fechamento. O resultado não considera o custo de cada item.

### Respostas de erro

| Código | Código de erro | Situação |
|---|---|---|
| `401` | `NAO_AUTENTICADO` | Sem sessão de administrador válida |
| `500` | `ERRO_INTERNO` | Falha inesperada ao ler os dias encerrados |

## Contrato do front-end

- `diaService.encerrarDia(diaId)` chama `POST /api/v1/dias/atual/encerrar` com o `diaId` exibido, enviado como texto decimal, e devolve `diaEncerrado` e `diaEmAndamento`. A HU-008 troca a assinatura para `encerrarDia(diaId, { valorContado, trocoInicial, valorEsperado })` e a confirmação simples pela janela de conferência.
- Depois do encerramento, a tela do dia descarta o estado local e chama `GET /api/v1/dias/atual`, sem montar o novo dia por conta própria. O `diaEmAndamento` da resposta serve de conferência e não é usado para montar a tela.
- `diaService.listarEncerrados()` chama `GET /api/v1/dias/encerrados` para a listagem mínima do histórico.
- Ao receber `422` com a mensagem fixa de `DIA_ENCERRADO` ou de `DIA_JA_ENCERRADO` em uma escrita, ou `404` com a mensagem fixa de `DIA_NAO_ENCONTRADO`, a tela mostra a mensagem e chama `GET /api/v1/dias/atual` para exibir o dia em andamento atual.
- O dia encerrado é sempre somente leitura na interface, sem ação de lançar, alterar, estornar, cancelar ou reabrir.
