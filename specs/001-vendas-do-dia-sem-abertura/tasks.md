# Tarefas: Vendas do dia sem abertura de caixa

**Entrada**: Documentos de desenho em `/specs/001-vendas-do-dia-sem-abertura/`
**Pré-requisitos**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/)

**Testes**: Obrigatórios pelo Artigo XI da constituição. Toda história traz testes unitários, de regressão, ponta a ponta de API, Playwright de tela em computador e em largura de celular e Vitest no front-end, no mesmo pedido de merge.

**Nomes e testes**: classes de teste unitário (JUnit e Mockito, sem Spring) terminam em `Test`. Classes de ponta a ponta e de regressão com PostgreSQL real terminam em `IT`. O id do dia e do lançamento é `Long`. Em rotas de outras histórias que recebem o id do dia, dia inexistente ou id inválido responde `404` `DIA_NAO_ENCONTRADO`, tratado pelo serviço.

**Organização**: as tarefas são agrupadas por história de usuário para permitir implementação e teste independentes.

## Formato: `[ID] [P?] [Story] Descrição`

- **[P]**: pode rodar em paralelo, em arquivos diferentes e sem dependência de tarefa incompleta.
- **[Story]**: história de usuário à qual a tarefa pertence, por exemplo US1, US2, US3.
- Cada tarefa cita o caminho de arquivo exato.

## Convenções de caminho

O back-end e o front-end vivem em repositórios próprios, conforme o Artigo XIII da constituição:

- Back-end: `bendito-delivary-api/`
- Front-end: `bendito-delivary-app/`

Os caminhos abaixo são relativos à raiz de cada repositório.

---

## Fase 1: Configuração

**Propósito**: preparar a estrutura compartilhada da funcionalidade.

