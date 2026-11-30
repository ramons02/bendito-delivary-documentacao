# Plano de Implementação: Vendas do dia sem abertura de caixa

**Identificador da funcionalidade**: `001-vendas-do-dia-sem-abertura` | **Ramo de trabalho**: `docs/hu-001-spec` | **Data**: 2026-11-30 | **Spec**: [spec.md](./spec.md)
**Entrada**: Especificação da funcionalidade em `/specs/001-vendas-do-dia-sem-abertura/spec.md`

## Resumo

Esta funcionalidade garante um dia de caixa sempre em andamento, criado automaticamente no primeiro acesso, sem etapa de abertura. A tela identifica o dia com a data e o horário reais de início, e exibe um aviso quando o dia começou em data anterior, sem bloquear lançamentos. No protótipo atual a regra já existe em React com dados no navegador. A implementação de produção terá um módulo de domínio do dia no back-end Java com PostgreSQL e uma tela no front-end React, seguindo a arquitetura da constituição.

## Contexto Técnico

- **Linguagem e versão**: Java 25 no back-end, JavaScript com React 19 no front-end.
- **Dependências principais**: Spring Boot 4.1 com `JdbcTemplate` e SQL explícito no back-end, sem Spring Data JPA. React com Vite no front-end.
- **Armazenamento**: PostgreSQL na aplicação final. O `localStorage` fica restrito ao protótipo.
- **Testes**: JUnit 5 com Mockito para serviços e validações, Testcontainers com PostgreSQL real para ponta a ponta de API, Vitest para funções e componentes do front-end, Playwright para tela em computador e em largura de celular.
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
├── src/main/java/br/com/benditofogao/
│   ├── core/
│   │   ├── controller/
│   │   ├── service/
│   │   ├── repository/
│   │   ├── validation/
│   │   └── exception/
│   └── business/
│       └── dia/
│           ├── DiaController.java
│           ├── DiaDTO.java
│           ├── Dia.java
│           ├── DiaMapper.java
│           ├── DiaRepository.java
│           ├── DiaService.java
│           └── DiaValidation.java
└── src/test/java/br/com/benditofogao/business/dia/

bendito-delivary-app/
├── src/
│   ├── components/
│   ├── pages/
│   └── services/
└── tests/
    └── e2e/
```

**Decisão de estrutura**: criar um módulo `dia` no `business/` da API, com as classes no padrão da skill `java-arquitetura`, e reaproveitar o `core/` sem reescrevê-lo. No front-end, a tela do dia consome um serviço de API para obter o dia em andamento e não calcula a criação do dia por conta própria.

## Rastreamento de Complexidade

Sem violações que precisem de justificativa. O desenho segue o padrão modular da constituição e a escala é de um único caixa e um único administrador.
