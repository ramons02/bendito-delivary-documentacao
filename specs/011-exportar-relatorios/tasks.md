# Tarefas: Exportar relatórios

**Entrada**: Documentos de desenho em `/specs/011-exportar-relatorios/`
**Pré-requisitos**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/)
**Dependência de história**: as HU-001 a HU-010 implementadas. A HU-002 entrega o dia encerrado e o `diaId`, a HU-006 o `IResumoDiaRepository`, a HU-007 `registradoEm`, `estornadoEm`, `ILancamentoRepository.listarPorDia` e `IdRotaFormato`, a HU-008 os campos do fechamento, a HU-009 a tela do histórico e a HU-010 a tela do detalhe. A HU-018 entrega a relação de itens vendidos, e as tarefas do bloco dela são condicionadas.

**Testes**: Obrigatórios pelo Artigo XI da constituição, no mesmo pedido de merge do código que cobrem.

**Organização**: as tarefas são agrupadas por história de usuário.

## Formato: `[ID] [P?] [Story] Descrição`

- **[P]**: pode rodar em paralelo, em arquivos diferentes e sem dependência de tarefa incompleta.
- **[Story]**: história de usuário à qual a tarefa pertence: US1, US2 ou US3.
- **[condicionado HU-018]**: a tarefa só é executada quando a HU-018 entregar a relação de itens vendidos, no pedido de merge dela.
- Os nomes das specs irmãs mescladas (`IDetalheDiaRepository.buscarFechamento`, `IHistoricoValidation`, `HistoricoPage.jsx`, `DetalheFechamento.jsx`) e a leitura dos itens vendidos (`IItensVendidosService.listarPorDia`, da HU-018) seguem a observação do plano.

## Convenções de caminho

- Back-end: `bendito-delivary-api/`, pacote `br.com.beneditofogao`, padrão `core/` mais `business/` do Artigo XII. Tudo em `business/dia`.
- Front-end: `bendito-delivary-app/`.

---

## Fase 1: Preparação (infraestrutura compartilhada)

**Meta**: mensagens, tipos, formatador, validação do período, consulta da lista e serviço de download no front-end, sem alterar o `core/`.