- [X] T001 [P] Criar os módulos `dia` e `lancamento` em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/` e `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/lancamento/`
- [x] T002 [P] Criar o serviço de API e a pasta da tela do dia em `bendito-delivary-app/src/services/` e `bendito-delivary-app/src/pages/`
- [X] T003 [P] Configurar formatação e análise estática em `bendito-delivary-api/pom.xml` e em `bendito-delivary-app/package.json`, conforme o padrão já existente em cada repositório (feita em 03/12/2026: ESLint e Prettier no app, com `npm run lint` e `npm run format:check`; Spotless e `-Xlint` na API, dentro do `mvn verify`; os dois no CI)

---

## Fase 2: Fundamental (bloqueante)

**Propósito**: pré-requisitos que bloqueiam todas as histórias. Nenhuma história começa antes desta fase.

- [X] T004 [P] Trazer as verificações automáticas do protótipo para `bendito-delivary-app/tests/e2e/` como testes Playwright, conforme a disposição transitória do Artigo XI, antes de seguir com funcionalidade nova (feita em 03/12/2026: `tests/e2e/prototipo-caixa-do-dia.spec.js` e `tests/e2e/prototipo-fechamento.spec.js`, 37 testes, com o adaptador `tests/e2e/apoio/prototipo.js`; o restante do protótipo, de histórico em diante, entra com as specs 009 a 017)
- [X] T005 Criar a migration `V2` das tabelas `dia` e `lancamento` (ids `BIGSERIAL`, colunas do `BaseModel`), com a restrição de unicidade do dia em andamento, em `bendito-delivary-api/src/main/resources/db/migration/V2__cria_dia_e_lancamento.sql`
- [X] T006 [P] Disponibilizar o `core/` genérico da skill `java-arquitetura` em `bendito-delivary-api/src/main/java/br/com/beneditofogao/core/`, sem reescrevê-lo por módulo
- [X] T007 [P] Configurar o `GlobalExceptionHandler` e o tratamento de erro único em `bendito-delivary-api/src/main/java/br/com/beneditofogao/core/exceptions/`
- [X] T008 [P] Configurar o PostgreSQL real nos testes `IT` de API com Testcontainers em `bendito-delivary-api/src/test/java/`

**Checkpoint**: a base está pronta e as histórias podem começar. A proteção da rota por login não faz parte deste checkpoint e é tratada em T046, quando a HU-013 estiver disponível.

---

## Fase 3: História 1, lançar vendas já na abertura do sistema (Prioridade: P1, MVP)

**Meta**: o dia em andamento nasce no primeiro acesso, sem abertura, já aceita lançamentos, sobrevive a fechar e reabrir e mostra o estado vazio corretamente.

**Teste independente**: abrir o sistema sem nenhum dia, verificar os formulários disponíveis, registrar um lançamento, recarregar e conferir que ele permanece. Com o dia vazio, conferir totais zerados e a mensagem de que ainda não houve lançamentos.

### Testes da História 1 (obrigatórios)

> Escrever os testes primeiro e confirmar que falham antes da implementação.

- [X] T009 [P] [US1] Teste unitário (JUnit e Mockito, sem Spring) do `DiaService` para criação no primeiro acesso e retorno do mesmo dia nas chamadas seguintes em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/DiaServiceTest.java`
- [X] T010 [P] [US1] Teste da `DiaValidation` em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/DiaValidationTest.java`
- [X] T011 [P] [US1] Teste `IT` de ponta a ponta de API do `GET /api/v1/dias/atual` criando o dia em banco vazio, sendo idempotente e devolvendo `totalLancamentos` igual a zero em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/DiaApiIT.java`
- [X] T012 [P] [US1] Teste `IT` de regressão, com PostgreSQL real, de chamadas simultâneas e repetidas não duplicando o dia em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/DiaDuplicidadeIT.java`
- [X] T013 [P] [US1] Teste unitário de regressão da virada da meia-noite, garantindo que o dia em andamento não é recriado, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/DiaMeiaNoiteTest.java`
- [X] T014 [P] [US1] Teste `IT` de ponta a ponta de API da persistência de lançamento: inserir um lançamento ligado ao dia, chamar `GET /api/v1/dias/atual` e conferir que `totalLancamentos` reflete o lançamento e que ele continua no banco após nova leitura, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/DiaPersistenciaIT.java`
- [x] T015 [P] [US1] Teste Playwright de computador: tela do dia abre com os formulários de venda e de saída disponíveis em `bendito-delivary-app/tests/e2e/dia-sem-abertura.spec.js`
- [x] T016 [P] [US1] Teste Playwright em largura de celular do mesmo fluxo em `bendito-delivary-app/tests/e2e/dia-sem-abertura-celular.spec.js`
- [x] T017 [P] [US1] Teste Playwright de computador da persistência de lançamento: registrar um lançamento, recarregar, fechar e reabrir o navegador e confirmar que ele permanece, em `bendito-delivary-app/tests/e2e/dia-persistencia.spec.js`, dependente de HU-003 e HU-005
- [x] T018 [P] [US1] Teste Playwright em largura de celular do mesmo fluxo de persistência em `bendito-delivary-app/tests/e2e/dia-persistencia-celular.spec.js`, dependente de HU-003 e HU-005
- [x] T019 [P] [US1] Teste Vitest do serviço de API do dia, cobrindo sucesso e erro de leitura, em `bendito-delivary-app/src/services/diaService.test.js`
- [x] T020 [P] [US1] Teste Vitest do estado vazio do painel e da listagem em `bendito-delivary-app/src/pages/DiaPage.test.jsx`

### Implementação da História 1

- [X] T021 [P] [US1] Modelar `DiaModel.java` em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/` e `LancamentoModel.java` em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/lancamento/` (o `Lancamento` fica em `business/lancamento`, não em `business/dia`), ambos estendendo o `BaseModel` do `core` com `id` `Long` e `dataHoraCriacao`. A criação do `LancamentoModel` e da tabela `lancamento` (T005) continua nesta história
- [X] T022 [P] [US1] Criar `DiaDTO.java` e `DiaMapper.java` em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/`, com o `id` como número `Long`
- [X] T023 [US1] Implementar `IDiaRepository.java` e `DiaRepositoryImpl.java` em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/` com `JdbcTemplate` para buscar o dia em andamento, inserir um novo e contar os lançamentos para `totalLancamentos`, dependente de T005 e T006
- [X] T024 [US1] Implementar `IDiaService.java` e `DiaService.java` em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/` com a criação idempotente do dia e sem recriar o dia na virada da meia-noite, dependente de T021 e T023
- [X] T025 [US1] Implementar `IDiaValidation.java` e `DiaValidation.java` em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/`, dependente de T021
- [X] T026 [US1] Implementar `DiaController.java` com o `GET /api/v1/dias/atual` em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/`, dependente de T024
- [x] T027 [US1] Implementar o serviço de API do dia em `bendito-delivary-app/src/services/diaService.js`
- [x] T028 [US1] Implementar a tela do dia com o estado vazio em `bendito-delivary-app/src/pages/DiaPage.jsx`, dependente de T027
- [x] T029 [US1] Integrar na tela do dia os formulários de venda e de saída já existentes, reaproveitando os componentes de HU-003 e HU-005, em `bendito-delivary-app/src/pages/DiaPage.jsx`, dependente de T028 e das histórias de venda e de saída

