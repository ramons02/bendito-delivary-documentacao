# Contrato de API: Detalhe do dia encerrado

Contrato da interface entre o front-end e o back-end para ler a consulta detalhada de um dia encerrado. O caminho completo depende do prefixo da API, mostrado aqui como `/api`. A rota é somente leitura, no recurso do dia da HU-001 e da HU-002.

A rota exige sessão de administrador. Sem sessão válida, responde `401`. A autenticação é entregue pela HU-013 e fica registrada como dependência externa.

## Ler o detalhe de um dia encerrado

`GET /api/v1/dias/{diaId}/detalhe`

O `diaId` chega como texto (`String`) e é interpretado pelo serviço. Só valem dígitos ASCII `[0-9]+` dentro do alcance de `Long`: `+17`, `-1`, espaços e dígitos de outros alfabetos respondem `404`. Zeros à esquerda são aceitos, e `017` é o dia `17`. É a regra do `IdRotaFormato` da HU-007, extraída do resumo da HU-006. O texto `atual` não é atalho: `GET /api/v1/dias/atual/detalhe` responde `404`.

Ordem das verificações, cada uma só se a anterior passou:

1. Formato do `diaId` e existência do dia, senão `404` `DIA_NAO_ENCONTRADO`.
2. Dia encerrado, senão `422` `DIA_NAO_ENCERRADO`.

O servidor lê o dia, o resumo, os valores do fechamento, as movimentações, a relação de itens vendidos e os pedidos na mesma transação somente de leitura, com isolamento `REPEATABLE_READ`. Não cria, não encerra e não altera nada.

### Resposta de sucesso

Código `200`. O corpo é o detalhe, direto.

```json
{
  "diaId": 17,
  "estado": "ENCERRADO",
  "dataInicio": "2026-12-01",
  "horaInicio": "08:15:00",
  "encerradoEm": "2026-12-01T22:40:12-03:00",
  "resumo": {
    "diaId": 17,
    "estado": "ENCERRADO",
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
  },
  "fechamento": {
    "trocoInicial": "50.00",
    "valorEsperado": "105.00",
    "valorContado": "110.00",
    "diferenca": "5.00",
    "situacao": "SOBRA"
  },
  "movimentacoes": [
    {
      "id": 4830,
      "diaId": 17,
      "tipo": "SAIDA",
      "valor": "15.00",
      "canal": null,
      "formaPagamento": null,
      "valorRecebido": null,
      "troco": null,
      "categoria": "SANGRIA",
      "origemRecurso": "GAVETA",
      "descricao": null,
      "origem": "MANUAL",
      "registradoEm": "2026-12-01T21:05:40-03:00",
      "estornado": false,
      "estornadoEm": null
    }
  ],
  "itensVendidos": [],
  "itensVendidosTotal": { "quantidade": 0, "valor": "0.00" },
  "pedidos": []
}
```

O exemplo é o dia do modelo de dados da HU-006, encerrado com R$ 50,00 de troco que estava na gaveta e R$ 110,00 contados. A lista `movimentacoes` foi encurtada a uma linha.

| Campo | Tipo | Descrição |
|---|---|---|
| `diaId` | número (Long) | Dia consultado |
| `estado` | texto | Sempre `ENCERRADO` numa resposta `200` |
| `dataInicio` | data `AAAA-MM-DD` | Data de início do dia (HU-001) |
| `horaInicio` | hora `HH:MM:SS` | Hora de início do dia (HU-001) |
| `encerradoEm` | data e hora com fuso | Momento do encerramento (HU-002), no fuso do restaurante |
| `resumo` | objeto | O resumo do dia, idêntico ao corpo de `GET /api/v1/dias/{diaId}/resumo` da HU-006, sem as movimentações estornadas |
| `fechamento.trocoInicial` | texto decimal ou nulo | Troco que estava na gaveta, registrado pela HU-008. `"0.00"` quando deixado em branco no fechamento |
| `fechamento.valorEsperado` | texto decimal ou nulo | Valor esperado em gaveta registrado pela HU-008, igual a `resumo.dinheiroEmGaveta` mais `trocoInicial` |
| `fechamento.valorContado` | texto decimal ou nulo | Valor contado registrado pela HU-008 |
| `fechamento.diferenca` | texto decimal ou nulo | `valorContado` menos `valorEsperado`. Pode ser negativo |
| `fechamento.situacao` | texto ou nulo | `SOBRA` com diferença maior que zero, `FALTA` com diferença menor que zero, `EXATO` com diferença zero |
| `movimentacoes` | lista | Todas as movimentações do dia, inclusive as estornadas, na ordem e no formato dos `itens` da listagem `GET /api/v1/dias/{diaId}/lancamentos` da HU-007 (`LancamentoDTO`, com `estornado` e `estornadoEm`). Lista vazia quando o dia não tem movimentações |
| `itensVendidos` | lista | Relação da HU-018: `nome` (texto), `quantidade` (inteiro) e `valor` (texto decimal), somados dos pedidos não cancelados, da maior quantidade para a menor e, empatados, pelo nome. Vazia quando não há pedidos ou todos foram cancelados |
| `itensVendidosTotal` | objeto | `quantidade` (inteiro) e `valor` (texto decimal): a soma da relação. `0` e `"0.00"` quando a relação é vazia |
| `pedidos` | lista | Pedidos do dia, do mais recente para o mais antigo por `registradoEm` e, no mesmo instante, por `numero` decrescente, cada um com `id` (Long), `numero` (inteiro), `registradoEm` (data e hora com fuso), `cliente` (texto), `quantidadeItens` (inteiro, soma das quantidades), `formaPagamento` (código da HU-003), `total` (texto decimal) e `cancelado` (booleano). Vazia quando o dia não teve pedidos |

