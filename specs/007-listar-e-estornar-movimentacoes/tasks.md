# Tarefas: Listar e estornar movimentações

**Entrada**: Documentos de desenho em `/specs/007-listar-e-estornar-movimentacoes/`
**Pré-requisitos**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/)
**Dependência de história**: a HU-001 e a HU-002 entregam as tabelas `dia` e `lancamento`, a leitura do dia por identificador sem trava, a guarda `DiaLancamentoGuard`, as mensagens de dia não encontrado e de dia encerrado, o histórico e a tela do dia. A HU-003, a HU-004 e a HU-005 entregam o lançamento, o `LancamentoDTO`, a constante `MensagensLancamento` e as migrations V4 a V6. A HU-006 entrega o resumo, o painel, a conferência de formato do `diaId` e a migration V7. Esta história começa com esses itens existentes.

**Testes**: Obrigatórios pelo Artigo XI da constituição. Toda história traz testes unitários, de regressão, ponta a ponta de API, Playwright de tela em computador e em largura de celular e Vitest no front-end, no mesmo pedido de merge do código que cobrem.

**Organização**: as tarefas são agrupadas por história de usuário para permitir implementação e teste independentes.

## Formato: `[ID] [P?] [Story] Descrição`

- **[P]**: pode rodar em paralelo, em arquivos diferentes e sem dependência de tarefa incompleta.
- **[Story]**: história de usuário à qual a tarefa pertence, US1 ou US2.
- **Por referência**: a tarefa executa uma tarefa de outra especificação, marcada `[condicionado HU-007]` nela, sem duplicar o que ela descreve.
- Cada tarefa cita o caminho de arquivo exato.

## Convenções de caminho

O back-end e o front-end vivem em repositórios próprios, conforme o Artigo XIII da constituição:

- Back-end: `bendito-delivary-api/`, no pacote `br.com.beneditofogao`, com o padrão `core/` mais `business/` do Artigo XII.
- Front-end: `bendito-delivary-app/`.

Nenhum módulo novo: a listagem e o estorno entram em `business/lancamento`, e a conferência de formato do identificador em `business/dia`.

---

## Fase 1: Preparação (infraestrutura compartilhada)

**Meta**: criar a coluna do estorno, a conferência de formato do identificador, os campos novos do DTO, a leitura da listagem e a rota `GET`, e no front-end o serviço de listagem e as constantes da tela, sem alterar o `core/`.

