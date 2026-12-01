# Tarefas: Registrar saída

**Entrada**: Documentos de desenho em `/specs/005-registrar-saida/`
**Pré-requisitos**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/)
**Dependência de história**: a HU-003 entrega o módulo `lancamento`, a rota `POST /api/v1/dias/{diaId}/lancamentos`, as validações de `tipo`, `valor` e `descricao`, a constante `MensagensLancamento` e o serviço de API do front-end. A HU-004 entrega as colunas `valor_recebido` e `troco` (migration V5) e a regra de `valorRecebido`. Esta história começa com esses itens existentes.

**Testes**: Obrigatórios pelo Artigo XI da constituição. Toda história traz testes unitários, de regressão, ponta a ponta de API, Playwright de tela em computador e em largura de celular e Vitest no front-end, no mesmo pedido de merge.

**Organização**: as tarefas são agrupadas por história de usuário para permitir implementação e teste independentes.

## Formato: `[ID] [P?] [Story] Descrição`

- **[P]**: pode rodar em paralelo, em arquivos diferentes e sem dependência de tarefa incompleta.
- **[Story]**: história de usuário à qual a tarefa pertence, por exemplo US1, US2, US3, US4.
- Cada tarefa cita o caminho de arquivo exato.

## Convenções de caminho

O back-end e o front-end vivem em repositórios próprios, conforme o Artigo XIII da constituição:

- Back-end: `bendito-delivary-api/`, no pacote `br.com.beneditofogao`, com o padrão `core/` mais `business/` do Artigo XII.
- Front-end: `bendito-delivary-app/`.

Nenhum módulo novo: a saída entra em `business/lancamento`.

---

## Fase 1: Preparação (infraestrutura compartilhada)

**Meta**: estender o modelo, o banco, a validação, o serviço e o controlador de lançamentos com a saída, e criar no front-end as constantes e o serviço de API, sem alterar o `core/`.

