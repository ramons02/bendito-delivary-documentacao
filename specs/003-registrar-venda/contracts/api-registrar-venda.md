# Contrato de API: Registrar venda

Contrato da interface entre o front-end e o back-end para registrar uma venda no dia em andamento. O caminho completo depende do prefixo da API, mostrado aqui como `/api`.

A rota exige sessão de administrador. Sem sessão válida, responde `401`. A autenticação é entregue pela HU-013 e fica registrada como dependência externa.

## Registrar uma venda

`POST /api/v1/dias/{diaId}/lancamentos`

O `diaId` do caminho é o dia que a tela exibe. O servidor trava a linha desse dia, confere se ele é o dia em andamento e só então grava a venda, tudo na mesma transação. Se o dia já estiver encerrado ou não for mais o dia em andamento, a venda é recusada e nada é gravado. É a guarda `DiaLancamentoGuard` da HU-002.

A rota é a de lançamentos do dia. O corpo traz o tipo, e nesta história só `VENDA` é aceito. A saída entra pela HU-005 na mesma rota, sem mudar a rota nem os campos da venda. Ver a nota de extensão da HU-005 no fim deste contrato.

### Corpo da requisição

```json
{
  "tipo": "VENDA",
  "valor": "32.50",
  "canal": "WHATSAPP_BALCAO",
  "formaPagamento": "DINHEIRO",
  "descricao": "Marmita grande"
}
```

| Campo | Tipo | Obrigatório | Regra |
|---|---|---|---|
| `tipo` | texto | sim | `VENDA` |
| `valor` | texto decimal | sim | Sinal de menos opcional, dígitos, e ponto com dígitos opcionais. Os espaços das pontas são removidos. Notação científica e sinal de mais são inválidos. No máximo duas casas decimais, maior que `0.00` e no máximo `99999.99` |
| `canal` | texto | sim | `WHATSAPP_BALCAO`, `TELEFONE`, `IFOOD`, `APP_PROPRIO` ou `RAPPI_OUTROS` |
| `formaPagamento` | texto | sim | `DINHEIRO`, `PIX`, `CARTAO_CREDITO`, `CARTAO_DEBITO`, `VOUCHER_VR` ou `PAGO_ONLINE_APP` |
| `descricao` | texto | não | No máximo 80 caracteres depois de remover os espaços das pontas. Vazia vale como ausente |

Os exemplos abaixo são os da HU-003 isolada. Depois da HU-004, a venda com `formaPagamento` `DINHEIRO` passa a exigir também `valorRecebido`. O exemplo acima, que usa `DINHEIRO`, vale para as demais formas de pagamento trocando só o `formaPagamento`. Para `DINHEIRO`, ele ganha `valorRecebido` no corpo e `valorRecebido` e `troco` na resposta. Nas demais formas, a resposta também traz `valorRecebido` e `troco`, como `null`. Ver `specs/004-calculadora-de-troco/contracts/api-calculadora-de-troco.md`.

A tela não envia data, hora, origem nem identificador da venda. O servidor define o horário, a origem `MANUAL` e o identificador. Campos desconhecidos no corpo são ignorados, exceto `valorRecebido`, que a HU-004 passa a recusar nas formas de pagamento que não são `DINHEIRO`, e `categoria` e `origemRecurso`, que a HU-005 passa a recusar na venda.

O valor viaja como texto, e não como número, para que um valor com formato inválido seja recusado com o campo indicado. Se fosse número, um texto no lugar dele falharia na leitura do corpo e cairia na resposta genérica de erro interno.

### Resposta de sucesso

Código `201`. O corpo é a venda gravada, direto, como o `ItemCardapioController` já faz.

```json
{
  "id": 4821,
  "diaId": 17,
  "tipo": "VENDA",
  "valor": "32.50",
  "canal": "WHATSAPP_BALCAO",
  "formaPagamento": "DINHEIRO",
  "descricao": "Marmita grande",
  "origem": "MANUAL",
  "registradoEm": "2026-11-30T12:35:09-03:00"
}
```

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | número (Long) | Identificador da venda, gerado na gravação por `BIGSERIAL` |
| `diaId` | número (Long) | Dia ao qual a venda pertence, no mesmo formato do dia na HU-002 |
| `tipo` | texto | `VENDA` |
| `valor` | texto decimal | Valor com duas casas |
| `canal` | texto | Código do canal |
| `formaPagamento` | texto | Código da forma de pagamento |
| `descricao` | texto ou nulo | Descrição, ou nulo quando não informada |
| `origem` | texto | `MANUAL` nesta história. A HU-015 acrescenta `PEDIDO` para a venda lançada por um pedido, sem passar por esta rota |
| `registradoEm` | data e hora com fuso | Momento do registro, no fuso do restaurante |

