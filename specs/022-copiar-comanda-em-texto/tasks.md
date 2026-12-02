# Tarefas: Copiar a comanda em texto

**Entrada**: Documentos de desenho em `/specs/022-copiar-comanda-em-texto/`
**Pré-requisitos**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/)
**Dependência de história**: as HU-001 a HU-017 e a HU-021 implementadas. A HU-016 entrega a `JanelaPedido`, o `PedidoDTO` lido e `utils/cupom.js` (`dataHoraCupom`, `nomeCanal`); a HU-017 a lista com `Reimprimir` e `WhatsApp`; a HU-021 a seção `WhatsApp` (`AvisoWhatsApp`), o `BotaoCopiar` e o `copiarTexto` de `src/utils/copiar.js`, com nomes provisórios que seguem a spec 021 no merge. A HU-020 não é pré-requisito de código.

**Testes**: Obrigatórios pelo Artigo XI da constituição, no mesmo pedido de merge do código que cobrem. Não há código de back-end, então não há teste de back-end.

**Organização**: as tarefas são agrupadas por história de usuário.

## Formato: `[ID] [P?] [Story] Descrição`

- **[P]**: pode rodar em paralelo, em arquivos diferentes e sem dependência de tarefa incompleta.
- **[Story]**: história de usuário à qual a tarefa pertence: US1 ou US2.

## Convenções de caminho

- Front-end: `bendito-delivary-app/`. Nenhuma mudança em `bendito-delivary-api/`.

---

## Fase 1: Fundação, cópia com modo alternativo e aviso

**Meta**: o componente de cópia da HU-021 com o comportamento dos FR-007 a FR-010, antes do botão da comanda, porque o botão o usa.

- [ ] T001 [P] Teste Vitest de `copiarTexto(texto, recipiente)`: com `navigator.clipboard.writeText` simulado que cumpre, devolve `true` e não chama `document.execCommand`; com `navigator.clipboard` ausente, usa o modo alternativo; com `writeText` recusado, usa o modo alternativo; no modo alternativo, o `textarea` é `readonly`, criado dentro do `recipiente` com o texto inteiro selecionado (`selectionStart` 0 e `selectionEnd` igual ao tamanho), é removido depois e o foco volta ao elemento que o tinha; devolve `true` com `execCommand` verdadeiro, `false` com falso e `false` quando ele lança; sem `recipiente`, usa `document.body`, em `bendito-delivary-app/tests/unit/copiarTextoAlternativo.test.js`
- [ ] T002 [P] Teste Vitest do `BotaoCopiar` com temporizadores simulados e `copiarTexto` simulado: mostra o `rotulo`; com cópia confirmada, `Copiado` e, 2000 ms depois, o `rotulo`; com cópia falha, `Não foi possível copiar` e, 2000 ms depois, o `rotulo`; continua habilitado nos dois avisos; segundo toque aos 1500 ms copia de novo e mantém o aviso até 2000 ms depois dele; desmontado durante o aviso, nenhum aviso de atualização depois de avançar o tempo; `aria-live="polite"` e classe `nao-imprimir`; o foco continua no botão depois da cópia, em `bendito-delivary-app/tests/unit/BotaoCopiarResultado.test.jsx`
- [ ] T003 Completar `copiarTexto(texto, recipiente)` da spec 021 com o contrato `comanda-em-texto.md`: tentar `navigator.clipboard.writeText` só quando existe; na ausência, recusa ou exceção, o modo alternativo com `textarea` `readonly` fora da vista dentro do `recipiente`, `select()`, `setSelectionRange(0, texto.length)`, `document.execCommand('copy')`, remoção do campo e devolução do foco; devolver `true` só com cópia confirmada, em `bendito-delivary-app/src/utils/copiar.js`, dependente de T001
- [ ] T004 Completar o `BotaoCopiar` da spec 021: `aria-live="polite"`, classe `nao-imprimir`, nunca desabilitado; `Copiado` ou `Não foi possível copiar` por 2000 ms a partir do último toque, cancelando o prazo anterior a cada toque e o pendente ao desmontar; passar a `copiarTexto` o elemento da janela mais próxima (`closest('[role="dialog"]')`) como `recipiente`, ou nenhum quando o botão não está numa janela (o campo temporário vai então para `document.body`), em `bendito-delivary-app/src/components/BotaoCopiar.jsx`, dependente de T002 e T003

**Checkpoint**: `Copiar mensagem` da HU-021 passa a ter o modo alternativo e o aviso de falha, sem mudar o texto copiado.

---

## Fase 2: História 1, copiar a comanda em texto (Prioridade: P1)