- [X] T001 Reaproveitar, sem criar constante nova, as mensagens fixas das specs irmãs: as do `HistoricoValidation` da HU-009 (`[dataInicial] Informe a data inicial no formato AAAA-MM-DD.` e `[dataFinal] Informe a data final no formato AAAA-MM-DD.`) e a `DIA_NAO_ENCERRADO` da HU-010 (`Este dia ainda não foi encerrado.`), referenciadas pelo `ExportacaoDiaService` em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/ExportacaoDiaService.java`
- [X] T002 [P] Criar `ArquivoCsv` (`nome`, `conteudo` em bytes) e `LinhaExportacaoLista` com os campos do modelo de dados, valores em `BigDecimal` e os campos do fechamento anuláveis, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/ArquivoCsv.java` e `LinhaExportacaoLista.java`
- [X] T003 [P] Criar `CsvFormatador`, sem estado, com: marca de ordem de bytes UTF-8, separador `;`, fim de linha `CRLF`, `moeda(BigDecimal)` com duas casas, vírgula decimal, sem separador de milhar e `-` nos negativos (nulo vira célula vazia), `data` `dd/mm/aaaa`, `hora` `hh:mm`, `dataHoraEstorno` `dd/mm/aaaa às hh:mm` no fuso do restaurante, `textoLivre` entre aspas com aspas dobradas e apóstrofo antes quando começa com `=`, `+`, `-`, `@`, tabulação ou retorno de linha (vazio ou nulo vira `""`), `situacao(diferenca)` com `Sobra`, `Falta` ou `Exato` (nulo vira `Sem conferência`), e `linhaDeTotal(n)` com `Total do período (1 dia)` ou `Total do período (N dias)`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/CsvFormatador.java`
- [X] T004 [P] Adotar como validador do período da exportação o `IHistoricoValidation` da HU-009, que interpreta `dataInicial` e `dataFinal` como texto opcional com a mesma regra do filtro do histórico (só `AAAA-MM-DD` de data existente, inicial posterior à final aceita e sem dias) e devolve o `PeriodoFiltro`, sem classe de validação nova; a injeção no `ExportacaoDiaService` é feita em T019, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/IHistoricoValidation.java` (só leitura), dependente de T001
- [X] T005 Criar `IExportacaoDiaRepository` e `ExportacaoDiaRepositoryImpl` com `listarEncerrados(dataInicial, dataFinal)`: uma única instrução SQL com `JdbcTemplate` que junta os dias `ENCERRADO`, os campos do fechamento da HU-008 e as somas condicionadas de `lancamento` com `estornado_em IS NULL` (entradas, despesas e sangrias, com as mesmas condições do `ResumoDiaRepositoryImpl` da HU-006), filtra `data_inicio` entre `dataInicial` e `dataFinal` inclusive, cada ponta só quando informada, e ordena por `data_inicio`, `hora_inicio` e `id` decrescentes, sem ler `valor_recebido` nem `troco`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/IExportacaoDiaRepository.java` e `ExportacaoDiaRepositoryImpl.java`, dependente de T002 (feita reaproveitando `DiaRepositoryImpl.listarEncerradosComResumo(PeriodoFiltro)` da HU-009, que já traz o fechamento e as somas; sem repositório novo)
- [X] T006 [P] Criar as constantes do front-end `Exportar CSV`, `Imprimir`, `Não foi possível exportar o CSV.` e os nomes de arquivo de reserva `caixas-bendito-fogao.csv` e `caixa-dd-mm-aaaa.csv`, em `bendito-delivary-app/src/constants/exportacao.js`
- [X] T007 [P] Implementar `exportacaoService.baixarCsvLista({ dataInicial, dataFinal })` e `exportacaoService.baixarCsvDetalhe(diaId)`: pedido à rota do contrato (só as datas preenchidas), conferência do status, corpo como `Blob`, nome de `Content-Disposition` ou o de reserva, download por endereço temporário liberado depois, e rejeição com o status em falha de `4xx`, `5xx` ou rede, sem baixar nada, em `bendito-delivary-app/src/services/exportacaoService.js`, dependente de T006

**Checkpoint**: formatação, validação, consulta da lista e serviço de download prontos, sem rota nem botão.

---

## Fase 2: História 1, exportar a lista de dias encerrados (Prioridade: P1)

**Meta**: o histórico baixa o CSV da lista do período com a linha de total.

**Teste independente**: cenários 1 a 6 do guia rápido.

### Testes da História 1 (obrigatórios)

- [X] T008 [P] [US1] Teste unitário de `CsvFormatador`: moeda com `0,00`, `1234,50`, `-50,00`, `99999,99` e nulo; data, hora e data e hora do estorno (`11/03/2026 às 14:25`) no fuso do restaurante; texto livre com `;`, aspas, quebra de linha, vazio e começando com `=`, `+`, `-`, `@`, tabulação e retorno de linha; `Sobra`, `Falta`, `Exato` e `Sem conferência` com diferença nula; `Total do período (0 dias)`, `(1 dia)` e `(2 dias)`; marca de ordem de bytes e `CRLF`, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/CsvFormatadorTest.java`
- [X] T009 [P] [US1] Teste unitário do período da exportação com o `HistoricoValidation` real da HU-009: sem datas, só `dataInicial`, só `dataFinal`, as duas iguais e a inicial posterior à final aceitas; `2026-13-01`, `2026-02-30`, `01/03/2026` e texto recusados com `[dataInicial] Informe a data inicial no formato AAAA-MM-DD.` ou `[dataFinal] Informe a data final no formato AAAA-MM-DD.`, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/ExportacaoPeriodoTest.java`
- [X] T010 [P] [US1] Teste unitário de `ExportacaoCsvMapper.montarLista`: cabeçalho com as doze colunas na ordem do FR-002, uma linha por dia na ordem recebida, as quatro células de valor do fechamento vazias e `Situação` `Sem conferência` quando nulas, linha de total com as quatro somas e as demais colunas vazias, período vazio com cabeçalho e total zerado, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/ExportacaoCsvMapperTest.java`
- [X] T011 [P] [US1] Teste unitário de `ExportacaoDiaService.exportarLista`, com repositório simulado: valida o período antes de ler, soma o total com decimais exatos, nome `caixas-bendito-fogao.csv`, e não chama o repositório quando o período é inválido, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/ExportacaoDiaServiceTest.java`
- [X] T012 [P] [US1] Teste de ponta a ponta de API de `GET /api/v1/dias/encerrados/exportacao` com PostgreSQL real: `200`, `Content-Type` e `Content-Disposition` do contrato, marca de ordem de bytes, `CRLF`, cabeçalho acentuado, linhas do período inclusive nas pontas e na ordem decrescente, total igual à soma das linhas, `Total do período (1 dia)`, período vazio com `Total do período (0 dias)`, todo o histórico sem filtro, movimentação estornada fora dos totais, valor recebido e troco ausentes, dia em andamento ausente, `400` com a mensagem da data certa para cada data inválida de T009, período invertido com só o cabeçalho e `Total do período (0 dias)`, o caminho literal nunca respondendo `Dia não encontrado.`, e `POST`, `PUT`, `PATCH` e `DELETE` recusados sem `2xx` e sem nenhuma mudança em dia ou lançamento, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/ExportacaoListaIT.java`
- [X] T013 [P] [US1] Teste de ponta a ponta de API de coerência da lista: para cada dia encerrado, entradas, despesas, sangrias e resultado do CSV iguais aos do `GET /api/v1/dias/encerrados` (HU-002), do `GET /api/v1/dias/{diaId}/resumo` (HU-006) e da leitura do histórico da HU-009, troco, esperado, contado e diferença de cada linha iguais aos das colunas gravadas pela HU-008 e aos do detalhe da HU-010, e o total igual aos totais do período da HU-009 para o mesmo filtro, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/ExportacaoCoerenciaIT.java`
- [X] T014 [P] [US1] Teste Vitest de `exportacaoService`: as duas funções com sucesso (nome de `Content-Disposition` e de reserva, endereço temporário liberado), só as datas preenchidas na consulta, e rejeição com o status em `400`, `404`, `422`, `500` e rede, sem download, em `bendito-delivary-app/tests/unit/exportacaoService.test.js`
- [X] T015 [P] [US1] Teste Vitest de `BotaoExportarCsv`: texto `Exportar CSV`, desabilitado pela propriedade de período vazio, desabilitado com `aria-busy="true"` durante o pedido, um único pedido em clique duplo, habilitado de novo depois do sucesso e da falha, `Não foi possível exportar o CSV.` com `role="alert"` sem mover o foco na falha e removido no próximo pedido, em `bendito-delivary-app/tests/unit/BotaoExportarCsv.test.jsx`
- [X] T016 [P] [US1] Teste Playwright em computador da exportação da lista no histórico: download com o nome do contrato e o conteúdo do período filtrado e da linha de total, período por atalho, sem filtro com todo o histórico, botão desabilitado com período vazio, e falha simulada por interceptação de rota com o aviso e o botão habilitado de novo, em `bendito-delivary-app/tests/e2e/exportacao-lista-desktop.spec.js`
- [X] T017 [P] [US1] Teste Playwright em largura de celular dos mesmos casos de T016, em `bendito-delivary-app/tests/e2e/exportacao-lista-mobile.spec.js`

### Implementação da História 1

- [X] T018 [US1] Criar `ExportacaoCsvMapper` com `montarLista(linhas, total)`, que monta o cabeçalho, as linhas e a linha de total pelo `CsvFormatador`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/ExportacaoCsvMapper.java`, dependente de T003
- [X] T019 [US1] Criar `IExportacaoDiaService` e `ExportacaoDiaService` com `exportarLista(dataInicial, dataFinal)` em transação somente de leitura `REPEATABLE_READ` aberta neste método de entrada: validar o período pelo `IHistoricoValidation` injetado (T004), ler as linhas (T005), somar o total, montar pelo mapper e devolver o `ArquivoCsv` com `caixas-bendito-fogao.csv`, sem gravar nada, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/IExportacaoDiaService.java` e `ExportacaoDiaService.java`, dependente de T004, T005 e T018
- [X] T020 [US1] Acrescentar ao `DiaController` o `GET /api/v1/dias/encerrados/exportacao` com `dataInicial` e `dataFinal` como texto opcional, resposta `200` com `ResponseEntity<byte[]>`, `Content-Type` `text/csv; charset=UTF-8` e `Content-Disposition` do contrato, sem rota de escrita no caminho, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/DiaController.java`, dependente de T019
- [X] T021 [US1] Criar `BotaoExportarCsv` com as propriedades `indisponivel` e `aoExportar` (função que devolve a promessa do download), o estado de pedido em andamento, a trava de clique duplo e o aviso de falha com `role="alert"`, em `bendito-delivary-app/src/components/BotaoExportarCsv.jsx`, dependente de T006 e T007
- [X] T022 [US1] Integrar `BotaoExportarCsv` ao histórico da HU-009, com `indisponivel` quando o período não tem dias encerrados e `aoExportar` chamando `baixarCsvLista` com as datas do filtro, e ajustar os testes Vitest e Playwright da HU-009 que contam os botões ou conferem a ordem dos elementos da tela, em `bendito-delivary-app/src/pages/HistoricoPage.jsx` e nesses testes, dependente de T021