- [x] T001 Criar a migration `V8__adiciona_estornado_em_ao_lancamento.sql` que acrescenta a coluna `estornado_em`, data e hora com fuso, nula, à tabela `lancamento`, sem alterar dados nem outras colunas, com o número seguinte livre na hora se a V8 já estiver ocupada, em `bendito-delivary-api/src/main/resources/db/migration/V8__adiciona_estornado_em_ao_lancamento.sql`
- [x] T002 [P] Extrair a conferência de formato do `diaId` do `ResumoDiaService` (HU-006, T005 dela) para `IdRotaFormato`, com um método que aceita só texto de dígitos ASCII `[0-9]+` dentro do alcance de `Long`, com zeros à esquerda aceitos, e devolve o `Long` ou vazio, e fazer o `ResumoDiaService` usá-la sem mudar o comportamento do resumo, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/IdRotaFormato.java` e `ResumoDiaService.java`
- [x] T003 [P] Acrescentar `estornadoEm` ao `LancamentoModel`, `estornado` (derivado de `estornadoEm` não nulo) e `estornadoEm` (data e hora com fuso, ou nulo) à resposta do `LancamentoDTO`, e o mapeamento no `LancamentoMapper`, sem alterar nenhum campo existente nem a entrada do registro, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/lancamento/LancamentoModel.java`, `LancamentoDTO.java` e `LancamentoMapper.java`
- [x] T004 [P] Criar `MovimentacoesDiaDTO` com `diaId` (`Long`), `estado` e `itens` (lista de `LancamentoDTO`), em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/lancamento/MovimentacoesDiaDTO.java`
- [x] T005 Acrescentar a `ILancamentoRepository` e a `LancamentoRepositoryImpl` o `listarPorDia(diaId)`, uma única instrução SQL com `JdbcTemplate` sobre `lancamento` filtrada por `dia_id`, lendo todas as colunas do lançamento inclusive `estornado_em`, ordenada por `registrado_em` decrescente e `id` decrescente, sem filtrar os estornados, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/lancamento/ILancamentoRepository.java` e `LancamentoRepositoryImpl.java`, dependente de T001 e T003
- [x] T006 Acrescentar a `ILancamentoService` e a `LancamentoService` o `listar(diaId)`, ponto de entrada chamado pelo controlador, em transação somente de leitura com isolamento `REPEATABLE_READ` aberta nesse método, na ordem: conferir o `diaId` por `IdRotaFormato`, ler o dia pelo `IDiaRepository.buscarPorId` sem trava da HU-002 (nunca a variante com `SELECT ... FOR UPDATE`), lançar `EntidadeNaoEncontradaException` com a mensagem fixa de dia não encontrado da HU-002 se o formato não valer ou o dia não existir, sem chamar `listarPorDia`, e então chamar `listarPorDia` e devolver o `MovimentacoesDiaDTO` com o estado do dia. Não grava nada, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/lancamento/ILancamentoService.java` e `LancamentoService.java`, dependente de T002, T004 e T005
- [x] T007 Acrescentar ao `LancamentoController` o `GET /api/v1/dias/{diaId}/lancamentos`, com o `diaId` do caminho recebido como `String` (nunca `Long`), resposta `200` com o corpo direto, sem herdar do `GenericController` e sem rota de alteração nem de exclusão, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/lancamento/LancamentoController.java`, dependente de T006
- [x] T008 [P] Implementar `lancamentoService.listar(diaId)` no front-end, que chama `GET /api/v1/dias/{diaId}/lancamentos` e devolve `{ diaId, estado, itens }`, preservando o status da falha, sem mudar `registrarVenda` e `registrarSaida`, em `bendito-delivary-app/src/services/lancamentoService.js`
- [x] T009 [P] Criar as constantes da listagem no front-end: os textos fixos `Movimentações do dia`, `Venda`, `Saída`, `Saiu`, `Estornada`, `Estornar`, `Confirmar estorno`, `Cancelar`, `Ainda não houve lançamentos neste dia.`, `Carregando as movimentações do dia.`, `Não foi possível atualizar as movimentações.`, `Tentar de novo` e `Não foi possível estornar a movimentação.`, e as funções que montam `Recebido R$ X, troco R$ Y` e `Estornada em dd/mm/aaaa às hh:mm`, reaproveitando os nomes mostrados de canal e de forma de `src/constants/venda.js` (HU-003) e de categoria e de origem de `src/constants/saida.js` (HU-005), em `bendito-delivary-app/src/constants/movimentacoes.js`

**Checkpoint**: o back-end devolve a listagem de qualquer dia, e o front-end tem o serviço e as constantes prontos. Nenhum estorno ainda.

---

## Fase 2: História 1, ver as movimentações do dia (Prioridade: P1)

**Meta**: a tela do dia mostra a listagem na ordem certa, com os campos da HU, a marcação da estornada, o carregamento, a falha e a atualização depois de cada registro.

**Teste independente**: com um dia que tenha vendas em dinheiro com e sem troco, vendas digitais, despesas e uma sangria, abrir a tela do dia e conferir a ordem, os campos de cada linha e a distinção entre vendas e saídas.

### Testes da História 1 (obrigatórios)

> **Nota**: escrever estes testes primeiro e conferir que falham antes da implementação. No primeiro pedido nenhuma rota grava `estornado_em`; os testes que precisam de uma movimentação estornada a gravam direto no banco ou no simulado.

