# Plano de Implementação: Painel de resumo do dia

**Identificador da funcionalidade**: `006-painel-resumo-do-dia` | **Ramo de trabalho**: `docs/hu-006-painel-resumo-do-dia` | **Data**: 2026-12-01 | **Spec**: [spec.md](./spec.md)
**Entrada**: Especificação da funcionalidade em `/specs/006-painel-resumo-do-dia/spec.md`

## Resumo

Esta funcionalidade entrega o painel de resumo do dia. O servidor calcula os totais de um dia, conforme o Artigo VIII, em uma única consulta agregada sobre os lançamentos, e os devolve em `GET /api/v1/dias/{diaId}/resumo`, uma rota somente leitura do recurso do dia que funciona para o dia em andamento e para o encerrado. O resumo traz dinheiro em gaveta, recebimentos digitais com o total de cada forma, total de entradas, despesas, sangrias, resultado, o início do dia e dois indicadores de saldo negativo. A tela pede o resumo ao abrir o dia e depois de cada venda, saída ou estorno, descarta respostas antigas, avisa quando não consegue atualizar sem mostrar zeros falsos e destaca o dinheiro em gaveta e o resultado negativos sem bloquear nenhum lançamento. O troco que estava na gaveta não entra no painel, só no fechamento, e o valor recebido e o troco das vendas nunca entram em nenhum total. O registro da venda é da HU-003, o troco da HU-004, a saída da HU-005, a listagem e o estorno da HU-007 e o fechamento da HU-008.

## Contexto Técnico

- **Linguagem e versão**: Java 25 no back-end, JavaScript com React 19 no front-end.
- **Dependências principais**: Spring Boot 4.1 com `JdbcTemplate` e SQL explícito no back-end, sem Spring Data JPA. React com Vite no front-end.
- **Armazenamento**: PostgreSQL na aplicação final. O `localStorage` fica restrito ao protótipo.
- **Testes**: JUnit 5 com Mockito para o serviço, Testcontainers com PostgreSQL real para a consulta e a ponta a ponta de API, Vitest para funções e componentes do front-end, Playwright para tela em computador e em largura de celular.
- **Plataforma alvo**: aplicação web responsiva, usada no balcão em computador, tablet e celular.
- **Tipo de projeto**: aplicação web com back-end e front-end separados, nos repositórios `bendito-delivary-api` e `bendito-delivary-app`.
- **Metas de desempenho**: a atualização do painel deve ser percebida como imediata depois de cada lançamento. Não há meta numérica específica, e o índice por dia mantém a leitura rápida conforme o histórico cresce.
- **Restrições**: rota somente leitura; todos os valores de um resumo vêm de uma única consulta, do mesmo instante; valores decimais exatos devolvidos como texto com duas casas; o troco inicial, o valor recebido e o troco da venda fora dos totais; sem atualização periódica; falha de leitura nunca vira zero na tela; a proteção da rota por sessão de administrador depende da HU-013.
- **Escala e âmbito**: um único caixa, um único restaurante e um único perfil de administrador.

## Verificação da Constituição

*Portão: precisa passar antes da pesquisa da Fase 0 e ser reconferido depois do desenho da Fase 1.*

Conferido contra `.specify/memory/constitution.md`.

- [x] Sem rastro de IA em commits, pedidos de merge, ramos, tags, comentários e documentos (Artigos IV e X)
- [x] Trabalho em ramo próprio a partir de `dev`, entregue por pedido de merge mesclado só pelo responsável (Artigo X)
- [x] Back-end Java 25 com Spring Boot 4.1 na arquitetura `core/` mais `business/` da skill `java-arquitetura`, com SOLID e sem JPA (Artigos VI e XII)
- [x] Plano de testes: unitários, regressão, ponta a ponta de API com PostgreSQL real e Playwright de tela em computador e em largura de celular, com Vitest no front-end (Artigo XI)
- [x] Regras financeiras respeitadas: dinheiro em gaveta, recebimentos digitais, total de entradas, despesas, sangrias e resultado como define o Artigo VIII, com a sangria fora do resultado, o troco inicial só no fechamento e o valor recebido e o troco fora dos totais (Artigo VIII)
- [x] Texto da interface sem emoji, sem travessão e sem código de história, com campos de valor e leitura adequados ao celular (Artigos III, IV e VII)
- [x] Artefatos alinhados: constituição, história, protótipo e código. O protótipo foi corrigido nesta especificação, com teste Playwright (Artigo IX)
- [x] Sem exclusão física e sem escrita: a rota só lê, e nenhum lançamento é alterado ou removido (Artigo XII)
- [x] Impacto de versão avaliado e entrada prevista no `CHANGELOG.md` (Artigo X): proposta de MINOR, porque a rota é nova e aditiva e não muda nenhum contrato existente. A decisão da versão é do responsável

