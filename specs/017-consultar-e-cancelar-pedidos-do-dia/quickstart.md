# Guia Rápido de Validação: Consultar e cancelar pedidos do dia

Roteiro para conferir a funcionalidade de ponta a ponta. Os testes automáticos de cada cenário estão nas tarefas. O contrato está em [contracts/api-pedidos-do-dia-e-cancelamento.md](./contracts/api-pedidos-do-dia-e-cancelamento.md).

## Preparação

- API e app com as HU-001 a HU-007, HU-013, HU-014, HU-015 e HU-016 implementadas, com sessão de administrador.
- Cardápio com `Marmita grande` a R$ 28,00, `Marmita pequena` a R$ 20,00 e `Suco natural` a R$ 8,00, ativos.
- Um dia em andamento sem pedidos.
- Pedidos de merge: o primeiro (API) executa os cenários 9, 10 e 11 e os passos marcados `API` dos cenários 1, 4, 6, 7 e 8. O segundo (app) executa os cenários 1 a 8, 12 e 13 inteiros e o 15. O cenário 14 é executado no pedido de merge do app da HU-021.

## Cenário 1: lista dos pedidos (História 1)

1. Registre o pedido 1 de `Ana` com 2 `Marmita grande` em PIX, o pedido 2 de `Bruno` com 1 `Marmita pequena` em dinheiro com valor exato e o pedido 3 de `Carla` com 1 `Marmita grande` e 1 `Suco natural` em cartão de débito.
2. Na seção `Pedidos de hoje`, confira a ordem `Pedido 3`, `Pedido 2`, `Pedido 1`, e em cada linha o cliente, `hh:mm · 2 itens · Cartão de Débito` no 3, `hh:mm · 1 item · Dinheiro` no 2, `hh:mm · 2 itens · PIX` no 1, e os totais `R$ 36,00`, `R$ 20,00` e `R$ 56,00`.
3. Confira `Reimprimir` e `Cancelar pedido` em cada linha e nenhuma etiqueta `Cancelado`.
4. `API`: `GET /api/v1/dias/{diaId}/pedidos` responde `200` com `estado` `EM_ANDAMENTO`, os três pedidos na ordem, todos os campos do contrato, `cancelado` `false` e `canceladoEm` `null`; dois pedidos com o mesmo `registradoEm` vêm pelo número maior primeiro.

## Cenário 2: lista vazia e atualização (História 1)

1. Num dia sem pedidos, abra a aba `Pedidos`: `Carregando os pedidos do dia.` e depois `Ainda não houve pedidos hoje.`.
2. Registre um pedido: ele aparece no topo da lista sem recarregar a página.
3. Vá à aba de vendas do dia, volte à aba `Pedidos` e confira na rede um novo pedido de lista, sem pedidos periódicos.

## Cenário 3: cancelar um pedido (História 2)

1. Com os pedidos do cenário 1, toque em `Cancelar pedido` no pedido 2: aparecem `Confirmar cancelamento` e `Voltar`, com o foco em `Voltar`.
2. Toque em `Confirmar cancelamento`: a linha mostra `Cancelado`, só com `Reimprimir`, na mesma posição, e o foco está em `Reimprimir` dela.
3. Vá à aba de vendas do dia: `Total de entradas` e `Dinheiro em gaveta` caíram R$ 20,00, e a venda `Pedido 2, Bruno` aparece `Estornada em dd/mm/aaaa às hh:mm`, sem `Estornar`.
4. Volte à aba `Pedidos` e registre um pedido novo: ele recebe o número 4.
5. Os passos 2 e 3 executam também o passo 5 do cenário 10 do guia rápido da spec 006 (o painel volta ao valor anterior depois do cancelamento).

## Cenário 4: desistir e uma confirmação por vez (História 2)

1. Toque em `Cancelar pedido` no pedido 3 e depois em `Voltar`: a confirmação fecha, o foco volta a `Cancelar pedido` e nada foi enviado.
2. Abra a confirmação do pedido 3 e depois a do pedido 1: só a do pedido 1 fica aberta, sem nada enviado.
3. Com a confirmação aberta, vá à aba de vendas do dia e volte: nenhuma confirmação aberta.
4. `API`: nada mudou em `lancamento` depois dos passos 1 a 3.

## Cenário 5: toque duplo (História 2)

1. Toque duas vezes rápido em `Confirmar cancelamento`: um único pedido de cancelamento na rede, e o botão desabilitado até o fim.

## Cenário 6: pedido já cancelado (História 2)

1. Confira que a linha do pedido cancelado não tem `Cancelar pedido` nem `WhatsApp`.
2. Abra a lista em duas abas do navegador, cancele o pedido 3 na primeira e confirme o cancelamento dele na segunda: `Este pedido já foi cancelado.`, a confirmação fecha e a lista mostra o 3 cancelado.
3. `API`: um segundo `POST .../pedidos/{id}/cancelamento` responde `422` `Este pedido já foi cancelado.` e o `estornado_em` não muda.

## Cenário 7: estorno pela listagem cancela o pedido (História 3)

