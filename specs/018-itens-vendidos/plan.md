# Plano de Implementação: Itens vendidos

**Identificador da funcionalidade**: `018-itens-vendidos` | **Ramo de trabalho**: `docs/hu-018-itens-vendidos` | **Data**: 2026-12-01 | **Spec**: [spec.md](./spec.md)
**Entrada**: Especificação da funcionalidade em `/specs/018-itens-vendidos/spec.md`

## Resumo

Esta funcionalidade entrega a relação de itens vendidos de um dia. No servidor, `IItensVendidosService.listarPorDia(Long diaId)` soma por nome gravado a quantidade e o valor dos itens dos pedidos cuja venda ligada não está estornada, ordena por quantidade e nome e devolve a relação com o total. A rota `GET /api/v1/dias/{diaId}/itens-vendidos` a expõe para a aba `Pedidos`, onde a seção `Itens vendidos hoje` é pedida de novo a cada pedido registrado ou cancelado. A mesma leitura passa a alimentar o detalhe do dia encerrado (HU-010) e o CSV do detalhe (HU-011), pelas tarefas condicionadas daquelas specs, executadas aqui por referência. Não há migration.

## Contexto Técnico

- **Linguagem e versão**: Java 25 no back-end, JavaScript com React 19 no front-end.
- **Dependências principais**: Spring Boot 4.1 com `JdbcTemplate` e SQL explícito, sem Spring Data JPA. React com Vite.
- **Armazenamento**: PostgreSQL. Nenhuma migration: a relação é calculada sobre `pedido`, `item_pedido` (V13) e `lancamento`.
- **Testes**: JUnit 5 com Mockito, Testcontainers com PostgreSQL real, Vitest e Playwright em computador e em largura de celular.
- **Plataforma alvo**: aplicação web responsiva, no balcão em computador, tablet e celular.
- **Tipo de projeto**: aplicação web com `bendito-delivary-api` e `bendito-delivary-app`.
- **Metas de desempenho**: relação atualizada sem espera perceptível depois do registro; um dia tem dezenas de pedidos, e a junção usa os índices da V13. Sem meta numérica.
- **Restrições**: somente leitura; a mesma leitura para aba, detalhe e CSV; total pronto do servidor; cancelado pelo `estornado_em` da venda ligada; ordem independente da collation do banco; rota protegida pela HU-013.
- **Escala e âmbito**: um caixa, um restaurante, um administrador.

## Verificação da Constituição

*Portão: precisa passar antes da pesquisa da Fase 0 e ser reconferido depois do desenho da Fase 1.*

Conferido contra `.specify/memory/constitution.md`.

- [x] Sem rastro de IA em commits, pedidos de merge, ramos, tags, comentários e documentos (Artigos IV e X)
- [x] Trabalho em ramo próprio a partir de `dev`, entregue por pedido de merge mesclado só pelo responsável (Artigo X)
- [x] Back-end Java 25 com Spring Boot 4.1 na arquitetura `core/` mais `business/`, no módulo `pedido`, com Controller, DTO, Model, Mapper, Repository e Service e interfaces `I{Modulo}`, injeção por construtor, sem JPA e sem mudar o `core/`. A relação não tem Validation própria: a única entrada é o `diaId`, conferido pelo `IdRotaFormato` da HU-007 (Artigos VI e XII)
- [x] Plano de testes: unitários, ponta a ponta de API com PostgreSQL real, Vitest e Playwright em computador e em largura de celular (Artigo XI)
- [x] Regras financeiras do Artigo VIII: relação que soma por item a quantidade e o valor dos pedidos não cancelados; vendas sem pedido sem itens; preço gravado; estornada fora de todo total
- [x] Texto da interface sem emoji, sem travessão, sem código de história e com acentuação correta (Artigos III, IV e VII)
- [x] Artefatos alinhados: a relação já está nos Artigos II e VIII e no protótipo validado; as divergências do protótipo estão abaixo, sem alterá-lo (Artigo IX)
- [x] Sem exclusão física e sem escrita: a rota só lê (Artigo XII)
- [x] Nenhuma migration (Artigo XII)
- [x] Impacto de versão: proposta de MINOR, rota nova e aditiva. A decisão é do responsável (Artigo X)

