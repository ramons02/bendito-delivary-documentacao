# Plano de Implementação: Novo dia após o fechamento

**Identificador da funcionalidade**: `002-novo-dia-apos-fechamento` | **Ramo de trabalho**: `docs/hu-002-novo-dia-apos-fechamento` | **Data**: 2026-11-30 | **Spec**: [spec.md](./spec.md)
**Entrada**: Especificação da funcionalidade em `/specs/002-novo-dia-apos-fechamento/spec.md`

## Resumo

Esta funcionalidade garante a transição do caixa depois do fechamento. Em uma única operação atômica, o dia em andamento é marcado como encerrado, recebe o momento do encerramento e deixa de aceitar escrita, enquanto um novo dia em andamento nasce vazio, com data e hora do momento do fechamento e totais zerados. O dia encerrado fica disponível no histórico imediatamente, sem cópia separada dos dados, e permanece imutável. A conferência cega e o cálculo da quebra de caixa continuam na HU-008, que usa a transição entregue aqui. A listagem completa do histórico, com filtros de período, detalhe e exportação, continua na HU-009 e na HU-010.

## Contexto Técnico

- **Linguagem e versão**: Java 25 no back-end, JavaScript com React 19 no front-end.
- **Dependências principais**: Spring Boot 4.1 com `JdbcTemplate` e SQL explícito no back-end, sem Spring Data JPA. React com Vite no front-end.
- **Armazenamento**: PostgreSQL na aplicação final. O `localStorage` fica restrito ao protótipo.
- **Testes**: JUnit 5 com Mockito para serviços e validações, Testcontainers com PostgreSQL real para ponta a ponta de API, Vitest para funções e componentes do front-end, Playwright para tela em computador e em largura de celular.
- **Plataforma alvo**: aplicação web responsiva, usada no balcão em computador, tablet e celular.
- **Tipo de projeto**: aplicação web com back-end e front-end separados, nos repositórios `bendito-delivary-api` e `bendito-delivary-app`.
- **Metas de desempenho**: a transição deve ser concluída em uma única operação, sem etapa perceptível para o operador. Não há meta numérica específica nesta história.
- **Restrições**: a transição é atômica; existe no máximo um dia em andamento por vez; o dia encerrado é imutável e não recebe escrita; a data e a hora usam o fuso do restaurante configurado no servidor; o dia sem movimentações continua não podendo ser fechado, conforme a constituição; a proteção das rotas por sessão de administrador depende da HU-013.
- **Escala e âmbito**: um único caixa, um único restaurante e um único perfil de administrador.

## Verificação da Constituição

*Portão: precisa passar antes da pesquisa da Fase 0 e ser reconferido depois do desenho da Fase 1.*

Conferido contra `.specify/memory/constitution.md`.

- [x] Sem rastro de IA em commits, pedidos de merge, ramos, tags, comentários e documentos (Artigos IV e X)
- [x] Trabalho em ramo próprio a partir de `dev`, entregue por pedido de merge mesclado só pelo responsável (Artigo X)
- [x] Back-end Java 25 com Spring Boot 4.1 na arquitetura `core/` mais `business/` da skill `java-arquitetura`, com SOLID e sem JPA (Artigos VI e XII)
- [x] Plano de testes: unitários, regressão, ponta a ponta de API com PostgreSQL real e Playwright de tela em computador e em largura de celular, com Vitest no front-end (Artigo XI)
- [x] Regras financeiras e de pedido respeitadas (Artigo VIII)
- [x] Texto da interface sem emoji, sem travessão e sem código de história (Artigos III, IV e VII)
- [x] Artefatos alinhados: constituição, história, protótipo e código (Artigo IX)
- [x] Impacto de versão avaliado e entrada prevista no `CHANGELOG.md` (Artigo X)

