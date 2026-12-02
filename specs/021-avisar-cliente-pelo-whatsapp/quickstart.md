# Guia Rápido de Validação: Avisar o cliente pelo WhatsApp

Roteiro para conferir a funcionalidade de ponta a ponta. Os testes automáticos de cada cenário estão nas tarefas. O contrato está em [contracts/tela-whatsapp-do-pedido.md](./contracts/tela-whatsapp-do-pedido.md).

## Preparação

- API e app com as HU-001 a HU-007 e HU-013 a HU-017 implementadas, com sessão de administrador.
- Cardápio com `Marmita grande` a R$ 28,00, `Marmita pequena` a R$ 20,00 e `Suco natural` a R$ 8,00, ativos.
- Um dia em andamento sem pedidos.
- Navegador com permissão de leitura e escrita da área de transferência (nos testes Playwright, concedida ao contexto).
- Pedido de merge: o do app executa os cenários 1 a 9 deste guia e o cenário 14 do guia rápido da spec 017.

## Cenário 1: pedido recebido com telefone (História 1)

1. Na aba `Pedidos`, monte 2 `Marmita grande` e 1 `Suco natural`, cliente `Maria`, telefone `(91) 98888-7777`, `WhatsApp/Balcão`, `Dinheiro`, valor recebido `R$ 100,00`, observação `sem pimenta`, e registre.
2. Na janela `Pedido 1`, confira a seção `WhatsApp` depois do cupom e antes dos botões, com `Pedido recebido` escolhida e a prévia: `Olá, Maria! Recebemos o seu pedido 1 no Bendito Fogão.`, linha vazia, `2 x Marmita grande`, `1 x Suco natural`, `Observação: sem pimenta`, linha vazia, `Total: R$ 64,00`, `Pagamento: Dinheiro`, linha vazia, `Feito no dia, feito com amor!`; sem `Recebido`, sem `Troco`, sem `R$ 28,00` e sem o canal.
3. Confira `Cliente: (91) 98888-7777` e o link `Abrir no WhatsApp` com endereço iniciado por `https://wa.me/5591988887777?text=`, `target="_blank"` e `rel` com `noopener`; o texto decodificado é igual à prévia.
4. Toque em `Abrir no WhatsApp`: abre outra aba com o endereço do link, e a janela do pedido continua aberta.
5. Confira na rede que nenhuma requisição foi feita desde o registro.

## Cenário 2: pedido sem observação, em PIX, com telefone fixo (História 1)

1. Registre 1 `Marmita pequena`, cliente `Bruno`, telefone `(91) 3333-4444`, `Telefone`, `PIX`, sem observação.
2. Confira a prévia com `1 x Marmita pequena`, sem linha `Observação:`, `Total: R$ 20,00` e `Pagamento: PIX`.
3. Confira `Cliente: (91) 3333-4444` e o link iniciado por `https://wa.me/559133334444?text=`.

## Cenário 3: saiu para entrega e pronto para retirada (História 2)

1. Na janela do cenário 1, escolha `Saiu para entrega`: a prévia é `Olá, Maria! O seu pedido 1 do Bendito Fogão saiu para entrega. Bom apetite!`, linha vazia, `Feito no dia, feito com amor!`, sem itens e sem `R$`; o link leva esse texto.
2. Escolha `Pronto para retirada`: a prévia é `Olá, Maria! O seu pedido 1 do Bendito Fogão está pronto para retirada no balcão.`, linha vazia, `Feito no dia, feito com amor!`; o link leva esse texto e continua com `5591988887777`.
3. No teclado, leve o foco à opção escolhida e use as setas: a escolha e a prévia mudam a cada seta.
4. Feche a janela, reabra o pedido pela lista com `Reimprimir`: `Pedido recebido` está escolhida de novo.

## Cenário 4: pedido sem telefone e cópia (História 3)

1. Registre 1 `Suco natural`, cliente `Carla`, sem telefone, `iFood`, `PIX`.
2. Confira na seção `Este pedido não tem telefone. Copie a mensagem e cole na conversa.`, nenhum `Abrir no WhatsApp` e `Copiar mensagem`.
3. Toque em `Copiar mensagem`: o botão mostra `Copiado`, o resultado é anunciado, o foco fica no botão, a área de transferência tem o texto igual à prévia e, depois de dois segundos, o botão volta a `Copiar mensagem`.
4. Toque em `Copiar mensagem`, escolha `Saiu para entrega` antes dos dois segundos: o botão volta a `Copiar mensagem` na hora; toque de novo e confira na área de transferência o texto de saída para entrega.
5. Toque duas vezes seguidas, com um segundo entre elas: `Copiado` fica até dois segundos depois do segundo toque.
6. Com a escrita na área de transferência negada e a alternativa também falhando, toque em `Copiar mensagem`: o botão mostra `Não foi possível copiar` por dois segundos e nada muda.
7. No pedido do cenário 1, confira que `Copiar mensagem` também está presente.

## Cenário 5: nada muda no pedido nem no caixa (História 1)

1. Anote o painel, a listagem de movimentações e o pedido do cenário 1 lido pela API.
2. Na janela dele, troque a mensagem três vezes, copie e toque em `Abrir no WhatsApp`.
3. Confira na rede nenhuma requisição durante o passo 2; o painel, as movimentações e o pedido iguais; e nenhum registro novo em `localStorage` nem em `sessionStorage` com o texto da mensagem.

## Cenário 6: pedido cancelado (História 4)

1. Cancele o pedido 1 pela lista (spec 017) e toque em `Reimprimir` nele: o cupom traz `Pedido cancelado` e não há seção `WhatsApp`, nem `Abrir no WhatsApp`, nem `Copiar mensagem`.
2. Confira que a linha dele não tem `WhatsApp`.
3. Com a janela do pedido 2 aberta, cancele o pedido 2 em outra aba: a seção `WhatsApp` continua na janela aberta até ela ser fechada; reabra pela lista com `Reimprimir` e confira o pedido cancelado, sem a seção.

## Cenário 7: WhatsApp pela lista (História 5)

1. No pedido 3, toque em `WhatsApp` da linha: a janela `Pedido 3` abre, mostra `Carregando o pedido.` com o foco em `Fechar` e, quando o pedido chega, o foco está em `Pedido recebido` da seção.
2. Feche a janela: o foco volta ao `WhatsApp` da linha.
3. Toque em `Reimprimir` no pedido 3: o foco vai para `Imprimir`, como na spec 016.
4. Este cenário executa também o cenário 14 do guia rápido da spec 017.

## Cenário 8: caracteres especiais e textos longos (História 1)

1. Registre 1 `Marmita grande`, cliente `Zé & Cia #1`, telefone `(91) 98888-7777`, observação `100% sem "cebola"? + farofa`.
2. Confira que o texto decodificado do link é igual à prévia, com `Zé & Cia #1` e `100% sem "cebola"? + farofa` inteiros.
3. Registre um pedido com cliente de 60 caracteres e observação de 100: a prévia quebra o texto dentro da seção, sem rolagem horizontal.

## Cenário 9: celular e impressão (Histórias 1 e 3)

1. Em largura de celular, abra a janela do cenário 1: a seção, as três opções, `Abrir no WhatsApp` e `Copiar mensagem` cabem sem rolagem horizontal, com alvos de toque grandes.
2. Escolha `Imprimir` com a mídia de impressão emulada: a seção `WhatsApp` não aparece no papel.
