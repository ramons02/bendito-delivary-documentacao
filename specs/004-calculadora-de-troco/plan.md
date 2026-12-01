# Plano de Implementação: Calculadora de troco

**Identificador da funcionalidade**: `004-calculadora-de-troco` | **Ramo de trabalho**: `docs/hu-004-calculadora-de-troco` | **Data**: 2026-12-01 | **Spec**: [spec.md](./spec.md)
**Entrada**: Especificação da funcionalidade em `/specs/004-calculadora-de-troco/spec.md`

## Resumo

Esta funcionalidade acrescenta a calculadora de troco ao formulário de venda e estende o registro da HU-003. Na tela, quando a forma de pagamento é Dinheiro, o operador informa o valor recebido, usa os atalhos de valor exato e de notas, e vê o troco em destaque. No servidor, `POST /api/v1/dias/{diaId}/lancamentos` passa a exigir `valorRecebido` nas vendas em dinheiro, recusa o que é menor que a venda ou está fora do dinheiro, calcula o troco em decimal exato e grava os dois campos. A rota não muda. O painel é da HU-006, a listagem e o estorno da HU-007, o cupom da HU-016 e o pedido em dinheiro da HU-015.

## Contexto Técnico

- **Linguagem e versão**: Java 25 no back-end, JavaScript com React 19 no front-end.
- **Dependências principais**: Spring Boot 4.1 com `JdbcTemplate` e SQL explícito no back-end, sem Spring Data JPA. React com Vite no front-end.
- **Armazenamento**: PostgreSQL na aplicação final. O `localStorage` fica restrito ao protótipo.
- **Testes**: JUnit 5 com Mockito para serviços e validações, Testcontainers com PostgreSQL real para ponta a ponta de API, Vitest para funções e componentes do front-end, Playwright para tela em computador e em largura de celular.
- **Plataforma alvo**: aplicação web responsiva, usada no balcão em computador, tablet e celular.
- **Tipo de projeto**: aplicação web com back-end e front-end separados, nos repositórios `bendito-delivary-api` e `bendito-delivary-app`.
- **Metas de desempenho**: o troco aparece na tela a cada alteração de valor, sem espera de rede.
- **Restrições**: troco calculado só no servidor para gravar, em decimal exato. Valor recebido nunca entra em total.
- **Escala e âmbito**: um único caixa, um único restaurante e um único perfil de administrador.

## Verificação da Constituição

*Portão: precisa passar antes da pesquisa da Fase 0 e ser reconferido depois do desenho da Fase 1.*

Conferido contra `.specify/memory/constitution.md`.

- [x] Sem rastro de IA em commits, pedidos de merge, ramos, tags, comentários e documentos (Artigos IV e X)
- [x] Trabalho em ramo próprio a partir de `dev`, entregue por pedido de merge mesclado só pelo responsável (Artigo X)
- [x] Back-end Java 25 com Spring Boot 4.1 na arquitetura `core/` mais `business/` da skill `java-arquitetura`, com SOLID e sem JPA (Artigos VI e XII)
- [x] Plano de testes: unitários, regressão, ponta a ponta de API com PostgreSQL real e Playwright de tela em computador e em largura de celular, com Vitest no front-end (Artigo XI)
- [x] Regras financeiras respeitadas: o dinheiro em gaveta soma só o valor da venda, e valor recebido e troco não entram em total (Artigo VIII)
- [x] Texto da interface sem emoji, sem travessão e sem código de história (Artigos III, IV e VII)
- [x] Artefatos alinhados: constituição, história, protótipo e código (Artigo IX)
- [x] Sem exclusão física: nada é removido, e a correção é o estorno da HU-007 (Artigo XII)
- [x] Impacto de versão avaliado e entrada prevista no `CHANGELOG.md` (Artigo X): proposta de MINOR, porque a rota da HU-003 ainda não foi publicada em versão e só a tela a consome, então exigir `valorRecebido` em dinheiro não quebra cliente externo. Se a HU-003 for publicada antes desta, a obrigatoriedade passa a ser mudança incompatível e a versão é decisão do responsável

Observação sobre a base: o ramo parte da `dev`, que já contém as especificações 001 a 003.

Observação sobre a migration: a V4 é da HU-003, então a coluna nova entra pela V5 `adiciona_recebimento_em_dinheiro_em_lancamento`, que completa as vendas em dinheiro já gravadas com `valor_recebido` igual ao `valor` e troco zero antes de criar as restrições.

Observação sobre os identificadores e o `core/`: `diaId` e `id` seguem `Long`, `LancamentoModel` estende `BaseModel`, o `diaId` do caminho continua sendo lido como texto e interpretado pelo serviço, e nenhuma alteração no `core/` é necessária.

Observação sobre a HU-015: `LancamentoService.registrarVenda` concentra a regra de valor recebido e troco e é reaproveitado pela venda automática do pedido em dinheiro. O componente `BlocoTroco` é reaproveitado pela tela do pedido.

