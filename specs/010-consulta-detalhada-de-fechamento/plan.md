# Plano de Implementação: Consulta detalhada de fechamento

**Identificador da funcionalidade**: `010-consulta-detalhada-de-fechamento` | **Ramo de trabalho**: `docs/hu-010-consulta-detalhada-de-fechamento` | **Data**: 2026-12-01 | **Spec**: [spec.md](./spec.md)
**Entrada**: Especificação da funcionalidade em `/specs/010-consulta-detalhada-de-fechamento/spec.md`

## Resumo

Esta funcionalidade entrega a consulta detalhada de um dia encerrado. O servidor monta o detalhe em `GET /api/v1/dias/{diaId}/detalhe`, uma rota somente leitura do recurso do dia, que devolve o dia, o resumo da HU-006, os valores do fechamento registrados pela HU-008 com a situação da diferença, as movimentações da listagem da HU-007, inclusive as estornadas, e, quando as histórias de pedido existirem, a relação de itens vendidos da HU-018 e os pedidos do dia. Tudo sai de uma única transação somente de leitura. A tela abre o detalhe numa janela por cima do histórico da HU-009, como no protótipo, mostra os valores, a etiqueta de sobra, falta ou exato, as seções de itens vendidos e de pedidos quando houve pedidos e as movimentações sem nenhuma ação de escrita, e ao fechar devolve o operador ao histórico no mesmo ponto.

## Contexto Técnico

- **Linguagem e versão**: Java 25 no back-end, JavaScript com React 19 no front-end.
- **Dependências principais**: Spring Boot 4.1 com `JdbcTemplate` e SQL explícito no back-end, sem Spring Data JPA. React com Vite no front-end.
- **Armazenamento**: PostgreSQL na aplicação final. Esta história não cria tabela, coluna, índice nem migration; a V8 é da HU-007 e a V9 da HU-008, e as HU-009 a HU-011 não criam migration.
- **Testes**: JUnit 5 com Mockito para o serviço, Testcontainers com PostgreSQL real para a rota e a coerência, Vitest para o serviço de API e a janela, Playwright em computador e em largura de celular.
- **Plataforma alvo**: aplicação web responsiva, usada no balcão em computador, tablet e celular.
- **Tipo de projeto**: aplicação web com back-end e front-end separados, nos repositórios `bendito-delivary-api` e `bendito-delivary-app`.
- **Metas de desempenho**: a janela deve abrir sem espera perceptível. O índice de `lancamento` por `dia_id` da HU-006 já atende à leitura das movimentações. Não há meta numérica.
- **Restrições**: rota somente leitura; todas as partes da mesma transação; só dia encerrado; valores como texto decimal com duas casas; a tela só formata, sem somar; datas e horas montadas por recorte de texto, sem fuso do dispositivo; a proteção da rota por sessão depende da HU-013.
- **Escala e âmbito**: um único caixa, um único restaurante e um único perfil de administrador.

## Verificação da Constituição

*Portão: precisa passar antes da pesquisa da Fase 0 e ser reconferido depois do desenho da Fase 1.*

Conferido contra `.specify/memory/constitution.md`.

- [x] Sem rastro de IA em commits, pedidos de merge, ramos, tags, comentários e documentos (Artigos IV e X)
- [x] Trabalho em ramo próprio a partir de `dev`, entregue por pedido de merge mesclado só pelo responsável (Artigo X)
- [x] Back-end Java 25 com Spring Boot 4.1 na arquitetura `core/` mais `business/` da skill `java-arquitetura`, com SOLID e sem JPA (Artigos VI e XII)
- [x] Plano de testes: unitários, regressão, ponta a ponta de API com PostgreSQL real e Playwright de tela em computador e em largura de celular, com Vitest no front-end (Artigo XI)
- [x] Regras financeiras respeitadas: totais do Artigo VIII pelo resumo, valor esperado com o troco que estava na gaveta, quebra de caixa como contado menos esperado, estornadas visíveis e fora dos totais, itens vendidos só dos pedidos não cancelados e dia encerrado imutável (Artigo VIII)
- [x] Texto da interface sem emoji, sem travessão e sem código de história (Artigos III, IV e VII)
- [x] Artefatos alinhados: constituição, história, protótipo e código. O texto do estorno e o singular de item foram alinhados no protótipo por decisão do responsável em 01/12/2026; a falta de Esc continua registrada como divergência (Artigo IX)
- [x] Sem exclusão física e sem escrita: a rota só lê (Artigo XII)
- [x] Impacto de versão avaliado e entrada prevista no `CHANGELOG.md` (Artigo X): proposta de MINOR, porque a rota é nova e aditiva. A decisão da versão é do responsável