- [x] T010 [P] [US1] Teste unitário de `IdRotaFormato`, cobrindo `17`, `017`, `0`, `abc`, `atual`, vazio, `+17`, `-1`, espaço nas pontas, dígitos de outro alfabeto (como `١٧`) e `99999999999999999999`, e teste de que o `ResumoDiaServiceTest` da HU-006 continua passando sem mudança, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/IdRotaFormatoTest.java`
- [x] T011 [P] [US1] Teste unitário de `LancamentoService.listar`, com os repositórios simulados, cobrindo o `MovimentacoesDiaDTO` com o estado do dia e os itens na ordem recebida, dia encerrado respondido normalmente, lista vazia, `estornado` e `estornadoEm` mapeados, e `diaId` inexistente, de formato inválido, com sinal, com espaço, com dígito de outro alfabeto e fora do alcance de `Long` virando `EntidadeNaoEncontradaException` com `Dia não encontrado.` sem chamar `listarPorDia`, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/LancamentoListagemServiceTest.java`
- [x] T012 [P] [US1] Teste de ponta a ponta de API do `GET /api/v1/dias/{diaId}/lancamentos` com PostgreSQL real, cobrindo `200` com `diaId` número, `estado` e todos os campos do contrato em cada item, a ordem por `registrado_em` decrescente e o desempate por `id` decrescente com dois lançamentos do mesmo instante, venda em dinheiro com troco e com troco zero, venda digital, saída e sangria, um lançamento com `estornado_em` gravado direto no banco devolvido com `estornado` `true` e `estornadoEm` com fuso, os demais com `false` e `null`, dia sem lançamentos com `itens` vazio, lançamentos de outro dia fora, dia encerrado com `estado` `ENCERRADO`, `404` com `Dia não encontrado.` para `999999`, `abc`, `atual`, `+17`, `-1` e `99999999999999999999`, `017` igual a `17`, nenhum dia nem lançamento alterado depois das leituras, e a coluna `estornado_em` criada pela V8 nula em todos os lançamentos anteriores, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/LancamentoListagemIT.java`
- [x] T013 [P] [US1] Ajustar os testes de ponta a ponta das HU-003, HU-004 e HU-005 que conferem o corpo completo da resposta de registro (`LancamentoControllerIT`, `LancamentoClassificacaoIT`, `LancamentoPersistenciaIT`, `LancamentoTrocoControllerIT`, `LancamentoTrocoGravacaoIT` e `LancamentoSaidaControllerIT`) para aceitar `estornado` `false` e `estornadoEm` `null`, sem mudar o que verificam, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/`, dependente de T003. Os guias rápidos das specs 003, 004 e 005 não listam todos os campos da resposta e não mudam
- [x] T014 [P] [US1] Teste Vitest de `lancamentoService.listar`, cobrindo sucesso, `404`, `500` e falha de rede, e o repasse do status da falha, em `bendito-delivary-app/tests/unit/lancamentoServiceListar.test.js`
- [x] T015 [P] [US1] Teste Vitest do componente da listagem, conferindo o título `Movimentações do dia`, a ordem recebida, o horário `hh:mm` recortado de `registradoEm` sem mudar com o fuso do dispositivo, `Venda` e `Saída`, `<canal> · <forma>` e `<categoria> · <origem>` pelos nomes mostrados, a descrição só quando houver, `R$ 32,50` e `Saiu R$ 60,00` (com o espaço não separável U+00A0 do `Intl.NumberFormat` normalizado nas comparações, ou com a formatação fixada), `Recebido R$ 50,00, troco R$ 17,50` só na venda em dinheiro com troco maior que zero, a estornada com `Estornada`, o destaque próprio também em texto e `Estornada em dd/mm/aaaa às hh:mm` recortado de `estornadoEm`, inclusive com data posterior à do registro, `Estornar` só nas não estornadas com `estado` `EM_ANDAMENTO` e ausente com `ENCERRADO`, `Ainda não houve lançamentos neste dia.` com a lista vazia e `Carregando as movimentações do dia.` com `role="status"` e sem a mensagem de lista vazia enquanto a primeira listagem não chegou, em `bendito-delivary-app/tests/unit/ListaMovimentos.test.jsx`
- [x] T016 [P] [US1] Teste Vitest da atualização da listagem na tela do dia, conferindo o pedido ao abrir o dia, depois de registrar uma venda, depois de registrar uma saída e sempre que a aba de vendas do dia volta a ser exibida (sair para Pedidos e voltar conta; trocar entre venda e saída não conta), que não há pedido periódico, que a resposta antiga que chega depois de uma mais nova é descartada, que a falha de rede e o `500` mostram `Não foi possível atualizar as movimentações.` em `role="alert"` mantendo as últimas linhas e sem a mensagem de lista vazia, que `Tentar de novo` pede de novo e fica desabilitado durante o pedido, que a falha da primeira listagem mostra só o aviso e o botão, que a troca do dia exibido descarta as linhas e volta a `Carregando as movimentações do dia.`, que a listagem com `estado` `ENCERRADO` do dia exibido mostra as linhas sem `Estornar` e sem trocar de dia, e que o `404` da listagem e a recusa de lançamento por dia encerrado fazem uma única recarga do dia atual, compartilhada com o painel da HU-006, seguida dos pedidos de listagem e de resumo do dia novo, sem laço, com o aviso e `Tentar de novo` se a recarga falhar, em `bendito-delivary-app/tests/unit/ListaMovimentosAtualizacao.test.jsx`
- [x] T017 [P] [US1] Teste Playwright em computador da listagem, com o dia do cenário 2 do guia rápido (ordem, campos, recebido e troco), a venda e a saída no topo depois de registradas sem recarregar a página, uma movimentação estornada preparada direto na API real ou na interceptação de rota, o dia vazio e a aba aberta antes do fechamento, em `bendito-delivary-app/tests/e2e/movimentacoes-desktop.spec.js`
- [x] T018 [P] [US1] Teste Playwright em largura de celular dos mesmos fluxos de T017, em `bendito-delivary-app/tests/e2e/movimentacoes-mobile.spec.js`

