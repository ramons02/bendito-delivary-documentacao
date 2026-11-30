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

## Critérios de aceite
* Dado que estou na tela de vendas do dia, quando informo valor, categoria e origem e confirmo, então a saída aparece na listagem e os totais do painel são atualizados.
* Dado que escolhi Sangria, quando olho a origem, então ela está fixada em Dinheiro da gaveta.
* Dado que a origem é Conta/PIX, quando confirmo, então o dinheiro em gaveta permanece o mesmo.
* Dado que não escolhi categoria, quando tento confirmar, então vejo qual campo falta.

## Fora do escopo desta história
Contas a pagar de longo prazo e folha de pagamento.
