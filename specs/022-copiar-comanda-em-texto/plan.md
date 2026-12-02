# Plano de Implementação: Copiar a comanda em texto

**Identificador da funcionalidade**: `022-copiar-comanda-em-texto` | **Ramo de trabalho**: `docs/hu-022-copiar-comanda-em-texto` | **Data**: 2026-12-02 | **Spec**: [spec.md](./spec.md)
**Entrada**: Especificação da funcionalidade em `/specs/022-copiar-comanda-em-texto/spec.md`

## Resumo

Esta funcionalidade acrescenta o botão `Copiar comanda em texto` à seção `WhatsApp` da janela do pedido e a função pura `textoComanda(pedido)`, que monta o texto da cozinha a partir do `PedidoDTO` que a janela já tem: número, data e hora no formato do cupom, canal, cliente, itens com quantidade e a linha `OBSERVAÇÃO:`, sem nenhum valor em reais. A cópia usa o componente de cópia da HU-021, que esta história completa com o modo alternativo para quando a área de transferência do navegador não está disponível e com o aviso `Não foi possível copiar`. É só front-end: não há rota, tabela nem migration. A migration V20 reservada para esta história fica sem uso.

## Contexto Técnico

- **Linguagem e versão**: JavaScript com React 19 no front-end. Nada muda no back-end (Java 25 e Spring Boot 4.1).
- **Dependências principais**: React com Vite. A área de transferência do navegador (`navigator.clipboard.writeText`) e, como modo alternativo, a cópia por seleção de um campo de texto temporário (`document.execCommand('copy')`).
- **Armazenamento**: nenhum. Sem migration.
- **Testes**: Vitest com Testing Library e temporizadores simulados; Playwright em computador e em largura de celular, com a permissão de área de transferência concedida no próprio teste e com a área de transferência removida ou recusada por script de inicialização da página.
- **Plataforma alvo**: aplicação web responsiva, no balcão em computador, tablet e celular, inclusive aberta pelo endereço da rede local, sem conexão segura.
- **Tipo de projeto**: aplicação web; só a `bendito-delivary-app` muda.
- **Metas de desempenho**: a cópia é local e imediata. Sem meta numérica.
- **Restrições**: nenhuma requisição ao servidor ao copiar; texto sem `R$`; data e hora sem fuso do aparelho; nomes da HU-021 provisórios.
- **Escala e âmbito**: um caixa, um restaurante, um administrador; poucos itens por pedido.

## Verificação da Constituição

*Portão: precisa passar antes da pesquisa da Fase 0 e ser reconferido depois do desenho da Fase 1.*

Conferido contra `.specify/memory/constitution.md`.

- [x] Sem rastro de IA em commits, pedidos de merge, ramos, tags, comentários e documentos (Artigos IV e X)
- [x] Trabalho em ramo próprio a partir de `dev`, entregue por pedido de merge mesclado só pelo responsável (Artigo X)
- [x] Back-end sem mudança; nada no `core/` nem no `business/` (Artigos VI e XII)
- [x] Plano de testes: Vitest e Playwright em computador e em largura de celular; sem teste de back-end, porque não há código de back-end (Artigo XI)
- [x] Regras do Artigo VIII: a comanda mostra número, hora, cliente, canal, itens e observação, sem preços nem forma de pagamento; copiar não altera o pedido nem o caixa
- [x] Artigo II: "comanda e cardápio em texto para copiar", com o envio sempre feito pelo atendente
- [x] Texto da interface sem emoji, sem travessão, sem código de história e com acentuação correta (Artigos IV e VII)
- [x] Artefatos alinhados: a comanda em texto já está nos Artigos II e VIII e no protótipo validado. As divergências do protótipo estão abaixo (Artigo IX)
- [x] Sem escrita e sem exclusão (Artigo XII)
- [x] Sem migration nesta história; a V20 reservada fica sem uso (Artigo XII)
- [x] Impacto de versão: proposta de MINOR, funcionalidade nova compatível. A decisão é do responsável (Artigo X)

Observação sobre a base: o ramo parte da `dev`, com as specs 001 a 019. A implementação vem depois das HU-016 (janela do pedido), HU-017 (lista com `Reimprimir`) e HU-021 (seção `WhatsApp` e componente de cópia) implementadas. A HU-020 não é pré-requisito de código: esta história reproduz o conteúdo da comanda pela própria HU.

Observação sobre os nomes das specs vizinhas: `JanelaPedido`, `PedidoDTO` (com `numero`, `registradoEm`, `cliente`, `canal`, `observacao`, `itens` com `quantidade` e `nome`, e `cancelado`), `pedidoService`, `utils/cupom.js` (com `dataHoraCupom` e `nomeCanal`) e os testes `JanelaPedido*.test.jsx` seguem a spec 016, mesclada. A lista `ListaPedidos` com `Reimprimir` segue a spec 017, mesclada.