- [ ] T001 Criar a migration `V6__adiciona_campos_de_saida_em_lancamento.sql` que acrescenta `categoria` e `origem_recurso` anuláveis à tabela `lancamento` e as restrições: saída com os dois preenchidos e sem `canal` nem `forma_pagamento`, venda com os dois nulos, códigos limitados às listas do modelo de dados e `origem_recurso` igual a `GAVETA` quando a categoria é `SANGRIA`, em `bendito-delivary-api/src/main/resources/db/migration/V6__adiciona_campos_de_saida_em_lancamento.sql`
- [ ] T002 [P] Criar os enums `CategoriaSaida` e `OrigemRecurso` com o código e o nome mostrado de cada valor, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/lancamento/CategoriaSaida.java` e `OrigemRecurso.java`
- [ ] T003 [P] Acrescentar `categoria` e `origemRecurso` ao `LancamentoModel`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/lancamento/LancamentoModel.java`
- [ ] T004 [P] Acrescentar `categoria` e `origemRecurso` à entrada e à resposta do `LancamentoDTO`, como texto e não como enum, e o mesmo vale para `tipo`, `canal` e `formaPagamento` se o DTO da HU-003 os lê como enum, porque `tipo` ausente ou igual a `OUTRO` tem de responder `400` com o campo indicado, para que um código fora da lista chegue à validação e seja recusado com o campo indicado, e não falhe na leitura do corpo, com `canal`, `formaPagamento`, `valorRecebido` e `troco` nulos na saída, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/lancamento/LancamentoDTO.java`
- [ ] T005 Ajustar o `LancamentoMapper` para os campos novos, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/lancamento/LancamentoMapper.java`, dependente de T002, T003 e T004
- [ ] T006 [P] Acrescentar à constante `MensagensLancamento` as onze mensagens novas do contrato, sem o prefixo entre colchetes, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/lancamento/MensagensLancamento.java`
- [ ] T007 Ajustar `LancamentoRepositoryImpl` para gravar e ler `categoria` e `origem_recurso` com SQL explícito, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/lancamento/LancamentoRepositoryImpl.java`, dependente de T001 e T003
- [ ] T008 Ajustar `LancamentoValidation` com as regras da saída e dos campos cruzados do contrato, lançando `FieldValidationException` com o nome do campo e a mensagem fixa, na ordem `tipo`, `valor`, `canal`, `formaPagamento`, `valorRecebido`, `categoria`, `origemRecurso`, `descricao`: aceitar o tipo `SAIDA`, recusar `canal`, `formaPagamento` e `valorRecebido` na saída e `categoria` e `origemRecurso` na venda, tratar nulo, vazio e só espaços como ausente, conferir o valor e o tamanho da descrição depois de remover os espaços das pontas, exigir categoria e origem do recurso na saída, aceitar sangria sem origem e recusar sangria com `CONTA_PIX`, e usar a mensagem de teto própria da saída, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/lancamento/ILancamentoValidation.java` e `LancamentoValidation.java`, dependente de T002 e T006
- [ ] T009 Ajustar `ILancamentoService` e `LancamentoService` com o ponto de entrada `registrar(diaId, entrada)`, que valida todos os campos conforme o tipo, na ordem do contrato, e despacha para `registrarVenda`, cuja assinatura e regras não mudam, ou para o novo `registrarSaida(diaId, entrada)`. O `registrarVenda` mantém a própria validação e a ordem da HU-003 e da HU-004, porque a HU-015 o chama direto, e a segunda conferência de uma venda que veio por `registrar` não acha nada novo. O `registrarSaida` não valida campos, e só é chamado por `registrar`, mas ao montar o modelo apara a descrição e o valor, antes de interpretar o valor como decimal, e trata como ausentes a descrição, a categoria e a origem do recurso vazias ou só com espaços, sem depender de a entrada já vir normalizada, e converte o texto de `categoria` e de `origemRecurso` nos enums só depois de validado. O `registrar` abre a transação, porque a chamada dele a `registrarVenda` e a `registrarSaida` na mesma instância não passa pelo proxy do Spring, e uma anotação só nesses dois métodos deixaria a venda e a saída sem a trava do dia; os dois mantêm a própria anotação, para a chamada direta da HU-015. O `registrarSaida` roda em transação única, na ordem: chamar `DiaLancamentoGuard` para travar o dia e conferir que é o dia em andamento, normalizar a sangria sem origem para `GAVETA`, gravar com o horário do `Clock` e origem `MANUAL`, e devolver o DTO. Não consulta o dinheiro em gaveta. O `diaId`, `Long` no banco, continua chegando como texto decimal e sendo interpretado pelo serviço, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/lancamento/ILancamentoService.java` e `LancamentoService.java`, dependente de T005, T007 e T008
- [ ] T010 Ajustar `LancamentoController` para chamar `registrar`, mantendo `POST /api/v1/dias/{diaId}/lancamentos` com resposta `201`, sem herdar do `GenericController` e sem rota de alteração nem de exclusão, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/lancamento/LancamentoController.java`, dependente de T009
- [ ] T011 [P] Criar as constantes de categorias e de origens do recurso, com código e nome mostrado, no front-end, em `bendito-delivary-app/src/constants/saida.js`
- [ ] T012 [P] Implementar `lancamentoService.registrarSaida(diaId, dados)` no front-end, convertendo o valor digitado com vírgula para texto com ponto, em `bendito-delivary-app/src/services/lancamentoService.js`

**Checkpoint**: o back-end registra uma saída válida no dia em andamento e recusa o resto, e o front-end tem o serviço de API e as constantes prontos. Nenhuma tela nova ainda.

---

## Fase 2: História 1, registrar uma saída no dia em andamento (Prioridade: P1)

**Meta**: a saída é gravada no dia em andamento com horário automático, classificada por categoria e origem do recurso, e aparece na listagem e nos totais.

**Teste independente**: com um dia em andamento, preencher valor, categoria e origem, confirmar, e conferir que a saída foi gravada no dia, com o horário do momento, e que ela aparece na listagem e nos totais.

### Testes da História 1 (obrigatórios)

> **Nota: escrever estes testes primeiro e conferir que falham antes da implementação.**

- [ ] T013 [P] [US1] Teste unitário de `LancamentoService.registrarSaida` e do despacho de `registrar` por tipo, cobrindo gravação com o horário do `Clock`, origem `MANUAL`, descrição aparada e vazia gravada como ausente, valor com espaços nas pontas interpretado sem erro, origem do recurso vazia ou só com espaços na sangria gravada como `GAVETA`, ordem das chamadas de `registrar` com saída (campos, guarda, gravação), nenhuma gravação quando a guarda recusa, normalização da sangria sem origem para `GAVETA`, nenhuma consulta ao dinheiro em gaveta, falha na gravação propagada sem resultado parcial e o despacho da venda para `registrarVenda` sem mudança, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/LancamentoSaidaServiceTest.java`
- [ ] T014 [P] [US1] Teste de ponta a ponta de API do `POST /api/v1/dias/{diaId}/lancamentos` com `SAIDA`, cobrindo resposta `201` com os campos de venda nulos, saída persistida no dia, origem `MANUAL`, horário do servidor, cada uma das cinco categorias, cada uma das duas origens do recurso, saída sem descrição e com descrição só com espaços, valor com espaços nas pontas aceito e gravado sem eles, valores de borda `0.01` e `99999.99` e duas saídas iguais em sequência, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/LancamentoSaidaControllerIT.java`
- [ ] T015 [P] [US1] Teste de ponta a ponta de API da persistência, conferindo que a saída continua no dia depois de reiniciar a aplicação sobre o mesmo banco, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/LancamentoSaidaPersistenciaIT.java`
- [ ] T016 [P] [US1] Teste de ponta a ponta de API das restrições do banco, tentando inserir direto saída sem categoria, sem origem do recurso, com categoria ou origem fora da lista, com canal, com forma de pagamento, com valor recebido, com troco, com valor zero e com valor acima do limite, sangria com `CONTA_PIX`, e venda com categoria ou com origem do recurso, e conferindo a recusa, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/LancamentoSaidaRestricoesBancoIT.java`
- [ ] T017 [P] [US1] Teste de ponta a ponta de API dos totais, registrando saídas de cada categoria e de cada origem junto de vendas em dinheiro e conferindo, por leitura direta dos lançamentos do dia, que despesas e sangrias são grupos disjuntos que cobrem todas as saídas, que o dinheiro em gaveta é as vendas em dinheiro menos as saídas com origem na gaveta, que a saída por Conta/PIX não o altera, que a sangria o reduz e não entra nas despesas, e que uma saída da gaveta maior que o dinheiro em gaveta é aceita e deixa o saldo negativo, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/LancamentoSaidaTotaisIT.java`
- [ ] T018 [P] [US1] Teste Vitest de `lancamentoService.registrarSaida`, incluindo a conversão do valor com vírgula ou com ponto para texto com ponto e o envio dos códigos de categoria e de origem do recurso, em `bendito-delivary-app/tests/unit/lancamentoServiceSaida.test.js`
- [ ] T019 [P] [US1] Teste Vitest do formulário de saída, conferindo que ele envia valor, categoria e origem escolhidos com os códigos, a descrição aparada e o `diaId` exibido, e que a descrição é opcional, em `bendito-delivary-app/tests/unit/FormSaida.test.jsx`
- [ ] T020 [P] [US1] Teste Playwright em computador do registro de uma saída, com a saída no topo da listagem e os totais atualizados, incluindo uma saída por Conta/PIX que não altera o dinheiro em gaveta, em `bendito-delivary-app/tests/e2e/saida-desktop.spec.js`
- [ ] T021 [P] [US1] Teste Playwright em largura de celular do registro de uma saída, em `bendito-delivary-app/tests/e2e/saida-mobile.spec.js`

