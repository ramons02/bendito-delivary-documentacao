# Pesquisa e Decisões: Imprimir e reimprimir pedido

Fase 0 do plano. Cada decisão resolve uma incógnita do contexto técnico.

## Janela no lugar do aviso de registro

- **Decisão**: no sucesso do registro (HU-015), a `PedidosPage` limpa o pedido e a busca e abre a `JanelaPedido` com o `PedidoDTO` da resposta `201`, sem nova leitura. O aviso `Pedido N registrado.` da spec 015 deixa de existir. Decidido (confirmado pelo responsável em 02/12/2026).
- **Justificativa**: o protótipo validado abre o cupom ao registrar e não mostra aviso. A resposta do registro já traz tudo o que o cupom usa (spec 015, pesquisa "Depois do registro"). O número fica no nome acessível da janela e no cupom.
- **Alternativas consideradas**: manter o aviso atrás da janela, que acrescenta à tela um elemento que o protótipo não tem e repete a informação.

## Leitura de um pedido para a reimpressão

- **Decisão**: rota nova `GET /api/v1/dias/{diaId}/pedidos/{pedidoId}`, no `PedidoController` da spec 015, com o `PedidoDTO` acrescido de `cancelado` e `canceladoEm`. A janela lê o pedido ao abrir pela reimpressão. Decidido (confirmado pelo responsável em 02/12/2026).
- **Justificativa**: o cupom precisa dos itens, dos valores da venda ligada e do estado atual. A janela não depende do formato da lista da HU-017 e mostra o estado atual mesmo quando o pedido foi cancelado em outra aba depois da última lista (decisão mantida na integração com a spec 017). O caminho é um sub-recurso do caminho de registro e não colide com a leitura da coleção da HU-017 (`GET /api/v1/dias/{diaId}/pedidos`).
- **Alternativas consideradas**: `GET /api/v1/pedidos/{id}`, sem o dia, que foge do padrão das rotas do dia (`/dias/{diaId}/lancamentos/{lancamentoId}` da HU-007). Usar os dados da lista da HU-017, que prende o cupom ao formato dela.

## Cancelado

- **Decisão**: `cancelado` é `true` quando o `estornado_em` da venda ligada (HU-007, V8) não é nulo. Não há coluna nova nem migration. `cancelado` entra no `PedidoDTO` e aparece em duas respostas: na leitura de um pedido, com o valor real, e na resposta `201` do registro, sempre `false`.
- **Justificativa**: Artigo VIII e spec 015: cancelar o pedido é estornar a venda ligada, e o estorno pela listagem (HU-007) já cancela. Um único lugar para o estado.
- **Alternativas consideradas**: coluna `cancelado_em` no pedido, que criaria dois lugares para o mesmo fato. Um DTO só para a leitura, que duplicaria o mapeamento sem ganho.
- **Dependência**: a HU-017 também precisa do cancelado e do momento dele. O nome `cancelado` (booleano) segue o protótipo; `canceladoEm` é o `estornado_em` da venda ligada, nulo quando não cancelado. Os dois entram aqui e a spec 017 os usa com estes nomes.

## Ordem das verificações e transação da leitura

- **Decisão**: `PedidoService.buscar(diaId, pedidoId)`, ponto de entrada chamado pelo controlador, em transação somente de leitura com `REPEATABLE_READ`, na ordem: `401` pelo filtro da HU-013; formato do `diaId` por `IdRotaFormato` e existência do dia por `IDiaRepository.buscarPorId` sem trava (`404` `Dia não encontrado.`); formato do `pedidoId` por `IdRotaFormato` e o pedido naquele dia por `IPedidoRepository.buscarPorIdNoDia` (`404` `Pedido não encontrado.`); a venda ligada por `ILancamentoRepository.buscarPorIdNoDia` da HU-007; o `PedidoDTO` pelo `PedidoMapper`.
- **Justificativa**: mesmas lições da HU-006 e da HU-007 (leitura no mesmo instante, transação no ponto de entrada, ids como texto) e mesma ordem dia antes de recurso da listagem e do estorno da HU-007. Sem a guarda: a leitura vale para dia encerrado.
- **Alternativas consideradas**: uma única consulta com junção no repositório do pedido, que repetiria o SQL do lançamento no módulo de pedido.

## Mensagem de pedido não encontrado

