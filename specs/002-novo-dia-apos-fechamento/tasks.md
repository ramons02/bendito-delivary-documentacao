# Tarefas: Novo dia após o fechamento

**Entrada**: Documentos de desenho em `/specs/002-novo-dia-apos-fechamento/`
**Pré-requisitos**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/)
**Dependência de história**: a HU-001 entrega o módulo `dia`, a tabela `dia`, a leitura `GET /api/v1/dias/atual` e a restrição de um único dia em andamento. Esta história começa com esse módulo existente.

**Testes**: Obrigatórios pelo Artigo XI da constituição. Toda história traz testes unitários, de regressão, ponta a ponta de API, Playwright de tela em computador e em largura de celular e Vitest no front-end, no mesmo pedido de merge.

**Organização**: as tarefas são agrupadas por história de usuário para permitir implementação e teste independentes.

## Formato: `[ID] [P?] [Story] Descrição`

- **[P]**: pode rodar em paralelo, em arquivos diferentes e sem dependência de tarefa incompleta.
- **[Story]**: história de usuário à qual a tarefa pertence, por exemplo US1, US2, US3.
- Cada tarefa cita o caminho de arquivo exato.

## Convenções de caminho

O back-end e o front-end vivem em repositórios próprios, conforme o Artigo XIII da constituição:

- Back-end: `bendito-delivary-api/`, no pacote `br.com.beneditofogao`, com o padrão `core/` mais `business/` do Artigo XII.
- Front-end: `bendito-delivary-app/`.

O módulo `dia` segue o padrão real do módulo `cardapio`: `DiaModel`, `DiaDTO`, `DiaMapper`, `IDiaRepository`, `DiaRepositoryImpl`, `IDiaService`, `DiaService`, `IDiaValidation`, `DiaValidation` e `DiaController`, mais a guarda `DiaLancamentoGuard`. `LancamentoModel` e as suas interfaces e implementações vivem em `business/lancamento`, no mesmo padrão. O `DiaModel` e o `LancamentoModel` estendem o `BaseModel` do `core/` (id `Long`, `dataHoraCriacao`), com `ativo` sempre verdadeiro. As exceções ficam em `core/exceptions`. Testes unitários terminam em `Test` (JUnit e Mockito, sem Spring); ponta a ponta e regressão terminam em `IT` (PostgreSQL real). Migrations: V2 cria `dia` e `lancamento` (HU-001), V3 adiciona `encerrado_em` (esta história), V4 traz os campos de venda (HU-003).

**Dependência da HU-007**: a coluna `estornado_em` do lançamento é entregue pela HU-007, especificada em `specs/007-listar-e-estornar-movimentacoes` (migration V8). As tarefas marcadas com `[condicionado HU-007]` só rodam depois dela.

---

## Fase 1: Preparação (infraestrutura compartilhada)

**Meta**: estender o módulo `dia` da HU-001 com o momento do encerramento, a transação de encerramento e a guarda de escrita, sem alterar o `core/`.

