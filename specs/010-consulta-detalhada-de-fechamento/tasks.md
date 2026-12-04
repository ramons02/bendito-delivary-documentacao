# Tarefas: Consulta detalhada de fechamento

**Entrada**: Documentos de desenho em `/specs/010-consulta-detalhada-de-fechamento/`
**Pré-requisitos**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/)
**Dependência de história**: a HU-001 e a HU-002 entregam o dia, `encerradoEm`, a busca sem bloqueio, a guarda `DiaLancamentoGuard` com a mensagem de dia não encontrado e o `DiaController`. A HU-006 entrega o `IResumoDiaService`. A HU-007 entrega o `IdRotaFormato`, o `ILancamentoService.listar`, o `LancamentoDTO` com `estornado` e `estornadoEm` e o `ListaMovimentos`. A HU-008 entrega o registro dos valores do fechamento. A HU-009 entrega a `HistoricoPage` com `Ver detalhes`. Esta história começa com esses itens existentes.

**Testes**: Obrigatórios pelo Artigo XI da constituição. Toda história traz testes unitários, ponta a ponta de API, Playwright de tela em computador e em largura de celular e Vitest no front-end, no mesmo pedido de merge do código que cobrem.

**Organização**: as tarefas são agrupadas por história de usuário para permitir implementação e teste independentes.

## Formato: `[ID] [P?] [Story] Descrição`

- **[P]**: pode rodar em paralelo, em arquivos diferentes e sem dependência de tarefa incompleta.
- **[Story]**: história de usuário à qual a tarefa pertence, US1, US2 ou US3.
- **[condicionado HU-015, HU-017 e HU-018]**: a tarefa só pode ser executada depois que essas histórias entregarem o pedido, o cancelamento e a relação de itens vendidos. Dono único: esta história. Executadas por referência nos pedidos de merge da HU-018, como diz o plano.
- Cada tarefa cita o caminho de arquivo exato.

## Convenções de caminho

- Back-end: `bendito-delivary-api/`, no pacote `br.com.beneditofogao`, com o padrão `core/` mais `business/` do Artigo XII.
- Front-end: `bendito-delivary-app/`.

Nenhum módulo novo: o detalhe entra em `business/dia`. Nenhuma migration.

---

## Fase 1: Preparação (infraestrutura compartilhada)

**Meta**: criar os DTOs, o repositório, o serviço, o mapper e a rota do detalhe no back-end, e o serviço de API e as constantes da janela no front-end, sem alterar o `core/`.

