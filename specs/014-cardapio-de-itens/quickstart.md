# Guia de Validação Rápida: Cardápio de itens

Guia para provar, de ponta a ponta, o cadastro, a edição, a inativação e a reativação dos itens do cardápio. O contrato está em [contracts/api-cardapio.md](./contracts/api-cardapio.md) e as regras em [data-model.md](./data-model.md).

## Pré-requisitos

- Back-end `bendito-delivary-api` com PostgreSQL e as migrations até a V12 aplicadas sobre uma base limpa. Front-end `bendito-delivary-app` instalado.
- Sessão de administrador válida (HU-013).
- Cada pedido de merge executa só os cenários que entrega: primeiro pedido, cenários 1 a 6; segundo, 7 e 8; terceiro, 10 e 12; pedido da HU-015, cenários 9 e 11.

## Cenário 1: cadastrar e ver o item

1. Abra a aba Cardápio com a tabela vazia e confira `O cardápio está vazio. Cadastre o primeiro item.`.
2. Informe `Marmita grande` e `28,00` e toque em `Adicionar ao cardápio`.
3. Confira o item na lista com `R$ 28,00`, sem a etiqueta `Inativo`, o formulário limpo e o foco em `Nome do item`.
4. Chame `GET /api/v1/itens-cardapio` e confira o item com `"preco": "28.00"` e `"ativo": true`, e `POST` direto com `{ "nome": "  Suco natural ", "preco": " 8 " }` respondendo `201` com `"nome": "Suco natural"` e `"preco": "8.00"`.

Resultado esperado: o item fica na lista e na relação de itens ativos.

## Cenário 2: recusas de campo

1. Na tela, toque em `Adicionar ao cardápio` com o nome vazio e o preço `0` e confira `Informe o nome do item.` e `Informe um preço maior que zero.` ao mesmo tempo, sem pedido ao servidor.
2. Digite no campo de nome e confira que a mensagem dele some.
3. Chame `POST` com cada corpo e confira `400` com a mensagem: nome ausente, `""` e `"   "` (`[nome] Informe o nome do item.`); 61 caracteres (`[nome] O nome do item deve ter no máximo 60 caracteres.`); 60 caracteres aceitos; preço ausente, `"abc"`, `"1e3"`, `"+5"` e `"5,00"` (`[preco] Informe um preço válido, em reais.`); `"10.555"` (`[preco] Use no máximo duas casas decimais.`); `"0"`, `"0.00"` e `"-5.00"` (`[preco] Informe um preço maior que zero.`); `"100000.00"` (`[preco] O preço deve ser de no máximo R$ 99.999,99.`); `"99999.99"` aceito.
4. Com nome vazio e preço inválido juntos, confira que o servidor devolve só a mensagem do nome.
5. Confira que nenhuma recusa gravou linha.

Resultado esperado: toda recusa indica o campo e não grava nada.

## Cenário 3: nome repetido

1. Com `Marmita grande` cadastrado, tente `  marmita GRANDE ` pela tela e confira `Já existe um item com esse nome.` sem pedido ao servidor.
2. Chame `POST` com `MARMITA GRANDE` e confira `400` com `[nome] Já existe um item com esse nome.`.
3. Dispare dois `POST` simultâneos com `Feijoada` e confira um `201` e um `400` com a mesma mensagem, e uma única linha.
4. Confira que `Água mineral` e `Agua mineral` são aceitos como itens diferentes.

Resultado esperado: o nome é único sem diferenciar maiúsculas de minúsculas, com a mesma mensagem em todos os caminhos.

## Cenário 4: lista, ordem, carregamento e falha

1. Com itens ativos e inativos cadastrados por SQL, abra a aba e confira os ativos primeiro e, em cada grupo, a ordem alfabética do português (`Água mineral` antes de `Bolo`).
2. Com a resposta atrasada por interceptação, confira `Carregando o cardápio...` com papel `status`.
3. Com a leitura falhando, confira `Não foi possível carregar o cardápio.` com papel `alert`, o botão `Tentar de novo`, nenhuma lista antiga e o formulário de item novo disponível; toque em `Tentar de novo` com a rota normal e confira a lista.
4. Com todos os itens inativos, confira a lista com eles e sem a mensagem de cardápio vazio.
5. Saia e volte para a aba depois de cadastrar um item por outra tela e confira o item novo.
6. Preencha o formulário de item novo sem enviar, troque de aba, volte e confira o formulário vazio.

Resultado esperado: a lista é lida a cada abertura da aba, sempre na mesma ordem.

## Cenário 5: permanência e rotas

