# Guia Rápido de Validação: Itens vendidos

Roteiro para conferir a funcionalidade de ponta a ponta. Os testes automáticos de cada cenário estão nas tarefas. O contrato está em [contracts/api-itens-vendidos.md](./contracts/api-itens-vendidos.md) e os campos em [data-model.md](./data-model.md).

## Preparação

- API com as migrations até a V13 (nenhuma nova nesta história) e a app com a aba `Pedidos`, com sessão de administrador (HU-013).
- Cardápio com `Marmita grande` a R$ 28,00, `Marmita pequena` a R$ 20,00, `Suco natural` a R$ 8,00 e `Água` a R$ 4,00, ativos.
- Um dia em andamento sem pedidos.
- Pedidos de merge: o primeiro (API) executa os cenários 11, 13 e 14 e os passos marcados `API` dos cenários 1 a 4, 6, 7 e 8, além do cenário 11 da spec 010 (passos de API) e do cenário 12 da spec 011. O segundo (app) executa os cenários 1 a 12 inteiros, com o cenário 15, e os cenários 11 e 12 da spec 010 inteiros.

## Cenário 1: relação com pedidos e venda sem pedido (História 1)

1. Abra a aba `Pedidos` e confira `Itens vendidos hoje` com `Ainda não há itens vendidos.`.
2. Registre o pedido 1 de Ana com 2 `Marmita grande` e 1 `Suco natural`, e o pedido 2 de Bia com 1 `Marmita grande`. Lance na aba de vendas uma venda de R$ 30,00 sem pedido.
3. `API`: `GET /api/v1/dias/{diaId}/itens-vendidos` devolve `Marmita grande` 3 e `"84.00"`, `Suco natural` 1 e `"8.00"`, nessa ordem, e `total` 4 e `"92.00"`.
4. Volte à aba `Pedidos`: a tabela `Item`, `Quantidade`, `Valor` mostra as duas linhas e `Total de itens` com `4` e `R$ 92,00`. A venda de R$ 30,00 não aparece.

Resultado esperado: cada item com a quantidade e o valor somados, sem a venda avulsa.

## Cenário 2: ordem e desempate (História 1)

1. Num dia novo, registre um pedido com 1 `Suco natural` e 1 `Água`, e outro com 2 `Marmita pequena`.
2. `API` e tela: `Marmita pequena` 2 primeiro; depois `Água` e `Suco natural`, ambos com 1, em ordem alfabética.

Resultado esperado: da maior quantidade para a menor e, empatados, pelo nome.

## Cenário 3: preço e nome mudados no cardápio durante o dia (História 1)

1. Registre um pedido com 1 `Marmita grande` a R$ 28,00. Mude o preço no cardápio para R$ 30,00 e registre outro com 1 `Marmita grande`.
2. `API`: `Marmita grande` 2 e `"58.00"`, numa linha só.
3. Renomeie `Suco natural` para `Suco da casa`. Registre um pedido com 1 `Suco da casa`, tendo antes registrado um com 1 `Suco natural`.
4. `API`: duas linhas, `Suco natural` 1 e `Suco da casa` 1.
5. Inative `Marmita grande`: ela continua na relação com o nome gravado.

Resultado esperado: a relação usa o nome e o preço gravados no pedido.

## Cenário 4: dia sem pedidos (História 1)

1. Num dia com só vendas lançadas sem pedido, `API`: `itens` vazia e `total` `0` e `"0.00"`.
2. Na aba `Pedidos`: `Ainda não há itens vendidos.`, sem tabela.
3. `API`: num dia iniciado ontem e ainda em andamento, com um pedido registrado hoje, a relação traz o pedido, porque o dia vale até o fechamento.

## Cenário 5: atualizar ao registrar (História 2)

1. Com a aba `Pedidos` aberta e a relação do cenário 1, registre mais um pedido com 1 `Suco natural`.
2. Sem recarregar a página, a linha `Suco natural` passa a 2 e `R$ 16,00`, e `Total de itens` a `5` e `R$ 100,00`.

## Cenário 6: cancelar pela lista de pedidos (História 2)

