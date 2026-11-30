# HU-010 Consulta detalhada de fechamento

## Contexto
Quando há diferença no caixa de um dia, é preciso abrir aquele dia e ver tudo o que aconteceu nele.

## História
Como responsável pelo caixa, quero abrir um fechamento passado e ver os valores apurados e todas as movimentações, para entender a origem de uma diferença ou conferir um dia.

## Regras de negócio
* O detalhe mostra data, horário de início e de fechamento do dia, troco que estava na gaveta, vendas em dinheiro, recebimentos digitais, total de entradas, despesas, sangrias, resultado do dia, valor esperado, valor contado e diferença.
* O detalhe lista todas as movimentações do dia, inclusive as estornadas, marcadas como tal e com a hora do estorno.
* Quando o dia teve pedidos, o detalhe também mostra a relação de itens vendidos e a lista de pedidos, com os cancelados marcados.
* A consulta é só de leitura.

## Critérios de aceite
* Dado que escolhi um dia do histórico, quando abro o detalhe, então vejo todos os valores apurados e a diferença identificada como sobra, falta ou exato.
* Dado que o dia teve movimentações estornadas, quando olho a listagem do detalhe, então elas aparecem marcadas como estornadas, com a hora do estorno, e fora dos totais.
* Dado que estou no detalhe, quando procuro uma opção de alterar ou estornar, então ela não existe.
* Dado que estou no detalhe, quando fecho a consulta, então volto ao histórico no mesmo ponto.

## Fora do escopo desta história
Reabrir um dia encerrado.