### Implementação da História 1

- [ ] T022 [US1] Criar o formulário de saída com valor, categoria, origem do recurso e descrição opcional de até 80 caracteres, com campo de valor de teclado numérico e alvos de toque grandes, mostrando os nomes das categorias e das origens e enviando os códigos, em `bendito-delivary-app/src/components/FormSaida.jsx`, dependente de T011 e T012
- [ ] T023 [US1] Ligar o formulário à aba de nova saída da tela do dia, enviando o `diaId` exibido, e depois do sucesso atualizar a listagem e os totais com os serviços da HU-007 e da HU-006, em `bendito-delivary-app/src/pages/DiaPage.jsx`, dependente de T022
- [ ] T024 [US1] Garantir que a saída da gaveta, a saída por Conta/PIX, a despesa e a sangria apareçam nos totais certos do painel, conferindo com a HU-006, em `bendito-delivary-app/src/pages/DiaPage.jsx`, dependente de T023
- [ ] T025 [US1] Ajustar o que a HU-001, a HU-002, a HU-003 e a HU-004 escreveram e que a V6 e a nova resposta afetam: os testes de ponta a ponta de API que conferem o corpo da resposta da venda, como `LancamentoControllerIT`, `LancamentoClassificacaoIT`, `LancamentoPersistenciaIT`, `LancamentoTrocoControllerIT` e `LancamentoTrocoGravacaoIT`, para aceitar `categoria` e `origemRecurso` nulos, os que enviam uma venda com esses campos, que passa a ser recusada, os de recusa por tipo diferente de venda da HU-003 que usem `SAIDA` como exemplo, que passa a ser aceito (trocar por um tipo inexistente, como `OUTRO`), e os testes e fixtures das HU-001 e HU-002 em `business/dia` que inserem direto no banco um lançamento do tipo `SAIDA`, que passa a trazer `categoria` e `origem_recurso` por causa da restrição da V6, além dos passos dos guias rápidos que listam os campos da resposta da venda, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/` e `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/` e, no repositório de documentação, em `specs/003-registrar-venda/quickstart.md` e `specs/004-calculadora-de-troco/quickstart.md`, dependente de T010

**Checkpoint**: a História 1 está funcional e testável de forma independente. A saída é gravada, classificada e visível no dia. Ela só é entregue junto da História 2.

---

## Fase 3: História 2, registrar a sangria sempre com origem na gaveta (Prioridade: P2)

**Meta**: a sangria sai sempre da gaveta, na tela e no servidor.

**Teste independente**: escolher Sangria, conferir que a origem está fixada em Dinheiro da gaveta, confirmar, e conferir que a sangria foi gravada na gaveta. Chamar o servidor direto com Sangria sem origem e com Conta/PIX.

### Testes da História 2 (obrigatórios)

- [ ] T026 [P] [US2] Teste de ponta a ponta de API da sangria, conferindo que a sangria sem origem, com origem vazia e com origem só com espaços é gravada com `GAVETA`, que a sangria com `GAVETA` é aceita, que a sangria com `CONTA_PIX` responde `400` com `[origemRecurso] A sangria sempre sai do dinheiro da gaveta.` e nada é gravado, e que a sangria não conta como despesa, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/LancamentoSaidaSangriaIT.java`
- [ ] T027 [P] [US2] Teste Vitest do formulário de saída com Sangria, conferindo que a origem fica fixada em Dinheiro da gaveta, que Conta/PIX fica indisponível, que o texto de sangria aparece, que ao trocar para outra categoria a origem continua em Dinheiro da gaveta e pode ser mudada e que o envio leva `GAVETA`, em `bendito-delivary-app/tests/unit/FormSaidaSangria.test.jsx`
- [ ] T028 [P] [US2] Teste Playwright em computador da sangria, com a origem fixada, a sangria fora das despesas e o dinheiro em gaveta reduzido, em `bendito-delivary-app/tests/e2e/saida-sangria-desktop.spec.js`
- [ ] T029 [P] [US2] Teste Playwright em largura de celular da sangria, em `bendito-delivary-app/tests/e2e/saida-sangria-mobile.spec.js`

