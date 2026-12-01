# Contrato de API: Registrar saída

Extensão do contrato [api-registrar-venda.md](../../003-registrar-venda/contracts/api-registrar-venda.md) da HU-003 e do contrato [api-calculadora-de-troco.md](../../004-calculadora-de-troco/contracts/api-calculadora-de-troco.md) da HU-004, compatível quanto à rota e aos campos da venda. Aqui constam o tipo `SAIDA`, os campos novos, as recusas novas e a ordem de verificação atualizada. A rota, o método, a autenticação, o formato de sucesso e o formato de erro são os mesmos. O caminho completo depende do prefixo da API, mostrado aqui como `/api`.

A rota exige sessão de administrador. Sem sessão válida, responde `401`. A autenticação é entregue pela HU-013 e fica registrada como dependência externa.

## Registrar uma saída

`POST /api/v1/dias/{diaId}/lancamentos`

O `diaId` do caminho é o dia que a tela exibe. O servidor trava a linha desse dia, confere se ele é o dia em andamento e só então grava a saída, tudo na mesma transação. Se o dia já estiver encerrado ou não for mais o dia em andamento, a saída é recusada e nada é gravado. É a guarda `DiaLancamentoGuard` da HU-002, a mesma da venda.

O corpo traz o tipo. Esta história acrescenta o tipo `SAIDA` ao tipo `VENDA` da HU-003.

### Corpo da requisição

```json
{
  "tipo": "SAIDA",
  "valor": "60.00",
  "categoria": "PAGAMENTO_MOTOBOY",
  "origemRecurso": "CONTA_PIX",
  "descricao": "Diária"
}
```

| Campo | Tipo | Obrigatório | Regra |
|---|---|---|---|
| `tipo` | texto | sim | `VENDA` ou `SAIDA`. Para saída, `SAIDA` |
| `valor` | texto decimal | sim | Mesma regra da venda: sinal de menos opcional, dígitos, e ponto com dígitos opcionais, com os espaços das pontas removidos, sem notação científica nem sinal de mais. No máximo duas casas decimais, maior que `0.00` e no máximo `99999.99` |
| `categoria` | texto | sim para `SAIDA`, proibido para `VENDA` | `PAGAMENTO_MOTOBOY`, `COMPRA_INSUMOS`, `COMPRA_EMERGENCIAL`, `OUTRAS_DESPESAS` ou `SANGRIA` |
| `origemRecurso` | texto | sim para `SAIDA` quando a categoria não é `SANGRIA`, opcional para `SANGRIA`, proibido para `VENDA` | `GAVETA` ou `CONTA_PIX`. Para `SANGRIA`, só `GAVETA` é aceito, e a ausência vale `GAVETA` |
| `descricao` | texto | não | No máximo 80 caracteres depois de remover os espaços das pontas. Vazia vale como ausente |

Em `SAIDA`, `canal`, `formaPagamento` e `valorRecebido` são proibidos. Em `VENDA`, `categoria` e `origemRecurso` são proibidos. Campo nulo, ausente, vazio ou só com espaços vale como ausente, como a `descricao` da HU-003. A tela não envia data, hora, origem do lançamento nem identificador. O servidor define o horário, a origem `MANUAL` e o identificador. Campos desconhecidos no corpo continuam ignorados, exceto os campos de venda e de saída citados acima.

O valor viaja como texto, e não como número, pelo mesmo motivo da HU-003: um formato inválido é recusado com o campo indicado, e não cai na resposta genérica de erro interno.

Compatibilidade: quem envia venda como na HU-003 e na HU-004 continua aceito. As mudanças de comportamento são duas: o tipo `SAIDA` passa a ser aceito, e a venda que traga `categoria` ou `origemRecurso` passa a ser recusada, quando na HU-003 esses campos seriam ignorados como desconhecidos.

### Resposta de sucesso

Código `201`. O corpo é a saída gravada, direto, como o `ItemCardapioController` já faz. O DTO é o mesmo do lançamento: os campos que não pertencem ao tipo vêm como `null`.

