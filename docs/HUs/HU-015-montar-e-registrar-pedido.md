# HU-015 Montar e registrar pedido

## Contexto
O cliente chega ou liga, diz o que quer, e o atendente precisa registrar o pedido em segundos. Como os itens já estão salvos, basta escolher, informar o nome do cliente e confirmar. Ao registrar, a venda já entra no caixa do dia.

## História
Como responsável pelo caixa, quero montar um pedido escolhendo itens do cardápio e informando o nome do cliente, para registrar rápido e já lançar a venda no caixa.

## Regras de negócio
* Só itens ativos do cardápio podem ser escolhidos.
* O nome do cliente é obrigatório e o pedido precisa de ao menos um item.
* Cada item tem quantidade inteira maior ou igual a 1.
* O total é a soma de preço por quantidade, atualizado a cada mudança.
* O telefone do cliente é opcional. Se informado, precisa ter DDD e 10 ou 11 números, senão o pedido não é registrado e o campo mostra o erro.
* O pedido tem observação opcional, canal de venda e forma de pagamento, como na venda comum.
* Quando o pagamento é em dinheiro, a calculadora de troco aparece, como na venda comum.
* Ao registrar, o pedido recebe o número sequencial do dia e o horário, e o preço de cada item fica gravado nele.
* Ao registrar, o sistema lança no dia uma venda com o valor total, o canal, a forma de pagamento e a descrição com o número do pedido e o nome do cliente.
* A busca por nome ajuda a achar itens quando o cardápio é grande.

## Critérios de aceite
* Dado que estou na tela de pedidos, quando toco em um item do cardápio, então ele entra no pedido com quantidade 1 e o total é atualizado.
* Dado que o item já está no pedido, quando toco nele de novo ou aumento a quantidade, então a quantidade sobe e o total acompanha. Quando diminuo até zero ou removo, ele sai do pedido.
* Dado que informei nome, itens, canal e forma de pagamento, quando registro, então o pedido recebe um número, a venda aparece nas movimentações do dia e os totais do painel são atualizados.
* Dado que falta o nome do cliente, os itens, o canal ou a forma de pagamento, quando tento registrar, então vejo o que falta e nada é registrado.
* Dado que o pagamento é em dinheiro e o valor recebido é menor que o total, quando tento registrar, então vejo que o valor é insuficiente e nada é registrado.
* Dado que informei um telefone com menos de 10 números, quando tento registrar, então vejo que o telefone está incompleto e nada é registrado.
* Dado que deixei o telefone em branco, quando registro, então o pedido é registrado normalmente.
* Dado que registrei o pedido, quando a tela é limpa, então posso montar o próximo, e o número seguinte é o anterior mais 1.
* Dado que começou um novo dia, quando registro o primeiro pedido, então ele recebe o número 1.
* Dado que digito parte do nome de um item na busca, quando olho o cardápio na tela, então vejo só os itens que combinam.

## Fora do escopo desta história
Endereço e taxa de entrega, desconto, pagamento dividido entre formas e importação de pedidos de plataformas.