### Implementação da História 2

- [ ] T030 [US2] Fixar a origem em Dinheiro da gaveta ao escolher Sangria, tornar Conta/PIX indisponível, mostrar o texto `Sangria sempre sai do dinheiro da gaveta.` e manter a origem em Dinheiro da gaveta, editável, ao trocar para outra categoria, em `bendito-delivary-app/src/components/FormSaida.jsx`, dependente de T022

**Checkpoint**: as Histórias 1 e 2 funcionam juntas e entram no mesmo pedido de merge. A sangria nunca sai de Conta/PIX.

---

## Fase 4: História 3, recusar saída incompleta, inválida ou fora do dia em andamento (Prioridade: P2)

**Meta**: nenhum dado inválido entra no caixa, e a saída de uma tela aberta antes do fechamento nunca cai no dia novo sem o operador confirmar de novo.

**Teste independente**: tentar confirmar sem categoria, sem origem, com valor zero e com valor inválido, e conferir que cada tentativa é recusada com o campo indicado e que nada é gravado. Encerrar o dia e tentar registrar por uma tela aberta antes.

### Testes da História 3 (obrigatórios)

> **Nota**: os testes de back-end T031 a T038 viajam com a primeira entrega, junto do código da Preparação que cobrem (ver Dependências de fase). Os de tela, T039 a T041, viajam com a parte de tela da História 3.