```json
{
  "id": 4822,
  "diaId": 17,
  "tipo": "SAIDA",
  "valor": "60.00",
  "canal": null,
  "formaPagamento": null,
  "valorRecebido": null,
  "troco": null,
  "categoria": "PAGAMENTO_MOTOBOY",
  "origemRecurso": "CONTA_PIX",
  "descricao": "Diária",
  "origem": "MANUAL",
  "registradoEm": "2026-12-01T12:35:09-03:00"
}
```

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | número (Long) | Identificador da saída, gerado na gravação por `BIGSERIAL` |
| `diaId` | número (Long) | Dia ao qual a saída pertence, no mesmo formato do dia na HU-002 |
| `tipo` | texto | `SAIDA` |
| `valor` | texto decimal | Valor com duas casas |
| `canal`, `formaPagamento`, `valorRecebido`, `troco` | nulo | Campos da venda, sempre nulos na saída |
| `categoria` | texto | Código da categoria. Nulo na venda |
| `origemRecurso` | texto | `GAVETA` ou `CONTA_PIX`. Nulo na venda. Na sangria é sempre `GAVETA`, mesmo quando a requisição não a trouxe |
| `descricao` | texto ou nulo | Descrição, ou nulo quando não informada |
| `origem` | texto | `MANUAL` nesta história |
| `registradoEm` | data e hora com fuso | Momento do registro, no fuso do restaurante |

A resposta da venda ganha `categoria` e `origemRecurso` como `null`, sem alterar nenhum campo existente.

Exemplo de sangria enviada sem origem:

```json
{ "tipo": "SAIDA", "valor": "100.00", "categoria": "SANGRIA" }
```

A resposta traz `"categoria": "SANGRIA"` e `"origemRecurso": "GAVETA"`.

### Respostas de erro

| Código | Código de erro | Situação |
|---|---|---|
| `400` | `CAMPO_INVALIDO` | Campo faltando, inválido ou proibido: `tipo`, `valor`, `canal`, `formaPagamento`, `valorRecebido`, `categoria`, `origemRecurso` ou `descricao` |
| `401` | `NAO_AUTENTICADO` | Sem sessão de administrador válida |
| `404` | `DIA_NAO_ENCONTRADO` | O `diaId` não corresponde a nenhum dia |
| `422` | `DIA_ENCERRADO` | O dia informado está encerrado, ou não é mais o dia em andamento, e não aceita escrita |
| `500` | `ERRO_INTERNO` | Falha inesperada, com a transação desfeita |

Os códigos da coluna `Código de erro` são os nomes usados nesta especificação e nos testes. O corpo não os leva, porque o `ApiResponse` atual não tem campo de código e o `core/` não muda por causa de um módulo. A tela reconhece cada situação pela mensagem fixa das tabelas abaixo, mantida como constante única no back-end e conferida por teste.

### Ordem das verificações

Os campos são conferidos na ordem `tipo`, `valor`, `canal`, `formaPagamento`, `valorRecebido`, `categoria`, `origemRecurso`, `descricao`. A descrição continua por último. Depois dos campos, o servidor confere a existência do dia, depois o estado do dia, e só então normaliza a origem da sangria e grava. Um corpo inválido responde `400` mesmo que o dia informado não exista ou já tenha sido encerrado.

Para o tipo `SAIDA`, `canal`, `formaPagamento` e `valorRecebido` só são conferidos quanto à proibição. Para o tipo `VENDA`, `categoria` e `origemRecurso` só são conferidos quanto à proibição, e as regras de `canal`, `formaPagamento` e `valorRecebido` são as da HU-003 e da HU-004. Dentro do campo `valor`, as verificações seguem a ordem da HU-003: formato, casas decimais, maior que zero, teto. Dentro de `origemRecurso`, em `SAIDA`: ausência, depois valor fora da lista, depois a regra da sangria.

### Formato do erro de campo

