# Plano de Implementação: Fechar o caixa do dia com conferência cega

**Identificador da funcionalidade**: `008-fechar-caixa-do-dia` | **Ramo de trabalho**: `docs/hu-008-fechar-caixa-do-dia` | **Data**: 2026-12-01 | **Spec**: [spec.md](./spec.md)
**Entrada**: Especificação da funcionalidade em `/specs/008-fechar-caixa-do-dia/spec.md`

## Resumo

Esta funcionalidade entrega o fechamento do caixa com conferência cega. O servidor ganha a rota de leitura `POST /api/v1/dias/atual/conferir`, que recebe o dia exibido, o valor contado e o troco que estava na gaveta, calcula o valor esperado (dinheiro em gaveta do resumo da HU-006 mais o troco) e a diferença, e não grava nada. O encerramento da HU-002, `POST /api/v1/dias/atual/encerrar`, passa a receber também o valor contado, o troco e o valor esperado mostrado, recalcula o esperado na mesma transação que trava e encerra o dia, recusa se o valor mudou e grava no dia encerrado o troco, o esperado, o contado e a diferença. Na tela, o botão `Fechar o caixa do dia` abre a janela de contagem, depois o resultado com sobra, falta ou batimento exato, com `Recontar`, `Cancelar` e `Confirmar fechamento`, como no protótipo validado. A transição do dia, a guarda de escrita e a recusa de dia sem movimentações continuam da HU-002.

## Contexto Técnico

- **Linguagem e versão**: Java 25 no back-end, JavaScript com React 19 no front-end.
- **Dependências principais**: Spring Boot 4.1 com `JdbcTemplate` e SQL explícito no back-end, sem Spring Data JPA. React com Vite no front-end.
- **Armazenamento**: PostgreSQL na aplicação final, com quatro colunas novas na tabela `dia`. O `localStorage` fica restrito ao protótipo.
- **Testes**: JUnit 5 com Mockito para cálculo, validação e serviço, Testcontainers com PostgreSQL real para a ponta a ponta de API, Vitest para funções e componentes do front-end, Playwright para tela em computador e em largura de celular.
- **Plataforma alvo**: aplicação web responsiva, usada no balcão em computador, tablet e celular.
- **Tipo de projeto**: aplicação web com back-end e front-end separados, nos repositórios `bendito-delivary-api` e `bendito-delivary-app`.
- **Metas de desempenho**: a conferência e o encerramento devem ser percebidos como imediatos. Não há meta numérica específica.
- **Restrições**: a conferência é cega (o servidor só devolve o esperado quando recebe o contado) e não grava nada; o esperado é calculado só pelo servidor; o encerramento recalcula o esperado sob a trava do dia e é atômico com a transição da HU-002; valores decimais exatos, como texto com duas casas; o dia em andamento nunca tem valores de conferência; a proteção das rotas depende da HU-013.
- **Escala e âmbito**: um único caixa, um único restaurante e um único perfil de administrador.

## Verificação da Constituição

*Portão: precisa passar antes da pesquisa da Fase 0 e ser reconferido depois do desenho da Fase 1.*

Conferido contra `.specify/memory/constitution.md`.

- [x] Sem rastro de IA em commits, pedidos de merge, ramos, tags, comentários e documentos (Artigos IV e X)
- [x] Trabalho em ramo próprio a partir de `dev`, entregue por pedido de merge mesclado só pelo responsável (Artigo X)
- [x] Back-end Java 25 com Spring Boot 4.1 na arquitetura `core/` mais `business/` da skill `java-arquitetura`, com SOLID e sem JPA (Artigos VI e XII)
- [x] Plano de testes: unitários, regressão, ponta a ponta de API com PostgreSQL real e Playwright de tela em computador e em largura de celular, com Vitest no front-end (Artigo XI)
- [x] Regras financeiras respeitadas: valor esperado é o dinheiro em gaveta mais o troco que estava na gaveta, que vale zero se não informado; quebra é contado menos esperado; conferência cega; dia sem movimentações não fecha; dia encerrado não muda (Artigo VIII)
- [x] Texto da interface sem emoji, sem travessão e sem código de história, com campos de valor de teclado numérico (Artigos III, IV e VII)
- [x] Artefatos alinhados: constituição, história, protótipo e código. O protótipo validado já tem este fluxo e não muda (Artigo IX)
- [x] Sem exclusão física: a conferência só lê, e o encerramento só atualiza o dia em andamento na transição da HU-002 (Artigo XII)
- [x] Migration versionada e revisada no pedido de merge (Artigo XII)
- [x] Impacto de versão avaliado e entrada prevista no `CHANGELOG.md` (Artigo X): proposta de MINOR, porque a rota de conferência é nova e o corpo do encerramento ganha campos obrigatórios numa rota que ainda não foi publicada em produção. A decisão da versão é do responsável

