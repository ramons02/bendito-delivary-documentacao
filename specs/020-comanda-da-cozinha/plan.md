# Plano de Implementação: Comanda da cozinha

**Identificador da funcionalidade**: `020-comanda-da-cozinha` | **Ramo de trabalho**: `docs/hu-020-comanda-da-cozinha` | **Data**: 2026-12-02 | **Spec**: [spec.md](./spec.md)
**Entrada**: Especificação da funcionalidade em `/specs/020-comanda-da-cozinha/spec.md`

## Resumo

Esta funcionalidade acrescenta à `JanelaPedido` da spec 016 o seletor `Modelo de impressão` (`Cupom` e `Comanda da cozinha`), o componente `ComandaPedido` e o botão `Imprimir cupom e comanda`. O conteúdo da comanda é montado por uma função pura única, `montarComanda(pedido)`, em `src/utils/comanda.js`, que a comanda impressa usa e que a comanda em texto da HU-022 reaproveita. `Imprimir` continua chamando `imprimir('pedido')` da spec 016, que imprime o modelo mostrado; `Imprimir cupom e comanda` mostra os dois modelos e chama o modo novo `ambos`, com quebra de página antes da comanda. É uma história só de tela: sem rota, sem mudança no servidor, sem tabela e sem migration.

## Contexto Técnico

- **Linguagem e versão**: JavaScript com React 19 no front-end. Sem mudança no back-end Java.
- **Dependências principais**: React com Vite; `flushSync` do `react-dom` para desenhar os dois modelos antes da impressão conjunta.
- **Armazenamento**: nenhum. A comanda é montada do `PedidoDTO` que a janela já tem (spec 016).
- **Testes**: Vitest e Playwright em computador e em largura de celular, com `window.print` substituído por registro e `page.emulateMedia({ media: 'print' })`, como as specs 011 e 016. Sem teste de API novo, porque o servidor não muda.
- **Plataforma alvo**: aplicação web responsiva, no balcão em computador, tablet e celular, com impressora de cupom de 80 mm ou impressora comum.
- **Tipo de projeto**: aplicação web; só `bendito-delivary-app` muda.
- **Metas de desempenho**: trocar o modelo e imprimir sem requisição ao servidor. Sem meta numérica.
- **Restrições**: só leitura; nenhum valor em reais na comanda; data e hora sem fuso do aparelho; nada das HU-021 e HU-022 muda na janela.
- **Escala e âmbito**: um caixa, um restaurante, um administrador; dezenas de pedidos por dia, poucos itens por pedido.

## Verificação da Constituição

*Portão: precisa passar antes da pesquisa da Fase 0 e ser reconferido depois do desenho da Fase 1.*

Conferido contra `.specify/memory/constitution.md`.

- [x] Sem rastro de IA em commits, pedidos de merge, ramos, tags, comentários e documentos (Artigos IV e X)
- [x] Trabalho em ramo próprio a partir de `dev`, entregue por pedido de merge mesclado só pelo responsável (Artigo X)
- [x] Back-end sem mudança: nenhuma rota, DTO, serviço nem migration (Artigos VI e XII)
- [x] Plano de testes: Vitest e Playwright em computador e em largura de celular; sem teste de API porque a API não muda (Artigo XI)
- [x] Regras do Artigo VIII: a comanda mostra número, hora, cliente, canal, itens e observação, sem preços nem forma de pagamento; imprimir não altera o pedido nem o caixa
- [x] Escopo do Artigo II: comanda da cozinha impressa; sem tela de cozinha nem envio automático à impressora
- [x] Identidade visual do Artigo III: impressão em fundo claro; a comanda não leva a marca nem o lema, que são do cupom, como no protótipo
- [x] Texto da interface sem emoji, sem travessão, sem código de história e com acentuação correta (Artigos IV e VII)
- [x] Artefatos alinhados: a comanda já está no Artigo II, no Artigo VIII e no protótipo validado. A data e a hora da comanda do protótipo são alinhadas a `dd/mm/aaaa às hh:mm` nesta entrega, com teste Playwright; as demais divergências estão abaixo, sem alterar o protótipo (Artigo IX)
- [x] Sem exclusão física e sem escrita (Artigo XII)
- [x] Sem migration (Artigo XII)
- [x] Impacto de versão: proposta de MINOR, funcionalidade nova de tela, compatível. A decisão é do responsável (Artigo X)

Observação sobre a base: o ramo parte da `dev`, com as specs 001 a 019. A implementação vem depois das HU-001 a HU-019 implementadas, em especial a HU-011 (impressão), a HU-016 (janela do pedido e cupom) e a HU-017 (lista com `Reimprimir`).