**Meta**: o botão `Copiar comanda em texto` na seção `WhatsApp`, com o texto do FR-003.

**Teste independente**: cenários 1 a 6 do guia rápido.

### Testes da História 1 (obrigatórios)

- [ ] T005 [P] [US1] Teste Vitest de `textoComanda`: o pedido do cenário 1 (`numero` 1, `registradoEm` `2026-12-01T12:35:09-03:00`, `WHATSAPP_BALCAO`, `Maria`, 2 `Marmita grande` e 1 `Suco natural`, `sem pimenta`) dá exatamente o texto do modelo de dados, linha a linha; sem observação (nula e vazia), o texto termina em `1 x Suco natural`, sem linha `OBSERVAÇÃO:` e sem `\n` no fim; nenhuma linha com espaço no fim; observação com 100 caracteres inteira; nenhum `R$`, total, forma, valor recebido, troco, telefone nem lema, mesmo com esses campos preenchidos; itens na ordem de `itens`; o mesmo texto com o fuso do processo de teste em `America/Belem` e em `UTC`; `registradoEm` `2026-12-01T23:50:00-03:00` dá `01/12/2026 às 23:50` também com o fuso `UTC`, em `bendito-delivary-app/tests/unit/comandaTexto.test.js`
- [ ] T006 [P] [US1] Teste Vitest da janela com o botão: com o pedido do registro, `Copiar comanda em texto` dentro da seção `WhatsApp`, logo depois de `Copiar mensagem`; com pedido sem telefone, o botão também aparece; com `cancelado` verdadeiro, sem o botão; no modo de leitura, enquanto carrega e na falha de leitura, sem o botão; com o pedido lido não cancelado, o botão continua e copia o texto do pedido lido, mesmo que ele seja cancelado em outra aba depois da leitura; ao tocar, `copiarTexto` simulado recebe `textoComanda(pedido)` e nenhuma função de `pedidoService` é chamada, em `bendito-delivary-app/tests/unit/JanelaPedidoComandaTexto.test.jsx`

### Implementação da História 1

- [ ] T007 [US1] Criar `textoComanda(pedido)`, função pura do contrato, com `dataHoraCupom` e `nomeCanal` de `src/utils/cupom.js` (spec 016), em `bendito-delivary-app/src/utils/comandaTexto.js`, dependente de T005
- [ ] T008 [US1] Acrescentar à seção `WhatsApp`, na linha de ações, depois de `Copiar mensagem`, o `BotaoCopiar` com `texto` igual a `textoComanda(pedido)` e `rotulo` `Copiar comanda em texto`, com alvo de toque grande e quebra da linha de botões em largura de celular, sem rolagem horizontal, em `bendito-delivary-app/src/components/AvisoWhatsApp.jsx`, dependente de T004, T006 e T007
- [ ] T009 [P] [US1] Teste Playwright em computador dos cenários 1 a 6 do guia rápido, com a API real, `context.grantPermissions(['clipboard-read', 'clipboard-write'])` no próprio arquivo e o texto lido por `navigator.clipboard.readText()`: texto linha a linha com a data e a hora do registro; sem observação; `Copiado` e a volta ao rótulo; foco no botão; dois toques sem requisição à API (registro de `page.on('request')` entre antes e depois dos toques) e totais, movimentações e lista iguais; mesmo texto pela reimpressão e pelo `WhatsApp` da lista depois de mudar o nome do item no cardápio; cancelado sem o botão; leitura em andamento e com falha (interceptação da rota de leitura) sem o botão; janela fechada durante o aviso e reaberta com o rótulo; comparação de valores do painel por diferença antes e depois, em `bendito-delivary-app/tests/e2e/comanda-texto-desktop.spec.js`, dependente de T008
- [ ] T010 [P] [US1] Teste Playwright em largura de celular dos mesmos casos de T009, conferindo também que a janela e a linha de botões da seção não têm rolagem horizontal, em `bendito-delivary-app/tests/e2e/comanda-texto-mobile.spec.js`, dependente de T008
- [ ] T011 [US1] Ajustar os testes Vitest e Playwright da spec 021 que listam, contam ou conferem a ordem dos botões da seção `WhatsApp`, para incluir `Copiar comanda em texto` depois de `Copiar mensagem`, e os que conferem o resultado de `Copiar mensagem` (simulado de `copiarTexto` sem o segundo argumento, prazo do aviso, texto da falha), para o comportamento das T003 e T004, sem mudar o que verificam; os nomes dos arquivos seguem a spec 021 e são listados no pedido de merge, em `bendito-delivary-app/tests/`, dependente de T008