- [x] T001 Criar a migration que adiciona `encerrado_em` à tabela `dia`, com a restrição de que um dia encerrado tenha `encerrado_em` preenchido e um dia em andamento o tenha nulo, em `bendito-delivary-api/src/main/resources/db/migration/`, na versão V3, logo depois da V2 da HU-001, conforme o plano
- [x] T002 [P] Estender `DiaModel` (que estende `BaseModel`, com `ativo` sempre verdadeiro e `criadoEm` igual a `data_hora_criacao`) com o campo `encerradoEm`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/DiaModel.java`
- [x] T003 [P] Estender `DiaDTO` com `encerradoEm`, `totalLancamentos`, `totalEntradas`, `totalDespesas`, `totalSangrias` e `resultado`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/DiaDTO.java`
- [x] T004 Estender `DiaMapper` para mapear `encerrado_em` e os campos de resumo, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/DiaMapper.java`, dependente de T002 e T003
- [x] T005 [P] Estender `IDiaRepository` com `buscarPorId`, `buscarEmAndamentoParaAtualizacao`, `encerrar`, `inserirNovoDia`, `listarEncerradosComResumo` e `existeLancamento`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/IDiaRepository.java`
- [x] T006 [P] Implementar `DiaRepositoryImpl` com `JdbcTemplate` e SQL explícito, incluindo `SELECT ... FOR UPDATE` na leitura do dia em andamento e o cálculo de entradas, despesas, sangrias e resultado conforme o Artigo VIII, excluindo os lançamentos estornados dos totais quando a coluna `estornado_em` da HU-007 existir (antes disso nenhum está estornado) e contando todos em `totalLancamentos`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/DiaRepositoryImpl.java`, dependente de T005
- [x] T007 Estender `IDiaValidation` e `DiaValidation` com a interpretação do `diaId` recebido como texto decimal e a recusa de dia inexistente ou de formato inválido com `404` `DIA_NAO_ENCONTRADO`, a regra que recusa o fechamento de um dia sem nenhuma movimentação registrada, contando a movimentação estornada como registrada, a comparação do `diaId` recebido com o do dia em andamento e a validação de dia em andamento para qualquer escrita, na ordem: campo, existência do dia, dia em andamento, dia sem movimentações, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/IDiaValidation.java` e `DiaValidation.java`, dependente de T006
- [x] T008 Implementar `DiaService.encerrarDia(diaId)` com transação única, marcando o dia como encerrado e criando o novo dia vazio com a data e a hora locais do restaurante, obtidas do fuso configurado no servidor, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/DiaService.java`, dependente de T004, T006 e T007
- [x] T009 Criar a guarda compartilhada `DiaLancamentoGuard` que valida, na mesma transação da gravação, que o dia informado é o dia em andamento para criação, estorno e cancelamento de lançamento, e que concentra as mensagens fixas de recusa do contrato, inclusive `Dia não encontrado.` do `DIA_NAO_ENCONTRADO`, como constante única, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/DiaLancamentoGuard.java`, dependente de T006
- [x] T010 Implementar `DiaController` com `POST /api/v1/dias/atual/encerrar`, que recebe o `diaId` exibido na tela como texto decimal, e `GET /api/v1/dias/encerrados`, sem expor os endpoints genéricos de escrita do `GenericController`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/DiaController.java`, dependente de T008
- [x] T011 [P] Implementar `diaService.encerrarDia(diaId)` e `diaService.listarEncerrados()` no front-end, em `bendito-delivary-app/src/services/diaService.js`
- [x] T012 [P] Criar o esqueleto do front-end com Vite e React, caso a HU-001 ainda não tenha criado, em `bendito-delivary-app/`, com `package.json`, `vite.config.js` e `src/main.jsx`

**Checkpoint**: o back-end encerra o dia e cria o novo em uma transação só, a guarda de escrita existe e o front-end tem o serviço de API pronto. Nenhuma tela nova ainda.

---

## Fase 2: História 1, continuar lançando em um dia novo logo após o fechamento (Prioridade: P1)

**Meta**: o fechamento concluído deixa o dia seguinte pronto, vazio e com os formulários disponíveis, sem etapa extra.

**Teste independente**: fechar um dia com lançamentos, conferir que a tela de vendas volta com um dia novo, com totais zerados e formulários disponíveis, e registrar uma venda nesse novo dia.

### Testes da História 1 (obrigatórios)

> **Nota: escrever estes testes primeiro e conferir que falham antes da implementação.**

- [x] T013 [P] [US1] Teste unitário do `DiaService.encerrarDia(diaId)` cobrindo encerramento, criação do novo dia, desfazimento em falha e recusa de dia já encerrado, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/DiaServiceTest.java`
- [x] T014 [P] [US1] Teste unitário da validação que recusa fechar dia sem movimentações, recusa `diaId` inexistente ou de formato inválido com `DIA_NAO_ENCONTRADO`, confere a ordem das verificações, recusa `diaId` diferente do dia em andamento e aceita o dia só com movimentações estornadas (esse caso é `[condicionado HU-007]`), em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/DiaValidationTest.java`
- [x] T015 [P] [US1] Teste de ponta a ponta de API do `POST /api/v1/dias/atual/encerrar`, cobrindo resposta `200`, persistência do novo dia, exatamente um dia em andamento, a recusa de dia sem movimentações, a recusa de corpo sem `diaId` e, `[condicionado HU-007]`, o fechamento de dia só com estornos, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/DiaControllerIT.java`
- [x] T015B [P] [US1] Teste de ponta a ponta de API do `404` `DIA_NAO_ENCONTRADO` com a mensagem fixa `Dia não encontrado.`: fechamento com `diaId` inexistente e com `diaId` não numérico, sem erro `500` e sem mudar o dia em andamento, e a ordem das verificações, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/DiaNaoEncontradoIT.java`
- [x] T016 [P] [US1] Teste de regressão da atomicidade, forçando falha na criação do novo dia e conferindo que o dia continua em andamento, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/DiaTransicaoRegressaoIT.java`
- [x] T017 [P] [US1] Teste de regressão de duas tentativas de encerramento simultâneas, conferindo uma resposta `200`, uma recusa e apenas um dia novo, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/DiaEncerramentoConcorrenteIT.java`
- [x] T017B [P] [US1] Teste de regressão da aba desatualizada: encerra o dia A, lança no novo dia B, tenta encerrar com o `diaId` do dia A e confere recusa `422` com o dia B intacto e em andamento, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/DiaAbaDesatualizadaRegressaoIT.java`
- [x] T018 [P] [US1] Teste unitário do fuso do restaurante, conferindo que a data e a hora do novo dia vêm do relógio e do fuso do servidor, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/DiaFusoTest.java`
- [X] T019 [P] [US1] Teste Vitest de `diaService.encerrarDia(diaId)`, em `bendito-delivary-app/tests/unit/diaService.test.js` (coberta em `bendito-delivary-app/src/services/diaService.test.js`)
- [x] T020 [P] [US1] Teste Vitest da tela do dia depois do fechamento, com totais zerados e formulários disponíveis, em `bendito-delivary-app/tests/unit/DiaPage.test.jsx`
- [x] T021 [P] [US1] Teste Playwright de tela em computador do fechamento e do dia novo, em `bendito-delivary-app/tests/e2e/fechamento-desktop.spec.js`
- [x] T022 [P] [US1] Teste Playwright de tela em largura de celular do fechamento e do dia novo, em `bendito-delivary-app/tests/e2e/fechamento-mobile.spec.js`

### Implementação da História 1

- [x] T023 [US1] Adicionar a ação de encerrar o caixa na tela do dia, com confirmação, enviando o `diaId` exibido, em `bendito-delivary-app/src/pages/DiaPage.jsx`, dependente de T008 e T011
- [x] T024 [US1] Depois do encerramento, descartar o estado da tela e recarregar o dia atual com `GET /api/v1/dias/atual`, sem montar o novo dia localmente, em `bendito-delivary-app/src/pages/DiaPage.jsx`, dependente de T023
- [x] T025 [US1] Garantir que a tela do dia carregue o dia em andamento atual ao abrir e depois de recarregar a página, em `bendito-delivary-app/src/pages/DiaPage.jsx`, dependente de T024
- [x] T026 [US1] Exibir a mensagem de fechamento concluído e os totais zerados do novo dia, em `bendito-delivary-app/src/pages/DiaPage.jsx`, dependente de T024

**Checkpoint**: a História 1 está funcional e testável de forma independente. O fechamento gera o dia novo e a operação continua sem etapa extra.

---

## Fase 3: História 2, proteger o dia encerrado contra qualquer escrita (Prioridade: P2)

**Meta**: nenhuma escrita entra em um dia encerrado, inclusive lançamento novo, estorno ou cancelamento por uma tela aberta antes do fechamento, e a tela passa a mostrar o dia em andamento atual.

**Teste independente**: encerrar um dia, tentar lançar, estornar ou cancelar nele e conferir que o sistema recusa a operação e informa que o dia está encerrado.

### Testes da História 2 (obrigatórios)

- [x] T027 [P] [US2] Teste unitário da guarda que recusa lançamento, estorno e cancelamento em dia encerrado ou que não é mais o dia em andamento, recusa dia inexistente ou id inválido com `DIA_NAO_ENCONTRADO`, e confere que as mensagens fixas coincidem com as do contrato (o caso de estorno é `[condicionado HU-007]`), em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/DiaLancamentoGuardTest.java`
- [x] T028 [P] [US2] Teste de regressão de ponta a ponta de API que lança antes do fechamento, encerra, tenta lançar de novo, inclusive em dia inexistente, e confere que nada é gravado, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/DiaLancamentoGuardIT.java`
- [x] T029 [P] [US2] Teste de imutabilidade que confere que o recurso do dia não expõe rota de escrita além do encerramento e que os valores do dia encerrado não mudam depois das tentativas de escrita (a tentativa de estorno é `[condicionado HU-007]`), em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/DiaImutabilidadeIT.java`
- [X] T030 [P] [US2] Teste Vitest do tratamento da mensagem de dia encerrado e de dia não encontrado e da recarga do dia atual, em `bendito-delivary-app/tests/unit/diaEncerrado.test.jsx` (feita em 03/12/2026)
- [x] T031 [P] [US2] Teste Playwright em computador da aba aberta antes do fechamento, em `bendito-delivary-app/tests/e2e/dia-encerrado-desktop.spec.js`
- [x] T032 [P] [US2] Teste Playwright em largura de celular da aba aberta antes do fechamento, em `bendito-delivary-app/tests/e2e/dia-encerrado-mobile.spec.js`

