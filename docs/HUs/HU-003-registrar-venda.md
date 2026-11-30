# HU-003 Registrar venda

## Contexto
As vendas chegam por canais diferentes e são pagas de formas diferentes. O registro precisa ser rápido, porque é feito no meio do movimento.

## História
Como responsável pelo caixa, quero registrar uma venda com valor, canal de venda e forma de pagamento, para saber quanto entrou, por onde e como foi pago.

## Regras de negócio
* Canais de venda: WhatsApp/Balcão, Telefone, iFood, App Próprio, Rappi/Outros.
* Formas de pagamento: Dinheiro, PIX, Cartão de Crédito, Cartão de Débito, Voucher/VR, Pago Online no App.
* O valor da venda é maior que zero.
* A venda entra no dia em andamento e recebe horário automático.
* Uma descrição ou identificação do pedido é opcional.
* Venda em dinheiro aumenta o dinheiro em gaveta. As demais formas entram nos recebimentos digitais.

## Critérios de aceite
* Dado que estou na tela de vendas do dia, quando preencho valor, canal e forma de pagamento e confirmo, então a venda aparece no topo da listagem de movimentações e os totais do painel são atualizados na hora.
* Dado que não escolhi canal ou forma de pagamento, quando tento confirmar, então vejo qual campo falta e a venda não é registrada.
* Dado que informei valor zero ou inválido, quando tento confirmar, então vejo uma mensagem de valor inválido.
* Dado que registrei uma venda, quando o formulário é limpo, então estou pronto para lançar a próxima sem recarregar a tela.
* Dado que a venda foi paga em dinheiro, quando confirmo, então o dinheiro em gaveta aumenta no valor da venda.

## Fora do escopo desta história
Cálculo de troco, que é tratado na história própria.
