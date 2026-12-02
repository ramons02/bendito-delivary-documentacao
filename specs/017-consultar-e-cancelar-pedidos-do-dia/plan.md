# Plano de Implementação: Consultar e cancelar pedidos do dia

**Identificador da funcionalidade**: `017-consultar-e-cancelar-pedidos-do-dia` | **Ramo de trabalho**: `docs/hu-017-consultar-e-cancelar-pedidos-do-dia` | **Data**: 2026-12-01 | **Spec**: [spec.md](./spec.md)
**Entrada**: Especificação da funcionalidade em `/specs/017-consultar-e-cancelar-pedidos-do-dia/spec.md`

## Resumo

Esta funcionalidade entrega a seção `Pedidos de hoje` na aba `Pedidos` e duas rotas no recurso de pedidos da HU-015: `GET /api/v1/dias/{diaId}/pedidos`, que lista os pedidos do dia com a situação, e `POST /api/v1/dias/{diaId}/pedidos/{pedidoId}/cancelamento`, que cancela o pedido estornando a venda ligada pelo `estornar` da HU-007. O cancelado não é gravado no pedido: é derivado de `estornado_em` da venda ligada, então estornar a venda pela listagem de movimentações também cancela o pedido, sem mudar o estorno. Não há migration nova.

## Contexto Técnico

- **Linguagem e versão**: Java 25 no back-end, JavaScript com React 19 no front-end.
- **Dependências principais**: Spring Boot 4.1 com `JdbcTemplate` e SQL explícito. React com Vite.
- **Armazenamento**: PostgreSQL. Sem migration. Lê `pedido` e `item_pedido` (V13) e `lancamento.estornado_em` (V8).
- **Testes**: JUnit 5 com Mockito, Testcontainers com PostgreSQL real, Vitest e Playwright em computador e em largura de celular.
- **Plataforma alvo**: aplicação web responsiva, no balcão em computador, tablet e celular.
- **Tipo de projeto**: aplicação web com `bendito-delivary-api` e `bendito-delivary-app`.
- **Metas de desempenho**: lista e cancelamento percebidos como imediatos; dezenas de pedidos por dia, lidos em duas consultas (pedidos e itens), sem uma consulta por pedido. O SC-006 é conferido pelo cenário 3 do guia rápido (`Cancelar pedido` e `Confirmar cancelamento`).
- **Restrições**: cancelado derivado da venda; estorno pela regra da HU-007 sob a trava do dia; nenhuma mudança no `core/` nem no estorno; rotas protegidas pela HU-013.
- **Escala e âmbito**: um caixa, um restaurante, um administrador.

## Verificação da Constituição

*Portão: precisa passar antes da pesquisa da Fase 0 e ser reconferido depois do desenho da Fase 1.*

Conferido contra `.specify/memory/constitution.md`.

- [x] Sem rastro de IA em commits, pedidos de merge, ramos, tags, comentários e documentos (Artigos IV e X)
- [x] Trabalho em ramo próprio a partir de `dev`, entregue por pedido de merge mesclado só pelo responsável (Artigo X)
- [x] Back-end Java 25 com Spring Boot 4.1 no módulo `business/pedido` da spec 015, com interfaces `I{Modulo}`, injeção por construtor, sem JPA e sem mudar o `core/` (Artigos VI e XII)
- [x] Plano de testes: unitários, ponta a ponta de API com PostgreSQL real, Vitest e Playwright em computador e em largura de celular (Artigo XI)
- [x] Regras financeiras do Artigo VIII: cancelar é estornar a venda ligada, com o mesmo comportamento do estorno; estornar pela listagem também cancela; a venda estornada sai de todos os totais e continua visível com data e hora; dia encerrado não muda
- [x] Texto da interface sem emoji, sem travessão, sem código de história e com acentuação correta, com `1 item` no singular (Artigos III, IV e VII)
- [x] Artefatos alinhados: o cancelamento já está no Artigo VIII e no protótipo validado. As divergências do protótipo estão abaixo, sem alterá-lo (Artigo IX)
- [x] Sem exclusão física: o cancelamento grava só `estornado_em` (Artigo XII)
- [x] Sem migration nova (Artigo XII)
- [x] Impacto de versão: proposta de MINOR, rotas novas e o `PedidosDiaDTO` novo, aditivos. A decisão é do responsável (Artigo X)

Observação sobre a base: o ramo parte da `dev`, com as specs 001 a 016. A implementação vem depois das HU-001 a HU-007, HU-013, HU-014, HU-015 e HU-016 implementadas.

