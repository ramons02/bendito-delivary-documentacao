# Guia Rápido de Validação: Copiar a comanda em texto

Roteiro para conferir a funcionalidade de ponta a ponta. Os testes automáticos de cada cenário estão nas tarefas.

## Preparação

- API e app com as specs 001 a 017, 020 e 021 implementadas e sessão de administrador (HU-013).
- Cardápio com `Marmita grande` a R$ 28,00 e `Suco natural` a R$ 8,00, ativos.
- Um dia em andamento sem pedidos.
- Navegador com permissão de área de transferência (os testes Playwright a concedem no próprio arquivo).
- Pedido de merge único (app): executa os cenários 1 a 8.

## Cenário 1: copiar a comanda com observação (História 1)

1. Na aba `Pedidos`, registre 2 `Marmita grande` e 1 `Suco natural`, cliente `Maria`, telefone `(91) 98888-7777`, `WhatsApp/Balcão`, `Dinheiro`, valor recebido `R$ 100,00`, observação `sem pimenta`.
2. Na janela `Pedido 1`, seção `WhatsApp`, confira `Copiar comanda em texto` depois de `Copiar mensagem` e toque nele.
3. Confira o botão com `Copiado` e, 2 segundos depois, de volta a `Copiar comanda em texto`, com o foco nele.
4. Cole o texto e confira, linha a linha: `COZINHA, PEDIDO 1`; a data e a hora do registro em `dd/mm/aaaa às hh:mm`, seguidas de `, WhatsApp/Balcão`; `Cliente: Maria`; linha vazia; `2 x Marmita grande`; `1 x Suco natural`; `OBSERVAÇÃO: sem pimenta`.
5. Confira que o texto não tem `R$`, `Total`, `Dinheiro`, `Troco`, o telefone nem `Feito no dia, feito com amor!`.

## Cenário 2: pedido sem observação e com um item (História 1)

1. Registre 1 `Suco natural` para `Ana`, sem telefone, `iFood`, `PIX`, sem observação.
2. Confira a seção `WhatsApp` com o aviso para copiar a mensagem e com `Copiar comanda em texto`.
3. Copie e confira o texto terminando em `1 x Suco natural`, sem linha `OBSERVAÇÃO:` e sem linha vazia no fim, e a segunda linha terminando em `, iFood`.

## Cenário 3: copiar não altera nada (História 1)

1. Anote os totais do painel, as movimentações e a lista de pedidos.
2. Na janela de um pedido, toque em `Copiar comanda em texto` duas vezes seguidas.
3. Confira que nenhuma requisição foi enviada à API pelos toques, que o botão mostra `Copiado` até 2 segundos depois do segundo toque, e que totais, movimentações e lista não mudaram.

## Cenário 4: mesmo texto na reimpressão (História 1)

1. Copie a comanda do pedido 1 logo depois do registro e guarde o texto.
2. Feche a janela, mude o nome de `Marmita grande` no cardápio para `Marmita G`.
3. Na lista `Pedidos de hoje`, toque em `Reimprimir` no pedido 1 e copie a comanda: o texto é igual ao guardado, com `2 x Marmita grande`.
4. Toque em `WhatsApp` na mesma linha: a janela abre e a cópia dá o mesmo texto.

## Cenário 5: pedido cancelado (História 1)

1. Cancele o pedido 2 pela lista.
2. Toque em `Reimprimir` no pedido 2: a janela mostra `Pedido cancelado`, sem seção `WhatsApp` e sem `Copiar comanda em texto`.
3. Numa janela de reimpressão, enquanto aparece `Carregando o pedido.` ou `Não foi possível carregar o pedido.`, confira que não há `Copiar comanda em texto`.

## Cenário 6: janela fechada durante o aviso e celular (História 1)

1. Toque em `Copiar comanda em texto` e feche a janela com `Fechar` antes de 2 segundos. Reabra: o botão mostra `Copiar comanda em texto`.
2. Em largura de celular, repita os cenários 1 e 5: o botão cabe na tela, sem rolagem horizontal.

## Cenário 7: área de transferência indisponível (História 2)

1. Abra o sistema sem área de transferência do navegador (endereço da rede local, sem conexão segura; no teste, `navigator.clipboard` removido).
2. Na janela do pedido 1, toque em `Copiar comanda em texto`: o botão mostra `Copiado`, o texto copiado pelo modo alternativo é o do cenário 1 e o foco continua no botão, dentro da janela.
3. Com a permissão recusada pelo navegador (no teste, `writeText` recusado), repita: o resultado é o mesmo.

## Cenário 8: cópia impossível (História 2)

1. Sem área de transferência e com o modo alternativo falhando (no teste, `execCommand` devolvendo falso), toque em `Copiar comanda em texto`.
2. Confira `Não foi possível copiar` no botão, habilitado, e, 2 segundos depois, de volta a `Copiar comanda em texto`.
3. Toque de novo: o sistema tenta outra vez e mostra `Não foi possível copiar` de novo.
4. Confira que nenhuma requisição foi enviada à API e que nada mudou no caixa.
