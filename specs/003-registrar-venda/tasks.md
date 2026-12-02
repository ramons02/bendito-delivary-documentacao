# Tarefas: Registrar venda

**Entrada**: Documentos de desenho em `/specs/003-registrar-venda/`
**Pré-requisitos**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/)
**Dependência de história**: a HU-001 entrega o módulo `dia`, as tabelas `dia` e `lancamento` e a leitura de `GET /api/v1/dias/atual`. A HU-002 entrega a guarda `DiaLancamentoGuard` e a mensagem fixa de dia encerrado. Esta história começa com esses itens existentes.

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

O módulo `lancamento` segue o padrão real do módulo `cardapio`: `LancamentoModel`, `LancamentoDTO`, `LancamentoMapper`, `ILancamentoRepository`, `LancamentoRepositoryImpl`, `ILancamentoService`, `LancamentoService`, `ILancamentoValidation`, `LancamentoValidation` e `LancamentoController`.

---

## Fase 1: Preparação (infraestrutura compartilhada)

**Meta**: criar o módulo `lancamento` com os campos da venda, o acesso a dados e o contrato de erro, sem alterar o `core/`.

- [x] T001 Criar a migration que acrescenta `canal`, `forma_pagamento`, `descricao` e `origem` à tabela `lancamento`, com `origem` obrigatória e padrão `MANUAL`, e as restrições: valor maior que zero e no máximo 99999.99, `canal` e `forma_pagamento` limitados aos códigos do modelo de dados, `canal` e `forma_pagamento` obrigatórios quando o tipo é `VENDA`, descrição de até 80 caracteres e `registrado_em` como data e hora com fuso, convertendo a coluna se a V2 a tiver criado de outro jeito, e o índice por `dia_id` e `registrado_em` se a V2 ainda não o criou, em `bendito-delivary-api/src/main/resources/db/migration/V4__adiciona_campos_de_venda_em_lancamento.sql`
- [x] T002 [P] Criar os enums `CanalVenda` e `FormaPagamento` com o código e o nome mostrado de cada valor, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/lancamento/CanalVenda.java` e `FormaPagamento.java`
- [x] T003 [P] Criar `LancamentoModel` com os campos do modelo de dados, estendendo `BaseModel` do `core/` (`id` Long e `dataHoraCriacao`, com `ativo` sempre verdadeiro), a partir da classe de lançamento da HU-001, que passa a ter este nome e a viver neste módulo, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/lancamento/LancamentoModel.java`
- [x] T004 [P] Criar `LancamentoDTO` para a resposta e o registro de entrada do corpo da requisição, com o valor como texto, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/lancamento/LancamentoDTO.java`
- [x] T005 Criar `LancamentoMapper` entre modelo, DTO e entrada, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/lancamento/LancamentoMapper.java`, dependente de T002, T003 e T004
- [x] T006 [P] Criar a constante única `MensagensLancamento` com todas as mensagens fixas de campo do contrato, sem o prefixo entre colchetes, que o `GlobalExceptionHandler` acrescenta, e referenciar a mensagem de dia encerrado definida pela guarda da HU-002, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/lancamento/MensagensLancamento.java`
- [x] T007 [P] Criar `ILancamentoRepository` com `inserir` e `buscarPorId`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/lancamento/ILancamentoRepository.java`
- [x] T008 Implementar `LancamentoRepositoryImpl` com `JdbcTemplate` e SQL explícito, sem exclusão física, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/lancamento/LancamentoRepositoryImpl.java`, dependente de T003 e T007
- [x] T009 Criar `ILancamentoValidation` e `LancamentoValidation` com todas as regras de campo do contrato, lançando `FieldValidationException` com o nome do campo e a mensagem fixa, na ordem `tipo`, `valor`, `canal`, `formaPagamento`, `descricao`, e removendo os espaços das pontas do valor e da descrição antes de conferi-los, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/lancamento/ILancamentoValidation.java` e `LancamentoValidation.java`, dependente de T002 e T006
- [x] T010 [P] Garantir um `Clock` com o fuso do restaurante, vindo da variável `TZ`, reaproveitando o da HU-001 e da HU-002 quando existir, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/config/`
- [x] T011 Criar `ILancamentoService` e `LancamentoService` com `registrarVenda(diaId, entrada)` em transação única, na ordem: validar os campos, chamar `DiaLancamentoGuard` para travar o dia e conferir que é o dia em andamento, gravar com o horário do `Clock` e origem `MANUAL`, e devolver o DTO. Ao montar o modelo, apara o valor antes de interpretá-lo como decimal, porque o contrato aceita espaços nas pontas. O `diaId`, `Long` no banco, chega como texto decimal e é interpretado pelo serviço, e um formato inválido ou inexistente vira `EntidadeNaoEncontradaException` com a mensagem `Dia não encontrado.`. O método é reaproveitável pela HU-015 por dentro do back-end, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/lancamento/ILancamentoService.java` e `LancamentoService.java`, dependente de T005, T008, T009 e T010
- [x] T012 Implementar `LancamentoController` com `POST /api/v1/dias/{diaId}/lancamentos`, resposta `201`, sem herdar do `GenericController` e sem rota de alteração nem de exclusão, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/lancamento/LancamentoController.java`, dependente de T011
- [x] T013 [P] Criar as constantes de canais e de formas de pagamento, com código e nome mostrado, no front-end, em `bendito-delivary-app/src/constants/venda.js`
- [x] T014 [P] Implementar `lancamentoService.registrarVenda(diaId, dados)` no front-end, convertendo o valor digitado com vírgula para texto com ponto, em `bendito-delivary-app/src/services/lancamentoService.js`

**Checkpoint**: o back-end registra uma venda válida no dia em andamento e recusa o resto, e o front-end tem o serviço de API e as constantes prontos. Nenhuma tela nova ainda.

---

## Fase 2: História 1, registrar uma venda no dia em andamento (Prioridade: P1)

**Meta**: a venda é gravada no dia em andamento com horário automático, classificada por forma de pagamento, e aparece na listagem e nos totais.

**Teste independente**: com um dia em andamento, preencher valor, canal e forma de pagamento, confirmar, e conferir que a venda foi gravada no dia, com o horário do momento, e que ela aparece na listagem e nos totais.

### Testes da História 1 (obrigatórios)

> **Nota: escrever estes testes primeiro e conferir que falham antes da implementação.**

- [x] T015 [P] [US1] Teste unitário de `LancamentoService.registrarVenda` cobrindo gravação com o horário do `Clock`, origem `MANUAL`, descrição aparada e vazia gravada como ausente, valor com espaços nas pontas aparado antes de interpretá-lo como decimal, ordem das chamadas (campos, guarda, gravação) e nenhuma gravação quando a guarda recusa, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/LancamentoServiceTest.java`
- [x] T016 [P] [US1] Teste de ponta a ponta de API do `POST /api/v1/dias/{diaId}/lancamentos` cobrindo resposta `201`, venda persistida no dia, origem `MANUAL`, horário do servidor, venda sem descrição e com descrição só com espaços, e valores de borda `0.01` e `99999.99`, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/LancamentoControllerIT.java`
- [x] T017 [P] [US1] Teste de ponta a ponta de API da classificação, registrando uma venda com cada uma das seis formas de pagamento e conferindo que cada uma guarda o código informado e que `DINHEIRO` e as demais formam dois grupos disjuntos que cobrem todas as vendas, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/LancamentoClassificacaoIT.java`
- [x] T018 [P] [US1] Teste de ponta a ponta de API da persistência, conferindo que a venda continua no dia depois de reiniciar a aplicação sobre o mesmo banco, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/LancamentoPersistenciaIT.java`
- [x] T019 [P] [US1] Teste de ponta a ponta de API das restrições do banco, tentando inserir direto venda sem canal, sem forma de pagamento, com valor zero, com valor acima do limite, com código fora da lista e com descrição acima de 80 caracteres, e conferindo a recusa, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/LancamentoRestricoesBancoIT.java`
- [x] T020 [P] [US1] Teste Vitest de `lancamentoService.registrarVenda`, incluindo a conversão do valor com vírgula para texto com ponto, em `bendito-delivary-app/tests/unit/lancamentoService.test.js`
- [x] T021 [P] [US1] Teste Playwright em computador do registro de uma venda, com a venda no topo da listagem e os totais atualizados, em `bendito-delivary-app/tests/e2e/venda-desktop.spec.js`
- [x] T022 [P] [US1] Teste Playwright em largura de celular do registro de uma venda, em `bendito-delivary-app/tests/e2e/venda-mobile.spec.js`