Observação sobre a HU-021 (em paralelo, ainda sem spec mesclada): os nomes `AvisoWhatsApp` (a seção `WhatsApp` da janela), `BotaoCopiar` (o botão com `Copiado`), `copiarTexto` em `src/utils/copiar.js` e os testes dela que listam os botões da seção são provisórios, tirados do protótipo, e seguem a spec 021 no merge. A spec 021 é a dona desses componentes, porque é implementada antes. Esta história os completa nas tarefas T003 e T004 com o comportamento dos FR-007 a FR-010; se a spec 021 já trouxer o mesmo comportamento, as duas tarefas ficam só com os testes T001 e T002, que continuam valendo. Se a spec 021 definir o comportamento de outro modo, vale a dona e o integrador alinha esta spec antes da mescla.

Observação sobre a HU-020 (em paralelo): ela entrega a comanda impressa. O conteúdo é o mesmo pela HU (número, hora, cliente, canal, itens, observação, sem preços). Esta história não usa o componente da comanda impressa e tem a sua própria função `textoComanda` em `src/utils/comandaTexto.js`, para não depender do formato visual. Se a spec 020 criar funções puras de comanda que sirvam ao texto, o integrador pode juntar os dois arquivos, sem mudar o texto do FR-003.

Observação sobre o protótipo: `AvisoWhatsApp.jsx`, `BotaoCopiar.jsx`, `textoComanda` e `copiarTexto` de `utils.js` e o bloco `Comanda em texto` de `pedidos.spec.js` já trazem o botão, o texto, `Copiado`, `Não foi possível copiar` e o modo alternativo. Divergências: (1) a data e a hora do texto saem de `dataHora`, `01/12/2026, 12:35`, e a spec pede `01/12/2026 às 12:35` (decisão de 01/12/2026, data e hora completas); (2) no protótipo, o prazo de um toque anterior apaga o aviso de um toque novo antes dos 2 segundos, e a spec conta os 2 segundos a partir do último toque; (3) no protótipo o campo temporário do modo alternativo vai para o fim da página, fora da janela, e o foco não volta ao botão. O protótipo é alinhado na T015, no pedido de merge de consolidação do lote, com o teste Playwright do bloco `Comanda em texto`; nenhum outro componente do protótipo muda.

Observação sobre a entrega: um pedido de merge de código, na `bendito-delivary-app`, com T001 a T014, depois dos pedidos de app das HU-016, HU-017 e HU-021 mesclados. Executa os cenários 1 a 8 do guia rápido. A T015 entra no pedido de merge de consolidação do lote 020 a 023, na documentação.

## Estrutura do Projeto

### Documentação desta funcionalidade

```text
specs/022-copiar-comanda-em-texto/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── comanda-em-texto.md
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
│   │   ├── AvisoWhatsApp.jsx (da spec 021, ganha o botão)
│   │   └── BotaoCopiar.jsx (da spec 021, completado)
│   └── utils/
│       ├── comandaTexto.js (novo)
│       └── copiar.js (da spec 021, completado)
└── tests/
    ├── unit/
    │   ├── comandaTexto.test.js
    │   ├── copiarTextoAlternativo.test.js
    │   ├── BotaoCopiarResultado.test.jsx
    │   └── JanelaPedidoComandaTexto.test.jsx
    └── e2e/
        ├── comanda-texto-desktop.spec.js
        ├── comanda-texto-mobile.spec.js
        ├── comanda-texto-falha-desktop.spec.js
        └── comanda-texto-falha-mobile.spec.js
```

**Decisão de estrutura**: a regra do texto fica numa função pura (`textoComanda`), testável sem tela; a cópia e o aviso ficam no componente de cópia compartilhado com a HU-021 (`Copiar mensagem`) e a HU-023 (`Copiar cardápio`); a janela só posiciona o botão.

## Fronteiras com outras histórias

| História | O que entrega | O que fica de fora desta |
|---|---|---|
| HU-022 (esta) | `textoComanda`, botão `Copiar comanda em texto`, modo alternativo e aviso de falha da cópia | Envio automático, impressão, status de preparo |
| HU-016 | `JanelaPedido`, `PedidoDTO` lido, `dataHoraCupom`, `nomeCanal` | Nenhuma mudança |
| HU-017 | Lista com `Reimprimir` e `WhatsApp`, que abrem a janela | Nenhuma mudança |
| HU-020 | Comanda impressa, com o mesmo conteúdo | O texto para copiar |
| HU-021 | Seção `WhatsApp`, `Copiar mensagem`, componente de cópia | O botão da comanda em texto |
| HU-023 | Cardápio em texto, também copiado pelo mesmo componente | Nenhuma |

## Rastreamento de Complexidade

Sem violações. Nenhum código de back-end, nenhuma dependência nova.
