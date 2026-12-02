# Plano de Implementação: Imprimir e reimprimir pedido

**Identificador da funcionalidade**: `016-imprimir-e-reimprimir-pedido` | **Ramo de trabalho**: `docs/hu-016-imprimir-e-reimprimir-pedido` | **Data**: 2026-12-01 | **Spec**: [spec.md](./spec.md)
**Entrada**: Especificação da funcionalidade em `/specs/016-imprimir-e-reimprimir-pedido/spec.md`

## Resumo

Esta funcionalidade entrega a janela do pedido com o cupom, `Imprimir` e `Fechar`, e a leitura de um pedido `GET /api/v1/dias/{diaId}/pedidos/{pedidoId}`. Na tela, o sucesso do registro da HU-015 passa a abrir a `JanelaPedido` com o `PedidoDTO` da resposta, no lugar do aviso `Pedido N registrado.`; a reimpressão abre a mesma janela pela lista da HU-017 e lê o pedido no servidor. `Imprimir` usa o `imprimir(modo)` da spec 011 com o modo novo `pedido`, que mostra só o cupom em 80 mm e fundo branco. No servidor, o `PedidoDTO` ganha `cancelado` e `canceladoEm`, lidos do `estornado_em` da venda ligada, e o `PedidoService` ganha a leitura somente de leitura. Não há tabela nem migration nova.

## Contexto Técnico

- **Linguagem e versão**: Java 25 no back-end, JavaScript com React 19 no front-end.
- **Dependências principais**: Spring Boot 4.1 com `JdbcTemplate` e SQL explícito, sem Spring Data JPA. React com Vite.
- **Armazenamento**: PostgreSQL. Sem migration.
- **Testes**: JUnit 5 com Mockito, Testcontainers com PostgreSQL real, Vitest e Playwright em computador e em largura de celular, com `window.print` substituído por registro e `page.emulateMedia({ media: 'print' })`.
- **Plataforma alvo**: aplicação web responsiva, no balcão em computador, tablet e celular, com impressora de cupom de 80 mm ou impressora comum.
- **Tipo de projeto**: aplicação web com `bendito-delivary-api` e `bendito-delivary-app`.
- **Metas de desempenho**: a janela abre no registro sem nova requisição; a leitura de um pedido é uma consulta por chave, percebida como imediata. Sem meta numérica.
- **Restrições**: só leitura em toda a história; nome e preço gravados; data e hora sem fuso do aparelho; proteção da rota pela HU-013; nada das HU-017 e HU-020 a HU-022 na janela.
- **Escala e âmbito**: um caixa, um restaurante, um administrador; dezenas de pedidos por dia, poucos itens por pedido.

## Verificação da Constituição

*Portão: precisa passar antes da pesquisa da Fase 0 e ser reconferido depois do desenho da Fase 1.*

Conferido contra `.specify/memory/constitution.md`.

- [x] Sem rastro de IA em commits, pedidos de merge, ramos, tags, comentários e documentos (Artigos IV e X)
- [x] Trabalho em ramo próprio a partir de `dev`, entregue por pedido de merge mesclado só pelo responsável (Artigo X)
- [x] Back-end na arquitetura `core/` mais `business/`, estendendo o módulo `pedido` da spec 015, injeção por construtor, sem JPA e sem mudar o `core/` (Artigos VI e XII)
- [x] Plano de testes: unitários, ponta a ponta de API com PostgreSQL real, Vitest e Playwright em computador e em largura de celular (Artigo XI)
- [x] Regras financeiras do Artigo VIII: imprimir não altera o caixa; cancelado é o pedido com a venda ligada estornada; valor recebido e troco só em dinheiro, informativos
- [x] Identidade visual do Artigo III: marca, lema `Feito no dia, feito com amor!`, fonte da marca no cupom; impressão em fundo claro
- [x] Texto da interface sem emoji, sem travessão, sem código de história e com acentuação correta (Artigos IV e VII)
- [x] Artefatos alinhados: cupom e impressão já estão no Artigo II e no protótipo validado. As divergências do protótipo estão abaixo, sem alterá-lo (Artigo IX)
- [x] Sem exclusão física e sem escrita: a história só lê (Artigo XII)
- [x] Sem migration nesta história (Artigo XII)
- [x] Impacto de versão: proposta de MINOR, rota nova e campo novo aditivo na resposta. A decisão é do responsável (Artigo X)

