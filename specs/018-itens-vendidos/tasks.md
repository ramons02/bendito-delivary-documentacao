# Tarefas: Itens vendidos

**Entrada**: Documentos de desenho em `/specs/018-itens-vendidos/`
**Pré-requisitos**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/)
**Dependência de história**: as HU-001 a HU-016 implementadas, com o pedido de merge do app da HU-017. A HU-002 entrega a busca do dia sem bloqueio e `Dia não encontrado.`, a HU-007 o `IdRotaFormato`, `estornado_em` e a rota de estorno, a HU-010 o `DetalheDiaService`, o `DetalheDiaMapper` e a `DetalheFechamento`, a HU-011 o `ExportacaoDiaService` e o `ExportacaoCsvMapper`, a HU-013 a sessão, o `http.js` e o `RotasProtegidasIT`, a HU-015 o pedido, a `PedidosPage` e o `FormPedido`, a HU-016 a propriedade `aoRegistrarPedido` do `FormPedido`, e a HU-017 a lista de pedidos do dia com o cancelamento.

**Testes**: Obrigatórios pelo Artigo XI da constituição, no mesmo pedido de merge do código que cobrem.

**Organização**: as tarefas são agrupadas por história de usuário.

## Formato: `[ID] [P?] [Story] Descrição`

- **[P]**: pode rodar em paralelo, em arquivos diferentes e sem dependência de tarefa incompleta.
- **[Story]**: história de usuário à qual a tarefa pertence: US1, US2 ou US3.
- **Por referência**: tarefa de outra spec, condicionada a esta história, executada aqui sem duplicar. A spec de origem continua dona; os números das tarefas de origem estão no plano.

## Convenções de caminho

- Back-end: `bendito-delivary-api/`, pacote `br.com.beneditofogao`, padrão `core/` mais `business/` do Artigo XII. A relação fica em `business/pedido`.
- Front-end: `bendito-delivary-app/`.

---

## Fase 1: Preparação do back-end

**Meta**: modelo, consulta e mapper da relação, sem rota e sem alterar o `core/`.

- [X] T001 [P] Criar os registros imutáveis `ItemVendido` (`nome`, `quantidade` `int`, `valor` `BigDecimal`) e `RelacaoItensVendidos` (`itens`, `quantidadeTotal` `int`, `valorTotal` `BigDecimal`), em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/pedido/ItemVendido.java` e `RelacaoItensVendidos.java`
- [X] T002 [P] Criar `ItemVendidoDTO` (`nome`, `quantidade`, `valor` como texto decimal), `TotalItensVendidosDTO` (`quantidade`, `valor` como texto decimal) e `ItensVendidosDTO` (`diaId` `Long`, `itens`, `total`), em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/pedido/ItemVendidoDTO.java`, `TotalItensVendidosDTO.java` e `ItensVendidosDTO.java`
- [X] T003 Criar `IItensVendidosRepository` e `ItensVendidosRepositoryImpl` com `listarPorDia(Long diaId)`: a instrução do modelo de dados com `JdbcTemplate`, que soma `quantidade` e `preco_unitario * quantidade` de `item_pedido` agrupados por `nome`, só dos pedidos do dia cuja venda ligada tem `estornado_em IS NULL`, sem ordenar, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/pedido/IItensVendidosRepository.java` e `ItensVendidosRepositoryImpl.java`, dependente de T001
- [X] T004 Criar `ItensVendidosMapper`, que monta o `ItensVendidosDTO` a partir do `diaId` e da `RelacaoItensVendidos`, com os valores em `setScale(2)` e `toPlainString` e o total `0` e `"0.00"` para a relação vazia, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/pedido/ItensVendidosMapper.java`, dependente de T001 e T002

**Checkpoint**: consulta e formatação prontas, sem rota.

---

## Fase 2: História 1 no back-end, ver os itens vendidos do dia (Prioridade: P1)

**Meta**: a rota devolve a relação de qualquer dia, somada, filtrada e ordenada.

**Teste independente**: passos `API` dos cenários 1 a 4 e cenário 11 do guia rápido.

### Testes da História 1 (obrigatórios)