- [ ] T031 [P] [US3] Teste unitário de `LancamentoValidation` para a saída, cobrindo cada regra e cada mensagem fixa do contrato, a ordem dos campos, os valores de borda `0.00`, `0.01`, `99999.99`, `100000.00`, `10.555`, `-5.00`, `abc`, `1e3` e `+5`, valor com espaços nas pontas aceito e valor só com espaços recusado como formato inválido, categoria ausente e fora da lista, origem ausente e fora da lista, sangria sem origem e com `CONTA_PIX`, os campos de venda na saída, a categoria e a origem do recurso na venda, os campos proibidos nulos, vazios e só com espaços, categoria e origem do recurso vazias e só com espaços tratadas como ausentes (origem vazia na sangria aceita, em outra categoria recusada por falta), e a descrição com 80 e 81 caracteres, inclusive com espaços nas pontas e só com espaços, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/LancamentoSaidaValidationTest.java`
- [ ] T032 [P] [US3] Teste que confere que as mensagens novas da constante `MensagensLancamento`, com o prefixo `[campo]` acrescentado, coincidem, texto a texto, com as tabelas do contrato, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/MensagensLancamentoSaidaTest.java`
- [ ] T033 [P] [US3] Teste de ponta a ponta de API das recusas de campo da saída, conferindo `400`, o formato `ErrorResponse` com `[campo] mensagem` para cada campo e que nada é gravado, das recusas de dia, conferindo `404` para dia inexistente e para `diaId` em formato inválido, e da ordem das verificações, conferindo que corpo inválido com dia inexistente responde `400`, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/LancamentoSaidaRecusasIT.java`
- [ ] T034 [P] [US3] Teste de ponta a ponta de API dos campos cruzados, conferindo `400` para saída com `canal`, `formaPagamento` ou `valorRecebido`, para venda com `categoria` ou `origemRecurso`, e para tipo ausente ou diferente de `VENDA` e de `SAIDA`, que nada é gravado e que uma venda válida da HU-003 e da HU-004 continua respondendo `201`, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/LancamentoCamposCruzadosIT.java`
- [ ] T035 [P] [US3] Teste de regressão de ponta a ponta de API que registra uma saída, encerra o dia, tenta registrar de novo com o `diaId` antigo e confere `422` com a mensagem fixa de dia encerrado, que nada foi gravado no dia novo e que os valores do dia encerrado não mudaram, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/LancamentoSaidaDiaEncerradoRegressaoIT.java`
- [ ] T036 [P] [US3] Teste de regressão da corrida entre o registro de uma saída e o encerramento, conferindo que a saída entra antes e conta nos valores do dia, ou é recusada, e nunca fica em dia encerrado, e repetindo a conferência com uma venda, que agora também passa por `registrar`, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/LancamentoSaidaCorridaFechamentoIT.java`
- [ ] T037 [P] [US3] Teste de ponta a ponta de API do registro em dia iniciado em data anterior à de hoje, conferindo que a saída é aceita, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/LancamentoSaidaDiaAnteriorIT.java`
- [ ] T038 [P] [US3] Teste de ponta a ponta de API de que o recurso de lançamentos não expõe alteração nem exclusão de saída, conferindo que `PUT`, `PATCH` e `DELETE` sobre o recurso são recusados com resposta de erro (nunca `2xx`), sem executar nenhuma ação, e que nenhuma saída muda, o que o teste confere relendo os lançamentos, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/LancamentoSaidaSemEscritaIT.java`
- [ ] T039 [P] [US3] Teste Vitest do formulário de saída, conferindo que todos os campos faltando aparecem de uma vez, que a API não é chamada com formulário inválido, que o que foi digitado permanece depois de uma recusa, que valor com mais de duas casas decimais ou acima de `99999.99` mostra a mensagem do contrato sem chamar a API, que o `400` com `[origemRecurso]` mostra a mensagem junto da origem, que o `400` de um campo que o formulário não tem, como `[tipo]`, mostra a mensagem como aviso geral do formulário, que a recusa por dia encerrado e o `404` de dia não encontrado recarregam o dia atual e mantêm o formulário, e que uma falha inesperada (`500` ou rede) mantém o que foi digitado, em `bendito-delivary-app/tests/unit/FormSaidaValidacao.test.jsx`
- [ ] T040 [P] [US3] Teste Playwright em computador dos campos faltando, do valor inválido e da aba aberta antes do fechamento, em `bendito-delivary-app/tests/e2e/saida-validacao-desktop.spec.js`
- [ ] T041 [P] [US3] Teste Playwright em largura de celular dos campos faltando, do valor inválido e da aba aberta antes do fechamento, em `bendito-delivary-app/tests/e2e/saida-validacao-mobile.spec.js`