Observação sobre a base: o ramo parte da `dev`, que já traz as especificações 001 a 005. A implementação da HU-006 depende da HU-001 a HU-005 implementadas.

Observação sobre a migration: a V4 é da HU-003, a V5 da HU-004 e a V6 da HU-005, então o índice entra pela V7 `cria_indice_de_lancamento_por_dia`. Ela não altera dados nem colunas. A HU-007 acrescenta a coluna `estornado_em` pela V8, depois dela.

Observação sobre os identificadores e o `core/`: `diaId` segue `Long`, o `diaId` do caminho chega como texto de dígitos ASCII `[0-9]+` (sem sinal; `017` aceito e igual a `17`, restrição só desta rota) e é interpretado pelo serviço, e nenhuma alteração no `core/` é necessária. Nenhuma mensagem fixa nova é criada no back-end: a única recusa é a de dia não encontrado da HU-002.

Observação sobre a emenda do Artigo VIII: a regra de que o valor recebido e o troco da venda em dinheiro não entram em nenhum total consta da emenda 1.2.0 da constituição, que está no ramo `docs/emenda-art-viii-dinheiro-recebido` e é mesclada à parte. Esta especificação já a segue, e o texto da emenda coincide com FR-003 e FR-004.

Observação sobre o instante único: as somas saem de uma única instrução SQL, e o dia (estado, data e hora de início) é lido na mesma transação somente de leitura com isolamento `REPEATABLE_READ`, aberta no `obterResumo`, ponto de entrada chamado pelo controlador pelo proxy do Spring. A interpretação do `diaId` e a leitura do dia rodam dentro dessa transação (propagation padrão, nunca `REQUIRES_NEW`), e a leitura do dia usa o `buscarPorId` sem bloqueio da HU-002, nunca a variante com `SELECT ... FOR UPDATE`, recusada em transação somente de leitura. Sem isso, duas instruções em `READ_COMMITTED` poderiam ver estados diferentes.

Observação sobre as specs vizinhas: a tela do dia passa a pedir o resumo, então os testes das HU-001 a HU-005 que montam a `DiaPage` ganham o simulado do `resumoDiaService` em T022, sem mudar o que verificam: os testes Vitest da tela do dia, do topo e do aviso e os Playwright de dia sem abertura, topo e aviso (HU-001); os testes Vitest da tela do dia e do tratamento de dia encerrado e os Playwright de fechamento e de dia encerrado (HU-002); os Playwright de venda, de troco e de saída (HU-003, HU-004 e HU-005) e os Playwright de persistência de lançamento da HU-001 (arquivos `dia-persistencia*.spec.js`, T017 e T018 dela). Nos Vitest o simulado é mock de módulo; nos Playwright é interceptação de rota (`page.route` em `GET /api/v1/dias/*/resumo`) ou a API real. Os que conferem totais atualizados (HU-003 T021, HU-005 T020 e T028) só passam a ser executáveis com esta história. A recarga do dia atual na recusa de lançamento é da HU-003 (T037) e da HU-005 (T044), e esta história só acrescenta o pedido do resumo do dia novo.

Observação sobre a aba de vendas do dia: é a navegação de topo; sair para Pedidos e voltar conta como volta, e trocar entre venda e saída dentro da tela não conta.

Observação sobre pedidos: a venda de um pedido (HU-015) e o cancelamento de pedido (HU-017) mudam os totais por outro caminho. O painel os reflete porque pede o resumo sempre que a aba de vendas do dia volta a ser exibida, e a aba de pedidos, que não mostra o painel, não chama o resumo (spec 015).