Observação sobre a base: o ramo parte da `dev`, com as specs 001 a 015. A implementação vem depois das HU-001 a HU-015 implementadas, em especial a HU-007 (estorno e `IdRotaFormato`), a HU-011 (impressão), a HU-013 (sessão) e a HU-015 (pedido).

Observação sobre os nomes das specs vizinhas: `PedidoController`, `PedidoService`, `IPedidoService`, `IPedidoRepository`, `PedidoRepositoryImpl`, `PedidoMapper`, `PedidoDTO`, `MensagensPedido`, `PedidosPage`, `FormPedido` e `pedidoService` seguem a spec 015; `IdRotaFormato`, `ILancamentoRepository.buscarPorIdNoDia` e `estornado_em` seguem a spec 007; `IDiaRepository.buscarPorId` e a constante `Dia não encontrado.` seguem a spec 002; `imprimir(modo)` em `src/utils/impressao.js`, a folha `src/styles/impressao.css` e o teste `tests/unit/impressao.test.js` seguem a spec 011; `constants/venda.js` segue a spec 003; o `http.js`, o `AbstractIntegrationTest` e o `RotasProtegidasIT` seguem a spec 013.

Observação sobre a HU-017 (spec 017): ela entrega a lista dos pedidos do dia (`ListaPedidos` na `PedidosPage`), com o botão `Reimprimir` de cada linha, e o cancelamento. Esta história entrega a `JanelaPedido` com o modo de leitura (`diaId`, `pedidoId`, `numero`), o `CupomPedido`, o `pedidoService.buscarPedido`, o `IPedidoRepository.buscarPorIdNoDia` e os campos `cancelado` e `canceladoEm`, que a spec 017 usa com estes nomes. As tarefas T033 e T034 são desta história, marcadas `[condicionado HU-017]`, e a HU-017 as executa por referência no pedido de merge do app dela, junto com o cenário 9 e o passo 3 do cenário 10 do guia rápido. O modo de leitura da janela (T032 e T035) não depende da lista e entra no segundo pedido desta história.

Observação sobre a leitura: `PedidoService.buscar(diaId, pedidoId)` é o ponto de entrada chamado pelo controlador, com `@Transactional(readOnly = true, isolation = REPEATABLE_READ)` nele. Ordem: `IdRotaFormato` e `IDiaRepository.buscarPorId` sem trava, senão a `EntidadeNaoEncontradaException` com a constante da HU-002; `IdRotaFormato` e `IPedidoRepository.buscarPorIdNoDia(pedidoId, diaId)`, com os itens na ordem de `posicao`, senão `PedidoNaoEncontradoException`; `ILancamentoRepository.buscarPorIdNoDia(lancamentoId, diaId)` da HU-007; `PedidoMapper` com `cancelado` igual a `estornadoEm != null` e `canceladoEm` igual a `estornadoEm`. A rota nova não usa a `DiaLancamentoGuard`, então responde também em dia encerrado.

Observação sobre o `PedidoDTO`: ganha `cancelado` (booleano) e `canceladoEm` (data e hora com fuso, ou nulo). Aparecem na leitura de um pedido, na resposta `201` do registro (sempre `false` e nulo) e na lista e no cancelamento da spec 017. Testes da spec 015 que conferem o conjunto de campos da resposta (`PedidoControllerIT.java`, da T016 dela) e o mapeamento (`PedidoServiceTest.java`, da T015 dela) são ajustados na T008. O teste `MensagensPedidoTest.java` (T010 dela) passa a contar 14 constantes, na T001.

Observação sobre o aviso da spec 015: o FR-022 da spec 015 dizia que o aviso `Pedido N registrado.` ficava até a HU-016. Esta história o retira e abre a janela no lugar (T026). Os testes da spec 015 que conferem o aviso ou que registram pela tela e seguem trabalhando na mesma aba passam a conferir a janela `Pedido N` e a fechá-la antes de seguir, sem mudar o que verificam (T027): `FormPedidoRegistro.test.jsx`, `FormPedidoEnvio.test.jsx`, `pedido-registrar-desktop.spec.js`, `pedido-registrar-mobile.spec.js`, `pedido-recusas-desktop.spec.js` e `pedido-recusas-mobile.spec.js` (passo 2 do cenário 12 dela, que registra no dia novo), `pedido-numeracao-desktop.spec.js` e `pedido-numeracao-mobile.spec.js`, e os executados por referência pela spec 015: `fechar-caixa-sem-lancamentos-desktop.spec.js`, `fechar-caixa-sem-lancamentos-mobile.spec.js` (spec 008), `cardapio-pedido-desktop.spec.js` e `cardapio-pedido-mobile.spec.js` (spec 014). Os textos das specs 015 afetados (FR-022, Clarifications, Assumptions, pesquisa, plano, contrato do front-end, guia rápido e tarefas T043, T046, T051 e T054) são ajustados nesta entrega da documentação (T036).