Observação sobre o Artigo XI: a disposição transitória, que traz as verificações do protótipo para o repositório como testes Playwright, é tarefa da HU-001 e precede esta implementação.

Observação sobre as fronteiras: esta história guarda e devolve o valor recebido e o troco. A exibição na listagem é da HU-007, no cupom da HU-016, e os totais são da HU-006.

## Estrutura do Projeto

### Documentação desta funcionalidade

```text
specs/004-calculadora-de-troco/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── api-calculadora-de-troco.md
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
│           ├── LancamentoModel.java (alterado: valorRecebido e troco)
│           ├── LancamentoDTO.java (alterado)
│           ├── LancamentoMapper.java (alterado)
│           ├── MensagensLancamento.java (alterado: mensagens de valorRecebido)
│           ├── LancamentoRepositoryImpl.java (alterado)
│           ├── LancamentoService.java (alterado: cálculo do troco)
│           └── LancamentoValidation.java (alterado: regras de valorRecebido)
├── src/main/resources/db/migration/
│   └── V5__adiciona_recebimento_em_dinheiro_em_lancamento.sql (desta história)
└── src/test/java/br/com/beneditofogao/business/lancamento/
    ├── LancamentoTrocoServiceTest.java
    ├── LancamentoTrocoValidationTest.java
    ├── MensagensLancamentoTrocoTest.java
    ├── LancamentoTrocoControllerIT.java
    ├── LancamentoTrocoGravacaoIT.java
    ├── LancamentoTrocoRecusasIT.java
    ├── LancamentoTrocoRestricoesBancoIT.java
    ├── LancamentoTrocoTotaisIT.java
    └── LancamentoTrocoRegressaoIT.java

bendito-delivary-app/
├── src/
│   ├── constants/
│   │   └── venda.js (alterado: notas dos atalhos)
│   ├── utils/
│   │   └── troco.js
│   ├── components/
│   │   ├── BlocoTroco.jsx
│   │   └── FormVenda.jsx (alterado)
│   └── services/
│       └── lancamentoService.js (alterado)
└── tests/
    ├── unit/
    │   ├── troco.test.js
    │   ├── BlocoTroco.test.jsx
    │   ├── BlocoTrocoAtalhos.test.jsx
    │   ├── FormVendaTroco.test.jsx
    │   ├── FormVendaTrocoValidacao.test.jsx
    │   └── lancamentoServiceTroco.test.js
    └── e2e/
        ├── troco-desktop.spec.js
        ├── troco-mobile.spec.js
        ├── troco-atalhos-desktop.spec.js
        ├── troco-atalhos-mobile.spec.js
        ├── troco-validacao-desktop.spec.js
        ├── troco-validacao-mobile.spec.js
        ├── troco-sequencia-desktop.spec.js
        └── troco-sequencia-mobile.spec.js
```

**Decisão de estrutura**: não criar módulo novo. A regra entra no módulo `lancamento`, onde vive o registro da venda, para existir uma única implementação da regra financeira. No front-end, a calculadora é o componente `BlocoTroco`, como no protótipo, e o cálculo da prévia é a função pura `calcularTroco` em `utils/troco.js`, para ser testada sem tela e reaproveitada pelo pedido.

**Controlador sem endpoints genéricos**: o `LancamentoController` não muda. Continua sem herdar do `GenericController`, sem alteração nem exclusão.

**Validação e erros**: as regras de `valorRecebido` lançam `FieldValidationException` com o nome do campo, devolvida em `400` no formato `ErrorResponse`, como os demais campos da HU-003. As mensagens ficam na constante única `MensagensLancamento`, conferida contra o contrato por teste.

**Ordem das verificações no serviço**: campos (`tipo`, `valor`, `canal`, `formaPagamento`, `valorRecebido`, `descricao`), depois o dia com a linha travada, depois o cálculo do troco e a gravação, na mesma transação.

## Fronteiras com outras histórias

| História | O que entrega | O que fica de fora desta |
|---|---|---|
| HU-004 (esta) | Calculadora na tela, valor recebido obrigatório em dinheiro, troco calculado e gravado, recusas novas | O registro da venda, os totais, a listagem, o cupom |
| HU-003 | Rota, validação dos demais campos, guarda de dia, formulário limpo | Valor recebido e troco |
| HU-006 | Totais do painel, dinheiro em gaveta só pelo valor da venda | Gravar recebido e troco |
| HU-007 | Listagem que mostra recebido e troco, e estorno | Gravar recebido e troco |
| HU-015 | Pedido em dinheiro, que reaproveita a regra e o `BlocoTroco` | A rota de venda manual |
| HU-016 | Cupom com valor recebido e troco | Gravar recebido e troco |
| HU-008 | Troco que estava na gaveta, no fechamento | O troco desta história, que é outro conceito |

## Rastreamento de Complexidade

Sem violações que precisem de justificativa. A regra financeira fica em um único lugar, o serviço de lançamento, na escala de um único caixa e um único administrador.
