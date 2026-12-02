# Plano de Implementação: Registrar saída

**Identificador da funcionalidade**: `005-registrar-saida` | **Ramo de trabalho**: `docs/hu-005-registrar-saida` | **Data**: 2026-12-01 | **Spec**: [spec.md](./spec.md)
**Entrada**: Especificação da funcionalidade em `/specs/005-registrar-saida/spec.md`

## Resumo

Esta funcionalidade permite registrar uma saída no dia em andamento, com valor, categoria, origem do recurso e descrição opcional. A saída é um lançamento do tipo `SAIDA`, criado pela mesma rota da venda, `POST /api/v1/dias/{diaId}/lancamentos`, que passa a aceitar o tipo `SAIDA`. O servidor valida os campos, confere na mesma transação, pela guarda da HU-002, que o dia informado é o dia em andamento, grava o horário com o relógio e o fuso do restaurante e devolve a saída gravada. A sangria sem origem é gravada com origem na gaveta, e a sangria com Conta/PIX é recusada. A saída da gaveta é aceita mesmo que o dinheiro em gaveta fique negativo. A tela valida todos os campos antes de enviar, fixa a origem na sangria, limpa o formulário e devolve o foco ao campo de valor depois do sucesso, e desabilita a confirmação durante o envio, ignorando toques repetidos, e a reabilita quando o envio termina. A venda é da HU-003, o troco da HU-004, o painel da HU-006 e a listagem e o estorno da HU-007.

## Contexto Técnico

- **Linguagem e versão**: Java 25 no back-end, JavaScript com React 19 no front-end.
- **Dependências principais**: Spring Boot 4.1 com `JdbcTemplate` e SQL explícito no back-end, sem Spring Data JPA. React com Vite no front-end.
- **Armazenamento**: PostgreSQL na aplicação final. O `localStorage` fica restrito ao protótipo.
- **Testes**: JUnit 5 com Mockito para serviços e validações, Testcontainers com PostgreSQL real para ponta a ponta de API, Vitest para funções e componentes do front-end, Playwright para tela em computador e em largura de celular.
- **Plataforma alvo**: aplicação web responsiva, usada no balcão em computador, tablet e celular.
- **Tipo de projeto**: aplicação web com back-end e front-end separados, nos repositórios `bendito-delivary-api` e `bendito-delivary-app`.
- **Metas de desempenho**: o registro deve ser percebido como imediato pelo operador no balcão. Não há meta numérica específica nesta história.
- **Restrições**: a saída só entra no dia em andamento; a verificação do dia e a gravação acontecem na mesma transação; valor decimal com duas casas entre 0,01 e 99.999,99; descrição de até 80 caracteres; horário definido pelo servidor; sangria sempre com origem na gaveta; sem rota de alteração nem de exclusão de saída; a proteção da rota por sessão de administrador depende da HU-013.
- **Escala e âmbito**: um único caixa, um único restaurante e um único perfil de administrador.

## Verificação da Constituição

*Portão: precisa passar antes da pesquisa da Fase 0 e ser reconferido depois do desenho da Fase 1.*

Conferido contra `.specify/memory/constitution.md`.

- [x] Sem rastro de IA em commits, pedidos de merge, ramos, tags, comentários e documentos (Artigos IV e X)
- [x] Trabalho em ramo próprio a partir de `dev`, entregue por pedido de merge mesclado só pelo responsável (Artigo X)
- [x] Back-end Java 25 com Spring Boot 4.1 na arquitetura `core/` mais `business/` da skill `java-arquitetura`, com SOLID e sem JPA (Artigos VI e XII)
- [x] Plano de testes: unitários, regressão, ponta a ponta de API com PostgreSQL real e Playwright de tela em computador e em largura de celular, com Vitest no front-end (Artigo XI)
- [x] Regras financeiras respeitadas: sangria não é despesa e não entra no resultado, a saída da gaveta reduz o dinheiro em gaveta, a saída por Conta/PIX não mexe nele, e a sangria sempre sai da gaveta (Artigo VIII)
- [x] Texto da interface sem emoji, sem travessão e sem código de história (Artigos III, IV e VII)
- [x] Artefatos alinhados: constituição, história, protótipo e código (Artigo IX)
- [x] Sem exclusão física: a saída não tem rota de exclusão, e a correção é o estorno da HU-007 (Artigo XII)
- [x] Impacto de versão avaliado e entrada prevista no `CHANGELOG.md` (Artigo X): proposta de MINOR, porque a rota da HU-003 ainda não foi publicada em versão e só a tela a consome, então aceitar `SAIDA` e recusar `categoria` e `origemRecurso` na venda não quebra cliente externo. Se a HU-003 for publicada antes desta, a recusa na venda passa a ser mudança incompatível e a versão é decisão do responsável

