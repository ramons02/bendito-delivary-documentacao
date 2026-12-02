# Contrato de Tela: WhatsApp do pedido

Esta história não tem contrato de API: nenhuma rota é criada nem chamada. Este contrato descreve as funções puras, os componentes e o comportamento da seção `WhatsApp` na janela do pedido, para o front-end e para os testes.

## Funções puras

`src/utils/whatsapp.js`, com os textos de `src/constants/whatsapp.js`:

- `ETAPAS_WHATSAPP`: `[{ chave: 'recebido', rotulo: 'Pedido recebido' }, { chave: 'entrega', rotulo: 'Saiu para entrega' }, { chave: 'retirada', rotulo: 'Pronto para retirada' }]`, nesta ordem.
- `mensagemPedido(pedido, etapa)`: devolve o texto da etapa, com `\n` entre as linhas, a partir do `PedidoDTO`.
- `formatarTelefone(telefone)`: `(DD) NNNNN-NNNN` com 11 dígitos, `(DD) NNNN-NNNN` com 10, o próprio valor em outro caso.
- `linkWhatsApp(telefone, texto)`: `https://wa.me/55<telefone>?text=<encodeURIComponent(texto)>`; com telefone nulo, `https://wa.me/?text=<...>` (usado pela HU-023).

`src/utils/copiar.js`:

- `copiarTexto(texto, recipiente)`: tenta `navigator.clipboard.writeText` só quando existe; se não existir, for recusado ou lançar, usa o modo alternativo: área de texto `readonly`, fora da vista, dentro de `recipiente` (o elemento da janela; sem ele, `document.body`), com o texto, `select()`, `setSelectionRange(0, texto.length)` e `document.execCommand('copy')`, removendo a área em todo caso e devolvendo o foco ao elemento que o tinha; devolve `true` só com cópia confirmada e `false` em outro caso, nunca lança. É a função de cópia das specs 021, 022 e 023.

## Textos das mensagens

Exemplo com o pedido 4 de `Maria`, 2 `Marmita grande` e 1 `Suco natural`, observação `sem pimenta`, total `R$ 64,00`, em `DINHEIRO`.

`Pedido recebido`:

```text
Olá, Maria! Recebemos o seu pedido 4 no Bendito Fogão.

2 x Marmita grande
1 x Suco natural
Observação: sem pimenta

Total: R$ 64,00
Pagamento: Dinheiro

Feito no dia, feito com amor!
```

Sem observação, a linha `Observação:` some e a linha vazia seguinte continua logo depois do último item.

`Saiu para entrega`:

```text
Olá, Maria! O seu pedido 4 do Bendito Fogão saiu para entrega. Bom apetite!

Feito no dia, feito com amor!
```

`Pronto para retirada`:

```text
Olá, Maria! O seu pedido 4 do Bendito Fogão está pronto para retirada no balcão.

Feito no dia, feito com amor!
```

O total usa o formato de moeda do cupom da spec 016 (`R$ 1.234,56`, com o espaço não separável U+00A0 do `Intl.NumberFormat`, normalizado nos testes). A forma usa o nome mostrado de `constants/venda.js`: `Dinheiro`, `PIX`, `Cartão de Crédito`, `Cartão de Débito`, `Voucher/VR`, `Pago Online no App`. Nenhuma mensagem traz preço de item, valor recebido, troco, canal nem telefone.

## Componentes