Observação sobre a impressão: a spec 011 criou `imprimir(modo)` com os modos `lista` e `detalhe`. Esta história acrescenta o modo `pedido` à folha `impressao.css` (T018) e um caso a `impressao.test.js` (T014), sem mudar os modos existentes nem os testes Playwright de impressão do histórico e do detalhe da spec 011. Se `imprimir` validar os modos aceitos, `pedido` entra na lista.

Observação sobre o protótipo: `CupomPedido.jsx` e o bloco `@media print` de `estilos.css` já trazem a janela, o cupom, os textos, a faixa `Pedido cancelado`, o modo `pedido` em 80 mm e o teste Playwright `pedidos` do protótipo. Divergências registradas, sem alterar o protótipo validado: (1) o protótipo escreve a data e a hora como `01/12/2026, 12:35`; a aplicação usa `dd/mm/aaaa às hh:mm`, por decisão do responsável de 01/12/2026 (data e hora completas); (2) o protótipo só mostra `<preço> cada` com quantidade maior que 1; a aplicação o mostra em toda linha, como pede a HU; (3) o protótipo não tem servidor, então não tem `Carregando o pedido.`, `Não foi possível carregar o pedido.` nem `Pedido não encontrado.`; (4) a janela do protótipo já mostra o seletor `Cupom` e `Comanda da cozinha`, `Imprimir cupom e comanda` (HU-020) e o WhatsApp (HU-021), que entram com as histórias delas; (5) o protótipo não fecha a janela pela tecla Esc nem prende o foco nela. As divergências 1 e 2 devem ser corrigidas no protótipo em pedido próprio, com o teste `pedidos` dele, decisão do responsável.

Observação sobre a entrega: dois pedidos de merge de código, cada um com os testes do código que leva. O primeiro, na `bendito-delivary-api`, leva T001 a T012, funciona sozinho pela API e executa os cenários 6, 7 e 8 do guia rápido. O segundo, na `bendito-delivary-app`, leva T013 a T032 e T035, depende do primeiro mesclado e executa os cenários 1 a 5 e os passos 1 e 2 do cenário 10. As T033 e T034 entram no pedido de merge do app da HU-017. A T036 entra no pedido de merge da documentação desta spec.

## Estrutura do Projeto

### Documentação desta funcionalidade

```text
specs/016-imprimir-e-reimprimir-pedido/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── api-ler-pedido.md
├── checklists/
│   └── requirements.md
├── spec.md
└── tasks.md
```

### Código-fonte de destino