Observação sobre a consulta: o resumo lê só `dia_id`, `tipo`, `valor`, `forma_pagamento`, `categoria` e `origem_recurso` da tabela `lancamento`. Ela não lê `valor_recebido` nem `troco`, o que impede que entrem nos totais.

Observação sobre o estorno: a coluna `estornado_em` é entregue pela HU-007, especificada em `specs/007-listar-e-estornar-movimentacoes` (migration V8). Esta entrega não a referencia, e a HU-007 acrescenta `estornado_em IS NULL` à consulta e o teste correspondente. T016, T030 e as partes condicionadas de T023, T024 e T025 têm dono único: são executadas no pedido de merge da HU-007, que as cita por referência (a T046 só manda a HU-007 referenciá-las, sem duplicá-las).

Observação sobre o histórico: o `GET /api/v1/dias/encerrados` da HU-002 já calcula entradas, despesas, sangrias e resultado dos dias encerrados. Esta história não o altera, e o teste T013 garante que os valores coincidem com os do resumo.

Observação sobre a entrega: o primeiro pedido de merge leva a Preparação e as Histórias 1 e 2, junto dos testes de back-end T009 a T015 (T016 é da HU-007), porque o código que eles cobrem, inclusive os indicadores de saldo negativo e os totais por forma, vem da Preparação. O segundo pedido leva a parte de tela das Histórias 3 e 4. Cada pedido executa só os cenários do guia rápido das histórias que entrega: o primeiro, os cenários 1 a 12; o segundo, 14 a 16; o cenário 13 (estorno) é do pedido da HU-007.

Observação sobre o protótipo: o `Painel.jsx` já traz o destaque do dinheiro em gaveta negativo, o resultado negativo e o detalhe por forma. Nesta especificação o protótipo foi alinhado em três pontos (conferido: `npm ci`, `npm run build` e `npm run test:e2e` passam, 218 testes, e 4 ficam ignorados por falta de `PROTOTIPO_SENHA`, o que já era assim), com teste Playwright em `caixa-do-dia.spec.js`: `calcular` deixou de somar o troco inicial no dinheiro em gaveta, o valor esperado do fechamento passou a vir de `esperadoEmGaveta` em `utils.js`, usado por `Fechamento.jsx` e `dados.js`, e o resultado negativo ganhou o texto de atenção. O protótipo usa `new Date` e `toLocaleString` (relógio e fuso do navegador) e diverge do FR-010 só por ser simulado. O texto de moeda do `Intl.NumberFormat` traz espaço não separável (U+00A0), então as comparações de texto em T018, T019 e T021 normalizam o NBSP ou a formatação é fixada. O protótipo não tem a numeração de pedidos, o carregamento nem a falha ao obter o resumo, porque o cálculo dele é local e síncrono. Isso é próprio da tela de produção, tratada em T021, T027, T028 e T029.

## Estrutura do Projeto

### Documentação desta funcionalidade

```text
specs/006-painel-resumo-do-dia/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── api-resumo-do-dia.md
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
│       └── dia/
│           ├── ResumoDiaDTO.java
│           ├── FormaPagamentoTotalDTO.java
│           ├── ResumoDiaTotais.java
│           ├── IResumoDiaRepository.java
│           ├── ResumoDiaRepositoryImpl.java
│           ├── IResumoDiaService.java
│           ├── ResumoDiaService.java
│           ├── ResumoDiaMapper.java
│           └── DiaController.java (alterado: GET do resumo)
├── src/main/resources/db/migration/
│   └── V7__cria_indice_de_lancamento_por_dia.sql (desta história)
└── src/test/java/br/com/beneditofogao/business/dia/
    ├── ResumoDiaServiceTest.java
    ├── ResumoDiaRepositoryIT.java
    ├── ResumoDiaControllerIT.java
    ├── ResumoDiaTotaisIT.java
    ├── ResumoDiaHistoricoCoerenciaIT.java
    ├── ResumoDiaConcorrenciaIT.java
    ├── ResumoDiaSomenteLeituraIT.java
    └── ResumoDiaEstornoIT.java (condicionado à HU-007)

bendito-delivary-app/
├── src/
│   ├── constants/
│   │   └── painel.js
│   ├── components/
│   │   └── PainelResumo.jsx
│   ├── pages/
│   │   └── DiaPage.jsx (alterado: resumo ao abrir e depois de cada ação)
│   └── services/
│       └── resumoDiaService.js
└── tests/
    ├── unit/
    │   ├── resumoDiaService.test.js
    │   ├── PainelResumo.test.jsx
    │   ├── PainelResumoAtualizacao.test.jsx
    │   ├── PainelResumoAtencao.test.jsx
    │   └── PainelResumoFormas.test.jsx
    └── e2e/
        ├── painel-desktop.spec.js
        ├── painel-mobile.spec.js
        ├── painel-atualizacao-desktop.spec.js
        ├── painel-atualizacao-mobile.spec.js
        ├── painel-atencao-desktop.spec.js
        ├── painel-atencao-mobile.spec.js
        ├── painel-formas-desktop.spec.js
        └── painel-formas-mobile.spec.js
```