### Implementação da História 1

- [x] T023 [US1] Criar o formulário de venda com valor, canal, forma de pagamento e descrição, com campo de valor de teclado numérico e alvos de toque grandes, mostrando os nomes dos canais e das formas e enviando os códigos, em `bendito-delivary-app/src/components/FormVenda.jsx`, dependente de T013 e T014
- [x] T024 [US1] Ligar o formulário à tela do dia, enviando o `diaId` exibido, e depois do sucesso atualizar a listagem e os totais com os serviços da HU-007 e da HU-006, em `bendito-delivary-app/src/pages/DiaPage.jsx`, dependente de T023
- [x] T025 [US1] Garantir que a venda em dinheiro e as demais formas apareçam nos totais certos do painel, conferindo com a HU-006, em `bendito-delivary-app/src/pages/DiaPage.jsx`, dependente de T024

**Checkpoint**: a História 1 está funcional e testável de forma independente. A venda é gravada, classificada e visível no dia.

---

## Fase 3: História 2, recusar venda incompleta, inválida ou fora do dia em andamento (Prioridade: P2)

**Meta**: nenhum dado inválido entra no caixa, e a venda de uma tela aberta antes do fechamento nunca cai no dia novo sem o operador confirmar de novo.

**Teste independente**: tentar confirmar sem canal, sem forma de pagamento, com valor zero e com valor inválido, e conferir que cada tentativa é recusada com o campo indicado e que nada é gravado. Encerrar o dia e tentar registrar por uma tela aberta antes.

