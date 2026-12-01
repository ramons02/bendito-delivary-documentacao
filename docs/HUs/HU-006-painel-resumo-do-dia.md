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
* Nas vendas em dinheiro, o painel soma só o valor da venda. O valor recebido do cliente e o troco devolvido não entram em nenhum total.
* Os totais são calculados pelo sistema a partir dos lançamentos do dia, e todos os valores do painel vêm do mesmo instante.
* Se não for possível atualizar os totais, o painel avisa, mantém os últimos valores mostrados e oferece tentar de novo. Ele nunca mostra zeros no lugar de um valor que não conseguiu obter.

## Critérios de aceite
* Dado que estou na tela de vendas do dia, quando olho o painel, então vejo dinheiro em gaveta, recebimentos digitais, total de entradas, despesas, sangrias e resultado do dia.
* Dado que registro uma venda ou uma saída, quando confirmo, então os valores do painel mudam sem recarregar a página.
* Dado que estorno uma movimentação, quando confirmo o estorno, então os valores do painel são recalculados sem ela.
* Dado que o dinheiro em gaveta está negativo, quando olho o painel, então ele aparece em destaque de atenção com a orientação de conferir os lançamentos.
* Dado que o resultado do dia é negativo, quando olho o painel, então ele é exibido com destaque de atenção.
* Dado que registrei uma sangria, quando olho o painel, então ela aparece em sangrias, reduz o dinheiro em gaveta e não altera o resultado.
* Dado que vejo os recebimentos digitais, quando quero detalhe, então consigo ver o total por forma de pagamento.
* Dado que registrei uma venda em dinheiro com valor recebido maior que o valor da venda, quando olho o painel, então o dinheiro em gaveta e o total de entradas aumentaram só pelo valor da venda.
* Dado que a tela do dia estava aberta antes do fechamento do caixa e eu registro um lançamento por ela, quando a recusa aparece, então o painel passa a mostrar os totais do dia em andamento atual.
* Dado que não foi possível atualizar os totais, quando olho o painel, então vejo o aviso e os últimos valores continuam visíveis, com a opção de tentar de novo.

## Fora do escopo desta história
Gráficos e comparações entre dias.
