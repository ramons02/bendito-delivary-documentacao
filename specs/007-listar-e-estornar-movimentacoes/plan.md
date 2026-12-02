# Plano de Implementação: Listar e estornar movimentações

**Identificador da funcionalidade**: `007-listar-e-estornar-movimentacoes` | **Ramo de trabalho**: `docs/hu-007-listar-e-estornar-movimentacoes` | **Data**: 2026-12-01 | **Spec**: [spec.md](./spec.md)
**Entrada**: Especificação da funcionalidade em `/specs/007-listar-e-estornar-movimentacoes/spec.md`

## Resumo

Esta funcionalidade entrega a listagem das movimentações do dia e o estorno. O servidor ganha a coluna `estornado_em` do lançamento (migration V8), a leitura `GET /api/v1/dias/{diaId}/lancamentos`, que devolve o estado do dia e todas as movimentações, da mais recente para a mais antiga, e a ação `POST /api/v1/dias/{diaId}/lancamentos/{lancamentoId}/estorno`, que grava a data e a hora do estorno sob a guarda de dia encerrado da HU-002. As somas do resumo da HU-006 e do histórico da HU-002 passam a excluir os estornados. A tela mostra a listagem com os campos da HU, o recebido e o troco das vendas em dinheiro com troco, a marcação e a data e a hora do estorno, e oferece o estorno com confirmação na própria linha, pedindo de novo a listagem e o resumo depois dele. Os testes que a HU-002 e a HU-006 deixaram condicionados ao estorno são executados aqui, por referência.

## Contexto Técnico

- **Linguagem e versão**: Java 25 no back-end, JavaScript com React 19 no front-end.
- **Dependências principais**: Spring Boot 4.1 com `JdbcTemplate` e SQL explícito no back-end, sem Spring Data JPA. React com Vite no front-end.
- **Armazenamento**: PostgreSQL na aplicação final. O `localStorage` fica restrito ao protótipo.
- **Testes**: JUnit 5 com Mockito para o serviço e a conferência de formato, Testcontainers com PostgreSQL real para a listagem, o estorno e a concorrência, Vitest para o serviço de API e os componentes, Playwright para tela em computador e em largura de celular.
- **Plataforma alvo**: aplicação web responsiva, usada no balcão em computador, tablet e celular.
- **Tipo de projeto**: aplicação web com back-end e front-end separados, nos repositórios `bendito-delivary-api` e `bendito-delivary-app`.
- **Metas de desempenho**: a listagem e o painel devem ser percebidos como atualizados na hora depois de cada ação. Sem meta numérica; a leitura por dia usa o índice da V7.
- **Restrições**: nenhum lançamento é alterado além de `estornado_em` nem excluído; o estorno só no dia em andamento, sob a trava do dia; os identificadores do caminho como texto com o formato da HU-006; leitura do estado e das linhas no mesmo instante; datas e horas na tela sem fuso do dispositivo; sem atualização periódica; falha de leitura nunca vira lista vazia na tela; a proteção das rotas por sessão depende da HU-013.
- **Escala e âmbito**: um único caixa, um único restaurante e um único perfil de administrador.

## Verificação da Constituição

*Portão: precisa passar antes da pesquisa da Fase 0 e ser reconferido depois do desenho da Fase 1.*

Conferido contra `.specify/memory/constitution.md`.

- [x] Sem rastro de IA em commits, pedidos de merge, ramos, tags, comentários e documentos (Artigos IV e X)
- [x] Trabalho em ramo próprio a partir de `dev`, entregue por pedido de merge mesclado só pelo responsável (Artigo X)
- [x] Back-end Java 25 com Spring Boot 4.1 na arquitetura `core/` mais `business/` da skill `java-arquitetura`, com SOLID e sem JPA (Artigos VI e XII)
- [x] Plano de testes: unitários, regressão, ponta a ponta de API com PostgreSQL real e Playwright de tela em computador e em largura de celular, com Vitest no front-end (Artigo XI)
- [x] Regras financeiras respeitadas: movimentação estornada fora de todos os totais e visível na listagem, estorno com data e hora, dia encerrado sem alteração (Artigo VIII)
- [x] Texto da interface sem emoji, sem travessão e sem código de história, com alvos de toque grandes (Artigos III, IV e VII)
- [x] Artefatos alinhados: constituição, história, protótipo e código. O texto do estorno no protótipo foi alinhado à data e à hora por decisão do responsável em 01/12/2026, e o protótipo ganhou um teste da ordem da listagem (Artigo IX)
- [x] Sem exclusão física nem lógica: o estorno grava uma coluna e nada é removido (Artigo XII)
- [x] Impacto de versão avaliado e entrada prevista no `CHANGELOG.md` (Artigo X): proposta de MINOR, porque as rotas são novas e a resposta de registro só ganha dois campos. A decisão da versão é do responsável

