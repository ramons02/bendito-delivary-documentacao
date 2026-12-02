# Contrato de API: Resumo do dia

Contrato da interface entre o front-end e o back-end para ler os totais de um dia de caixa. O caminho completo depende do prefixo da API, mostrado aqui como `/api`. A rota é somente leitura, no mesmo recurso do dia da HU-001 e da HU-002.

A rota exige sessão de administrador. Sem sessão válida, responde `401`. A autenticação é entregue pela HU-013 e fica registrada como dependência externa.

## Ler o resumo de um dia

`GET /api/v1/dias/{diaId}/resumo`

O `diaId` do caminho é o dia que a tela exibe, enviado como texto decimal, como `17`, e interpretado pelo serviço. Só vale texto de dígitos ASCII `[0-9]+` dentro do alcance de `Long`: `+17`, `-1`, espaços e dígitos de outros alfabetos respondem `404`. Zeros à esquerda são aceitos e `017` é o dia `17`, porque a interpretação da HU-002 (T007) não os restringe; a restrição de sinal e de dígitos é só desta rota e fica registrada em `research.md`. A rota funciona para o dia em andamento e para um dia encerrado. Ela não cria dia, não encerra dia e não altera lançamento. O texto `atual` não é um atalho aqui: `GET /api/v1/dias/atual/resumo` responde `404`, porque `atual` não é um número. Para obter o dia em andamento, a tela usa `GET /api/v1/dias/atual`, da HU-001.

O servidor soma os lançamentos do dia em uma única consulta agregada e lê o dia na mesma transação somente de leitura, com isolamento `REPEATABLE_READ`. Por isso todos os valores da resposta, inclusive `estado`, `dataInicio` e `horaInicio`, vêm do mesmo instante, nunca de uma mistura de antes e depois de um lançamento ou de um fechamento. O `diaId` é recebido como texto (`String`) no caminho e interpretado pelo serviço, com a regra da HU-002: o que não for número, ou for número fora do alcance de `Long`, é dia não encontrado.

### Resposta de sucesso

Código `200`. O corpo é o resumo, direto, como o `ItemCardapioController` já faz.

```json
{
  "diaId": 17,
  "estado": "EM_ANDAMENTO",
  "dataInicio": "2026-12-01",
  "horaInicio": "08:15:00",
  "vendasEmDinheiro": "100.00",
  "saidasDaGaveta": "45.00",
  "dinheiroEmGaveta": "55.00",
  "recebimentosDigitais": "150.00",
  "porFormaPagamento": [
    { "formaPagamento": "PIX", "total": "50.00" },
    { "formaPagamento": "CARTAO_CREDITO", "total": "30.00" },
    { "formaPagamento": "CARTAO_DEBITO", "total": "20.00" },
    { "formaPagamento": "VOUCHER_VR", "total": "10.00" },
    { "formaPagamento": "PAGO_ONLINE_APP", "total": "40.00" }
  ],
  "totalEntradas": "250.00",
  "despesas": "50.00",
  "sangrias": "15.00",
  "resultado": "200.00",
  "dinheiroEmGavetaNegativo": false,
  "resultadoNegativo": false
}
```

O exemplo é de um dia com vendas de R$ 100,00 em dinheiro, R$ 50,00 em PIX, R$ 30,00 em cartão de crédito, R$ 20,00 em cartão de débito, R$ 10,00 em voucher e R$ 40,00 em pago online, e com saídas de R$ 30,00 de Pagamento de Motoboy pela gaveta, R$ 20,00 de Compra de Insumos por Conta/PIX e R$ 15,00 de Sangria.

| Campo | Tipo | Descrição |
|---|---|---|
| `diaId` | número (Long) | Dia ao qual o resumo pertence, no mesmo formato do dia na HU-001 |
| `estado` | texto | `EM_ANDAMENTO` ou `ENCERRADO` |
| `dataInicio` | data no formato `AAAA-MM-DD` | Data em que o dia começou, a mesma da HU-001 |
| `horaInicio` | hora no formato `HH:MM:SS` | Hora em que o dia começou, a mesma da HU-001 |
| `vendasEmDinheiro` | texto decimal | Soma do valor das vendas cuja forma de pagamento é `DINHEIRO`. Não inclui valor recebido nem troco |
| `saidasDaGaveta` | texto decimal | Soma do valor das saídas cuja origem do recurso é `GAVETA`, incluindo as sangrias |
| `dinheiroEmGaveta` | texto decimal | `vendasEmDinheiro` menos `saidasDaGaveta`. Pode ser negativo |
| `recebimentosDigitais` | texto decimal | Soma das vendas em `PIX`, `CARTAO_CREDITO`, `CARTAO_DEBITO`, `VOUCHER_VR` e `PAGO_ONLINE_APP` |
| `porFormaPagamento` | lista de cinco itens | Uma entrada para cada forma digital, sempre na ordem do exemplo e sempre com as cinco, com `total` igual a `0.00` quando não houve venda |
| `totalEntradas` | texto decimal | Soma de todas as vendas |
| `despesas` | texto decimal | Soma das saídas cuja categoria não é `SANGRIA` |
| `sangrias` | texto decimal | Soma das saídas cuja categoria é `SANGRIA` |
| `resultado` | texto decimal | `totalEntradas` menos `despesas`. Pode ser negativo |
| `dinheiroEmGavetaNegativo` | booleano | Verdadeiro quando `dinheiroEmGaveta` é menor que zero |
| `resultadoNegativo` | booleano | Verdadeiro quando `resultado` é menor que zero |