### Implementação da História 2

- [x] T033 [US2] Quando as rotas das HU-003 e HU-005 existirem, integrar `DiaLancamentoGuard` às rotas de criação de venda e de saída das HU-003 e HU-005 (`POST /api/v1/dias/{diaId}/lancamentos`), em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/lancamento/`, dependente de T009
- [x] T034 [US2] Quando as rotas das HU-007 e HU-017 existirem, integrar `DiaLancamentoGuard` ao estorno da HU-007, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/lancamento/`, e ao cancelamento de pedido da HU-017, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/pedido/`, dependente de T009. O estorno chama a guarda desde a spec 007 (T035 dela). A parte do cancelamento de pedido passa a ser executada pela spec 017, na T012 dela, que chama a guarda por referência a esta tarefa
- [x] T035 [US2] Reconhecer pela mensagem fixa do contrato a resposta `422` de dia encerrado e a `404` de dia não encontrado no front-end, mostrando a mensagem e recarregando o dia atual, em `bendito-delivary-app/src/services/diaService.js` e `bendito-delivary-app/src/pages/DiaPage.jsx`, dependente de T011
- [x] T036 [US2] Esconder ou desabilitar as ações de lançamento, estorno e cancelamento quando o dia exibido estiver encerrado, em `bendito-delivary-app/src/pages/DiaPage.jsx`, dependente de T035

**Checkpoint**: as Histórias 1 e 2 funcionam de forma independente. O dia encerrado é imutável e nenhuma tela antiga grava nele.

---

## Fase 4: História 3, consultar o dia encerrado no histórico (Prioridade: P3)

**Meta**: o dia encerrado aparece no histórico imediatamente após o fechamento, com os valores e a quantidade de lançamentos do fechamento, e não muda em consultas posteriores.

**Teste independente**: encerrar um dia com movimentações, abrir o histórico e conferir que o dia aparece com os valores e a quantidade de lançamentos do fechamento, e que esses valores não mudam em consultas posteriores.

### Testes da História 3 (obrigatórios)

- [x] T037 [P] [US3] Teste de ponta a ponta de API do `GET /api/v1/dias/encerrados`, cobrindo ordem do mais recente para o mais antigo, valores do fechamento, `totalLancamentos` contando todos os lançamentos, totais sem os estornados (`[condicionado HU-007]`), dia encerrado sem movimentação, lista vazia, persistência do novo dia e do dia encerrado depois de recarregar e ausência de rota de escrita, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/DiaHistoricoIT.java`
- [x] T038 [P] [US3] Teste Vitest da tela de histórico mínimo, incluindo o estado sem dias encerrados e os valores do dia, em `bendito-delivary-app/tests/unit/HistoricoPage.test.jsx`
- [x] T039 [P] [US3] Teste Playwright em computador do dia encerrado no histórico, em `bendito-delivary-app/tests/e2e/historico-desktop.spec.js`
- [x] T040 [P] [US3] Teste Playwright em largura de celular do dia encerrado no histórico, em `bendito-delivary-app/tests/e2e/historico-mobile.spec.js`

