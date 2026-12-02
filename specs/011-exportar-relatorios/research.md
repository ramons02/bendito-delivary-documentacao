# Pesquisa e Decisões: Exportar relatórios

Fase 0 do plano. Cada decisão resolve uma incógnita do contexto técnico. As tomadas no modo automático foram confirmadas pelo responsável em 02/12/2026 e estão também nas Clarifications da spec.

## Quem monta o CSV

- **Decisão**: o servidor monta os dois arquivos e os devolve como `text/csv` em `GET /api/v1/dias/encerrados/exportacao` e `GET /api/v1/dias/{diaId}/exportacao`. A tela só pede o arquivo e o entrega para download. Decidido (confirmado pelo responsável em 02/12/2026).
- **Justificativa**: o CSV da lista traz colunas que a lista do histórico não mostra (troco, esperado, contado) e precisa de todos os dias do período, mesmo os que a tela não carregou. O servidor já tem os decimais exatos e o fuso do restaurante, e o arquivo é testado de ponta a ponta com PostgreSQL real.
- **Alternativas consideradas**: a tela montar o arquivo a partir do que mostra, como o protótipo, que depende do que a tela carregou e duplica formatação no front-end. Gerar o arquivo e guardá-lo, que cria um dado derivado sem necessidade.

## Leitura dos dados

- **Decisão**: a lista é lida por uma única instrução SQL que junta o dia encerrado, os campos do fechamento da HU-008 e as somas condicionadas dos lançamentos não estornados, com as mesmas condições da consulta do resumo da HU-006, filtrada pela data de início. O detalhe reaproveita as leituras já especificadas: o dia pela busca sem bloqueio da HU-002, os totais pelo `IResumoDiaRepository` da HU-006, o fechamento pela leitura da HU-008, as movimentações pelo `ILancamentoRepository.listarPorDia` da HU-007 e os itens vendidos pelo `IItensVendidosService.listarPorDia` da HU-018. Tudo numa transação somente de leitura com isolamento `REPEATABLE_READ`, aberta no método de entrada do serviço.
- **Justificativa**: uma instrução por período evita uma consulta por dia, e a transação única garante que as linhas e o total do arquivo vêm do mesmo instante, como a lição da HU-006 pede. A coerência com o histórico e com o resumo é provada por teste (`ExportacaoCoerenciaIT`).
- **Alternativas consideradas**: chamar o resumo da HU-006 dia por dia, que gera uma consulta por dia. Reaproveitar a leitura da lista da HU-009, que não traz troco, esperado e contado.

## Formato do arquivo

- **Decisão**: UTF-8 com marca de ordem de bytes (`EF BB BF`), ponto e vírgula, fim de linha `CRLF`, valores com duas casas e vírgula decimal, sem separador de milhar, datas `dd/mm/aaaa`, horas `hh:mm`. Igual ao protótipo, inclusive o estorno, que sai `dd/mm/aaaa às hh:mm`, como a listagem da spec 007 (o protótipo foi alinhado por decisão do responsável em 01/12/2026).
- **Justificativa**: a marca de ordem de bytes faz a planilha em português do Brasil reconhecer a acentuação, o ponto e vírgula é o separador que ela espera quando a vírgula é decimal, e o número sem separador de milhar é lido como número.
- **Alternativas consideradas**: vírgula como separador, que conflita com a vírgula decimal. UTF-8 sem marca, que mostra a acentuação errada ao abrir direto.

## Texto livre e fórmulas

- **Decisão**: descrição e nome do item saem sempre entre aspas, com aspas internas dobradas. Quando começam com `=`, `+`, `-`, `@`, tabulação ou retorno de linha, recebem um apóstrofo antes. Decidido (confirmado pelo responsável em 01/12/2026); o CSV do protótipo aplica a mesma proteção.
- **Justificativa**: as aspas mantêm o ponto e vírgula e a quebra de linha dentro da célula. O apóstrofo impede a planilha de executar um texto como fórmula, prática recomendada para exportação de CSV.
- **Alternativas consideradas**: exportar o texto como digitado, como o protótipo. Remover os caracteres perigosos, que altera o texto do lançamento.

## Período inválido e dia em andamento

- **Decisão**: o período da lista segue o filtro da HU-009, pelo mesmo `HistoricoValidation`: data fora do formato `AAAA-MM-DD` ou inexistente responde `400` `DATA_INICIAL_INVALIDA` ou `DATA_FINAL_INVALIDA`, por `FieldValidationException`, com `[dataInicial] Informe a data inicial no formato AAAA-MM-DD.` ou `[dataFinal] Informe a data final no formato AAAA-MM-DD.` no `ErrorResponse`; inicial posterior à final é aceita e não encontra dias, como no histórico. Detalhe de dia em andamento responde `422` `DIA_NAO_ENCERRADO`, por `BusinessException`, com `Este dia ainda não foi encerrado.` no `ApiResponse`, a recusa do detalhe da HU-010. O `diaId` é conferido pelo `IdRotaFormato` da HU-007, a mesma regra do resumo da HU-006.
- **Justificativa**: a tela nunca pede esses casos, então as recusas só protegem contra chamada direta e tela antiga. Os formatos seguem os padrões já usados (`DIA_ID_OBRIGATORIO` e `DIA_SEM_MOVIMENTACOES` da HU-002). A HU-009 e a HU-010 definiram as mensagens para os mesmos casos, e valem as delas.
- **Alternativas consideradas**: recusar o período invertido com mensagem própria, que divergiria do filtro do histórico que o arquivo reproduz. Exportar o dia em andamento sem os campos do fechamento, que a HU não pede.

## Download na tela

- **Decisão**: o `exportacaoService` faz o pedido, confere o status, lê o corpo como `Blob`, pega o nome do arquivo de `Content-Disposition` (com o nome fixo como reserva), cria um endereço temporário, aciona o download e o libera. O botão fica desabilitado enquanto o pedido está em andamento.
- **Justificativa**: a rota exige sessão (HU-013), então um link direto não leva a autenticação da mesma forma que o restante da API. O pedido pela mesma camada de serviço trata a falha e evita dois downloads.
- **Alternativas consideradas**: abrir a rota numa nova aba, que perde o tratamento de falha e pode mostrar o JSON de erro ao operador.

## Impressão

- **Decisão**: `Imprimir` chama `imprimir(modo)`, que marca o `body` com `data-imprimir="lista"` ou `"detalhe"`, chama `window.print()` e remove a marca no `afterprint`. Uma folha `@media print` deixa o fundo branco e o texto escuro e esconde cabeçalho, abas, filtros, atalhos, botões e coluna de ações, como no protótipo.
- **Justificativa**: é o mesmo mecanismo do protótipo validado, sem servidor e sem PDF gerado, que a HU deixa fora do escopo.
- **Alternativas consideradas**: uma página própria de relatório para impressão, que duplicaria a tela. PDF no servidor, fora do escopo.

## Ordem das movimentações e fechamento depois da meia-noite

- **Decisão**: movimentações da mais recente para a mais antiga, pela ordem da HU-007 (Decidido, confirmado pelo responsável em 02/12/2026). Fechamento só com a hora: decidido (confirmado pelo responsável em 01/12/2026).
- **Justificativa**: o arquivo repete o que o operador vê na listagem e no histórico, como o protótipo.
- **Alternativas consideradas**: ordem crescente e fechamento com data e hora, descritas nas Clarifications.