- [X] T001 [P] Criar `DetalheDiaDTO`, `FechamentoDetalheDTO`, `ItemVendidoDetalheDTO`, `ItensVendidosTotalDTO` e `PedidoDetalheDTO` com os campos do contrato, valores como texto decimal com duas casas, `diaId` e `id` como `Long`, `resumo` como o `ResumoDiaDTO` da HU-006 e `movimentacoes` como lista de `LancamentoDTO` da HU-007, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/DetalheDiaDTO.java`, `FechamentoDetalheDTO.java`, `ItemVendidoDetalheDTO.java`, `ItensVendidosTotalDTO.java` e `PedidoDetalheDTO.java`
- [X] T002 [P] Criar `FechamentoValores` e implementar `IDetalheDiaRepository` e `DetalheDiaRepositoryImpl` com `JdbcTemplate`: `buscarFechamento(diaId)` lê da tabela `dia` as colunas `troco_inicial`, `valor_esperado`, `valor_contado` e `diferenca` gravadas pela HU-008, com valores nulos quando o dia não teve conferência; `listarPedidos(diaId)` devolve lista vazia sem ler tabela até a T030, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/FechamentoValores.java`, `IDetalheDiaRepository.java` e `DetalheDiaRepositoryImpl.java`
- [X] T003 [P] Acrescentar à guarda `DiaLancamentoGuard` da HU-002 a constante única da mensagem `Este dia ainda não foi encerrado.` (`DIA_NAO_ENCERRADO`), ao lado de `Dia não encontrado.`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/DiaLancamentoGuard.java`
- [X] T004 Criar `DetalheDiaMapper`, que monta o `DetalheDiaDTO` a partir do dia, do resumo, do fechamento, das movimentações, da relação de itens vendidos e dos pedidos, formata os decimais com `setScale(2)` e `toPlainString` e devolve `itensVendidos` e `pedidos` vazios e `itensVendidosTotal` com `0` e `"0.00"` quando não há pedidos, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/DetalheDiaMapper.java`, dependente de T001
- [X] T005 Criar `IDetalheDiaService` e `DetalheDiaService` com `obterDetalhe(diaId)` em transação somente de leitura com isolamento `REPEATABLE_READ`, aberta nesse método de entrada, na ordem: conferir o formato do `diaId` pelo `IdRotaFormato` da HU-007 e ler o dia pelo `buscarPorId` sem bloqueio da HU-002, lançando `EntidadeNaoEncontradaException` com `Dia não encontrado.` para formato inválido ou dia inexistente; lançar `BusinessException` com `Este dia ainda não foi encerrado.` se o estado for `EM_ANDAMENTO`; chamar `IResumoDiaService.obterResumo`, `IDetalheDiaRepository.buscarFechamento` e `ILancamentoService.listar` dentro da mesma transação (propagation padrão, nunca `REQUIRES_NEW`); calcular a `situacao` (`SOBRA`, `FALTA` ou `EXATO`) pelo sinal da diferença, ou nula sem conferência; chamar `listarPedidos`; e devolver o DTO pelo mapper. Não grava nada, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/IDetalheDiaService.java` e `DetalheDiaService.java`, dependente de T002, T003 e T004
- [X] T006 Acrescentar ao `DiaController` o `GET /api/v1/dias/{diaId}/detalhe`, com o `diaId` recebido como `String`, resposta `200` e o corpo do detalhe direto, sem rota de escrita no mesmo caminho, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/DiaController.java`, dependente de T005
- [X] T007 [P] Implementar `detalheDiaService.obterDetalhe(diaId)` no front-end, que chama `GET /api/v1/dias/{diaId}/detalhe` e devolve o detalhe, preservando o status e a mensagem da falha, em `bendito-delivary-app/src/services/detalheDiaService.js`
- [X] T008 [P] Criar as constantes da janela: `Detalhe do caixa`, `Vendas de`, `Dia iniciado às`, `e fechado às`, os nove rótulos na ordem do FR-001, `Sobra de`, `Falta de`, `Exato`, `Sem conferência`, `Não registrado`, `Itens vendidos`, `Pedidos do dia`, `Pedido`, `item`, `itens`, `Cancelado`, `Voltar ao histórico`, `Carregando o detalhe do dia.`, `Não foi possível carregar o detalhe do dia.` e `Tentar de novo` (os textos da tabela de itens vendidos, `Item`, `Quantidade`, `Valor`, `Total de itens` e `Ainda não há itens vendidos.`, vêm do `TabelaItensVendidos` da HU-018), em `bendito-delivary-app/src/constants/detalhe.js`

**Checkpoint**: o back-end devolve o detalhe de qualquer dia encerrado, e o front-end tem o serviço de API e as constantes prontos.

---

## Fase 2: História 1, ver os valores apurados do fechamento (Prioridade: P1)

**Meta**: a janela mostra os valores, a etiqueta da diferença, nenhuma ação de escrita, e fechar devolve ao histórico no mesmo ponto.

**Teste independente**: com um dia encerrado com sobra, abrir o detalhe pela lista do histórico, conferir cada valor e a etiqueta, procurar uma ação de alteração e voltar ao histórico no mesmo ponto.

### Testes da História 1 (obrigatórios)

> **Nota**: os testes de back-end T009 a T012 cobrem também as movimentações e as listas de pedidos vazias, porque o código deles vem da Preparação. Escrever os testes primeiro e conferir que falham antes da implementação.

