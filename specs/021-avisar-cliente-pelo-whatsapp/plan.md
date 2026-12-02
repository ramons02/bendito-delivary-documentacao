# Plano de Implementação: Avisar o cliente pelo WhatsApp

**Identificador da funcionalidade**: `021-avisar-cliente-pelo-whatsapp` | **Ramo de trabalho**: `docs/hu-021-avisar-cliente-pelo-whatsapp` | **Data**: 2026-12-02 | **Spec**: [spec.md](./spec.md)
**Entrada**: Especificação da funcionalidade em `/specs/021-avisar-cliente-pelo-whatsapp/spec.md`

## Resumo

Esta funcionalidade acrescenta à `JanelaPedido` da spec 016 a seção `WhatsApp` (`AvisoWhatsApp`), com as três mensagens prontas, a prévia, o telefone mascarado, o link `Abrir no WhatsApp` para `https://wa.me/55<telefone>?text=<mensagem>` e o botão `Copiar mensagem` (`BotaoCopiar`). As mensagens são montadas na tela por funções puras (`utils/whatsapp.js`) a partir do `PedidoDTO` que a janela já tem, sem rota nova, sem chamada ao servidor e sem migration. A seção só aparece para pedido pronto e não cancelado. O botão `WhatsApp` da lista de pedidos do dia, deixado pela spec 017 em tarefas condicionadas a esta história, entra no mesmo pedido de merge do app e abre a janela com o foco na seção.

## Contexto Técnico

- **Linguagem e versão**: JavaScript com React 19 no front-end. Nenhuma mudança no back-end em Java 25.
- **Dependências principais**: React com Vite. A API da área de transferência do navegador (`navigator.clipboard.writeText`), com alternativa por seleção de texto e `document.execCommand('copy')` quando ela não estiver disponível, como o protótipo.
- **Armazenamento**: nenhum. Nada é gravado no servidor nem no navegador. Sem migration.
- **Testes**: Vitest para as funções puras e os componentes; Playwright em computador e em largura de celular, com permissão de área de transferência concedida ao contexto do navegador e a abertura de outra aba conferida pelo atributo do link e pelo evento `popup`.
- **Plataforma alvo**: aplicação web responsiva, no balcão em computador, tablet e celular. No celular, o endereço `wa.me` abre o aplicativo do WhatsApp.
- **Tipo de projeto**: aplicação web; só `bendito-delivary-app` muda.
- **Metas de desempenho**: troca de mensagem e cópia percebidas como imediatas, sem requisição. O SC-001 é conferido pelo cenário 1 do guia rápido (escolha da mensagem e `Abrir no WhatsApp`).
- **Restrições**: sem API do WhatsApp, sem envio automático e sem guardar mensagens (Artigos II e VIII); telefone só com dígitos e `55` no link (Artigo VIII); nada impresso da seção; nenhuma mudança no cupom da spec 016.
- **Escala e âmbito**: um caixa, um restaurante, um administrador; pedidos com poucos itens.

## Verificação da Constituição

*Portão: precisa passar antes da pesquisa da Fase 0 e ser reconferido depois do desenho da Fase 1.*

Conferido contra `.specify/memory/constitution.md`.

- [x] Sem rastro de IA em commits, pedidos de merge, ramos, tags, comentários e documentos (Artigos IV e X)
- [x] Trabalho em ramo próprio a partir de `dev`, entregue por pedido de merge mesclado só pelo responsável (Artigo X)
- [x] WhatsApp sem custo: só link `wa.me` e texto copiado, envio sempre pelo atendente, sem API paga nem serviço não oficial (Artigo II)
- [x] Regras do Artigo VIII: telefone opcional só com dígitos e `55` no link; mensagens montadas do pedido sem preço de item, sem alterar o pedido nem o caixa; pedido cancelado sem mensagem
- [x] Back-end sem mudança: sem rota, sem migration, sem alteração no `core/` (Artigos VI e XII)
- [x] Plano de testes: Vitest e Playwright em computador e em largura de celular; sem teste de API, porque a API não muda (Artigo XI)
- [x] Identidade e redação: lema `Feito no dia, feito com amor!` em toda mensagem; textos sem emoji, sem travessão, sem código de história, com acentuação correta (Artigos III e IV)
- [x] Responsividade e alvos de toque grandes (Artigo VII)
- [x] Artefatos alinhados: o WhatsApp sem custo já está nos Artigos II e VIII e no protótipo validado. As divergências do protótipo estão abaixo, sem alterá-lo (Artigo IX)
- [x] Impacto de versão: proposta de MINOR, funcionalidade nova na tela, sem mudança de API. A decisão é do responsável (Artigo X)

