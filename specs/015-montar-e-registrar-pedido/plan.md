# Plano de Implementação: Montar e registrar pedido

**Identificador da funcionalidade**: `015-montar-e-registrar-pedido` | **Ramo de trabalho**: `docs/hu-015-montar-e-registrar-pedido` | **Data**: 2026-12-01 | **Spec**: [spec.md](./spec.md)
**Entrada**: Especificação da funcionalidade em `/specs/015-montar-e-registrar-pedido/spec.md`

## Resumo

Esta funcionalidade entrega a aba `Pedidos` e a rota `POST /api/v1/dias/{diaId}/pedidos`. Na tela, o atendente escolhe itens ativos do cardápio, com busca sem acento, ajusta quantidades, vê o total em centavos exatos, informa cliente, telefone opcional, canal, forma de pagamento, valor recebido em dinheiro (com o `BlocoTroco` da HU-004) e observação. No servidor, numa única transação, o pedido é validado, o dia é travado e conferido pela guarda da HU-002, os itens são lidos do cardápio com `FOR SHARE`, o total é recalculado e comparado com o que a tela mostrou, o pedido recebe o maior número do dia mais 1, a venda ligada é lançada por `ILancamentoService.registrarVenda` com origem `PEDIDO` e descrição `Pedido N, <cliente>`, e o pedido e os itens são gravados com nome e preço do momento. As tabelas `pedido` e `item_pedido` nascem na migration V13.

## Contexto Técnico

- **Linguagem e versão**: Java 25 no back-end, JavaScript com React 19 no front-end.
- **Dependências principais**: Spring Boot 4.1 com `JdbcTemplate` e SQL explícito, sem Spring Data JPA. React com Vite.
- **Armazenamento**: PostgreSQL. Migration `V13__cria_pedido_e_item_pedido.sql`.
- **Testes**: JUnit 5 com Mockito, Testcontainers com PostgreSQL real, Vitest e Playwright em computador e em largura de celular.
- **Plataforma alvo**: aplicação web responsiva, no balcão em computador, tablet e celular.
- **Tipo de projeto**: aplicação web com `bendito-delivary-api` e `bendito-delivary-app`.
- **Metas de desempenho**: registro percebido como imediato, sem meta numérica da rota. O SC-001 é conferido pelos cenários 4 e 5 do guia rápido, em que nenhum valor em reais é digitado além do valor recebido.
- **Restrições**: pedido e venda na mesma transação; número único por dia sob a trava do dia; preço gravado; valores financeiros só na venda; mesmas regras da venda das HU-003 e HU-004; proteção da rota pela HU-013.
- **Escala e âmbito**: um caixa, um restaurante, um administrador; cardápio de dezenas de itens.

## Verificação da Constituição

*Portão: precisa passar antes da pesquisa da Fase 0 e ser reconferido depois do desenho da Fase 1.*

Conferido contra `.specify/memory/constitution.md`.

- [x] Sem rastro de IA em commits, pedidos de merge, ramos, tags, comentários e documentos (Artigos IV e X)
- [x] Trabalho em ramo próprio a partir de `dev`, entregue por pedido de merge mesclado só pelo responsável (Artigo X)
- [x] Back-end Java 25 com Spring Boot 4.1 na arquitetura `core/` mais `business/`, módulo `pedido` com Controller, DTO, Model, Mapper, Repository, Service e Validation e interfaces `I{Modulo}`, injeção por construtor, sem JPA e sem mudar o `core/` (Artigos VI e XII)
- [x] Plano de testes: unitários, ponta a ponta de API com PostgreSQL real, Vitest e Playwright em computador e em largura de celular (Artigo XI)
- [x] Regras financeiras do Artigo VIII: pedido com itens ativos, nome do cliente e ao menos um item; total como soma de preço por quantidade; preço gravado; venda automática com total, canal, forma e descrição com número e cliente; número sequencial que recomeça a cada dia; telefone opcional com DDD e 10 ou 11 números guardado só com dígitos; valor recebido não menor que o total, troco guardado com a venda e fora dos totais
- [x] Texto da interface sem emoji, sem travessão, sem código de história e com acentuação correta (Artigos III, IV e VII)
- [x] Artefatos alinhados: o pedido já está no Artigo II, no Artigo VIII e no protótipo validado. As divergências do protótipo estão abaixo, sem alterá-lo (Artigo IX)
- [x] Sem exclusão física: pedido e item do pedido não têm rota de exclusão; cancelar é estornar a venda (HU-017) (Artigo XII)
- [x] Migration versionada e revisada no pedido de merge (Artigo XII)
- [x] Impacto de versão: proposta de MINOR, rota e tabelas novas e aditivas. A decisão é do responsável (Artigo X)

