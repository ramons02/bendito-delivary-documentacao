# Guia de Validação Rápida: Exportar relatórios

Guia para provar, de ponta a ponta, que os CSV trazem os números certos no formato certo e que a impressão sai limpa. O contrato está em [contracts/api-exportacao.md](./contracts/api-exportacao.md) e o formato em [data-model.md](./data-model.md).

## Pré-requisitos

- Back-end `bendito-delivary-api` com PostgreSQL e as migrations das HU-001 a HU-010 aplicadas. Front-end `bendito-delivary-app` instalado.
- Sessão de administrador válida (HU-013).
- Dias encerrados criados pelas rotas das HU-003, HU-005, HU-007 e HU-008: lançamentos, estornos e fechamento com troco e valor contado.
- Para abrir na planilha: uma planilha em português do Brasil. Para os testes automáticos, o arquivo é lido como texto.
- Cada pedido de merge executa só os cenários que entrega: primeiro pedido, cenários 1 a 6; segundo, 7 a 11; pedido da HU-018, cenário 12; terceiro, 13 a 15.

## Cenário 1: lista do período filtrado

1. Encerre três dias, com datas de início 10/03/2026, 11/03/2026 e 12/03/2026, sendo 10/03 e 11/03 os do exemplo do contrato.
2. Chame `GET /api/v1/dias/encerrados/exportacao?dataInicial=2026-03-10&dataFinal=2026-03-11`.
3. Confira `200`, `Content-Type` `text/csv; charset=UTF-8`, `Content-Disposition` com `caixas-bendito-fogao.csv`, a marca de ordem de bytes, as linhas em `CRLF` e o cabeçalho de doze colunas acentuado.
4. Confira duas linhas, 11/03 antes de 10/03, com os valores do exemplo do contrato, e a linha `Total do período (2 dias);;;;470,00;96,00;30,00;374,00;;;;`.
5. Confira que nenhum dia, lançamento ou fechamento mudou, e que `POST`, `PUT`, `PATCH` e `DELETE` no mesmo caminho são recusados sem `2xx` e sem efeito.

Resultado esperado: só os dias do período, inclusive nas pontas, na ordem do histórico, com o total igual à soma das linhas.

## Cenário 2: todo o histórico e período de um dia

1. Chame a rota sem `dataInicial` e sem `dataFinal` e confira os três dias e `Total do período (3 dias)`.
2. Chame com `dataInicial=2026-03-12&dataFinal=2026-03-12` e confira uma linha e `Total do período (1 dia)`.
3. Abra o arquivo numa planilha em português do Brasil e confira cada valor na sua coluna, os acentos e os valores reconhecidos como números.

Resultado esperado: sem filtro vale todo o histórico, e o singular aparece com um único dia.

## Cenário 3: período sem dias

1. Chame a rota com `dataInicial=2027-01-01&dataFinal=2027-01-31` e confira só o cabeçalho e `Total do período (0 dias);;;;0,00;0,00;0,00;0,00;;;;`.
2. Na tela do histórico, filtre esse período e confira `Exportar CSV` indisponível.

Resultado esperado: a tela não oferece arquivo sem dias, e o servidor responde de forma previsível.

## Cenário 4: período inválido e caminho literal

1. Chame a rota com `dataInicial=2026-13-01`, `dataInicial=2026-02-30` e `dataInicial=01/03/2026` e confira `400` com `[dataInicial] Informe a data inicial no formato AAAA-MM-DD.` em JSON, sem arquivo; repita com `dataFinal` e confira `[dataFinal] Informe a data final no formato AAAA-MM-DD.`.
2. Chame com `dataInicial=2026-03-12&dataFinal=2026-03-10` e confira só o cabeçalho e `Total do período (0 dias)`, como o histórico da HU-009.
3. Confira que `/api/v1/dias/encerrados/exportacao` nunca responde `Dia não encontrado.`.

Resultado esperado: data inválida é recusada sem arquivo, e o período invertido segue o histórico.

## Cenário 5: estornadas e coerência

1. No dia 11/03, confira que a venda de R$ 20,00 em PIX estornada não entra em `Entradas` da linha dele.
2. Para cada dia, compare entradas, despesas, sangrias e resultado com `GET /api/v1/dias/encerrados`, com `GET /api/v1/dias/{diaId}/resumo` e com a lista do histórico da HU-009, e o total com os totais do período da HU-009. Compare troco, esperado, contado e diferença de cada linha com o detalhe do dia na HU-010.
3. Confira que nenhuma coluna traz o valor recebido nem o troco da venda em dinheiro.
4. Dia sem os valores da conferência (só existe antes da HU-008, então é conferido pelos testes do `ExportacaoCsvMapper`, T010 e T023, com os campos nulos): troco, esperado, contado e diferença vazios e `Situação` `Sem conferência`, o texto da tela das HU-009 e HU-010, na linha da lista e no resumo do detalhe.

Resultado esperado: os números do arquivo são os mesmos da tela e do resumo.

## Cenário 6: exportar a lista pela tela