Observação sobre a base: o ramo parte da `dev`, com as specs 001 a 019. A implementação vem depois das HU-015, HU-016 e HU-017 implementadas no app, porque usa a `JanelaPedido`, o `PedidoDTO` com `telefone` e `cancelado` e a `ListaPedidos`.

Observação sobre os nomes das specs vizinhas: `PedidoDTO` (`numero`, `cliente`, `telefone`, `observacao`, `formaPagamento`, `total`, `itens` com `nome` e `quantidade`), `PedidosPage` e `FormPedido` seguem a spec 015; `JanelaPedido` com os modos aberto por `pedido` e de leitura (`diaId`, `pedidoId`, `numero`), o elemento de origem do foco, o indicador `cancelado`, a classe `nao-imprimir`, `utils/cupom.js` (`nomeForma` e o formato de moeda do cupom) e `tests/unit/JanelaPedido.test.jsx` e `JanelaPedidoLeitura.test.jsx` seguem a spec 016; `ListaPedidos`, `utils/listaPedidos.js` (`botoesDaLinha`), `constants/listaPedidos.js` (`WhatsApp`) e os testes `ListaPedidos.test.jsx` e `listaPedidos.test.js` seguem a spec 017; `constants/venda.js` segue a spec 003.

Observação sobre as specs 020, 022 e 023, do mesmo lote: (1) a spec 020 acrescenta à mesma janela o seletor `Modelo de impressão`, a comanda e `Imprimir cupom e comanda`; a seção `WhatsApp` fica depois da área do modelo (`role="tabpanel"` da spec 020) e antes dos botões da janela, igual nos dois modelos, como a spec 020 prevê; (2) a spec 022 põe `Copiar comanda em texto` dentro desta seção, depois de `Copiar mensagem`, como no protótipo, e reaproveita o `BotaoCopiar` e o `copiarTexto` daqui sem mudá-los; como a seção não aparece em pedido cancelado, o botão dela também não (FR-002 da spec 022); (3) a spec 023 reaproveita o `BotaoCopiar`, o `copiarTexto` e o `linkWhatsApp` daqui, este com telefone nulo (`https://wa.me/?text=`). Dono único pela ordem de implementação: esta spec cria `BotaoCopiar` e `utils/copiar.js` (`copiarTexto`) com todo o comportamento de cópia das três histórias (modo alternativo por seleção dentro da janela, foco de volta ao botão, `Copiado` e `Não foi possível copiar` por 2000 ms a partir do último toque) e `utils/whatsapp.js` (`linkWhatsApp`), e as specs 022 e 023 os citam como "da spec 021".

Observação sobre as tarefas condicionadas da spec 017: a T035 (testes do botão `WhatsApp` da lista) e a T036 (botão `WhatsApp` na `ListaPedidos` e regra em `botoesDaLinha`), de dono único na spec 017, são executadas por referência nesta história, na T014 e na T015, no pedido de merge do app, com o cenário 14 do guia rápido da spec 017. A T036 diz que o botão abre a janela "pela mesma ação de `Reimprimir`"; esta história acrescenta à ação a indicação de que a origem é o `WhatsApp`, para o foco inicial do FR-013 (T013). O teste Vitest `ListaPedidos.test.jsx` (T020 da spec 017) confere "nenhum `WhatsApp` antes da HU-021" e passa a conferir o botão nas linhas não canceladas (T016).

Observação sobre a spec 016: (1) a `JanelaPedido` ganha a seção e a propriedade nova `focoInicial` (`padrao` ou `whatsapp`), sem mudar os modos, os estados de leitura, o cupom nem a impressão; (2) os testes Vitest `JanelaPedido.test.jsx` (T020 dela) e `JanelaPedidoLeitura.test.jsx` (T032 dela) montam a janela com pedido não cancelado e passam a ver a seção; se conferirem a ordem exata do Tab entre `Imprimir` e `Fechar`, essa ordem ganha os controles da seção, sem mudar o que verificam (T017); (3) os testes Playwright de impressão `impressao-pedido-desktop.spec.js` e `impressao-pedido-mobile.spec.js` (T029 e T030 dela) já conferem que nada além do cupom sai no papel; com a seção na janela, continuam valendo e passam a cobrir também a seção, sem mudança.

Observação sobre o protótipo: `AvisoWhatsApp.jsx`, `BotaoCopiar.jsx` e `mensagemPedido`, `formatarTelefone`, `linkWhatsApp` e `copiarTexto` de `utils.js` já trazem a seção, os textos, a máscara, o link e a cópia, e o bloco `Telefone e WhatsApp` do teste Playwright `pedidos` do protótipo os cobre. Divergências registradas, sem alterar o protótipo validado: (1) as opções de mensagem do protótipo são botões soltos com papel de opção, sem setas; a aplicação usa grupo de opção com setas (Decidido, confirmado pelo responsável em 02/12/2026); (2) o protótipo não anuncia o resultado da cópia a leitor de tela; (3) no protótipo, trocar a mensagem não devolve o botão a `Copiar mensagem`; o recomeço dos dois segundos a cada toque e o campo temporário da cópia dentro da janela, com o foco de volta ao botão, foram alinhados no protótipo na consolidação do lote (decisão do responsável em 01/12/2026, T015 da spec 022); (4) o protótipo não leva o foco à seção ao abrir pelo `WhatsApp` da lista; (5) o protótipo mostra `Copiar comanda em texto` na seção, que é da HU-022.