Observação sobre a base: o ramo parte da `dev`, que já traz as especificações 001 a 006. A implementação da HU-007 depende da HU-001 a HU-006 implementadas, porque altera a consulta do resumo e a tela do painel.

Observação sobre a migration: a V7 é da HU-006, então a coluna entra pela `V8__adiciona_estornado_em_ao_lancamento`, nula, sem alterar dados. Se a ordem de implementação mudar, ela recebe o número seguinte livre na hora.

Observação sobre os identificadores e o `core/`: a conferência de formato do `diaId` do `ResumoDiaService` (HU-006, T005 dela) é extraída para `IdRotaFormato`, em `business/dia`, sem mudar o comportamento do resumo, e usada no `diaId` e no `lancamentoId` das duas rotas novas. A rota de registro das HU-003 e HU-005 continua com a interpretação da HU-002. Nenhuma alteração no `core/` é necessária. São duas mensagens fixas novas, `Movimentação não encontrada.` e `Esta movimentação já foi estornada.`, na constante `MensagensLancamento`.

Observação sobre as transações: `LancamentoService.listar` e `LancamentoService.estornar` são os pontos de entrada chamados pelo controlador, e cada um abre a própria transação, para valer pelo proxy do Spring. A listagem usa transação somente de leitura com `REPEATABLE_READ` e o `buscarPorId` sem trava da HU-002. O estorno usa a guarda `DiaLancamentoGuard`, que trava a linha do dia (`SELECT ... FOR UPDATE`) na mesma transação da gravação, e a gravação só muda a linha se `estornado_em` ainda for nulo.

Observação sobre as tarefas condicionadas das specs vizinhas: esta história executa, no segundo pedido de merge e por referência, sem duplicá-las, as tarefas que a HU-002 e a HU-006 deixaram marcadas `[condicionado HU-007]`. Da HU-006: T016 (`ResumoDiaEstornoIT`), T030 (pedir o resumo depois do estorno), as partes de estorno de T023, T024 e T025 e o cenário 13 do guia rápido dela, além de acrescentar `estornado_em IS NULL` à consulta do `ResumoDiaRepositoryImpl`. Da HU-002: a integração da guarda ao estorno em T034, as partes condicionadas de T014, T015, T027, T029 e T037, os passos condicionados dos cenários 3, 7 e 9 do guia rápido dela e a exclusão dos estornados nos totais do `DiaRepositoryImpl` (T006 dela). As passagens dessas duas specs que diziam "a HU-007, que ainda não tem spec" foram ajustadas para apontar as tarefas desta.

Observação sobre as specs vizinhas no primeiro pedido: a tela do dia passa a pedir a listagem, então os testes que montam a `DiaPage` ganham o simulado do `lancamentoService.listar`, sem mudar o que verificam. São os testes listados na observação do plano da HU-006 sobre as specs vizinhas (HU-001 a HU-005) e os da própria HU-006 que montam a tela do dia (`PainelResumoAtualizacao.test.jsx` e os `painel-*.spec.js`). Nos Vitest o simulado é mock de módulo; nos Playwright, interceptação de rota (`page.route` em `GET /api/v1/dias/*/lancamentos`) ou a API real. O estado vazio da listagem, que a HU-001 mostrava a partir de `totalLancamentos`, passa a vir da listagem, e o `DiaPage.test.jsx` da HU-001 (T020 dela) ganha o simulado da lista vazia. Os testes que conferem a venda e a saída no topo da listagem (HU-003 T021 e HU-005 T020) só ficam executáveis com esta história, e a parte de listagem de HU-003 T024 e HU-005 T023 é executada aqui. O `LancamentoDTO` ganha `estornado` e `estornadoEm`, então os testes de ponta a ponta das HU-003, HU-004 e HU-005 que conferem o corpo completo da resposta de registro (`LancamentoControllerIT`, `LancamentoClassificacaoIT`, `LancamentoPersistenciaIT`, `LancamentoTrocoControllerIT`, `LancamentoTrocoGravacaoIT` e `LancamentoSaidaControllerIT`) passam a aceitar `estornado` `false` e `estornadoEm` `null`. Os guias rápidos das specs 003, 004 e 005 não listam todos os campos da resposta e não mudam.

Observação sobre a recarga do dia atual: o painel da HU-006 (T028 dela) e a listagem reagem à mesma troca de dia. A tela faz uma única recarga do dia atual por falha e, depois dela, pede o resumo e a listagem do dia novo. A recarga na recusa de lançamento continua sendo a da HU-003 (T037) e da HU-005 (T044).