### Implementação da História 1

- [x] T019 [US1] Criar o componente da listagem com o título, as linhas no formato do modelo de dados, a marcação da estornada, o estado vazio, o estado de carregamento com `role="status"`, o aviso de falha com `role="alert"` e `Tentar de novo`, sem converter data e hora pelo fuso do dispositivo, com alvos de toque grandes e legível em computador e em celular, recebendo por propriedade o estado do dia (para decidir sobre `Estornar`, ainda sem ação nesta fase), em `bendito-delivary-app/src/components/ListaMovimentos.jsx`, dependente de T008 e T009
- [x] T020 [US1] Integrar a listagem à tela do dia, pedindo `lancamentoService.listar` do `diaId` exibido ao abrir o dia e trocando o estado vazio que a HU-001 montava a partir de `totalLancamentos` pela listagem, e ajustar nos testes que montam a tela do dia (listados na observação do plano sobre as specs vizinhas, inclusive `DiaPage.test.jsx` da HU-001 com a lista vazia) o simulado de `lancamentoService.listar`: nos Vitest, mock de módulo; nos Playwright, interceptação de rota (`page.route` em `GET /api/v1/dias/*/lancamentos`) ou a API real, em `bendito-delivary-app/src/pages/DiaPage.jsx` e nesses testes, dependente de T019
- [x] T021 [US1] Pedir a listagem de novo depois de uma venda ou de uma saída registrada com sucesso e sempre que a aba de vendas do dia volta a ser exibida, executando a parte de listagem de HU-003 T024 e HU-005 T023, numerar os pedidos de listagem e aplicar só a resposta do mais recente, em `bendito-delivary-app/src/pages/DiaPage.jsx`, dependente de T020
- [x] T022 [US1] Tratar as falhas da listagem: no `404` da listagem e na recusa de lançamento por dia encerrado ou por dia não encontrado, fazer uma única recarga do dia atual por falha, compartilhada com a recarga do painel da HU-006 (T028 dela) e com a da HU-003 (T037) e da HU-005 (T044), sem recarregar duas vezes, e pedir a listagem e o resumo do dia novo, descartando as linhas do dia anterior; na falha de rede e no `500`, mostrar o aviso, manter as últimas linhas e oferecer `Tentar de novo`, desabilitado durante o pedido; na falha da primeira listagem, só o aviso e o botão; na falha da recarga do dia atual, o mesmo aviso com o botão repetindo a recarga, em `bendito-delivary-app/src/pages/DiaPage.jsx` e `bendito-delivary-app/src/components/ListaMovimentos.jsx`, dependente de T021

**Checkpoint**: a História 1 funciona sozinha e entra no primeiro pedido de merge. A listagem acompanha o operador e nunca mostra um estado falso.

---

## Fase 3: História 2, estornar uma movimentação lançada por engano (Prioridade: P1)

