# Guia Rápido de Validação: Montar e registrar pedido

Roteiro para conferir a funcionalidade de ponta a ponta. Os testes automáticos de cada cenário estão nas tarefas.

## Preparação

- API com as migrations até a V13 e a app com a aba `Pedidos`, com sessão de administrador (HU-013).
- Cardápio com `Marmita grande` a R$ 28,00, `Marmita pequena` a R$ 20,00, `Suco natural` a R$ 8,00, `Refrigerante lata` a R$ 6,00, `Feijão tropeiro` a R$ 15,00, ativos, e `Prato antigo` inativo.
- Um dia em andamento sem pedidos.
- Pedidos de merge: o primeiro (API) executa os cenários 10 e 15 e os passos marcados `API` dos cenários 4, 5, 6, 7, 11, 12 e 13. O segundo (app) executa os cenários 1 a 17 inteiros.

## Cenário 1: montar o pedido (História 1)

1. Abra a aba `Pedidos` e confira que `Prato antigo` não aparece.
2. Toque duas vezes em `Marmita grande` e uma em `Suco natural`: quantidades 2 e 1, subtotais `R$ 56,00` e `R$ 8,00`, `Total do pedido` `R$ 64,00`.
3. `Aumentar Suco natural`: total `R$ 72,00`. `Diminuir Marmita grande`: total `R$ 44,00`.
4. `Diminuir Suco natural` duas vezes: a linha sai. `Remover Marmita grande`: total `R$ 0,00` e `Toque em um item do cardápio para adicionar.`.

## Cenário 2: sem itens ativos e quantidade máxima (História 1)

1. Com todos os itens inativos, abra a aba e confira `Não há itens ativos. Cadastre itens na aba Cardápio.`.
2. Reative `Refrigerante lata`, volte à aba e confira que ele aparece.
3. Leve a quantidade de `Refrigerante lata` a 999 (pelo teste automático): `Aumentar Refrigerante lata` desabilitado e tocar no item mantém 999.

## Cenário 3: busca (História 5)

1. Digite `REFRIGER`: só `Refrigerante lata`. Digite `feijao`: só `Feijão tropeiro`. Digite `  suco  `: só `Suco natural`.
2. Digite `zzz`: `Nenhum item combina com a busca.`.
3. Com `Marmita grande` no pedido, filtre `suco`: a linha da marmita continua no pedido.

## Cenário 4: registrar em PIX (História 2)

1. Monte 2 `Marmita grande`, cliente `Maria`, `iFood`, `Cartão de Crédito`, e toque em `Registrar pedido`.
2. Confira `Pedido 1 registrado.` e o formulário limpo. Com a HU-016, confira a janela `Pedido 1` aberta e feche-a (spec 016).
3. Vá à aba de vendas do dia: a primeira movimentação tem `Pedido 1, Maria`, `iFood · Cartão de Crédito` e `R$ 56,00`; `Total de entradas` e `Recebimentos digitais` subiram R$ 56,00.
4. `API`: a resposta `201` traz `numero` 1, os itens com `precoUnitario` `"28.00"` e `subtotal` `"56.00"`, `total` `"56.00"`, `valorRecebido` e `troco` nulos; a venda `lancamentoId` tem `origem` `PEDIDO` e `descricao` `Pedido 1, Maria`.

## Cenário 5: registrar em dinheiro com troco (História 2)

1. Monte 2 `Marmita grande` e 1 `Suco natural`, cliente `Paulo`, `WhatsApp/Balcão`, `Dinheiro`.
2. Informe `20` em `Valor recebido do cliente`: `Faltam R$ 44,00 para cobrir a venda.`. Toque em `R$ 100,00`: troco `R$ 36,00`.
3. Registre e confira, na aba de vendas, `Recebido R$ 100,00, troco R$ 36,00` e o dinheiro em gaveta R$ 64,00 maior.
4. Monte outro pedido em dinheiro com `Valor exato` e confira o registro com troco zero.
5. `API`: `valorRecebido` `"100.00"` e `troco` `"36.00"` no pedido e na venda.

## Cenário 6: telefone e observação (História 2)

1. Registre com telefone `(91) 98888-7777` e observação `  sem pimenta  `.
2. Registre outro com telefone em branco e sem observação.
3. `API`: o primeiro tem `telefone` `"91988887777"` e `observacao` `"sem pimenta"`; o segundo tem os dois nulos.

## Cenário 7: preço gravado (História 2)

1. Registre um pedido com `Marmita grande` a R$ 28,00.
2. Na aba `Cardápio`, mude o preço para R$ 30,00 e o nome para `Marmita G`.
3. `API`: a linha do pedido em `item_pedido` continua com `Marmita grande` e `28.00`, e a venda continua com `28.00`.
4. Volte à aba `Pedidos` e confira `Marmita G` a `R$ 30,00`.

## Cenário 8: persistência (História 2)