### Implementação da História 3

- [ ] T042 [US3] Validar no formulário valor, categoria e origem do recurso antes de enviar, mostrando de uma vez a mensagem de cada campo que falta ou está inválido, com as mesmas mensagens do contrato, em `bendito-delivary-app/src/components/FormSaida.jsx`, dependente de T022
- [ ] T043 [US3] Tratar o `400` no front-end, identificando o campo pelo texto entre colchetes, mostrando a mensagem, sem o prefixo, junto dele e mantendo o que foi digitado, e mostrando como aviso geral do formulário a mensagem de um campo que o formulário não tem, como `tipo`, em `bendito-delivary-app/src/components/FormSaida.jsx` e `bendito-delivary-app/src/services/lancamentoService.js`, dependente de T042
- [ ] T044 [US3] Tratar o `422` de dia encerrado e o `404` de dia não encontrado reconhecendo a mensagem fixa do contrato, mostrando a mensagem, recarregando o dia atual com `GET /api/v1/dias/atual`, passando a enviar o `diaId` novo e mantendo o formulário preenchido, e tratar `500` e falha de rede avisando que não foi possível registrar a saída e mantendo o digitado, em `bendito-delivary-app/src/pages/DiaPage.jsx` e `bendito-delivary-app/src/services/lancamentoService.js`, dependente de T023 e T043

**Checkpoint**: as Histórias 1 a 3 funcionam. Nenhum dado inválido entra no caixa e nenhuma saída cai em dia encerrado.

---

## Fase 5: História 4, lançar a próxima saída sem recarregar a tela (Prioridade: P3)

**Meta**: depois de uma saída registrada, o formulário volta limpo, e um segundo toque durante o envio não duplica a saída.

**Teste independente**: registrar uma saída e conferir que o formulário está limpo e pronto, e registrar uma segunda saída em seguida sem recarregar a página.

### Testes da História 4 (obrigatórios)