Observação sobre a base: o ramo parte da `dev`, que traz as especificações 001 a 006. A especificação da HU-007 está em `specs/007-listar-e-estornar-movimentacoes`. A implementação da HU-008 depende das HU-001 a HU-007 implementadas, porque as histórias são implementadas em ordem.

Observação sobre a migration: a V7 é da HU-006 e a V8 da HU-007 (coluna `estornado_em`). Esta história usa a V9, `V9__adiciona_conferencia_de_fechamento_em_dia.sql`, número reservado para ela entre as especificações escritas em paralelo. As HU-009, HU-010 e HU-011 não criam migration.

Observação sobre a extensão da HU-002: o corpo do encerramento ganha `valorContado`, `trocoInicial` e `valorEsperado`, como a HU-002 previu ("A HU-008 estende este corpo"). A ordem de verificações dela ganha os campos novos logo depois do `diaId` e antes da existência do dia, como a HU-003 já faz ao verificar os campos antes de travar o dia, e ganha a conferência atualizada no fim. Nenhuma mensagem fixa da HU-002 muda. A HU-002 foi ajustada nesta entrega em quatro passagens, citando esta história: o contrato (corpo e ordem), o contrato do front-end (assinatura de `encerrarDia`), o FR-017 e a regra de ordem do modelo de dados.

Observação sobre as specs vizinhas (testes que esta história quebra): com o valor contado obrigatório, todo teste que encerra um dia mandando só o `diaId` passa a receber `400` `[valorContado] Informe o valor contado na gaveta.`, e o `404` de dia inexistente com corpo incompleto vira esse `400`. A tela, que na HU-002 confirma o encerramento com uma confirmação simples, passa a usar a janela de conferência. Os afetados são:

- HU-002, back-end: T013 (`DiaServiceTest`, a assinatura de `encerrarDia` muda), T014 (`DiaValidationTest`, a ordem ganha os campos), T015 (`DiaControllerIT`), T015B (`DiaNaoEncontradoIT`, o `diaId` inexistente ou não numérico precisa ir com campos válidos), T016 (`DiaTransicaoRegressaoIT`), T017 (`DiaEncerramentoConcorrenteIT`), T017B (`DiaAbaDesatualizadaRegressaoIT`), T028 (`DiaLancamentoGuardIT`), T029 (`DiaImutabilidadeIT`) e T037 (`DiaHistoricoIT`).
- HU-002, front-end: T019 (`diaService.test.js`, a assinatura de `encerrarDia` muda), T020 (`DiaPage.test.jsx`), T021 e T022 (`fechamento-desktop.spec.js` e `fechamento-mobile.spec.js`, que passam pela janela), T031 e T032 (`dia-encerrado-desktop.spec.js` e `dia-encerrado-mobile.spec.js`) e T039 e T040 (`historico-desktop.spec.js` e `historico-mobile.spec.js`), além das tarefas de tela T023 a T026, cuja confirmação simples é substituída pela janela.
- HU-006: T013 (`ResumoDiaHistoricoCoerenciaIT`), T014 (`ResumoDiaConcorrenciaIT`) e T024 e T025 (`painel-atualizacao-desktop.spec.js` e `painel-atualizacao-mobile.spec.js`), que encerram o dia.
- HU-003, HU-004, HU-005 e HU-007: todo teste que encerra um dia para provar a recusa por dia encerrado.

A correção é única: um auxiliar de teste no back-end (`FechamentoTesteApoio`) e um no front-end (`tests/e2e/apoio/fechamento.js`) fazem a conferência e o encerramento com valores válidos, e esses testes passam a usá-los, sem mudar o que verificam (T029 e T030). A busca por `/dias/atual/encerrar` e por `encerrarDia(` nos dois repositórios confere que nenhum ficou de fora.