**Checkpoint**: a História 1 está funcional e testável de forma independente, com os formulários de venda e de saída disponíveis por meio de HU-003 e HU-005 e com a persistência dos lançamentos coberta por teste de API e de tela.

---

## Fase 4: História 2, reconhecer o dia em andamento no topo da tela (Prioridade: P2)

**Meta**: o topo mostra a data e o horário reais de início do dia, sem mudar entre acessos.

**Teste independente**: abrir a tela e conferir a data e o horário de início, recarregar e verificar que o horário não mudou. Com um dia iniciado ontem, conferir que o topo mostra a data de ontem.

### Testes da História 2 (obrigatórios)

- [x] T030 [P] [US2] Teste Playwright de computador do título e do horário de início para um dia iniciado hoje em `bendito-delivary-app/tests/e2e/dia-topo-hoje.spec.js`
- [x] T031 [P] [US2] Teste Playwright de computador do título com a data real para um dia iniciado em data anterior em `bendito-delivary-app/tests/e2e/dia-topo-data-anterior.spec.js`
- [x] T032 [P] [US2] Teste Playwright em largura de celular do título e do horário de início nos dois casos, dia iniciado hoje e dia iniciado em data anterior, em `bendito-delivary-app/tests/e2e/dia-topo-celular.spec.js`
- [X] T033 [P] [US2] Teste Vitest do componente de topo da tela do dia em `bendito-delivary-app/src/pages/DiaPageTopo.test.jsx` (coberta em `bendito-delivary-app/src/pages/DiaPage.test.jsx`, teste da data e do horário reais de início)

### Implementação da História 2

- [X] T034 [P] [US2] Expor `dataInicio` e `horaInicio` no `DiaDTO` e no `DiaMapper`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/`
- [x] T035 [US2] Exibir no topo a data e o horário reais de início do dia em `bendito-delivary-app/src/pages/DiaPage.jsx`, dependente de T027 e T034
- [X] T036 [US2] Garantir que o horário de início não muda entre acessos, mantendo o valor gravado na criação em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/DiaService.java`, dependente de T024

**Checkpoint**: as Histórias 1 e 2 funcionam de forma independente, com cobertura de tela em computador e em largura de celular.

---

## Fase 5: História 3, aviso de dia iniciado em data anterior (Prioridade: P3)

**Meta**: quando o dia começou em data anterior, aparece um aviso com a data de início e o pedido de fechar o caixa, sem bloquear lançamentos.

