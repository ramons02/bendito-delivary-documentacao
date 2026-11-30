# HU-007 Listar e estornar movimentações

## Contexto
Erros de digitação acontecem no balcão. É preciso achar o lançamento errado e desfazê-lo sem apagar o rastro do que foi feito.

## História
Como responsável pelo caixa, quero ver as movimentações do dia em ordem cronológica e estornar uma que foi lançada por engano, para corrigir o caixa mantendo a auditoria.

## Regras de negócio
* A listagem mostra horário, tipo, descrição, canal ou categoria, forma de pagamento ou origem e valor. Nas vendas em dinheiro com troco, mostra também o valor recebido e o troco devolvido.
* A ordem é da movimentação mais recente para a mais antiga.
* Estornar exige confirmação.
* A movimentação estornada permanece na lista, marcada como estornada, e deixa de somar nos totais.
* O estorno registra a data e a hora em que foi feito, e a listagem mostra essa informação na movimentação estornada.
* Movimentação estornada não pode ser estornada de novo.
* Estorno só é possível no dia em andamento.

## Critérios de aceite
* Dado que há movimentações no dia, quando olho a listagem, então vejo todas em ordem cronológica, com vendas e saídas distinguíveis.
* Dado que não há movimentações, quando olho a listagem, então vejo uma mensagem informando que ainda não houve lançamentos.
* Dado que escolho estornar uma movimentação, quando confirmo, então ela fica marcada como estornada e os totais do painel são recalculados.
* Dado que confirmei um estorno, quando olho a movimentação, então vejo a hora em que o estorno foi feito.
* Dado que escolho estornar, quando cancelo na confirmação, então nada muda.
* Dado que uma movimentação já foi estornada, quando olho a linha, então não há opção de estornar de novo.
* Dado que o estorno de uma saída da gaveta é confirmado, quando o painel é recalculado, então o dinheiro em gaveta volta a incluir aquele valor.

## Fora do escopo desta história
Edição do valor ou dos campos de uma movimentação já lançada.
