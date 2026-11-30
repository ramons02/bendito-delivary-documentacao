# HU-017 Consultar e cancelar pedidos do dia

## Contexto
Durante o expediente, é preciso achar um pedido, conferir o que foi lançado e desfazer um pedido feito por engano, mantendo o rastro para a auditoria.

## História
Como responsável pelo caixa, quero ver os pedidos do dia e cancelar um que foi lançado por engano, para manter o caixa correto sem perder o registro do que aconteceu.

## Regras de negócio
* A lista mostra número, horário, nome do cliente, total e situação de cada pedido, do mais recente para o mais antigo.
* Cancelar um pedido exige confirmação e funciona como estornar a venda ligada a ele, como define o Artigo VIII da constituição.
* O pedido cancelado permanece na lista, marcado como cancelado, e a venda correspondente deixa de somar nos totais.
* Estornar a venda do pedido pela listagem de movimentações também cancela o pedido.
* Cada pedido tem os botões Reimprimir e WhatsApp, que abrem a janela do pedido. O botão WhatsApp não aparece em pedido cancelado.
* Pedido cancelado não pode ser cancelado de novo.
* Cancelar só é possível no dia em andamento.

## Critérios de aceite
* Dado que há pedidos no dia, quando olho a lista, então vejo todos do mais recente para o mais antigo com número, hora, cliente, total e situação.
* Dado que não há pedidos, quando olho a lista, então vejo uma mensagem informando que ainda não houve pedidos hoje.
* Dado que escolho cancelar um pedido, quando confirmo, então ele fica marcado como cancelado e os totais do painel são recalculados.
* Dado que escolho cancelar, quando desisto na confirmação, então nada muda.
* Dado que estorno a venda de um pedido pelas movimentações, quando confirmo, então o pedido aparece como cancelado.
* Dado que o pedido já está cancelado, quando olho a linha, então não há opção de cancelar de novo nem botão WhatsApp, e só resta Reimprimir.
* Dado que toco em WhatsApp em um pedido ativo, quando a janela abre, então vejo as mensagens prontas para o cliente.

## Fora do escopo desta história
Editar itens de um pedido já registrado e consultar pedidos de dias encerrados.