### Implementação da História 3

- [x] T041 [US3] Implementar `HistoricoPage` com a listagem mínima dos dias encerrados, mostrando data, hora, momento do encerramento, quantidade de lançamentos e os valores de entradas, despesas, sangrias e resultado, sem a lista de movimentações, que é da HU-010, em `bendito-delivary-app/src/pages/HistoricoPage.jsx`, dependente de T011
- [x] T042 [US3] Exibir o estado sem dias encerrados com mensagem própria, em `bendito-delivary-app/src/pages/HistoricoPage.jsx`, dependente de T041
- [x] T043 [US3] Ligar a aba de histórico à navegação do sistema, reaproveitando a estrutura da HU-001, em `bendito-delivary-app/src/App.jsx`, dependente de T041
- [x] T044 [US3] Deixar o dia encerrado somente leitura na interface, sem ação de lançar, alterar, estornar, cancelar ou reabrir, em `bendito-delivary-app/src/pages/HistoricoPage.jsx`, dependente de T041

**Checkpoint**: as três histórias funcionam de forma independente. O dia encerrado está no histórico, imutável e completo.

---

## Fase 5: Acabamento e pontos transversais

**Meta**: fechar a entrega com a suíte completa, a documentação de versão e a validação do guia rápido.

- [x] T045 [P] Registrar a funcionalidade no `CHANGELOG.md` do back-end, em `bendito-delivary-api/CHANGELOG.md`
- [x] T046 [P] Registrar a funcionalidade no `CHANGELOG.md` do front-end, em `bendito-delivary-app/CHANGELOG.md`
- [x] T047 Rodar a suíte completa dos dois repositórios: unitários, regressão, ponta a ponta de API, Vitest e Playwright nas duas larguras
- [x] T048 Executar os cenários do [quickstart.md](./quickstart.md) e registrar o resultado
- [x] T049 [P] Conferir que nenhum texto de interface tem emoji, travessão ou código de história, conforme os Artigos III, IV e VII