### Testes da História 2 (obrigatórios)

- [x] T026 [P] [US2] Teste unitário de `LancamentoValidation` cobrindo cada regra e cada mensagem fixa do contrato, a ordem dos campos, os valores de borda `0.00`, `0.01`, `99999.99`, `100000.00`, `10.555`, `-5.00`, `abc`, `1e3` e `+5`, valor com espaços nas pontas aceito, a ordem das verificações do valor, a descrição com 80 e 81 caracteres, e canal e forma fora da lista, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/LancamentoValidationTest.java`
- [x] T027 [P] [US2] Teste que confere que as mensagens da constante `MensagensLancamento`, com o prefixo `[campo]` acrescentado, e a de dia encerrado coincidem, texto a texto, com as tabelas do contrato, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/MensagensLancamentoTest.java`
- [x] T028 [P] [US2] Teste de ponta a ponta de API das recusas de campo, conferindo `400`, o formato `ErrorResponse` com `[campo] mensagem` para cada campo e que nada é gravado, das recusas de dia, conferindo `404` para dia inexistente e para `diaId` em formato inválido, e da ordem das verificações, conferindo que corpo inválido com dia inexistente responde `400`, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/LancamentoRecusasIT.java`
- [x] T028B [P] [US2] Teste de ponta a ponta de API de que o recurso de lançamentos não expõe alteração nem exclusão, conferindo que `PUT`, `PATCH` e `DELETE` sobre o recurso são recusados com resposta de erro (nunca `2xx`), sem executar nenhuma ação, e que nenhuma venda muda, o que o teste confere relendo os lançamentos, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/LancamentoSemEscritaIT.java`
- [x] T029 [P] [US2] Teste de regressão de ponta a ponta de API que registra uma venda, encerra o dia, tenta registrar de novo com o `diaId` antigo e confere `422` com a mensagem fixa de dia encerrado, que nada foi gravado no dia novo e que os valores do dia encerrado não mudaram, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/LancamentoDiaEncerradoRegressaoIT.java`
- [x] T030 [P] [US2] Teste de regressão da corrida entre o registro de uma venda e o encerramento, conferindo que a venda entra antes e conta nos valores do dia, ou é recusada, e nunca fica em dia encerrado, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/LancamentoCorridaFechamentoIT.java`
- [x] T031 [P] [US2] Teste de ponta a ponta de API do registro em dia iniciado em data anterior à de hoje, conferindo que a venda é aceita, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/LancamentoDiaAnteriorIT.java`
- [x] T032 [P] [US2] Teste Vitest do formulário, conferindo que todos os campos faltando aparecem de uma vez, que a API não é chamada com formulário inválido, que o que foi digitado permanece depois de uma recusa e que a recusa por dia encerrado recarrega o dia atual e mantém o formulário, em `bendito-delivary-app/tests/unit/FormVenda.test.jsx`
- [x] T033 [P] [US2] Teste Playwright em computador dos campos faltando, do valor inválido e da aba aberta antes do fechamento, em `bendito-delivary-app/tests/e2e/venda-validacao-desktop.spec.js`
- [x] T034 [P] [US2] Teste Playwright em largura de celular dos campos faltando, do valor inválido e da aba aberta antes do fechamento, em `bendito-delivary-app/tests/e2e/venda-validacao-mobile.spec.js`

### Implementação da História 2

- [x] T035 [US2] Validar no formulário valor, canal e forma de pagamento antes de enviar, mostrando de uma vez a mensagem de cada campo que falta ou está inválido, com as mesmas mensagens do contrato, em `bendito-delivary-app/src/components/FormVenda.jsx`, dependente de T023
- [x] T036 [US2] Tratar o `400` no front-end, identificando o campo pelo texto entre colchetes, mostrando a mensagem junto dele e mantendo o que foi digitado, em `bendito-delivary-app/src/components/FormVenda.jsx` e `bendito-delivary-app/src/services/lancamentoService.js`, dependente de T035
- [x] T037 [US2] Tratar o `422` de dia encerrado e o `404` de dia não encontrado reconhecendo a mensagem fixa do contrato, mostrando a mensagem, recarregando o dia atual com `GET /api/v1/dias/atual`, passando a enviar o `diaId` novo e mantendo o formulário preenchido, em `bendito-delivary-app/src/pages/DiaPage.jsx` e `bendito-delivary-app/src/services/lancamentoService.js`, dependente de T024

**Checkpoint**: as Histórias 1 e 2 funcionam de forma independente. Nenhum dado inválido entra no caixa e nenhuma venda cai em dia encerrado.

---

## Fase 4: História 3, lançar a próxima venda sem recarregar a tela (Prioridade: P3)

**Meta**: depois de uma venda registrada, o formulário volta limpo, e um segundo toque durante o envio não duplica a venda.

**Teste independente**: registrar uma venda e conferir que o formulário está limpo e pronto, e registrar uma segunda venda em seguida sem recarregar a página.

### Testes da História 3 (obrigatórios)

- [x] T038 [P] [US3] Teste Vitest do formulário, conferindo que ele é limpo depois do sucesso, que o botão fica desabilitado durante o envio e que um segundo toque não chama a API de novo, em `bendito-delivary-app/tests/unit/FormVendaEnvio.test.jsx`
- [x] T039 [P] [US3] Teste Playwright em computador de duas vendas seguidas sem recarregar a página e do toque duplo na confirmação, em `bendito-delivary-app/tests/e2e/venda-sequencia-desktop.spec.js`
- [x] T040 [P] [US3] Teste Playwright em largura de celular de duas vendas seguidas sem recarregar a página e do toque duplo na confirmação, em `bendito-delivary-app/tests/e2e/venda-sequencia-mobile.spec.js`

### Implementação da História 3

- [x] T041 [US3] Limpar o formulário e devolver o foco ao primeiro campo depois do sucesso, em `bendito-delivary-app/src/components/FormVenda.jsx`, dependente de T024
- [x] T042 [US3] Desabilitar a confirmação enquanto o envio está em andamento e ignorar novos toques, em `bendito-delivary-app/src/components/FormVenda.jsx`, dependente de T041

**Checkpoint**: as três histórias funcionam de forma independente. O operador lança uma venda atrás da outra sem recarregar a tela.

---

## Fase 5: Acabamento e pontos transversais

**Meta**: fechar a entrega com a suíte completa, a documentação de versão e a validação do guia rápido.

- [x] T043 [P] Registrar a funcionalidade no `CHANGELOG.md` do back-end, em `bendito-delivary-api/CHANGELOG.md`
- [x] T044 [P] Registrar a funcionalidade no `CHANGELOG.md` do front-end, em `bendito-delivary-app/CHANGELOG.md`
- [x] T045 Rodar a suíte completa dos dois repositórios: unitários, regressão, ponta a ponta de API, Vitest e Playwright nas duas larguras
- [x] T046 Executar os cenários do [quickstart.md](./quickstart.md) e registrar o resultado
- [x] T047 [P] Conferir que nenhum texto de interface tem emoji, travessão ou código de história, conforme os Artigos III, IV e VII
- [x] T048 [P] Ao especificar a HU-004 e a HU-015, partir das extensões previstas no contrato desta história: valor recebido (obrigatório em dinheiro, pela HU-004) e venda com origem `PEDIDO` por dentro do back-end

---

## Dependências e ordem de execução

### Dependências de fase

- **Preparação (Fase 1)**: depende da HU-001 e da HU-002 implementadas.
- **História 1 (Fase 2)**: depende da Preparação.
- **História 2 (Fase 3)**: depende da Preparação e da História 1.
- **História 3 (Fase 4)**: depende da História 1.
- **Acabamento (Fase 5)**: depende de todas as histórias escolhidas para a entrega.

### Dependências externas

- HU-001 entrega as tabelas `dia` e `lancamento`, a leitura do dia atual, a restrição de um único dia em andamento e a tarefa da disposição transitória do Artigo XI, que traz as verificações do protótipo para o repositório como testes Playwright antes de funcionalidades novas.
- HU-002 entrega a guarda `DiaLancamentoGuard`, a mensagem fixa de dia encerrado e o encerramento usado nos testes de regressão.
- HU-006 entrega os totais usados na atualização do painel e no cenário 3 do guia rápido.
- HU-007 entrega a coluna `estornado_em` do lançamento (nula quando não estornado) e o estorno, que esta história não usa, só registra como dependência. Entrega também a listagem usada na atualização depois do sucesso. Até lá, os testes de tela conferem a venda pela resposta da API e pela leitura do dia.
- HU-013 entrega a autenticação do administrador. A resposta `401` do contrato é testada nela e fica fora desta entrega.
- HU-004 estende o formulário com a calculadora de troco e o contrato com `valorRecebido` e `troco`, sem mudar a rota. Como `valorRecebido` passa a ser obrigatório em `DINHEIRO`, a T044 da HU-004 ajusta os testes e o guia rápido desta história que registram dinheiro sem ele.
- HU-005 entrega a saída na mesma rota, sem mudar a rota nem os campos da venda. A venda que traga `categoria` ou `origemRecurso` passa a ser recusada, e a resposta da venda ganha esses dois campos nulos, então a T025 da HU-005 ajusta os testes e o guia rápido desta história que conferem a resposta completa da venda e os testes de recusa por tipo diferente de venda que usem `SAIDA` como exemplo, que passa a ser aceito.
- HU-015 usa `LancamentoService.registrarVenda` por dentro do back-end, com origem `PEDIDO`.

### Dentro de cada história

- Os testes são escritos antes e falham antes da implementação.
- Model, DTO e Mapper antes do repositório, do serviço e do controlador.
- A guarda do dia antes de expor a rota.
- A tela só é ligada depois que o serviço de API do front-end existe.

### Oportunidades de paralelismo

- As tarefas de teste marcadas com `[P]` de uma mesma história rodam em paralelo.
- As tarefas de back-end e de front-end de uma mesma história rodam em paralelo quando não compartilham arquivo.
- As Histórias 2 e 3 podem ser tocadas em paralelo depois que a História 1 estiver pronta.

---

## Estratégia de implementação

### Primeiro a História 1

1. Concluir a Preparação.
2. Concluir a História 1.
3. Parar e validar a História 1 de forma independente.
4. Seguir para a História 2, depois para a História 3.

### Entrega incremental

1. Preparação mais História 1: a venda é registrada e classificada. Essa é a entrega mínima.
2. História 2: nenhum dado inválido entra no caixa, e a venda não cai em dia encerrado.
3. História 3: o operador lança uma venda atrás da outra sem recarregar a tela.
4. Cada história pode ir para o pedido de merge sem quebrar as anteriores.

---

## Notas

- `[P]` indica arquivos diferentes e sem dependência de tarefa incompleta.
- O rótulo `[Story]` liga a tarefa à história de usuário, para rastreabilidade.
- Cada história é completável e testável de forma independente.
- Conferir que os testes falham antes de implementar.
- Commitar por tarefa ou por grupo lógico, com o código e os testes dele no mesmo commit.
- A venda nunca é alterada nem excluída por esta história. Corrigir é estornar, na HU-007.
- O horário da venda é sempre do servidor. A tela nunca o envia.
