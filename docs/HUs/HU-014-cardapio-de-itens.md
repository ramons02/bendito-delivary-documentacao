# HU-014 Cardápio de itens

## Contexto
Os itens vendidos, como marmitas e bebidas, têm nome e preço que quase nunca mudam. Cadastrá-los uma vez evita digitar valores a cada pedido e reduz erros.

## História
Como responsável pelo caixa, quero cadastrar e manter os itens do cardápio com nome e preço, para montar pedidos rápido sem digitar valores.

## Regras de negócio
* Cada item tem nome e preço.
* O nome é obrigatório e não pode repetir outro item, sem diferenciar maiúsculas de minúsculas.
* O preço é maior que zero.
* É possível editar o nome e o preço de um item.
* Mudar o preço não altera pedidos já emitidos, pois o preço fica gravado no pedido.
* Item não é excluído. Ele pode ser inativado e reativado.
* Item inativo não aparece na montagem de pedidos, mas continua nos pedidos antigos.
* O cardápio fica guardado e permanece ao fechar e reabrir o sistema.

## Critérios de aceite
* Dado que estou na tela do cardápio, quando informo nome e preço válidos e confirmo, então o item aparece na lista e fica disponível para novos pedidos.
* Dado que o nome está vazio ou o preço é zero ou inválido, quando tento salvar, então vejo qual campo precisa de correção e o item não é salvo.
* Dado que já existe um item com o mesmo nome, quando tento salvar outro igual, então vejo uma mensagem de nome já usado.
* Dado que edito o preço de um item, quando salvo, então o novo preço vale para os próximos pedidos e os pedidos já emitidos mantêm o preço antigo.
* Dado que inativo um item, quando monto um pedido, então ele não aparece. Quando reativo, ele volta a aparecer.
* Dado que o cardápio está vazio, quando olho a lista, então vejo uma mensagem pedindo para cadastrar o primeiro item.

## Fora do escopo desta história
Controle de estoque, ficha técnica, fotos, categorias, adicionais e combos. O texto do cardápio para enviar ao cliente é tratado na HU-023.