**Meta**: o operador estorna com confirmação, a movimentação fica marcada com a data e a hora, os totais do resumo e do histórico deixam de somá-la, e as recusas são tratadas na tela.

**Teste independente**: estornar uma venda e uma saída da gaveta, conferir a marcação, a data e a hora do estorno e os totais recalculados, desistir de um estorno na confirmação e tentar estornar de novo e em dia encerrado.

### Testes da História 2 (obrigatórios)

- [x] T023 [P] [US2] Teste unitário de `LancamentoService.estornar`, com repositórios, guarda e `Clock` simulados, cobrindo a ordem das verificações (dia inválido ou inexistente com `Dia não encontrado.` sem chamar a guarda; dia encerrado pela guarda sem ler o lançamento; `lancamentoId` inválido, inexistente ou de outro dia com `Movimentação não encontrada.`; já estornado com `Esta movimentação já foi estornada.` sem gravar), a gravação de `estornado_em` com o horário do `Clock` e nada mais, o caso em que a gravação não muda nenhuma linha tratado como já estornado, e o DTO devolvido com `estornado` `true`, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/LancamentoEstornoServiceTest.java`
- [x] T024 [P] [US2] Teste que confere que as duas mensagens novas de `MensagensLancamento`, `Movimentação não encontrada.` e `Esta movimentação já foi estornada.`, coincidem texto a texto com o contrato, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/MensagensLancamentoEstornoTest.java`
- [x] T025 [P] [US2] Teste de ponta a ponta de API do `POST /api/v1/dias/{diaId}/lancamentos/{lancamentoId}/estorno` com PostgreSQL real, cobrindo `200` com o lançamento estornado e `estornadoEm` com fuso, estorno de venda, de saída da gaveta, de saída por Conta/PIX e de sangria, os demais campos e o `registrado_em` iguais aos de antes, nenhum lançamento excluído, corpo enviado ignorado, a listagem depois do estorno com a linha marcada, `422` com `Esta movimentação já foi estornada.` no segundo estorno sem mudar `estornado_em`, `422` com a mensagem de dia encerrado num dia encerrado (inclusive com `lancamentoId` inválido, pela ordem), `404` com `Movimentação não encontrada.` para `lancamentoId` inexistente, de outro dia, `abc`, `+5`, `-5` e `99999999999999999999`, `404` com `Dia não encontrado.` para `diaId` inexistente e `abc`, zeros à esquerda aceitos nos dois identificadores, um estorno feito com o relógio depois da meia-noite gravado com a data do momento, posterior à `dataInicio` do dia, e nenhum lançamento alterado nas recusas, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/LancamentoEstornoIT.java`
- [x] T026 [P] [US2] Teste de regressão de concorrência, disparando dois estornos simultâneos da mesma movimentação e conferindo um `200`, um `422` de já estornada e um único `estornado_em`, e disparando um estorno e o encerramento do mesmo dia ao mesmo tempo e conferindo que o estorno entrou antes e a movimentação está fora dos totais do dia encerrado, ou foi recusado como dia encerrado sem `estornado_em`, e nunca há estorno gravado em dia encerrado, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/LancamentoEstornoConcorrenciaIT.java`
- [x] T027 [P] [US2] Por referência, executar as partes `[condicionado HU-007]` dos testes da HU-002: o dia só com movimentações estornadas aceito pela validação (T014 dela, `DiaValidationTest.java`) e encerrado pela API (T015, `DiaControllerIT.java`), a recusa de estorno em dia encerrado pela guarda (T027, `DiaLancamentoGuardTest.java`), a tentativa de estorno que não muda os valores do dia encerrado (T029, `DiaImutabilidadeIT.java`) e os totais do histórico sem os estornados, com `totalLancamentos` contando todos (T037, `DiaHistoricoIT.java`), em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/`
- [x] T028 [P] [US2] Por referência, executar as tarefas `[condicionado HU-007]` de teste da HU-006: T016 (`ResumoDiaEstornoIT.java`, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/`) e as partes de estorno de T023, T024 e T025 (`PainelResumoAtualizacao.test.jsx`, `painel-atualizacao-desktop.spec.js` e `painel-atualizacao-mobile.spec.js`, em `bendito-delivary-app/tests/`)
- [x] T029 [P] [US2] Teste Vitest de `lancamentoService.estornar`, cobrindo sucesso, `404` de dia, `404` de movimentação, `422` de dia encerrado, `422` de já estornada, `500` e falha de rede, e o repasse do status e da mensagem da falha, em `bendito-delivary-app/tests/unit/lancamentoServiceEstornar.test.js`
- [x] T030 [P] [US2] Teste Vitest do estorno na listagem, conferindo que `Estornar` mostra `Confirmar estorno` e `Cancelar` na linha com o foco em `Cancelar`, que só uma linha fica em confirmação por vez e abrir a de outra fecha a anterior sem chamar o serviço, que `Cancelar` fecha sem chamar o serviço e devolve o foco a `Estornar`, que `Confirmar estorno` fica desabilitado durante o pedido e um segundo toque não chama o serviço de novo, que o sucesso pede de novo a listagem e o resumo e leva o foco à linha estornada, que `422` de dia encerrado e `404` de dia não encontrado mostram a mensagem e seguem a recarga única do dia atual, que `404` de movimentação mostra `Movimentação não encontrada.`, fecha a confirmação e pede a listagem, que `422` de já estornada mostra `Esta movimentação já foi estornada.`, fecha a confirmação e pede a listagem e o resumo, e que `500` e falha de rede mostram `Não foi possível estornar a movimentação.` em `role="alert"`, mantêm a confirmação aberta com o botão habilitado e não mudam nada, em `bendito-delivary-app/tests/unit/ListaMovimentosEstorno.test.jsx`
- [x] T031 [P] [US2] Teste Playwright em computador do estorno de uma venda e de uma saída da gaveta com o painel recalculado sem recarregar a página, da desistência na confirmação, da ausência de `Estornar` na estornada, do segundo estorno por uma segunda aba, do estorno por uma aba aberta antes do fechamento e da falha de rede, em `bendito-delivary-app/tests/e2e/estorno-desktop.spec.js`
- [x] T032 [P] [US2] Teste Playwright em largura de celular dos mesmos fluxos de T031, em `bendito-delivary-app/tests/e2e/estorno-mobile.spec.js`