Os valores do fechamento são todos nulos quando o dia foi encerrado sem a conferência da HU-008, como um dia encerrado antes dela. Nesse caso, ou todos os cinco são nulos, ou nenhum é.

Relações que o servidor garante e que os testes conferem, quando o fechamento não é nulo: `valorEsperado` é `resumo.dinheiroEmGaveta` mais `trocoInicial`; `diferenca` é `valorContado` menos `valorEsperado`; `situacao` segue o sinal de `diferenca`. Sempre: `itensVendidosTotal.valor` é a soma dos `total` dos pedidos não cancelados, e `itensVendidosTotal.quantidade` é a soma das `quantidade` da relação.

Até a HU-015, a HU-017 e a HU-018 serem entregues, nenhum pedido existe, e `itensVendidos` e `pedidos` vêm vazios, com `itensVendidosTotal` zerado. O contrato não muda quando elas chegam.

Todos os valores são texto decimal com duas casas, como `"55.00"`, e os negativos levam o sinal de menos, como `"-5.00"`.

### Respostas de erro

| Código | Código de erro | Situação |
|---|---|---|
| `401` | `NAO_AUTENTICADO` | Sem sessão de administrador válida |
| `404` | `DIA_NAO_ENCONTRADO` | O `diaId` não tem formato válido ou o dia não existe |
| `422` | `DIA_NAO_ENCERRADO` | O dia existe e ainda está em andamento |
| `500` | `ERRO_INTERNO` | Falha inesperada ao ler o detalhe |

Os códigos da coluna `Código de erro` são os nomes usados nesta especificação e nos testes. O corpo não os leva, porque o `ApiResponse` atual não tem campo de código e o `core/` não muda por causa de um módulo.

### Formato das recusas

| Código de erro | Status | Mensagem fixa | Exceção |
|---|---|---|---|
| `DIA_NAO_ENCONTRADO` | `404` | Dia não encontrado. | `EntidadeNaoEncontradaException`, constante única da HU-002 |
| `DIA_NAO_ENCERRADO` | `422` | Este dia ainda não foi encerrado. | `BusinessException`, constante nova desta história |

Os dois respondem no formato `ApiResponse` do `GlobalExceptionHandler`:

```json
{
  "sucesso": false,
  "mensagem": "Este dia ainda não foi encerrado.",
  "dados": null,
  "erros": ["Este dia ainda não foi encerrado."]
}
```

A rota não recebe corpo, então não tem `400`. Nenhuma alteração no `core/` é necessária.

## Garantias

