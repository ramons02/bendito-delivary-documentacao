# Contrato de API: Fechamento do caixa com conferência cega

Contrato da interface entre o front-end e o back-end para conferir o caixa às cegas e encerrar o dia com os valores da conferência. O caminho completo depende do prefixo da API, mostrado aqui como `/api`. A transição do dia, a guarda de escrita e as mensagens fixas de dia são do contrato da HU-002 (`specs/002-novo-dia-apos-fechamento/contracts/api-transicao-do-dia.md`), que esta história estende.

As rotas exigem sessão de administrador. Sem sessão válida, respondem `401`. A autenticação é entregue pela HU-013 e fica registrada como dependência externa.

## Conferir o caixa

`POST /api/v1/dias/atual/conferir`

Comportamento: calcula o valor esperado em gaveta do dia em andamento e a diferença para o valor contado, sem gravar nada, sem encerrar o dia e sem travar a linha do dia. A leitura roda numa transação somente de leitura com isolamento `REPEATABLE_READ`. O esperado só é devolvido quando o valor contado vem no pedido, o que mantém a conferência cega.

```json
{ "diaId": "17", "valorContado": "80.00", "trocoInicial": "20.00" }
```

O campo `valorEsperado`, se vier nesta rota, é ignorado.

### Resposta de sucesso

Código `200`. O corpo é a conferência, direto.

```json
{
  "diaId": 17,
  "trocoInicial": "20.00",
  "valorEsperado": "75.00",
  "valorContado": "80.00",
  "diferenca": "5.00",
  "situacao": "SOBRA"
}
```

| Campo | Tipo | Descrição |
|---|---|---|
| `diaId` | número (`Long`) | Dia conferido |
| `trocoInicial` | texto decimal | Troco considerado; `"0.00"` quando não foi informado |
| `valorEsperado` | texto decimal | Dinheiro em gaveta do dia (resumo da HU-006) mais `trocoInicial`. Pode ser negativo |
| `valorContado` | texto decimal | Valor contado informado, com duas casas |
| `diferenca` | texto decimal | `valorContado` menos `valorEsperado`. Pode ser negativa |
| `situacao` | texto | `SOBRA`, `FALTA` ou `EXATO` |

Todos os valores são texto decimal com duas casas, e os negativos levam o sinal de menos, como `"-5.00"`, igual aos demais contratos.

## Encerrar o dia com a conferência

`POST /api/v1/dias/atual/encerrar` (rota da HU-002, corpo estendido)

Comportamento: o da HU-002 (trava a linha do dia em andamento, encerra, cria o novo dia vazio, tudo atômico), com três campos a mais no corpo. Depois de travar o dia e passar as verificações da HU-002, o servidor recalcula o esperado com o `trocoInicial` recebido. Se for diferente do `valorEsperado` recebido, recusa com `CONFERENCIA_DESATUALIZADA` e nada muda. Se for igual, grava no dia encerrado `troco_inicial`, `valor_esperado`, `valor_contado` e `diferenca`, na mesma transação da transição.

```json
{ "diaId": "17", "valorContado": "80.00", "trocoInicial": "20.00", "valorEsperado": "75.00" }
```

### Resposta de sucesso

Código `200`. É a resposta da HU-002, com `diaEncerrado` acrescido dos valores da conferência.