**Checkpoint**: a História 1 está completa e entra no primeiro pedido de merge com a Preparação.

---

## Fase 3: História 2, exportar o detalhe de um dia (Prioridade: P1)

**Meta**: o detalhe baixa o CSV com o resumo, os itens vendidos e as movimentações.

**Teste independente**: cenários 7 a 11 do guia rápido.

### Testes da História 2 (obrigatórios)

- [X] T023 [P] [US2] Acrescentar ao teste de `ExportacaoCsvMapper` o `montarDetalhe`: linha `Resumo do dia` e os doze campos na ordem do FR-007, linha vazia, sem bloco de itens quando a relação está vazia, cabeçalho das movimentações, `Venda` e `Saída`, nomes mostrados de canal, forma, categoria e origem, valor sem sinal, `Válida` com `Estornada em` vazio e `Estornada` com `dd/mm/aaaa às hh:mm`, descrição protegida, na ordem recebida, e o resumo de um dia sem os valores da conferência com troco, esperado, contado e diferença vazios e `Situação;Sem conferência`, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/ExportacaoCsvMapperTest.java`
- [X] T024 [P] [US2] Acrescentar ao teste de `ExportacaoDiaService` o `exportarDetalhe`, com as leituras simuladas: ordem `diaId`, existência, dia encerrado; `+17`, `-1`, espaço, dígito de outro alfabeto, `abc` e `99999999999999999999` com `Dia não encontrado.` sem nenhuma outra leitura; `017` igual a `17`; dia em andamento com `Este dia ainda não foi encerrado.`; nome `caixa-dd-mm-aaaa.csv`, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/ExportacaoDiaServiceTest.java`
- [X] T025 [P] [US2] Teste de ponta a ponta de API de `GET /api/v1/dias/{diaId}/exportacao` com PostgreSQL real: o dia do cenário 7 com o conteúdo do exemplo do contrato, sem o bloco de itens vendidos, que entra com a HU-018 (T027), cabeçalhos HTTP, marca de ordem de bytes e `CRLF`, estornada com a data e a hora do estorno e fora dos totais, estorno depois da meia-noite com a data dele, descrição com `;`, aspas e `=`, dia sem pedidos sem bloco de itens, `404` para dia inexistente e identificadores inválidos, `422` para o dia em andamento, respostas de erro em JSON e nunca CSV, e `POST`, `PUT`, `PATCH` e `DELETE` recusados sem `2xx` e sem mudança, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/ExportacaoDetalheIT.java`
- [X] T026 [P] [US2] Acrescentar ao teste de coerência o detalhe: cada valor do resumo do CSV igual ao da leitura do detalhe da HU-010 e ao do resumo da HU-006, e as movimentações iguais às da listagem da HU-007, na mesma ordem, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/ExportacaoCoerenciaIT.java`
- [X] T027 [US2] [condicionado HU-018] Teste do bloco de itens vendidos: no teste do mapper, linha `Itens vendidos`, cabeçalho `Item`, `Quantidade`, `Valor`, ordem por quantidade e nome e nome protegido; na ponta a ponta, dia com pedidos e um pedido cancelado, bloco entre o resumo e as movimentações só com os não cancelados, e dia com todos os pedidos cancelados sem bloco, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/ExportacaoCsvMapperTest.java` e `ExportacaoItensVendidosIT.java`
- [X] T028 [P] [US2] Teste Playwright em computador da exportação no detalhe: download com `caixa-dd-mm-aaaa.csv`, resumo, movimentação estornada com a data e a hora do estorno, e falha simulada com o aviso e o botão habilitado de novo, em `bendito-delivary-app/tests/e2e/exportacao-detalhe-desktop.spec.js`
- [X] T029 [P] [US2] Teste Playwright em largura de celular dos mesmos casos de T028, em `bendito-delivary-app/tests/e2e/exportacao-detalhe-mobile.spec.js`

### Implementação da História 2

- [X] T030 [US2] Acrescentar ao `ExportacaoCsvMapper` o `montarDetalhe(dia, totais, fechamento, itens, movimentacoes)` com o bloco do resumo, o bloco de itens só quando a lista não está vazia e o bloco das movimentações, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/ExportacaoCsvMapper.java`, dependente de T018
- [X] T031 [US2] Acrescentar ao `ExportacaoDiaService` o `exportarDetalhe(diaId)` em transação somente de leitura `REPEATABLE_READ` aberta neste método de entrada: conferir o `diaId` pelo `IdRotaFormato` da HU-007, ler o dia pela busca sem bloqueio da HU-002, recusar o dia em andamento com `BusinessException` e a mensagem de T001, ler os totais pelo `IResumoDiaRepository`, o fechamento pelo `IDetalheDiaRepository.buscarFechamento` da HU-010, que lê as colunas da HU-008 e as movimentações pelo `ILancamentoRepository.listarPorDia(diaId)` da HU-007, passar a lista de itens vazia até a T032, montar pelo mapper e devolver o `ArquivoCsv` com `caixa-dd-mm-aaaa.csv`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/ExportacaoDiaService.java`, dependente de T019 e T030
- [X] T032 [US2] [condicionado HU-018] Ler no `exportarDetalhe` a relação de itens vendidos por `IItensVendidosService.listarPorDia(diaId)` da HU-018, na mesma transação, passar os itens dela ao mapper e ajustar o `ExportacaoDiaServiceTest.java` à dependência nova do construtor, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/ExportacaoDiaService.java`, dependente de T031
- [X] T033 [US2] Acrescentar ao `DiaController` o `GET /api/v1/dias/{diaId}/exportacao` com o `diaId` como `String`, com os mesmos cabeçalhos de T020 e sem rota de escrita, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/DiaController.java`, dependente de T031
- [X] T034 [US2] Integrar `BotaoExportarCsv` ao detalhe da HU-010, com `aoExportar` chamando `baixarCsvDetalhe` com o `diaId` exibido, e ajustar os testes Vitest e Playwright da HU-010 que contam os botões ou conferem a ordem dos elementos, em `bendito-delivary-app/src/components/DetalheFechamento.jsx` e nesses testes, dependente de T021

**Checkpoint**: a História 2 entra no segundo pedido de merge. T027 e T032 entram no pedido de merge da HU-018.

---

## Fase 4: História 3, imprimir o relatório (Prioridade: P2)

**Meta**: `Imprimir` no histórico e no detalhe, em fundo claro, sem botões e sem navegação.

**Teste independente**: cenários 13 a 15 do guia rápido.

### Testes da História 3 (obrigatórios)

- [X] T035 [P] [US3] Teste Vitest de `imprimir(modo)`: marca `data-imprimir` com `lista` ou `detalhe`, chama `window.print` uma vez e remove a marca e o ouvinte no `afterprint`, em `bendito-delivary-app/tests/unit/impressao.test.js`
- [X] T036 [P] [US3] Teste Playwright em computador da impressão, com `window.print` substituído por registro e `page.emulateMedia({ media: 'print' })`: modo `lista` no histórico e `detalhe` no detalhe; fundo do `body` branco; cabeçalho, abas, filtros, atalhos, botões e coluna de ações ocultos; totais do período e tabela visíveis no modo `lista`; só o detalhe no modo `detalhe`; estornada com a etiqueta `Estornada` e o texto do estorno visíveis; `Imprimir` desabilitado com período vazio; tela igual depois do `afterprint`, em `bendito-delivary-app/tests/e2e/impressao-desktop.spec.js`
- [X] T037 [P] [US3] Teste Playwright em largura de celular dos mesmos casos de T036, em `bendito-delivary-app/tests/e2e/impressao-mobile.spec.js`

### Implementação da História 3

- [X] T038 [US3] Criar `imprimir(modo)` em `bendito-delivary-app/src/utils/impressao.js`
- [X] T039 [US3] Criar a folha `@media print` (fundo branco, texto escuro, sem sombra; esconder cabeçalho, abas, `.nao-imprimir`, filtros, atalhos, botões e coluna de ações; modo `lista` sem o detalhe; modo `detalhe` só com o detalhe) e importá-la na entrada da aplicação, em `bendito-delivary-app/src/styles/impressao.css`
- [X] T040 [US3] Acrescentar o botão `Imprimir` ao histórico (desabilitado com período vazio, `imprimir('lista')`) e ao detalhe (`imprimir('detalhe')`), marcar com `.nao-imprimir` os botões, filtros, atalhos e a coluna de ações, em `bendito-delivary-app/src/pages/HistoricoPage.jsx` e `bendito-delivary-app/src/components/DetalheFechamento.jsx`, dependente de T038 e T039

**Checkpoint**: a História 3 entra no terceiro pedido de merge.

---

## Fase 5: Polimento

- [X] T041 Rodar a suíte completa da API e do app em cada pedido de merge, executar os cenários do guia rápido daquele pedido e conferir por busca que os textos novos da tela e do arquivo não têm emoji, travessão nem código de história (Artigo IV), em `bendito-delivary-api/` e `bendito-delivary-app/`. No primeiro pedido, rodar também `npm run test:e2e` do protótipo, que esta história não altera, e confirmar o bloco `Exportação e impressão` de `prototipo/tests/e2e/fechamento-e-historico.spec.js` passando, como referência do formato validado (CI verde em api #36 e app #20: 386 unitários e 300 IT; 410 Vitest e 278 Playwright; cenários 1 a 11 e 13 a 15 cobertos pelos IT e E2E; o 12 fica com T027 e T032 na HU-018; textos sem ocorrência; protótipo 60/60)
- [x] T042 Registrar na spec da HU-018, quando for escrita, que T027 e T032 desta spec são executadas no pedido de merge dela, por referência e sem duplicá-las, em `specs/018-itens-vendidos/tasks.md` (cumprida: a spec 018 as executa no pedido de merge da API dela, como diz o plano)

---

## Dependências e ordem

- Fase 1 antes das Histórias. T004 depende de T001; T005 de T002; T007 de T006.
- História 1: testes T008 a T017 em paralelo; T018, T019, T020 em sequência; T021 depois de T006 e T007; T022 depois de T021.
- História 2 depois da História 1 (usa o mapper, o serviço e o botão): T030, T031, T033 em sequência; T034 depois de T021; T032 depois de T031 e da HU-018.
- História 3 independente do servidor; T040 depois de T038 e T039 e das telas da HU-009 e da HU-010.
- Fase 5 por último em cada pedido.

## Entrega incremental

| Pedido de merge | Tarefas | Cenários do guia rápido |
|---|---|---|
| 1 | T001 a T022, T041 | 1 a 6 |
| 2 | T023 a T026, T028 a T031, T033, T034, T041 | 7 a 11 |
| HU-018 | T027, T032 | 12 |
| 3 | T035 a T040, T041 | 13 a 15 |

T042 entra no pedido de merge da documentação da spec 018.
