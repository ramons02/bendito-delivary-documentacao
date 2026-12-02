# Plano de Implementação: Registrar venda

**Identificador da funcionalidade**: `003-registrar-venda` | **Ramo de trabalho**: `docs/hu-003-registrar-venda` | **Data**: 2026-11-30 | **Spec**: [spec.md](./spec.md)
**Entrada**: Especificação da funcionalidade em `/specs/003-registrar-venda/spec.md`

## Resumo

Esta funcionalidade permite registrar uma venda no dia em andamento, com valor, canal de venda, forma de pagamento e descrição opcional. A venda é um lançamento do tipo `VENDA`, criado por `POST /api/v1/dias/{diaId}/lancamentos`. O servidor valida os campos, confere na mesma transação, pela guarda da HU-002, que o dia informado é o dia em andamento, grava o horário com o relógio e o fuso do restaurante e devolve a venda gravada. A tela valida todos os campos antes de enviar, mostra o que falta, limpa o formulário depois do sucesso e ignora toques repetidos durante o envio. O troco é da HU-004, o painel é da HU-006, a listagem e o estorno são da HU-007, a saída é da HU-005 e o pedido que lança venda automática é da HU-015.

## Contexto Técnico

- **Linguagem e versão**: Java 25 no back-end, JavaScript com React 19 no front-end.
- **Dependências principais**: Spring Boot 4.1 com `JdbcTemplate` e SQL explícito no back-end, sem Spring Data JPA. React com Vite no front-end.
- **Armazenamento**: PostgreSQL na aplicação final. O `localStorage` fica restrito ao protótipo.
- **Testes**: JUnit 5 com Mockito para serviços e validações, Testcontainers com PostgreSQL real para ponta a ponta de API, Vitest para funções e componentes do front-end, Playwright para tela em computador e em largura de celular.
- **Plataforma alvo**: aplicação web responsiva, usada no balcão em computador, tablet e celular.
- **Tipo de projeto**: aplicação web com back-end e front-end separados, nos repositórios `bendito-delivary-api` e `bendito-delivary-app`.
- **Metas de desempenho**: o registro deve ser percebido como imediato pelo operador no balcão. Não há meta numérica específica nesta história.
- **Restrições**: a venda só entra no dia em andamento; a verificação do dia e a gravação acontecem na mesma transação; valor decimal com duas casas entre 0,01 e 99.999,99; descrição de até 80 caracteres; horário definido pelo servidor; sem rota de alteração nem de exclusão de venda; a proteção da rota por sessão de administrador depende da HU-013.
- **Escala e âmbito**: um único caixa, um único restaurante e um único perfil de administrador.

## Verificação da Constituição

*Portão: precisa passar antes da pesquisa da Fase 0 e ser reconferido depois do desenho da Fase 1.*

Conferido contra `.specify/memory/constitution.md`.

- [x] Sem rastro de IA em commits, pedidos de merge, ramos, tags, comentários e documentos (Artigos IV e X)
- [x] Trabalho em ramo próprio a partir de `dev`, entregue por pedido de merge mesclado só pelo responsável (Artigo X)
- [x] Back-end Java 25 com Spring Boot 4.1 na arquitetura `core/` mais `business/` da skill `java-arquitetura`, com SOLID e sem JPA (Artigos VI e XII)
- [x] Plano de testes: unitários, regressão, ponta a ponta de API com PostgreSQL real e Playwright de tela em computador e em largura de celular, com Vitest no front-end (Artigo XI)
- [x] Regras financeiras respeitadas: valor maior que zero, dinheiro em gaveta e recebimentos digitais como grupos disjuntos (Artigo VIII)
- [x] Texto da interface sem emoji, sem travessão e sem código de história (Artigos III, IV e VII)
- [x] Artefatos alinhados: constituição, história, protótipo e código (Artigo IX)
- [x] Sem exclusão física: a venda não tem rota de exclusão, e a correção é o estorno da HU-007 (Artigo XII)
- [x] Impacto de versão avaliado e entrada prevista no `CHANGELOG.md` (Artigo X)