1. No histórico, filtre um período com dias encerrados, pelas datas ou por um atalho, e toque em `Exportar CSV`. Confira o download com o período do filtro.
2. Toque duas vezes rápido e confira um único pedido e o botão indisponível até o fim.
3. Simule falha do servidor e de rede e confira `Não foi possível exportar o CSV.` anunciado, nenhum arquivo e o botão disponível de novo. Toque de novo com o servidor normal e confira que o aviso some e o arquivo baixa.
4. Repita em largura de celular.

Resultado esperado: a tela baixa o arquivo do período exibido e trata a falha sem travar.

## Cenário 7: detalhe completo

1. Chame `GET /api/v1/dias/{diaId}/exportacao` com o dia 11/03 do exemplo do contrato.
2. Confira `Content-Disposition` com `caixa-11-03-2026.csv` e o corpo igual ao do contrato: resumo na ordem, o bloco `Itens vendidos` do pedido 1 e movimentações da mais recente para a mais antiga. O bloco vem da leitura da HU-018 e é conferido no pedido de merge dela (cenário 12 e T027); o teste da T025, do segundo pedido, monta o dia com o pedido 1 lançado como venda sem pedido e confere o exemplo sem o bloco.
3. Confira a venda estornada com `Estornada` e `11/03/2026 às 14:25`, e as válidas com `Válida` e `Estornada em` vazio.
4. Estorne um lançamento depois da meia-noite em outro dia antes de encerrá-lo e confira a data do estorno posterior à data de início.
5. Confira que nada mudou e que os métodos de escrita no caminho são recusados sem efeito.

Resultado esperado: o detalhe traz resumo, itens e movimentações, com o estorno identificado.

## Cenário 8: texto livre

1. Num dia encerrado, tenha descrições `Pedido 1, Ana; sem cebola`, `diz "oi"`, `=SOMA(A1)`, `+5`, `@nome` e vazia.
2. Exporte e confira `"Pedido 1, Ana; sem cebola"`, `"diz ""oi"""`, `"'=SOMA(A1)"`, `"'+5"`, `"'@nome"` e `""`.
3. Abra numa planilha e confira cada texto numa única célula, sem fórmula executada.

Resultado esperado: nenhum texto do operador quebra colunas ou vira fórmula.

## Cenário 9: recusas do detalhe

1. Chame com o `diaId` do dia em andamento e confira `422` com `Este dia ainda não foi encerrado.`.
2. Chame com `999999`, `abc`, `+17`, `-1`, `99999999999999999999` e confira `404` com `Dia não encontrado.`, em JSON.
3. Chame com `017` para o dia `17` encerrado e confira o arquivo do dia `17`.

Resultado esperado: só dia encerrado é exportado, e as recusas nunca viram arquivo nem `500`.

## Cenário 10: dia sem pedidos

1. Exporte o dia 10/03, só com vendas lançadas sem pedido.
2. Confira que, depois da linha vazia do resumo, vem direto o cabeçalho das movimentações.

Resultado esperado: sem bloco de itens vendidos.

## Cenário 11: exportar o detalhe pela tela

1. No histórico, abra o detalhe de 11/03 e toque em `Exportar CSV`. Confira o download `caixa-11-03-2026.csv`.
2. Simule falha e confira o aviso, nenhum arquivo e o botão disponível de novo.
3. Compare cada valor do resumo do arquivo com o que a tela do detalhe mostra.
4. Repita em largura de celular.

Resultado esperado: o arquivo do detalhe confere com a tela.

## Cenário 12: itens vendidos (pedido de merge da HU-018)

1. Num dia com dois pedidos, um deles cancelado, encerre e exporte o detalhe.
2. Confira o bloco `Itens vendidos` entre o resumo e as movimentações, só com os itens do pedido não cancelado, da maior quantidade para a menor e, empatados, por nome.
3. Num dia em que todos os pedidos foram cancelados, confira que não há bloco.

Resultado esperado: a relação do CSV é a mesma da HU-018.

## Cenário 13: impressão da lista

1. No histórico com um período filtrado, toque em `Imprimir`.
2. Na visualização de impressão, confira fundo branco, texto escuro, o título e os totais do período e a lista dos dias, sem cabeçalho do sistema, abas, filtros, atalhos, botões e coluna de ações.
3. Repita em largura de celular.

Resultado esperado: o papel traz só o relatório.

## Cenário 14: impressão do detalhe

1. No detalhe de 11/03, toque em `Imprimir`.
2. Confira que só o detalhe aparece, em fundo branco, sem botões, e que a venda estornada mostra a etiqueta `Estornada` e o texto do estorno, legíveis sem cor.
3. Repita em largura de celular.

Resultado esperado: o detalhe impresso identifica as estornadas por texto.

## Cenário 15: impressão indisponível e volta à tela

1. Filtre um período sem dias e confira `Imprimir` indisponível.
2. Num período com dias, abra a impressão e cancele. Confira a tela como estava, com botões e navegação.

Resultado esperado: a impressão não deixa a tela alterada.