### Implementação da História 2

- [x] T033 [US2] Acrescentar à constante única `MensagensLancamento` as mensagens `Movimentação não encontrada.` e `Esta movimentação já foi estornada.`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/lancamento/MensagensLancamento.java`
- [x] T034 [US2] Acrescentar a `ILancamentoRepository` e a `LancamentoRepositoryImpl` o `buscarPorIdNoDia(id, diaId)` e o `marcarEstornado(id, diaId, instante)`, este com `UPDATE lancamento SET estornado_em = ? WHERE id = ? AND dia_id = ? AND estornado_em IS NULL` devolvendo a quantidade de linhas alteradas, sem exclusão e sem alterar outra coluna, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/lancamento/ILancamentoRepository.java` e `LancamentoRepositoryImpl.java`, dependente de T005
- [x] T035 [US2] Acrescentar a `ILancamentoService` e a `LancamentoService` o `estornar(diaId, lancamentoId)`, ponto de entrada chamado pelo controlador, com a transação aberta nesse método, na ordem do contrato: conferir o `diaId` por `IdRotaFormato` e a existência do dia; chamar `DiaLancamentoGuard`, que trava o dia e confere o dia em andamento (integração da guarda ao estorno, HU-002 T034 por referência); conferir o `lancamentoId` por `IdRotaFormato` e ler o lançamento com `buscarPorIdNoDia`; recusar o já estornado; gravar com `marcarEstornado` e o horário do `Clock` do restaurante, tratando zero linhas alteradas como já estornado; devolver o DTO, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/lancamento/ILancamentoService.java` e `LancamentoService.java`, dependente de T033 e T034
- [x] T036 [US2] Acrescentar ao `LancamentoController` o `POST /api/v1/dias/{diaId}/lancamentos/{lancamentoId}/estorno`, com os dois identificadores recebidos como `String`, sem ler corpo, resposta `200` com o lançamento estornado, sem rota de alteração nem de exclusão, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/lancamento/LancamentoController.java`, dependente de T035
- [x] T037 [P] [US2] Acrescentar `estornado_em IS NULL` às somas da consulta do resumo da HU-006, sem mudar nenhum campo da resposta, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/ResumoDiaRepositoryImpl.java`, dependente de T001
- [x] T038 [P] [US2] Acrescentar `estornado_em IS NULL` às somas de entradas, despesas, sangrias e resultado do histórico da HU-002 (parte condicionada de T006 dela), mantendo `totalLancamentos` e a regra de dia sem movimentações contando todos, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/DiaRepositoryImpl.java`, dependente de T001
- [x] T039 [P] [US2] Implementar `lancamentoService.estornar(diaId, lancamentoId)` no front-end, que chama `POST /api/v1/dias/{diaId}/lancamentos/{lancamentoId}/estorno` sem corpo e devolve o lançamento estornado, preservando o status e a mensagem da falha, em `bendito-delivary-app/src/services/lancamentoService.js`, dependente de T008
- [x] T040 [US2] Acrescentar ao componente da listagem o `Estornar` nas linhas não estornadas com o dia em andamento, a confirmação na própria linha com `Confirmar estorno` e `Cancelar`, uma linha por vez, o foco em `Cancelar` ao abrir e de volta em `Estornar` ao cancelar, `Confirmar estorno` desabilitado e toques ignorados durante o pedido e reabilitado na falha, e o aviso do estorno em `role="alert"`, em `bendito-delivary-app/src/components/ListaMovimentos.jsx`, dependente de T022 e T039
- [x] T041 [US2] Ligar o estorno à tela do dia: chamar `lancamentoService.estornar` com o `diaId` exibido; no sucesso, pedir de novo a listagem e o resumo (HU-006 T030 por referência) e levar o foco à linha estornada; tratar as recusas como o contrato do front-end descreve, reaproveitando a recarga única do dia atual de T022, em `bendito-delivary-app/src/pages/DiaPage.jsx`, dependente de T040

