# Pesquisa e Decisões: Consultar e cancelar pedidos do dia

Fase 0 do plano. Cada decisão resolve uma incógnita do contexto técnico.

## O que marca o pedido como cancelado

- **Decisão**: o cancelado é derivado da venda ligada: `cancelado` é `lancamento.estornado_em IS NOT NULL` e `canceladoEm` é `lancamento.estornado_em`, lidos por junção com `pedido.lancamento_id`. Não há coluna nova nem migration.
- **Justificativa**: o Artigo VIII diz que cancelar é estornar a venda ligada e que estornar pela listagem também cancela. Com uma única fonte, os dois caminhos nunca divergem e o estorno da HU-007 não precisa mudar. A spec 015 já registrou que o cancelado vem de `estornado_em` e que o pedido não copia nada da venda.
- **Alternativas consideradas**: coluna `cancelado_em` no pedido, gravada pelos dois caminhos, que exigiria alterar o `estornar` da HU-007 e abriria a chance de divergência. Exclusão lógica do pedido (`ativo` falso), que tiraria o pedido da lista e contraria a HU.

## Como o cancelamento estorna a venda

- **Decisão**: `PedidoService.cancelar(diaId, pedidoId)` é o ponto de entrada, com `@Transactional`. Confere o formato e a existência do dia, chama a `DiaLancamentoGuard` (trava a linha do dia e confere o dia em andamento), confere o formato do `pedidoId` e lê o pedido no dia com a situação da venda, recusa o já cancelado e então chama `ILancamentoService.estornar(diaId, lancamentoId)` da HU-007, que participa da mesma transação, grava `estornado_em` com o `Clock` do restaurante e devolve a venda estornada. O serviço devolve o pedido lido de novo, já cancelado.
- **Justificativa**: reaproveita a gravação, o relógio e as garantias do estorno, como manda o Artigo VIII ("vale o mesmo comportamento do estorno"). Como a guarda já travou o dia e o pedido foi conferido não cancelado sob essa trava, as recusas internas do `estornar` (movimentação não encontrada e já estornada) não podem ocorrer; se ocorrerem, são erro inesperado e a transação é desfeita. A trava do dia serializa o cancelamento com o estorno pela listagem e com o fechamento, que também a usam.
- **Alternativas consideradas**: gravar `estornado_em` direto pelo repositório do pedido, que duplicaria a regra. Mandar a tela chamar a rota de estorno da HU-007 com o `lancamentoId`, que devolveria mensagens de movimentação numa tela de pedidos e deixaria a tela decidir o que é cancelar.

## Ordem das verificações do cancelamento

- **Decisão**: `401` (HU-013); dia (formato e existência, `404`); guarda (`422`); pedido (formato, existência no dia, `404` `Pedido não encontrado.`); já cancelado (`422` `Este pedido já foi cancelado.`); estorno. Corpo enviado é ignorado.
- **Justificativa**: a mesma ordem do estorno da HU-007 (dia, guarda, item, estado), para que a tela trate as duas rotas do mesmo jeito e para que um pedido de dia encerrado receba sempre a recusa de dia.
- **Alternativas consideradas**: conferir o pedido antes do dia, que daria `404` de pedido para uma tela velha de dia encerrado.

## Leitura da lista

- **Decisão**: `GET /api/v1/dias/{diaId}/pedidos`, no mesmo caminho do registro, por `PedidoService.listar(diaId)`, em transação somente de leitura com `REPEATABLE_READ`, lendo o dia sem trava (`IDiaRepository.buscarPorId` da HU-002). Devolve `{ diaId, estado, itens }`, com cada item no formato do `PedidoDTO` da spec 015 mais `cancelado` e `canceladoEm`, do mais recente para o mais antigo por `registrado_em` e, no mesmo instante, por `numero` decrescente. Dia encerrado responde `200` com `estado` `ENCERRADO`.
- **Justificativa**: segue a listagem da HU-007 (estado e itens do mesmo instante, `404` só para dia inválido ou inexistente) e a ordem do detalhe da HU-010. Os itens do pedido vêm completos para a soma das quantidades da linha; a janela do pedido da HU-016 lê o pedido no servidor ao abrir (spec 016), então não depende do formato desta lista.
- **Alternativas consideradas**: uma lista resumida sem os itens, com um campo de quantidade, que mudaria o `PedidoDTO` só para a lista. Recusar dia encerrado com `422`, que diverge da HU-007 e deixaria a tela velha sem saber o estado.

## O DTO do pedido ganha a situação

