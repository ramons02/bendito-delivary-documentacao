# Tarefas: Histórico de dias encerrados

**Entrada**: Documentos de desenho em `/specs/009-historico-de-dias-encerrados/`
**Pré-requisitos**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/)
**Dependência de história**: a HU-001 e a HU-002 entregam o dia, o `DiaController`, o `DiaRepositoryImpl.listarEncerradosComResumo`, o `GET /api/v1/dias/encerrados`, o `diaService.listarEncerrados()` e a `HistoricoPage`. A HU-003 e a HU-005 entregam os lançamentos, a HU-006 o resumo e a V7, e a HU-008 grava `troco_inicial`, `valor_esperado`, `valor_contado` e `diferenca` no dia encerrado (V9). Esta história começa com esses itens existentes.

**Testes**: Obrigatórios pelo Artigo XI da constituição. Unitários, ponta a ponta de API com PostgreSQL real, Vitest e Playwright em computador e em largura de celular, no mesmo pedido de merge do código que cobrem.

**Organização**: as tarefas são agrupadas por história de usuário.

## Formato: `[ID] [P?] [Story] Descrição`

- **[P]**: pode rodar em paralelo, em arquivos diferentes e sem dependência de tarefa incompleta.
- **[Story]**: história de usuário, US1 a US4.
- **[condicionado HU-007]**: só executa depois que a HU-007 entregar a coluna `estornado_em` e o estorno.
- **[condicionado HU-010]**: só executa no pedido de merge da HU-010, que entrega o componente de detalhe.
- Cada tarefa cita o caminho de arquivo exato.

## Convenções de caminho

- Back-end: `bendito-delivary-api/`, pacote `br.com.beneditofogao`, padrão `core/` mais `business/` do Artigo XII. Nenhum módulo novo: tudo em `business/dia`.
- Front-end: `bendito-delivary-app/`.

---

## Fase 1: Preparação (infraestrutura compartilhada)

**Meta**: estender a consulta e a rota da HU-002 com o filtro, a diferença, os totais e a data de hoje, e o serviço de API do front-end, sem alterar o `core/` e sem migration.