Observação sobre o ramo: `docs/hu-002-novo-dia-apos-fechamento` foi criado a partir do `origin/dev` (`016bad7`), que já contém a spec da HU-001 e os comandos do SpecKit. O pedido de merge tem base `dev` e o merge fica com o responsável.

Observação sobre as fronteiras: a interface de fechamento entregue aqui faz a transição e valida que o dia tem movimentações. A conferência cega, o troco inicial, o valor esperado, o valor contado e a quebra de caixa continuam na HU-008, que estende a mesma operação. O histórico mínimo entregue aqui lista os dias encerrados; filtros de período, consulta detalhada e exportação continuam na HU-009 e na HU-010.

## Estrutura do Projeto

### Documentação desta funcionalidade

```text
specs/002-novo-dia-apos-fechamento/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── api-transicao-do-dia.md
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
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── repositories/
│   │   ├── validations/
│   │   ├── domains/
│   │   ├── dtos/
│   │   ├── helpers/
│   │   └── exceptions/
│   └── business/
│       ├── lancamento/   (LancamentoModel e as I/Impl, padrão do cardapio, HU-001 e HU-003)
│       ├── pedido/       (cancelamento, HU-017)
│       └── dia/
│           ├── DiaModel.java
│           ├── DiaDTO.java
│           ├── DiaMapper.java
│           ├── IDiaRepository.java
│           ├── DiaRepositoryImpl.java
│           ├── IDiaService.java
│           ├── DiaService.java
│           ├── IDiaValidation.java
│           ├── DiaValidation.java
│           ├── DiaLancamentoGuard.java
│           └── DiaController.java
├── src/main/resources/db/migration/
│   ├── V2__cria_dia_e_lancamento.sql (da HU-001)
│   ├── V3__adiciona_encerrado_em_dia.sql (desta história)
│   └── V4 (campos de venda, da HU-003)
└── src/test/java/br/com/beneditofogao/business/dia/
    ├── DiaServiceTest.java
    ├── DiaValidationTest.java
    ├── DiaControllerIT.java
    ├── DiaNaoEncontradoIT.java
    ├── DiaTransicaoRegressaoIT.java
    ├── DiaEncerramentoConcorrenteIT.java
    ├── DiaFusoTest.java
    ├── DiaLancamentoGuardTest.java
    ├── DiaLancamentoGuardIT.java
    ├── DiaImutabilidadeIT.java
    └── DiaHistoricoIT.java

bendito-delivary-app/
├── src/
│   ├── components/
│   ├── pages/
│   │   ├── DiaPage.jsx
│   │   └── HistoricoPage.jsx
│   └── services/
│       └── diaService.js
└── tests/
    ├── unit/
    └── e2e/
```

**Decisão de estrutura**: manter a transição no módulo `dia` do `business/`, ao lado da criação idempotente do dia em andamento da HU-001. O fechamento chama um método do `DiaService` que executa a transição em uma transação só. No front-end, a tela do dia recarrega o dia atual depois do fechamento e a aba de histórico lê os dias encerrados. A implementação da HU-008 estende a mesma operação com os campos financeiros, sem duplicar a transição.

**Identificadores e modelo base**: o id do dia e do lançamento é `Long` (`BIGSERIAL`), número no JSON (por exemplo `17`). Quando o id do dia chega do cliente, no corpo do fechamento ou no caminho de rota, viaja como texto decimal e é interpretado pelo serviço, para um valor inválido não cair no erro genérico `500`. `DiaModel` e `LancamentoModel` estendem o `BaseModel` do `core/` (`id` `Long` e `dataHoraCriacao`). O campo `criadoEm` dos dados é o `data_hora_criacao` do `BaseModel`, e o campo `ativo` fica sempre verdadeiro, sem exclusão lógica usada, porque nenhum dia nem lançamento é removido.

**Dia inexistente**: em qualquer rota que receba o id do dia, dia inexistente ou id inválido responde `404` com `DIA_NAO_ENCONTRADO`, lançado como `EntidadeNaoEncontradaException` com a mensagem fixa `Dia não encontrado.`, mantida como constante única no back-end. No fechamento, a ordem das verificações é: campo, existência do dia, se é o dia em andamento e dia sem movimentações.