Observação sobre o ramo: `docs/hu-003-registrar-venda` foi criado a partir da `origin/main`, que já contém as especificações 001 e 002. O merge da especificação 002 caiu na `main`, e a `dev` remota ainda não a tem. O pedido de merge deve ter a base que o responsável indicar.

Observação sobre a HU-015: `LancamentoService.registrarVenda` é reaproveitado pela venda automática do pedido, e o limite de 80 caracteres da descrição vale também por dentro do back-end. A descrição montada pelo pedido, com o número e o nome do cliente, precisa caber nesse limite. Se não couber, a HU-015 propõe a mudança do limite em vez de contorná-lo.

Observação sobre os identificadores: o `diaId` e o `id` da venda são `Long`, gerados por `BIGSERIAL`, e viajam como número na resposta, como `17`. `LancamentoModel` estende `BaseModel` do `core/` (`id` Long e `dataHoraCriacao`). O `criadoEm` do modelo de dados é o `data_hora_criacao`, e `ativo` fica sempre verdadeiro, sem exclusão lógica. O `diaId` do caminho continua sendo lido como texto decimal e interpretado pelo serviço, para um valor inválido responder `404 DIA_NAO_ENCONTRADO` e não cair no erro genérico `500`.

Observação sobre o estorno: a coluna `estornado_em` do lançamento é entregue pela HU-007, especificada em `specs/007-listar-e-estornar-movimentacoes` (migration V8). Esta história depende dela só para o indicador `estornado`, que não aparece na resposta daqui.

Observação sobre o Artigo XI: a disposição transitória, que traz as verificações do protótipo para o repositório como testes Playwright antes de funcionalidades novas, é tarefa da HU-001 e precede esta implementação.

Observação sobre as fronteiras: esta história grava a venda e devolve a venda gravada. O cálculo dos totais é da HU-006, a listagem e o estorno são da HU-007, o valor recebido e o troco são da HU-004. A tela chama os serviços dessas histórias para atualizar listagem e totais depois do sucesso, à medida que forem entregues.

## Estrutura do Projeto

### Documentação desta funcionalidade

```text
specs/003-registrar-venda/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── api-registrar-venda.md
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
│       │   └── DiaLancamentoGuard.java (da HU-002)
│       └── lancamento/
│           ├── LancamentoModel.java
│           ├── LancamentoDTO.java
│           ├── LancamentoMapper.java
│           ├── CanalVenda.java
│           ├── FormaPagamento.java
│           ├── MensagensLancamento.java
│           ├── ILancamentoRepository.java
│           ├── LancamentoRepositoryImpl.java
│           ├── ILancamentoService.java
│           ├── LancamentoService.java
│           ├── ILancamentoValidation.java
│           ├── LancamentoValidation.java
│           └── LancamentoController.java
├── src/main/resources/db/migration/
│   ├── V2__cria_dia_e_lancamento.sql (da HU-001, com a tabela lancamento)
│   ├── V3__adiciona_encerrado_em_dia.sql (da HU-002)
│   └── V4__adiciona_campos_de_venda_em_lancamento.sql (desta história)
└── src/test/java/br/com/beneditofogao/business/lancamento/
    ├── LancamentoServiceTest.java
    ├── LancamentoValidationTest.java
    ├── LancamentoControllerIT.java
    ├── LancamentoPersistenciaIT.java
    ├── LancamentoRecusasIT.java
    ├── LancamentoDiaAnteriorIT.java
    ├── LancamentoSemEscritaIT.java
    ├── MensagensLancamentoTest.java
    ├── LancamentoRestricoesBancoIT.java
    ├── LancamentoClassificacaoIT.java
    ├── LancamentoDiaEncerradoRegressaoIT.java
    └── LancamentoCorridaFechamentoIT.java

bendito-delivary-app/
├── src/
│   ├── constants/
│   │   └── venda.js
│   ├── components/
│   │   └── FormVenda.jsx
│   └── services/
│       └── lancamentoService.js
└── tests/
    ├── unit/
    └── e2e/
```