1. Registre um pedido de `Duda`. Na aba de vendas do dia, estorne a venda `Pedido N, Duda`.
2. Volte à aba `Pedidos`: a linha de `Duda` mostra `Cancelado`, só com `Reimprimir`.
3. `API`: a lista traz o pedido com `cancelado` `true` e `canceladoEm` igual ao `estornadoEm` da venda; cancelar esse pedido responde `422` `Este pedido já foi cancelado.`; estornar pela listagem a venda de um pedido cancelado pela lista responde `422` `Esta movimentação já foi estornada.`.

## Cenário 8: dia encerrado com a tela aberta (História 2)

1. Abra a aba `Pedidos` com pedidos e, em outra aba do navegador, feche o caixa.
2. Confirme o cancelamento de um pedido: a mensagem de dia encerrado aparece, a confirmação fecha, a aba passa a mostrar o dia novo, com `Ainda não houve pedidos hoje.`, e o pedido em montagem continua no formulário.
3. `API`: o cancelamento com o `diaId` encerrado responde `422` e não grava nada; `GET` da lista do dia encerrado responde `200` com `estado` `ENCERRADO`.
4. Com a lista do dia encerrado na tela (resposta com `estado` `ENCERRADO`), confira as linhas sem `Cancelar pedido` e a tela sem trocar de dia.

## Cenário 9: recusas da API

1. `API`: `diaId` `abc`, `+17`, `-1`, `99999999999999999999` e inexistente respondem `404` `Dia não encontrado.` na lista e no cancelamento; `017` é o dia `17`.
2. `API`: `pedidoId` `abc`, `+3`, `-1`, `99999999999999999999`, inexistente e de outro dia respondem `404` `Pedido não encontrado.`; zeros à esquerda são aceitos.
3. `API`: pedido de dia encerrado com `pedidoId` inexistente responde a recusa do dia (`422`), pela ordem do contrato.
4. `API`: corpo enviado no cancelamento é ignorado.
5. `API`: `PUT`, `PATCH` e `DELETE` em `/pedidos` e `GET`, `PUT`, `PATCH` e `DELETE` em `/cancelamento` respondem erro, nunca `2xx`, sem gravar nada.
6. `API`: sem sessão, as duas rotas respondem `401` antes de qualquer outra verificação.

## Cenário 10: concorrência

1. `API`: dois cancelamentos simultâneos do mesmo pedido: um `200` e um `422` `Este pedido já foi cancelado.`, um único `estornado_em`.
2. `API`: cancelamento pela lista e estorno pela listagem da mesma venda ao mesmo tempo: um grava e o outro recebe a recusa do próprio caminho.
3. `API`: cancelamento e fechamento do caixa ao mesmo tempo: ou o cancelamento entra antes e o dia fecha sem o valor do pedido, ou é recusado com `422`.

## Cenário 11: totais e registro

1. `API`: depois de cancelar, `GET /api/v1/dias/{diaId}/resumo` soma sem o valor do pedido, e `GET /api/v1/dias/{diaId}/lancamentos` traz a venda com `estornado` `true`.
2. `API`: a resposta de `POST /api/v1/dias/{diaId}/pedidos` traz `cancelado` `false` e `canceladoEm` `null`.
3. `API`: depois de cancelar, `pedido` e `item_pedido` não mudaram.

## Cenário 12: falhas da tela

1. Com a rota da lista fora do ar, abra a aba: `Carregando os pedidos do dia.` e depois só `Não foi possível atualizar os pedidos.` com `Tentar de novo`. Volte a rota e toque em `Tentar de novo`, desabilitado durante o pedido.
2. Com linhas na tela, faça a lista falhar ao registrar um pedido: o aviso aparece e as linhas antigas continuam, sem `Ainda não houve pedidos hoje.`.
3. Com a rota de cancelamento fora do ar, confirme: `Não foi possível cancelar o pedido.`, a confirmação continua aberta com `Confirmar cancelamento` habilitado.
4. Dispare duas listas seguidas e atrase a primeira: a tela mostra a segunda.

## Cenário 13: reimprimir pela lista (História 4)

1. Toque em `Reimprimir` no pedido ativo: a janela do pedido da HU-016 abre com o número, lê o pedido e mostra o cliente, os itens e o total dele. Este cenário é provado pelos testes de reimpressão pela lista da spec 016, condicionados à HU-017, que entram no pedido de merge do app desta história.
2. Toque em `Reimprimir` no pedido cancelado: a janela abre com a marca de cancelado.
3. Feche a janela: o foco volta a `Reimprimir` da linha que a abriu.

## Cenário 14: WhatsApp pela lista (História 4, com a HU-021)

1. No pedido ativo, toque em `WhatsApp`: a janela do pedido abre com as mensagens prontas para o cliente.
2. Confira que o pedido cancelado não tem `WhatsApp`.

## Cenário 15: celular

1. Em largura de celular, repita os cenários 1, 3 e 13 e confira as linhas legíveis, os botões com alvo de toque grande e sem rolagem horizontal.