Observação sobre os nomes das specs vizinhas: `IdRotaFormato`, `estornado_em`, `ILancamentoService.estornar(diaId, lancamentoId)` e as mensagens do estorno seguem a spec 007; `DiaLancamentoGuard`, `IDiaRepository.buscarPorId` e as mensagens de dia seguem a spec 002; `PedidoDTO`, `PedidoMapper`, `PedidoController`, `PedidoService`, `PedidosPage`, `FormPedido`, `pedidoService` e `constants/venda.js` seguem as specs 015 e 003. Da spec 016 esta história usa os campos `cancelado` e `canceladoEm` do `PedidoDTO`, a `PedidoNaoEncontradoException` com a constante `Pedido não encontrado.` (`MensagensPedido` com 14 constantes), o `IPedidoRepository.buscarPorIdNoDia(pedidoId, diaId)`, a `JanelaPedido` no modo de reimpressão (`diaId`, `pedidoId`, `numero`), o estado da `PedidosPage` que diz qual janela está aberta e a propriedade `aoRegistrarPedido` do `FormPedido`. Para a spec 018, a `ListaPedidos` chama a propriedade `aoCancelarPedido` depois de cada cancelamento confirmado, e a `PedidosPage` a usa para pedir de novo a relação de itens vendidos.

Observação sobre a sessão: as duas rotas nascem protegidas pelo `SessaoFiltro` da HU-013. As linhas delas no `RotasProtegidasIT` são desta história (T014). Os testes de API usam a sessão do `AbstractIntegrationTest`, os de tela o estado de `tests/e2e/apoio/sessao.setup.js`, e o `pedidoService` usa o `http.js`.

Observação sobre o cancelado: `cancelado` e `canceladoEm` vêm de `lancamento.estornado_em` da venda ligada e entram no `PedidoDTO` pela spec 016, em todas as respostas: o registro da spec 015 devolve `false` e `null`; a leitura de um pedido da spec 016, a lista e o cancelamento devolvem a situação real. A situação é montada pelo mesmo `PedidoMapper` nas quatro rotas; a lista a lê pela junção de `listarPorDia`.

Observação sobre o cancelamento: `PedidoService.cancelar` abre a transação no ponto de entrada, confere o dia (formato e existência pelo `IdRotaFormato` e pelo `buscarPorId`), chama a `DiaLancamentoGuard` (trava e dia em andamento), confere o `pedidoId` e lê o pedido no dia por `IPedidoRepository.buscarPorIdNoDia(pedidoId, diaId)` e a venda ligada por `ILancamentoRepository.buscarPorIdNoDia` (a leitura da spec 016), recusa o já cancelado e chama `ILancamentoService.estornar(diaId, String.valueOf(lancamentoId))`, que participa da mesma transação (propagação padrão) e chama a guarda de novo, sem efeito porque a linha já está travada pela mesma transação. Depois, lê o pedido de novo e devolve o DTO. O estorno da HU-007 não muda: o FR-011 vale porque o cancelado é derivado. A HU-007 previa (T048 dela e observação do plano) que a HU-017 estenderia o `estornar`; isso não é mais necessário, e o texto da spec 007 é ajustado nesta entrega (T037).

Observação sobre a lista: `PedidoService.listar` abre transação somente de leitura com `REPEATABLE_READ`, confere o dia sem trava e chama `listarPorDia` e `listarItensPorPedidos`, devolvendo `PedidosDiaDTO` (`diaId`, `estado`, `itens`). Dia encerrado responde `200` com `estado` `ENCERRADO`, como a listagem da HU-007.

Observação sobre a guarda da HU-002: a T034 da spec 002 (integrar a guarda ao cancelamento de pedido da HU-017) é executada por referência na T012 desta história, que chama a guarda no `PedidoService.cancelar`, e é provada pela T008 (`PedidoCancelamentoIT.java`).

