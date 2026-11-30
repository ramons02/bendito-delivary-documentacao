# HU-020 Comanda da cozinha

## Contexto
Depois de registrar o pedido, o atendente imprime e entrega para a cozinha. A cozinha não precisa de preço, e sim do número do pedido, do que preparar e das observações bem visíveis.

## História
Como responsável pelo caixa, quero imprimir uma comanda para a cozinha, para que o pedido chegue lá sem anotação manual.

## Regras de negócio
* A comanda mostra o número do pedido, a hora, o nome do cliente, o canal, cada item com a quantidade em destaque e a observação em destaque.
* A comanda não mostra preços, total nem forma de pagamento.
* Na pré-visualização do pedido, o atendente escolhe entre o cupom e a comanda.
* Há também a opção de imprimir o cupom e a comanda juntos, cada um em uma folha.
* A impressão sai em fundo claro, sem botões, em largura estreita de cupom.
* Pedido cancelado sai com a marca de cancelado.
* Imprimir não altera o pedido nem o caixa.

## Critérios de aceite
* Dado que estou na pré-visualização do pedido, quando escolho a comanda da cozinha, então vejo número, hora, cliente, canal, itens e observação, sem nenhum valor em reais.
* Dado que estou na comanda, quando escolho Imprimir, então a janela de impressão abre só com a comanda, em fundo claro e sem botões.
* Dado que escolho imprimir o cupom e a comanda, quando a impressão abre, então saem as duas, uma por folha.
* Dado que o pedido tem observação, quando olho a comanda, então a observação aparece em destaque.
* Dado que reimprimo um pedido do dia, quando escolho a comanda, então ela sai igual à original.

## Fora do escopo desta história
Tela de cozinha, envio automático para a impressora da cozinha e controle de status de preparo. A comanda em texto para copiar é tratada na HU-022.
