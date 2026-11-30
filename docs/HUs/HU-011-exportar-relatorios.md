# HU-011 Exportar relatórios

## Contexto
O contador ou o dono pode pedir os números do caixa em planilha ou em papel para conferir fora do sistema.

## História
Como responsável pelo caixa, quero exportar os fechamentos em CSV e imprimir o relatório, para enviar ao contador ou conferir os números fora do sistema.

## Regras de negócio
* O CSV da lista traz, no fim, uma linha com o total do período.
* Há dois níveis de exportação: a lista de dias encerrados do período filtrado e o detalhe de um dia com o resumo e as movimentações.
* O CSV usa ponto e vírgula como separador e abre corretamente em planilhas em português do Brasil.
* Valores monetários no CSV usam vírgula decimal.
* Os cabeçalhos das colunas usam acentuação correta.
* O CSV do detalhe traz primeiro o resumo do dia (data, início, fechamento, troco que estava na gaveta, entradas, despesas, sangrias, resultado do dia, valor esperado, valor contado, diferença e situação) a relação de itens vendidos, quando houver pedidos, e depois as movimentações.
* A impressão sai em fundo claro, sem botões e sem elementos de navegação.
* Movimentações estornadas aparecem identificadas na exportação, com a data e a hora do estorno.

## Critérios de aceite
* Dado que estou no histórico com um período filtrado, quando escolho exportar CSV, então recebo um arquivo com uma linha por dia encerrado do período.
* Dado que estou no detalhe de um dia, quando escolho exportar CSV, então recebo um arquivo com o resumo daquele dia e as suas movimentações.
* Dado que escolho imprimir, quando a impressão é aberta, então o relatório aparece em fundo claro e sem botões.
* Dado que não há dias encerrados no período, quando olho a exportação, então a opção de exportar CSV fica indisponível.
* Dado que o dia tem movimentações estornadas, quando exporto, então elas aparecem com a identificação de estornada e a hora do estorno.

## Fora do escopo desta história
Envio automático por e-mail e exportação em PDF gerado pelo sistema.