- [X] T001 [P] Criar `HistoricoDTO` (`hoje`, `historicoVazio`, `totais`, `itens`), `TotaisPeriodoDTO` (`quantidadeDias`, `totalEntradas`, `totalDespesas`, `totalSangrias`, `resultado`) e `HistoricoItemDTO` (os campos do item da HU-002 mais `diferenca` e `situacao`, nulos quando o dia não tem valor contado), com valores como texto decimal de duas casas e `id` `Long`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/HistoricoDTO.java`, `TotaisPeriodoDTO.java` e `HistoricoItemDTO.java`
- [X] T002 [P] Criar `PeriodoFiltro` (`dataInicial` e `dataFinal` como `LocalDate` opcionais) e `IHistoricoValidation` e `HistoricoValidation`, que interpretam os textos recebidos: vazio ou ausente vale como não informado; aceito só `AAAA-MM-DD` em dígitos ASCII e data existente no calendário, por análise estrita (`uuuu-MM-dd` com `ResolverStyle.STRICT`), sem aparar espaços; `dataInicial` conferida antes de `dataFinal`; inválida lança `FieldValidationException` com as constantes únicas `[dataInicial] Informe a data inicial no formato AAAA-MM-DD.` e `[dataFinal] Informe a data final no formato AAAA-MM-DD.`; data inicial posterior à final é aceita, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/PeriodoFiltro.java`, `IHistoricoValidation.java` e `HistoricoValidation.java`
- [X] T003 [P] Alterar `IDiaRepository`: `listarEncerradosComResumo` passa a receber `PeriodoFiltro` (sem datas, o comportamento da HU-002) e ganha `existeDiaEncerrado()`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/IDiaRepository.java`
- [X] T004 Alterar `DiaRepositoryImpl.listarEncerradosComResumo` para filtrar `estado = 'ENCERRADO'` e `data_inicio` entre as datas informadas, cada lado só quando informado, mantendo as somas por dia da HU-002 (com `estornado_em IS NULL` quando a HU-007 já tiver entregado a coluna), a contagem de todos os lançamentos, a ordem `encerrado_em DESC, id DESC`, e lendo a diferença do fechamento da coluna `diferenca` da HU-008 (V9), nula quando não há valor contado, sem ler `valor_recebido` nem `troco`; implementar `existeDiaEncerrado()` com `SELECT EXISTS`, sem `FOR UPDATE`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/DiaRepositoryImpl.java`, dependente de T003
- [X] T005 Criar `HistoricoMapper`, que monta o `HistoricoDTO`, formata os decimais com `setScale(2)` e `toPlainString` (zero sai `"0.00"`, negativo com o sinal de menos) e `hoje` como `AAAA-MM-DD`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/HistoricoMapper.java`, dependente de T001
- [X] T006 Criar `IHistoricoService` e `HistoricoService.listar(dataInicialTexto, dataFinalTexto)`, em transação somente de leitura com isolamento `REPEATABLE_READ` aberta nesse método de entrada (propagation padrão, nunca `REQUIRES_NEW`), na ordem: validar as datas por `HistoricoValidation`, ler a lista filtrada, ler `existeDiaEncerrado()` (`historicoVazio` é a negação), somar com decimais exatos os totais dos itens e contar os dias, derivar `situacao` (`SOBRA` maior que zero, `FALTA` menor, `EXATO` zero, nulo se a diferença é nula), ler `hoje` do `Clock` com o fuso do restaurante da HU-002 e devolver o DTO pelo mapper. Não grava nada, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/IHistoricoService.java` e `HistoricoService.java`, dependente de T002, T004 e T005
- [X] T007 Alterar o `GET /api/v1/dias/encerrados` do `DiaController` para receber `dataInicial` e `dataFinal` opcionais como `String` (nunca `LocalDate`), chamar `HistoricoService.listar` e responder `200` com o `HistoricoDTO` direto, sem rota de escrita no mesmo caminho; o método de listagem que a HU-002 tinha no `DiaService` deixa de ser chamado pela rota e é removido do `DiaService` e da `IDiaService`, para a consulta ter um só caminho, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/DiaController.java`, `DiaService.java` e `IDiaService.java`, dependente de T006
- [X] T008 [P] Alterar `diaService.listarEncerrados(filtro)` para aceitar `{ dataInicial, dataFinal }` opcional, levando só as datas preenchidas como parâmetros, e preservar o status da falha; criar as constantes com todos os textos fixos da spec (rótulos, colunas, atalhos, títulos, mensagens, `Sem conferência`, `Tentar de novo`) e o mapa de `situacao`, em `bendito-delivary-app/src/services/diaService.js` e `bendito-delivary-app/src/constants/historico.js`

**Checkpoint**: a rota devolve a lista filtrada com totais, diferença, `hoje` e `historicoVazio`. A tela ainda é a da HU-002.

---

## Fase 2: História 1, consultar a lista com os totais (Prioridade: P1)

**Meta**: a aba de histórico mostra todos os dias encerrados, com as colunas da HU-009, a diferença identificada, os totais de todo o histórico e os estados de carregamento, vazio e falha.

**Teste independente**: com três dias encerrados, um com sobra, um com falta e um exato, abrir o histórico e conferir a ordem, as colunas, a diferença e os totais.

### Testes da História 1 (obrigatórios)

> Os testes de back-end cobrem também o filtro da História 2, porque o código vem da Preparação. Escrever primeiro e conferir que falham.

- [X] T009 [P] [US1] Teste unitário de `HistoricoValidation`: ausente e vazio como não informado; aceitas `2026-12-01` e `2024-02-29`; recusadas `2026-02-30`, `2025-02-29`, `01/12/2026`, `2026-1-5`, `abc`, ` 2026-12-01` com espaço, dígitos de outro alfabeto e ano com cinco dígitos, com a mensagem fixa da data certa; com as duas inválidas, a de `dataInicial`; inicial posterior à final aceita, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/HistoricoValidationTest.java`
- [X] T010 [P] [US1] Teste unitário de `HistoricoService.listar`, com repositório, validação e `Clock` simulados: totais iguais à soma dos itens com centavos exatos, `quantidadeDias`, lista vazia com zeros, `historicoVazio` verdadeiro e falso, situação `SOBRA`, `FALTA`, `EXATO` e nula, `hoje` do fuso do restaurante perto da meia-noite, e data inválida sem nenhuma chamada ao repositório, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/HistoricoServiceTest.java`
- [X] T011 [P] [US1] Teste da consulta com PostgreSQL real: só dias `ENCERRADO`, ordem por `encerrado_em` e desempate por `id`, filtro pela data de início com as duas pontas incluídas, só uma ponta, datas invertidas sem itens, o dia iniciado antes da meia-noite e encerrado depois filtrado pela data de início, somas do Artigo VIII por dia, contagem de lançamentos, dia sem lançamento com zeros, diferença de contado menos esperado e nula sem valor contado, `existeDiaEncerrado` e lançamentos do dia em andamento fora, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/HistoricoRepositoryIT.java`
- [X] T012 [P] [US1] Teste de ponta a ponta de API do `GET /api/v1/dias/encerrados` com a massa do guia rápido: `200` com todos os campos do contrato, valores em texto com duas casas, o exemplo do contrato com `dataInicial=2026-11-29&dataFinal=2026-11-30`, sem parâmetros com todos os dias e os campos da HU-002 iguais, histórico vazio, período sem dias, datas invertidas, uma ponta só, parâmetro vazio, parâmetro desconhecido ignorado, `400` com as mensagens fixas de `dataInicial` e de `dataFinal` e a ordem entre elas, nunca `500`, e `hoje` com o relógio fixado, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/HistoricoControllerIT.java`
- [X] T013 [P] [US1] Teste de ponta a ponta de API da coerência: registra lançamentos pelas rotas das HU-003 e HU-005, encerra pela HU-008 com sobra, falta e exato, e confere que entradas, despesas, sangrias e resultado de cada item são iguais aos do `GET /api/v1/dias/{diaId}/resumo` da HU-006, que a diferença é contado menos esperado, que os totais são a soma dos itens, que 400 dias com valores de R$ 99.999,99 somam sem perda de precisão e que o dia recém-encerrado aparece no topo, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/HistoricoCoerenciaIT.java`
- [X] T014 [P] [US1] [condicionado HU-007] Teste de ponta a ponta de API do estorno: dia encerrado com venda estornada antes do encerramento, filtrado, com a estornada fora de `totalEntradas` do item e dos totais e dentro de `totalLancamentos`, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/HistoricoEstornoIT.java`
- [X] T015 [P] [US1] Teste de regressão do instante único: listagem disparada durante um fechamento devolve `historicoVazio`, itens e totais todos de antes ou todos de depois, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/HistoricoConcorrenciaIT.java`
- [X] T016 [P] [US1] Teste de ponta a ponta de API de somente leitura: `POST`, `PUT`, `PATCH` e `DELETE` em `/api/v1/dias/encerrados` respondem erro, nunca `2xx`, e nenhum dia nem lançamento muda; a listagem não muda nada, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/HistoricoSomenteLeituraIT.java`
- [X] T017 [P] [US1] Teste Vitest de `diaService.listarEncerrados`: sem argumento sem parâmetros, só as datas preenchidas viram parâmetros, status preservado na falha, em `bendito-delivary-app/tests/unit/diaServiceHistorico.test.js`
- [X] T018 [P] [US1] Teste Vitest de `EtiquetaDiferenca`: `Sobra de R$ 5,00`, `Falta de R$ 3,00` sem o sinal, `Exato` e `Sem conferência`, com o NBSP da moeda normalizado, em `bendito-delivary-app/tests/unit/EtiquetaDiferenca.test.jsx`
- [X] T019 [P] [US1] Teste Vitest da `HistoricoPage` com o serviço simulado: pedido ao montar sem filtro, colunas e linha montadas por troca de texto (`30/11/2026`, `08:15`, `23:48`, fechamento depois da meia-noite só com a hora), `Lançamentos`, valores negativos `-R$ 50,00`, `Totais de todo o histórico` com os cinco rótulos, `O histórico ainda está vazio.`, `Não há dias encerrados no período escolhido.`, `Carregando o histórico.` com `role="status"` sem zeros, falha com `role="alert"`, sem lista nem totais e sem mover o foco, `Tentar de novo` desabilitado durante o pedido e reabilitado na falha, `400` tratado como falha, resposta antiga descartada, nenhuma ação de lançar, alterar, estornar, cancelar ou reabrir, e nenhum texto com travessão, em `bendito-delivary-app/tests/unit/HistoricoLista.test.jsx`
- [X] T020 [P] [US1] Teste Playwright em computador da lista: cenários 1 a 6 e 13 do guia rápido, incluindo a volta à aba depois de um encerramento, em `bendito-delivary-app/tests/e2e/historico-lista-desktop.spec.js`
- [X] T021 [P] [US1] Teste Playwright em largura de celular da lista: mesmos cenários e o cenário 14, com a tabela rolando dentro do cartão e sem rolagem horizontal da página, em `bendito-delivary-app/tests/e2e/historico-lista-mobile.spec.js`

### Implementação da História 1

- [X] T022 [P] [US1] Criar `EtiquetaDiferenca`, que mostra o texto pela `situacao` e o valor sem sinal, com classe visual por situação, em `bendito-delivary-app/src/components/EtiquetaDiferenca.jsx`, dependente de T008
- [X] T023 [P] [US1] Criar `TotaisPeriodo`, com o título recebido e `Dias`, `Entradas`, `Despesas`, `Sangrias` e `Resultado` formatados do texto decimal, em `bendito-delivary-app/src/components/TotaisPeriodo.jsx`, dependente de T008
- [X] T024 [US1] Criar `TabelaHistorico`, com o título `Dias encerrados`, as colunas da spec, datas e horas por troca de texto e a tabela em contêiner com rolagem própria, em `bendito-delivary-app/src/components/TabelaHistorico.jsx`, dependente de T022
- [X] T025 [US1] Reescrever a `HistoricoPage` da HU-002: pedir a lista ao ser exibida, numerar os pedidos e aplicar só o mais recente, mostrar carregamento, falha com `Tentar de novo` (repete o último pedido, desabilitado enquanto ele está em andamento), as duas mensagens de vazio por `historicoVazio`, os totais com `Totais de todo o histórico` e a tabela, sem ação de escrita, em `bendito-delivary-app/src/pages/HistoricoPage.jsx`, dependente de T008, T023 e T024
- [X] T026 [US1] Ajustar os testes da HU-002 que a nova tela e a nova resposta quebram: `HistoricoPage.test.jsx` (linha sem sangrias, fechamento em `hh:mm`, `Lançamentos`, carregamento antes da lista e serviço simulado com o novo corpo), `historico-desktop.spec.js` e `historico-mobile.spec.js` (mesmas mudanças), `diaService.test.js` se conferir a chamada de `listarEncerrados`, e conferir que `DiaHistoricoIT.java` (HU-002) e `ResumoDiaHistoricoCoerenciaIT.java` (HU-006) chamam a rota sem parâmetros e continuam passando, em `bendito-delivary-app/tests/unit/HistoricoPage.test.jsx`, `bendito-delivary-app/tests/e2e/historico-desktop.spec.js`, `bendito-delivary-app/tests/e2e/historico-mobile.spec.js`, `bendito-delivary-app/tests/unit/diaService.test.js` `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/DiaHistoricoIT.java` e, se cobrir a listagem removida em T007, `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/DiaServiceTest.java`, dependente de T007 e T025. Entra no primeiro pedido de merge

**Checkpoint**: o histórico completo, sem filtro, funciona de ponta a ponta.

---

## Fase 3: História 2, filtrar por período (Prioridade: P1)

**Meta**: filtro `De` e `Até` pela data de início, `Limpar filtro` e os totais do período escolhido.

**Teste independente**: filtrar um período, conferir lista e totais, e limpar.

### Testes da História 2 (obrigatórios)

- [X] T027 [P] [US2] Teste Vitest do filtro: cada mudança de `De` ou `Até` pede a lista só com as datas preenchidas, `Totais do período escolhido` com alguma data, `Limpar filtro` só com data preenchida e que esvazia as duas, datas invertidas mostrando a mensagem de período sem dias, filtro mantido na falha e em `Tentar de novo`, e filtro descartado ao desmontar a página, em `bendito-delivary-app/tests/unit/HistoricoFiltro.test.jsx`
- [X] T028 [P] [US2] Teste Playwright em computador do filtro: cenários 7 a 10 e 12 do guia rápido, em `bendito-delivary-app/tests/e2e/historico-filtro-desktop.spec.js`
- [X] T029 [P] [US2] Teste Playwright em largura de celular do filtro: mesmos cenários, com os campos de data cabendo na tela, em `bendito-delivary-app/tests/e2e/historico-filtro-mobile.spec.js`

### Implementação da História 2

- [X] T030 [US2] Criar `FiltroPeriodo`, com os campos de data `De` e `Até` (rótulos associados) e `Limpar filtro` só quando alguma data está preenchida, em `bendito-delivary-app/src/components/FiltroPeriodo.jsx`, dependente de T008
- [X] T031 [US2] Ligar o filtro na `HistoricoPage`: estado das datas, pedido a cada mudança, título dos totais pela presença de data, filtro mantido em `Tentar de novo`, em `bendito-delivary-app/src/pages/HistoricoPage.jsx`, dependente de T025 e T030

**Checkpoint**: primeiro pedido de merge completo (T001 a T031 e, se a HU-007 já estiver mesclada, T014).

---

## Fase 4: História 3, atalhos de período (Prioridade: P2)

**Meta**: `Últimos 7 dias`, `Este mês` e `Tudo`, a partir do `hoje` do servidor.

**Teste independente**: com o relógio do servidor fixado, escolher cada atalho e conferir as datas, a lista e os totais.

### Testes da História 3 (obrigatórios)

- [X] T032 [P] [US3] Teste Vitest das funções de período: `ultimos7Dias` e `esteMes` sobre texto `AAAA-MM-DD`, com virada de mês, de ano, fevereiro de ano bissexto e não bissexto, sem depender do fuso do dispositivo (rodar com `TZ` diferente), em `bendito-delivary-app/tests/unit/periodo.test.js`
- [X] T033 [P] [US3] Teste Vitest dos atalhos na `HistoricoPage`: cada atalho preenche as datas e pede a lista, `Tudo` esvazia, `Últimos 7 dias` e `Este mês` desabilitados antes da primeira resposta e depois de a primeira falhar, `Tudo` sempre habilitado, e o `hoje` usado é o da resposta mais recente, em `bendito-delivary-app/tests/unit/HistoricoAtalhos.test.jsx`
- [X] T034 [P] [US3] Teste Playwright em computador dos atalhos: cenários 16 e 17 do guia rápido, com o navegador em outra data e fuso, em `bendito-delivary-app/tests/e2e/historico-atalhos-desktop.spec.js`
- [X] T035 [P] [US3] Teste Playwright em largura de celular dos atalhos: mesmos cenários, com os botões de atalho cabendo na tela, em `bendito-delivary-app/tests/e2e/historico-atalhos-mobile.spec.js`

### Implementação da História 3

- [X] T036 [P] [US3] Criar `ultimos7Dias(hoje)` e `esteMes(hoje)`, com aritmética de calendário sobre o texto `AAAA-MM-DD` (por exemplo `Date.UTC`), devolvendo `{ dataInicial, dataFinal }`, em `bendito-delivary-app/src/utils/periodo.js`
- [X] T037 [US3] Acrescentar os atalhos `Últimos 7 dias`, `Este mês` e `Tudo` ao `FiltroPeriodo` e guardar `hoje` da resposta mais recente na `HistoricoPage`, com os dois primeiros desabilitados sem `hoje`, em `bendito-delivary-app/src/components/FiltroPeriodo.jsx` e `bendito-delivary-app/src/pages/HistoricoPage.jsx`, dependente de T031 e T036

**Checkpoint**: segundo pedido de merge completo (T032 a T037).

---

## Fase 5: História 4, abrir o detalhe (Prioridade: P2) [condicionado HU-010]

**Meta**: `Ver detalhes` abre o detalhe da HU-010 por cima do histórico, sem desfazer filtro, lista e rolagem. Executada no pedido de merge da HU-010, que cita estas tarefas por referência.

- [X] T038 [P] [US4] [condicionado HU-010] Teste Vitest: `Ver detalhes` em cada linha, abertura do detalhe com o `id` da linha, filtro e lista mantidos com o detalhe aberto e a `HistoricoPage` sem novo pedido nem desmontagem, em `bendito-delivary-app/tests/unit/HistoricoDetalhe.test.jsx`
- [X] T039 [P] [US4] [condicionado HU-010] Testes Playwright em computador e em largura de celular do cenário 18 do guia rápido, em `bendito-delivary-app/tests/e2e/historico-detalhe-desktop.spec.js` e `bendito-delivary-app/tests/e2e/historico-detalhe-mobile.spec.js`
- [X] T040 [US4] [condicionado HU-010] Acrescentar `Ver detalhes` a cada linha da `TabelaHistorico` e, na `HistoricoPage`, o estado do dia aberto e a exibição da `DetalheFechamento` da HU-010 por cima, sem desmontar a página, recebendo dele o aviso de fechar, em `bendito-delivary-app/src/components/TabelaHistorico.jsx` e `bendito-delivary-app/src/pages/HistoricoPage.jsx`, dependente de T031 (e de T037 só se o segundo pedido já tiver sido mesclado, porque os dois mexem na `HistoricoPage`)

---

## Fase 6: Acabamento

- [X] T041 Executar os cenários do guia rápido de cada pedido de merge (primeiro: 1 a 14, e 15 se a HU-007 já estiver mesclada; segundo: 16 e 17; HU-010: 18) conferir a ausência de emoji, travessão e código de história nos textos da tela, e rodar sem mudança os testes do protótipo `prototipo/tests/e2e/fechamento-e-historico.spec.js`, em `specs/009-historico-de-dias-encerrados/quickstart.md` (cenários 1 a 17 cobertos pelos E2E do app nos dois projetos e pelos IT da API, protótipo 54/54 sem mudança, textos sem emoji, travessão ou código de história; o cenário 18 roda no pedido de merge da HU-010)
- [X] T042 Propor a entrada do `CHANGELOG.md` (MINOR, aditiva) para o responsável, em `bendito-delivary-api/CHANGELOG.md` e `bendito-delivary-app/CHANGELOG.md` (api #31, app #17)

---

## Dependências e ordem de execução

- **Preparação (T001 a T008)**: bloqueia tudo. T004 depende de T003; T005 de T001; T006 de T002, T004 e T005; T007 de T006.
- **História 1 (T009 a T025)**: depende da Preparação. Testes antes da implementação. T024 depende de T022; T025 de T008, T023 e T024.
- **História 2 (T027 a T031)**: depende da História 1 (T025). Entra no mesmo pedido de merge.
- **T026**: ajuste dos testes da HU-002, depende de T007 e T025, primeiro pedido de merge.
- **História 3 (T032 a T037)**: depende da História 2 (T031). Segundo pedido de merge.
- **História 4 (T038, T039, T040)**: depende da História 2 (T031) e da HU-010, não dos atalhos. Pedido de merge da HU-010.
- **T014**: depende da HU-007. Primeiro pedido de merge se a HU-007 já estiver mesclada, senão o da HU-007.
- **Acabamento (T041, T042)**: ao fim de cada pedido.

## Oportunidades de paralelismo

- T001, T002, T003 e T008 em paralelo.
- T009 a T021 em paralelo, cada um em arquivo próprio.
- T022 e T023 em paralelo.
- T032 a T036 em paralelo.

## Entrega incremental

1. Primeiro pedido de merge: T001 a T031 (T014 só se a HU-007 já estiver mesclada). Executa os cenários 1 a 14 (e 15). O histórico completo com filtro funciona sozinho.
2. Segundo pedido de merge: T032 a T037. Executa os cenários 16 e 17.
3. Pedido de merge da HU-010: T038, T039 e T040. Executa o cenário 18.
