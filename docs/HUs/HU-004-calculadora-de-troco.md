# HU-004 Calculadora de troco

## Contexto
Em pedidos pagos em dinheiro, o entregador ou o balcão precisa saber na hora quanto devolver ao cliente.

## História
Como responsável pelo caixa, quero informar quanto o cliente entregou em dinheiro e ver na hora o troco a devolver, para não errar a conta nem atrasar o atendimento.

## Regras de negócio
* A calculadora aparece quando a forma de pagamento é Dinheiro.
* Troco é o valor recebido menos o valor da venda.
* O valor recebido não pode ser menor que o valor da venda.
* Existem atalhos para o valor exato e para notas comuns, para agilizar a digitação.
* O troco não altera o dinheiro em gaveta além da venda: entra o valor da venda, e o troco é a diferença que já foi devolvida.

## Critérios de aceite
* Dado que escolhi Dinheiro e informei o valor da venda, quando informo o valor recebido, então o troco a devolver aparece imediatamente em destaque.
* Dado que o valor recebido é igual ao da venda, quando calculo, então o troco é zero e a tela indica que não há troco.
* Dado que o valor recebido é menor que o da venda, quando tento confirmar, então vejo que o valor é insuficiente e a venda não é registrada.
* Dado que escolhi uma forma de pagamento diferente de Dinheiro, quando olho o formulário, então a calculadora não é exibida.
* Dado que uso um atalho de nota, quando o toco, então o valor recebido é preenchido e o troco é recalculado.

## Fora do escopo desta história
Controle de moedas ou de cédulas disponíveis na gaveta.
