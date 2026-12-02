# Pesquisa e Decisões: Comanda da cozinha

Fase 0 do plano. Cada decisão resolve uma incógnita do contexto técnico.

## Onde a comanda entra

- **Decisão**: na `JanelaPedido` da spec 016, no estado pronto, com um seletor de abas `Cupom` e `Comanda da cozinha` e um componente novo `ComandaPedido`. A janela abre sempre em `Cupom`. Decidido (confirmado pelo responsável em 02/12/2026).
- **Justificativa**: o protótipo validado põe a comanda na mesma janela do cupom, com o seletor. A spec 016 fez da `JanelaPedido` o ponto de extensão das HU-020 a HU-022. Abrir em `Cupom` mantém o comportamento da HU-016 para quem só quer o cupom.
- **Alternativas consideradas**: uma janela própria da comanda, que duplicaria a leitura do pedido e os botões; lembrar o último modelo escolhido, que faria imprimir a comanda por engano.

## Conteúdo da comanda num único lugar

- **Decisão**: função pura `montarComanda(pedido)` em `src/utils/comanda.js`, que devolve `{ numero, dataHora, canal, cliente, itens, observacao, cancelado }`: `dataHora` por `dataHoraCupom(registradoEm)` da spec 016 (`dd/mm/aaaa às hh:mm`), `canal` por `nomeCanal(canal)` da spec 016, `itens` como `{ quantidade, nome }` na ordem do pedido, `observacao` com o texto do pedido ou `null` quando ele é nulo ou vazio, `cancelado` igual ao do pedido. `ComandaPedido` desenha esse objeto. A HU-022 monta o texto a partir do mesmo objeto.
- **Justificativa**: o FR-005 pede os mesmos dados na comanda impressa e na comanda em texto. Uma única montagem evita que as duas divirjam (por exemplo, no formato da data, como já aconteceu no protótipo, que usa `dataHora` nas duas).
- **Alternativas consideradas**: cada história montar o próprio conteúdo a partir do pedido, que repetiria a regra do que entra e do que fica de fora.

## Data e hora da comanda

- **Decisão**: `dd/mm/aaaa às hh:mm`, recortado do `registradoEm` por `dataHoraCupom`, sem `Date` do aparelho. Decidido (regra do responsável de 01/12/2026: data e hora completas).
- **Justificativa**: a HU-020 pede a hora e a HU-022 a data e a hora; o protótipo validado mostra as duas; o mesmo formato do cupom e da listagem (specs 007, 011 e 016).
- **Alternativas consideradas**: só `hh:mm`, que atende a HU-020 mas faria a comanda impressa e a em texto divergirem; `01/12/2026, 12:35` do protótipo, fora do padrão do projeto.

## Mostrar só o modelo escolhido

- **Decisão**: a área `role="tabpanel"` desenha só o modelo escolhido. Os dois são desenhados juntos apenas durante a impressão conjunta.
- **Justificativa**: o cupom e a comanda repetem textos (`Pedido N`, `Cliente:`, nomes dos itens). Desenhados os dois e escondido um por estilo, como no protótipo, o leitor de tela e as buscas por texto dos testes da spec 016 achariam cada texto duas vezes. Desenhar só o escolhido mantém os testes da spec 016 válidos com o modelo `Cupom`.
- **Alternativas consideradas**: o atributo `hidden` no modelo não escolhido, que ainda deixa os textos no documento para as buscas por texto do Testing Library.

## Imprimir cupom e comanda

- **Decisão**: o botão liga `imprimindoAmbos` com `flushSync`, para que o cupom e a comanda já estejam desenhados, registra uma escuta única de `afterprint` que desliga `imprimindoAmbos`, e chama `imprimir('ambos')`. O modo `ambos` da folha de impressão aplica as regras do modo `pedido` e põe `break-before: page` (e `page-break-before: always`) na comanda. O cupom vem primeiro. Na impressora de rolo, a quebra vira o ponto de corte ou o espaço entre os dois, conforme a impressora (Decidido, confirmado pelo responsável em 02/12/2026).
- **Justificativa**: uma única janela de impressão do navegador, como no protótipo (modo `ambos`); a quebra de página dá uma folha para cada um.
- **Alternativas consideradas**: duas chamadas a `window.print`, que abririam a janela do navegador duas vezes; desligar `imprimindoAmbos` logo depois de `window.print`, que não é garantido em todos os navegadores, porque nem todos esperam o fim da impressão.

## Imprimir o modelo escolhido

- **Decisão**: `Imprimir` continua chamando `imprimir('pedido')` (spec 016). Como só o modelo escolhido está desenhado, o papel traz o cupom ou a comanda. A folha ganha as regras da comanda no papel: bordas pretas, quantidade e nome em destaque, quadro da observação com borda preta.
- **Justificativa**: nenhum modo novo para um comportamento que a área do modelo já resolve; o protótipo também usa `pedido` nos dois casos.
- **Alternativas consideradas**: um modo `comanda` próprio, sem ganho.

## Seletor no teclado

- **Decisão**: `role="tablist"` com o nome `Modelo de impressão`, duas `role="tab"` com `aria-selected` e `aria-controls` para a área do modelo, que é `role="tabpanel"` com `aria-labelledby` da aba escolhida. Só a aba escolhida tem `tabindex="0"`; a outra tem `tabindex="-1"`. Setas para a esquerda e para a direita passam à outra aba, levam o foco a ela e trocam o modelo; Home e End vão à primeira e à última. Decidido (confirmado pelo responsável em 02/12/2026).
- **Justificativa**: padrão de abas com ativação automática, o que o leitor de tela espera de `role="tab"`, que o protótipo já usa.
- **Alternativas consideradas**: cada aba como parada do Tab, sem setas, que foge do padrão.

## Foco

- **Decisão**: o foco inicial continua em `Imprimir` (spec 016). Depois de `Imprimir` ou de `Imprimir cupom e comanda`, fica no botão tocado. Trocar o modelo pelo clique ou pelas setas deixa o foco na aba. O Tab continua preso na janela, passando pela aba escolhida e pelos três botões. Decidido (confirmado pelo responsável em 02/12/2026).
- **Justificativa**: não muda o caminho mais usado (registrar e imprimir o cupom) e segue a spec 016.
- **Alternativas consideradas**: levar o foco a `Imprimir` depois de trocar o modelo, que tiraria o foco do seletor de quem está usando as setas.

## Estratégia de testes

- **Decisão**: Vitest para `montarComanda`, `impressao.js` (modo `ambos`), `ComandaPedido`, o seletor e a impressão conjunta na `JanelaPedido`; Playwright em computador e em largura de celular para ver, imprimir e reimprimir a comanda, com `window.print` substituído por registro e `page.emulateMedia({ media: 'print' })`. Sem teste de API, porque a API não muda.
- **Justificativa**: Artigo XI.
- **Alternativas consideradas**: nenhuma; a janela de impressão do navegador não é automatizável.