Observação sobre a base: o ramo parte da `dev`, que traz as specs 001 a 006. As specs 007, 008 e 009 já estão na `dev`; a 011 foi escrita em paralelo com esta. A implementação depende das HU-001 a HU-009 implementadas, e a História 3 depende também da HU-015, da HU-017 e da HU-018.

Observação sobre os identificadores e o `core/`: o `diaId` do caminho chega como `String` e é conferido pelo `IdRotaFormato` da HU-007 (extraído do `ResumoDiaService` da HU-006), e o dia é lido pelo `buscarPorId` sem bloqueio da HU-002. Nenhuma alteração no `core/`. Há uma mensagem fixa nova, `Este dia ainda não foi encerrado.`, na guarda `DiaLancamentoGuard` da HU-002, que concentra as mensagens fixas do dia como constantes únicas, ao lado de `Dia não encontrado.`, lançada como `BusinessException` (`422`, formato `ApiResponse`).

Observação sobre a transação: o `DetalheDiaService.obterDetalhe` é o ponto de entrada chamado pelo controlador e abre a transação somente de leitura com `REPEATABLE_READ`. O `IResumoDiaService.obterResumo` (HU-006), o `ILancamentoService.listar` (HU-007) e o `IItensVendidosService.listarPorDia` (HU-018) são chamados por ele e entram na mesma transação (propagation padrão, nunca `REQUIRES_NEW`). O isolamento declarado nesses métodos é o mesmo, então não há conflito ao participar da transação aberta.

Observação sobre o fechamento: a HU-008, especificada em `specs/008-fechar-caixa-do-dia`, grava na V9 no encerramento quatro colunas `NUMERIC(14,2)` da tabela `dia`: `troco_inicial`, `valor_esperado`, `valor_contado` e `diferenca`, nulas no dia em andamento e no dia encerrado antes dela, e não grava a situação. O `DetalheDiaRepositoryImpl.buscarFechamento` lê as quatro, e o serviço só deriva a `situacao` pelo sinal de `diferenca`, como a spec 008 define. O `DetalheDiaCoerenciaIT` confere que `valor_esperado` é o dinheiro em gaveta do resumo mais o troco e que `diferenca` é contado menos esperado.

Observação sobre pedidos e itens vendidos: no primeiro pedido de merge, `listarPedidos` devolve lista vazia sem ler tabela, e o serviço devolve `itensVendidos` vazio e `itensVendidosTotal` zerado, porque as tabelas de pedido ainda não existem e nenhum pedido existe. As tarefas condicionadas à HU-015, à HU-017 e à HU-018 trocam isso pela leitura real e são executadas por referência nos pedidos de merge da HU-018 (T012 no da API e T027 no do app, da spec 018), que fixa a leitura como `IItensVendidosService.listarPorDia(Long diaId)`, devolvendo a `RelacaoItensVendidos`, e a tabela como `TabelaItensVendidos`, com o total pronto. O cancelado do pedido é o `estornado_em` da venda ligada (specs 015 e 007).