Observação sobre a base: o ramo parte da `dev`, com as specs 001 a 017. A implementação vem depois das HU-001 a HU-015 implementadas: o primeiro pedido de merge (API) depois do primeiro da spec 015, do primeiro da spec 010 e do segundo da spec 011; o segundo pedido de merge (app) depois do segundo da spec 015, do primeiro da spec 010 e do pedido de merge do app da HU-017.

Observação sobre os nomes das specs vizinhas: `IdRotaFormato`, `estornado_em` e a rota de estorno `POST /api/v1/dias/{diaId}/lancamentos/{lancamentoId}/estorno` seguem a spec 007; a busca do dia sem bloqueio e `Dia não encontrado.` a spec 002; `pedido`, `item_pedido`, `lancamento_id`, `PedidosPage`, `FormPedido` e `pedidoService` a spec 015; `DetalheDiaService`, `DetalheDiaMapper`, `IDetalheDiaRepository.listarPedidos`, `ItemVendidoDetalheDTO`, `ItensVendidosTotalDTO` e `DetalheFechamento` a spec 010; `ExportacaoDiaService`, `ExportacaoCsvMapper` e `ExportacaoItensVendidosIT` a spec 011; `http.js`, `AbstractIntegrationTest` e `RotasProtegidasIT` a spec 013. Da spec 017, esta história usa só a `ListaPedidos` na `PedidosPage` e a propriedade `aoCancelarPedido` dela, chamada depois de cada cancelamento confirmado. Da spec 016, a propriedade `aoRegistrarPedido(pedido)` do `FormPedido`, chamada depois de cada `201`, com a qual a `PedidosPage` também abre a `JanelaPedido` e pede a lista da spec 017.

Observação sobre o nome da leitura: esta spec fixa o nome que as specs 010 e 011 deixaram provisório. A leitura é `IItensVendidosService.listarPorDia(Long diaId)`, em `business/pedido`, e devolve `RelacaoItensVendidos` (`itens` de `ItemVendido`, `quantidadeTotal`, `valorTotal`). As passagens provisórias das specs 010 e 011 são ajustadas nesta entrega (T029 e T030).

Observação sobre a transação: `listarPorDia` e `obterDoDia` têm `@Transactional(readOnly = true, isolation = REPEATABLE_READ)`. Chamado pelo `obterDetalhe` (HU-010) ou pelo `exportarDetalhe` (HU-011), `listarPorDia` participa da transação deles. Chamado pela rota, `obterDoDia` abre a transação no ponto de entrada; a chamada interna a `listarPorDia` não passa pelo proxy e fica coberta pela de `obterDoDia`.

Observação sobre a ordem: o SQL agrupa e soma; o serviço ordena por quantidade decrescente, depois pelo `Collator` do português do Brasil de força `PRIMARY` e, por fim, por `String.compareTo`, e soma o total. Assim a ordem não depende da collation do PostgreSQL de cada ambiente.

Observação sobre as tarefas condicionadas das specs vizinhas: (1) da spec 010, a História 3 inteira, condicionada às HU-015, HU-017 e HU-018, é executada aqui por referência, sem duplicar: T026 (`DetalheDiaPedidosIT.java`) e T030 (`DetalheDiaRepositoryImpl.java` e `DetalheDiaService.java`, agora com `IItensVendidosService.listarPorDia`) no primeiro pedido de merge, pela T012 desta; T027 (`DetalheFechamentoPedidos.test.jsx`), T028 (`detalhe-pedidos-desktop.spec.js`), T029 (`detalhe-pedidos-mobile.spec.js`) e T031 (`DetalheFechamento.jsx`, agora com `TabelaItensVendidos`) no segundo, pela T027 desta, com os cenários 11 e 12 do guia rápido dela. O cancelado lido pela T030 dela é o `estornado_em` da venda ligada, então ela não depende de código da HU-017; a condição dela continua escrita como está; (2) da spec 011, T027 (`ExportacaoCsvMapperTest.java` e `ExportacaoItensVendidosIT.java`) e T032 (`ExportacaoDiaService.java`) no primeiro pedido de merge, pela T013 desta, com o cenário 12 do guia rápido dela. A T042 da spec 011 é cumprida por esta entrega; (3) a T013 da spec 013 recebe a linha da rota nova no `RotasProtegidasIT` pela T011 desta.