**Checkpoint**: as Histórias 1 e 2 funcionam. O operador acha o lançamento errado, estorna com confirmação e vê os totais corrigidos.

---

## Fase 4: Acabamento e pontos transversais

**Meta**: fechar a entrega com a suíte completa, a documentação de versão e a validação do guia rápido.

> **Nota**: T042 e T043 entram no primeiro pedido de merge e são completadas no segundo; T044, T045 e T046 são executadas em cada pedido, só sobre o que ele entrega; T047 e T048 são do repositório de documentação e não pertencem a nenhum dos pedidos de código.

- [x] T042 [P] Registrar a funcionalidade no `CHANGELOG.md` do back-end, em `bendito-delivary-api/CHANGELOG.md`
- [x] T043 [P] Registrar a funcionalidade no `CHANGELOG.md` do front-end, em `bendito-delivary-app/CHANGELOG.md`
- [x] T044 Rodar a suíte completa dos dois repositórios: unitários, regressão, ponta a ponta de API, Vitest e Playwright nas duas larguras
- [x] T045 Executar os cenários do [quickstart.md](./quickstart.md) e registrar o resultado
- [x] T046 [P] Conferir que nenhum texto de interface tem emoji, travessão ou código de história, conforme os Artigos III, IV e VII
- [x] T047 [P] Conferir que os testes Playwright do protótipo `prototipo/tests/e2e/caixa-do-dia.spec.js`, `pedidos.spec.js`, `fechamento-e-historico.spec.js` e `redacao.spec.js` continuam passando, inclusive o teste da ordem da listagem acrescentado por esta especificação, no repositório de documentação
- [x] T048 [P] Ao especificar a HU-008, a HU-010, a HU-011, a HU-015 e a HU-017, partir do contrato desta história: a HU-008 usa o resumo que já exclui os estornados; a HU-010 pede a listagem do dia encerrado e mostra a data e a hora do estorno sem oferecer estorno; a HU-011 exporta `estornadoEm`; a HU-015 lança a venda com origem `PEDIDO`, que aparece na listagem; e a HU-017 deriva o cancelado do `estornado_em` da venda ligada e cancela chamando `LancamentoService.estornar`, sem estendê-lo; a listagem e o resumo são pedidos de novo ao voltar à aba de vendas do dia (spec 017). Conferido em 02/12/2026: as specs 008, 010, 011, 015 e 017 já partem deste contrato.

---

## Dependências e ordem de execução