Todos os valores são texto decimal com duas casas, como `"55.00"`, e os negativos levam o sinal de menos, como `"-50.00"`, igual ao tratamento dos valores financeiros do contrato da HU-003. As somas são exatas e não há arredondamento. A tela mostra os nomes das formas como estão na HU-003 e na tabela de formas da spec 003: `PIX` é `PIX`, `CARTAO_CREDITO` é `Cartão de Crédito`, `CARTAO_DEBITO` é `Cartão de Débito`, `VOUCHER_VR` é `Voucher/VR` e `PAGO_ONLINE_APP` é `Pago Online no App`. O servidor identifica cada uma pelo código fixo da HU-003 e não devolve o nome.

Relações que o servidor garante e que os testes conferem: `dinheiroEmGaveta` é `vendasEmDinheiro` menos `saidasDaGaveta`; `recebimentosDigitais` é a soma dos cinco `total`; `totalEntradas` é `vendasEmDinheiro` mais `recebimentosDigitais`; `resultado` é `totalEntradas` menos `despesas`; `despesas` mais `sangrias` é a soma de todas as saídas.

Um dia sem lançamentos devolve todos os valores como `"0.00"`, as cinco formas com `"0.00"` e os dois indicadores como `false`.

### Movimentações estornadas

A coluna que marca o estorno é entregue pela HU-007. Esta entrega não a referencia, e nenhum lançamento está estornado antes dela. A HU-007 acrescenta à consulta a exclusão dos lançamentos estornados, sem mudar nenhum campo desta resposta, e o teste correspondente.

### Respostas de erro

| Código | Código de erro | Situação |
|---|---|---|
| `401` | `NAO_AUTENTICADO` | Sem sessão de administrador válida |
| `404` | `DIA_NAO_ENCONTRADO` | O `diaId` não corresponde a nenhum dia, não é um número ou está fora do alcance de `Long` |
| `500` | `ERRO_INTERNO` | Falha inesperada ao ler os lançamentos |

Os códigos da coluna `Código de erro` são os nomes usados nesta especificação e nos testes. O corpo não os leva, porque o `ApiResponse` atual não tem campo de código e o `core/` não muda por causa de um módulo. A rota não recebe corpo, então não tem `400` nem `422`.

### Formato das recusas

O `404` usa o formato `ApiResponse`, como definido na HU-002.

| Código de erro | Status | Mensagem fixa |
|---|---|---|
| `DIA_NAO_ENCONTRADO` | `404` | Dia não encontrado. |

`DIA_NAO_ENCONTRADO` é lançado como `EntidadeNaoEncontradaException`, com a mesma constante única da HU-002, na mesma interpretação do `diaId` como texto decimal. Um `diaId` de formato inválido responde o mesmo `404`, e não o erro genérico `500`. Esta história não acrescenta mensagem fixa nova no back-end.

Nenhuma alteração no `core/` é necessária. As exceções vêm de `core/exceptions`.

## Garantias

- Todos os valores de um resumo vêm do mesmo instante.
- A rota nunca altera dia nem lançamento e não aceita escrita: `POST`, `PUT`, `PATCH` e `DELETE` sobre `/api/v1/dias/{diaId}/resumo` são recusados com resposta de erro (nunca `2xx`), sem executar nenhuma ação. O servidor não oferece escrita nesse caminho, e o `GlobalExceptionHandler` real devolve `500` ao que não tem rota, então o contrato exige só a recusa sem efeito, e o teste confere que nenhum dia nem lançamento mudou.
- O valor recebido e o troco de uma venda nunca entram em nenhum valor da resposta.
- Os lançamentos de outro dia nunca entram nos totais.
- A resposta traz `diaId` como número `Long` e nunca traz informação de outro dia.
- Os totais de entradas, despesas, sangrias e resultado de um dia encerrado são iguais aos que o `GET /api/v1/dias/encerrados` da HU-002 devolve para o mesmo dia. Os nomes mudam: `totalEntradas`, `despesas`, `sangrias` e `resultado` do resumo correspondem a `totalEntradas`, `totalDespesas`, `totalSangrias` e `resultado` do histórico.

