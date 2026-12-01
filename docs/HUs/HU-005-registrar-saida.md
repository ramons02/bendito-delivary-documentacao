# HU-005 Registrar saída

## Contexto
Durante o expediente, sai dinheiro do caixa para pagar motoboy, comprar item de última hora ou aliviar o excesso na gaveta. Cada saída precisa ficar anotada com o motivo e a origem do dinheiro.

## História
Como responsável pelo caixa, quero registrar saídas com categoria e origem do recurso, para que o saldo da gaveta e as despesas do dia sempre reflitam a realidade.

## Regras de negócio
* Categorias: Pagamento de Motoboy, Compra de Insumos, Compra Emergencial, Outras Despesas e Sangria.
* Sangria não é despesa, pois é só retirada de dinheiro da gaveta, e por isso não entra no cálculo do resultado.
* Origem do recurso: Dinheiro da gaveta ou Conta/PIX.
* Sangria sempre tem origem na gaveta.
* Saída com origem na gaveta reduz o dinheiro em gaveta. Saída por Conta/PIX não mexe na gaveta.
* O valor é maior que zero e a descrição é opcional.
* Se a sangria vier sem origem, o sistema a registra como Dinheiro da gaveta. Se vier com Conta/PIX, o sistema a recusa.
* A saída com origem na gaveta é registrada mesmo que o dinheiro em gaveta fique negativo, porque o troco que já estava na gaveta só é informado no fechamento.
* O sistema recusa a saída que traga campos que só valem para venda, como canal de venda, forma de pagamento ou valor recebido.

## Critérios de aceite
* Dado que estou na tela de vendas do dia, quando informo valor, categoria e origem e confirmo, então a saída aparece na listagem e os totais do painel são atualizados.
* Dado que escolhi Sangria, quando olho a origem, então ela está fixada em Dinheiro da gaveta.
* Dado que a origem é Conta/PIX, quando confirmo, então o dinheiro em gaveta permanece o mesmo.
* Dado que não escolhi categoria, quando tento confirmar, então vejo qual campo falta.
* Dado que a categoria não é Sangria e não escolhi a origem, quando tento confirmar, então vejo que falta a origem e a saída não é registrada.
* Dado que informei valor zero ou inválido, quando tento confirmar, então vejo uma mensagem de valor inválido e a saída não é registrada.
* Dado que a sangria chega com origem Conta/PIX, quando o sistema a recebe, então ela é recusada com a origem indicada e nada é registrado.
* Dado que a saída com origem na gaveta é maior que o dinheiro em gaveta, quando confirmo, então a saída é registrada e o dinheiro em gaveta mostra o saldo, mesmo negativo.
* Dado que registrei uma saída, quando o registro termina, então o formulário volta limpo e posso lançar a próxima sem recarregar a tela.

## Fora do escopo desta história
Contas a pagar de longo prazo e folha de pagamento.