Observação sobre a HU-009: a lista do histórico, o filtro, os totais do período e o botão `Ver detalhes` de cada linha são da HU-009. A spec 009 marcou `[condicionado HU-010]` as três tarefas da História 4 dela (o `Ver detalhes` em cada linha da `TabelaHistorico`, o estado do dia aberto e a exibição da janela na `HistoricoPage`, e os testes `HistoricoDetalhe.test.jsx`, `historico-detalhe-desktop.spec.js` e `historico-detalhe-mobile.spec.js`), com dono único nela, executadas no primeiro pedido de merge desta história por referência e sem duplicação, junto do cenário 18 do guia rápido dela. Esta história acrescenta só o que é do detalhe: o foco, a tecla Esc, a volta do foco ao `Ver detalhes` de origem e o descarte de respostas. Nos testes dela, o `detalheDiaService` é simulado por mock de módulo nos Vitest e por interceptação de rota (`page.route` em `GET /api/v1/dias/*/detalhe`) ou a API real nos Playwright.

Observação sobre a HU-007: a seção de movimentações usa o `ListaMovimentos` da HU-007 com o `estado` `ENCERRADO`, que já não mostra `Estornar` (FR-007 da spec 007), sem alterar o componente. O formato das linhas, inclusive `Estornada em dd/mm/aaaa às hh:mm`, e o título `Movimentações do dia` são os dela; o protótipo do detalhe usa o título `Movimentações`, e a diferença é só a do componente reaproveitado, sem alterar o protótipo.

Observação sobre a HU-011: a exportação em CSV e a impressão do detalhe são da HU-011, que acrescenta os botões à janela `DetalheFechamento` e pode reaproveitar o `detalheDiaService`. Esta história não cria esses botões.

Observação sobre o protótipo: o `Detalhe.jsx` já traz a janela `Detalhe do caixa`, o título, o texto de início e de fechamento, a etiqueta `Sobra de`, `Falta de` ou `Exato`, os nove valores, os itens vendidos, os pedidos com `Cancelado`, as movimentações sem estorno e `Voltar ao histórico`, e os testes `fechamento-e-historico.spec.js` e `redacao.spec.js` já os cobrem. Mostrava `Estornada às hh:mm` só com a hora e `1 itens` no singular; o protótipo foi alinhado por decisão do responsável em 01/12/2026 e mostra `Estornada em dd/mm/aaaa às hh:mm` e `1 item`, com teste Playwright. Diverge ainda num ponto, sem alteração no protótipo: a falta da tecla Esc. O carregamento, a falha, o `Não registrado` com a etiqueta `Sem conferência` e as recusas `404` e `422` são próprios da tela de produção, porque o protótipo lê os dados do navegador.

Observação sobre a entrega: o primeiro pedido de merge leva a Preparação e as Histórias 1 e 2, com os testes de back-end delas, e executa os cenários 1 a 10 do guia rápido e o cenário 18 do guia rápido da spec 009. A História 3 é executada por referência nos pedidos de merge da HU-018, depois da HU-015 e da HU-017, e executa os cenários 11 e 12.

## Estrutura do Projeto

### Documentação desta funcionalidade

```text
specs/010-consulta-detalhada-de-fechamento/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── api-detalhe-do-dia.md
├── checklists/
│   └── requirements.md
├── spec.md
└── tasks.md
```

### Código-fonte de destino

```text
bendito-delivary-api/
├── src/main/java/br/com/beneditofogao/business/dia/
│   ├── DetalheDiaDTO.java
│   ├── FechamentoDetalheDTO.java
│   ├── ItemVendidoDetalheDTO.java
│   ├── ItensVendidosTotalDTO.java
│   ├── PedidoDetalheDTO.java
│   ├── FechamentoValores.java
│   ├── IDetalheDiaRepository.java
│   ├── DetalheDiaRepositoryImpl.java
│   ├── IDetalheDiaService.java
│   ├── DetalheDiaService.java
│   ├── DetalheDiaMapper.java
│   ├── DiaLancamentoGuard.java (alterado: mensagem DIA_NAO_ENCERRADO)
│   └── DiaController.java (alterado: GET do detalhe)
└── src/test/java/br/com/beneditofogao/business/dia/
    ├── DetalheDiaServiceTest.java
    ├── DetalheDiaControllerIT.java
    ├── DetalheDiaCoerenciaIT.java
    ├── DetalheDiaSomenteLeituraIT.java
    ├── DetalheDiaMovimentacoesIT.java
    └── DetalheDiaPedidosIT.java (condicionado à HU-015, à HU-017 e à HU-018)

bendito-delivary-app/
├── src/
│   ├── constants/
│   │   └── detalhe.js
│   ├── components/
│   │   └── DetalheFechamento.jsx
│   ├── pages/
│   │   └── HistoricoPage.jsx (alterado: abre e fecha o detalhe)
│   └── services/
│       └── detalheDiaService.js
└── tests/
    ├── unit/
    │   ├── detalheDiaService.test.js
    │   ├── DetalheFechamento.test.jsx
    │   ├── DetalheFechamentoNavegacao.test.jsx
    │   ├── DetalheFechamentoMovimentacoes.test.jsx
    │   └── DetalheFechamentoPedidos.test.jsx (condicionado)
    └── e2e/
        ├── detalhe-fechamento-desktop.spec.js
        ├── detalhe-fechamento-mobile.spec.js
        ├── detalhe-movimentacoes-desktop.spec.js
        ├── detalhe-movimentacoes-mobile.spec.js
        ├── detalhe-pedidos-desktop.spec.js (condicionado)
        └── detalhe-pedidos-mobile.spec.js (condicionado)
```