---

## Dependências e ordem de execução

### Dependências de fase

- **Preparação (Fase 1)**: depende da HU-001 implementada no módulo `dia`.
- **História 1 (Fase 2)**: depende da Preparação.
- **História 2 (Fase 3)**: depende da Preparação e da História 1.
- **História 3 (Fase 4)**: depende da Preparação e da História 1.
- **Acabamento (Fase 5)**: depende de todas as histórias escolhidas para a entrega.

### Dependências entre histórias

- **História 1 (P1)**: núcleo da funcionalidade. Sem ela, não há dia novo.
- **História 2 (P2)**: depende da transição da História 1 para ter um dia encerrado real. A guarda em si é independente, mas o teste de regressão usa o fechamento.
- **História 3 (P3)**: depende da História 1 para ter um dia encerrado. A listagem lê os dias encerrados existentes.

### Dependências externas

- As tarefas T033 e T034 só entram quando as rotas das HU-003, HU-005, HU-007 e HU-017 existirem. Até lá, a guarda é validada pelos testes T027 a T029 com lançamentos de teste do próprio módulo.
- A HU-007, especificada em `specs/007-listar-e-estornar-movimentacoes` (migration V8), entrega a coluna `estornado_em` do lançamento e a rota de estorno. Os testes marcados `[condicionado HU-007]` (T014, T015, T027, T029 e T037) e o cálculo dos totais sem estornados só rodam depois dela; antes disso nenhum lançamento está estornado. Dono único: as partes condicionadas de T006, T014, T015, T027, T029, T034 e T037 e os passos condicionados dos cenários 3, 7 e 9 do guia rápido são executados no segundo pedido de merge da HU-007, por referência (tarefas T027, T035, T038 e T045 da spec 007).
- A resposta `401` do contrato é testada na HU-013 e fica fora desta entrega.