```json
{
  "diaEncerrado": {
    "id": 17,
    "dataInicio": "2026-11-30",
    "horaInicio": "08:15:00",
    "estado": "ENCERRADO",
    "encerradoEm": "2026-11-30T23:48:12-03:00",
    "trocoInicial": "20.00",
    "valorEsperado": "75.00",
    "valorContado": "80.00",
    "diferenca": "5.00",
    "situacao": "SOBRA"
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

Os campos novos de `diaEncerrado` têm o mesmo tipo e a mesma regra da resposta da conferência. O `diaEmAndamento` não traz valores de conferência. A listagem `GET /api/v1/dias/encerrados` da HU-002 não muda nesta história: a exibição dos valores do fechamento no histórico, no detalhe e na exportação é das HUs 009, 010 e 011, que leem as colunas gravadas aqui.

## Campos de entrada

| Campo | Conferir | Encerrar | Regra |
|---|---|---|---|
| `diaId` | obrigatório | obrigatório | Regra da HU-002: texto decimal, ausente é `400` `DIA_ID_OBRIGATORIO`, inexistente ou inválido é `404` `DIA_NAO_ENCONTRADO` |
| `valorContado` | obrigatório | obrigatório | Sinal de menos opcional, dígitos, e ponto com dígitos opcionais, com os espaços das pontas removidos, sem notação científica nem sinal de mais (formato da HU-003). No máximo duas casas, não negativo, no máximo `999999.99`. Zero é aceito |
| `trocoInicial` | opcional | opcional | Ausente, nulo, vazio ou só espaços vale `0.00`. Se informado, mesmo formato e mesmas regras do `valorContado` |
| `valorEsperado` | ignorado | obrigatório | Mesmo formato, no máximo duas casas. Pode ser negativo. Sem teto próprio |

## Ordem das verificações

Cada verificação só roda se a anterior passou. A mesma ordem vale para as duas rotas; as marcadas "só encerrar" não existem na conferência.

1. `diaId` presente, senão `400` `DIA_ID_OBRIGATORIO` (HU-002).
2. `valorContado`: formato, casas decimais, não negativo, teto, senão `400`.
3. `trocoInicial`, se informado: formato, casas decimais, não negativo, teto, senão `400`.
4. Só encerrar: `valorEsperado` presente, no formato e com até duas casas, senão `400`.
5. Existência do dia, senão `404` `DIA_NAO_ENCONTRADO` (HU-002).
6. Dia em andamento: sem dia em andamento, `404` `SEM_DIA_EM_ANDAMENTO`; dia informado que não é o em andamento, `422` `DIA_JA_ENCERRADO` (HU-002). Na conferência, que lê o dia informado sem trava, basta o estado dele: `ENCERRADO` responde `DIA_JA_ENCERRADO`, e `SEM_DIA_EM_ANDAMENTO` só ocorre no encerramento.
7. Dia sem movimentações, `422` `DIA_SEM_MOVIMENTACOES` (HU-002). A movimentação estornada conta como registrada.
8. Só encerrar: esperado recalculado igual ao `valorEsperado`, senão `422` `CONFERENCIA_DESATUALIZADA`.

## Respostas de erro

| Código | Código de erro | Situação |
|---|---|---|
| `401` | `NAO_AUTENTICADO` | Sem sessão de administrador válida |
| `400` | `DIA_ID_OBRIGATORIO` | Sem `diaId` (HU-002) |
| `400` | `VALOR_CONTADO_INVALIDO` | `valorContado` ausente, vazio, com formato inválido ou negativo |
| `400` | `VALOR_CONTADO_CASAS` | `valorContado` com mais de duas casas decimais |
| `400` | `VALOR_CONTADO_TETO` | `valorContado` acima de `999999.99` |
| `400` | `TROCO_INICIAL_INVALIDO` | `trocoInicial` com formato inválido ou negativo |
| `400` | `TROCO_INICIAL_CASAS` | `trocoInicial` com mais de duas casas decimais |
| `400` | `TROCO_INICIAL_TETO` | `trocoInicial` acima de `999999.99` |
| `400` | `VALOR_ESPERADO_INVALIDO` | Só encerrar: `valorEsperado` ausente, com formato inválido ou com mais de duas casas |
| `404` | `DIA_NAO_ENCONTRADO` | Dia inexistente ou `diaId` inválido (HU-002) |
| `404` | `SEM_DIA_EM_ANDAMENTO` | Não há dia em andamento (HU-002) |
| `422` | `DIA_JA_ENCERRADO` | O dia informado não é o em andamento (HU-002) |
| `422` | `DIA_SEM_MOVIMENTACOES` | O dia não tem nenhuma movimentação registrada (HU-002) |
| `422` | `CONFERENCIA_DESATUALIZADA` | Só encerrar: o esperado recalculado é diferente do `valorEsperado` enviado |
| `500` | `ERRO_INTERNO` | Falha inesperada, com a transação desfeita |

Os códigos da coluna `Código de erro` são os nomes usados nesta especificação e nos testes. O corpo não os leva, porque o `ApiResponse` não tem campo de código e o `core/` não muda. A tela reconhece cada recusa pela mensagem fixa.

### Mensagens fixas novas

São oito, mantidas como constantes únicas em `FechamentoMensagens` e conferidas por teste. As sete de campo são lançadas como `FieldValidationException` e respondem `400` no formato `ErrorResponse`, com o texto em `message`, como a HU-003. A de regra é lançada como `BusinessException` e responde `422` no formato `ApiResponse`, como as recusas de dia da HU-002.

| Código de erro | Mensagem fixa |
|---|---|
| `VALOR_CONTADO_INVALIDO` | `[valorContado] Informe o valor contado na gaveta.` |
| `VALOR_CONTADO_CASAS` | `[valorContado] Use no máximo duas casas decimais.` |
| `VALOR_CONTADO_TETO` | `[valorContado] O valor contado deve ser de no máximo R$ 999.999,99.` |
| `TROCO_INICIAL_INVALIDO` | `[trocoInicial] Informe um valor válido ou deixe em branco.` |
| `TROCO_INICIAL_CASAS` | `[trocoInicial] Use no máximo duas casas decimais.` |
| `TROCO_INICIAL_TETO` | `[trocoInicial] O troco que estava na gaveta deve ser de no máximo R$ 999.999,99.` |
| `VALOR_ESPERADO_INVALIDO` | `[valorEsperado] Confira o caixa antes de confirmar o fechamento.` |
| `CONFERENCIA_DESATUALIZADA` | `Os lançamentos do dia mudaram depois da conferência. Confira o caixa de novo.` |

As mensagens de `DIA_ID_OBRIGATORIO`, `DIA_NAO_ENCONTRADO`, `SEM_DIA_EM_ANDAMENTO`, `DIA_JA_ENCERRADO` e `DIA_SEM_MOVIMENTACOES` são as da HU-002, sem mudança, inclusive na rota de conferência.

## Garantias

- A conferência nunca grava, nunca encerra e nunca trava o dia.
- O esperado nunca é devolvido sem o valor contado.
- O encerramento grava exatamente o esperado que a tela mostrou, ou não grava nada.
- O dia em andamento nunca tem valores de conferência.
- Os valores gravados no dia encerrado nunca mudam (HU-002).

## Contrato do front-end

- `diaService.conferirCaixa(diaId, { valorContado, trocoInicial })` chama `POST /api/v1/dias/atual/conferir` com o `diaId` exibido, como texto decimal, e os valores convertidos de vírgula para ponto, com a mesma conversão da HU-003. O troco em branco não é enviado. Devolve a conferência ou a falha com o status e a mensagem.
- `diaService.encerrarDia(diaId, { valorContado, trocoInicial, valorEsperado })` chama `POST /api/v1/dias/atual/encerrar` com os valores da última conferência aceita, e devolve `diaEncerrado` e `diaEmAndamento`. Substitui a assinatura `encerrarDia(diaId)` da HU-002.
- O botão `Fechar o caixa do dia` fica junto do painel e indisponível, com `Não há lançamentos para fechar.`, enquanto o dia exibido não tiver movimentação, sabido pelo `totalLancamentos` do dia atual, por lançamento registrado com sucesso e pela quantidade de `itens` de cada listagem da HU-007 (`GET /api/v1/dias/{diaId}/lancamentos`).
- A janela `Fechar o caixa do dia` (`role="dialog"`, `aria-modal`) abre na contagem, com o foco em `Dinheiro contado na gaveta`, o campo `Troco que já estava na gaveta antes das vendas (opcional)`, o texto `Conte o dinheiro que está na gaveta e informe o total. O valor esperado só aparece depois da sua contagem.` e os botões `Cancelar` e `Conferir`.
- Antes de enviar, a tela valida os dois campos com os textos do servidor sem o prefixo: `Informe o valor contado na gaveta.`, `Use no máximo duas casas decimais.`, `O valor contado deve ser de no máximo R$ 999.999,99.`, `Informe um valor válido ou deixe em branco.` e `O troco que estava na gaveta deve ser de no máximo R$ 999.999,99.`, abaixo de cada campo, mantendo o que foi digitado. Um `400` do servidor aparece no campo indicado entre colchetes; o de `valorEsperado` volta a janela à contagem com a mensagem sem o prefixo.
- Com a conferência aceita, a janela mostra o resultado: `Sobra de caixa` ou `Falta de caixa` com o valor absoluto de `diferenca`, ou `Caixa batendo certinho` sem valor; `Esperado em gaveta` e `Contado em gaveta` com `valorEsperado` e `valorContado`; o texto `Ao confirmar o fechamento, o dia vai para o histórico e não poderá ser alterado. Um novo dia começa vazio.`; e os botões `Recontar`, `Cancelar` e `Confirmar fechamento`. Os valores aparecem como `R$ 75,00` e os negativos como `-R$ 50,00`.
- `Recontar` volta à contagem com os valores digitados e o foco no valor contado. `Cancelar` fecha a janela sem pedido ao servidor, com o foco de volta no botão `Fechar o caixa do dia`, e reabrir começa com os campos vazios.
- `Conferir` e `Confirmar fechamento` ficam desabilitados enquanto o pedido está em andamento e voltam a ficar habilitados se ele falhar.
- Recusa com a mensagem de `DIA_JA_ENCERRADO`, de `DIA_ENCERRADO`, de `DIA_NAO_ENCONTRADO`, de `SEM_DIA_EM_ANDAMENTO` ou de `DIA_SEM_MOVIMENTACOES`, na conferência ou no encerramento: a janela fecha, a tela mostra a mensagem e recarrega o dia atual uma vez, como a HU-002, sem laço.
- Se a recarga do dia atual falhar, vale o aviso com `Tentar de novo` da HU-006, que repete a recarga.
- A janela é modal e exclusiva: abri-la fecha a confirmação de estorno da HU-007 que estiver aberta, sem estornar. Se a listagem da HU-007 ou o resumo da HU-006 responderem `estado` `ENCERRADO` para o dia exibido, o botão continua como estava, e a tela passa ao dia atual na primeira recusa da conferência ou da confirmação.
- Recusa com a mensagem de `CONFERENCIA_DESATUALIZADA`: a janela volta à contagem com os valores digitados e mostra a mensagem.
- Falha de rede ou `500` na conferência: `Não foi possível conferir o caixa. Tente de novo.`, a janela continua na contagem com os valores. Na confirmação: `Não foi possível fechar o caixa. Tente de novo.`, a janela continua no resultado. Os dois avisos em `role="alert"`, sem mover o foco.
- Sucesso do encerramento: a janela fecha e a tela segue a HU-002, descartando o estado do dia encerrado e recarregando o dia atual, e o painel da HU-006 pede o resumo do novo dia.

## Dependências

- HU-002: transição, trava do dia, guarda, mensagens fixas de dia e a rota de encerramento estendida aqui.
- HU-003: formato do valor e conversão da vírgula na tela.
- HU-006: consulta do resumo, de onde vem o dinheiro em gaveta.
- HU-007: exclusão dos estornados da consulta e quantidade de movimentações da listagem.
- HU-013: autenticação do administrador.