- [X] T009 [P] [US1] Teste unitário de `DetalheDiaService.obterDetalhe`, com o repositório, o resumo, a listagem e a leitura do dia simulados, cobrindo a ordem das verificações, `404` para dia inexistente, `abc`, `+17`, `-1`, espaço nas pontas, dígito de outro alfabeto e número fora do alcance de `Long`, `017` como o dia `17`, `422` para dia em andamento sem chamar o resumo nem a listagem, a situação `SOBRA`, `FALTA` e `EXATO`, o fechamento todo nulo sem conferência, e as listas de pedidos e de itens vazias com o total zerado, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/DetalheDiaServiceTest.java`
- [X] T010 [P] [US1] Teste de ponta a ponta de API do `GET /api/v1/dias/{diaId}/detalhe` com PostgreSQL real, cobrindo `200` com todos os campos do contrato e valores com duas casas, `estado` `ENCERRADO`, `encerradoEm` com fuso, `404` com `Dia não encontrado.` para dia inexistente, `abc`, `atual`, `+17`, `-1` e `99999999999999999999`, `017` respondendo o dia `17`, `422` com `Este dia ainda não foi encerrado.` para o dia em andamento sem alterar nada, o dia encerrado sem conferência (gravado direto no banco de teste, como dado anterior à HU-008) com o fechamento nulo e o troco deixado em branco como `"0.00"`, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/DetalheDiaControllerIT.java`
- [X] T011 [P] [US1] Teste de ponta a ponta de API da coerência, registrando lançamentos pelas rotas das HU-003, HU-004 e HU-005, estornando um pela HU-007 e encerrando pela HU-008 com sobra, falta e exato, e conferindo que `resumo` é igual ao `GET /api/v1/dias/{diaId}/resumo`, que `movimentacoes` é igual aos `itens` do `GET /api/v1/dias/{diaId}/lancamentos`, que entradas, despesas, sangrias e resultado são iguais aos do `GET /api/v1/dias/encerrados`, que `valorEsperado` é `dinheiroEmGaveta` mais `trocoInicial`, que `diferenca` é contado menos esperado, e que um detalhe pedido durante o encerramento do mesmo dia devolve `422` ou o detalhe completo do dia encerrado, nunca uma mistura, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/DetalheDiaCoerenciaIT.java`
- [X] T012 [P] [US1] Teste de ponta a ponta de API de que a rota é somente leitura, conferindo que `POST`, `PUT`, `PATCH` e `DELETE` sobre `/api/v1/dias/{diaId}/detalhe` são recusados com resposta de erro (nunca `2xx`), e que, depois de várias leituras e dessas tentativas, nenhum dia, lançamento ou pedido mudou e nenhum dia novo foi criado, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/DetalheDiaSomenteLeituraIT.java`
- [X] T013 [P] [US1] Teste Vitest de `detalheDiaService.obterDetalhe`, cobrindo sucesso, `404`, `422`, `500` e falha de rede, com o repasse do status e da mensagem, em `bendito-delivary-app/tests/unit/detalheDiaService.test.js`
- [X] T014 [P] [US1] Teste Vitest da janela, conferindo `role="dialog"` com o nome `Detalhe do caixa`, o título `Vendas de dd/mm/aaaa` e o texto `Dia iniciado às hh:mm e fechado às hh:mm` montados por recorte de texto, sem mudar com o fuso do dispositivo, os nove valores na ordem e com os rótulos do FR-001 (com o espaço não separável U+00A0 do `Intl.NumberFormat` normalizado), os negativos como `-R$ 5,00`, as etiquetas `Sobra de R$ 5,00`, `Falta de R$ 5,00` e `Exato`, `Não registrado` e a etiqueta `Sem conferência` para o fechamento nulo, nenhum botão `Estornar`, `Cancelar`, `Reabrir`, `Reimprimir`, `WhatsApp` nem formulário, `Carregando o detalhe do dia.` em `role="status"` sem zeros, a falha com `Não foi possível carregar o detalhe do dia.` em `role="alert"`, `Tentar de novo` desabilitado durante o pedido e habilitado de novo se falhar, e o `404` e o `422` com a mensagem recebida e só `Voltar ao histórico`, em `bendito-delivary-app/tests/unit/DetalheFechamento.test.jsx`
- [X] T015 [P] [US1] Teste Vitest da navegação, com a `HistoricoPage` montada e os serviços simulados, conferindo que `Ver detalhes` abre a janela do dia da linha, que o foco vai para o título e fica dentro da janela, que `Voltar ao histórico` e a tecla Esc fecham a janela, que o filtro, os totais do período e a lista continuam os mesmos sem novo pedido de histórico, que o foco volta ao `Ver detalhes` da linha de origem, e que a resposta de um detalhe fechado ou de um dia aberto antes é descartada, em `bendito-delivary-app/tests/unit/DetalheFechamentoNavegacao.test.jsx`
- [X] T016 [P] [US1] Teste Playwright em computador do detalhe, com o dia do cenário 1 do guia rápido, os nove valores e a etiqueta de sobra, os casos de falta e de exato, o dia sem conferência, a ausência de ação de escrita, a volta ao histórico com o filtro e a posição de rolagem mantidos e o foco no `Ver detalhes` de origem, e a tecla Esc, em `bendito-delivary-app/tests/e2e/detalhe-fechamento-desktop.spec.js`
- [X] T017 [P] [US1] Teste Playwright em largura de celular dos mesmos fluxos de T016, com a janela legível e rolável sem rolagem horizontal da página, em `bendito-delivary-app/tests/e2e/detalhe-fechamento-mobile.spec.js`

