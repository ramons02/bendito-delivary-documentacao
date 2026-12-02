# Pesquisa e Decisões: Avisar o cliente pelo WhatsApp

Fase 0 do plano. Cada decisão resolve uma incógnita do contexto técnico.

## Onde a mensagem é montada

- **Decisão**: na tela, por funções puras em `utils/whatsapp.js` (`mensagemPedido(pedido, etapa)`), a partir do `PedidoDTO` que a `JanelaPedido` já tem: a resposta do registro (spec 015) ou a leitura de um pedido (spec 016). Sem rota nova, sem migration e sem chamada ao servidor em nenhuma ação da seção.
- **Justificativa**: o texto depende só de campos que o `PedidoDTO` já traz (`numero`, `cliente`, `itens`, `observacao`, `total`, `formaPagamento`, `telefone`, `cancelado`). O Artigo VIII exige que as mensagens não alterem o pedido nem o caixa; sem requisição, isso vale por construção. Sem migration.
- **Alternativas consideradas**: rota `GET .../pedidos/{pedidoId}/mensagens` no servidor, descartada nas Clarifications.

## Textos das mensagens

- **Decisão**: os textos de `mensagemPedido` do protótipo validado, transcritos no FR-004 a FR-006 e no contrato de tela, com `\n` como quebra de linha. Total no formato de moeda do cupom da spec 016 (`R$ 1.234,56`, com o espaço não separável do `Intl.NumberFormat`, que os testes normalizam) e forma de pagamento pelo nome mostrado de `constants/venda.js` (`nomeForma` de `utils/cupom.js`).
- **Justificativa**: o protótipo validado vale como resposta do cliente. O mesmo formato de moeda e os mesmos nomes do cupom evitam dois textos para o mesmo valor.
- **Alternativas consideradas**: total com espaço comum, descartado para não ter dois formatadores de moeda.

## Link do WhatsApp

- **Decisão**: `linkWhatsApp(telefone, texto)` devolve `https://wa.me/55<dígitos>?text=<encodeURIComponent(texto)>`; sem telefone, `https://wa.me/?text=<...>` (forma usada pela HU-023, não por esta seção, que não mostra o link sem telefone). O link é um elemento `a` com `target="_blank"` e `rel="noopener noreferrer"`.
- **Justificativa**: o Artigo VIII manda o `55` antes do número e o telefone só com dígitos. `encodeURIComponent` codifica quebras de linha, `&`, `#`, `?`, `+`, `%`, aspas e acentos. `noopener noreferrer` não passa ao WhatsApp a página de origem nem o acesso à janela.
- **Alternativas consideradas**: `api.whatsapp.com/send`, que é o mesmo serviço com outro endereço e não é o que a constituição cita; `window.open` num botão, que o bloqueio de janelas trata pior que um link tocado.

## Cópia para a área de transferência

- **Decisão**: `copiarTexto(texto, recipiente)` em `utils/copiar.js`, que tenta `navigator.clipboard.writeText` e, se falhar ou não existir, usa uma área de texto temporária `readonly` fora da vista, criada dentro de `recipiente` (o elemento da janela; sem ele, `document.body`), `select()`, `setSelectionRange(0, texto.length)` e `document.execCommand('copy')`, removendo a área sempre e devolvendo o foco ao elemento que o tinha; devolve `true` ou `false`, sem lançar. O campo dentro da janela não esbarra na trava de foco da spec 016; fora de janela (aba Cardápio da HU-023), vai para `document.body`. O `BotaoCopiar` mostra `Copiado` ou `Não foi possível copiar` por 2000 ms, recomeça a contagem a cada toque (limpando o temporizador anterior), volta ao rótulo quando o texto muda e limpa o temporizador ao ser desmontado. O resultado é anunciado por um elemento `role="status"` visualmente oculto do próprio botão. O botão passa a `copiarTexto` a janela mais próxima (`closest('[role="dialog"]')`) como `recipiente`.
- **Justificativa**: o protótipo usa a mesma alternativa, útil em navegador sem contexto seguro. Dono único: esta spec, primeira a ser implementada entre as HU-021, HU-022 e HU-023 que copiam texto; as specs 022 e 023 reaproveitam o comportamento sem completá-lo.
- **Alternativas consideradas**: biblioteca de cópia, descartada por ser dependência nova para poucas linhas.

## Grupo de opções da mensagem

- **Decisão**: três `input type="radio"` nativos com o mesmo `name`, cada um com o rótulo visível da mensagem e aparência de pílula, dentro de um `fieldset` com a legenda `Mensagem para o cliente` visualmente oculta. O navegador dá o Tab pela opção escolhida e as setas.
- **Justificativa**: Clarifications (Decidido, confirmado pelo responsável em 02/12/2026). Com rádios nativos, o teclado e o anúncio vêm prontos, e o Playwright encontra cada opção por `getByRole('radio', { name })`, como no protótipo.
- **Alternativas consideradas**: botões com `role="radio"` do protótipo, sem setas.

## Quando a seção aparece e o foco inicial

- **Decisão**: a `JanelaPedido` mostra a `AvisoWhatsApp` quando há pedido pronto e `cancelado` é falso, depois da área do cupom (ou do modelo escolhido, com a spec 020) e antes dos botões, com a classe `nao-imprimir`. Ganha a propriedade `focoInicial`, `padrao` (o da spec 016) ou `whatsapp`; com `whatsapp`, quando o pedido pronto aparece não cancelado, o foco vai para a opção escolhida (`Pedido recebido`); cancelado, para `Imprimir`. A `PedidosPage` passa `whatsapp` quando a janela é aberta pelo botão `WhatsApp` da linha.
- **Justificativa**: Clarifications (Decidido, confirmado pelo responsável em 02/12/2026). Não muda o foco das aberturas pelo registro e por `Reimprimir`.
- **Alternativas consideradas**: rolar até a seção sem mover o foco, que não ajuda quem usa teclado.

## Tarefas condicionadas da spec 017

- **Decisão**: a T035 e a T036 da spec 017 continuam com dono único lá e são executadas por referência aqui (T014 e T015), no pedido de merge do app desta história, com o cenário 14 do guia rápido da spec 017. O teste `ListaPedidos.test.jsx` da spec 017, que confere a falta do botão antes desta história, é ajustado aqui (T016).
- **Justificativa**: lição do lote paralelo das HU-007 a HU-011: a dona continua sendo a spec de origem; a irmã executa por referência sem duplicar.
- **Alternativas consideradas**: criar arquivos de teste próprios para o mesmo cenário, descartado.