### Dependências de fase

- **Preparação (Fase 1)**: depende da HU-001 a HU-006 implementadas.
- **História 1 (Fase 2)**: depende da Preparação.
- **História 2 (Fase 3)**: depende da História 1, porque o estorno é oferecido na listagem. Entra no segundo pedido de merge.
- **Acabamento (Fase 4)**: depende das histórias escolhidas para a entrega.

### Dependências externas

- HU-001 entrega a tela do dia e `totalLancamentos`, que continua contando todos.
- HU-002 entrega a guarda, as mensagens de dia, o encerramento usado nos testes e o histórico. As partes condicionadas de T006, T014, T015, T027, T029, T034 e T037 dela, e os passos condicionados dos cenários 3, 7 e 9 do guia rápido dela, são executados por esta história no segundo pedido, por referência (T027, T035, T038 e T045).
- HU-003, HU-004 e HU-005 entregam o lançamento, o `LancamentoDTO`, `MensagensLancamento` e as constantes de nomes. A parte de listagem de HU-003 T024 e HU-005 T023 é executada em T021, e os testes HU-003 T021 e HU-005 T020 ficam executáveis com ela.
- HU-006 entrega o resumo, o painel e a V7. T016, T030 e as partes de estorno de T023, T024 e T025 dela, e o cenário 13 do guia rápido dela, são executados por esta história no segundo pedido, por referência (T028, T041 e T045).
- HU-013 entrega a autenticação do administrador. A resposta `401` do contrato é testada nela.
- HU-017 cancela o pedido pelo estorno da venda ligada, sem estender o estorno (T048).

### Dentro de cada história

- Os testes são escritos antes e falham antes da implementação.
- Migration e DTOs antes do repositório, o repositório antes do serviço, o serviço antes da rota.
- O serviço de API do front-end antes da tela.
- As tarefas que editam o mesmo arquivo seguem a ordem dos números: `LancamentoService.java` (T006, T035), `LancamentoController.java` (T007, T036), `LancamentoRepositoryImpl.java` (T005, T034), `lancamentoService.js` (T008, T039), `ListaMovimentos.jsx` (T019, T022, T040) e `DiaPage.jsx` (T020, T021, T022, T041).

### Oportunidades de paralelismo

- As tarefas de teste marcadas com `[P]` de uma mesma história rodam em paralelo.
- T037 e T038 rodam em paralelo com as tarefas de `business/lancamento`, porque editam arquivos de `business/dia`.
- As tarefas de back-end e de front-end de uma mesma história rodam em paralelo quando não compartilham arquivo.

---

## Estratégia de implementação

### Primeiro a História 1

1. Concluir a Preparação.
2. Concluir a História 1.
3. Parar e validar a listagem de forma independente, com os cenários 1 a 8.
4. Seguir para a História 2.

### Entrega incremental

1. Primeiro pedido de merge: Preparação e História 1 (T001 a T022), com T042 a T046 sobre o que ele entrega. A tela mostra a listagem; nada estorna ainda, então os totais continuam certos sem o filtro dos estornados. Executa os cenários 1 a 8 do guia rápido.
2. Segundo pedido de merge: História 2 (T023 a T041), com as tarefas condicionadas das HU-002 e HU-006 por referência e T042 a T046 sobre o que ele entrega. Executa os cenários 9 a 16 deste guia, o cenário 13 do guia da HU-006 e os passos condicionados dos cenários 3, 7 e 9 do guia da HU-002.
3. Cada pedido pode ir sem quebrar os anteriores. O primeiro muda a resposta de registro (dois campos a mais) e a tela do dia (pede a listagem), e ajusta no mesmo pedido os testes das HU-001 a HU-006 que isso afeta (T013 e T020).

---

## Notas

- `[P]` indica arquivos diferentes e sem dependência de tarefa incompleta.
- O rótulo `[Story]` liga a tarefa à história de usuário, para rastreabilidade.
- Conferir que os testes falham antes de implementar.
- Commitar por tarefa ou por grupo lógico, com o código e os testes dele no mesmo commit.
- Nenhum lançamento é alterado além de `estornado_em` nem excluído. O estorno não pode ser desfeito.
- Os totais são sempre do servidor. A tela nunca os calcula.
