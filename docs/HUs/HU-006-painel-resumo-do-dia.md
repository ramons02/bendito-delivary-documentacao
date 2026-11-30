# HU-006 Painel de resumo do dia

## Contexto
Quem toca o caixa precisa de uma visão imediata de quanto há na gaveta e de como o dia está indo, sem abrir relatório.

## História
Como responsável pelo caixa, quero ver um painel com os totais do dia atualizados em tempo real, para acompanhar o dinheiro da gaveta e o resultado do dia a qualquer momento.

## Regras de negócio
* O painel mostra dinheiro em gaveta, recebimentos digitais, total de entradas, despesas, sangrias e resultado do dia, todos calculados como define o Artigo VIII da constituição.
* O troco que já estava na gaveta antes das vendas só é considerado no fechamento do dia.
* Se o dinheiro em gaveta ficar negativo, o painel destaca o problema e pede para conferir os lançamentos. O lançamento não é bloqueado.
* Movimentações estornadas não entram nos totais.
* O painel também mostra desde que horário o dia está em andamento.

## Critérios de aceite
* Dado que estou na tela de vendas do dia, quando olho o painel, então vejo dinheiro em gaveta, recebimentos digitais, total de entradas, despesas, sangrias e resultado do dia.
* Dado que registro uma venda ou uma saída, quando confirmo, então os valores do painel mudam sem recarregar a página.
* Dado que estorno uma movimentação, quando confirmo o estorno, então os valores do painel são recalculados sem ela.
* Dado que o dinheiro em gaveta está negativo, quando olho o painel, então ele aparece em destaque de atenção com a orientação de conferir os lançamentos.
* Dado que o resultado do dia é negativo, quando olho o painel, então ele é exibido com destaque de atenção.
* Dado que registrei uma sangria, quando olho o painel, então ela aparece em sangrias, reduz o dinheiro em gaveta e não altera o resultado.
* Dado que vejo os recebimentos digitais, quando quero detalhe, então consigo ver o total por forma de pagamento.

## Fora do escopo desta história
Gráficos e comparações entre dias.
