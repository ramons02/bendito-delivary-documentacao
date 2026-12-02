# Contrato de API: Exportação em CSV

Contrato da interface entre o front-end e o back-end para baixar os relatórios em CSV. O caminho completo depende do prefixo da API, mostrado aqui como `/api`. As duas rotas são somente leitura, no recurso do dia da HU-001 e da HU-002. A impressão não usa o servidor e está descrita no contrato do front-end, no fim deste documento.

As rotas exigem sessão de administrador. Sem sessão válida, respondem `401`. A autenticação é entregue pela HU-013 e fica registrada como dependência externa.

## Exportar a lista de dias encerrados

`GET /api/v1/dias/encerrados/exportacao?dataInicial=AAAA-MM-DD&dataFinal=AAAA-MM-DD`

`dataInicial` e `dataFinal` são opcionais, com a mesma regra do filtro do histórico da HU-009, e comparados com a data de início do dia, inclusive nas duas pontas. Sem nenhum dos dois, o arquivo traz todo o histórico. O caminho literal `encerrados/exportacao` tem precedência sobre `{diaId}/exportacao`, então ele nunca é lido como o dia `encerrados`.

### Resposta de sucesso

Código `200`, com os cabeçalhos:

| Cabeçalho | Valor |
|---|---|
| `Content-Type` | `text/csv; charset=UTF-8` |
| `Content-Disposition` | `attachment; filename="caixas-bendito-fogao.csv"` |

Exemplo do corpo, com o período de 10/03/2026 a 11/03/2026 (a marca de ordem de bytes no início não aparece, e cada linha termina em `CRLF`):

```text
Data;Início;Fechamento;Troco que estava na gaveta;Entradas;Despesas;Sangrias;Resultado do dia;Esperado em gaveta;Contado em gaveta;Diferença;Situação
11/03/2026;08:00;22:10;50,00;320,00;40,00;30,00;280,00;236,00;231,00;-5,00;Falta
10/03/2026;08:05;21:45;0,00;150,00;56,00;0,00;94,00;94,00;94,00;0,00;Exato
Total do período (2 dias);;;;470,00;96,00;30,00;374,00;;;;
```

Dia encerrado sem os valores da conferência (só possível antes da HU-008): as células de troco, esperado, contado e diferença saem vazias e a `Situação` sai `Sem conferência`, como na tela das HU-009 e HU-010, por exemplo `09/03/2026;08:00;20:30;;100,00;0,00;0,00;100,00;;;;Sem conferência`. O mesmo vale para as linhas do resumo do dia no detalhe (`Troco que estava na gaveta;`, `Esperado em gaveta;`, `Contado em gaveta;`, `Diferença;` e `Situação;Sem conferência`).

Período sem dias encerrados: o cabeçalho e `Total do período (0 dias);;;;0,00;0,00;0,00;0,00;;;;`. A tela não pede esse caso, porque o botão fica indisponível.

## Exportar o detalhe de um dia

`GET /api/v1/dias/{diaId}/exportacao`

O `diaId` é conferido pelo `IdRotaFormato` da HU-007, a mesma regra do resumo da HU-006: só texto de dígitos ASCII `[0-9]+` dentro do alcance de `Long`, com `017` igual a `17`. A ordem das verificações é: o `diaId` e a existência do dia (`404`), o dia encerrado (`422`).

### Resposta de sucesso

Código `200`, com `Content-Type` `text/csv; charset=UTF-8` e `Content-Disposition` `attachment; filename="caixa-11-03-2026.csv"`, com a data de início do dia.

```text
Resumo do dia
Data;11/03/2026
Início;08:00
Fechamento;22:10
Troco que estava na gaveta;50,00
Entradas;320,00
Despesas;40,00
Sangrias;30,00
Resultado do dia;280,00
Esperado em gaveta;236,00
Contado em gaveta;231,00
Diferença;-5,00
Situação;Falta

Itens vendidos
Item;Quantidade;Valor
"Marmita grande";2;56,00
"Suco natural";1;8,00

Horário;Tipo;Descrição;Canal ou categoria;Pagamento ou origem;Valor;Situação;Estornada em
22:00;Saída;"";Sangria;Dinheiro da gaveta;30,00;Válida;
21:30;Saída;"Troco para o motoboy";Pagamento de Motoboy;Dinheiro da gaveta;40,00;Válida;
18:00;Venda;"Venda do balcão";WhatsApp/Balcão;Dinheiro;256,00;Válida;
14:10;Venda;"'=SOMA(A1)";WhatsApp/Balcão;PIX;20,00;Estornada;11/03/2026 às 14:25
12:00;Venda;"Pedido 1, Ana; sem cebola";iFood;Pago Online no App;64,00;Válida;
```

O exemplo é o dia do cenário 7 do guia rápido: vendas válidas de R$ 256,00 em dinheiro e R$ 64,00 pagos online (o pedido 1, com dois itens), uma venda de R$ 20,00 em PIX estornada, uma saída de R$ 40,00 de Pagamento de Motoboy e uma sangria de R$ 30,00, ambas da gaveta, e R$ 50,00 de troco que estava na gaveta. Entradas R$ 320,00, despesas R$ 40,00, sangrias R$ 30,00, resultado R$ 280,00, esperado R$ 256,00 menos R$ 70,00 mais R$ 50,00, que dá R$ 236,00.

O bloco `Itens vendidos` e a linha vazia depois dele só existem quando a relação da HU-018 tem itens. Sem ele, o cabeçalho das movimentações vem logo depois da linha vazia do resumo.

## Respostas de erro