1. Na lista de pedidos do dia (HU-017), cancele o pedido 2 de Bia e confirme.
2. Sem recarregar, `Marmita grande` cai para 2 e `R$ 56,00`.
3. `API`: a rota devolve a relação sem os itens do pedido 2.
4. Escolha cancelar outro pedido e desista na confirmação: a relação não muda e não é pedida de novo.

## Cenário 7: estorno pela listagem de movimentações (História 2)

1. Na aba de vendas do dia, estorne a venda `Pedido 1, Ana` (HU-007).
2. `API`: a relação não tem mais os itens do pedido 1.
3. Volte à aba `Pedidos`: a relação mostrada já está sem os itens do pedido 1.

## Cenário 8: todos os pedidos cancelados (História 2)

1. Num dia com um único pedido, cancele-o.
2. `API`: `itens` vazia e `total` zerado. Na tela: `Ainda não há itens vendidos.`.

## Cenário 9: carregamento, falha e respostas fora de ordem (História 2)

1. Com a rota atrasada por interceptação, abra a aba `Pedidos`: `Carregando os itens vendidos.`, sem tabela e sem zeros.
2. Com a rota respondendo `500`, abra a aba: `Não foi possível carregar os itens vendidos.` e `Tentar de novo`. Registre um pedido: o registro funciona. Restaure a rota e toque `Tentar de novo`: o botão fica desabilitado durante o pedido e a tabela aparece.
3. Com a tabela na tela, faça a próxima recarga falhar: a tabela some e a mensagem de falha aparece.
4. Registre dois pedidos seguidos com a primeira resposta da relação atrasada: a tela termina com a relação da segunda resposta.

## Cenário 10: caixa fechado em outra aba (História 2)

1. Com a aba `Pedidos` aberta e pedidos no dia, feche o caixa em outra aba do navegador.
2. Tente registrar um pedido: a recusa de dia encerrado (HU-015) leva a tela ao dia novo, e a seção mostra `Ainda não há itens vendidos.`.

## Cenário 11: rota e recusas (API)

1. Sem sessão: `401`, sem ler nada.
2. `diaId` `abc`, `atual`, `+17`, `-1`, ` 17`, `١٧` e `99999999999999999999`, e um dia inexistente: `404` `Dia não encontrado.`. `017` devolve o dia `17`.
3. Dia encerrado com pedidos: `200` com a relação daquele dia.
4. `POST`, `PUT`, `PATCH` e `DELETE` no caminho: resposta de erro, nunca `2xx`, e nenhuma linha de `dia`, `lancamento`, `pedido` ou `item_pedido` muda.

## Cenário 12: detalhe e CSV do dia encerrado na tela (História 3)

1. Execute os cenários 11 e 12 do guia rápido da spec 010.
2. No detalhe do dia do cenário 11 dela, abra `Exportar CSV` e confira o bloco `Itens vendidos` logo depois do resumo, com as mesmas linhas da seção `Itens vendidos`.

## Cenário 13: CSV do detalhe (História 3, API)

1. Execute o cenário 12 do guia rápido da spec 011.
2. Confira que o dia com todos os pedidos cancelados não tem bloco `Itens vendidos` no CSV.

## Cenário 14: a mesma relação em todos os lugares (História 3, API)

1. Com o dia do cenário 11 da spec 010 encerrado, compare `itens` e `total` da rota com `itensVendidos` e `itensVendidosTotal` do detalhe e com as linhas do bloco `Itens vendidos` do CSV: mesmos nomes, mesma ordem, mesmas quantidades e mesmos valores.
2. Confira `total.valor` igual à soma dos valores das vendas dos pedidos não cancelados.
3. Mude o preço e o nome de `Marmita grande` no cardápio e leia de novo as três: nada mudou.

## Cenário 15: celular (Histórias 1 e 2)

1. Em largura de celular, repita os cenários 1, 5 e 6: a tabela cabe na tela, sem rolagem horizontal da página, e a seção fica depois da lista de pedidos do dia.

## Comandos de referência

Os comandos exatos são os dos repositórios de código, conforme o Artigo XI da constituição. Este guia não substitui a suíte do repositório.