- **Decisão**: o `PedidoDTO` da spec 015 ganha, pela spec 016, `cancelado` (booleano) e `canceladoEm` (data e hora com fuso, ou nulo), e aparece em quatro respostas: a leitura de um pedido da spec 016, o registro da spec 015 (sempre `false` e `null`), cada item da lista e o cancelamento (`true` e preenchido). A quantidade de itens da linha é somada na tela a partir de `itens`, da mesma resposta.
- **Justificativa**: um único conjunto de campos para o mesmo fato, em todas as respostas do pedido. A soma das quantidades não é valor em reais e vem dos itens que a mesma resposta traz, então não há duas fontes; o total em reais vem pronto (`total`).
- **Alternativas consideradas**: um campo `quantidadeItens` no DTO, como o detalhe da HU-010, que mudaria de novo a resposta de registro da spec 015 sem ganho.

## Mensagens novas

- **Decisão**: `Pedido não encontrado.` (`PedidoNaoEncontradoException`, subclasse de `EntidadeNaoEncontradaException` no módulo `pedido`, que sobrescreve `getMessage()`, como a lição da HU-014), criada pela spec 016 e reaproveitada aqui, e `Este pedido já foi cancelado.` (`BusinessException`), nova, em `MensagensPedido`, que passa de 14 (depois da spec 016) para 15 constantes. As recusas de dia reaproveitam as constantes da HU-002.
- **Justificativa**: a tela de pedidos fala de pedido. Os códigos `PEDIDO_NAO_ENCONTRADO` e `PEDIDO_JA_CANCELADO` são nomes de especificação e de teste; o corpo não os leva.
- **Alternativas consideradas**: reaproveitar as mensagens do estorno, descartado nas Clarifications.

## Tela da lista

- **Decisão**: componente `ListaPedidos`, montado pela `PedidosPage` da spec 015 abaixo do formulário do pedido. A página guarda a lista, o estado do dia da lista, a numeração das cargas, a linha em confirmação, o envio em andamento e o aviso, com `useReducer`. O `pedidoService` ganha `listar(diaId)` e `cancelar(diaId, pedidoId)`. As funções puras (texto `hh:mm · 1 item · <forma>`, soma das quantidades, quais botões a linha mostra) ficam em `utils/listaPedidos.js`.
- **Justificativa**: Artigo VII e o protótipo, que tem a lista na mesma aba. A página já pede o dia atual, então é ela quem sabe quando o dia muda.
- **Alternativas consideradas**: a lista pedir o dia atual sozinha, que criaria duas recargas do dia na mesma aba.

## Confirmação e foco

- **Decisão**: como o estorno da HU-007, com os textos do protótipo: `Cancelar pedido` abre `Confirmar cancelamento` e `Voltar` na linha, foco em `Voltar`, uma linha por vez; `Voltar` devolve o foco a `Cancelar pedido`; no sucesso, o foco vai para `Reimprimir` da mesma linha, que não muda de lugar.
- **Justificativa**: o protótipo validado usa `Voltar`, que evita dois botões `Cancelar` com sentidos diferentes. Lição da HU-014 sobre onde fica o foco depois da ação.
- **Alternativas consideradas**: `Cancelar` como na HU-007, ambíguo ao lado de `Cancelar pedido`.

## WhatsApp e Reimprimir

- **Decisão**: `Reimprimir` abre a `JanelaPedido` da HU-016 no modo de reimpressão, com `diaId`, `pedidoId` e `numero` da linha; a janela lê o pedido (spec 016). Os testes de tela da reimpressão pela lista são da spec 016, condicionados à HU-017, e entram no pedido de merge do app desta história. O botão `WhatsApp` e os testes dele são tarefas condicionadas à HU-021, de dono único nesta spec, executadas no pedido de merge do app da HU-021.
- **Justificativa**: a janela é da HU-016, que vem antes na ordem de implementação; as mensagens são da HU-021, que vem depois. Lição da HU-006 sobre tarefas condicionadas.
- **Alternativas consideradas**: mostrar `WhatsApp` já, descartado nas Clarifications.

## Estratégia de testes

- **Decisão**: unitários de serviço e de mensagens com JUnit 5 e Mockito; ponta a ponta de API com PostgreSQL real (lista, cancelamento, recusas, estorno pela listagem, concorrência com estorno, com fechamento e entre dois cancelamentos); Vitest para `utils/listaPedidos.js`, `pedidoService` e os componentes; Playwright em computador e em largura de celular.
- **Justificativa**: Artigo XI.
- **Alternativas consideradas**: nenhuma.