Observação sobre a base: o ramo parte da `dev`, que já traz a especificação 004 mesclada, então a ordem dos merges de especificação não depende dela. A implementação da HU-005 depende da HU-003 e da HU-004 implementadas.

Observação sobre a migration: a V4 é da HU-003 e a V5 da HU-004, então os campos novos entram pela V6 `adiciona_campos_de_saida_em_lancamento`. Ela depende das colunas `valor_recebido` e `troco` da V5 só para o teste das restrições por tipo, e não as altera. Não há saída gravada antes desta entrega, então a migration não completa dados.

Observação sobre os identificadores e o `core/`: `diaId` e `id` seguem `Long`, `LancamentoModel` estende `BaseModel`, o `diaId` do caminho continua sendo lido como texto e interpretado pelo serviço, e nenhuma alteração no `core/` é necessária.

Observação sobre o nome do campo: a origem do recurso se chama `origemRecurso` porque `origem` já indica se o lançamento é manual ou de pedido. Nos textos de tela, é a origem do recurso.

Observação sobre a HU-015: `LancamentoService.registrarVenda` continua reaproveitável pela venda automática do pedido. O novo ponto de entrada `registrar` valida todos os campos conforme o tipo, na ordem do contrato, e despacha, e não muda a assinatura nem as regras desse método, que mantém a própria validação. A HU-015 chama `registrarVenda` direto, com entrada sem `categoria` nem `origemRecurso`.

Observação sobre o estorno: a coluna `estornado_em` do lançamento é entregue pela HU-007, especificada em `specs/007-listar-e-estornar-movimentacoes` (migration V8). Esta história não a lê nem a grava.

Observação sobre o Artigo XI: a disposição transitória, que traz as verificações do protótipo para o repositório como testes Playwright antes de funcionalidades novas, é tarefa da HU-001 e precede esta implementação.

Observação sobre a entrega: a Preparação e as Histórias 1 e 2 vão no primeiro pedido de merge, junto dos testes de back-end da História 3 (T031 a T038), porque o código que eles cobrem vem da Preparação. A parte de tela da História 3 (T039 a T044) e a História 4 seguem em pedidos próprios, nessa ordem. Cada pedido executa só os cenários do guia rápido das histórias que entrega.

Observação sobre as fronteiras: esta história grava a saída e devolve a saída gravada. O cálculo dos totais é da HU-006, e a listagem e o estorno são da HU-007. A tela chama os serviços dessas histórias para atualizar listagem e totais depois do sucesso, à medida que forem entregues.

Observação sobre o protótipo: o `FormSaida.jsx` já faz o que a especificação pede quanto a categoria, origem, sangria fixada na gaveta, descrição e formulário limpo, e o `caixa-do-dia.spec.js` já cobre a saída e a sangria. O que o protótipo não faz é o rigor do valor que a tela real ganha na T042: usa uma única mensagem, `Informe um valor maior que zero.`, não confere o teto nem as casas decimais e arredonda em silêncio, como já acontece no `FormVenda.jsx`. Também não devolve o foco ao campo de valor depois do sucesso nem desabilita a confirmação durante o envio, porque a gravação do protótipo é local e síncrona, e a tela real ganha os dois na T048 e na T049. São diferenças de rigor e de envio assíncrono da tela de produção, sem mudar comportamento validado, então nenhuma mudança no protótipo é necessária.

## Estrutura do Projeto

### Documentação desta funcionalidade