No repositório de documentação, os testes do protótipo conferidos em T045 são `prototipo/tests/e2e/caixa-do-dia.spec.js`, `fechamento-e-historico.spec.js` e `redacao.spec.js`.

**Decisão de estrutura**: o resumo entra no módulo `dia` do `business/`, onde vive o recurso do dia e a interpretação do `diaId`, com um repositório próprio para a consulta que soma lançamentos, de modo que o `DiaRepositoryImpl` não passe a conhecer a estrutura dos lançamentos. Não há módulo novo. No front-end, o painel é o `PainelResumo`, como o `Painel` do protótipo, e a tela do dia é a página que já abriga os formulários de venda e de saída.

**Controlador sem endpoints de escrita**: o `DiaController` continua sem herdar do `GenericController` e sem rota de alteração ou exclusão do dia. O resumo é só um `GET` a mais.

**Cálculo**: a consulta devolve somas exatas condicionadas por tipo, forma de pagamento, categoria e origem do recurso. O serviço calcula com decimais exatos o dinheiro em gaveta, os recebimentos digitais, o resultado e os indicadores, e o mapper formata os valores como texto com duas casas.

**Validação e erros**: o `diaId` é interpretado pela validação do módulo `dia`, que lança `EntidadeNaoEncontradaException` com a mensagem fixa da HU-002, devolvida em `404` no formato `ApiResponse`. A rota não recebe corpo, então não tem `400` nem `422`. O `core/` não muda.

**Ordem no serviço**: interpretar o `diaId`, ler o dia, ler as somas, calcular os derivados, montar o DTO. Tudo em transação somente de leitura.

## Fronteiras com outras histórias

| História | O que entrega | O que fica de fora desta |
|---|---|---|
| HU-006 (esta) | Resumo do dia pelo servidor, painel, atualização depois de cada ação, destaques e detalhe por forma | A gravação, a listagem, o estorno e o fechamento |
| HU-001 | Dia em andamento, tabela de lançamentos, tela do dia e aviso de dia anterior | O cálculo dos totais |
| HU-002 | Guarda de dia encerrado, interpretação do `diaId`, mensagem de dia não encontrado e lista de dias encerrados com totais | O resumo por dia |
| HU-003 e HU-004 | Venda, valor recebido e troco | Os totais |
| HU-005 | Saída com categoria e origem do recurso | Os totais |
| HU-007 | Listagem, estorno e a coluna `estornado_em` | O cálculo dos totais, que passa a excluir os estornados |
| HU-008 | Fechamento e valor esperado em gaveta, que soma o troco que estava na gaveta | O painel |
| HU-009 e HU-010 | Histórico e consulta detalhada, que podem pedir o resumo de um dia encerrado | A tela do dia encerrado |
| HU-013 | Login e sessão do administrador | A proteção da rota, registrada como dependência |

## Rastreamento de Complexidade

Sem violações que precisem de justificativa. O desenho segue o padrão modular da constituição na escala de um único caixa e um único administrador, e reaproveita a interpretação do `diaId`, a mensagem de dia não encontrado e o formato de erro das histórias anteriores.