Observação sobre a base: o ramo parte da `dev`, com as specs 001 a 014. A implementação vem depois das HU-001 a HU-007, da HU-013 e da HU-014 implementadas.

Observação sobre os nomes das specs vizinhas: `DiaLancamentoGuard`, `ILancamentoService.registrarVenda`, `LancamentoDTO`, `MensagensLancamento`, os códigos de canal e forma e `registradoEm` seguem as specs 002 a 005, já mescladas; `IdRotaFormato` e `estornado_em` seguem a spec 007; o `BlocoTroco` e `calcularTroco` seguem a spec 004; `constants/venda.js` e `lancamentoService` seguem a spec 003. Do cardápio, a spec 014 entrega `IItemCardapioRepository`, `ItemCardapioModel`, a rota `GET /api/v1/itens-cardapio` (só ativos sem parâmetro) e o `cardapioService.listar()` da tela; esta história acrescenta ao repositório do cardápio a leitura `listarPorIdsParaPedido(ids)`, com `FOR SHARE`, sem mudar as rotas nem os métodos da 014. A navegação por abas é o estado `aba` de `src/App.jsx` (HU-001 e HU-002), com os botões em `src/components/Cabecalho.jsx` (nome da spec 013); esta história só acrescenta a aba `Pedidos`, entre `Vendas do dia` e `Cardápio`.

Observação sobre a sessão: a rota nasce protegida pelo `SessaoFiltro` da HU-013, que responde `401` antes de qualquer verificação desta especificação. Os testes de API usam a sessão do `AbstractIntegrationTest` da HU-013, os testes de tela o estado de `tests/e2e/apoio/sessao.setup.js`, e o `pedidoService` usa o `http.js`. A linha da rota no `RotasProtegidasIT` é desta história (T058).

Observação sobre a relação pedido e venda: o pedido aponta para a venda por `lancamento_id` (único e obrigatório) e não copia valor, canal, forma, recebido nem troco, que são lidos da venda por junção na resposta. A venda continua sendo a única fonte dos totais (HU-006), da listagem (HU-007), do fechamento (HU-008), do histórico (HU-009) e das exportações (HU-011). O cancelado do pedido vem de `estornado_em` da venda ligada e é definido pela HU-017.

Observação sobre o lançamento: `ILancamentoService` ganha a sobrecarga `registrarVenda(String diaId, LancamentoDTO entrada, OrigemLancamento origem)`. A versão de dois argumentos da HU-003, chamada pelo ponto de entrada `registrar` da HU-005, continua com a mesma assinatura e delega com `OrigemLancamento.MANUAL`, sem mudar regra nem mensagem. O enum `OrigemLancamento` nasce aqui, em `business/lancamento`, e passa a ser o único lugar dos dois valores. As duas assinaturas têm `@Transactional` e são chamadas de fora da classe; a transação do pedido é aberta em `PedidoService.registrar`, o ponto de entrada chamado pelo controlador, e a venda participa dela.

Observação sobre a validação: `PedidoValidation` confere o corpo sem banco, na ordem do contrato, e lança `FieldValidationException`. Ela reaproveita as mensagens de canal, forma e valor recebido de `MensagensLancamento`. A regra de formato do texto decimal (expressão, casas e teto), hoje interna à `LancamentoValidation`, é extraída para a classe `ValorDecimalFormato` em `business/lancamento`, usada pela `LancamentoValidation` e pela `PedidoValidation`, sem mudar mensagem nem comportamento da venda (T003). As mensagens novas ficam em `MensagensPedido`. A recusa por preço alterado é `BusinessException`; a de item indisponível é `FieldValidationException` em `itens`.

Observação sobre a numeração: `IPedidoRepository.proximoNumero(diaId)` faz `SELECT COALESCE(MAX(numero), 0) + 1 FROM pedido WHERE dia_id = ?` depois que a guarda travou o dia com `FOR UPDATE`. A restrição `UNIQUE (dia_id, numero)` é a rede de proteção, provada pelo teste de registros simultâneos.

Observação sobre o painel e a listagem: a aba `Pedidos` não mostra nem pede o resumo nem a listagem. Eles são pedidos quando a aba de vendas do dia volta a ser exibida (FR-015 da spec 006 e a recarga da spec 007). A spec 006 dizia que a HU-015 pediria o resumo depois de registrar; esse texto é ajustado nesta entrega (T057).