Observação sobre as specs vizinhas: (1) a spec 015 deixou para esta história o passo de `GET` do `PedidoRecusasIT.java` (T020 dela): o `GET` passa a responder `200` com a lista e o teste continua conferindo a recusa de `PUT`, `PATCH` e `DELETE` (T015); (2) os campos `cancelado` e `canceladoEm` no registro, e os ajustes dos testes de registro da spec 015 que eles pedem, são da spec 016; o `PedidoService` já recebe `IDiaRepository` e `ILancamentoRepository` pela spec 016, então esta história não muda o construtor nem o teste unitário do serviço de registro; (3) `MensagensPedido` passa de 14 (depois da spec 016) para 15 constantes, e o `MensagensPedidoTest.java` (T010 da spec 015) ganha a nova (T003); (4) a `PedidosPage` passa a pedir a lista, então os testes Vitest da spec 015 que montam a página (`PedidosPage.test.jsx` e `FormPedidoRecusas.test.jsx`, T033 e T047 dela) ganham o simulado de `pedidoService.listar`, e os testes Playwright da spec 015 que usam interceptação de rota em `/api/v1/dias/*/pedidos` passam a distinguir `GET` de `POST` (`pedido-registrar-desktop.spec.js`, `pedido-recusas-desktop.spec.js` e `pedido-recusas-mobile.spec.js`), sem mudar o que verificam (T034); (5) o `RotasProtegidasIT.java` da HU-013 ganha as duas rotas (T014); (6) o passo 5 do cenário 10 do guia rápido da spec 006 é executado por referência na T027 (`pedido-cancelar-desktop.spec.js`); (7) as tarefas T026 a T031 da spec 010, condicionadas às HU-015, HU-017 e HU-018, continuam com a spec 010 como dona; esta história só define que a marca de cancelado é `estornado_em` da venda ligada, que o `listarPedidos` dela lê pela mesma junção; (8) no repositório de documentação, o guia rápido da spec 015 (passo 4 do cenário 10) e as passagens da spec 007 que diziam que a HU-017 estende o `estornar` são ajustados (T037); (9) os testes Playwright de reimpressão pela lista da spec 016, condicionados à HU-017 e de dono único lá, entram no pedido de merge do app desta história, executados por referência nas T030 e T031, com o cenário 9 e o passo 3 do cenário 10 do guia rápido dela. Os testes do estorno da HU-007 não mudam.

Observação sobre o protótipo: `Pedidos.jsx` e `App.jsx` (`estornar`, que marca o pedido cancelado junto da venda) já trazem a seção `Pedidos de hoje`, `Ainda não houve pedidos hoje.`, a linha `Pedido N`, cliente, `hh:mm · 1 item · <forma>`, total e `Cancelado`, os botões `Reimprimir`, `WhatsApp` e `Cancelar pedido`, a confirmação `Confirmar cancelamento` e `Voltar`, e o cancelamento pelo estorno, e o teste Playwright `pedidos` do protótipo os cobre, inclusive o estorno pela listagem. Divergências registradas, sem alterar o protótipo validado: (1) o protótipo mostra `WhatsApp` já, abrindo a mesma janela do cupom com o aviso de WhatsApp; a aplicação só mostra o botão com a HU-021 (Decidido, confirmado pelo responsável em 02/12/2026); (2) o protótipo não move o foco ao abrir e ao fechar a confirmação nem depois de cancelar; (3) o protótipo não tem carregamento, falha da lista, falha do cancelamento nem recusas do servidor, por não ter servidor; (4) o protótipo grava `canceladoEm` no pedido, e a aplicação o deriva da venda.

Observação sobre a entrega: três pedidos de merge com código e um de documentação. O primeiro, na `bendito-delivary-api`, leva as Fases 1 a 3 (T001 a T015), funciona sozinho pela API e executa os cenários 9, 10 e 11 e os passos `API` dos cenários 1, 4, 6, 7 e 8. O segundo, na `bendito-delivary-app`, leva as Fases 4 a 8 (T016 a T034), com os testes de reimpressão pela lista da spec 016 por referência, e executa os cenários 1 a 8, 12 e 13 inteiros e o 15. As tarefas condicionadas à HU-021 (T035 e T036) entram no pedido de merge do app da HU-021, executadas por referência na T014 e na T015 da spec 021, e executam o cenário 14. A T037 entra no pedido de merge da documentação desta spec.

## Estrutura do Projeto

### Documentação desta funcionalidade

```text
specs/017-consultar-e-cancelar-pedidos-do-dia/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── api-pedidos-do-dia-e-cancelamento.md
├── checklists/
│   └── requirements.md
├── spec.md
└── tasks.md
```

### Código-fonte de destino

