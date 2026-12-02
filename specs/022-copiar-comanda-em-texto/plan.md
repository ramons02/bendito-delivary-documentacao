# Plano de Implementação: Copiar a comanda em texto

**Identificador da funcionalidade**: `022-copiar-comanda-em-texto` | **Ramo de trabalho**: `docs/hu-022-copiar-comanda-em-texto` | **Data**: 2026-12-02 | **Spec**: [spec.md](./spec.md)
**Entrada**: Especificação da funcionalidade em `/specs/022-copiar-comanda-em-texto/spec.md`

## Resumo

Esta funcionalidade acrescenta o botão `Copiar comanda em texto` à seção `WhatsApp` da janela do pedido e a função pura `textoComanda(pedido)`, que formata em texto o conteúdo da comanda montado por `montarComanda(pedido)` da spec 020, a partir do `PedidoDTO` que a janela já tem: número, data e hora no formato do cupom, canal, cliente, itens com quantidade e a linha `OBSERVAÇÃO:`, sem nenhum valor em reais. A cópia usa o botão e a função de cópia da spec 021, que já trazem o modo alternativo para quando a área de transferência do navegador não está disponível e o aviso `Não foi possível copiar`; esta história não os muda. É só front-end: não há rota, tabela nem migration.

## Contexto Técnico

- **Linguagem e versão**: JavaScript com React 19 no front-end. Nada muda no back-end (Java 25 e Spring Boot 4.1).
- **Dependências principais**: React com Vite. A área de transferência do navegador (`navigator.clipboard.writeText`) e, como modo alternativo, a cópia por seleção de um campo de texto temporário (`document.execCommand('copy')`).
- **Armazenamento**: nenhum. Sem migration.
- **Testes**: Vitest com Testing Library e temporizadores simulados; Playwright em computador e em largura de celular, com a permissão de área de transferência concedida no próprio teste e com a área de transferência removida ou recusada por script de inicialização da página.
- **Plataforma alvo**: aplicação web responsiva, no balcão em computador, tablet e celular, inclusive aberta pelo endereço da rede local, sem conexão segura.
- **Tipo de projeto**: aplicação web; só a `bendito-delivary-app` muda.
- **Metas de desempenho**: a cópia é local e imediata. Sem meta numérica.
- **Restrições**: nenhuma requisição ao servidor ao copiar; texto sem `R$`; data e hora sem fuso do aparelho.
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
- [x] Artefatos alinhados: a comanda em texto já está nos Artigos II e VIII e no protótipo validado. As divergências que havia no protótipo estão abaixo, já alinhadas (Artigo IX)
- [x] Sem escrita e sem exclusão (Artigo XII)
- [x] Sem migration nesta história (Artigo XII)
- [x] Impacto de versão: proposta de MINOR, funcionalidade nova compatível. A decisão é do responsável (Artigo X)

Observação sobre a base: o ramo parte da `dev`, com as specs 001 a 019. A implementação vem depois das HU-016 (janela do pedido), HU-017 (lista com `Reimprimir`), HU-020 (`montarComanda`) e HU-021 (seção `WhatsApp` e componente de cópia) implementadas.

Observação sobre os nomes das specs vizinhas: `JanelaPedido`, `PedidoDTO` (com `numero`, `registradoEm`, `cliente`, `canal`, `observacao`, `itens` com `quantidade` e `nome`, e `cancelado`), `pedidoService`, `utils/cupom.js` (com `dataHoraCupom` e `nomeCanal`) e os testes `JanelaPedido*.test.jsx` seguem a spec 016, mesclada. A lista `ListaPedidos` com `Reimprimir` segue a spec 017, mesclada. `montarComanda(pedido)` em `src/utils/comanda.js` segue a spec 020; `AvisoWhatsApp`, `BotaoCopiar`, `copiarTexto(texto, recipiente)` em `src/utils/copiar.js` e os testes `copiar.test.js`, `BotaoCopiar.test.jsx`, `AvisoWhatsApp.test.jsx`, `JanelaPedidoWhatsApp.test.jsx`, `whatsapp-pedido-desktop.spec.js` e `whatsapp-pedido-mobile.spec.js` seguem a spec 021.