Os erros de campo são lançados como `FieldValidationException`, de `core/exceptions`, que o `GlobalExceptionHandler` devolve com status `400` no formato `ErrorResponse`, com o texto `[campo] mensagem` em `message`, como na HU-003:

```json
{
  "message": "[categoria] Escolha a categoria da saída.",
  "severity": "WARNING",
  "timestamp": "2026-12-01T12:35:09",
  "status": 400
}
```

O servidor informa o primeiro campo com problema, e a tela valida todos os campos antes de enviar. A tela identifica o campo pelo texto entre colchetes. O campo `origemRecurso` aparece na tela como a origem do recurso.

### Mensagens fixas de campo na saída

As mensagens já definidas pela HU-003 e pela HU-004 continuam valendo para a venda, e as da HU-003 são reaproveitadas na saída quando a regra é a mesma. A mensagem de `valorRecebido` da HU-004, `O valor recebido só vale para pagamento em dinheiro.`, continua valendo só para a venda fora de dinheiro. Na saída, as recusas de campo da venda seguem o mesmo padrão `só vale para venda`. A tabela traz as que a saída usa, marcando as novas.

| Campo | Situação | Mensagem fixa | Origem da mensagem |
|---|---|---|---|
| `tipo` | Ausente ou diferente de `VENDA` e de `SAIDA` | `[tipo] Informe o tipo do lançamento.` | HU-003 |
| `valor` | Ausente ou com formato inválido | `[valor] Informe um valor válido, em reais.` | HU-003 |
| `valor` | Menor ou igual a zero | `[valor] Informe um valor maior que zero.` | HU-003 |
| `valor` | Mais de duas casas decimais | `[valor] Use no máximo duas casas decimais.` | HU-003 |
| `valor` | Acima de 99999.99, em saída | `[valor] O valor da saída deve ser de no máximo R$ 99.999,99.` | Nova |
| `canal` | Informado em saída | `[canal] O canal de venda só vale para venda.` | Nova |
| `formaPagamento` | Informada em saída | `[formaPagamento] A forma de pagamento só vale para venda.` | Nova |
| `valorRecebido` | Informado em saída | `[valorRecebido] O valor recebido só vale para venda.` | Nova |
| `categoria` | Ausente em saída | `[categoria] Escolha a categoria da saída.` | Nova |
| `categoria` | Fora da lista | `[categoria] Categoria da saída inválida.` | Nova |
| `categoria` | Informada em venda | `[categoria] A categoria só vale para saída.` | Nova |
| `origemRecurso` | Ausente em saída cuja categoria não é `SANGRIA` | `[origemRecurso] Escolha de onde saiu o dinheiro.` | Nova |
| `origemRecurso` | Fora da lista | `[origemRecurso] Origem do recurso inválida.` | Nova |
| `origemRecurso` | `CONTA_PIX` em `SANGRIA` | `[origemRecurso] A sangria sempre sai do dinheiro da gaveta.` | Nova |
| `origemRecurso` | Informada em venda | `[origemRecurso] A origem do recurso só vale para saída.` | Nova |
| `descricao` | Mais de 80 caracteres | `[descricao] A descrição deve ter no máximo 80 caracteres.` | HU-003 |

São onze mensagens novas, na constante única `MensagensLancamento`, sem o prefixo entre colchetes, que o `GlobalExceptionHandler` acrescenta. Um teste confere que a constante e este contrato coincidem texto a texto, como na HU-003.

### Formato das recusas de dia

As recusas de dia usam o formato `ApiResponse`, como definido na HU-002 e na HU-003.

| Código de erro | Status | Mensagem fixa |
|---|---|---|
| `DIA_NAO_ENCONTRADO` | `404` | Dia não encontrado. |
| `DIA_ENCERRADO` | `422` | Este dia está encerrado e não aceita lançamentos. A tela foi atualizada para o dia em andamento. |