Observação sobre o painel: o botão `Fechar o caixa do dia` fica junto do painel da HU-006, como no protótipo, mas é um componente próprio desta história, `BotaoFecharCaixa`, montado pela `DiaPage`, para o `PainelResumo` não mudar. O dinheiro em gaveta continua visível no painel durante o dia ("Decidido (confirmado pelo responsável em 01/12/2026)" na spec); a janela de fechamento o cobre enquanto está aberta.

Observação sobre o estado do botão: a tela sabe se o dia tem movimentação pelo `totalLancamentos` do dia atual (HU-001), por uma venda ou saída registrada com sucesso e pela quantidade de `itens` de cada listagem da HU-007 (`GET /api/v1/dias/{diaId}/lancamentos`), que já é pedida ao abrir o dia, ao voltar à aba de vendas e depois de cada ação. A quantidade só cresce dentro do dia, porque o estorno não remove a movimentação. Nenhum pedido novo ao servidor é necessário para isso.

Observação sobre o estorno: a exclusão dos estornados do dinheiro em gaveta vem da consulta do resumo, que a HU-007 ajusta. Como as histórias são implementadas em ordem, os testes de estorno desta história (T019 e a parte de estorno de T022 e T023) rodam no pedido de merge dela, com dono único aqui. A HU-007 (V8, `GET /api/v1/dias/{diaId}/lancamentos` e `POST /api/v1/dias/{diaId}/lancamentos/{lancamentoId}/estorno`) não deixou tarefa condicionada a esta história.

Observação sobre a entrega: um único pedido de merge por repositório de código, com a Preparação e as três histórias, porque a janela só existe com o botão e com `Recontar` e `Cancelar`. O pedido executa todos os cenários do guia rápido.

Observação sobre o protótipo: `Painel.jsx` e `Fechamento.jsx` já trazem o botão indisponível com `Não há lançamentos para fechar.`, a contagem com o troco opcional, o resultado com `Caixa batendo certinho`, `Sobra de caixa` e `Falta de caixa`, `Recontar`, `Cancelar` e `Confirmar fechamento`, cobertos por `prototipo/tests/e2e/fechamento-e-historico.spec.js`. Nada muda no protótipo. A produção acrescenta o que é próprio do servidor: o esperado vindo da conferência, a falha de rede, a conferência desatualizada, a recarga do dia e os botões desabilitados durante o pedido. O protótipo valida só o contado (vazio, inválido ou negativo) e o troco (inválido ou negativo); as regras de casas decimais e de teto são da produção.

## Estrutura do Projeto

### Documentação desta funcionalidade

```text
specs/008-fechar-caixa-do-dia/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── api-fechamento-do-caixa.md
├── checklists/
│   └── requirements.md
├── spec.md
└── tasks.md
```

### Código-fonte de destino

```text
bendito-delivary-api/
├── src/main/java/br/com/beneditofogao/
│   └── business/
│       └── dia/
│           ├── FechamentoEntradaDTO.java
│           ├── ConferenciaDTO.java
│           ├── ValoresFechamento.java
│           ├── FechamentoMensagens.java
│           ├── FechamentoCalculo.java
│           ├── IFechamentoValidation.java
│           ├── FechamentoValidation.java
│           ├── DiaModel.java (alterado: quatro valores)
│           ├── DiaDTO.java (alterado: quatro valores e situação)
│           ├── DiaMapper.java (alterado)
│           ├── IDiaRepository.java (alterado: encerrar com os valores)
│           ├── DiaRepositoryImpl.java (alterado)
│           ├── IDiaService.java (alterado: conferirCaixa e encerrarDia com a entrada)
│           ├── DiaService.java (alterado)
│           └── DiaController.java (alterado: rota de conferência e corpo do encerramento)
├── src/main/resources/db/migration/
│   └── V9__adiciona_conferencia_de_fechamento_em_dia.sql (desta história)
└── src/test/java/br/com/beneditofogao/business/dia/
    ├── FechamentoCalculoTest.java
    ├── FechamentoValidationTest.java
    ├── DiaServiceFechamentoTest.java
    ├── FechamentoConferirIT.java
    ├── FechamentoEncerrarIT.java
    ├── FechamentoConcorrenciaIT.java
    ├── FechamentoEstornoIT.java
    └── FechamentoTesteApoio.java

bendito-delivary-app/
├── src/
│   ├── constants/
│   │   └── fechamento.js
│   ├── components/
│   │   ├── BotaoFecharCaixa.jsx
│   │   └── FechamentoCaixa.jsx
│   ├── pages/
│   │   └── DiaPage.jsx (alterado: botão, janela e estado de movimentação)
│   └── services/
│       └── diaService.js (alterado: conferirCaixa e encerrarDia com os valores)
└── tests/
    ├── unit/
    │   ├── diaServiceFechamento.test.js
    │   ├── FechamentoCaixa.test.jsx
    │   ├── FechamentoCaixaRecontar.test.jsx
    │   └── BotaoFecharCaixa.test.jsx
    └── e2e/
        ├── apoio/
        │   └── fechamento.js
        ├── fechar-caixa-desktop.spec.js
        ├── fechar-caixa-mobile.spec.js
        ├── fechar-caixa-recusas-desktop.spec.js
        ├── fechar-caixa-recusas-mobile.spec.js
        ├── fechar-caixa-recontar-desktop.spec.js
        ├── fechar-caixa-recontar-mobile.spec.js
        ├── fechar-caixa-sem-lancamentos-desktop.spec.js
        └── fechar-caixa-sem-lancamentos-mobile.spec.js
```