- [X] T005 [P] [US1] Teste unitário de `ItensVendidosService`, com os repositórios simulados: ordem por quantidade decrescente; empate pelo nome sem diferenciar maiúsculas nem acentos (`Água` antes de `Suco natural`, `açaí` antes de `Acerola`) e, persistindo, pelo código do texto; `quantidadeTotal` e `valorTotal` somados com decimais exatos (0,10 vezes 3); relação vazia com `0` e `0.00`; `obterDoDia` com `abc`, `atual`, `+17`, `-1`, espaço nas pontas, dígito de outro alfabeto e número fora do alcance de `Long` recusados com `Dia não encontrado.` sem ler a relação; dia inexistente com a mesma recusa; `017` lendo o dia `17`, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/pedido/ItensVendidosServiceTest.java`
- [X] T006 [P] [US1] Teste unitário de `ItensVendidosMapper`: `diaId`, itens na ordem recebida, `"84.00"`, `"8.00"`, total com duas casas e relação vazia com `0` e `"0.00"`, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/pedido/ItensVendidosMapperTest.java`
- [X] T007 [P] [US1] Teste de ponta a ponta de API com PostgreSQL real dos passos `API` dos cenários 1 a 4 e do cenário 11 do guia rápido, com pedidos registrados pela rota da HU-015: soma por nome, venda sem pedido fora, ordem e desempate, preço mudado no cardápio numa linha só com o valor dos preços gravados, item renomeado em duas linhas, item inativado mantido, dia sem pedidos vazio e zerado, dia iniciado ontem e ainda em andamento com a relação dos pedidos dele, `404` `Dia não encontrado.` para `abc`, `atual`, `+17`, `-1`, ` 17`, dígito de outro alfabeto, `99999999999999999999` e dia inexistente, `017` igual a `17`, dia encerrado com `200`, e `POST`, `PUT`, `PATCH` e `DELETE` recusados sem `2xx` e sem mudar `dia`, `lancamento`, `pedido` nem `item_pedido`, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/pedido/ItensVendidosControllerIT.java`

### Implementação da História 1

- [X] T008 [US1] Criar `IItensVendidosService` e `ItensVendidosService` com `listarPorDia(Long diaId)` (lê pelo repositório, ordena por quantidade decrescente, `Collator` do português do Brasil de força `PRIMARY` e `String.compareTo`, e soma o total) e `obterDoDia(String diaId)` (confere pelo `IdRotaFormato` da HU-007, lê o dia pela busca sem bloqueio `IDiaRepository.buscarPorId` da HU-002, lança `EntidadeNaoEncontradaException` com `Dia não encontrado.` e devolve `listarPorDia`), os dois com `@Transactional(readOnly = true, isolation = REPEATABLE_READ)`, dependências injetadas por construtor, sem gravar nada, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/pedido/IItensVendidosService.java` e `ItensVendidosService.java`, dependente de T003
- [X] T009 [US1] Criar `ItensVendidosController`, sem herdar do `GenericController`, com só o `GET /api/v1/dias/{diaId}/itens-vendidos`, o `diaId` como `String`, resposta `200` com o `ItensVendidosDTO` direto, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/pedido/ItensVendidosController.java`, dependente de T004 e T008

**Checkpoint**: a relação é lida pela API.

---

## Fase 3: História 2 no back-end, relação sem os pedidos cancelados (Prioridade: P1)

**Meta**: o cancelamento tira os itens da relação sem nenhuma escrita a mais.

**Teste independente**: passos `API` dos cenários 6, 7 e 8 do guia rápido.

### Testes da História 2 (obrigatórios)

- [X] T010 [P] [US2] Teste de ponta a ponta de API dos passos `API` dos cenários 6, 7 e 8 do guia rápido: estornar pela rota da HU-007 a venda ligada a um pedido tira os itens dele da relação; com todos os pedidos cancelados, `itens` vazia e `total` zerado; `total.valor` igual à soma de `lancamento.valor` das vendas de origem `PEDIDO` não estornadas do dia, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/pedido/ItensVendidosCancelamentoIT.java`, dependente de T009

### Implementação da História 2

A regra vem do filtro `estornado_em IS NULL` de T003; não há código novo no servidor para ela. A tarefa abaixo protege a rota nova.