Observação sobre a aba de vendas do dia: como na HU-006, a navegação de topo; sair para Pedidos e voltar conta como volta, e trocar entre venda e saída dentro da tela não conta.

Observação sobre pedidos: a venda de um pedido (HU-015) aparece na listagem como as demais. O cancelamento de pedido e o cancelamento do pedido quando a venda dele é estornada pela listagem (Artigo VIII) são da HU-017. Ela deriva o cancelado do `estornado_em` da venda ligada e cancela chamando este `estornar`, que não muda; o painel e a listagem refletem o cancelamento ao voltar à aba de vendas do dia (spec 017).

Observação sobre a entrega: o primeiro pedido de merge leva a Preparação e a História 1, com a coluna, a listagem e a tela da listagem, e executa os cenários 1 a 8 do guia rápido. O segundo leva a História 2, com a rota e a tela do estorno, a exclusão dos estornados nos totais e as tarefas condicionadas das HU-002 e HU-006, e executa os cenários 9 a 16 e o cenário 13 da HU-006. No primeiro pedido nenhuma rota grava `estornado_em`, então os totais continuam certos sem o filtro; os testes da listagem que precisam de uma movimentação estornada a gravam direto no banco.

Observação sobre o protótipo: o `ListaMovimentos.jsx` já traz a ordem, os campos, o recebido e o troco, a etiqueta e o destaque da estornada, a confirmação na própria linha e a mensagem de dia vazio, e os testes `caixa-do-dia.spec.js`, `pedidos.spec.js` e `fechamento-e-historico.spec.js` já cobrem o estorno. Ele mostrava `Estornada às hh:mm`, só com a hora, e a HU e o Artigo VIII pedem data e hora na listagem; o protótipo foi alinhado por decisão do responsável em 01/12/2026 e mostra `Estornada em dd/mm/aaaa às hh:mm`, coberto pelos testes de estorno de `caixa-do-dia.spec.js`, `pedidos.spec.js` e `fechamento-e-historico.spec.js`. Foi acrescentado ao `caixa-do-dia.spec.js` um teste da ordem da listagem, da mais recente para a mais antiga, com venda e saída distinguíveis (conferido: `npm run test:e2e` passa, 220 testes, e 4 ficam ignorados por falta de `PROTOTIPO_SENHA`, como já era). O protótipo também usa `toLocaleTimeString` (relógio e fuso do navegador) e diverge do recorte de texto da produção só por ser simulado. O carregamento e a falha da listagem não existem no protótipo, porque os dados são locais; são próprios da tela de produção.

## Estrutura do Projeto

### Documentação desta funcionalidade

```text
specs/007-listar-e-estornar-movimentacoes/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── api-movimentacoes-e-estorno.md
├── checklists/
│   └── requirements.md
├── spec.md
└── tasks.md
```

### Código-fonte de destino

O back-end e o front-end vivem em repositórios próprios. O desenho abaixo é o alvo da implementação, conforme a arquitetura da constituição.

```text
bendito-delivary-api/
├── src/main/java/br/com/beneditofogao/
│   ├── core/
│   └── business/
│       ├── dia/
│       │   ├── IdRotaFormato.java (novo, extraído do ResumoDiaService)
│       │   ├── ResumoDiaService.java (alterado: usa IdRotaFormato)
│       │   ├── ResumoDiaRepositoryImpl.java (alterado: estornado_em IS NULL)
│       │   └── DiaRepositoryImpl.java (alterado: estornado_em IS NULL nos totais do histórico)
│       └── lancamento/
│           ├── LancamentoModel.java (alterado: estornadoEm)
│           ├── LancamentoDTO.java (alterado: estornado e estornadoEm)
│           ├── LancamentoMapper.java (alterado)
│           ├── MovimentacoesDiaDTO.java (novo)
│           ├── ILancamentoRepository.java (alterado: listarPorDia, buscarPorIdNoDia, marcarEstornado)
│           ├── LancamentoRepositoryImpl.java (alterado)
│           ├── ILancamentoService.java (alterado: listar e estornar)
│           ├── LancamentoService.java (alterado)
│           ├── MensagensLancamento.java (alterado: duas mensagens novas)
│           └── LancamentoController.java (alterado: GET da listagem e POST do estorno)
├── src/main/resources/db/migration/
│   └── V8__adiciona_estornado_em_ao_lancamento.sql (desta história)
└── src/test/java/br/com/beneditofogao/business/
    ├── dia/
    │   └── IdRotaFormatoTest.java
    └── lancamento/
        ├── LancamentoListagemServiceTest.java
        ├── LancamentoListagemIT.java
        ├── LancamentoEstornoServiceTest.java
        ├── MensagensLancamentoEstornoTest.java
        ├── LancamentoEstornoIT.java
        └── LancamentoEstornoConcorrenciaIT.java

bendito-delivary-app/
├── src/
│   ├── constants/
│   │   └── movimentacoes.js
│   ├── components/
│   │   └── ListaMovimentos.jsx
│   ├── pages/
│   │   └── DiaPage.jsx (alterado: listagem e estorno)
│   └── services/
│       └── lancamentoService.js (alterado: listar e estornar)
└── tests/
    ├── unit/
    │   ├── lancamentoServiceListar.test.js
    │   ├── ListaMovimentos.test.jsx
    │   ├── ListaMovimentosAtualizacao.test.jsx
    │   ├── lancamentoServiceEstornar.test.js
    │   └── ListaMovimentosEstorno.test.jsx
    └── e2e/
        ├── movimentacoes-desktop.spec.js
        ├── movimentacoes-mobile.spec.js
        ├── estorno-desktop.spec.js
        └── estorno-mobile.spec.js
```