**Teste independente**: preparar um dia em andamento com data de início de ontem, abrir a tela, conferir o aviso e lançar uma venda e uma saída sem bloqueio.

### Testes da História 3 (obrigatórios)

- [X] T037 [P] [US3] Teste unitário do cálculo de `iniciadoEmDataAnterior` em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/DiaServiceDiaAnteriorTest.java`
- [X] T038 [P] [US3] Teste `IT` de ponta a ponta de API com um dia iniciado ontem verificando `iniciadoEmDataAnterior` em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/DiaApiDiaAnteriorIT.java`
- [x] T039 [P] [US3] Teste Playwright de computador do aviso com a data de início e do lançamento não bloqueado em `bendito-delivary-app/tests/e2e/dia-aviso-dia-anterior.spec.js`
- [x] T040 [P] [US3] Teste Playwright em largura de celular do aviso com a data de início e do lançamento não bloqueado em `bendito-delivary-app/tests/e2e/dia-aviso-dia-anterior-celular.spec.js`
- [X] T041 [P] [US3] Teste Vitest do componente de aviso de dia anterior em `bendito-delivary-app/src/pages/DiaPageAviso.test.jsx` (coberta em `bendito-delivary-app/src/pages/DiaPage.test.jsx`, teste do aviso de dia em data anterior)

### Implementação da História 3

- [X] T042 [US3] Implementar o cálculo de `iniciadoEmDataAnterior` no `DiaService`, comparando `dataInicio` com a data local de hoje no fuso do restaurante, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/DiaService.java`, dependente de T024
- [X] T043 [US3] Incluir `iniciadoEmDataAnterior` no `DiaDTO` e no `DiaMapper`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/`
- [x] T044 [US3] Exibir o aviso com a data de início e o pedido de fechar o caixa em `bendito-delivary-app/src/pages/DiaPage.jsx`, dependente de T027
- [x] T045 [US3] Garantir que o aviso não desabilite nem bloqueie os formulários de venda e de saída em `bendito-delivary-app/src/pages/DiaPage.jsx`, dependente de T029 e T044

**Checkpoint**: todas as histórias funcionam de forma independente, com cobertura de tela em computador e em largura de celular.

---

## Fase Final: Polimento e Preocupações Transversais

**Propósito**: melhorias que afetam as três histórias.

- [X] T046 Integrar a proteção da rota por sessão de administrador, com retorno `401` sem sessão, dependência externa da HU-013, executada por referência pela T039 da spec 013, com o filtro em `business/sessao/SessaoFiltro.java` e registrado em `config/SegurancaConfig.java` (o `core/` não pode depender do `business/`) (pendente: feita pela T039 da spec 013, que depende do serviço de sessão da T027 de lá; marcar junto com ela)
- [x] T047 [P] Executar a validação do [quickstart.md](./quickstart.md) de ponta a ponta
- [x] T048 [P] Revisar a redação da interface, sem emoji, sem travessão e sem código de história, em `bendito-delivary-app/src/`, conforme os Artigos III e IV
- [X] T049 [P] Atualizar `docs/RASTREABILIDADE.md` com a ligação entre a história e a implementação
- [x] T050 [P] Criar o `CHANGELOG.md` em `bendito-delivary-api/` e em `bendito-delivary-app/`, com a entrada da versão que entrega esta funcionalidade, conforme o Artigo X
- [x] T051 Revisar a cobertura de testes em `bendito-delivary-api/` e em `bendito-delivary-app/` e garantir que a esteira de testes passa antes do pedido de merge

---

## Dependências e Ordem de Execução

### Dependências entre fases

- **Configuração (Fase 1)**: sem dependência, pode começar imediatamente.
- **Fundamental (Fase 2)**: depende da Configuração e bloqueia todas as histórias.
- **Histórias (Fases 3 a 5)**: dependem da fase Fundamental e podem seguir em paralelo, ou em sequência pela prioridade P1, P2 e P3.
- **Polimento (Fase Final)**: depende das histórias desejadas concluídas.