### Implementação da História 1

- [X] T018 [US1] Criar a janela `DetalheFechamento` com `role="dialog"`, `aria-modal="true"` e o nome `Detalhe do caixa`, o título e o texto de início e de fechamento por recorte de texto, a etiqueta da diferença pela `situacao`, reaproveitando a `EtiquetaDiferenca` da HU-009 (`Sem conferência` quando nula), com destaque também em texto, os nove valores com `Não registrado` para os nulos do fechamento, os valores formatados como `R$ 55,00` e `-R$ 5,00` sem somar nem arredondar, o botão `Voltar ao histórico` e nenhuma ação de escrita, em `bendito-delivary-app/src/components/DetalheFechamento.jsx`, dependente de T007 e T008
- [X] T019 [US1] Executar, por referência e sem duplicar, as três tarefas `[condicionado HU-010]` da História 4 da spec 009 (o `Ver detalhes` em cada linha da `TabelaHistorico`, o estado do dia aberto e a exibição da `DetalheFechamento` por cima da `HistoricoPage`, e os testes `HistoricoDetalhe.test.jsx`, `historico-detalhe-desktop.spec.js` e `historico-detalhe-mobile.spec.js` dela), e acrescentar na `HistoricoPage` o que é do detalhe: o foco no título ao abrir, preso na janela enquanto aberta, a tecla Esc e `Voltar ao histórico` fechando, e o foco de volta ao `Ver detalhes` de origem, sem pedir o histórico de novo, em `bendito-delivary-app/src/pages/HistoricoPage.jsx`, dependente de T018
- [X] T020 [US1] Tratar o carregamento, a falha, as recusas e as respostas fora de ordem: numerar os pedidos de detalhe e aplicar só o do dia aberto por último, descartando o pedido em andamento ao fechar; mostrar `Carregando o detalhe do dia.` em `role="status"` sem valores; na falha de rede ou `500`, `Não foi possível carregar o detalhe do dia.` em `role="alert"` sem mover o foco, com `Tentar de novo`, desabilitado durante o novo pedido, e `Voltar ao histórico`; no `404` e no `422`, a mensagem recebida em `role="alert"` só com `Voltar ao histórico`, em `bendito-delivary-app/src/components/DetalheFechamento.jsx` e `bendito-delivary-app/src/pages/HistoricoPage.jsx`, dependente de T019

**Checkpoint**: a História 1 está funcional. Ela só é entregue junto da História 2.