### Respostas de erro

| Código | Código de erro | Situação |
|---|---|---|
| `400` | `CAMPO_INVALIDO` | Campo faltando ou inválido: `tipo`, `valor`, `canal`, `formaPagamento` ou `descricao`. A HU-004 acrescenta `valorRecebido`, com as mensagens do contrato dela, e a HU-005 acrescenta `categoria` e `origemRecurso`, com as mensagens do contrato dela |
| `401` | `NAO_AUTENTICADO` | Sem sessão de administrador válida |
| `404` | `DIA_NAO_ENCONTRADO` | O `diaId` não corresponde a nenhum dia |
| `422` | `DIA_ENCERRADO` | O dia informado está encerrado, ou não é mais o dia em andamento, e não aceita escrita |
| `500` | `ERRO_INTERNO` | Falha inesperada, com a transação desfeita |

Os códigos da coluna `Código de erro` são os nomes usados nesta especificação e nos testes. O corpo não os leva, porque o `ApiResponse` atual não tem campo de código e o `core/` não muda por causa de um módulo. A tela reconhece cada situação pela mensagem fixa das tabelas abaixo, mantida como constante única no back-end e conferida por teste.

### Ordem das verificações

O servidor confere nesta ordem: os campos do corpo, depois a existência do dia, depois o estado do dia, e só então grava. Um corpo inválido responde `400` mesmo que o dia informado não exista ou já tenha sido encerrado.

### Formato do erro de campo

Os erros de campo são lançados como `FieldValidationException`, de `core/exceptions`, que o `GlobalExceptionHandler` devolve com status `400` no formato `ErrorResponse`, com o texto `[campo] mensagem` em `message`:

```json
{
  "message": "[valor] Informe um valor maior que zero.",
  "severity": "WARNING",
  "timestamp": "2026-11-30T12:35:09",
  "status": 400
}
```

O servidor informa o primeiro campo com problema, na ordem `tipo`, `valor`, `canal`, `formaPagamento`, `descricao`. A HU-004 acrescenta `valorRecebido` entre `formaPagamento` e `descricao`, e a HU-005 acrescenta `categoria` e `origemRecurso` entre `valorRecebido` e `descricao`, sem mudar a ordem dos demais. Dentro do campo `valor`, as verificações seguem esta ordem: formato, casas decimais, maior que zero, teto. Assim `100000.00` recebe a mensagem do teto, `10.555` a das casas decimais e `-5.00` a de maior que zero. A tela valida todos os campos antes de enviar e mostra todos os que faltam de uma vez. A tela identifica o campo pelo texto entre colchetes.

| Campo | Situação | Mensagem fixa |
|---|---|---|
| `tipo` | Ausente ou diferente de `VENDA`. A HU-005 passa a aceitar também `SAIDA` | `[tipo] Informe o tipo do lançamento.` |
| `valor` | Ausente ou com formato inválido | `[valor] Informe um valor válido, em reais.` |
| `valor` | Menor ou igual a zero | `[valor] Informe um valor maior que zero.` |
| `valor` | Acima de 99999.99 | `[valor] O valor da venda deve ser de no máximo R$ 99.999,99.` |
| `valor` | Mais de duas casas decimais | `[valor] Use no máximo duas casas decimais.` |
| `canal` | Ausente | `[canal] Escolha o canal de venda.` |
| `canal` | Fora da lista | `[canal] Canal de venda inválido.` |
| `formaPagamento` | Ausente | `[formaPagamento] Escolha a forma de pagamento.` |
| `formaPagamento` | Fora da lista | `[formaPagamento] Forma de pagamento inválida.` |
| `descricao` | Mais de 80 caracteres | `[descricao] A descrição deve ter no máximo 80 caracteres.` |

### Formato das recusas de dia

As recusas de dia usam o formato `ApiResponse`, como definido na HU-002.

| Código de erro | Status | Mensagem fixa |
|---|---|---|
| `DIA_NAO_ENCONTRADO` | `404` | Dia não encontrado. |
| `DIA_ENCERRADO` | `422` | Este dia está encerrado e não aceita lançamentos. A tela foi atualizada para o dia em andamento. |