Testes das specs vizinhas executados por referência no segundo pedido: `ResumoDiaEstornoIT.java` (HU-006 T016), `PainelResumoAtualizacao.test.jsx`, `painel-atualizacao-desktop.spec.js` e `painel-atualizacao-mobile.spec.js` (partes de estorno de HU-006 T023 a T025), e `DiaValidationTest.java`, `DiaControllerIT.java`, `DiaLancamentoGuardTest.java`, `DiaImutabilidadeIT.java` e `DiaHistoricoIT.java` (partes condicionadas de HU-002 T014, T015, T027, T029 e T037).

No repositório de documentação, o teste do protótipo acrescentado é o de `prototipo/tests/e2e/caixa-do-dia.spec.js`, e os conferidos são `caixa-do-dia.spec.js`, `pedidos.spec.js`, `fechamento-e-historico.spec.js` e `redacao.spec.js`.

**Decisão de estrutura**: a listagem e o estorno entram no módulo `lancamento` do `business/`, no recurso de lançamentos que já tem o registro. Não há módulo novo. O `LancamentoController` continua sem herdar do `GenericController`, sem rota de alteração nem de exclusão; ganha só o `GET` da listagem e o `POST` do estorno. No front-end, a listagem é o `ListaMovimentos`, como no protótipo, dentro da tela do dia.

**Validação e erros**: o formato dos identificadores é conferido por `IdRotaFormato`; dia inexistente lança `EntidadeNaoEncontradaException` com a mensagem da HU-002; lançamento inexistente, `EntidadeNaoEncontradaException` com `Movimentação não encontrada.`; dia encerrado, a `BusinessException` da guarda da HU-002; já estornado, `BusinessException` com `Esta movimentação já foi estornada.`. Todas no formato `ApiResponse` do `GlobalExceptionHandler` real. As rotas não recebem corpo, então não há `400`.

**Ordem no serviço do estorno**: conferir o formato do `diaId` e ler o dia; chamar a guarda, que trava o dia e confere o dia em andamento; conferir o formato do `lancamentoId` e ler o lançamento naquele dia; conferir que não está estornado; gravar `estornado_em` com o `Clock` do restaurante; devolver o DTO.

## Fronteiras com outras histórias

| História | O que entrega | O que fica de fora desta |
|---|---|---|
| HU-007 (esta) | Coluna do estorno, listagem, estorno, exclusão dos estornados nos totais, tela da listagem e do estorno | O registro, o painel, o fechamento |
| HU-001 | Dia em andamento, tela do dia, `totalLancamentos` | A listagem, que substitui o estado vazio por contagem |
| HU-002 | Guarda de dia encerrado, mensagens de dia, histórico | A integração da guarda ao estorno e o filtro dos estornados, executados aqui |
| HU-003, HU-004 e HU-005 | Venda, recebido e troco, saída, `LancamentoDTO` | A leitura e o estorno |
| HU-006 | Resumo, painel, formato do identificador, índice V7 | O filtro dos estornados e o pedido do resumo depois do estorno, executados aqui |
| HU-008 | Fechamento | Nada muda: o resumo já exclui os estornados |
| HU-010 e HU-011 | Detalhe e exportação do dia encerrado, com a data e a hora do estorno | Podem pedir a listagem de um dia encerrado |
| HU-013 | Login e sessão do administrador | A proteção das rotas, registrada como dependência |
| HU-015 e HU-017 | Pedido e cancelamento de pedido | O cancelamento do pedido ao estornar a venda dele |

## Rastreamento de Complexidade

Sem violações que precisem de justificativa. O desenho segue o padrão modular da constituição, reaproveita a guarda, as mensagens de dia, o formato de erro e a conferência de identificador das histórias anteriores, e acrescenta uma coluna e duas rotas.