**Checkpoint**: a comanda é copiada em texto na janela do pedido.

---

## Fase 3: História 2, área de transferência indisponível (Prioridade: P2)

**Meta**: provar na tela o modo alternativo e o aviso de falha.

**Teste independente**: cenários 7 e 8 do guia rápido.

- [ ] T012 [P] [US2] Teste Playwright em computador dos cenários 7 e 8 do guia rápido, com `page.addInitScript` que remove `navigator.clipboard` (e, no passo 3 do cenário 7, troca `writeText` por uma promessa recusada) e embrulha `document.execCommand` para registrar o valor do campo em foco e devolver verdadeiro (cenário 7) ou falso (cenário 8): `Copiado` com o texto registrado igual ao do cenário 1; foco no botão e dentro da janela; `Não foi possível copiar` com o botão habilitado, a volta ao rótulo depois de 2 segundos e a nova tentativa ao tocar de novo; nenhuma requisição à API, em `bendito-delivary-app/tests/e2e/comanda-texto-falha-desktop.spec.js`, dependente de T004 e T008
- [ ] T013 [P] [US2] Teste Playwright em largura de celular dos mesmos casos de T012, em `bendito-delivary-app/tests/e2e/comanda-texto-falha-mobile.spec.js`, dependente de T004 e T008

**Checkpoint**: a cópia funciona sem conexão segura e avisa quando não dá.

---

## Fase 4: Polimento

- [ ] T014 Rodar as suítes Vitest e Playwright inteiras do app, inclusive as das specs 016, 017 e 021, e conferir por busca nos textos novos (`Copiar comanda em texto`, `Não foi possível copiar`, `COZINHA, PEDIDO`, `OBSERVAÇÃO:`) a ausência de emoji, travessão e código de história (Artigo IV), em `bendito-delivary-app/`, dependente de T009 a T013
- [ ] T015 Alinhar o protótipo às divergências do plano, no pedido de merge de consolidação do lote 020 a 023 da documentação: `textoComanda` com a data e a hora `dd/mm/aaaa às hh:mm` (`dataEHora`); `BotaoCopiar` cancelando o prazo anterior a cada toque; `copiarTexto` com o campo temporário dentro da janela e o foco de volta ao botão; e o teste do bloco `Comanda em texto` conferindo a segunda linha `dd/mm/aaaa às hh:mm, iFood`, em `prototipo/src/utils.js`, `prototipo/src/componentes/BotaoCopiar.jsx` e `prototipo/tests/e2e/pedidos.spec.js`

## Dependências e ordem

- Fase 1: T001 e T002 em paralelo; T003 depois de T001; T004 depois de T002 e T003.
- Fase 2 depois da Fase 1: T005 e T006 em paralelo; T007 depois de T005; T008 depois de T004, T006 e T007; T009 e T010 em paralelo depois de T008; T011 depois de T008.
- Fase 3: T012 e T013 em paralelo, depois de T004 e T008.
- Fase 4: T014 por último no pedido de merge do app. T015 no pedido de merge de consolidação da documentação.

## Entrega incremental

| Pedido de merge | Repositório | Tarefas | Cenários do guia rápido |
|---|---|---|---|
| App | `bendito-delivary-app` | T001 a T014 | 1 a 8 |
| Consolidação do lote | `bendito-delivary-documentacao` | T015 | Nenhum (teste do protótipo) |

O pedido do app depende dos pedidos de app das HU-016, HU-017 e HU-021 mesclados e leva os testes do código que entrega.

## Exemplo de paralelismo

```text
Fase 1: T001 e T002 juntos.
História 1: T005 e T006 juntos; depois T009, T010 e T011.
História 2: T012 e T013 juntos.
```

## Rastreio dos requisitos

| Requisito | Tarefas | Cenários |
|---|---|---|
| FR-001 | T006, T008, T009, T010 | 1, 2 |
| FR-002 | T006, T009, T010 | 5 |
| FR-003 | T005, T007, T009 | 1, 2 |
| FR-004 | T005, T009 | 1 |
| FR-005 | T005, T009 | 4 |
| FR-006 | T005 | 2 |
| FR-007 | T002, T004, T009 | 1 |
| FR-008 | T001, T003, T012, T013 | 7 |
| FR-009 | T002, T004, T012, T013 | 8 |
| FR-010 | T002, T004, T009, T012 | 3, 6, 7 |
| FR-011 | T006, T009, T012 | 3, 8 |
| FR-012 | T002, T008, T010 | 6 |
| SC-001 a SC-005 | T009, T010, T012, T013 | 1 a 8 |