**Dependência da HU-007 (estorno)**: a coluna `estornado_em` do lançamento (nula quando não estornado) é entregue pela HU-007, especificada em `specs/007-listar-e-estornar-movimentacoes` (migration V8). Os totais do histórico excluem os lançamentos estornados quando a coluna existir; antes disso nenhum está estornado. Os testes que dependem do estorno ficam condicionados à HU-007 nas tarefas.

**Alinhamento com o código existente**: o módulo `cardapio` do repositório `bendito-delivary-api` fixa o pacote `br.com.beneditofogao`, o sufixo `Model` para a entidade, as interfaces `I{Modulo}` e as classes `{Modulo}RepositoryImpl`, `{Modulo}Service` e `{Modulo}Validation`. O plano e as tarefas desta história seguem esse padrão. O módulo `cardapio` também mostra que as rotas existentes usam o prefixo `/api` sem versão, enquanto a HU-001 fixou `/api/v1/dias`. Esta história mantém `/api/v1/dias` para não fragmentar o mesmo recurso e registra o prefixo como ponto único a decidir na primeira implementação de API do dia.

**Imutabilidade do dia encerrado**: o `DiaController` não expõe os endpoints genéricos de escrita herdados do `GenericController`. O único caminho de escrita do dia é `POST /api/v1/dias/atual/encerrar`, que recebe o `diaId` exibido na tela. A guarda `DiaLancamentoGuard` cobre criação, estorno e cancelamento de lançamento, para que nenhuma escrita altere os valores do fechamento. Ela é integrada à criação de venda e de saída em `business/lancamento` (rota `POST /api/v1/dias/{diaId}/lancamentos`, HU-003 e HU-005), ao estorno em `business/lancamento` (HU-007) e ao cancelamento de pedido em `business/pedido` (HU-017). A listagem do histórico é somente leitura e não recalcula os valores do dia encerrado a partir de uma cópia: lê os lançamentos do próprio dia, que não mudam depois do encerramento.

**Valores do histórico mínimo**: a listagem de dias encerrados devolve `totalEntradas`, `totalDespesas`, `totalSangrias` e `resultado`, conforme as regras do Artigo VIII e as mesmas fórmulas da HU-006 e da HU-019. O cálculo detalhado de resumo e de período continua nessas histórias; aqui só se expõe o suficiente para conferir o fechamento.

## Fronteiras com outras histórias

| História | O que entrega | O que fica de fora desta |
|---|---|---|
| HU-002 (esta) | Transição atômica, novo dia vazio, dia encerrado imutável, recusa de qualquer escrita, histórico mínimo somente leitura | Conferência cega, quebra de caixa e cálculo do fechamento |
| HU-008 | Conferência cega, troco inicial, valor esperado, valor contado e quebra | A transição em si, que é chamada por ela, e a guarda de dia sem movimentações, que já existe nesta história |
| HU-009 | Listagem completa do histórico, filtros de período e navegação | A garantia de que o dia encerrado existe e está imutável |
| HU-010 | Consulta detalhada de um fechamento | A transição e a imutabilidade do dia |
| HU-003 e HU-005 | Criação de venda e de saída | A recusa de escrita em dia encerrado, que é uma guarda compartilhada desta história |
| HU-007 | Estorno de lançamento e a coluna `estornado_em` | A guarda de dia encerrado, que já cobre o estorno aqui. Dependência explícita: os testes que precisam do estorno ficam condicionados à HU-007 |
| HU-013 | Login e sessão do administrador | A proteção das rotas, registrada aqui como dependência externa |

## Rastreamento de Complexidade

Sem violações que precisem de justificativa. O desenho segue o padrão modular da constituição e a escala é de um único caixa e um único administrador.