- A rota nunca altera dia, lançamento nem pedido. `POST`, `PUT`, `PATCH` e `DELETE` sobre `/api/v1/dias/{diaId}/detalhe` são recusados com resposta de erro (nunca `2xx`), sem executar nenhuma ação. Desde a correção do tratador global (api #32) a recusa é `405` com o cabeçalho `Allow: GET` e a mensagem `Método não permitido neste endereço.`, e o teste confere o `405` e que nada mudou.
- Todos os blocos da resposta vêm da mesma leitura.
- `resumo` é igual ao que `GET /api/v1/dias/{diaId}/resumo` devolve para o mesmo dia, e `movimentacoes` é igual aos `itens` de `GET /api/v1/dias/{diaId}/lancamentos`.
- `resumo.totalEntradas`, `resumo.despesas`, `resumo.sangrias` e `resumo.resultado` são iguais a `totalEntradas`, `totalDespesas`, `totalSangrias` e `resultado` do mesmo dia em `GET /api/v1/dias/encerrados` (HU-002, estendido pela HU-009).
- As movimentações estornadas aparecem em `movimentacoes` e nunca entram em `resumo`.

## Dependências

- HU-001 e HU-002: o dia, `encerradoEm`, a busca do dia sem bloqueio e a mensagem de dia não encontrado.
- HU-006: o `IResumoDiaService` e o formato do `resumo`.
- HU-007: o `IdRotaFormato`, o `ILancamentoService.listar` e o `LancamentoDTO` com `estornado` e `estornadoEm`. Os nomes dos campos seguem o contrato da spec 007.
- HU-008: as colunas `troco_inicial`, `valor_esperado`, `valor_contado` e `diferenca` da tabela `dia`, gravadas no encerramento. A situação não é gravada e é derivada aqui.
- HU-015, HU-017 e HU-018: o pedido, o cancelamento e a relação de itens vendidos. Até lá, as listas vêm vazias.
- HU-013: a autenticação do administrador.

## Contrato do front-end

- `detalheDiaService.obterDetalhe(diaId)` chama `GET /api/v1/dias/{diaId}/detalhe` e devolve o detalhe, preservando o status e a mensagem da falha.
- A página do histórico (HU-009) abre a janela `DetalheFechamento` ao escolher `Ver detalhes` em uma linha e continua montada por baixo. A janela tem `role="dialog"`, `aria-modal="true"` e o nome acessível `Detalhe do caixa`.
- Cada pedido de detalhe leva uma numeração crescente. A janela só aplica a resposta do pedido do dia aberto por último, e fechar a janela descarta o pedido em andamento.
- Enquanto o detalhe não chegou, a janela mostra `Carregando o detalhe do dia.` em `role="status"`, sem valores e sem zeros.
- O título é `Vendas de dd/mm/aaaa`, com `dataInicio`, e o subtítulo `Dia iniciado às hh:mm e fechado às hh:mm`, com `horaInicio` e a hora de `encerradoEm`, tudo montado por recorte do texto, sem converter pelo fuso do dispositivo.
- A etiqueta da diferença é `Sobra de R$ X` para `SOBRA`, `Falta de R$ X` para `FALTA` e `Exato` para `EXATO`, com X igual ao valor de `diferenca` sem o sinal. Com `situacao` nula, a etiqueta é `Sem conferência`, o mesmo texto da lista do histórico da HU-009.
- A lista de valores mostra, nesta ordem: `Troco que estava na gaveta` (`fechamento.trocoInicial`), `Vendas em dinheiro` (`resumo.vendasEmDinheiro`), `Recebimentos digitais` (`resumo.recebimentosDigitais`), `Total de entradas` (`resumo.totalEntradas`), `Despesas` (`resumo.despesas`), `Sangrias` (`resumo.sangrias`), `Resultado do dia` (`resumo.resultado`), `Esperado em gaveta` (`fechamento.valorEsperado`) e `Contado em gaveta` (`fechamento.valorContado`). Os valores nulos do fechamento aparecem como `Não registrado`.
- Quando `pedidos` não é vazia, a janela mostra `Itens vendidos`, com a tabela `Item`, `Quantidade` e `Valor`, a linha `Total de itens` com `itensVendidosTotal`, e `Ainda não há itens vendidos.` quando a relação é vazia; e `Pedidos do dia`, com `Pedido N`, o cliente, `hh:mm · 1 item · <forma de pagamento>` ou `hh:mm · N itens · <forma de pagamento>`, com o nome mostrado da forma, o total e a etiqueta `Cancelado` quando `cancelado` é verdadeiro. Quando `pedidos` é vazia, as duas seções não aparecem.
- A seção `Movimentações do dia` usa o `ListaMovimentos` da HU-007 em modo somente leitura, sem `Estornar`, com os textos dele, inclusive `Estornada em dd/mm/aaaa às hh:mm` e `Ainda não houve lançamentos neste dia.`.
- A janela não tem nenhuma ação de escrita. Os botões `Exportar CSV` e `Imprimir` são acrescentados pela HU-011.
- `Voltar ao histórico` e a tecla Esc fecham a janela. Ao abrir, o foco vai para o título; enquanto aberta, o foco fica dentro dela; ao fechar, volta ao `Ver detalhes` da linha de origem. O histórico não é pedido de novo.
- Em `500` ou falha de rede, a janela mostra `Não foi possível carregar o detalhe do dia.` em `role="alert"`, sem mover o foco, com `Tentar de novo` e `Voltar ao histórico`. `Tentar de novo` fica desabilitado enquanto o novo pedido está em andamento.
- Em `404` ou `422`, a janela mostra a mensagem fixa recebida em `role="alert"`, só com `Voltar ao histórico`.
- Os valores aparecem como `R$ 55,00` e os negativos como `-R$ 5,00`, só formatando o texto decimal recebido.