1. Cadastre dois itens, reinicie o back-end, recarregue a página e confira os dois itens.
2. Chame `GET /api/itens-cardapio` e `PATCH /api/v1/itens-cardapio/{id}/toggle-status` e confira resposta de erro (nunca `2xx`) e nada alterado.
3. Chame `GET /api/v1/itens-cardapio/{id}` com um item inativo e confira `200`; com `999999`, `abc`, `+7`, `-1`, `7a` e `99999999999999999999` confira `404` com `Item do cardápio não encontrado.`; com `007`, o item `7`.
4. Chame a relação com `inativos=talvez` e confira `400` com `[inativos] Informe true ou false.`.
5. Chame `DELETE /api/v1/itens-cardapio/{id}` e confira resposta de erro (nunca `2xx`) e o item intacto.

Resultado esperado: o cardápio fica guardado e o recurso só existe no caminho novo.

## Cenário 6: envio em andamento e falha ao salvar

1. Com a resposta do `POST` atrasada, toque duas vezes em `Adicionar ao cardápio` e confira o botão indisponível e um único pedido.
2. Com o `POST` falhando por rede e depois com `500`, confira `Não foi possível salvar o item. Tente de novo.` com papel `alert`, o que foi digitado mantido e o botão disponível de novo.
3. Com `400` do servidor para nome repetido (item criado por outra tela depois da leitura), confira a mensagem junto do campo de nome.

Resultado esperado: nenhuma gravação duplicada e nenhum dado digitado perdido.

## Cenário 7: editar nome e preço

1. Toque em `Editar` em `Suco natural`, mude para `Suco de cupuaçu` e `9,50`, toque em `Cancelar` e confira o item como estava.
2. Repita e toque em `Salvar`; confira `Suco de cupuaçu` com `R$ 9,50`, a edição fechada e o foco no `Editar` do item.
3. Com a edição aberta num item, toque em `Editar` em outro e confira só a segunda edição aberta e a primeira sem mudança.
4. Edite um item inativo e confira que ele continua inativo, com os valores novos.
5. Renomeie `marmita grande` para `Marmita grande` e confira a gravação aceita.
6. Chame `PUT` com `{ "nome": "Marmita G", "preco": "30.00", "ativo": false }` num item ativo e confira `200` com `ativo` verdadeiro.

Resultado esperado: a edição muda só nome e preço.

## Cenário 8: recusas na edição

1. Na edição, dê a um item o nome de outro e o preço `0` e confira as duas mensagens junto dos campos.
2. Chame `PUT` com o nome de outro item e confira `400` com `[nome] Já existe um item com esse nome.`; com corpo inválido em `id` inexistente, confira `400` (corpo antes do item); com corpo válido em `999999` e em `abc`, confira `404` com `Item do cardápio não encontrado.`.
3. Com o `PUT` respondendo `404` na tela, simulado por interceptação de rota, confira a mensagem, a edição fechada e a lista lida de novo.
4. Com o `PUT` falhando por rede, confira `Não foi possível salvar o item. Tente de novo.` e a edição aberta com o que foi digitado.

Resultado esperado: a ordem das verificações é a do contrato.

## Cenário 9: preço novo e pedidos antigos (pedido de merge da HU-015)

1. Registre um pedido com `Marmita grande` a R$ 28,00.
2. Mude o preço para R$ 30,00.
3. Confira o pedido registrado com R$ 28,00 e o total dele sem mudança, e um pedido novo com R$ 30,00.

Resultado esperado: o preço gravado no pedido não muda (Artigo VIII).

## Cenário 10: inativar e reativar

1. Toque em `Inativar` em `Refrigerante lata` e confira a etiqueta `Inativo`, o botão `Reativar`, o item na lista e fora de `GET /api/v1/itens-cardapio`.
2. Chame `PATCH .../inativar` de novo e confira `200` com `ativo` falso; chame `PATCH .../reativar` duas vezes e confira `200` com `ativo` verdadeiro nas duas.
3. Confira que inativar e reativar não mudaram nome nem preço, e que o nome de um item inativo continua recusado como repetido.
4. Chame `PATCH .../inativar` com `999999` e `abc` e confira `404` com a mensagem fixa.
5. Confira que a tela não tem botão de excluir.

Resultado esperado: a situação é sempre a pedida, sem exclusão.

## Cenário 11: item inativo na montagem de pedidos (pedido de merge da HU-015)

1. Inative `Refrigerante lata` e confira que ele não aparece na montagem de pedidos.
2. Reative e confira que ele volta.
3. Confira que um pedido antigo com `Refrigerante lata` continua mostrando o item depois da inativação.

Resultado esperado: inativar tira o item só dos pedidos novos.

## Cenário 12: falha ao inativar

1. Com o `PATCH` atrasado, confira `Inativar` indisponível e um único pedido em toque duplo.
2. Com o `PATCH` falhando por rede e depois com `500`, confira `Não foi possível alterar a situação do item.` com papel `alert` e o item como estava.
3. Com `404`, confira `Item do cardápio não encontrado.` e a lista lida de novo.

Resultado esperado: a falha não muda o item na tela.