---

## Fase 3: História 2, ver todas as movimentações do dia encerrado (Prioridade: P1)

**Meta**: a janela lista todas as movimentações, com as estornadas marcadas e a data e a hora do estorno, sem `Estornar`.

**Teste independente**: com um dia encerrado que tenha vendas, saídas e uma venda estornada, abrir o detalhe e conferir a ordem, os campos, a marcação da estornada e que ela não soma nos totais.

### Testes da História 2 (obrigatórios)

- [X] T021 [P] [US2] Teste de ponta a ponta de API das movimentações do detalhe, cobrindo todas as movimentações, inclusive as estornadas, da mais recente para a mais antiga e por `id` decrescente no mesmo instante, `estornado` e `estornadoEm` da estornada, um estorno feito depois da meia-noite com data posterior à de início, o recebido e o troco da venda em dinheiro, a estornada fora do `resumo` e o dia encerrado sem movimentações (gravado direto no banco) com a lista vazia e os totais zerados, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/DetalheDiaMovimentacoesIT.java` (api #34)
- [X] T022 [P] [US2] Teste Vitest da seção `Movimentações do dia`, conferindo as linhas no formato do `ListaMovimentos` da HU-007, a estornada com `Estornada` e `Estornada em dd/mm/aaaa às hh:mm` (inclusive com data posterior à de início), `Recebido R$ 100,00, troco R$ 20,00`, nenhum `Estornar` em nenhuma linha e `Ainda não houve lançamentos neste dia.` com a lista vazia, em `bendito-delivary-app/tests/unit/DetalheFechamentoMovimentacoes.test.jsx`
- [X] T023 [P] [US2] Teste Playwright em computador do cenário 9 do guia rápido, com a venda estornada marcada, a data e a hora do estorno, o total de entradas sem ela e nenhum `Estornar`, em `bendito-delivary-app/tests/e2e/detalhe-movimentacoes-desktop.spec.js`
- [X] T024 [P] [US2] Teste Playwright em largura de celular dos mesmos fluxos de T023, em `bendito-delivary-app/tests/e2e/detalhe-movimentacoes-mobile.spec.js`

### Implementação da História 2

- [X] T025 [US2] Mostrar a seção `Movimentações do dia` na janela com o `ListaMovimentos` da HU-007, passando `movimentacoes` e o `estado` `ENCERRADO`, sem função de estorno, sem alterar o componente, em `bendito-delivary-app/src/components/DetalheFechamento.jsx`, dependente de T020

**Checkpoint**: as Histórias 1 e 2 funcionam juntas e entram no primeiro pedido de merge.

---

## Fase 4: História 3, ver os itens vendidos e os pedidos do dia encerrado (Prioridade: P2)

**Meta**: a janela mostra a relação de itens vendidos e a lista de pedidos, com os cancelados marcados, quando o dia teve pedidos.

**Teste independente**: com um dia encerrado com pedidos, um deles cancelado, conferir a relação sem o cancelado e a lista com o cancelado marcado; com um dia sem pedidos, conferir que as seções não aparecem.

### Testes da História 3 (obrigatórios)

- [X] T026 [P] [US3] [condicionado HU-015, HU-017 e HU-018] Teste de ponta a ponta de API dos pedidos e dos itens vendidos do detalhe, com o dia do cenário 11 do guia rápido, cobrindo `itensVendidos` na ordem da maior quantidade para a menor e, empatados, pelo nome, `itensVendidosTotal` igual à soma dos totais dos pedidos não cancelados, `pedidos` do mais recente para o mais antigo com todos os campos, o cancelado com `cancelado` verdadeiro e fora dos itens, a venda dele estornada em `movimentacoes`, o preço gravado no pedido mesmo depois de mudar o cardápio, o dia sem pedidos com as listas vazias e o dia com todos os pedidos cancelados com `itensVendidos` vazio, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/DetalheDiaPedidosIT.java`
- [X] T027 [P] [US3] [condicionado HU-015, HU-017 e HU-018] Teste Vitest das seções `Itens vendidos` e `Pedidos do dia`, conferindo a tabela `Item`, `Quantidade` e `Valor` com a linha `Total de itens` vinda de `itensVendidosTotal`, `Pedido N`, o cliente, `hh:mm · 1 item` e `hh:mm · N itens` com a forma de pagamento pelo nome mostrado, o total, a etiqueta `Cancelado`, `Ainda não há itens vendidos.` quando todos foram cancelados, e as duas seções ausentes quando `pedidos` é vazia, em `bendito-delivary-app/tests/unit/DetalheFechamentoPedidos.test.jsx`
- [X] T028 [P] [US3] [condicionado HU-015, HU-017 e HU-018] Teste Playwright em computador dos cenários 11 e 12 do guia rápido, em `bendito-delivary-app/tests/e2e/detalhe-pedidos-desktop.spec.js`
- [X] T029 [P] [US3] [condicionado HU-015, HU-017 e HU-018] Teste Playwright em largura de celular dos cenários 11 e 12 do guia rápido, em `bendito-delivary-app/tests/e2e/detalhe-pedidos-mobile.spec.js`