Observação sobre os testes das specs vizinhas que mudam: (1) `DetalheDiaService` ganha a dependência `IItensVendidosService` no construtor: o `DetalheDiaServiceTest.java` da spec 010 (T009 dela) passa a simular a leitura, e o caso "listas de pedidos e de itens vazias com o total zerado" passa a vir da leitura simulada vazia (T012); (2) `ExportacaoDiaService` ganha a mesma dependência: o `ExportacaoDiaServiceTest.java` da spec 011 (T011 e T024 dela) passa a simulá-la (T013); (3) a `PedidosPage` passa a pedir a relação ao montar: o `PedidosPage.test.jsx` da spec 015 (T033 dela) passa a simular o `itensVendidosService`, sem mudar o que verifica, e os que também montam a `PedidosPage`, `PedidosPageCupom.test.jsx` da spec 016, `PedidosPageLista.test.jsx` e `ListaPedidosCancelamento.test.jsx` da spec 017, também (T026); (4) o teste de ponta a ponta do detalhe da spec 011 (T025 dela) não muda: ele confere o dia do cenário 7 dela sem o bloco de itens vendidos, montado só com vendas lançadas pela rota de venda, e o bloco com pedidos reais é conferido pelo `ExportacaoItensVendidosIT.java` (T027 dela); (5) nenhum teste das specs 001 a 009 muda, porque a rota é nova e nada é gravado.

Observação sobre o protótipo: `Pedidos.jsx` (seção `Itens vendidos hoje`), `Detalhe.jsx` (seção `Itens vendidos`), `ItensVendidos.jsx` e `itensVendidos` de `utils.js` já trazem a relação, os textos `Item`, `Quantidade`, `Valor`, `Total de itens` e `Ainda não há itens vendidos.`, a soma só dos não cancelados, o agrupamento pelo nome e a ordem por quantidade e nome em `pt-BR`; o bloco `Itens vendidos e painel com pedidos` e o teste de cancelamento do bloco `Cancelar pedido` de `prototipo/tests/e2e/pedidos.spec.js` os cobrem. Divergências registradas, sem alterar o protótipo validado: (1) o protótipo soma a linha `Total de itens` na tela; a aplicação recebe o total pronto do servidor; (2) o protótipo não tem servidor, então não tem `Carregando os itens vendidos.`, `Não foi possível carregar os itens vendidos.` nem `Tentar de novo`; (3) o `localeCompare` do protótipo usa a sensibilidade padrão, e a aplicação compara sem diferenciar maiúsculas nem acentos, com desempate final pelo código do texto; com os nomes únicos do cardápio, a ordem só difere em nomes renomeados que diferem em acento ou caixa.

Observação sobre a entrega: três pedidos de merge, cada um com os testes do código que leva. O primeiro, na `bendito-delivary-api`, leva a História 1 e a História 3 no servidor (T001 a T015) e executa os cenários 11, 13 e 14 e os passos `API` dos cenários 1 a 4, 6, 7 e 8, mais o cenário 11 da spec 010 nos passos de API e o cenário 12 da spec 011. O segundo, na `bendito-delivary-app`, leva a tela das Histórias 1 a 3 (T016 a T028) e executa os cenários 1 a 12 e 15, e os cenários 11 e 12 da spec 010. A T029 e a T030 são do pedido de merge da documentação desta spec.

## Estrutura do Projeto

### Documentação desta funcionalidade

```text
specs/018-itens-vendidos/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── api-itens-vendidos.md
├── checklists/
│   └── requirements.md
├── spec.md
└── tasks.md
```

### Código-fonte de destino