- [X] T011 [US1] Acrescentar à tabela de rotas do `RotasProtegidasIT` da HU-013 a linha de `GET /api/v1/dias/{diaId}/itens-vendidos`, com o `401` antes da conferência do `diaId`, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/sessao/RotasProtegidasIT.java`, dependente de T009

**Checkpoint**: História 2 provada pela API.

---

## Fase 4: História 3 no back-end, detalhe e CSV do dia encerrado (Prioridade: P2)

**Meta**: o detalhe e o CSV usam a mesma leitura que a rota.

**Teste independente**: cenários 13 e 14 do guia rápido, o cenário 11 do guia rápido da spec 010 nos passos de API e o cenário 12 do guia rápido da spec 011.

- [X] T012 [US3] Por referência, executar as tarefas da História 3 da spec 010 que são do servidor: a leitura dos pedidos do dia encerrado no `IDetalheDiaRepository.listarPedidos`, com o cancelado pelo `estornado_em` da venda ligada, e a chamada a `IItensVendidosService.listarPorDia` no `obterDetalhe`, com o `DetalheDiaMapper` recebendo a `RelacaoItensVendidos` para `itensVendidos` e `itensVendidosTotal`; e o teste `DetalheDiaPedidosIT.java` dela. Ajustar o `DetalheDiaServiceTest.java` da spec 010 à dependência nova do construtor, com a leitura simulada, sem mudar o que ele verifica, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/DetalheDiaRepositoryImpl.java`, `DetalheDiaService.java`, `DetalheDiaMapper.java`, `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/DetalheDiaPedidosIT.java` e `DetalheDiaServiceTest.java`, dependente de T008
- [X] T013 [US3] Por referência, executar as tarefas do bloco de itens vendidos da spec 011: a leitura de `IItensVendidosService.listarPorDia` no `exportarDetalhe`, na mesma transação, passando os itens ao `montarDetalhe`; e os testes do bloco no `ExportacaoCsvMapperTest.java` e no `ExportacaoItensVendidosIT.java` dela. Ajustar o `ExportacaoDiaServiceTest.java` da spec 011 à dependência nova do construtor, com a leitura simulada, sem mudar o que ele verifica, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/ExportacaoDiaService.java`, `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/ExportacaoCsvMapperTest.java`, `ExportacaoItensVendidosIT.java` e `ExportacaoDiaServiceTest.java`, dependente de T008
- [X] T014 [P] [US3] Teste de ponta a ponta de API do cenário 14 do guia rápido: para o mesmo dia encerrado, `itens` e `total` da rota iguais a `itensVendidos` e `itensVendidosTotal` do detalhe e às linhas do bloco `Itens vendidos` do CSV, na mesma ordem; `total.valor` igual à soma das vendas dos pedidos não cancelados; nada muda depois de alterar o nome e o preço do item no cardápio, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/pedido/ItensVendidosCoerenciaIT.java`, dependente de T012 e T013

**Checkpoint**: fim do primeiro pedido de merge (API).

## Fase 5: Polimento do back-end

- [X] T015 Rodar a suíte completa da API e os cenários do primeiro pedido, confirmar que os testes das specs 001 a 015 passam (com os ajustes de T012 e T013), conferir por busca que os nomes novos e os comentários não têm emoji, travessão nem código de história (Artigo IV), e registrar a funcionalidade no `CHANGELOG.md`, em `bendito-delivary-api/`

---

## Fase 6: Preparação do front-end

**Meta**: textos e serviço da relação.

- [X] T016 [P] Criar as constantes `Itens vendidos hoje`, `Item`, `Quantidade`, `Valor`, `Total de itens`, `Ainda não há itens vendidos.`, `Carregando os itens vendidos.`, `Não foi possível carregar os itens vendidos.` e `Tentar de novo`, em `bendito-delivary-app/src/constants/itensVendidos.js`
- [X] T017 [P] Teste Vitest de `itensVendidosService.obter(diaId)`: rota chamada, relação devolvida em `200`, falha devolvida com o status e a mensagem em `404`, `500` e rede, em `bendito-delivary-app/tests/unit/itensVendidosService.test.js`
- [X] T018 Criar `itensVendidosService.obter(diaId)` sobre o `http.js` da HU-013, em `bendito-delivary-app/src/services/itensVendidosService.js`, dependente de T017

---

## Fase 7: Histórias 1 e 2 na tela, seção da aba Pedidos (Prioridade: P1)

**Meta**: a aba `Pedidos` mostra a relação do dia e a atualiza a cada pedido registrado ou cancelado.

**Teste independente**: cenários 1 a 10 e 15 do guia rápido.

### Testes (obrigatórios)

