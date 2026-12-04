# Modelo de Dados: Exportar relatórios

Fase 1 do plano. Esta história não cria tabela, coluna, índice nem migration. Os arquivos são montados a cada pedido a partir do que as outras histórias gravam. O dia é da HU-001 e da HU-002, o fechamento da HU-008, as movimentações das HU-003, HU-004, HU-005 e HU-007, e os itens vendidos da HU-018.

## Linha da lista (`LinhaExportacaoLista`)

Uma por dia encerrado do período, lida pelo `ExportacaoDiaRepositoryImpl`.

| Campo | Coluna do CSV | Origem | Formato no CSV |
|---|---|---|---|
| `dataInicio` | `Data` | `dia.data_inicio` (HU-001) | `dd/mm/aaaa` |
| `horaInicio` | `Início` | `dia.hora_inicio` (HU-001) | `hh:mm` |
| `encerradoEm` | `Fechamento` | momento do encerramento (HU-002) | `hh:mm`, no fuso do restaurante |
| `trocoInicial` | `Troco que estava na gaveta` | fechamento (HU-008) | moeda |
| `totalEntradas` | `Entradas` | soma das vendas não estornadas | moeda |
| `despesas` | `Despesas` | soma das saídas não estornadas que não são sangria | moeda |
| `sangrias` | `Sangrias` | soma das sangrias não estornadas | moeda |
| `resultado` | `Resultado do dia` | `totalEntradas` menos `despesas` | moeda |
| `valorEsperado` | `Esperado em gaveta` | fechamento (HU-008) | moeda |
| `valorContado` | `Contado em gaveta` | fechamento (HU-008) | moeda |
| `diferenca` | `Diferença` | fechamento (HU-008), contado menos esperado | moeda |
| situação | `Situação` | sinal de `diferenca` | `Sobra`, `Falta` ou `Exato`; `Sem conferência` quando `diferenca` é nula |

Os nomes dos campos do fechamento (`trocoInicial`, `valorEsperado`, `valorContado`, `diferenca`) e das colunas que os guardam seguem a spec 008, que os grava nas colunas `troco_inicial`, `valor_esperado`, `valor_contado` e `diferenca` (V9). Quando um dia não tem os campos do fechamento (só possível antes da HU-008), as quatro células de valor deles saem vazias e a `Situação` sai `Sem conferência`, como na tela das HU-009 e HU-010.

Ordem: `encerrado_em` decrescente, depois `id` decrescente, a mesma do histórico da HU-009 (que ordena pelo encerramento). Nos dados normais coincide com a ordem pela data e hora de início.

Filtro: `data_inicio` entre `dataInicial` e `dataFinal`, inclusive, cada ponta só quando informada.

## Linha de total da lista

| Coluna | Valor |
|---|---|
| `Data` | `Total do período (1 dia)` quando há um dia, `Total do período (N dias)` nos demais, inclusive zero |
| `Entradas`, `Despesas`, `Sangrias`, `Resultado do dia` | soma das linhas do arquivo |
| Demais colunas | vazias |

O total é somado no serviço com decimais exatos a partir das linhas lidas na mesma transação, então sempre confere com elas.

## Detalhe do dia

Montado pelo `ExportacaoCsvMapper` a partir de leituras já especificadas, na mesma transação:

| Parte | Origem |
|---|---|
| Dia: `dataInicio`, `horaInicio`, `estado`, `encerradoEm` | busca sem bloqueio da HU-002 |
| Totais: entradas, despesas, sangrias, resultado | `IResumoDiaRepository` da HU-006, que exclui os estornados desde a HU-007 |
| Fechamento: troco, esperado, contado, diferença | `IDetalheDiaRepository.buscarFechamento` da HU-010, sobre as colunas da HU-008 |
| Movimentações | `ILancamentoRepository.listarPorDia(diaId)` da HU-007, na ordem dela (`registrado_em` e `id` decrescentes) |
| Itens vendidos | `IItensVendidosService.listarPorDia(diaId)` da HU-018 |

### Bloco do resumo

Linha `Resumo do dia` e depois uma linha por campo, nome e valor: `Data`, `Início`, `Fechamento`, `Troco que estava na gaveta`, `Entradas`, `Despesas`, `Sangrias`, `Resultado do dia`, `Esperado em gaveta`, `Contado em gaveta`, `Diferença`, `Situação`. Termina com uma linha vazia.

### Bloco de itens vendidos

Só quando a relação da HU-018 não está vazia. Linha `Itens vendidos`, cabeçalho `Item`, `Quantidade`, `Valor`, uma linha por item (nome como texto livre, quantidade inteira, valor em moeda), e uma linha vazia. Ordem: maior quantidade primeiro e, na mesma quantidade, nome em ordem alfabética.

### Bloco das movimentações

Cabeçalho e uma linha por movimentação:

| Coluna | Origem (HU-007) | Formato |
|---|---|---|
| `Horário` | `registradoEm` | `hh:mm` |
| `Tipo` | `tipo` | `Venda` ou `Saída` |
| `Descrição` | `descricao` | texto livre |
| `Canal ou categoria` | `canal` na venda, `categoria` na saída | nome mostrado (HU-003 e HU-005) |
| `Pagamento ou origem` | `formaPagamento` na venda, `origemRecurso` na saída | nome mostrado (HU-003 e HU-005) |
| `Valor` | `valor` | moeda, sem sinal |
| `Situação` | `estornadoEm` nulo ou não | `Válida` ou `Estornada` |
| `Estornada em` | `estornadoEm` | `dd/mm/aaaa às hh:mm`, vazio quando válida |

Nomes mostrados: canais `WhatsApp/Balcão`, `Telefone`, `iFood`, `App Próprio`, `Rappi/Outros`; formas `Dinheiro`, `PIX`, `Cartão de Crédito`, `Cartão de Débito`, `Voucher/VR`, `Pago Online no App`; categorias `Pagamento de Motoboy`, `Compra de Insumos`, `Compra Emergencial`, `Outras Despesas`, `Sangria`; origens `Dinheiro da gaveta`, `Conta/PIX`.

## Regras de formatação (`CsvFormatador`)

- Separador `;`, fim de linha `CRLF`, marca de ordem de bytes UTF-8 no início do arquivo.
- Moeda: duas casas, vírgula decimal, sem separador de milhar, `-` nos negativos (`1234,50`, `-50,00`, `0,00`).
- Data `dd/mm/aaaa`, hora `hh:mm`, data e hora do estorno `dd/mm/aaaa às hh:mm`, como a listagem da HU-007, no fuso do restaurante.
- Texto livre entre aspas, aspas internas dobradas, apóstrofo antes quando começa com `=`, `+`, `-`, `@`, tabulação ou retorno de linha. Texto livre vazio sai `""`.
- Nomes fixos, cabeçalhos, valores, datas e horas sem aspas.

## Arquivo (`ArquivoCsv`)

| Campo | Regra |
|---|---|
| `nome` | `caixas-bendito-fogao.csv` ou `caixa-dd-mm-aaaa.csv`, com a data de início do dia |
| `conteudo` | bytes UTF-8 com a marca de ordem de bytes |

## Regras de integridade

- Somente leitura: nenhuma operação grava em `dia`, `lancamento`, no fechamento ou nos pedidos.
- Linhas e total de um arquivo vêm da mesma transação somente de leitura, com `REPEATABLE_READ`.
- Movimentações estornadas aparecem no detalhe e ficam fora de todos os totais.
- Valor recebido e troco da venda em dinheiro não entram em nenhum total, nem aparecem no CSV.