No repositório de documentação, os testes do protótipo conferidos no acabamento são `prototipo/tests/e2e/fechamento-e-historico.spec.js` e `redacao.spec.js`.

**Decisão de estrutura**: o detalhe entra no módulo `dia` do `business/`, onde vivem o recurso do dia, o resumo e a interpretação do `diaId`. Um repositório próprio lê os valores do fechamento e os pedidos de um dia encerrado, para o `DiaRepositoryImpl` não passar a conhecer os pedidos. Não há módulo novo. No front-end, a janela é o `DetalheFechamento`, como o `Detalhe` do protótipo, aberta pela `HistoricoPage` da HU-009.

**Controlador sem endpoints de escrita**: o `DiaController` continua sem herdar do `GenericController`. O detalhe é só um `GET` a mais, com o `diaId` recebido como `String`.

**Ordem no serviço**: conferir o formato do `diaId`, ler o dia (`404` se não existir), conferir o estado (`422` se em andamento), ler o resumo, o fechamento, as movimentações, a relação de itens vendidos e os pedidos, calcular a situação pelo sinal de `diferenca`, sem recalcular o esperado nem a diferença gravados pela HU-008, e montar o DTO pelo mapper. Tudo na transação aberta no `obterDetalhe`.

## Fronteiras com outras histórias

| História | O que entrega | O que fica de fora desta |
|---|---|---|
| HU-010 (esta) | Rota do detalhe, janela por cima do histórico, valores, etiqueta da diferença, movimentações, itens vendidos e pedidos do dia encerrado, voltar ao mesmo ponto | Lista do histórico, exportação, impressão e reabertura |
| HU-002 | Encerramento, `encerradoEm`, busca do dia, mensagem de dia não encontrado e `GET /api/v1/dias/encerrados` | A leitura detalhada |
| HU-006 | Resumo do dia, também de dia encerrado | Os valores do fechamento |
| HU-007 | Listagem das movimentações, `estornado_em`, `IdRotaFormato` e `ListaMovimentos` | O detalhe do dia encerrado |
| HU-008 | Conferência cega e registro do troco, do esperado, do contado e da diferença | A consulta posterior desses valores |
| HU-009 | Lista do histórico, filtro, atalhos, totais do período e `Ver detalhes` | O conteúdo do detalhe |
| HU-011 | Exportar CSV e imprimir, inclusive do detalhe | A janela do detalhe |
| HU-015, HU-017 e HU-018 | Pedido, cancelamento e relação de itens vendidos | Os pedidos e os itens de um dia encerrado no detalhe |
| HU-013 | Login e sessão do administrador | A proteção da rota, registrada como dependência |

## Rastreamento de Complexidade

Sem violações que precisem de justificativa. O desenho reaproveita o resumo, a listagem, a conferência de identificador, a mensagem de dia não encontrado e o formato de erro das histórias anteriores, e acrescenta uma rota de leitura e uma janela.
