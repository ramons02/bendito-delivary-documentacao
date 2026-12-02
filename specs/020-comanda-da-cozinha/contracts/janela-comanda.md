# Contrato: Comanda da cozinha na janela do pedido

Esta história não cria nem muda rota da API. O contrato é o da tela, na `bendito-delivary-app`, sobre a `JanelaPedido` da spec 016. A leitura de um pedido (`GET /api/v1/dias/{diaId}/pedidos/{pedidoId}`) e a resposta do registro seguem as specs 015 e 016 sem mudança.

## Contrato do front-end

- `montarComanda(pedido)`, em `src/utils/comanda.js`, recebe o `PedidoDTO` e devolve `{ numero, dataHora, canal, cliente, itens, observacao, cancelado }`, como no modelo de dados: `dataHora` em `dd/mm/aaaa às hh:mm` por `dataHoraCupom`; `canal` com o nome mostrado por `nomeCanal`; `itens` com `{ quantidade, nome }` na ordem do pedido; `observacao` com o texto ou `null` quando nulo ou vazio; `cancelado` do pedido. Nenhum valor em reais, nem forma de pagamento, nem telefone. É a montagem que a HU-022 usa para o texto.
- `ComandaPedido` recebe `pedido`, chama `montarComanda` e desenha, nesta ordem: `Cozinha`; `Pedido N` em destaque; `Pedido cancelado`, só se `cancelado`; a data e a hora e o nome do canal, na mesma linha; `Cliente: <nome>`; uma linha por item, com a quantidade em destaque e o nome; e, só se `observacao` não for nula, um quadro com o título `Observação` e o texto em destaque. Textos longos quebram dentro da largura.
- Seletor: no estado pronto da `JanelaPedido`, acima do modelo, `role="tablist"` com nome `Modelo de impressão` e as abas `Cupom` e `Comanda da cozinha` (`role="tab"`, `aria-selected`, `aria-controls`). A área do modelo é `role="tabpanel"`, nomeada pela aba escolhida, e desenha só o modelo escolhido: `CupomPedido` (spec 016) ou `ComandaPedido`. Ao abrir a janela, pelo registro ou pela reimpressão, a aba escolhida é `Cupom`. Só a aba escolhida é parada do Tab; setas para a esquerda e para a direita levam o foco à outra aba e a escolhem; Home e End, à primeira e à última. O seletor tem a classe `nao-imprimir`.
- Botões, na ordem: `Fechar`, `Imprimir cupom e comanda` e `Imprimir`, todos com `nao-imprimir`. `Imprimir cupom e comanda` só existe no estado pronto, como `Imprimir`.
- `Imprimir` chama `imprimir('pedido')` (spec 016) e imprime o modelo escolhido. Na mídia de impressão, com a comanda escolhida: só a comanda, fundo branco, texto e bordas pretos, largura de 80 mm, sem o seletor, sem botões, sem a janela em volta, sem cabeçalho, abas, formulário nem lista. Com o cupom escolhido, como na spec 016.
- `Imprimir cupom e comanda` desenha o cupom e a comanda na área do modelo (por `flushSync`), registra uma escuta única de `afterprint` e chama `imprimir('ambos')`. Na mídia de impressão do modo `ambos`: o cupom, uma quebra de página e a comanda, nas mesmas condições do modo `pedido`. No `afterprint`, a área volta a mostrar só o modelo escolhido; a janela do pedido continua aberta.
- Trocar o modelo, `Imprimir` e `Imprimir cupom e comanda` não chamam a API.
- Foco: ao abrir, em `Imprimir` (spec 016). Depois de `Imprimir` ou de `Imprimir cupom e comanda`, no botão tocado. O Tab circula só dentro da janela, passando pela aba escolhida, pelos controles da seção `WhatsApp` da spec 021 (quando ela aparece) e pelos três botões. Esc e `Fechar` seguem a spec 016.
- Estados carregando, falha e não encontrado (spec 016): sem seletor, sem comanda e sem `Imprimir cupom e comanda`.
- A seção `WhatsApp` da spec 021, com `Copiar comanda em texto` da spec 022, fica fora da área do modelo, depois dela e antes dos botões, e não muda com o modelo escolhido.

## Folha de impressão

- Modo `pedido` (spec 016): ganha as regras da comanda no papel (bordas pretas no topo, na lista de itens e no quadro da observação, texto preto).
- Modo `ambos` (novo): as regras do modo `pedido` e `break-before: page` com `page-break-before: always` na comanda. `@page` com margem de 6 mm, como o modo `pedido`.
- `imprimir(modo)` (spec 011) aceita `ambos`; os modos `lista`, `detalhe` e `pedido` não mudam.

## Garantias

- Nenhuma escrita: o pedido, a venda ligada, as movimentações e os totais não mudam.
- A comanda nunca traz `R$`.
- A comanda reimpressa traz os mesmos dados da comanda aberta no registro, salvo `Pedido cancelado` quando o pedido foi cancelado depois.

## Dependências

- HU-016 (spec 016): `JanelaPedido`, `CupomPedido`, `dataHoraCupom`, `nomeCanal`, o estado pronto, o modo `pedido` e a leitura de um pedido com `cancelado`.
- HU-015 (spec 015): o `PedidoDTO`.
- HU-011 (spec 011): `imprimir(modo)` e a folha `impressao.css`.
- HU-017 (spec 017): a `ListaPedidos` com `Reimprimir`.
- HU-022 (spec 022): `textoComanda(pedido)` formata em texto o resultado de `montarComanda(pedido)`.
- HU-003: `constants/venda.js`.