| Código | Código de erro | Rota | Situação |
|---|---|---|---|
| `401` | `NAO_AUTENTICADO` | as duas | Sem sessão de administrador válida |
| `400` | `DATA_INICIAL_INVALIDA` | lista | `dataInicial` fora do formato `AAAA-MM-DD` ou inexistente |
| `400` | `DATA_FINAL_INVALIDA` | lista | Mesma regra para `dataFinal`, conferida só depois de `dataInicial` |
| `404` | `DIA_NAO_ENCONTRADO` | detalhe | `diaId` inexistente, que não é texto de dígitos ASCII ou fora do alcance de `Long` |
| `422` | `DIA_NAO_ENCERRADO` | detalhe | O dia existe e ainda está em andamento |
| `500` | `ERRO_INTERNO` | as duas | Falha inesperada |

| Código de erro | Exceção | Formato | Mensagem fixa |
|---|---|---|---|
| `DATA_INICIAL_INVALIDA` | `FieldValidationException` | `ErrorResponse`, texto em `message` | `[dataInicial] Informe a data inicial no formato AAAA-MM-DD.` (constante da HU-009) |
| `DATA_FINAL_INVALIDA` | `FieldValidationException` | `ErrorResponse`, texto em `message` | `[dataFinal] Informe a data final no formato AAAA-MM-DD.` (constante da HU-009) |
| `DIA_NAO_ENCONTRADO` | `EntidadeNaoEncontradaException` | `ApiResponse` | `Dia não encontrado.` (constante da HU-002) |
| `DIA_NAO_ENCERRADO` | `BusinessException` | `ApiResponse` | `Este dia ainda não foi encerrado.` (constante da HU-010) |

As respostas de erro são JSON, nunca CSV, e nenhum arquivo é devolvido. Os códigos da coluna `Código de erro` são os nomes usados nesta especificação e nos testes; o corpo não os leva, porque o `ApiResponse` não tem campo de código e o `core/` não muda. Esta história não cria mensagem nova: as recusas de data são as do `HistoricoValidation` da HU-009 e a do dia em andamento é a do detalhe da HU-010. A data inicial posterior à final é aceita, como no histórico, e devolve só o cabeçalho e a linha de total zerada.

## Garantias

- As rotas nunca criam, encerram nem alteram dia, lançamento, fechamento ou pedido. `POST`, `PUT`, `PATCH` e `DELETE` nos dois caminhos são recusados com resposta de erro (nunca `2xx`), sem executar nada.
- Linhas e total de um arquivo vêm da mesma leitura somente de leitura, com `REPEATABLE_READ`.
- Movimentações estornadas ficam fora de todos os totais e aparecem no detalhe com `Estornada` e a data e a hora do estorno.
- Entradas, despesas, sangrias e resultado de cada dia são iguais aos do `GET /api/v1/dias/encerrados` (HU-002), do resumo (HU-006) e da lista do histórico (HU-009). Troco, esperado, contado e diferença são iguais aos do detalhe (HU-010).
- Valor recebido e troco da venda nunca aparecem no arquivo.

## Dependências

- HU-002: dia encerrado, momento do encerramento, interpretação do `diaId` e `Dia não encontrado.`.
- HU-006: `IResumoDiaRepository` e a regra de formato do `diaId`.
- HU-007: `registradoEm`, `estornadoEm`, `ILancamentoRepository.listarPorDia`, `IdRotaFormato` e a exclusão dos estornados dos totais.
- HU-008: troco que estava na gaveta, valor esperado, valor contado e diferença gravados no fechamento. Os nomes seguem a spec 008.
- HU-009 e HU-010: as telas onde ficam os botões e os valores com que o arquivo é comparado.
- HU-018: a relação de itens vendidos do dia.
- HU-013: autenticação.

## Contrato do front-end

- `exportacaoService.baixarCsvLista({ dataInicial, dataFinal })` chama `GET /api/v1/dias/encerrados/exportacao`, mandando só as datas preenchidas, e `exportacaoService.baixarCsvDetalhe(diaId)` chama `GET /api/v1/dias/{diaId}/exportacao`. Cada um confere o status, lê o corpo como `Blob`, usa o nome de `Content-Disposition` (ou o nome fixo, se faltar), aciona o download e libera o endereço temporário. Em falha, rejeita com o status, sem baixar nada.
- O `BotaoExportarCsv` mostra `Exportar CSV`. No histórico, fica desabilitado quando o período não tem dias encerrados. Enquanto o pedido está em andamento, fica desabilitado, com `aria-busy="true"`, e ignora novos toques. Ao terminar, volta a ficar habilitado.
- Em falha (`4xx`, `5xx` ou rede), a tela mostra `Não foi possível exportar o CSV.` com `role="alert"`, sem mover o foco, e não muda o histórico nem o detalhe. O aviso some no próximo pedido.
- `Imprimir` chama `imprimir('lista')` no histórico e `imprimir('detalhe')` no detalhe. A função marca o `body` com `data-imprimir`, chama `window.print()` e remove a marca no evento `afterprint`. No histórico, `Imprimir` fica desabilitado quando o período não tem dias encerrados.
- A folha de impressão (`@media print`) deixa o fundo branco e o texto escuro e esconde o cabeçalho do sistema, as abas, os filtros, os atalhos de período, os botões e a coluna de ações. No modo `lista`, esconde o detalhe; no modo `detalhe`, mostra só o detalhe.
- Na impressão do detalhe, a movimentação estornada mostra a etiqueta `Estornada` e o texto de estorno da HU-010, que não dependem de cor.
