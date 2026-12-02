# Guia Rápido de Validação: Comanda da cozinha

Roteiro para conferir a funcionalidade de ponta a ponta. Os testes automáticos de cada cenário estão nas tarefas.

## Preparação

- API e app com as specs 001 a 019 implementadas e sessão de administrador (HU-013).
- Cardápio com `Marmita grande` a R$ 28,00 e `Suco natural` a R$ 8,00, ativos, e mais 13 itens ativos para o passo 3 do cenário 5.
- Um dia em andamento sem pedidos.
- Pedido de merge: o único pedido de código (app) executa todos os cenários.

## Cenário 1: ver a comanda (História 1)

1. Na aba `Pedidos`, monte 2 `Marmita grande` e 1 `Suco natural`, cliente `Ana Souza`, telefone `(91) 98888-7777`, `Telefone`, `PIX`, observação `sem pimenta`, e registre.
2. Na janela `Pedido 1`, confira a aba `Cupom` escolhida e o cupom da spec 016.
3. Toque em `Comanda da cozinha`: o cupom some e aparecem `Cozinha`, `Pedido 1`, a data e a hora `dd/mm/aaaa às hh:mm` do registro e o canal `Telefone`, `Cliente: Ana Souza`, `2` e `Marmita grande`, `1` e `Suco natural`, nesta ordem, e o quadro `Observação` com `sem pimenta`.
4. Confira que a comanda não tem `R$`, `PIX`, `Pagamento`, `Total`, o número `98888-7777`, `Bendito Fogão` nem `Feito no dia, feito com amor!`, e que não aparece `Pedido cancelado`.
5. Toque em `Cupom`: o cupom volta e a comanda some.

## Cenário 2: comanda sem observação e em dinheiro (História 1)

1. Registre 12 `Suco natural` para `Bruno`, `iFood`, `Dinheiro`, valor recebido `R$ 100,00`, sem observação.
2. Na comanda: `12` e `Suco natural`, sem o quadro `Observação`, sem `Recebido`, `Troco`, `Dinheiro` nem `R$`.
3. Registre um pedido com cliente de 60 caracteres, item de nome longo e observação de 100 caracteres: na comanda, os textos quebram dentro dela, sem rolagem horizontal.

## Cenário 3: seletor e teclado (História 1)

1. Abra a janela de um pedido: a aba escolhida é `Cupom` e o foco está em `Imprimir`.
2. Com Tab, chegue à aba `Cupom`; aperte a seta para a direita: a aba `Comanda da cozinha` fica escolhida, com o foco, e a comanda aparece. Seta para a esquerda: volta ao cupom. End e Home: comanda e cupom.
3. Aperte Tab várias vezes: o foco passa só pela aba escolhida e por `Fechar`, `Imprimir cupom e comanda` e `Imprimir`, sem sair da janela.
4. Escolha a comanda, feche a janela e abra de novo pelo `Reimprimir` do mesmo pedido: a aba escolhida é `Cupom`.
5. No teste automático, nenhuma requisição sai da tela ao trocar o modelo.

## Cenário 4: imprimir a comanda (História 2)

1. Com a comanda escolhida, toque em `Imprimir`: a janela de impressão do navegador abre (no teste automático, a chamada é registrada com o modo `pedido`).
2. Na visualização de impressão, confira só a comanda, em fundo branco, texto preto, na largura de 80 mm, sem o seletor, sem `Fechar`, `Imprimir cupom e comanda` e `Imprimir`, sem o cupom, o cabeçalho, as abas, o formulário e a lista de pedidos.
3. Feche a janela de impressão: a comanda continua escolhida, com o foco em `Imprimir`.
4. Escolha `Cupom` e imprima: só o cupom, como na spec 016.

## Cenário 5: imprimir o cupom e a comanda (História 3)

1. Com o cupom escolhido, toque em `Imprimir cupom e comanda`: a chamada é registrada com o modo `ambos`.
2. Na visualização de impressão, confira o cupom, depois a comanda, com a quebra de página antes da comanda, e nada mais.
3. Registre um pedido com 15 itens diferentes e imprima os dois: todos os itens aparecem no cupom e na comanda, sem corte.
4. Dispare o `afterprint`: a área volta a mostrar só o cupom, a janela continua aberta e o foco fica em `Imprimir cupom e comanda`.
5. Repita com a comanda escolhida: a impressão traz os dois, o cupom primeiro, e depois do `afterprint` volta a comanda.

## Cenário 6: imprimir não altera nada (Histórias 2 e 3)

1. Anote o painel e as movimentações da aba de vendas do dia.
2. Imprima a comanda e os dois juntos três vezes e volte à aba de vendas: tudo igual.
3. No teste automático, nenhuma requisição sai da tela durante a troca de modelo e as impressões.

## Cenário 7: reimprimir a comanda (História 4)

1. Com três pedidos no dia, guarde o texto da comanda do segundo ao registrar.
2. Mude o nome de `Marmita grande` para `Marmita G` no cardápio.
3. Toque em `Reimprimir` no segundo pedido, escolha `Comanda da cozinha`: o texto é igual ao guardado, com `Marmita grande`.
4. Cancele o terceiro pela lista, reimprima e escolha a comanda: traz `Pedido cancelado`; `Imprimir` e `Imprimir cupom e comanda` continuam disponíveis e o cupom também traz a marca.

## Cenário 8: estados da leitura e celular (Histórias 1 a 4)

1. Vitest: na janela aberta pela reimpressão, enquanto carrega, na falha e no não encontrado, não há seletor, comanda nem `Imprimir cupom e comanda`; depois do sucesso, o seletor aparece com `Cupom` escolhido.
2. Vitest: a data e a hora da comanda vêm do `registradoEm` do pedido, sem depender do relógio nem do fuso do aparelho, então um pedido registrado às 23:50 e reimpresso depois da meia-noite traz a data e a hora do registro.
3. Em largura de celular, repita os cenários 1, 2 (passo 3), 4, 5 e 7: o seletor e os três botões cabem na tela sem rolagem horizontal, e a janela rola na vertical.