`DIA_NAO_ENCONTRADO` é lançado como `EntidadeNaoEncontradaException`. `DIA_ENCERRADO` é lançado como `BusinessException`, o mesmo erro e a mesma mensagem da HU-002, definidos uma vez na constante única da guarda. Não se usa `RuleValidationException`, porque o handler a devolve no formato `ErrorResponse`.

O `diaId` do caminho viaja como texto decimal, como `17`, e é interpretado pelo serviço, mesmo sendo `Long`. Um `diaId` em formato inválido responde `404 DIA_NAO_ENCONTRADO`, com a mesma mensagem fixa e a mesma constante única da HU-002. Se o caminho fosse tipado, o erro de conversão cairia na resposta genérica de erro interno.

Nenhuma alteração no `core/` é necessária. As exceções vêm de `core/exceptions`.

## Garantias

- A venda é gravada por inteiro ou não é gravada. Não existe venda pela metade.
- Nenhuma venda é gravada em dia encerrado, nem em dia que deixou de ser o dia em andamento.
- A rota não aceita alteração nem exclusão de venda: os métodos `PUT`, `PATCH` e `DELETE` sobre o recurso de lançamentos não existem nesta história. Corrigir é estornar, pela HU-007.
- A resposta traz `id` e `diaId` como números `Long`, e nunca traz informação de outro lançamento nem do dia além do `diaId`.

## Dependências

- HU-007: entrega a coluna `estornado_em` do lançamento (nula quando não estornado) e o estorno. Esta história não lê nem grava essa coluna. A HU-007 acrescenta `estornado` e `estornadoEm` ao `LancamentoDTO`, e a resposta deste registro passa a trazê-los como `false` e `null`, sem alterar nenhum campo existente.

## Extensões previstas

As extensões abaixo não mudam a rota nem os campos já definidos aqui. Cada uma cita a nova regra que traz.

- HU-004: extensão compatível quanto aos campos e à rota, que só acrescenta `valorRecebido` ao corpo e `valorRecebido` e `troco` à resposta, sem alterar nenhum campo existente. As mudanças de comportamento são duas: `valorRecebido` passa a ser obrigatório quando `formaPagamento` é `DINHEIRO`, então uma venda em dinheiro sem ele deixa de ser aceita, e passa a ser proibido nas outras formas, onde antes seria ignorado como campo desconhecido. Está em `specs/004-calculadora-de-troco/contracts/api-calculadora-de-troco.md`. A ordem das verificações ganha `valorRecebido` entre `formaPagamento` e `descricao`.
- HU-005: extensão compatível quanto à rota e aos campos da venda, que acrescenta o tipo `SAIDA` com `categoria` e `origemRecurso`, na mesma rota, e acrescenta `categoria` e `origemRecurso` nulos à resposta da venda. As mudanças de comportamento são duas: o tipo `SAIDA` passa a ser aceito, e a venda que traga `categoria` ou `origemRecurso` passa a ser recusada, quando esses campos seriam ignorados como desconhecidos. A ordem das verificações ganha `categoria` e `origemRecurso` entre `valorRecebido` e `descricao`. Está em `specs/005-registrar-saida/contracts/api-registrar-saida.md`.
- HU-015: lança a venda de um pedido por dentro do back-end, com `origem` igual a `PEDIDO`, sem usar esta rota. A resposta desta rota já traz `origem`, então a leitura não muda.

## Contrato do front-end

- `lancamentoService.registrarVenda(diaId, dados)` chama `POST /api/v1/dias/{diaId}/lancamentos` com `tipo` igual a `VENDA` e devolve a venda gravada.
- A tela envia só o que o formulário preenche e o `diaId` exibido. O valor digitado com vírgula é convertido para texto com ponto antes do envio.
- Enquanto o envio está em andamento, o botão de confirmar fica desabilitado.
- Em caso de sucesso, a tela limpa o formulário e atualiza a listagem e os totais do dia com os serviços da HU-007 e da HU-006.
- Em caso de `400`, a tela mantém o que foi digitado e mostra a mensagem junto do campo indicado.
- Em caso de `422` com a mensagem fixa de `DIA_ENCERRADO`, a tela mostra a mensagem e chama `GET /api/v1/dias/atual` para exibir o dia em andamento atual. O que foi digitado continua no formulário, para o operador confirmar a venda de novo no dia novo. A venda só é gravada quando ele confirmar, e a tela passa a enviar o `diaId` do dia novo.
- Em caso de `404` com a mensagem fixa de `DIA_NAO_ENCONTRADO`, a tela chama `GET /api/v1/dias/atual`.