- [X] T019 [P] [US1] Teste Vitest de `TabelaItensVendidos`: cabeçalho `Item`, `Quantidade`, `Valor`, linhas na ordem recebida, `R$ 84,00` (com o espaço não separável U+00A0 do `Intl.NumberFormat` normalizado), rodapé `Total de itens` com `total.quantidade` e `total.valor` recebidos, mesmo quando diferentes da soma das linhas (prova de que a tela não soma), e `Ainda não há itens vendidos.` sem tabela com a lista vazia, em `bendito-delivary-app/tests/unit/TabelaItensVendidos.test.jsx`
- [X] T020 [P] [US2] Teste Vitest de `ItensVendidosHoje`, com o serviço simulado: título `Itens vendidos hoje`; pedido ao montar; `Carregando os itens vendidos.` em `role="status"` sem tabela e sem zeros no primeiro carregamento; nova leitura quando `diaId` e `recarga` mudam, com a tabela anterior visível durante a recarga; só a resposta mais recente aplicada com duas recargas sobrepostas; na falha, tabela escondida e `Não foi possível carregar os itens vendidos.` em `role="alert"` sem mover o foco, com `Tentar de novo` desabilitado durante o novo pedido e a tabela de volta no sucesso, em `bendito-delivary-app/tests/unit/ItensVendidosHoje.test.jsx`
- [X] T021 [P] [US2] Teste Vitest da `PedidosPage` com a seção, com os serviços simulados: a seção depois da lista de pedidos do dia; nova leitura depois de um registro com sucesso e depois de um cancelamento confirmado na `ListaPedidos` da spec 017; nenhuma nova leitura depois de uma recusa do registro nem quando o cancelamento é desistido; nova leitura com o `diaId` novo depois da recusa por dia encerrado; e o registro funcionando com a seção em falha, em `bendito-delivary-app/tests/unit/PedidosPageItensVendidos.test.jsx`
- [X] T022 [P] [US2] Teste Playwright em computador dos cenários 1 a 10 do guia rápido, com a API real e interceptação de rota (`page.route` em `GET /api/v1/dias/*/itens-vendidos`) para atraso e falha, em `bendito-delivary-app/tests/e2e/itens-vendidos-desktop.spec.js`
- [X] T023 [P] [US2] Teste Playwright em largura de celular do cenário 15 do guia rápido (cenários 1, 5 e 6, sem rolagem horizontal da página), em `bendito-delivary-app/tests/e2e/itens-vendidos-mobile.spec.js`

### Implementação

- [X] T024 [US1] Criar `TabelaItensVendidos` com as propriedades `itens` e `total`, que só formata o que recebe e mostra `Ainda não há itens vendidos.` com a lista vazia, em `bendito-delivary-app/src/components/TabelaItensVendidos.jsx`, dependente de T016
- [X] T025 [US2] Criar `ItensVendidosHoje` com as propriedades `diaId` e `recarga`, numeração das leituras, carregamento, falha com `Tentar de novo` e a tabela de T024, em `bendito-delivary-app/src/components/ItensVendidosHoje.jsx`, dependente de T018 e T024
- [X] T026 [US2] Mostrar `ItensVendidosHoje` na `PedidosPage` depois da `ListaPedidos` da spec 017, com o `diaId` da página e o contador `recarga` em `useReducer`, incrementado pela propriedade `aoRegistrarPedido` do `FormPedido` (spec 016), chamada depois de cada `201`, e pela propriedade `aoCancelarPedido` da `ListaPedidos` (spec 017), chamada depois de cada cancelamento confirmado; ajustar os testes Vitest que montam a `PedidosPage` para simular o `itensVendidosService`, sem mudar o que verificam: o da spec 015, o `PedidosPageCupom.test.jsx` da spec 016 e o `PedidosPageLista.test.jsx` e o `ListaPedidosCancelamento.test.jsx` da spec 017, em `bendito-delivary-app/src/pages/PedidosPage.jsx`, `bendito-delivary-app/tests/unit/PedidosPage.test.jsx`, `bendito-delivary-app/tests/unit/PedidosPageCupom.test.jsx`, `bendito-delivary-app/tests/unit/PedidosPageLista.test.jsx` e `bendito-delivary-app/tests/unit/ListaPedidosCancelamento.test.jsx`, dependente de T025

**Checkpoint**: a seção da aba `Pedidos` funciona.

---

## Fase 8: História 3 na tela, detalhe do dia encerrado (Prioridade: P2)

**Meta**: o detalhe mostra a relação com a mesma tabela.

**Teste independente**: cenário 12 do guia rápido e os cenários 11 e 12 do guia rápido da spec 010.