1. Registre um pedido, recarregue a página e confira a venda na aba de vendas do dia.

## Cenário 9: recusas na tela (História 3)

1. Toque em `Registrar pedido` com o formulário vazio: `Informe o nome do cliente.`, `Adicione ao menos um item ao pedido.`, `Escolha o canal de venda.` e `Escolha a forma de pagamento.` de uma vez.
2. Telefone `(91) 9888-77`: `Informe o telefone com DDD, 10 ou 11 números.`.
3. Dinheiro sem valor recebido: `Informe quanto o cliente entregou, em reais.`. Com valor menor que o total: `O valor recebido é menor que o total do pedido.`.
4. Troque para `PIX`: a calculadora some; volte a `Dinheiro`: o valor recebido está vazio.
5. Em todos os passos, nada aparece nas movimentações e o que foi digitado continua no formulário.

## Cenário 10: recusas da API (História 3)

1. `API`: confira cada mensagem da tabela do contrato com `400`, no formato `[campo] mensagem`, e que nada é gravado em `pedido`, `item_pedido` e `lancamento`.
2. `API`: `itemCardapioId` `"abc"`, `-1`, `+3`, `true` e `99999999999999999999` dão `[itens] Item do cardápio inválido.`; `quantidade` `0`, `1000`, `2.5` e `"x"` dão a mensagem de quantidade; `total` `"0"`, `"10.555"` e `"1e3"` dão `[total] Informe o total do pedido.`, e `"100000.00"` a do teto.
3. `API`: corpo com dois problemas recebe só o primeiro, na ordem do contrato; corpo inválido com `diaId` inexistente responde `400`; `diaId` `abc` com corpo válido responde `404`.
4. `API`: `PUT`, `PATCH` e `DELETE` na rota respondem erro, nunca `2xx`, sem gravar nada. O `GET` na mesma rota lista os pedidos do dia, entregue pela HU-017 (spec 017); antes dela, também responde erro.

## Cenário 11: cardápio mudou durante a montagem (História 3)

1. Monte um pedido com `Suco natural`. Em outra aba, inative `Suco natural`. Registre: `Um item escolhido não está mais disponível no cardápio.` junto dos itens, a linha do suco sai e o suco some da lista.
2. Monte um pedido com `Marmita pequena`. Em outra aba, mude o preço para R$ 22,00. Registre: `O preço de algum item mudou. Confira o total e registre de novo.`, o total passa a `R$ 22,00` e o restante continua. Registre de novo com sucesso.
3. `API`: o primeiro responde `400` e o segundo `422`, sem gravar nada.

## Cenário 12: dia encerrado com a tela aberta (História 3)

1. Monte um pedido na aba `Pedidos`. Em outra aba do navegador, feche o caixa.
2. Registre: a mensagem de dia encerrado aparece, o pedido continua montado, e o próximo envio usa o dia novo e recebe o número 1.
3. `API`: o pedido com o `diaId` encerrado responde `422` e não grava nada.

## Cenário 13: numeração (História 4)

1. Registre pedidos para `Ana`, `Bia` e `Caio`: `Pedido 1 registrado.`, `Pedido 2 registrado.` e `Pedido 3 registrado.`.
2. Feche o caixa, registre um pedido para `Duda`: `Pedido 1 registrado.`.
3. Com a HU-016, os números destes passos aparecem na janela `Pedido N`, fechada antes do registro seguinte (spec 016).
4. `API`: um dia iniciado ontem e ainda em andamento continua a numeração dele.

## Cenário 14: duplo toque e limpar (História 4)

1. Toque duas vezes rápido em `Registrar pedido`: um único pedido e o botão desabilitado até o fim.
2. Monte parte de um pedido, filtre a busca e escolha `Limpar pedido`: tudo vazio, nada registrado.

## Cenário 15: registros simultâneos (História 4)

1. `API`: dispare 10 registros ao mesmo tempo no mesmo dia e confira os números 1 a 10, sem repetição, e 10 vendas de origem `PEDIDO`.
2. `API`: registre um pedido enquanto o caixa é fechado: ou ele entra antes e conta no dia, ou é recusado com `422`.

## Cenário 16: falhas de carregamento e de envio (Histórias 1 e 3)

1. Com a API do cardápio fora do ar, abra a aba: `Carregando os itens do cardápio.` e depois `Não foi possível carregar o cardápio.` com `Tentar de novo`, e `Registrar pedido` desabilitado. Volte a API e toque em `Tentar de novo`.
2. Com a rota de pedidos fora do ar, registre: `Não foi possível registrar o pedido. Tente de novo.` e o pedido continua montado.

## Cenário 17: celular (todas as histórias)

1. Em largura de celular, repita os cenários 1, 4, 5 e 9 e confira que as duas colunas ficam uma sobre a outra, sem rolagem horizontal, com o teclado numérico no valor recebido.