## Dependências

- HU-001 e HU-002: entregam o dia, a data e a hora de início, o estado, a interpretação do `diaId` e a mensagem fixa de dia não encontrado.
- HU-003, HU-004 e HU-005: entregam os lançamentos e os campos que a consulta lê: tipo, valor, forma de pagamento, categoria e origem do recurso.
- HU-007: entrega a coluna `estornado_em` e o estorno. Acrescenta a exclusão dos estornados à consulta.
- HU-013: entrega a autenticação do administrador.

## Contrato do front-end

- `resumoDiaService.obterResumo(diaId)` chama `GET /api/v1/dias/{diaId}/resumo` e devolve o resumo.
- A tela chama o serviço ao abrir o dia exibido, sempre que a aba de vendas do dia volta a ser exibida e depois de registrar uma venda, de registrar uma saída e de estornar uma movimentação, sem recarregar a página e sem atualização periódica. Registrar e cancelar um pedido (HU-015 e HU-017) acontecem na aba de pedidos, que não mostra o painel: ele os reflete porque pede o resumo quando a aba de vendas do dia volta a ser exibida, sem chamada a partir da aba de pedidos (spec 015).
- Cada pedido leva uma numeração crescente. A tela só aplica a resposta do pedido mais recente e descarta as respostas de pedidos mais antigos que cheguem depois.
- Enquanto o primeiro resumo do dia exibido não chegou, inclusive depois de uma troca do dia exibido, a tela mostra `Carregando os totais do dia.`, anunciado a leitor de tela como estado (`role="status"`), e não mostra zeros nem valores de outro dia.
- Os valores são mostrados em reais, no formato `R$ 55,00`, e os negativos como `-R$ 50,00`, como no protótipo. A tela só formata o texto decimal recebido, sem somar nem arredondar.
- Quando `dinheiroEmGavetaNegativo` é verdadeiro, a tela destaca o dinheiro em gaveta e mostra `Atenção: o dinheiro em gaveta ficou negativo. Confira os lançamentos.`. Quando `resultadoNegativo` é verdadeiro, a tela destaca o resultado e mostra `Atenção: o resultado do dia está negativo.`. Nenhum dos dois bloqueia lançamento.
- O detalhe dos recebimentos digitais lista as formas com `total` maior que zero, na ordem recebida, com o nome mostrado de cada uma. Se nenhuma tem total maior que zero, mostra `Nada recebido ainda`.
- A tela mostra `Dia em andamento desde` seguido da data e da hora de início, no formato `dd/mm/aaaa hh:mm`, montados de `dataInicio` e `horaInicio` por troca de texto, sem criar data no fuso do dispositivo. O texto só vale para `estado` igual a `EM_ANDAMENTO`: a tela do dia encerrado é das HU-009 e HU-010.
- O cartão do dinheiro em gaveta mostra a nota `Vendas em dinheiro R$ X menos saídas da gaveta, com sangrias, R$ Y`, com `vendasEmDinheiro` e `saidasDaGaveta`. Os cartões de resultado, despesas e sangrias levam as notas `Entradas menos despesas`, `Motoboy, insumos e outros gastos` e `Retirada de dinheiro, não entra no resultado`, como no protótipo.
- Em caso de `404`, a tela descarta os valores do dia anterior, chama `GET /api/v1/dias/atual`, passa a exibir esse dia e pede o resumo dele, uma vez por falha. Se o resumo do dia novo também falhar, vale o tratamento de `500` abaixo, sem novo laço. Se `GET /api/v1/dias/atual` falhar, a tela mostra `Não foi possível atualizar os totais.` com `Tentar de novo`, que repete a recarga do dia atual.
- Em caso de `500` ou de falha de rede, a tela mostra `Não foi possível atualizar os totais.` com o botão `Tentar de novo`, mantém os últimos valores mostrados e nunca mostra zeros no lugar deles. Se a falha for do primeiro resumo do dia exibido, mostra só o aviso e o botão. O aviso é anunciado a leitor de tela (`role="alert"`) sem mover o foco. O botão pede o resumo de novo e fica desabilitado enquanto esse pedido está em andamento.
- Quando um lançamento é recusado com a mensagem fixa de dia encerrado, ou com a de dia não encontrado, a tela já recarrega o dia atual pela HU-003 e pela HU-005 (tarefas T037 e T044 delas), e esta história só acrescenta o pedido do resumo do dia novo, sem recarregar o dia de novo.
