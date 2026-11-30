# HU-018 Itens vendidos

## Contexto
No fim do dia, o cliente quer saber o que foi vendido, por exemplo quantas marmitas grandes saíram, sem somar pedido por pedido.

## História
Como responsável pelo caixa, quero ver a relação de itens vendidos no dia, para saber o que mais saiu e conferir o que foi preparado.

## Regras de negócio
* A relação soma, por item, a quantidade e o valor dos pedidos do dia que não foram cancelados.
* Itens são agrupados pelo nome gravado no pedido.
* A ordem é da maior quantidade para a menor.
* Vendas lançadas sem pedido não têm itens e não entram na relação.
* A relação do dia em andamento é atualizada a cada pedido registrado ou cancelado.
* A relação de um dia encerrado fica no detalhe do dia e no CSV do detalhe.

## Critérios de aceite
* Dado que há pedidos no dia, quando olho a relação de itens vendidos, então vejo cada item com a quantidade e o valor somados.
* Dado que registro um pedido, quando confirmo, então a relação é atualizada sem recarregar a página.
* Dado que cancelo um pedido, quando confirmo, então os itens dele saem da relação.
* Dado que não há pedidos no dia, quando olho a relação, então vejo uma mensagem informando que ainda não há itens vendidos.
* Dado que abro o detalhe de um dia encerrado que teve pedidos, quando olho a relação, então vejo os itens vendidos naquele dia.
* Dado que exporto o CSV do detalhe de um dia com pedidos, quando abro o arquivo, então a relação de itens vendidos está no resumo.

## Fora do escopo desta história
Itens vendidos por período, ranking entre dias e custo ou lucro por item.