- `BotaoCopiar({ texto, rotulo })`: `<button type="button">` com o `rotulo`, a classe `nao-imprimir`, nunca desabilitado. Ao tocar, chama `copiarTexto(texto, recipiente)`, com a janela mais próxima (`closest('[role="dialog"]')`) como `recipiente`, ou nenhum fora de janela; com sucesso, mostra `Copiado` por 2000 ms; com falha, `Não foi possível copiar` por 2000 ms; depois volta ao `rotulo`. Novo toque copia de novo e recomeça os 2000 ms. Mudança de `texto` volta ao `rotulo` na hora e cancela a contagem. Desmontar cancela a contagem. O resultado é anunciado por um elemento `role="status"` visualmente oculto, sem mover o foco, que continua no botão. Alvo de toque grande. É o botão de copiar das specs 021, 022 e 023, com um único comportamento.
- `AvisoWhatsApp({ pedido })`: `section` com o nome acessível `WhatsApp` e o título `WhatsApp`, com a classe `nao-imprimir`, contendo, nesta ordem:
  1. O grupo `Mensagem para o cliente` com três botões de opção (`Pedido recebido`, `Saiu para entrega`, `Pronto para retirada`), `Pedido recebido` escolhida ao montar; Tab entra pela escolhida e as setas movem a escolha.
  2. A prévia, com o texto de `mensagemPedido` e as quebras de linha preservadas, quebrando palavras longas sem rolagem horizontal.
  3. Com `telefone`: `Cliente: <formatarTelefone(telefone)>`. Sem `telefone`: `Este pedido não tem telefone. Copie a mensagem e cole na conversa.`.
  4. As ações: com `telefone`, o link `Abrir no WhatsApp` (`a` com `href` de `linkWhatsApp`, `target="_blank"`, `rel="noopener noreferrer"`, aparência de botão principal); sempre, `BotaoCopiar` com `Copiar mensagem` e o texto da mensagem escolhida. A spec 022 acrescenta aqui, depois de `Copiar mensagem`, o botão dela.
  A seção não chama nenhum serviço e não grava nada em `localStorage`, `sessionStorage` nem em outro lugar.
- `JanelaPedido` (spec 016): com o pedido pronto e `cancelado` falso, mostra a `AvisoWhatsApp` depois da área do modelo (`role="tabpanel"` da spec 020, com o cupom ou a comanda) e antes dos botões da janela. A janela não relê o pedido por causa da seção: o cancelado vale como lido ao abrir. Sem seção enquanto carrega, na falha de leitura, com `Pedido não encontrado.` e com `cancelado` verdadeiro. Nova propriedade `focoInicial`, `padrao` por omissão (foco da spec 016) ou `whatsapp`: com `whatsapp`, ao aparecer o pedido pronto não cancelado, o foco vai para a opção escolhida; com o pedido cancelado, para `Imprimir`; enquanto carrega, em `Fechar`. Os controles da seção entram na circulação do Tab da janela. Ao fechar, o foco volta ao elemento de origem.
- `ListaPedidos` e `PedidosPage` (spec 017): o botão `WhatsApp` em cada linha com `cancelado` falso abre a `JanelaPedido` no modo de leitura, com `diaId`, `pedidoId` e `numero` da linha, o próprio botão como origem e `focoInicial` `whatsapp`.

## Garantias

- Nenhuma ação da seção envia requisição ao servidor.
- Escolher, abrir e copiar não alteram o pedido, a venda ligada, as movimentações nem os totais.
- Nada é gravado sobre a mensagem, nem no servidor nem no navegador.
- A seção não aparece na impressão do cupom nem da comanda.
- O texto aberto no WhatsApp e o texto copiado são iguais à prévia da mensagem escolhida.

## Dependências

- HU-015 (spec 015): `PedidoDTO` com `telefone` só com dígitos.
- HU-016 (spec 016): `JanelaPedido`, modos, `cancelado`, `nomeForma` e o formato de moeda de `utils/cupom.js`, classe `nao-imprimir`.
- HU-017 (spec 017): `ListaPedidos`, `botoesDaLinha` e as tarefas condicionadas do botão `WhatsApp`.
- HU-003: `constants/venda.js`.
- HU-020 (spec 020): posição da seção depois do seletor e da área do modelo.
- HU-022 (spec 022): acrescenta `Copiar comanda em texto` depois de `Copiar mensagem`, com `BotaoCopiar` e `copiarTexto`.
- HU-023 (spec 023): reaproveita `BotaoCopiar`, `copiarTexto` e `linkWhatsApp(null, texto)` fora da janela.