Observação sobre o protótipo: `Pedidos.jsx`, `BlocoTroco.jsx`, `App.jsx` (`registrarPedido`) e `utils.js` (`soDigitos`, `telefoneValido`) já trazem a tela, os textos, a descrição `Pedido N, <cliente>` e a numeração pelo maior número do dia mais 1, e o teste Playwright `pedidos` do protótipo os cobre. Divergências registradas, sem alterar o protótipo validado: (1) o protótipo abre o cupom ao registrar, que é da HU-016; a aplicação mostra `Pedido N registrado.` até ela, e a HU-016 troca o aviso pela janela do cupom (spec 016, T026 e T027); (2) o protótipo não tem servidor, então não tem a recusa por preço alterado, por item indisponível, por dia encerrado nem os textos de carregamento e de falha; (3) o protótipo não limita a quantidade a 999 nem o total a R$ 99.999,99; (4) a lista `Pedidos de hoje` e `Itens vendidos hoje` da mesma aba são das HU-017 e HU-018; (5) o protótipo escreve `N itens` também para 1 item na lista de pedidos, que é da HU-017 e está sendo corrigido em sessão paralela.

Observação sobre as specs vizinhas: (1) a spec 006 (spec, plano e T046) passa a dizer que a HU-015 não pede o resumo, porque o painel não está na aba de pedidos (T047); (2) o passo 4 do cenário 6 do guia rápido da spec 008, condicionado à HU-015 nas tarefas T037 e T038 dela, é executado por referência na T055 desta história, no segundo pedido de merge; (3) nenhum teste das specs 001 a 011 quebra: a rota é nova, a sobrecarga não muda a assinatura usada por eles e a V13 só amplia os valores aceitos em `origem`. Os testes da HU-003 que conferem `origem` `MANUAL` continuam valendo; (4) a aba `Pedidos` nova na navegação muda os testes Vitest e Playwright da navegação que contam ou listam as abas, das HU-001, HU-002 e HU-014: eles são ajustados na T036; (5) as tarefas T051, T052 e T053 da spec 014, condicionadas a esta história, são executadas por referência na T059 (primeiro pedido, `ItemCardapioPedidoIT.java`) e na T060 (segundo pedido, `cardapio-pedido-desktop.spec.js` e `cardapio-pedido-mobile.spec.js`); (6) o `RotasProtegidasIT.java` da HU-013 ganha a linha da rota nova na T058.

Observação sobre a entrega: dois pedidos de merge, cada um com os testes do código que leva. O primeiro, na `bendito-delivary-api`, leva a Preparação e o back-end das Histórias 2, 3 e 4 (T001 a T026), funciona sozinho pela API e executa os cenários 10 e 15 e os passos `API` dos cenários 4, 5, 6, 7, 11, 12 e 13. O segundo, na `bendito-delivary-app`, leva a tela das Histórias 1 a 5 (T027 a T056) e executa os cenários 1 a 17. A T057 é desta especificação e entra no pedido de merge da documentação.

## Estrutura do Projeto

### Documentação desta funcionalidade

```text
specs/015-montar-e-registrar-pedido/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── api-registrar-pedido.md
├── checklists/
│   └── requirements.md
├── spec.md
└── tasks.md
```

### Código-fonte de destino