```text
bendito-delivary-api/
├── src/main/java/br/com/beneditofogao/business/
│   ├── pedido/
│   │   ├── ItemVendido.java
│   │   ├── RelacaoItensVendidos.java
│   │   ├── ItemVendidoDTO.java
│   │   ├── TotalItensVendidosDTO.java
│   │   ├── ItensVendidosDTO.java
│   │   ├── ItensVendidosMapper.java
│   │   ├── IItensVendidosRepository.java
│   │   ├── ItensVendidosRepositoryImpl.java
│   │   ├── IItensVendidosService.java
│   │   ├── ItensVendidosService.java
│   │   └── ItensVendidosController.java
│   └── dia/
│       ├── DetalheDiaService.java (da spec 010, T030 dela)
│       ├── DetalheDiaRepositoryImpl.java (da spec 010, T030 dela)
│       ├── DetalheDiaMapper.java (da spec 010, recebe RelacaoItensVendidos)
│       └── ExportacaoDiaService.java (da spec 011, T032 dela)
└── src/test/java/br/com/beneditofogao/business/
    ├── pedido/
    │   ├── ItensVendidosServiceTest.java
    │   ├── ItensVendidosMapperTest.java
    │   ├── ItensVendidosControllerIT.java
    │   ├── ItensVendidosCancelamentoIT.java
    │   └── ItensVendidosCoerenciaIT.java
    ├── dia/
    │   ├── DetalheDiaServiceTest.java (da spec 010, ajustado)
    │   ├── DetalheDiaPedidosIT.java (da spec 010, T026 dela)
    │   ├── ExportacaoDiaServiceTest.java (da spec 011, ajustado)
    │   ├── ExportacaoCsvMapperTest.java (da spec 011, T027 dela)
    │   └── ExportacaoItensVendidosIT.java (da spec 011, T027 dela)
    └── sessao/
        └── RotasProtegidasIT.java (da spec 013, linha nova)

bendito-delivary-app/
├── src/
│   ├── constants/
│   │   └── itensVendidos.js
│   ├── services/
│   │   └── itensVendidosService.js
│   ├── components/
│   │   ├── TabelaItensVendidos.jsx
│   │   ├── ItensVendidosHoje.jsx
│   │   └── DetalheFechamento.jsx (da spec 010, T031 dela)
│   └── pages/
│       └── PedidosPage.jsx (da spec 015, seção e recarga)
└── tests/
    ├── unit/
    │   ├── itensVendidosService.test.js
    │   ├── TabelaItensVendidos.test.jsx
    │   ├── ItensVendidosHoje.test.jsx
    │   ├── PedidosPageItensVendidos.test.jsx
    │   ├── PedidosPage.test.jsx (da spec 015, ajustado)
    │   ├── PedidosPageCupom.test.jsx (da spec 016, ajustado)
    │   ├── PedidosPageLista.test.jsx (da spec 017, ajustado)
    │   ├── ListaPedidosCancelamento.test.jsx (da spec 017, ajustado)
    │   └── DetalheFechamentoPedidos.test.jsx (da spec 010, T027 dela)
    └── e2e/
        ├── itens-vendidos-desktop.spec.js
        ├── itens-vendidos-mobile.spec.js
        ├── detalhe-pedidos-desktop.spec.js (da spec 010, T028 dela)
        └── detalhe-pedidos-mobile.spec.js (da spec 010, T029 dela)
```

**Decisão de estrutura**: a relação entra no módulo `business/pedido`, dono das tabelas lidas, com repositório, serviço, mapper e controlador próprios. O `ItensVendidosController` não herda do `GenericController`, para não expor escrita: o único caminho é o `GET`. O `ItensVendidosService` depende das interfaces `IItensVendidosRepository` e do repositório do dia da HU-002, injetadas por construtor (`IItensVendidosRepository` e o `IDiaRepository` da HU-002, pela busca sem bloqueio `buscarPorId`). O módulo `dia` passa a depender só da interface `IItensVendidosService`.

## Fronteiras com outras histórias

| História | O que entrega | O que fica de fora desta |
|---|---|---|
| HU-018 (esta) | Leitura da relação, rota, seção `Itens vendidos hoje` e tabela reaproveitável | Gravação do pedido, cancelamento, detalhe e CSV em si |
| HU-015 | Pedido, itens com nome e preço gravados, aba `Pedidos` e o registro | A relação |
| HU-017 | Lista de pedidos do dia e o cancelamento | A recarga da relação, ligada aqui |
| HU-007 | Estorno e `estornado_em`, que marca o cancelado | A relação |
| HU-010 | Detalhe do dia encerrado, com as seções de itens vendidos e de pedidos | A leitura da relação, fixada aqui |
| HU-011 | CSV do detalhe com o bloco de itens vendidos | A leitura da relação, fixada aqui |
| HU-019 | Resultado e totais por período | Itens por período, fora do escopo |
| HU-013 | Login e sessão | A proteção da rota |

## Rastreamento de Complexidade

Uma diferença do padrão, justificada: o módulo da relação não tem classe de Validation própria (Artigo XII), porque a única entrada é o `diaId` do caminho, já conferido pelo `IdRotaFormato` da HU-007, a mesma regra usada pelo resumo, pela listagem, pelo detalhe e pela exportação; uma Validation que só delegasse a ele seria código sem regra. A ordenação em Java em vez do SQL está justificada na pesquisa: independe da collation de cada ambiente.