- [ ] T045 [P] [US4] Teste Vitest do formulário de saída, conferindo que ele é limpo depois do sucesso, inclusive a origem, que o foco volta ao campo de valor, que o botão fica desabilitado durante o envio, que um segundo toque não chama a API de novo e que a confirmação é reabilitada ao fim do envio, depois de sucesso, de recusa ou de falha (`500` ou rede), em `bendito-delivary-app/tests/unit/FormSaidaEnvio.test.jsx`
- [ ] T046 [P] [US4] Teste Playwright em computador de duas saídas seguidas sem recarregar a página e do toque duplo na confirmação, em `bendito-delivary-app/tests/e2e/saida-sequencia-desktop.spec.js`
- [ ] T047 [P] [US4] Teste Playwright em largura de celular de duas saídas seguidas sem recarregar a página e do toque duplo na confirmação, em `bendito-delivary-app/tests/e2e/saida-sequencia-mobile.spec.js`

### Implementação da História 4

- [ ] T048 [US4] Limpar o formulário, inclusive a origem do recurso, e devolver o foco ao campo de valor, o primeiro do formulário, depois do sucesso, em `bendito-delivary-app/src/components/FormSaida.jsx`, dependente de T023
- [ ] T049 [US4] Desabilitar a confirmação enquanto o envio está em andamento, ignorar novos toques e reabilitá-la ao fim do envio, com sucesso, com recusa ou com falha, em `bendito-delivary-app/src/components/FormSaida.jsx`, dependente de T048

**Checkpoint**: as quatro histórias funcionam. O operador lança uma saída atrás da outra sem recarregar a tela.

---

## Fase 6: Acabamento e pontos transversais

**Meta**: fechar a entrega com a suíte completa, a documentação de versão e a validação do guia rápido.

- [ ] T050 [P] Registrar a funcionalidade no `CHANGELOG.md` do back-end, em `bendito-delivary-api/CHANGELOG.md`
- [ ] T051 [P] Registrar a funcionalidade no `CHANGELOG.md` do front-end, em `bendito-delivary-app/CHANGELOG.md`
- [ ] T052 Rodar a suíte completa dos dois repositórios: unitários, regressão, ponta a ponta de API, Vitest e Playwright nas duas larguras
- [ ] T053 Executar os cenários do [quickstart.md](./quickstart.md) e registrar o resultado
- [ ] T054 [P] Conferir que nenhum texto de interface tem emoji, travessão ou código de história, conforme os Artigos III, IV e VII
- [ ] T055 [P] Ao especificar a HU-006, a HU-007 e a HU-015, partir do contrato desta história: `categoria` e `origemRecurso` para os totais, a listagem e o estorno da saída, e a venda automática do pedido, que não usa `categoria` nem `origemRecurso`

---

## Dependências e ordem de execução

### Dependências de fase

- **Preparação (Fase 1)**: depende da HU-003 e da HU-004 implementadas.
- **História 1 (Fase 2)**: depende da Preparação.
- **História 2 (Fase 3)**: depende da Preparação e da História 1, e entra junto dela no mesmo pedido de merge.
- **História 3 (Fase 4)**: depende da Preparação e da História 1. Os testes de back-end dela (T031 a T038) só dependem de T001 a T010 e entram no pedido de merge da primeira entrega, porque o código que eles cobrem (T006, T008 e T009) vem da Preparação e o Artigo XI exige o teste no mesmo pedido do código. A parte própria da História 3 é a tela (T039 a T044).
- **História 4 (Fase 5)**: depende da História 1. A reabilitação da confirmação depois de recusa e de falha (T045 e T049) só é exercitável depois do tratamento de `400`, `404`, `422` e `500` (T043 e T044), por isso a História 4 segue a parte de tela da História 3, como no plano de entrega.
- **Acabamento (Fase 6)**: depende de todas as histórias escolhidas para a entrega.

### Dependências externas

