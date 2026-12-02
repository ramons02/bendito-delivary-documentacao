# Tarefas: Painel de resumo do dia

**Entrada**: Documentos de desenho em `/specs/006-painel-resumo-do-dia/`
**Pré-requisitos**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/)
**Dependência de história**: a HU-001 e a HU-002 entregam as tabelas `dia` e `lancamento`, a busca do dia por identificador, a interpretação do `diaId` como texto decimal, a mensagem fixa de dia não encontrado, o `DiaController` e a tela do dia. A HU-003, a HU-004 e a HU-005 entregam os lançamentos e as colunas que a consulta lê, e as migrations V4 a V6. Esta história começa com esses itens existentes.

**Testes**: Obrigatórios pelo Artigo XI da constituição. Toda história traz testes unitários, de regressão, ponta a ponta de API, Playwright de tela em computador e em largura de celular e Vitest no front-end, no mesmo pedido de merge do código que cobrem.

**Organização**: as tarefas são agrupadas por história de usuário para permitir implementação e teste independentes.

## Formato: `[ID] [P?] [Story] Descrição`

- **[P]**: pode rodar em paralelo, em arquivos diferentes e sem dependência de tarefa incompleta.
- **[Story]**: história de usuário à qual a tarefa pertence, por exemplo US1, US2, US3, US4.
- **[condicionado HU-007]**: a tarefa só pode ser executada depois que a HU-007 entregar a coluna `estornado_em` e o estorno.
- Cada tarefa cita o caminho de arquivo exato.

## Convenções de caminho

O back-end e o front-end vivem em repositórios próprios, conforme o Artigo XIII da constituição:

- Back-end: `bendito-delivary-api/`, no pacote `br.com.beneditofogao`, com o padrão `core/` mais `business/` do Artigo XII.
- Front-end: `bendito-delivary-app/`.

Nenhum módulo novo: o resumo entra em `business/dia`.

---

## Fase 1: Preparação (infraestrutura compartilhada)

**Meta**: criar o índice, os DTOs, o repositório com a consulta agregada, o serviço, o mapper e a rota do resumo no back-end, e o serviço de API e as constantes do painel no front-end, sem alterar o `core/`.

