# Pesquisa e Decisões: Copiar a comanda em texto

Fase 0 do plano. Cada decisão resolve uma incógnita do contexto técnico.

## Onde o texto é montado

- **Decisão**: na tela, pela função pura `textoComanda(pedido)` em `src/utils/comandaTexto.js`, a partir do `PedidoDTO` que a `JanelaPedido` já tem (spec 016), formatando o resultado de `montarComanda(pedido)` da spec 020, que usa `dataHoraCupom(registradoEm)` e `nomeCanal(canal)` de `src/utils/cupom.js` (spec 016).
- **Justificativa**: o pedido já está na janela, a cópia não pode mandar requisição (FR-011) e a regra fica testável sem tela. Reaproveitar `montarComanda` mantém uma única fonte do conteúdo da comanda impressa e da comanda em texto (FR-005 da spec 020) e o mesmo `dd/mm/aaaa às hh:mm` do cupom, sem fuso do aparelho.
- **Alternativas consideradas**: uma rota que devolve o texto pronto, que acrescentaria rota, teste de rota protegida e uma requisição a cada toque, sem ganho. Ler o texto do componente da comanda impressa (HU-020), que prenderia o texto ao formato visual.

## Formato do texto

- **Decisão**: linhas separadas por `\n`: `COZINHA, PEDIDO <numero>`; `<dd/mm/aaaa às hh:mm>, <nome do canal>`; `Cliente: <cliente>`; linha vazia; `<quantidade> x <nome>` por item, na ordem de `itens`; `OBSERVAÇÃO: <observacao>` só quando `observacao` não é nula nem vazia. Sem espaço no fim de linha e sem quebra de linha no fim.
- **Justificativa**: é o formato do protótipo validado (`textoComanda`), com a data e a hora completas decididas em 01/12/2026. `\n` simples cola igual no WhatsApp do computador e do celular.
- **Alternativas consideradas**: `\r\n`, que alguns aplicativos mostram com linha a mais. Observação toda em maiúsculas, descartada nas Clarifications.

## Como copiar

- **Decisão**: `copiarTexto(texto, recipiente)` em `src/utils/copiar.js`, da spec 021, dona única, sem mudança nesta história, devolve uma promessa de booleano. Primeiro tenta `navigator.clipboard.writeText(texto)`, se `navigator.clipboard` existe. Se não existe, ou se a promessa é recusada, usa o modo alternativo: cria um `textarea` com o texto, `readonly`, fora da vista (posição fixa e opacidade zero), dentro do `recipiente` (o elemento da janela), seleciona todo o texto com `select()` e `setSelectionRange(0, texto.length)`, chama `document.execCommand('copy')`, remove o campo e devolve o foco ao elemento que o tinha. Devolve `true` só quando um dos dois modos confirma a cópia; exceção vale como falha.
- **Justificativa**: `navigator.clipboard` só existe em contexto seguro (HTTPS ou `localhost`); o sistema aberto pelo endereço da rede local não o tem. O `execCommand('copy')` ainda funciona nos navegadores atuais dentro de um toque do usuário, também sem contexto seguro. O campo dentro da janela evita que a trava de foco da janela (spec 016) o rejeite; `readonly` evita abrir o teclado no celular; `setSelectionRange` é necessário no Safari do iPhone.
- **Alternativas consideradas**: só `navigator.clipboard`, que falharia sempre fora de contexto seguro. Mostrar uma caixa com o texto para copiar à mão, descartada nas Clarifications.

## Aviso no botão

- **Decisão**: o `BotaoCopiar`, da spec 021, dona única, sem mudança nesta história, recebe `texto` e `rotulo`. Ao tocar, chama `copiarTexto` e mostra `Copiado` ou `Não foi possível copiar` no próprio botão por 2000 ms, depois volta ao `rotulo`. Um toque novo cancela o prazo anterior e começa outro. O prazo pendente é cancelado ao desmontar. O resultado é anunciado por um elemento `role="status"` visualmente oculto, como define a spec 021; o botão nunca fica desabilitado.
- **Justificativa**: o protótipo validado mostra o aviso no botão por 2 segundos; o cancelamento do prazo evita que um toque antigo apague o aviso novo e que o componente desmontado receba atualização.
- **Alternativas consideradas**: `aria-live="polite"` no próprio botão, descartada para seguir a dona do componente (spec 021); o `role="status"` visualmente oculto não acrescenta elemento visível à janela validada. Desabilitar durante o aviso, que impediria a nova tentativa do FR-009.

## Pedido cancelado e estados da janela

- **Decisão**: o botão fica dentro da seção `WhatsApp` (`AvisoWhatsApp`, da spec 021), que a janela só mostra com o pedido carregado e não cancelado. Esta história não acrescenta nenhuma condição própria.
- **Justificativa**: segue o protótipo validado e a regra da HU-021; carregando, com falha de leitura ou cancelado, não há seção nem botão.
- **Alternativas consideradas**: botão na barra de ações da janela, também no cancelado, que diverge do protótipo e mandaria à cozinha um pedido cancelado.

## Testes

- **Decisão**: Vitest para `textoComanda` (fuso do processo de teste trocado para conferir que o texto não muda) e para a janela com o botão; `copiarTexto` e `BotaoCopiar` são cobertos pelos testes da spec 021 (`copiar.test.js` e `BotaoCopiar.test.jsx`), conferidos nesta história. Playwright em computador e em largura de celular: `context.grantPermissions(['clipboard-read', 'clipboard-write'])` no próprio arquivo para ler o texto copiado; para a falha, `page.addInitScript` remove `navigator.clipboard` e embrulha `document.execCommand` para registrar o valor do campo selecionado e devolver `true` ou `false`. As requisições da página são registradas para conferir que copiar não chama a API.
- **Justificativa**: cada FR tem prova automática, sem mudar a configuração comum do Playwright, que a HU-021 e a HU-023 também usam.
- **Alternativas consideradas**: conceder a permissão no `playwright.config.js`, arquivo comum às histórias do lote.
