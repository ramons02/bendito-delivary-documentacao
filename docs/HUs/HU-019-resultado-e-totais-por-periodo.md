# HU-019 Resultado do dia e totais por período

## Contexto
O cliente quer saber o que foi investido, o que entrou e se sobrou lucro. A sangria é dinheiro retirado da gaveta, não gasto, então ela não pode reduzir o lucro.

## História
Como responsável pelo caixa, quero ver o resultado do dia e os totais de um período, para saber quanto entrou, quanto foi gasto e quanto sobrou.

## Regras de negócio
* Despesas são as saídas que não são sangria.
* Sangria não entra no resultado.
* Resultado é o total de entradas menos as despesas, como define o Artigo VIII da constituição.
* O resultado não considera o custo de cada item vendido.
* Os totais de um período somam os dias encerrados dentro dele: quantidade de dias, entradas, despesas, sangrias e resultado.
* Estornos e cancelamentos já ficam de fora dos totais de cada dia.

## Critérios de aceite
* Dado que registrei vendas e despesas no dia, quando olho o painel, então o resultado do dia é entradas menos despesas.
* Dado que registrei uma sangria, quando olho o painel, então o resultado não muda.
* Dado que as despesas passam das entradas, quando olho o painel, então o resultado negativo aparece em destaque.
* Dado que estou no histórico, quando filtro um período, então vejo os totais de entradas, despesas, sangrias e resultado só desse período.
* Dado que exporto a lista do histórico, quando abro o arquivo, então há uma linha com o total do período.

## Fora do escopo desta história
Lucro por item, custo de ingredientes e gráficos de evolução.