```text
specs/005-registrar-saida/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── api-registrar-saida.md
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
│       └── lancamento/
│           ├── CategoriaSaida.java
│           ├── OrigemRecurso.java
│           ├── LancamentoModel.java (alterado: categoria e origemRecurso)
│           ├── LancamentoDTO.java (alterado)
│           ├── LancamentoMapper.java (alterado)
│           ├── MensagensLancamento.java (alterado: onze mensagens novas)
│           ├── LancamentoRepositoryImpl.java (alterado)
│           ├── ILancamentoService.java (alterado: registrar e registrarSaida)
│           ├── LancamentoService.java (alterado)
│           ├── ILancamentoValidation.java (alterado)
│           ├── LancamentoValidation.java (alterado: regras da saída e campos cruzados)
│           └── LancamentoController.java (alterado: chama registrar)
├── src/main/resources/db/migration/
│   └── V6__adiciona_campos_de_saida_em_lancamento.sql (desta história)
└── src/test/java/br/com/beneditofogao/business/lancamento/
    ├── LancamentoSaidaServiceTest.java
    ├── LancamentoSaidaValidationTest.java
    ├── MensagensLancamentoSaidaTest.java
    ├── LancamentoSaidaControllerIT.java
    ├── LancamentoSaidaPersistenciaIT.java
    ├── LancamentoSaidaRestricoesBancoIT.java
    ├── LancamentoSaidaTotaisIT.java
    ├── LancamentoSaidaSangriaIT.java
    ├── LancamentoSaidaRecusasIT.java
    ├── LancamentoCamposCruzadosIT.java
    ├── LancamentoSaidaDiaEncerradoRegressaoIT.java
    ├── LancamentoSaidaCorridaFechamentoIT.java
    ├── LancamentoSaidaDiaAnteriorIT.java
    └── LancamentoSaidaSemEscritaIT.java

bendito-delivary-app/
├── src/
│   ├── constants/
│   │   └── saida.js
│   ├── components/
│   │   └── FormSaida.jsx
│   ├── pages/
│   │   └── DiaPage.jsx (alterado: aba de nova saída)
│   └── services/
│       └── lancamentoService.js (alterado: registrarSaida)
└── tests/
    ├── unit/
    │   ├── lancamentoServiceSaida.test.js
    │   ├── FormSaida.test.jsx
    │   ├── FormSaidaSangria.test.jsx
    │   ├── FormSaidaValidacao.test.jsx
    │   └── FormSaidaEnvio.test.jsx
    └── e2e/
        ├── saida-desktop.spec.js
        ├── saida-mobile.spec.js
        ├── saida-sangria-desktop.spec.js
        ├── saida-sangria-mobile.spec.js
        ├── saida-validacao-desktop.spec.js
        ├── saida-validacao-mobile.spec.js
        ├── saida-sequencia-desktop.spec.js
        └── saida-sequencia-mobile.spec.js
```

**Decisão de estrutura**: não criar módulo novo. A saída entra no módulo `lancamento`, onde vive o registro da venda, para existir uma única implementação da guarda do dia, do formato de erro e das mensagens fixas. Não existem pastas `saida` nem `movimentacao`. No front-end, o formulário é o `FormSaida`, como no protótipo, e a tela do dia é a página que já abriga o `FormVenda`.

**Controlador sem endpoints genéricos**: o `LancamentoController` continua sem herdar do `GenericController`, sem leitura, alteração nem exclusão de lançamentos. O único caminho de escrita é o registro, que agora chama o ponto de entrada `registrar` do serviço em vez de `registrarVenda`.

**Validação e erros**: as regras de campo lançam `FieldValidationException` com o nome do campo, devolvida em `400` no formato `ErrorResponse`, como na HU-003. As recusas de dia usam `EntidadeNaoEncontradaException` para `404` e `BusinessException` para `422`, no formato `ApiResponse`. As onze mensagens novas ficam na constante única `MensagensLancamento`, conferida contra o contrato por teste. O `core/` não muda.

**Ordem das verificações no serviço**: os campos (`tipo`, `valor`, `canal`, `formaPagamento`, `valorRecebido`, `categoria`, `origemRecurso`, `descricao`), depois o dia com a linha travada, depois a normalização da origem da sangria e a gravação, na mesma transação.

## Fronteiras com outras histórias

| História | O que entrega | O que fica de fora desta |
|---|---|---|
| HU-005 (esta) | Registro da saída, validação de campos, sangria na gaveta, recusa em dia encerrado, formulário limpo depois do sucesso | Totais, listagem, estorno |
| HU-001 | Dia em andamento e a tabela de lançamentos | O registro da saída |
| HU-002 | Guarda de dia encerrado e mensagem fixa de `DIA_ENCERRADO` | Os campos da saída |
| HU-003 | Rota de lançamentos, validação de `tipo`, `valor` e `descricao`, formato de erro | O tipo `SAIDA` |
| HU-004 | Valor recebido e troco da venda em dinheiro | O registro da saída |
| HU-006 | Totais do painel: dinheiro em gaveta, despesas, sangrias e resultado | A gravação da saída |
| HU-007 | Listagem e estorno | A gravação da saída |
| HU-013 | Login e sessão do administrador | A proteção da rota, registrada como dependência |

## Rastreamento de Complexidade

Sem violações que precisem de justificativa. O desenho segue o padrão modular da constituição na escala de um único caixa e um único administrador, e reaproveita a rota, a guarda e o formato de erro da HU-003.