```text
bendito-delivary-api/
├── src/main/java/br/com/beneditofogao/business/
│   ├── cardapio/
│   │   ├── IItemCardapioRepository.java (acrescenta listarPorIdsParaPedido)
│   │   └── ItemCardapioRepositoryImpl.java
│   ├── lancamento/
│   │   ├── OrigemLancamento.java (novo)
│   │   ├── ValorDecimalFormato.java (extraído da LancamentoValidation)
│   │   ├── LancamentoValidation.java (passa a usar ValorDecimalFormato)
│   │   ├── ILancamentoService.java (sobrecarga de registrarVenda)
│   │   └── LancamentoService.java
│   └── pedido/
│       ├── PedidoModel.java
│       ├── ItemPedidoModel.java
│       ├── PedidoEntradaDTO.java
│       ├── ItemPedidoEntradaDTO.java
│       ├── PedidoDTO.java
│       ├── ItemPedidoDTO.java
│       ├── PedidoMapper.java
│       ├── MensagensPedido.java
│       ├── IPedidoValidation.java
│       ├── PedidoValidation.java
│       ├── IPedidoRepository.java
│       ├── PedidoRepositoryImpl.java
│       ├── IPedidoService.java
│       ├── PedidoService.java
│       └── PedidoController.java
├── src/main/resources/db/migration/
│   └── V13__cria_pedido_e_item_pedido.sql
└── src/test/java/br/com/beneditofogao/business/
    ├── lancamento/
    │   ├── LancamentoOrigemPedidoTest.java
    │   └── ValorDecimalFormatoTest.java
    └── pedido/
        ├── MensagensPedidoTest.java
        ├── PedidoValidationTest.java
        ├── PedidoServiceTest.java
        ├── PedidoControllerIT.java
        ├── PedidoRecusasIT.java
        ├── PedidoCardapioIT.java
        ├── PedidoNumeracaoIT.java
        ├── PedidoDiaEncerradoIT.java
        ├── PedidoRestricoesBancoIT.java
        └── PedidoIntegracaoCaixaIT.java

bendito-delivary-app/
├── src/
│   ├── pages/
│   │   └── PedidosPage.jsx
│   ├── components/
│   │   ├── CardapioPedido.jsx
│   │   └── FormPedido.jsx
│   ├── services/
│   │   └── pedidoService.js
│   └── utils/
│       └── pedido.js
└── tests/
    ├── unit/
    │   ├── pedido.test.js
    │   ├── pedidoService.test.js
    │   ├── CardapioPedido.test.jsx
    │   ├── CardapioPedidoBusca.test.jsx
    │   ├── FormPedido.test.jsx
    │   ├── FormPedidoRegistro.test.jsx
    │   ├── FormPedidoRecusas.test.jsx
    │   ├── FormPedidoEnvio.test.jsx
    │   └── PedidosPage.test.jsx
    └── e2e/
        ├── fechar-caixa-sem-lancamentos-desktop.spec.js (da spec 008, completado por referência na T055)
        ├── fechar-caixa-sem-lancamentos-mobile.spec.js (da spec 008, completado por referência na T055)
        ├── pedido-montar-desktop.spec.js
        ├── pedido-montar-mobile.spec.js
        ├── pedido-busca-desktop.spec.js
        ├── pedido-busca-mobile.spec.js
        ├── pedido-registrar-desktop.spec.js
        ├── pedido-registrar-mobile.spec.js
        ├── pedido-recusas-desktop.spec.js
        ├── pedido-recusas-mobile.spec.js
        ├── pedido-numeracao-desktop.spec.js
        └── pedido-numeracao-mobile.spec.js
```

**Decisão de estrutura**: módulo `business/pedido`, no padrão do módulo `cardapio`. O `PedidoController` não herda do `GenericController`, para não expor leitura, alteração nem exclusão: o único caminho é o registro. O `PedidoService` depende das interfaces `IPedidoValidation`, `IPedidoRepository`, `IItemCardapioRepository`, `ILancamentoService` e da guarda `DiaLancamentoGuard`, injetadas por construtor.

## Fronteiras com outras histórias

| História | O que entrega | O que fica de fora desta |
|---|---|---|
| HU-015 (esta) | Aba `Pedidos`, rota de registro, tabelas `pedido` e `item_pedido`, venda ligada com origem `PEDIDO` | Cupom, lista e cancelamento, itens vendidos, comanda, WhatsApp |
| HU-001 e HU-002 | Dia em andamento, leitura do dia atual, guarda de dia encerrado | A gravação do pedido |
| HU-003, HU-004 e HU-005 | Venda, valor recebido, troco, códigos, mensagens e `registrarVenda` | A rota de venda manual, que não muda |
| HU-006 e HU-007 | Painel e listagem, que mostram a venda do pedido | Pedir o resumo e a listagem a partir da aba de pedidos |
| HU-014 | Cardápio e listagem dos itens ativos | A tela do cardápio |
| HU-016 | Pré-visualização e impressão do cupom, a partir do `PedidoDTO`, no lugar do aviso, e os campos `cancelado` e `canceladoEm` | O aviso `Pedido N registrado.` provisório, que ela retira |
| HU-017 | Lista dos pedidos do dia, cancelado e cancelamento | A numeração, que já conta os cancelados |
| HU-018 | Itens vendidos, a partir de `item_pedido` | A gravação do nome e do preço |
| HU-010 | Pedidos no detalhe do dia encerrado, a partir de `pedido` e `item_pedido` | A leitura de dias encerrados |
| HU-013 | Login e sessão | A proteção da rota |

## Rastreamento de Complexidade

Sem violações. A leitura do cardápio pelo módulo de pedido passa pela interface do repositório do cardápio, sem SQL do cardápio no módulo de pedido.