- [x] T001 Criar a migration `V7__cria_indice_de_lancamento_por_dia.sql` que cria o índice de `lancamento` por `dia_id`, sem alterar dados nem colunas, em `bendito-delivary-api/src/main/resources/db/migration/V7__cria_indice_de_lancamento_por_dia.sql`
- [x] T002 [P] Criar `ResumoDiaDTO` e `FormaPagamentoTotalDTO` com os campos do contrato, valores como texto decimal com duas casas e `diaId` como `Long`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/ResumoDiaDTO.java` e `FormaPagamentoTotalDTO.java`
- [x] T003 [P] Criar `ResumoDiaTotais` e implementar `IResumoDiaRepository` e `ResumoDiaRepositoryImpl` com `JdbcTemplate` e uma única instrução SQL agregada sobre `lancamento` filtrada por `dia_id`, com as somas condicionadas por tipo, forma de pagamento, categoria e origem do recurso, devolvendo decimais exatos e zero quando não há lançamento, sem ler `valor_recebido` nem `troco`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/ResumoDiaTotais.java`, `IResumoDiaRepository.java` e `ResumoDiaRepositoryImpl.java`
- [x] T004 Criar `ResumoDiaMapper`, que monta o `ResumoDiaDTO` a partir do dia e das somas, formata os decimais como texto com duas casas e o sinal de menos (`setScale(2)` e `toPlainString`, para zero sair `"0.00"`), e ordena as cinco formas digitais, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/ResumoDiaMapper.java`, dependente de T002 e T003
- [x] T005 Criar `IResumoDiaService` e `ResumoDiaService` com `obterResumo(diaId)` em transação somente de leitura com isolamento `REPEATABLE_READ`, aberta nesse método de entrada e não em método chamado por outro da mesma classe, na ordem: aceitar o `diaId` só se for texto de dígitos ASCII `[0-9]+` (restrição própria desta rota, sem alterar a HU-002; `+17`, `-1`, espaços e dígitos de outros alfabetos viram dia não encontrado, e `017` é aceito e igual ao dia `17`), interpretá-lo como texto decimal pela validação do módulo `dia`, e tudo isso dentro da transação do `obterResumo` (propagation padrão, nunca `REQUIRES_NEW`), que lança `EntidadeNaoEncontradaException` com a mensagem fixa de dia não encontrado para dia inexistente, formato inválido ou número fora do alcance de `Long`, ler o dia pelo método de leitura sem bloqueio da HU-002 (`IDiaRepository.buscarPorId`, T005 dela), nunca por variante com `SELECT ... FOR UPDATE` (recusada em transação somente de leitura), chamar o repositório, calcular com decimais exatos o dinheiro em gaveta (vendas em dinheiro menos saídas da gaveta), os recebimentos digitais (soma das cinco formas), o resultado (entradas menos despesas) e os dois indicadores de saldo negativo, e devolver o DTO pelo mapper. Não grava nada e não cria dia, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/IResumoDiaService.java` e `ResumoDiaService.java`, dependente de T003 e T004
- [x] T006 Acrescentar ao `DiaController` o `GET /api/v1/dias/{diaId}/resumo`, com o `diaId` do caminho recebido como `String` (nunca `Long`, para um valor inválido não virar erro de conversão e `500`), resposta `200` e o corpo do resumo direto, sem rota de escrita no mesmo caminho, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/DiaController.java`, dependente de T005
- [x] T007 [P] Implementar `resumoDiaService.obterResumo(diaId)` no front-end, que chama `GET /api/v1/dias/{diaId}/resumo` e devolve o resumo, preservando o status da falha para o tratamento da tela, em `bendito-delivary-app/src/services/resumoDiaService.js`
- [x] T008 [P] Criar as constantes do painel no front-end: os nomes mostrados das cinco formas digitais por código (`PIX` é `PIX`, `CARTAO_CREDITO` é `Cartão de Crédito`, `CARTAO_DEBITO` é `Cartão de Débito`, `VOUCHER_VR` é `Voucher/VR` e `PAGO_ONLINE_APP` é `Pago Online no App`), a ordem delas e os textos fixos `Atenção: o dinheiro em gaveta ficou negativo. Confira os lançamentos.`, `Atenção: o resultado do dia está negativo.`, `Não foi possível atualizar os totais.`, `Tentar de novo`, `Carregando os totais do dia.` e `Nada recebido ainda`, em `bendito-delivary-app/src/constants/painel.js`

**Checkpoint**: o back-end devolve o resumo de qualquer dia, e o front-end tem o serviço de API e as constantes prontos. Nenhuma tela nova ainda.

---

## Fase 2: História 1, ver os totais do dia (Prioridade: P1)

**Meta**: o painel mostra os seis totais e o início do dia, calculados pelo servidor conforme o Artigo VIII.

**Teste independente**: com um dia que tenha vendas em dinheiro e digitais, despesas por gaveta e por Conta/PIX e uma sangria, consultar o resumo do dia e conferir cada total contra a soma feita à mão.

### Testes da História 1 (obrigatórios)

> **Nota**: os testes de back-end T009 a T015 cobrem também os indicadores de saldo negativo e os totais por forma, que são das Histórias 3 e 4, porque o código que eles cobrem vem da Preparação. Eles viajam com o primeiro pedido de merge, exceto T016, que é da HU-007. Escrever estes testes primeiro e conferir que falham antes da implementação.

- [x] T009 [P] [US1] Teste unitário de `ResumoDiaService.obterResumo`, com o repositório e a validação simulados, cobrindo o dinheiro em gaveta como vendas em dinheiro menos saídas da gaveta, a soma das cinco formas nos recebimentos digitais, o resultado como entradas menos despesas, as relações do contrato (entradas iguais a dinheiro mais digitais, despesas mais sangrias iguais a todas as saídas), os indicadores de saldo negativo e de resultado negativo, zero exato sem indicador, valores com centavos sem perda de precisão, dia sem lançamentos com tudo zerado, dia encerrado respondido normalmente, `diaId` inexistente, de formato inválido, com sinal (`+17`, `-1`), com espaço nas pontas, com dígito de outro alfabeto (como `١٧`) e fora do alcance de `Long` virando `404`, e `017` tratado como o dia `17`, com a mensagem fixa e nenhuma chamada ao repositório de somas, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/ResumoDiaServiceTest.java`
- [x] T010 [P] [US1] Teste de ponta a ponta do repositório com PostgreSQL real, cobrindo cada soma isolada (vendas em dinheiro, cada forma digital, entradas, despesas, sangrias, saídas da gaveta), dia sem lançamento com zeros, lançamentos de outro dia fora da soma, valor recebido e troco fora da soma, muitos lançamentos de R$ 99.999,99 sem perda de precisão nem estouro, valores com duas casas e a existência do índice de `lancamento` por `dia_id` criado pela V7, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/ResumoDiaRepositoryIT.java`
- [x] T011 [P] [US1] Teste de ponta a ponta de API do `GET /api/v1/dias/{diaId}/resumo`, cobrindo resposta `200` com todos os campos do contrato e valores como texto com duas casas, as cinco formas sempre presentes e na ordem, os indicadores de saldo negativo e de resultado negativo, dia sem lançamentos, dia encerrado, `404` com a mensagem `Dia não encontrado.` para dia inexistente, para `abc`, para `atual`, para `+17`, para `-1` e para `99999999999999999999`, com `017` respondendo o resumo do dia `17`, e que o `diaId` da resposta é número, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/ResumoDiaControllerIT.java`
- [x] T012 [P] [US1] Teste de ponta a ponta de API das fórmulas do Artigo VIII, registrando pelas rotas das HU-003, HU-004 e HU-005 o dia do exemplo do modelo de dados (dinheiro em gaveta 55.00, digitais 150.00, entradas 250.00, despesas 50.00, sangrias 15.00, resultado 200.00), a sangria que reduz a gaveta sem entrar nas despesas nem no resultado, a saída por Conta/PIX que não mexe na gaveta, a venda em dinheiro recebida com valor maior que o da venda somando só o valor da venda, o dinheiro em gaveta negativo por saída da gaveta maior que as vendas e o resultado negativo, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/ResumoDiaTotaisIT.java`
- [x] T013 [P] [US1] Teste de ponta a ponta de API que registra lançamentos, encerra o dia e confere que entradas, despesas, sangrias e resultado do resumo são iguais aos que o `GET /api/v1/dias/encerrados` da HU-002 devolve para o mesmo dia, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/ResumoDiaHistoricoCoerenciaIT.java`
- [x] T014 [P] [US1] Teste de regressão de concorrência, registrando vendas e saídas em paralelo enquanto o resumo é lido em laço e conferindo, em cada resposta, as relações do contrato, em especial as que cruzam somas independentes (`totalEntradas` igual a `vendasEmDinheiro` mais a soma das cinco formas, `saidasDaGaveta` maior ou igual a `sangrias`) e as derivadas (dinheiro em gaveta igual a vendas em dinheiro menos saídas da gaveta, resultado igual a entradas menos despesas), e que `estado` e as somas são coerentes com o dia fechado no meio da leitura, para provar que todos os valores vêm do mesmo instante, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/ResumoDiaConcorrenciaIT.java`
- [x] T015 [P] [US1] Teste de ponta a ponta de API de que a rota é somente leitura, conferindo que `POST`, `PUT`, `PATCH` e `DELETE` sobre `/api/v1/dias/{diaId}/resumo` são recusados com resposta de erro (nunca `2xx`), sem executar nenhuma ação, e que, depois de várias leituras e dessas tentativas, nenhum dia nem lançamento mudou e nenhum dia novo foi criado, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/ResumoDiaSomenteLeituraIT.java`
- [ ] T016 [P] [US1] [condicionado HU-007] Teste de ponta a ponta de API do estorno, estornando uma venda e uma saída da gaveta e conferindo que deixam de somar nos totais, que o resumo antes e depois do estorno difere exatamente pelo valor estornado e que o dia encerrado não é afetado, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/ResumoDiaEstornoIT.java`
- [x] T017 [P] [US1] Teste Vitest de `resumoDiaService.obterResumo`, cobrindo sucesso, `404`, `500` e falha de rede, e o repasse do status da falha, em `bendito-delivary-app/tests/unit/resumoDiaService.test.js`
- [x] T018 [P] [US1] Teste Vitest do componente do painel (o protótipo usa `new Date` e `toLocaleString`, relógio e fuso do navegador, e diverge do FR-010 só por ser simulado; a produção monta o texto do início por troca de texto), conferindo os seis totais em reais (comparando o texto de moeda com o espaço não separável U+00A0 do `Intl.NumberFormat` normalizado para espaço comum, ou com a formatação fixada), os negativos como `-R$ 50,00`, o início do dia em `dd/mm/aaaa hh:mm` montado de `dataInicio` e `horaInicio` por troca de texto, sem mudar com o fuso do dispositivo, as notas de cada cartão e o valor `"0.00"` mostrado como `R$ 0,00`, o dia sem lançamentos com tudo zerado e o texto `Carregando os totais do dia.` com `role="status"` e sem nenhum zero enquanto o primeiro resumo não chegou, em `bendito-delivary-app/tests/unit/PainelResumo.test.jsx`
- [x] T019 [P] [US1] Teste Playwright em computador do painel, com o dia do exemplo do modelo de dados e os seis totais conferidos (com o espaço não separável U+00A0 do `Intl.NumberFormat` normalizado nas comparações de texto), a sangria fora das despesas e do resultado, o valor recebido e o troco fora dos totais, o início do dia e um dia iniciado em data anterior, que mostra os totais junto do aviso da HU-001, em `bendito-delivary-app/tests/e2e/painel-desktop.spec.js`
- [x] T020 [P] [US1] Teste Playwright em largura de celular do painel, em `bendito-delivary-app/tests/e2e/painel-mobile.spec.js`

### Implementação da História 1

- [x] T021 [US1] Criar o componente do painel com os seis totais em reais (o texto de moeda do `Intl.NumberFormat` traz espaço não separável U+00A0, e a formatação pode ser fixada para os testes não dependerem disso), o texto `Dia em andamento desde` seguido da data e da hora de início, o estado de carregamento com `Carregando os totais do dia.` em `role="status"` e sem zeros, as notas de cada cartão do protótipo, os valores formatados como `R$ 55,00` e `-R$ 50,00` sem somar nem arredondar, o texto de início do dia só para `EM_ANDAMENTO`, e alvos de leitura claros em computador e em celular, em `bendito-delivary-app/src/components/PainelResumo.jsx`, dependente de T007 e T008
- [x] T022 [US1] Integrar o painel à tela do dia, pedindo o resumo do `diaId` exibido ao abrir o dia e substituindo qualquer cálculo local dos totais, e ajustar nos testes das HU-001 a HU-005 que montam a tela do dia (listados na observação do plano sobre as specs vizinhas) o simulado do `resumoDiaService`: nos Vitest, mock de módulo; nos Playwright, interceptação de rota (`page.route` em `GET /api/v1/dias/*/resumo`) ou a API real, nunca mock de módulo, em `bendito-delivary-app/src/pages/DiaPage.jsx` e nesses testes, dependente de T021

**Checkpoint**: a História 1 está funcional e testável de forma independente. O painel mostra os totais corretos do dia exibido. Ela só é entregue junto da História 2.

---

## Fase 3: História 2, acompanhar os totais sem recarregar a tela (Prioridade: P2)

**Meta**: o painel muda sozinho depois de cada venda, saída ou estorno, ignora respostas antigas e nunca mostra zeros no lugar de valores que não obteve.

**Teste independente**: registrar uma venda e uma saída e conferir que os valores do painel mudam sem recarregar a página, e simular uma aba aberta antes do fechamento.

### Testes da História 2 (obrigatórios)

- [x] T023 [P] [US2] Teste Vitest da atualização do painel, conferindo o novo pedido de resumo depois de registrar uma venda e depois de registrar uma saída, o novo pedido depois do estorno [condicionado HU-007], o novo pedido sempre que a aba de vendas do dia volta a ser exibida (aba de vendas do dia é a navegação de topo: sair para Pedidos e voltar conta; trocar entre venda e saída dentro da tela não conta), que uma resposta antiga que chega depois de uma mais nova é descartada, que não há pedido periódico, que a falha de rede e o `500` mostram `Não foi possível atualizar os totais.` em `role="alert"` e mantêm os últimos valores sem zeros, que `Tentar de novo` pede o resumo de novo, que `Tentar de novo` fica desabilitado enquanto o pedido está em andamento, que a falha do primeiro resumo mostra só o aviso e o botão, sem valores nem zeros, que a troca do dia exibido descarta os valores do dia anterior e volta a `Carregando os totais do dia.`, e que o `404` e a recusa por dia encerrado recarregam o dia atual uma vez e pedem o resumo do dia novo, sem laço se o resumo do dia novo também falhar, e com o aviso e `Tentar de novo` se a recarga do dia atual falhar, em `bendito-delivary-app/tests/unit/PainelResumoAtualizacao.test.jsx`
- [x] T024 [P] [US2] Teste Playwright em computador de uma venda e de uma saída com o painel mudando sem recarregar a página, da aba aberta antes do fechamento e do estorno [condicionado HU-007], em `bendito-delivary-app/tests/e2e/painel-atualizacao-desktop.spec.js`
- [x] T025 [P] [US2] Teste Playwright em largura de celular dos mesmos fluxos de T024, com a parte do estorno [condicionado HU-007], em `bendito-delivary-app/tests/e2e/painel-atualizacao-mobile.spec.js`

### Implementação da História 2

- [x] T026 [US2] Pedir o resumo de novo depois de uma venda ou de uma saída registrada com sucesso e sempre que a aba de vendas do dia volta a ser exibida, sem recarregar a página, em `bendito-delivary-app/src/pages/DiaPage.jsx`, dependente de T022
- [x] T027 [US2] Numerar os pedidos de resumo e aplicar só a resposta do pedido mais recente, descartando as de pedidos mais antigos, em `bendito-delivary-app/src/pages/DiaPage.jsx`, dependente de T026
- [x] T028 [US2] Tratar o `404` do resumo e a recusa de lançamento por dia encerrado ou por dia não encontrado: reaproveitar a recarga do dia atual que a HU-003 (T037) e a HU-005 (T044) já fazem na recusa, sem recarregá-lo duas vezes, e acrescentar o pedido do resumo do dia novo; no `404` do resumo, recarregar o dia atual com `GET /api/v1/dias/atual`, passar a exibir esse dia e pedir o resumo dele, uma vez por falha e sem laço, descartando os valores do dia anterior, em `bendito-delivary-app/src/pages/DiaPage.jsx`, dependente de T027
- [x] T029 [US2] Tratar a falha de rede e o `500` do resumo: mostrar `Não foi possível atualizar os totais.` (em `role="alert"`, anunciada a leitor de tela, sem mover o foco), manter os últimos valores sem zeros e oferecer o botão `Tentar de novo`, desabilitado enquanto o novo pedido está em andamento; na falha do primeiro resumo do dia exibido mostrar só o aviso e o botão; na falha da recarga do dia atual mostrar o mesmo aviso, com o botão repetindo a recarga, em `bendito-delivary-app/src/components/PainelResumo.jsx` e `bendito-delivary-app/src/pages/DiaPage.jsx`, dependente de T027
- [ ] T030 [US2] [condicionado HU-007] Pedir o resumo de novo depois de um estorno confirmado, em `bendito-delivary-app/src/pages/DiaPage.jsx`, dependente de T026

**Checkpoint**: as Histórias 1 e 2 funcionam juntas e entram no mesmo pedido de merge. O painel acompanha o operador sem recarregar a tela.

---

## Fase 4: História 3, ver o que merece atenção (Prioridade: P2)

**Meta**: o dinheiro em gaveta negativo e o resultado negativo aparecem em destaque de atenção, sem bloquear nenhum lançamento.

**Teste independente**: lançar uma saída da gaveta maior que o dinheiro em gaveta e uma saída maior que as entradas, e conferir os dois destaques e que o lançamento continua liberado.

### Testes da História 3 (obrigatórios)

> **Nota**: os testes de back-end dos indicadores de saldo negativo já viajaram com o primeiro pedido, em T009, T011 e T012. Os testes desta fase são os de tela.

- [x] T031 [P] [US3] Teste Vitest do destaque, conferindo o destaque e o texto `Atenção: o dinheiro em gaveta ficou negativo. Confira os lançamentos.` quando `dinheiroEmGavetaNegativo` é verdadeiro, o destaque e o texto `Atenção: o resultado do dia está negativo.` quando `resultadoNegativo` é verdadeiro, nenhum destaque com zero exato, o destaque que some quando o valor deixa de ser negativo e os formulários de venda e de saída que continuam habilitados, em `bendito-delivary-app/tests/unit/PainelResumoAtencao.test.jsx`
- [x] T032 [P] [US3] Teste Playwright em computador dos dois destaques e do lançamento que continua liberado, em `bendito-delivary-app/tests/e2e/painel-atencao-desktop.spec.js`
- [x] T033 [P] [US3] Teste Playwright em largura de celular dos dois destaques e do lançamento que continua liberado, em `bendito-delivary-app/tests/e2e/painel-atencao-mobile.spec.js`

### Implementação da História 3

- [x] T034 [US3] Destacar o dinheiro em gaveta negativo com o texto de orientação e o resultado negativo com o texto de atenção, usando os indicadores do servidor, com o destaque também em texto e não só em cor, em `bendito-delivary-app/src/components/PainelResumo.jsx`, dependente de T021
- [x] T035 [US3] Garantir que nenhum formulário de venda ou de saída é desabilitado nem recusa o envio por causa de saldo negativo, em `bendito-delivary-app/src/pages/DiaPage.jsx`, dependente de T022

**Checkpoint**: as Histórias 1 a 3 funcionam. O operador vê o que precisa conferir e continua lançando.

---

## Fase 5: História 4, ver os recebimentos digitais por forma de pagamento (Prioridade: P3)

**Meta**: o painel detalha o total de cada forma de pagamento digital.

**Teste independente**: registrar vendas em cada forma digital e conferir que o detalhe traz o total de cada uma e que a soma é igual ao total dos recebimentos digitais.

### Testes da História 4 (obrigatórios)

> **Nota**: os testes de back-end dos totais por forma já viajaram com o primeiro pedido, em T009 a T012. Os testes desta fase são os de tela.

- [x] T036 [P] [US4] Teste Vitest do detalhe por forma, conferindo as formas com total maior que zero na ordem recebida e com o nome mostrado, a forma sem venda fora da lista, `Nada recebido ainda` quando nenhuma forma tem total e a soma dos totais mostrados igual aos recebimentos digitais, em `bendito-delivary-app/tests/unit/PainelResumoFormas.test.jsx`
- [x] T037 [P] [US4] Teste Playwright em computador do detalhe por forma de pagamento, em `bendito-delivary-app/tests/e2e/painel-formas-desktop.spec.js`
- [x] T038 [P] [US4] Teste Playwright em largura de celular do detalhe por forma de pagamento, em `bendito-delivary-app/tests/e2e/painel-formas-mobile.spec.js`

### Implementação da História 4

- [x] T039 [US4] Mostrar no cartão dos recebimentos digitais a lista das formas com total maior que zero, com o nome mostrado de cada uma, e `Nada recebido ainda` quando não há nenhuma, em `bendito-delivary-app/src/components/PainelResumo.jsx`, dependente de T021

**Checkpoint**: as quatro histórias funcionam. O painel mostra os totais, acompanha o operador, destaca o que merece atenção e detalha os digitais.

---

## Fase 6: Acabamento e pontos transversais

**Meta**: fechar a entrega com a suíte completa, a documentação de versão e a validação do guia rápido.

> **Nota**: T040 e T041 entram no primeiro pedido de merge e são completadas no segundo se houver mais a registrar; T042, T043 e T044 são executadas em cada pedido, só sobre o que ele entrega; T045 e T046 são do repositório de documentação e não pertencem a nenhum dos pedidos de código.

- [x] T040 [P] Registrar a funcionalidade no `CHANGELOG.md` do back-end, em `bendito-delivary-api/CHANGELOG.md`
- [x] T041 [P] Registrar a funcionalidade no `CHANGELOG.md` do front-end, em `bendito-delivary-app/CHANGELOG.md`
- [x] T042 Rodar a suíte completa dos dois repositórios: unitários, regressão, ponta a ponta de API, Vitest e Playwright nas duas larguras
- [ ] T043 Executar os cenários do [quickstart.md](./quickstart.md) e registrar o resultado
- [x] T044 [P] Conferir que nenhum texto de interface tem emoji, travessão ou código de história, conforme os Artigos III, IV e VII
- [ ] T045 [P] Conferir que os testes Playwright do protótipo `prototipo/tests/e2e/caixa-do-dia.spec.js`, `fechamento-e-historico.spec.js` e `redacao.spec.js` continuam passando com o painel sem o troco inicial e com o valor esperado do fechamento por `esperadoEmGaveta`, no repositório de documentação
- [x] T046 [P] Ao especificar a HU-007, a HU-008, a HU-009, a HU-010, a HU-015 e a HU-017, partir do contrato desta história: a HU-007 acrescenta `estornado_em IS NULL` à consulta, executa T016, T030 e as partes condicionadas de T023, T024 e T025 apenas por referência a esta lista (sem duplicá-las) e leva o cenário 13 do guia rápido, a HU-008 calcula o valor esperado como `dinheiroEmGaveta` mais o troco que estava na gaveta, sem mudar o resumo, a HU-015 e a HU-017 não pedem o resumo a partir da aba de pedidos, que não mostra o painel, porque ele é pedido de novo quando a aba de vendas do dia volta a ser exibida (spec 015), e as HUs 009 e 010 podem pedir o resumo de um dia encerrado

---

## Dependências e ordem de execução

### Dependências de fase

- **Preparação (Fase 1)**: depende da HU-001 a HU-005 implementadas.
- **História 1 (Fase 2)**: depende da Preparação. Os testes de back-end dela (T009 a T015) só dependem de T001 a T006.
- **História 2 (Fase 3)**: depende da História 1 e entra junto dela no mesmo pedido de merge. T030 e a parte de estorno de T023, T024 e T025 dependem da HU-007 e são executadas no pedido de merge dela.
- **História 3 (Fase 4)**: depende da História 1. Os testes de back-end dos indicadores já viajam no primeiro pedido, então a parte própria dela é a tela (T031 a T035).
- **História 4 (Fase 5)**: depende da História 1. Os testes de back-end dos totais por forma já viajam no primeiro pedido, então a parte própria dela é a tela (T036 a T039).
- **Acabamento (Fase 6)**: depende de todas as histórias escolhidas para a entrega.

### Dependências externas

- HU-001 entrega as tabelas `dia` e `lancamento`, a leitura do dia atual, o `DiaController`, a tela do dia e a tarefa da disposição transitória do Artigo XI, que traz as verificações do protótipo para o repositório como testes Playwright antes de funcionalidades novas.
- HU-002 entrega a busca do dia por identificador, a interpretação do `diaId` como texto decimal, a mensagem fixa de dia não encontrado, o encerramento usado nos testes e o `GET /api/v1/dias/encerrados` comparado em T013.
- HU-003, HU-004 e HU-005 entregam as rotas e as colunas que a consulta lê, e as migrations V4 a V6. A V7 desta história vem depois delas. As tarefas que atualizam os totais na tela depois da venda e da saída (HU-003 T024 e T025, HU-005 T023 e T024) e os testes de tela que conferem os totais (HU-003 T021, HU-005 T020 e T028) só ficam executáveis com T022 e T026 desta história.
- HU-007 entrega a coluna `estornado_em` e o estorno. Até lá, T016 e os trechos condicionados de T023, T024, T025 e T030 não são executados, e nenhum lançamento está estornado. Dono único: T016, T030 e as partes condicionadas de T023, T024 e T025 são executadas no segundo pedido de merge da HU-007, que as cita por referência (tarefas T028, T037, T041 e T045 da spec 007); o primeiro pedido da 006 leva T009 a T015.
- HU-008 entrega o fechamento, que usa o troco que estava na gaveta. O botão de fechar do protótipo e a tela de fechamento não são desta história.
- HU-013 entrega a autenticação do administrador. A resposta `401` do contrato é testada nela e fica fora desta entrega.

### Dentro de cada história

- Os testes são escritos antes e falham antes da implementação.
- DTOs e mapper antes do serviço, e o serviço antes da rota.
- O serviço de API do front-end antes da tela.
- As tarefas que editam o mesmo arquivo (`PainelResumo.jsx` e `DiaPage.jsx`) seguem a ordem dos números.

### Oportunidades de paralelismo

- As tarefas de teste marcadas com `[P]` de uma mesma história rodam em paralelo.
- As tarefas de back-end e de front-end de uma mesma história rodam em paralelo quando não compartilham arquivo.
- As Histórias 3 e 4 podem ser escritas em paralelo depois que a História 1 estiver pronta, mas as tarefas delas que editam `PainelResumo.jsx` (T034 e T039) seguem a ordem dos números e entram no mesmo pedido de merge.

---

## Estratégia de implementação

### Primeiro as Histórias 1 e 2

1. Concluir a Preparação.
2. Concluir a História 1 e a História 2, que entram juntas.
3. Parar e validar as duas de forma independente.
4. Seguir para as Histórias 3 e 4, que entram juntas, só com a parte de tela.

### Entrega incremental

1. Primeiro pedido de merge: Preparação mais Histórias 1 e 2, com os testes de back-end T009 a T015 (T016 é da HU-007). O painel mostra os totais corretos e acompanha o operador. Leva também os testes de back-end dos indicadores de saldo negativo e dos totais por forma, que cobrem código da Preparação.
2. Segundo pedido de merge: Histórias 3 e 4. A tela destaca o que merece atenção e detalha os recebimentos digitais.
3. O guia rápido (T043) é executado em cada pedido de merge só nos cenários das histórias já entregues: no primeiro, os cenários 1 a 12; no segundo, os cenários 14 a 16; o cenário 13 é executado no pedido de merge da HU-007.
4. Cada pedido de merge pode ir sem quebrar os anteriores. Esta história não muda a regra de nenhum teste das HU-001 a HU-005, porque só lê dados e acrescenta uma rota e um índice, mas a tela do dia passa a pedir o resumo, então os testes dessas histórias que montam a tela do dia ganham o simulado do `resumoDiaService`, em T022, no mesmo pedido de merge.

---

## Notas

- `[P]` indica arquivos diferentes e sem dependência de tarefa incompleta.
- O rótulo `[Story]` liga a tarefa à história de usuário, para rastreabilidade.
- Cada história é completável e testável de forma independente, com a ressalva de que as Histórias 1 e 2 vão juntas e de que as Histórias 3 e 4 vão juntas.
- Conferir que os testes falham antes de implementar.
- Commitar por tarefa ou por grupo lógico, com o código e os testes dele no mesmo commit.
- O resumo nunca altera dia nem lançamento. Corrigir um lançamento é estornar, na HU-007.
- Os totais são sempre do servidor. A tela nunca os calcula, só os exibe.