**Decisão de estrutura**: criar o módulo `lancamento` no `business/`, ao lado do módulo `dia`, seguindo o padrão real do módulo `cardapio`: `LancamentoModel`, `LancamentoDTO`, `LancamentoMapper`, `ILancamentoRepository`, `LancamentoRepositoryImpl`, `ILancamentoService`, `LancamentoService`, `ILancamentoValidation`, `LancamentoValidation` e `LancamentoController`. O módulo reaproveita a guarda `DiaLancamentoGuard` do módulo `dia` e não reescreve o `core/`.

**Alinhamento com as histórias anteriores**: a rota de lançamentos é única e serve venda e saída, então esta história concentra o controlador, o serviço e a validação de lançamentos em `business/lancamento`, com `LancamentoModel` estendendo `BaseModel`. A guarda `DiaLancamentoGuard` fica em `business/dia` e é chamada pelo serviço deste módulo. A criação de venda e de saída (HU-003 e HU-005) e o estorno (HU-007) vivem em `business/lancamento`, e o cancelamento de pedido (HU-017) em `business/pedido`. Não existem pastas `venda`, `saida` nem `movimentacao`. As migrations são V2 (HU-001), V3 (HU-002) e V4 (esta).

**Controlador sem endpoints genéricos**: o `LancamentoController` não herda do `GenericController`, para não expor leitura, alteração nem exclusão de lançamentos. O único caminho de escrita desta história é o registro da venda. Listagem e estorno entram na HU-007.

**Validação e erros**: a validação lança `FieldValidationException` (de `core/exceptions`) para erro de campo, que o handler devolve em `400` com `[campo] mensagem`. As recusas de dia usam `EntidadeNaoEncontradaException` para `404` e `BusinessException` para `422`, no formato `ApiResponse`. O módulo `cardapio` usa `NegocioException` para campos, que não identifica o campo; esta história diverge de propósito, porque precisa dizer qual campo corrigir. As mensagens ficam em uma constante única, `MensagensLancamento`, e a de dia encerrado é a mesma da HU-002.

**Ordem das verificações no serviço**: primeiro os campos, que não exigem acesso ao banco, depois o dia com a linha travada, depois a gravação. Se os campos estiverem inválidos, a resposta é `400` mesmo que o dia tenha encerrado.

## Fronteiras com outras histórias

| História | O que entrega | O que fica de fora desta |
|---|---|---|
| HU-003 (esta) | Registro da venda, validação de campos, recusa em dia encerrado, formulário limpo depois do sucesso | Troco, totais, listagem, estorno |
| HU-001 | Dia em andamento e a tabela de lançamentos | O registro da venda |
| HU-002 | Guarda de dia encerrado e mensagem fixa de `DIA_ENCERRADO` | Os campos da venda |
| HU-004 | Calculadora de troco, valor recebido e troco gravado | O registro da venda, que esta história entrega |
| HU-005 | Saída, na mesma rota | O tipo `VENDA` |
| HU-006 | Totais do painel | A gravação da venda |
| HU-007 | Listagem e estorno | A gravação da venda |
| HU-015 | Venda automática do pedido, com origem `PEDIDO` e descrição própria | A rota pública de venda manual |
| HU-013 | Login e sessão do administrador | A proteção da rota, registrada como dependência |

## Rastreamento de Complexidade

Sem violações que precisem de justificativa. A divergência com o módulo `cardapio` no tipo de exceção de campo está registrada no desenho e na pesquisa, e o desenho segue o padrão modular da constituição na escala de um único caixa e um único administrador.