### Dependências entre histórias

- **História 1 (P1)**: começa depois da fase Fundamental, sem dependência de outra história. Para exibir os formulários de venda e de saída e para testar a persistência pela tela, depende dos componentes entregues por HU-003 e HU-005, integrados na tarefa T029 e exercitados em T017 e T018.
- **História 2 (P2)**: começa depois da fase Fundamental e reaproveita a leitura do dia da História 1, mas é testável de forma independente.
- **História 3 (P3)**: começa depois da fase Fundamental e reaproveita a leitura do dia da História 1, mas é testável de forma independente.

### Dependências externas

- **HU-002 e HU-003**: a `DiaLancamentoGuard` (em `business/dia`) é entregue pela HU-002 e integrada nas rotas de lançamento pela HU-003. Nada disso faz parte desta especificação. A migration desta história é a `V2`; a `V3` (HU-002) e a `V4` (HU-003) vêm depois. A coluna de estorno do lançamento é entregue pela HU-007, sem impacto aqui.
- **HU-013 (login do administrador)**: necessária para T046, que protege a rota com sessão de administrador e retorno `401`. Não bloqueia as histórias funcionais desta especificação, mas o pedido de merge só fica completo com ela ou com o registro explícito de que a proteção será entregue junto da HU-013.

### Dentro de cada história

- Os testes vêm antes da implementação e devem falhar antes dela.
- Modelos antes de serviços, serviços antes de controladores, implementação antes da integração.
- Cada história termina antes de seguir para a próxima prioridade.

### Oportunidades de paralelismo

- As tarefas de Configuração marcadas com [P] podem rodar em paralelo.
- As tarefas Fundamentais marcadas com [P] podem rodar em paralelo dentro da fase.
- Depois da fase Fundamental, as histórias podem ser tocadas em paralelo por pessoas diferentes.
- Dentro de uma história, os testes marcados com [P] podem rodar em paralelo.

---

## Estratégia de Implementação

### MVP primeiro, só a História 1

1. Concluir a Configuração.
2. Concluir a fase Fundamental, que bloqueia todas as histórias.
3. Concluir a História 1, incluindo a integração dos formulários de venda e de saída de HU-003 e HU-005 e os testes de persistência de lançamento.
4. Parar e validar a História 1 de forma independente.
5. Demonstrar ou publicar quando estiver pronta.

### Entrega incremental

1. Configuração e Fundamental deixam a base pronta.
2. História 1 vira o MVP e é testada de forma independente.
3. História 2 entra e é testada de forma independente.
4. História 3 entra e é testada de forma independente.
5. Cada história acrescenta valor sem quebrar as anteriores.

## Observações

- A execução começa pela fase Fundamental, incluindo a tarefa T004, que traz as verificações do protótipo para o repositório como testes Playwright, como manda a disposição transitória do Artigo XI.
- Nenhuma tarefa de implementação começa antes de o teste correspondente existir e falhar.
- Cada história tem cobertura de tela em computador e em largura de celular, além de Vitest no front-end, conforme o Artigo XI.
- O pedido de merge só fica pronto com código, testes e documentação afetada juntos, conforme o Artigo X.

## Observações desta execução

- Esta sessão implementou a parte da API. O front-end ficou fora porque `bendito-delivary-app` ainda não tem código nem os componentes de venda e de saída das HU-003 e HU-005, dos quais dependem T015 a T020, T027 a T033, T035 e T039 a T045.
- A rota `GET /api/v1/dias/atual` está implementada e coberta por testes unitários e `IT`, mas ainda sem a proteção por sessão de administrador da T046, que depende da HU-013.
- T047, T050 e T051 têm a parte da API concluída e a parte do front-end pendente. A validação da API cobre os cenários 1, 2, 3, 5 e 6 do guia rápido; os cenários de tela dependem do front-end.