### Implementação da História 3

- [X] T030 [US3] [condicionado HU-015, HU-017 e HU-018] Trocar a lista vazia de `listarPedidos` pela leitura dos pedidos do dia nas tabelas da HU-015, com a marca de cancelado da HU-017, a quantidade de itens somada e a ordem do mais recente para o mais antigo, e chamar no `obterDetalhe`, dentro da mesma transação, o `IItensVendidosService.listarPorDia` da HU-018, passando a `RelacaoItensVendidos` ao `DetalheDiaMapper` para `itensVendidos` e `itensVendidosTotal`, e ajustar o `DetalheDiaServiceTest.java` à dependência nova do construtor, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/DetalheDiaRepositoryImpl.java` e `DetalheDiaService.java`, dependente de T005
- [X] T031 [US3] [condicionado HU-015, HU-017 e HU-018] Mostrar na janela, antes de `Movimentações do dia` e só quando `pedidos` não é vazia, a seção `Itens vendidos` (tabela `Item`, `Quantidade` e `Valor` com a linha `Total de itens` vinda de `itensVendidosTotal`, sem somar na tela, com o `TabelaItensVendidos` da HU-018, que recebe `itens` e `total` prontos e mostra `Ainda não há itens vendidos.` para a relação vazia) e a seção `Pedidos do dia`, com `1 item` ou `N itens` e a etiqueta `Cancelado` também em texto, sem nenhum botão de ação, em `bendito-delivary-app/src/components/DetalheFechamento.jsx`, dependente de T025

**Checkpoint**: as três histórias funcionam.

---

## Fase 5: Acabamento e pontos transversais

> **Nota**: T032 e T033 entram no primeiro pedido de merge e são completadas nos pedidos de merge da HU-018; T034, T035 e T036 são executadas em cada pedido, só sobre o que ele entrega; T037 é do repositório de documentação.

- [X] T032 [P] Registrar a funcionalidade no `CHANGELOG.md` do back-end, em `bendito-delivary-api/CHANGELOG.md`
- [X] T033 [P] Registrar a funcionalidade no `CHANGELOG.md` do front-end, em `bendito-delivary-app/CHANGELOG.md`
- [X] T034 Rodar a suíte completa dos dois repositórios: unitários, ponta a ponta de API, Vitest e Playwright nas duas larguras (CI verde em api #33 e #34 e app #18: 327 unitários e 264 IT; 365 Vitest e 246 Playwright)
- [X] T035 Executar os cenários do [quickstart.md](./quickstart.md) e registrar o resultado (cenários da história 1 e 2 cobertos pelos IT da API e pelos E2E do app em computador e celular; cenários 11 e 12 ficam com T026 a T031, condicionadas às HU-015, 017 e 018)
- [X] T036 [P] Conferir que nenhum texto de interface tem emoji, travessão ou código de história, conforme os Artigos III, IV e VII (textos de constantes e componentes conferidos, sem ocorrência)
- [X] T037 [P] Conferir que os testes Playwright do protótipo `prototipo/tests/e2e/fechamento-e-historico.spec.js` e `redacao.spec.js` continuam passando no repositório de documentação (o protótipo foi alinhado ao estorno com data e hora e ao singular `1 item` por decisão do responsável em 01/12/2026) (60/60 passando)

---

## Dependências e ordem de execução

### Dependências de fase

- **Preparação (Fase 1)**: depende das HU-001 a HU-009 implementadas.
- **História 1 (Fase 2)**: depende da Preparação. Os testes de back-end (T009 a T012) só dependem de T001 a T006.
- **História 2 (Fase 3)**: depende da História 1 (T025 depois de T020) e entra junto dela no primeiro pedido de merge.
- **História 3 (Fase 4)**: depende da História 2 e da HU-015 e da HU-017 entregues. Executada por referência nos pedidos de merge da HU-018.
- **Acabamento (Fase 5)**: depende das histórias escolhidas para a entrega.

### Dependências externas

- HU-002: busca sem bloqueio, `encerradoEm`, `DiaLancamentoGuard` e `GET /api/v1/dias/encerrados`, comparado em T011.
- HU-006: `IResumoDiaService`, comparado em T011.
- HU-007: `IdRotaFormato`, `ILancamentoService.listar`, `LancamentoDTO` e `ListaMovimentos`; o estorno usado em T011, T021 e T023.
- HU-008: colunas do fechamento lidas em T002 e encerramento com conferência usado nos testes.
- HU-009: `HistoricoPage` e `TabelaHistorico`. As três tarefas `[condicionado HU-010]` da História 4 dela, com `Ver detalhes`, têm dono único nela e são executadas em T019, por referência, no primeiro pedido de merge desta história.
- HU-011: acrescenta `Exportar CSV` e `Imprimir` à janela `DetalheFechamento` depois desta história.
- HU-015, HU-017 e HU-018: pedido, cancelamento e relação de itens vendidos, para T026 a T031.
- HU-013: autenticação; a resposta `401` é testada nela.

### Dentro de cada história

- Os testes são escritos antes e falham antes da implementação.
- DTOs, repositório e mensagem antes do mapper, o mapper antes do serviço, e o serviço antes da rota.
- As tarefas que editam o mesmo arquivo (`DetalheFechamento.jsx`, `HistoricoPage.jsx`, `DetalheDiaService.java` e `DetalheDiaRepositoryImpl.java`) seguem a ordem dos números.

### Oportunidades de paralelismo

- T001, T002 e T003 em paralelo no back-end; T007 e T008 em paralelo no front-end.
- Os testes `[P]` de uma mesma história em paralelo.

---

## Estratégia de implementação

### Entrega incremental

1. Primeiro pedido de merge: Preparação mais Histórias 1 e 2 (T001 a T025), com T032 a T036. Executa os cenários 1 a 10 do guia rápido e o cenário 18 do guia rápido da spec 009. Os pedidos e os itens vendidos vêm vazios e as seções não aparecem.
2. História 3 (T026 a T031), executada por referência nos pedidos de merge da HU-018: T026 e T030 no da API, T027, T028, T029 e T031 no do app, com T032 a T036 completadas neles. Executa os cenários 11 e 12.
3. Cada pedido de merge funciona sozinho. O primeiro não muda nenhum teste das HU-001 a HU-009: os testes da HU-009 que tocam `Ver detalhes` nascem nas tarefas condicionadas dela, executadas em T019 no mesmo pedido.

---

## Notas

- `[P]` indica arquivos diferentes e sem dependência de tarefa incompleta.
- O detalhe nunca altera dia, lançamento nem pedido. Reabrir um dia encerrado está fora do escopo.
- Os totais e a situação são sempre do servidor. A tela só os formata.
- Commitar por tarefa ou por grupo lógico, com o código e os testes dele no mesmo commit.