- HU-001 entrega as tabelas `dia` e `lancamento`, a leitura do dia atual, a restrição de um único dia em andamento e a tarefa da disposição transitória do Artigo XI, que traz as verificações do protótipo para o repositório como testes Playwright antes de funcionalidades novas.
- HU-002 entrega a guarda `DiaLancamentoGuard`, a mensagem fixa de dia encerrado e o encerramento usado nos testes de regressão.
- HU-003 entrega a rota, a validação de `tipo`, `valor` e `descricao`, `MensagensLancamento`, o formato de erro e o serviço de API do front-end que esta história estende.
- HU-004 entrega as colunas `valor_recebido` e `troco`, a regra de `valorRecebido`. A V6 desta história vem depois da V5.
- HU-006 entrega os totais usados na atualização do painel e no cenário 19 do guia rápido. Até lá, `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/LancamentoSaidaTotaisIT.java` confere pela leitura direta dos lançamentos do dia.
- HU-007 entrega a coluna `estornado_em` do lançamento e o estorno, que esta história não usa, só registra como dependência. Entrega também a listagem usada na atualização depois do sucesso. Até lá, os testes de tela conferem a saída pela resposta da API e pela leitura do dia.
- HU-013 entrega a autenticação do administrador. A resposta `401` do contrato é testada nela e fica fora desta entrega.

### Dentro de cada história

- Os testes são escritos antes e falham antes da implementação.
- Model, DTO e Mapper antes do repositório, do serviço e do controlador.
- A validação antes do serviço, e a guarda do dia antes de expor a rota.
- A tela só é ligada depois que o serviço de API do front-end existe.

### Oportunidades de paralelismo

- As tarefas de teste marcadas com `[P]` de uma mesma história rodam em paralelo.
- As tarefas de back-end e de front-end de uma mesma história rodam em paralelo quando não compartilham arquivo.
- As Histórias 3 e 4 podem ser escritas em paralelo depois que a História 1 estiver pronta, mas entram em pedidos de merge na ordem do plano de entrega, e as tarefas que editam o mesmo arquivo (`FormSaida.jsx`, `lancamentoService.js` e `DiaPage.jsx`), que seguem a ordem dos números.

---

## Estratégia de implementação

### Primeiro as Histórias 1 e 2

1. Concluir a Preparação.
2. Concluir a História 1 e a História 2, que entram juntas.
3. Parar e validar as duas de forma independente.
4. Seguir para a História 3 (só a parte de tela, porque os testes de back-end dela já entraram na primeira entrega), depois para a História 4.

### Entrega incremental

1. Preparação mais Histórias 1 e 2: a saída é registrada e classificada, e a sangria sai sempre da gaveta. Essa é a entrega mínima, e leva também os testes de back-end da História 3 (T031 a T038). As duas histórias vão juntas porque, sem a História 2, a tela deixaria escolher Sangria com Conta/PIX e o servidor recusaria.
2. História 3: a tela valida e trata as recusas, e nenhum dado inválido entra no caixa. Os testes de back-end da História 3 (T031 a T038) já viajaram com a primeira entrega, junto do código que cobrem.
3. História 4: o operador lança uma saída atrás da outra sem recarregar a tela.
4. O guia rápido (T053) é executado em cada pedido de merge só nos cenários das histórias já entregues: na primeira entrega, os cenários 1 a 7, 9 e 14 a 19; na História 3, os 8, 12 e 13; na História 4, os 10 e 11.
5. Cada pedido de merge pode ir sem quebrar os anteriores. A T025, que ajusta os testes da HU-003 e da HU-004 à resposta com os campos novos, viaja com a primeira entrega, porque a resposta da venda ganha `categoria` e `origemRecurso` nulos desde a Preparação.

---

## Notas

- `[P]` indica arquivos diferentes e sem dependência de tarefa incompleta.
- O rótulo `[Story]` liga a tarefa à história de usuário, para rastreabilidade.
- Cada história é completável e testável de forma independente, com a ressalva de que as Histórias 1 e 2 vão juntas.
- Conferir que os testes falham antes de implementar.
- Commitar por tarefa ou por grupo lógico, com o código e os testes dele no mesmo commit.
- A saída nunca é alterada nem excluída por esta história. Corrigir é estornar, na HU-007.
- O horário da saída é sempre do servidor. A tela nunca o envia.
- O servidor não consulta o dinheiro em gaveta ao gravar: a saída da gaveta é aceita mesmo que o saldo fique negativo.