```text
bendito-delivary-api/
├── src/main/java/br/com/beneditofogao/business/pedido/
│   ├── MensagensPedido.java (uma constante nova)
│   ├── PedidosDiaDTO.java (novo)
│   ├── PedidoMapper.java (lista do dia)
│   ├── IPedidoRepository.java e PedidoRepositoryImpl.java (listarPorDia, listarItensPorPedidos)
│   ├── IPedidoService.java e PedidoService.java (listar e cancelar)
│   └── PedidoController.java (GET da lista e POST do cancelamento)
└── src/test/java/br/com/beneditofogao/business/
    ├── pedido/
    │   ├── MensagensPedidoTest.java (ajustado)
    │   ├── PedidoListagemServiceTest.java
    │   ├── PedidoCancelamentoServiceTest.java
    │   ├── PedidoListagemIT.java
    │   ├── PedidoCancelamentoIT.java
    │   ├── PedidoCancelamentoConcorrenciaIT.java
    │   ├── PedidoEstornoPelaListagemIT.java
    │   └── PedidoRecusasIT.java (ajustado, da spec 015)
    └── sessao/
        └── RotasProtegidasIT.java (ajustado, da spec 013)

bendito-delivary-app/
├── src/
│   ├── constants/
│   │   └── listaPedidos.js
│   ├── utils/
│   │   └── listaPedidos.js
│   ├── services/
│   │   └── pedidoService.js (listar e cancelar)
│   ├── components/
│   │   └── ListaPedidos.jsx
│   └── pages/
│       └── PedidosPage.jsx (lista, cancelamento e abertura da janela)
└── tests/
    ├── unit/
    │   ├── listaPedidos.test.js
    │   ├── pedidoServiceLista.test.js
    │   ├── ListaPedidos.test.jsx
    │   ├── ListaPedidosCancelamento.test.jsx
    │   ├── PedidosPageLista.test.jsx
    │   ├── ListaPedidosWhatsApp.test.jsx (condicionado à HU-021)
    │   ├── PedidosPage.test.jsx (ajustado, da spec 015)
    │   └── FormPedidoRecusas.test.jsx (ajustado, da spec 015)
    └── e2e/
        ├── pedidos-lista-desktop.spec.js
        ├── pedidos-lista-mobile.spec.js
        ├── pedido-cancelar-desktop.spec.js
        ├── pedido-cancelar-mobile.spec.js
        ├── pedido-reimprimir-desktop.spec.js (da spec 016, condicionado à HU-017, executado aqui)
        ├── pedido-reimprimir-mobile.spec.js (da spec 016, condicionado à HU-017, executado aqui)
        ├── pedido-whatsapp-lista-desktop.spec.js (condicionado à HU-021)
        ├── pedido-whatsapp-lista-mobile.spec.js (condicionado à HU-021)
        ├── pedido-registrar-desktop.spec.js (ajustado, da spec 015)
        ├── pedido-recusas-desktop.spec.js (ajustado, da spec 015)
        └── pedido-recusas-mobile.spec.js (ajustado, da spec 015)
```

**Decisão de estrutura**: tudo no módulo `business/pedido` da spec 015, sem módulo novo. O `PedidoController` continua sem herdar do `GenericController` e ganha só as duas rotas. O `PedidoService` usa `IDiaRepository` e `ILancamentoRepository` (injetados pela spec 016), `IPedidoRepository`, `ILancamentoService` e `DiaLancamentoGuard` (da spec 015), todos por construtor, sem dependência nova. No front-end, a `ListaPedidos` só mostra e avisa ações; a `PedidosPage` guarda o estado e chama o serviço.

## Fronteiras com outras histórias

| História | O que entrega | O que fica de fora desta |
|---|---|---|
| HU-017 (esta) | Lista dos pedidos do dia, situação cancelado, cancelamento, botões da linha | A janela do pedido, as mensagens do WhatsApp, os itens vendidos |
| HU-015 | Pedido, venda ligada, numeração, aba `Pedidos`, `PedidoDTO` | O registro, que não muda além do DTO |
| HU-007 | Estorno, `estornado_em`, listagem de movimentações | O estorno, que não muda |
| HU-002 | Guarda do dia e mensagens de dia | A guarda, chamada aqui |
| HU-006 | Painel, pedido ao voltar à aba de vendas do dia | Pedir o resumo a partir da aba `Pedidos` |
| HU-016 | `JanelaPedido` com cupom, marca de cancelado, impressão e leitura de um pedido; `cancelado` e `canceladoEm` no `PedidoDTO` | Abrir a janela a partir da lista |
| HU-018 | Relação de itens vendidos sem os cancelados | Avisar que um cancelamento terminou (`aoCancelarPedido`) |
| HU-021 | Mensagens do WhatsApp na janela | O botão `WhatsApp` da lista, condicionado a ela |
| HU-010 | Pedidos no detalhe do dia encerrado, com `cancelado` | A definição do cancelado, usada lá |
| HU-013 | Login e sessão | A proteção das rotas |

## Rastreamento de Complexidade

Sem violações. O pedido chama o estorno pela interface do serviço de lançamento, sem SQL de lançamento fora das leituras por junção do repositório do pedido, que já lia a venda ligada na spec 015.