```text
bendito-delivary-api/
├── src/main/java/br/com/beneditofogao/business/pedido/
│   ├── MensagensPedido.java (acrescenta PEDIDO_NAO_ENCONTRADO)
│   ├── PedidoNaoEncontradoException.java (novo)
│   ├── PedidoDTO.java (acrescenta cancelado e canceladoEm)
│   ├── PedidoMapper.java (preenche cancelado e canceladoEm)
│   ├── IPedidoRepository.java (acrescenta buscarPorIdNoDia)
│   ├── PedidoRepositoryImpl.java
│   ├── IPedidoService.java (acrescenta buscar)
│   ├── PedidoService.java
│   └── PedidoController.java (acrescenta o GET)
└── src/test/java/br/com/beneditofogao/business/
    ├── pedido/
    │   ├── MensagensPedidoTest.java (da spec 015, passa a 14 constantes)
    │   ├── PedidoControllerIT.java (da spec 015, ajustado para cancelado)
    │   ├── PedidoServiceTest.java (da spec 015, ajustado para cancelado)
    │   ├── PedidoLeituraServiceTest.java
    │   ├── PedidoLeituraIT.java
    │   └── PedidoCanceladoIT.java
    └── sessao/
        └── RotasProtegidasIT.java (da spec 013, ganha a linha da rota)

bendito-delivary-app/
├── src/
│   ├── components/
│   │   ├── CupomPedido.jsx (novo)
│   │   ├── JanelaPedido.jsx (novo)
│   │   └── FormPedido.jsx (da spec 015, sem o aviso, com a propriedade aoRegistrarPedido)
│   ├── pages/
│   │   └── PedidosPage.jsx (da spec 015, abre a janela no registro)
│   ├── services/
│   │   └── pedidoService.js (acrescenta buscarPedido)
│   ├── styles/
│   │   └── impressao.css (da spec 011, acrescenta o modo pedido)
│   └── utils/
│       ├── cupom.js (novo)
│       └── impressao.js (da spec 011, aceita o modo pedido)
└── tests/
    ├── unit/
    │   ├── cupom.test.js
    │   ├── impressao.test.js (da spec 011, ganha o caso pedido)
    │   ├── pedidoServiceLeitura.test.js
    │   ├── CupomPedido.test.jsx
    │   ├── JanelaPedido.test.jsx
    │   ├── JanelaPedidoImpressao.test.jsx
    │   ├── JanelaPedidoLeitura.test.jsx
    │   ├── PedidosPageCupom.test.jsx
    │   ├── FormPedidoRegistro.test.jsx (da spec 015, ajustado)
    │   └── FormPedidoEnvio.test.jsx (da spec 015, ajustado)
    └── e2e/
        ├── cupom-registro-desktop.spec.js
        ├── cupom-registro-mobile.spec.js
        ├── impressao-pedido-desktop.spec.js
        ├── impressao-pedido-mobile.spec.js
        ├── pedido-reimprimir-desktop.spec.js (condicionado à HU-017)
        ├── pedido-reimprimir-mobile.spec.js (condicionado à HU-017)
        ├── pedido-registrar-desktop.spec.js (da spec 015, ajustado)
        ├── pedido-registrar-mobile.spec.js (da spec 015, ajustado)
        ├── pedido-recusas-desktop.spec.js (da spec 015, ajustado)
        ├── pedido-recusas-mobile.spec.js (da spec 015, ajustado)
        ├── pedido-numeracao-desktop.spec.js (da spec 015, ajustado)
        ├── pedido-numeracao-mobile.spec.js (da spec 015, ajustado)
        ├── fechar-caixa-sem-lancamentos-desktop.spec.js (da spec 008, ajustado)
        ├── fechar-caixa-sem-lancamentos-mobile.spec.js (da spec 008, ajustado)
        ├── cardapio-pedido-desktop.spec.js (da spec 014, ajustado)
        └── cardapio-pedido-mobile.spec.js (da spec 014, ajustado)
```

**Decisão de estrutura**: o módulo `business/pedido` da spec 015 recebe a leitura; não há módulo novo. No app, `JanelaPedido` é o ponto de extensão onde as HU-020, HU-021 e HU-022 acrescentam o seletor e a comanda, o WhatsApp e a cópia da comanda; `CupomPedido` só desenha o cupom; as regras de texto ficam em `utils/cupom.js`.

## Fronteiras com outras histórias

| História | O que entrega | O que fica de fora desta |
|---|---|---|
| HU-016 (esta) | `JanelaPedido`, `CupomPedido`, modo de impressão `pedido`, leitura de um pedido, `cancelado` e `canceladoEm` no `PedidoDTO` | A lista dos pedidos, o cancelamento, a comanda, o WhatsApp |
| HU-015 | Registro, `PedidoDTO`, tabelas | O aviso `Pedido N registrado.`, retirado por esta |
| HU-007 | Estorno da venda e `estornado_em` | Nenhuma escrita |
| HU-011 | `imprimir(modo)` e a folha de impressão | Os modos `lista` e `detalhe`, que não mudam |
| HU-017 | Lista dos pedidos do dia, `Reimprimir`, cancelamento | A janela e o cupom |
| HU-020 | Comanda, seletor e `Imprimir cupom e comanda` na janela | O cupom |
| HU-021 | Mensagens do WhatsApp na janela | Nenhuma |
| HU-022 | `Copiar comanda em texto` na janela | Nenhuma |
| HU-013 | Login e sessão | A proteção da rota |

## Rastreamento de Complexidade

Sem violações. A leitura da venda ligada passa pela interface do repositório do lançamento, sem SQL do lançamento no módulo de pedido.