Observação sobre os nomes das specs vizinhas: `JanelaPedido`, `CupomPedido`, `utils/cupom.js` (`dataHoraCupom` e `nomeCanal`), o modo de impressão `pedido`, o estado pronto da janela e os testes `JanelaPedido.test.jsx`, `cupom-registro-desktop.spec.js`, `cupom-registro-mobile.spec.js`, `impressao-pedido-desktop.spec.js`, `impressao-pedido-mobile.spec.js`, `pedido-reimprimir-desktop.spec.js` e `pedido-reimprimir-mobile.spec.js` seguem a spec 016; `imprimir(modo)` em `src/utils/impressao.js`, a folha `src/styles/impressao.css` e `tests/unit/impressao.test.js` seguem a spec 011; `PedidoDTO` e `PedidosPage` seguem a spec 015; `ListaPedidos` e o botão `Reimprimir` seguem a spec 017; `constants/venda.js` segue a spec 003; o estado de sessão do Playwright segue a spec 013.

Observação sobre o conteúdo da comanda e a HU-022: `montarComanda(pedido)` devolve `{ numero, dataHora, canal, cliente, itens, observacao, cancelado }`, com `dataHora` já no formato `dd/mm/aaaa às hh:mm` (por `dataHoraCupom` da spec 016), `canal` já com o nome mostrado (por `nomeCanal` da spec 016), `itens` como lista de `{ quantidade, nome }` na ordem do pedido e `observacao` nula quando o pedido não tem. A spec 022 monta o texto a partir desse mesmo objeto: `textoComanda(pedido)`, em `src/utils/comandaTexto.js`, só formata em texto o que `montarComanda(pedido)` devolve. Os nomes `montarComanda` e `utils/comanda.js` são desta spec, dona única do conteúdo.

Observação sobre a janela: a `JanelaPedido` ganha o estado `modelo` (`cupom` ao abrir) e o estado `imprimindoAmbos`. No estado pronto da spec 016, ela desenha o seletor e, numa área `role="tabpanel"`, só o modelo escolhido; enquanto `imprimindoAmbos` é verdadeiro, desenha o cupom e a comanda, nesta ordem. `Imprimir cupom e comanda` liga `imprimindoAmbos` com `flushSync`, registra uma escuta única de `afterprint` que o desliga e chama `imprimir('ambos')`. Nos estados carregando, falha e não encontrado, nada desta história aparece. Os botões ficam na ordem do protótipo: `Fechar`, `Imprimir cupom e comanda` e `Imprimir`, todos com `nao-imprimir`. O foco inicial continua em `Imprimir`.

Observação sobre a impressão: a spec 011 criou `imprimir(modo)` e a spec 016 o modo `pedido`, que imprime só a janela do pedido, sem botões e em 80 mm. Como só o modelo escolhido está desenhado, o modo `pedido` já imprime a comanda quando ela está escolhida; a folha ganha só as regras da comanda no papel (bordas pretas). Esta história acrescenta o modo `ambos`: as mesmas regras do `pedido` e `break-before: page` na comanda. Se `imprimir` validar os modos aceitos, `ambos` entra na lista. Os modos `lista`, `detalhe` e `pedido` não mudam.

Observação sobre as specs vizinhas: a janela ganha o seletor e `Imprimir cupom e comanda`. Isso quebra os testes da spec 016 que procuram o botão `Imprimir` por nome sem correspondência exata (no Playwright, o nome casa por trecho e passa a achar dois botões) e os que conferem a volta do Tab dentro da janela, que agora passa pela aba escolhida e pelo botão novo. São ajustados na T011, sem mudar o que verificam: `JanelaPedido.test.jsx` (T020 dela), `cupom-registro-desktop.spec.js` e `cupom-registro-mobile.spec.js` (T022 e T023 dela), `impressao-pedido-desktop.spec.js` e `impressao-pedido-mobile.spec.js` (T029 e T030 dela) e `pedido-reimprimir-desktop.spec.js` e `pedido-reimprimir-mobile.spec.js` (T033 e T034 dela, executados pela spec 017). Os testes Vitest da spec 016 que usam `getByRole('button', { name: 'Imprimir' })` não quebram, porque o Testing Library compara o nome inteiro por padrão. Os testes de impressão da spec 011 não mudam. No repositório de documentação, o FR-006 da spec 016, o item de `Imprimir` do contrato do front-end dela e as tarefas T020, T022, T023, T029, T030, T033 e T034 dela recebem uma nota (T020 desta spec).

Observação sobre a HU-021 e a HU-022: elas acrescentam à mesma janela a seção `WhatsApp` (`AvisoWhatsApp`, spec 021) e, dentro dela, `Copiar comanda em texto` (spec 022), depois da área do modelo e antes dos botões da janela. O seletor desta história troca só a área do modelo (FR-007 da spec); a seção fica fora do `tabpanel` e não muda com o modelo. A ordem de implementação é 020, 021 e 022, então os testes delas já nascem procurando `Imprimir` com correspondência exata; a propriedade `focoInicial` que a spec 021 acrescenta à janela mantém, por omissão, o foco em `Imprimir` desta spec.