**Decisão de estrutura**: a conferência e o encerramento ficam no módulo `dia`, onde vive a transição da HU-002. O cálculo do esperado, da diferença e da situação fica numa classe pura, `FechamentoCalculo`, testável sem banco. A validação dos valores fica em `FechamentoValidation`, separada da `DiaValidation` da HU-002, que continua com o `diaId` e as regras de dia. O dinheiro em gaveta vem do `IResumoDiaRepository` da HU-006 (`vendasEmDinheiro` menos `saidasDaGaveta`), sem duplicar a consulta. As mensagens fixas novas ficam em `FechamentoMensagens`, como constantes únicas.

**Ordem no serviço**: `conferirCaixa(entrada)` e `encerrarDia(entrada)` verificam, nesta ordem, o `diaId` informado (`DiaValidation`), o valor contado, o troco e, só no encerramento, o valor esperado (`FechamentoValidation`), a existência do dia, o dia em andamento e o dia sem movimentações (HU-002) e, só no encerramento, a conferência atualizada.

**Transações**: `conferirCaixa` abre uma transação somente de leitura com isolamento `REPEATABLE_READ` no próprio método de entrada, como o resumo da HU-006, e lê o dia sem trava (`buscarPorId`). `encerrarDia` continua com a transação da HU-002, aberta no método de entrada, que trava a linha do dia em andamento com `SELECT ... FOR UPDATE`; o dinheiro em gaveta é lido depois da trava, na mesma transação. Como a venda, a saída (HU-003 e HU-005) e o estorno (HU-007) travam a mesma linha antes de gravar, nenhum lançamento entra entre o recálculo e o encerramento.

**Erros**: os campos são recusados com `FieldValidationException` (`400`, formato `ErrorResponse`, texto `[campo] mensagem` em `message`), como a HU-003. A conferência desatualizada é `BusinessException` (`422`, formato `ApiResponse`), como as recusas de dia da HU-002. O `core/` não muda.

## Fronteiras com outras histórias

| História | O que entrega | O que fica de fora desta |
|---|---|---|
| HU-008 (esta) | Conferência cega, troco opcional, esperado, diferença e situação, valores gravados no dia encerrado, janela de fechamento e botão | A transição e as recusas de dia |
| HU-001 | Dia atual e `totalLancamentos` | O fechamento |
| HU-002 | Transição atômica, guarda de dia encerrado, recusa de dia sem movimentações, mensagens fixas de dia, histórico mínimo | Os valores da conferência, que esta história acrescenta ao corpo e ao dia encerrado |
| HU-006 | Dinheiro em gaveta pelo resumo, painel | O valor esperado, que soma o troco |
| HU-007 | Estorno e exclusão dos estornados das somas, listagem com a quantidade de movimentações | O fechamento |
| HU-009, HU-010 e HU-011 | Exibição e exportação dos valores do fechamento | A gravação dos valores |
| HU-013 | Login e sessão do administrador | A proteção das rotas, registrada como dependência |

## Rastreamento de Complexidade

Sem violações que precisem de justificativa. A rota de conferência é uma leitura a mais no recurso do dia, e a verificação da conferência atualizada é uma comparação de valores dentro da transação que já existe.