`DIA_NAO_ENCONTRADO` é lançado como `EntidadeNaoEncontradaException`. `DIA_ENCERRADO` é lançado como `BusinessException`, o mesmo erro e a mesma mensagem da HU-002, definidos uma vez na constante única da guarda. O `diaId` do caminho viaja como texto decimal e é interpretado pelo serviço, e um `diaId` em formato inválido responde `404 DIA_NAO_ENCONTRADO`, como na HU-003.

Nenhuma alteração no `core/` é necessária. As exceções vêm de `core/exceptions`.

## Garantias

- A saída é gravada por inteiro ou não é gravada. Não existe saída pela metade.
- Nenhuma saída é gravada em dia encerrado, nem em dia que deixou de ser o dia em andamento.
- Toda saída gravada tem categoria e origem do recurso, e nenhum campo de venda.
- Toda sangria gravada tem origem `GAVETA`.
- A saída com origem `GAVETA` é gravada mesmo que o dinheiro em gaveta fique negativo.
- A rota não aceita alteração nem exclusão de saída: os métodos `PUT`, `PATCH` e `DELETE` sobre o recurso de lançamentos não existem nesta história. Corrigir é estornar, pela HU-007.
- A resposta traz `id` e `diaId` como números `Long`, e nunca traz informação de outro lançamento nem do dia além do `diaId`.

## Dependências

- HU-003: entrega a rota, a guarda de dia, as validações de `tipo`, `valor` e `descricao`, a constante `MensagensLancamento` e o formato de erro que esta história estende.
- HU-004: entrega as colunas `valor_recebido` e `troco`, a regra de `valorRecebido`. A migration desta história vem depois da dela.
- HU-007: entrega a coluna `estornado_em` do lançamento e o estorno, que esta história não usa. Lê `categoria` e `origemRecurso` na listagem.
- HU-006: lê `categoria` e `origemRecurso` para calcular despesas, sangrias, resultado e dinheiro em gaveta.

## Contrato do front-end

- `lancamentoService.registrarSaida(diaId, dados)` chama `POST /api/v1/dias/{diaId}/lancamentos` com `tipo` igual a `SAIDA` e devolve a saída gravada.
- A tela envia só o que o formulário preenche e o `diaId` exibido. O valor digitado com vírgula é convertido para texto com ponto antes do envio. A tela envia o código da categoria e o código da origem do recurso.
- Ao escolher Sangria, a tela fixa a origem em Dinheiro da gaveta, deixa Conta/PIX indisponível e mostra o texto `Sangria sempre sai do dinheiro da gaveta.`. Ao trocar para outra categoria, a origem continua em Dinheiro da gaveta e pode ser mudada.
- Enquanto o envio está em andamento, o botão de confirmar fica desabilitado e novos toques são ignorados. Quando o envio termina, com sucesso, com recusa ou com falha, o botão volta a ficar habilitado.
- Em caso de sucesso, a tela limpa o formulário, inclusive a origem, devolve o foco ao campo de valor, que é o primeiro do formulário, e atualiza a listagem e os totais do dia com os serviços da HU-007 e da HU-006.
- Em caso de `400`, a tela mantém o que foi digitado e mostra a mensagem junto do campo indicado. Se o campo indicado não existe no formulário, como `tipo`, a tela mostra a mensagem como aviso geral do formulário.
- Em caso de `422` com a mensagem fixa de `DIA_ENCERRADO`, a tela mostra a mensagem e chama `GET /api/v1/dias/atual` para exibir o dia em andamento atual. O que foi digitado continua no formulário, para o operador confirmar a saída de novo no dia novo. A saída só é gravada quando ele confirmar, e a tela passa a enviar o `diaId` do dia novo.
- Em caso de `404` com a mensagem fixa de `DIA_NAO_ENCONTRADO`, a tela mostra a mensagem, chama `GET /api/v1/dias/atual`, passa a enviar o `diaId` do dia atual e mantém o que foi digitado.
- Em caso de `500` ou de falha de rede, a tela avisa que não foi possível registrar a saída, mantém o que foi digitado.