Observação sobre o protótipo: `CupomPedido.jsx` (funções `Comanda` e `CupomPedido`) e o bloco `@media print` de `estilos.css` já trazem o seletor `Cupom` e `Comanda da cozinha`, a comanda com `Cozinha`, `Pedido N`, `Pedido cancelado`, a linha de data e canal, `Cliente:`, a quantidade e o nome em destaque e o quadro `Observação`, `Imprimir cupom e comanda` com o modo `ambos` e a quebra de página, e o teste Playwright do bloco `Cupom e comanda da cozinha`. Alinhado nesta entrega (T019): a data e a hora da comanda saem em `dd/mm/aaaa às hh:mm` (`dataEHora`), no lugar de `01/12/2026, 12:35` (`dataHora`), com teste no mesmo bloco. Divergências que continuam, sem alterar o protótipo validado: (1) o protótipo desenha o cupom e a comanda sempre e esconde um deles por estilo; a aplicação desenha só o escolhido e os dois só na impressão conjunta, para que leitores de tela e testes não encontrem os textos repetidos; (2) o seletor do protótipo não responde às setas, a Home e a End nem liga as abas à área do modelo; (3) a comanda em texto do protótipo (`textoComanda` em `utils.js`) usava `dataHora`; é da HU-022 e foi alinhada na consolidação do lote (T015 da spec 022).

Observação sobre a entrega: um pedido de merge de código, na `bendito-delivary-app`, com T001 a T018, que executa todos os cenários do guia rápido, inclusive o 7 (reimpressão pela lista), porque as HU-016 e HU-017 já estão implementadas. As T019 e T020 entram no pedido de merge da documentação desta spec.

## Estrutura do Projeto

### Documentação desta funcionalidade

```text
specs/020-comanda-da-cozinha/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── janela-comanda.md
├── checklists/
│   └── requirements.md
├── spec.md
└── tasks.md
```

### Código-fonte de destino

```text
bendito-delivary-app/
├── src/
│   ├── components/
│   │   ├── ComandaPedido.jsx (novo)
│   │   └── JanelaPedido.jsx (da spec 016, ganha seletor, comanda e Imprimir cupom e comanda)
│   ├── styles/
│   │   └── impressao.css (da spec 011, regras da comanda e modo ambos)
│   └── utils/
│       ├── comanda.js (novo, montarComanda)
│       └── impressao.js (da spec 011, aceita o modo ambos)
└── tests/
    ├── unit/
    │   ├── comanda.test.js
    │   ├── impressao.test.js (da spec 011, ganha o caso ambos)
    │   ├── ComandaPedido.test.jsx
    │   ├── JanelaPedidoSeletor.test.jsx
    │   ├── JanelaPedidoAmbos.test.jsx
    │   └── JanelaPedido.test.jsx (da spec 016, ajustado)
    └── e2e/
        ├── comanda-desktop.spec.js
        ├── comanda-mobile.spec.js
        ├── impressao-comanda-desktop.spec.js
        ├── impressao-comanda-mobile.spec.js
        ├── comanda-reimprimir-desktop.spec.js
        ├── comanda-reimprimir-mobile.spec.js
        ├── cupom-registro-desktop.spec.js (da spec 016, ajustado)
        ├── cupom-registro-mobile.spec.js (da spec 016, ajustado)
        ├── impressao-pedido-desktop.spec.js (da spec 016, ajustado)
        ├── impressao-pedido-mobile.spec.js (da spec 016, ajustado)
        ├── pedido-reimprimir-desktop.spec.js (da spec 016, ajustado)
        └── pedido-reimprimir-mobile.spec.js (da spec 016, ajustado)
```

**Decisão de estrutura**: a `JanelaPedido` da spec 016 é o ponto de extensão; esta história não cria outra janela. `ComandaPedido` só desenha; a regra do conteúdo fica em `utils/comanda.js`, compartilhada com a HU-022.

## Fronteiras com outras histórias

| História | O que entrega | O que fica de fora desta |
|---|---|---|
| HU-020 (esta) | `ComandaPedido`, `montarComanda`, seletor, `Imprimir cupom e comanda`, modo de impressão `ambos` | O cupom, a leitura do pedido, a lista |
| HU-016 | `JanelaPedido`, `CupomPedido`, leitura de um pedido, `cancelado`, modo `pedido` | O seletor e a comanda |
| HU-015 | Registro e `PedidoDTO` | Nenhuma escrita |
| HU-011 | `imprimir(modo)` e a folha de impressão | Os modos `lista` e `detalhe`, que não mudam |
| HU-017 | Lista dos pedidos do dia e `Reimprimir` | Nenhuma |
| HU-021 | Mensagens do WhatsApp na janela | Nenhuma; a seção dela fica fora da área do modelo |
| HU-022 | `Copiar comanda em texto`, com o texto montado de `montarComanda` | A comanda impressa |
| HU-013 | Sessão | Nenhuma rota nova a proteger |

## Rastreamento de Complexidade

Sem violações. O `flushSync` é usado num único ponto, para que os dois modelos estejam desenhados antes de a janela de impressão do navegador abrir.
