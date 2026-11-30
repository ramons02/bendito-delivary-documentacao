# HU-016 Imprimir e reimprimir pedido

## Contexto
Depois de registrar, o pedido precisa sair no papel, para o cliente, para o entregador ou para conferência. Se der problema na impressão, deve ser possível imprimir de novo.

## História
Como responsável pelo caixa, quero imprimir o pedido assim que o registro e reimprimir depois, para ter o comprovante em mãos sem digitar nada de novo.

## Regras de negócio
* Ao registrar um pedido, o sistema mostra a pré-visualização do cupom com as opções Imprimir e Fechar.
* O cupom traz a marca, o número do pedido, a data e a hora, o nome do cliente, cada item com quantidade, preço unitário e subtotal, o total, o canal, a forma de pagamento, o valor recebido e o troco quando for dinheiro, a observação quando houver e o lema da marca.
* A impressão sai em fundo claro, em largura estreita de cupom, sem botões nem elementos de navegação.
* Qualquer pedido do dia pode ser reimpresso. Pedido cancelado sai com a marca de cancelado.
* Imprimir não altera o pedido nem o caixa.

## Critérios de aceite
* Dado que registrei um pedido, quando o registro termina, então vejo a pré-visualização do cupom com os dados do pedido.
* Dado que estou na pré-visualização, quando escolho Imprimir, então a janela de impressão abre só com o cupom, em fundo claro e sem botões.
* Dado que estou na pré-visualização, quando escolho Fechar, então volto à tela de pedidos com o pedido já registrado.
* Dado que o pedido foi pago em dinheiro com troco, quando olho o cupom, então vejo o valor recebido e o troco.
* Dado que há pedidos no dia, quando escolho reimprimir um deles, então vejo o mesmo cupom e posso imprimir de novo.
* Dado que o pedido foi cancelado, quando abro o cupom, então ele traz a marca de cancelado.

## Fora do escopo desta história
Escolha de impressora e impressão automática sem a janela do navegador. O envio de mensagens ao cliente é tratado na HU-021, e o envio automático segue fora do escopo.
