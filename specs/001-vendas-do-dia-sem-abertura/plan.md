# Plano de Implementação: Vendas do dia sem abertura de caixa

**Identificador da funcionalidade**: `001-vendas-do-dia-sem-abertura` | **Ramo de trabalho**: `docs/hu-001-spec` | **Data**: 2026-11-30 | **Spec**: [spec.md](./spec.md)
**Entrada**: Especificação da funcionalidade em `/specs/001-vendas-do-dia-sem-abertura/spec.md`

## Resumo

Esta funcionalidade garante um dia de caixa sempre em andamento, criado automaticamente no primeiro acesso, sem etapa de abertura. A tela identifica o dia com a data e o horário reais de início, e exibe um aviso quando o dia começou em data anterior, sem bloquear lançamentos. No protótipo atual a regra já existe em React com dados no navegador. A implementação de produção terá módulos de domínio do dia e do lançamento no back-end Java com PostgreSQL e uma tela no front-end React, seguindo a arquitetura da constituição.

## Contexto Técnico

- **Linguagem e versão**: Java 25 no back-end, JavaScript com React 19 no front-end.
- **Dependências principais**: Spring Boot 4.1 com `JdbcTemplate` e SQL explícito no back-end, sem Spring Data JPA. React com Vite no front-end.
- **Armazenamento**: PostgreSQL na aplicação final. O `localStorage` fica restrito ao protótipo.
- **Testes**: JUnit 5 com Mockito, sem Spring, para serviços e validações (classes `Test`), Testcontainers com PostgreSQL real para ponta a ponta de API e regressão (classes `IT`), Vitest para funções e componentes do front-end, Playwright para tela em computador e em largura de celular.
- **Plataforma alvo**: aplicação web responsiva, usada no balcão em computador, tablet e celular.
- **Tipo de projeto**: aplicação web com back-end e front-end separados, nos repositórios `bendito-delivary-api` e `bendito-delivary-app`.
- **Metas de desempenho**: o dia em andamento deve estar disponível assim que a tela carrega, sem etapa perceptível de abertura. Não há meta numérica específica nesta história.
- **Restrições**: existe um único dia em andamento por vez, sem abertura de caixa e sem bloqueio de lançamentos pelo aviso de dia anterior. Os dados do dia são duráveis entre sessões. A data usada na comparação é a local do restaurante. A proteção da rota por sessão de administrador depende da HU-013.
- **Escala e âmbito**: um único caixa, um único perfil de administrador e um único restaurante.

## Verificação da Constituição

*Portão: precisa passar antes da pesquisa da Fase 0 e ser reconferido depois do desenho da Fase 1.*

Conferido contra `.specify/memory/constitution.md`.

- [x] Sem rastro de IA em commits, pedidos de merge, ramos, tags, comentários e documentos (Artigos IV e X)
- [x] Trabalho em ramo próprio, entregue por pedido de merge mesclado só pelo responsável (Artigo X)
- [x] Back-end Java 25 com Spring Boot 4.1 na arquitetura `core/` mais `business/` da skill `java-arquitetura`, com SOLID e sem JPA (Artigos VI e XII)
- [x] Plano de testes: unitários, regressão, ponta a ponta de API com PostgreSQL real e Playwright de tela em computador e em largura de celular, com Vitest no front-end (Artigo XI)
- [x] Regras financeiras e de pedido respeitadas (Artigo VIII)
- [x] Texto da interface sem emoji, sem travessão e sem código de história (Artigos III, IV e VII)
- [x] Artefatos alinhados: constituição, história, protótipo e código (Artigo IX)
- [x] Impacto de versão avaliado e entrada prevista no `CHANGELOG.md`, com a criação do arquivo prevista quando ele ainda não existir (Artigo X)

Observação sobre ramos: o ramo de trabalho `docs/hu-001-spec` foi criado a partir da `dev`, já atualizada por fast-forward até a `origin/main` para conter os comandos do SpecKit traduzidos. O trabalho segue por pedido de merge, mesclado só pelo responsável. No repositório de código, o trabalho também nasce de `dev`.

Observação sobre o Artigo XI: a disposição transitória da constituição exige trazer as verificações automáticas do protótipo para dentro do repositório como testes Playwright antes de seguir com funcionalidades novas. Essa é uma tarefa fundamental do plano de tarefas, anterior à implementação desta história.

## Estrutura do Projeto

### Documentação desta funcionalidade

```text
specs/001-vendas-do-dia-sem-abertura/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── api-dia-atual.md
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
│   │   ├── controller/
│   │   ├── service/
│   │   ├── repository/
│   │   ├── validation/
│   │   └── exceptions/
│   └── business/
│       ├── dia/
│       │   ├── DiaModel.java
│       │   ├── DiaDTO.java
│       │   ├── DiaMapper.java
│       │   ├── IDiaRepository.java
│       │   ├── DiaRepositoryImpl.java
│       │   ├── IDiaService.java
│       │   ├── DiaService.java
│       │   ├── IDiaValidation.java
│       │   ├── DiaValidation.java
│       │   ├── DiaController.java
│       │   └── DiaLancamentoGuard.java   (entregue pela HU-002 e usada pela HU-003)
│       └── lancamento/
│           ├── LancamentoModel.java      (criado nesta HU, com a tabela lancamento)
│           └── (interfaces I e Impl de repositório e serviço, no padrão do módulo cardapio)
├── src/main/resources/db/migration/      (V2 cria dia e lancamento)
└── src/test/java/br/com/beneditofogao/business/dia/   (sufixo Test para unitário, IT para ponta a ponta e regressão)

bendito-delivary-app/
├── src/
│   ├── components/
│   ├── pages/
│   └── services/
└── tests/
    └── e2e/
```

**Decisão de estrutura**: criar os módulos `dia` e `lancamento` no `business/` da API, com as classes no padrão da skill `java-arquitetura` (interfaces com prefixo `I` e implementações `Impl`). O `Lancamento` fica em `business/lancamento`, e não em `business/dia`: a HU-001 cria o `LancamentoModel` e a tabela `lancamento`, e o módulo `dia` só lê a contagem de lançamentos por SQL. Os identificadores do dia e do lançamento são `Long` (`BIGSERIAL`). A migration desta história é a `V2` (a `V3` e a `V4` pertencem às HU-002 e HU-003). O `core/` é reaproveitado sem ser reescrito. No front-end, a tela do dia consome um serviço de API para obter o dia em andamento e não calcula a criação do dia por conta própria.

## Rastreamento de Complexidade

Sem violações que precisem de justificativa. O desenho segue o padrão modular da constituição e a escala é de um único caixa e um único administrador.