- HU-001 entrega o módulo `dia`, a tabela `dia`, a leitura do dia atual e a restrição de um único dia em andamento.
- HU-003 e HU-005 entregam as rotas de criação de venda e de saída, onde a guarda da História 2 é aplicada.
- HU-007 e HU-017 entregam as rotas de estorno (com a coluna `estornado_em`) e de cancelamento, onde a guarda da História 2 também é aplicada.
- HU-006 e HU-019 definem as fórmulas de resumo e de período usadas nos valores do histórico mínimo.
- HU-008 estende a operação de encerramento com a conferência cega, o troco inicial, o valor esperado, o valor contado e a quebra, sem duplicar a transição.
- HU-009 e HU-010 estendem a listagem e o detalhe do histórico, que aqui ficam no mínimo somente leitura.
- HU-013 entrega a autenticação do administrador, que protege as rotas.

### Dentro de cada história

- Os testes são escritos antes e falham antes da implementação.
- Model, DTO e Mapper antes do repositório, do serviço e do controlador.
- A transação e o bloqueio da linha do dia antes de expor a rota.
- A tela só é ligada depois que o serviço de API do front-end existe.

### Oportunidades de paralelismo

- As tarefas de teste marcadas com `[P]` de uma mesma história rodam em paralelo.
- As tarefas de back-end e de front-end de uma mesma história rodam em paralelo quando não compartilham arquivo.
- As Histórias 2 e 3 podem ser tocadas em paralelo por pessoas diferentes depois que a História 1 estiver pronta.

---

## Estratégia de implementação

### Primeiro a História 1

1. Concluir a Preparação.
2. Concluir a História 1.
3. Parar e validar a História 1 de forma independente.
4. Seguir para a História 2, depois para a História 3.

### Entrega incremental

1. Preparação mais História 1: o fechamento gera o dia novo. Essa é a entrega mínima.
2. História 2: o dia encerrado deixa de aceitar qualquer escrita.
3. História 3: o dia encerrado fica consultável no histórico mínimo.
4. Cada história pode ir para o pedido de merge sem quebrar as anteriores.

### Estratégia com mais de uma pessoa

1. A Preparação é feita em conjunto.
2. Depois dela, uma pessoa fica com a História 1, outra com os testes de regressão da História 2 e outra com a listagem da História 3.
3. As histórias se integram no fim, com a suíte completa.

---

## Notas

- `[P]` indica arquivos diferentes e sem dependência de tarefa incompleta.
- O rótulo `[Story]` liga a tarefa à história de usuário, para rastreabilidade.
- Cada história é completável e testável de forma independente.
- Conferir que os testes falham antes de implementar.
- Commitar por tarefa ou por grupo lógico.
- O dia encerrado nunca recebe escrita: nem lançamento, nem estorno, nem cancelamento, nem alteração, nem reabertura.
- A transição é uma única transação. Não separar o encerramento da criação do novo dia.

## Observações desta execução

- Esta sessão implementou a parte da API. O front-end ficou fora porque `bendito-delivary-app` ainda não tem código nem os componentes de venda e de saída das HU-003 e HU-005. Ficaram pendentes T011, T012, T019 a T026, T030 a T032, T035, T036, T038 a T044 e T046.
- T033 e T034 dependem das rotas das HU-003, HU-005, HU-007 e HU-017. A guarda `DiaLancamentoGuard` está implementada e coberta pelos testes T027 a T029, pronta para ser chamada por essas rotas.
- A coluna `estornado_em` da HU-007 ainda não existe. Antes dela nenhum lançamento está estornado, e os totais do histórico não precisam excluir nada. Os casos condicionados a HU-007 continuam pendentes: parte de T014, T015, T027, T029 e T037.
- A resposta `401` do contrato depende da HU-013 e ficou fora desta entrega.
- T047 teve a parte da API concluída com `mvn -B verify`: 55 testes unitários e 38 testes de integração com PostgreSQL real, todos verdes. A parte de Vitest e Playwright continua pendente com o front-end.
- T048 e T049 não foram concluídas: o guia rápido e os textos de interface dependem do front-end.