- [X] T027 [US3] Por referência, executar as tarefas da História 3 da spec 010 que são da tela: as seções `Itens vendidos`, com `TabelaItensVendidos` recebendo `itensVendidos` e `itensVendidosTotal` (o total pronto), e `Pedidos do dia` na `DetalheFechamento`; e os testes `DetalheFechamentoPedidos.test.jsx`, `detalhe-pedidos-desktop.spec.js` e `detalhe-pedidos-mobile.spec.js` dela, estes dois com o passo 2 do cenário 12 do guia rápido desta (bloco do CSV igual à seção), em `bendito-delivary-app/src/components/DetalheFechamento.jsx`, `bendito-delivary-app/tests/unit/DetalheFechamentoPedidos.test.jsx`, `bendito-delivary-app/tests/e2e/detalhe-pedidos-desktop.spec.js` e `detalhe-pedidos-mobile.spec.js`, dependente de T024

**Checkpoint**: fim do segundo pedido de merge (app).

## Fase 9: Polimento do front-end

- [X] T028 Rodar a suíte completa do app e os cenários do segundo pedido, conferir por busca que os textos novos não têm emoji, travessão nem código de história (Artigo IV), registrar a funcionalidade no `CHANGELOG.md`, confirmar que os testes Playwright das specs 015 e 017 na aba `Pedidos` passam sem ajuste, porque a seção nova só acrescenta uma leitura à API real, e rodar `npm run test:e2e` do protótipo, que esta história não altera, confirmando o bloco `Itens vendidos e painel com pedidos` e o bloco `Cancelar pedido` de `prototipo/tests/e2e/pedidos.spec.js` passando, em `bendito-delivary-app/` e `prototipo/`

---

## Fase 10: Specs vizinhas (documentação)

- [x] T029 Ajustar a spec 010: o nome da leitura (`IItensVendidosService.listarPorDia`) no plano, na pesquisa e no modelo de dados; a História 3 executada por referência nos pedidos de merge desta spec; a tabela `TabelaItensVendidos` com o total pronto na tarefa da seção de itens vendidos da janela; e os textos da tabela fora da tarefa das constantes da janela, em `specs/010-consulta-detalhada-de-fechamento/`
- [x] T030 Ajustar a spec 011: o nome da leitura no plano, na pesquisa, no modelo de dados, na tarefa de leitura do bloco no `exportarDetalhe` e nas convenções; o cenário 7 do guia rápido sem a condição "se a HU-018 já estiver entregue"; e a tarefa que pedia este registro dada por cumprida, em `specs/011-exportar-relatorios/`

---

## Dependências e ordem

- Fase 1: T001 e T002 em paralelo; T003 depois de T001; T004 depois de T001 e T002.
- História 1 no back-end: T005 a T007 em paralelo; T008 depois de T003; T009 depois de T004 e T008.
- História 2 no back-end: T010 e T011 depois de T009.
- História 3 no back-end: T012 e T013 depois de T008; T014 depois de T012 e T013. T015 por último no primeiro pedido.
- Fase 6 depois do primeiro pedido mesclado: T016 e T017 em paralelo; T018 depois de T017.
- Fase 7: T019 a T023 em paralelo; T024 depois de T016; T025 depois de T018 e T024; T026 depois de T025.
- Fase 8: T027 depois de T024. T028 por último no segundo pedido.
- T029 e T030 entram no pedido de merge da documentação desta spec.

## Entrega incremental

| Pedido de merge | Repositório | Tarefas | Cenários do guia rápido |
|---|---|---|---|
| 1 | `bendito-delivary-api` | T001 a T015 (com as tarefas de servidor da História 3 da spec 010 e as do bloco de itens vendidos da spec 011) | 11, 13 e 14, os passos `API` de 1 a 4, 6, 7 e 8, o cenário 11 da spec 010 nos passos de API e o cenário 12 da spec 011 |
| 2 | `bendito-delivary-app` | T016 a T028 (com as tarefas de tela da História 3 da spec 010) | 1 a 12 e 15, e os cenários 11 e 12 da spec 010 |
| Documentação | `bendito-delivary-documentacao` | T029 e T030 | Nenhum |

Cada pedido funciona sozinho: o primeiro entrega a rota, o detalhe e o CSV pela API; o segundo, a tela, sobre a API do primeiro.

## Exemplo de paralelismo

História 1 no back-end: T005, T006 e T007 juntos. Fase 7: T019, T020, T021, T022 e T023 juntos.