- **Decisão**: `PedidoNaoEncontradoException`, em `business/pedido`, estende `EntidadeNaoEncontradaException` e sobrescreve `getMessage()` com a constante nova `PEDIDO_NAO_ENCONTRADO` de `MensagensPedido`: `Pedido não encontrado.`. `MensagensPedido` passa de 13 para 14 constantes.
- **Justificativa**: lição da HU-014: a exceção do `core/` só tem o construtor `(entidade, id)`; a subclasse dá a mensagem fixa sem mudar o `core/`.
- **Alternativas consideradas**: a mensagem genérica do `core/`, que não é fixa nem documentável.

## Impressão

- **Decisão**: reaproveitar `imprimir(modo)` de `src/utils/impressao.js` e a folha `src/styles/impressao.css` da spec 011, acrescentando o modo `pedido` (nome do protótipo): só a `JanelaPedido` visível, sem fundo escurecido, sem botões (`.nao-imprimir`), o cupom com largura de 80 mm, fundo branco, texto preto, bordas tracejadas pretas e margem de página de 6 mm. Os modos `lista` e `detalhe` não mudam.
- **Justificativa**: Artigo IX (protótipo validado) e uma única função de imprimir no app, como a spec 011 desenhou.
- **Alternativas consideradas**: abrir uma janela nova do navegador só com o cupom, que muitos navegadores bloqueiam e que duplicaria os estilos.

## Montagem do cupom na tela

- **Decisão**: funções puras em `src/utils/cupom.js`: `dataHoraCupom(registradoEm)` recorta `dd/mm/aaaa às hh:mm` do texto com fuso, sem `Date` do aparelho; `linhasDoCupom(pedido)` devolve, por item, `<quantidade> x <nome>`, o subtotal e `<preço> cada`; `nomeCanal` e `nomeForma` leem `constants/venda.js` (spec 003). Os valores em reais usam a mesma formatação de moeda da listagem da spec 007. `CupomPedido.jsx` só desenha.
- **Justificativa**: lição da HU-007 e da HU-010 (data e hora por recorte, sem fuso do aparelho) e regras testáveis sem tela.
- **Alternativas consideradas**: `toLocaleString`, como o protótipo usava antes de ser alinhado, que muda com o fuso do aparelho e escreve `01/12/2026, 12:35`.

## Janela do pedido

- **Decisão**: `JanelaPedido.jsx` recebe ou `pedido` (registro) ou `diaId`, `pedidoId` e `numero` (reimpressão), mais `onFechar` e a referência do botão de origem. É um `role="dialog"` com `aria-modal="true"` e nome `Pedido N`. Estados: pronto, carregando (`Carregando o pedido.` em `role="status"`), falha (`Não foi possível carregar o pedido.` em `role="alert"` com `Tentar de novo`) e não encontrado (`Pedido não encontrado.` em `role="alert"`). Foco: `Imprimir`, ou `Fechar` sem ele; preso na janela; Esc fecha; ao fechar, volta à origem. Cada leitura leva uma numeração; resposta de leitura antiga ou chegada depois de fechar é descartada.
- **Justificativa**: o padrão da janela do detalhe (spec 010) e as lições da HU-006 (respostas fora de ordem, papéis de acessibilidade).
- **Alternativas consideradas**: dois componentes, um por origem, que duplicariam o cupom e os botões.

## Fronteira com a HU-017 e as HU-020 a HU-022

- **Decisão**: a HU-017 põe o botão `Reimprimir` em cada linha da lista do dia e abre a `JanelaPedido` no modo de leitura. Os testes de tela da reimpressão pela lista são desta história, marcados `[condicionado HU-017]`, e a HU-017 os executa por referência no pedido de merge do app dela. As HU-020, HU-021 e HU-022 acrescentam à mesma janela o seletor e a comanda, o WhatsApp e a cópia da comanda; esta história não os mostra.
- **Justificativa**: lições do lote paralelo (dono único da tarefa condicionada, a irmã executa por referência).
- **Alternativas consideradas**: esta história criar uma lista mínima de pedidos só para reimprimir, que invadiria a HU-017.

## Estratégia de testes

- **Decisão**: JUnit 5 com Mockito no serviço e nas mensagens; ponta a ponta de API com PostgreSQL real via Testcontainers para a leitura, o cancelado e a resposta do registro; Vitest para `cupom.js`, `impressao.js`, `pedidoService`, `CupomPedido`, `JanelaPedido` e o registro na `PedidosPage`; Playwright em computador e em largura de celular, com `window.print` substituído por registro e `page.emulateMedia({ media: 'print' })`, como a spec 011.
- **Justificativa**: Artigo XI.
- **Alternativas consideradas**: nenhuma; a janela de impressão do navegador não é automatizável, e o registro da chamada mais a mídia de impressão a substituem.