Observação sobre a HU-021: a spec 021 é a dona única do `BotaoCopiar` e do `copiarTexto`, porque é implementada antes, e já define todo o comportamento dos FR-007 a FR-010 desta spec: modo alternativo por seleção com o campo temporário dentro da janela e o foco de volta ao botão, `Copiado` e `Não foi possível copiar` por 2000 ms a partir do último toque, botão nunca desabilitado e resultado anunciado por um elemento `role="status"` visualmente oculto. Por isso as tarefas T001 a T004 desta spec só conferem, no pedido de merge do app, que as peças da spec 021 cumprem esses requisitos, sem código nem teste novo dessas peças.

Observação sobre a HU-020: ela entrega a comanda impressa e a função pura `montarComanda(pedido)`, fonte única do conteúdo da comanda (FR-005 da spec 020), que devolve `{ numero, dataHora, canal, cliente, itens, observacao, cancelado }` com `dataHora` já em `dd/mm/aaaa às hh:mm` e `canal` com o nome mostrado. Esta história não usa o componente da comanda impressa; `textoComanda(pedido)`, em `src/utils/comandaTexto.js`, chama `montarComanda(pedido)` e só formata o resultado nas linhas do FR-003, sem mudar o texto.

Observação sobre o protótipo: `AvisoWhatsApp.jsx`, `BotaoCopiar.jsx`, `textoComanda` e `copiarTexto` de `utils.js` e o bloco `Comanda em texto` de `pedidos.spec.js` já trazem o botão, o texto, `Copiado`, `Não foi possível copiar` e o modo alternativo. Divergências que havia: (1) a data e a hora do texto saem de `dataHora`, `01/12/2026, 12:35`, e a spec pede `01/12/2026 às 12:35` (decisão de 01/12/2026, data e hora completas); (2) no protótipo, o prazo de um toque anterior apaga o aviso de um toque novo antes dos 2 segundos, e a spec conta os 2 segundos a partir do último toque; (3) no protótipo o campo temporário do modo alternativo vai para o fim da página, fora da janela, e o foco não volta ao botão. Protótipo alinhado na consolidação do lote (decisão do responsável em 01/12/2026): T015 cumprida, com testes Playwright no bloco `Comanda em texto` (data e hora com `às`, aviso contado a partir do último toque, campo temporário `readonly` dentro da janela com o foco de volta ao botão); nenhum outro componente do protótipo mudou.

Observação sobre a entrega: um pedido de merge de código, na `bendito-delivary-app`, com T001 a T014, depois dos pedidos de app das HU-016, HU-017, HU-020 e HU-021 mesclados. Executa os cenários 1 a 8 do guia rápido. A T015 entra no pedido de merge de consolidação do lote 020 a 023, na documentação.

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
│   │   └── BotaoCopiar.jsx (da spec 021, sem mudança)
│   └── utils/
│       ├── comandaTexto.js (novo)
│       ├── comanda.js (da spec 020, montarComanda, sem mudança)
│       └── copiar.js (da spec 021, sem mudança)
└── tests/
    ├── unit/
    │   ├── comandaTexto.test.js
    │   ├── copiar.test.js (da spec 021, conferido)
    │   ├── BotaoCopiar.test.jsx (da spec 021, conferido)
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
| HU-022 (esta) | `textoComanda`, botão `Copiar comanda em texto` | Envio automático, impressão, status de preparo |
| HU-016 | `JanelaPedido`, `PedidoDTO` lido, `dataHoraCupom`, `nomeCanal` | Nenhuma mudança |
| HU-017 | Lista com `Reimprimir` e `WhatsApp`, que abrem a janela | Nenhuma mudança |
| HU-020 | Comanda impressa e `montarComanda`, fonte do conteúdo | O texto para copiar |
| HU-021 | Seção `WhatsApp`, `Copiar mensagem`, componente de cópia com modo alternativo e aviso de falha | O botão da comanda em texto |
| HU-023 | Cardápio em texto, também copiado pelo mesmo componente | Nenhuma |

## Rastreamento de Complexidade

Sem violações. Nenhum código de back-end, nenhuma dependência nova.