Observação sobre a entrega: um pedido de merge de código, no `bendito-delivary-app`, com as Fases 1 a 5 (T001 a T018), inclusive as T035 e T036 da spec 017 por referência, que executa os cenários 1 a 9 deste guia rápido e o cenário 14 do guia rápido da spec 017. Depende dos pedidos de merge do app das HU-016 e HU-017 mesclados. A T019 entra no pedido de merge da documentação desta spec.

## Estrutura do Projeto

### Documentação desta funcionalidade

```text
specs/021-avisar-cliente-pelo-whatsapp/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── tela-whatsapp-do-pedido.md
├── checklists/
│   └── requirements.md
├── spec.md
└── tasks.md
```

### Código-fonte de destino

```text
bendito-delivary-app/
├── src/
│   ├── constants/
│   │   └── whatsapp.js
│   ├── utils/
│   │   ├── whatsapp.js
│   │   └── copiar.js
│   ├── components/
│   │   ├── BotaoCopiar.jsx
│   │   ├── AvisoWhatsApp.jsx
│   │   ├── JanelaPedido.jsx (seção e foco inicial, da spec 016)
│   │   └── ListaPedidos.jsx (botão WhatsApp, da spec 017, por referência)
│   └── pages/
│       └── PedidosPage.jsx (origem WhatsApp, da spec 017)
└── tests/
    ├── unit/
    │   ├── whatsapp.test.js
    │   ├── copiar.test.js
    │   ├── BotaoCopiar.test.jsx
    │   ├── AvisoWhatsApp.test.jsx
    │   ├── JanelaPedidoWhatsApp.test.jsx
    │   ├── ListaPedidosWhatsApp.test.jsx (da spec 017, por referência)
    │   ├── listaPedidos.test.js (ajustado, da spec 017, por referência)
    │   ├── ListaPedidos.test.jsx (ajustado, da spec 017)
    │   ├── JanelaPedido.test.jsx (ajustado, da spec 016)
    │   └── JanelaPedidoLeitura.test.jsx (ajustado, da spec 016)
    └── e2e/
        ├── whatsapp-pedido-desktop.spec.js
        ├── whatsapp-pedido-mobile.spec.js
        ├── pedido-whatsapp-lista-desktop.spec.js (da spec 017, por referência)
        └── pedido-whatsapp-lista-mobile.spec.js (da spec 017, por referência)
```

**Decisão de estrutura**: as regras de texto ficam em funções puras (`utils/whatsapp.js`), testadas sem tela; a `AvisoWhatsApp` só desenha a seção e guarda a mensagem escolhida no `useState` dela; o `BotaoCopiar` guarda o próprio rótulo e o temporizador; a `JanelaPedido` decide quando a seção aparece e o foco inicial. Nenhum estado global, nenhum serviço novo.

## Fronteiras com outras histórias

| História | O que entrega | O que fica de fora desta |
|---|---|---|
| HU-021 (esta) | Seção `WhatsApp`, três mensagens, link `wa.me`, `Copiar mensagem`, `BotaoCopiar`, `copiarTexto`, `linkWhatsApp` | Comanda, comanda em texto, cardápio para enviar |
| HU-015 | Pedido, telefone só com dígitos, `PedidoDTO` | O registro, que não muda |
| HU-016 | `JanelaPedido`, leitura de um pedido, `cancelado`, cupom, impressão | O cupom e a impressão, que não mudam |
| HU-017 | `ListaPedidos` e o botão `WhatsApp` em tarefas condicionadas (T035 e T036 dela) | Executadas aqui por referência |
| HU-020 | Seletor, comanda e `Imprimir cupom e comanda` na mesma janela | A seção fica depois da área do modelo |
| HU-022 | `Copiar comanda em texto`, dentro desta seção | Reaproveita `BotaoCopiar` e `copiarTexto` |
| HU-023 | Cardápio em texto com `wa.me` sem número | Reaproveita `BotaoCopiar`, `copiarTexto` e `linkWhatsApp` |

## Rastreamento de Complexidade

Sem violações. Nenhuma rota, tabela ou dependência nova; a única integração é o endereço público `wa.me`, aberto pelo navegador.
