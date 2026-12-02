# Guia Rápido de Validação: Imprimir e reimprimir pedido

Roteiro para conferir a funcionalidade de ponta a ponta. Os testes automáticos de cada cenário estão nas tarefas.

## Preparação

- API e app com as specs 001 a 015 implementadas e sessão de administrador (HU-013).
- Cardápio com `Marmita grande` a R$ 28,00 e `Suco natural` a R$ 8,00, ativos, e mais 13 itens ativos para o passo 4 do cenário 4.
- Um dia em andamento sem pedidos.
- Pedidos de merge: o primeiro (API) executa os cenários 6, 7 e 8. O segundo (app) executa os cenários 1 a 5 e 10. O cenário 9 e os passos de reimpressão pela lista do cenário 10 são condicionados à HU-017 e rodam no pedido de merge do app dela.

## Cenário 1: cupom ao registrar, em dinheiro com troco (História 1)

1. Na aba `Pedidos`, monte 2 `Marmita grande` e 1 `Suco natural`, cliente `Maria`, `WhatsApp/Balcão`, `Dinheiro`, valor recebido `R$ 100,00`, observação `sem pimenta`, e registre.
2. Confira a janela `Pedido 1` aberta, com o foco em `Imprimir`, e no cupom: `Bendito Fogão`, `Marmitaria delivery`, `Pedido 1` com a data e a hora `dd/mm/aaaa às hh:mm` do registro, `Cliente: Maria`, `2 x Marmita grande` com `R$ 56,00` e `R$ 28,00 cada`, `1 x Suco natural` com `R$ 8,00` e `R$ 8,00 cada`, `Total` `R$ 64,00`, `Canal` `WhatsApp/Balcão`, `Pagamento` `Dinheiro`, `Recebido` `R$ 100,00`, `Troco` `R$ 36,00`, `Observação: sem pimenta` e `Feito no dia, feito com amor!`.
3. Confira que não aparece `Pedido cancelado`, nem o telefone, nem `Pedido 1 registrado.`.

## Cenário 2: cupom sem dinheiro e sem observação (História 1)

1. Registre 1 `Suco natural` para `Ana`, `iFood`, `PIX`, sem observação.
2. Confira `1 x Suco natural`, `R$ 8,00`, `R$ 8,00 cada`, `Pagamento` `PIX`, e a ausência de `Recebido`, `Troco` e `Observação:`.
3. Registre outro em `Dinheiro` com `Valor exato`: `Troco` `R$ 0,00`.

## Cenário 3: fechar a janela (História 1)

1. Com a janela aberta depois do registro, toque fora dela: continua aberta.
2. Toque em `Fechar`: a janela some, o formulário está vazio, a busca vazia, e o foco está em `Registrar pedido`.
3. Registre outro pedido e aperte Esc: a janela fecha do mesmo jeito.
4. Com a janela aberta, aperte Tab várias vezes: o foco não sai da janela.

## Cenário 4: imprimir (História 2)

1. Na janela, toque em `Imprimir`: a janela de impressão do navegador abre (no teste automático, a chamada é registrada).
2. Na visualização de impressão, confira só o cupom, em fundo branco, texto preto, na largura de 80 mm, sem `Imprimir`, `Fechar`, cabeçalho, abas, formulário nem lista de itens do cardápio.
3. Feche a janela de impressão: a pré-visualização continua aberta; toque em `Imprimir` de novo.
4. Registre um pedido com 15 itens diferentes e imprima: na visualização de impressão, todos os itens aparecem, sem corte.

## Cenário 5: imprimir não altera nada (História 2)

1. Anote o painel e as movimentações da aba de vendas do dia.
2. Imprima o mesmo pedido três vezes e volte à aba de vendas: tudo igual.
3. No teste automático, nenhuma requisição de escrita sai da tela durante a impressão.

## Cenário 6: ler um pedido pela API (História 3)

1. `API`: `GET /api/v1/dias/{diaId}/pedidos/{pedidoId}` do pedido do cenário 1 responde `200` com todos os campos da resposta do registro, iguais aos dela, `cancelado` `false` e `canceladoEm` `null`; a resposta `201` do registro também trouxe `cancelado` `false` e `canceladoEm` `null`.
2. `API`: mude o preço de `Marmita grande` para R$ 30,00 e o nome para `Marmita G` no cardápio; a leitura continua com `Marmita grande` e `28.00`.
3. `API`: feche o caixa; a leitura do mesmo pedido continua `200`.
4. `API`: `diaId` com zeros à esquerda é aceito.

## Cenário 7: recusas da leitura (História 3)

1. `API`: sem sessão, `401` antes de qualquer conferência.
2. `API`: `diaId` `abc`, `+17`, `-1` e inexistente respondem `404` `Dia não encontrado.`.
3. `API`: `pedidoId` `abc`, `+3`, `99999999999999999999`, inexistente e de outro dia respondem `404` `Pedido não encontrado.`.
4. `API`: `POST`, `PUT`, `PATCH` e `DELETE` no caminho do pedido respondem erro, nunca `2xx`, e nada muda em `pedido`, `item_pedido` e `lancamento`.

## Cenário 8: pedido cancelado pela API (História 3)

1. `API`: estorne a venda ligada do pedido pela rota de estorno da HU-007.
2. `API`: a leitura do pedido traz `cancelado` `true`, `canceladoEm` igual ao horário do estorno e os demais campos iguais.

## Cenário 9: reimprimir pela lista do dia (História 3) [condicionado HU-017]

1. Com três pedidos no dia, toque em `Reimprimir` no segundo: `Carregando o pedido.` e depois o mesmo cupom do registro, com o foco em `Imprimir`.
2. Imprima e feche: o foco volta ao `Reimprimir` da linha.
3. Cancele o terceiro pela lista e toque em `Reimprimir` nele: o cupom traz `Pedido cancelado` e pode ser impresso.

## Cenário 10: falhas da leitura e celular (Histórias 1 a 3)

1. Vitest: a janela aberta pela reimpressão com a leitura em `500` ou falha de rede mostra `Não foi possível carregar o pedido.` com `Tentar de novo` e `Fechar`; `Tentar de novo` lê de novo e mostra o cupom. Com `404`, `Pedido não encontrado.` só com `Fechar`. Fechada antes da resposta, nada é aplicado.
2. Em largura de celular, repita os cenários 1, 3 e 4: a janela cabe na tela sem rolagem horizontal, rola na vertical, e textos longos quebram dentro do cupom.
3. [condicionado HU-017] Em computador e em celular, com a leitura interceptada para falhar, toque em `Reimprimir`: a mensagem de falha e `Tentar de novo` funcionam.
