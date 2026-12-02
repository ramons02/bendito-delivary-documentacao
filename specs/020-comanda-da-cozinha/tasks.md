# Tarefas: Comanda da cozinha

**Entrada**: Documentos de desenho em `/specs/020-comanda-da-cozinha/`
**Pré-requisitos**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/)
**Dependência de história**: as HU-001 a HU-019 implementadas. A HU-016 entrega a `JanelaPedido`, o `CupomPedido`, `utils/cupom.js` (`dataHoraCupom` e `nomeCanal`), a leitura de um pedido com `cancelado` e o modo de impressão `pedido`; a HU-011 o `imprimir(modo)` e a folha `impressao.css`; a HU-017 a `ListaPedidos` com `Reimprimir`; a HU-015 o `PedidoDTO` e a `PedidosPage`; a HU-013 a sessão do Playwright.

**Testes**: Obrigatórios pelo Artigo XI da constituição, no mesmo pedido de merge do código que cobrem. Sem teste de API: a API não muda.

**Organização**: as tarefas são agrupadas por história de usuário.

## Formato: `[ID] [P?] [Story] Descrição`

- **[P]**: pode rodar em paralelo, em arquivos diferentes e sem dependência de tarefa incompleta.
- **[Story]**: história de usuário à qual a tarefa pertence: US1 a US4.

## Convenções de caminho

- Front-end: `bendito-delivary-app/`.
- Documentação: `bendito-delivary-documentacao/` (este repositório).

---

## Fase 1: Preparação do front-end

**Meta**: conteúdo da comanda e modo de impressão `ambos`, testados sem tela.

- [ ] T001 [P] Teste Vitest de `montarComanda` em `utils/comanda.js`: com um pedido de exemplo (número 4, `registradoEm` `2026-12-01T12:35:09-03:00`, `WHATSAPP_BALCAO`, `Maria`, 2 `Marmita grande` e 1 `Suco natural`, observação `sem pimenta`, `DINHEIRO` com recebido e troco, telefone) devolve exatamente `{ numero: 4, dataHora: '01/12/2026 às 12:35', canal: 'WhatsApp/Balcão', cliente: 'Maria', itens: [{ quantidade: 2, nome: 'Marmita grande' }, { quantidade: 1, nome: 'Suco natural' }], observacao: 'sem pimenta', cancelado: false }`, sem nenhuma outra chave; `observacao` `null` com observação nula e com texto vazio; `cancelado` `true` copiado do pedido; itens na ordem recebida; `dataHora` igual sem depender do fuso do processo de teste, e com `registradoEm` `2026-12-01T23:50:00-03:00` dá `01/12/2026 às 23:50` (passo 2 do cenário 8); nenhum valor do objeto contém `R$`, em `bendito-delivary-app/tests/unit/comanda.test.js`
- [ ] T002 [P] Acrescentar ao teste Vitest de `imprimir(modo)` da spec 011 o caso do modo `ambos`: marca `data-imprimir` com `ambos`, chama `window.print` uma vez e remove a marca no `afterprint`, sem mudar os casos `lista`, `detalhe` e `pedido`, em `bendito-delivary-app/tests/unit/impressao.test.js`
- [ ] T003 Criar `montarComanda(pedido)` com `dataHoraCupom` e `nomeCanal` de `utils/cupom.js` da spec 016, como no modelo de dados, em `bendito-delivary-app/src/utils/comanda.js`, dependente de T001
- [ ] T004 Acrescentar à folha de impressão as regras da comanda no papel (texto preto; bordas pretas no topo, na lista de itens e no quadro da observação) nos modos `pedido` e `ambos`, e o modo `ambos` (as regras do modo `pedido` para a `JanelaPedido`, o cupom e a comanda, com `break-before: page` e `page-break-before: always` na comanda, `@page` com margem de 6 mm), sem mudar os modos `lista`, `detalhe` e `pedido` existentes, e aceitar `ambos` em `imprimir(modo)` se ela validar os modos, em `bendito-delivary-app/src/styles/impressao.css` e `bendito-delivary-app/src/utils/impressao.js`, dependente de T002

**Checkpoint**: conteúdo e folha prontos. Ainda não há tela.

---

## Fase 2: História 1, ver a comanda da cozinha (Prioridade: P1)

**Meta**: o seletor e a comanda na janela do pedido.

**Teste independente**: cenários 1, 2 e 3, passos 1 e 2 do cenário 8 e, em celular, os cenários 1 e 2 (passo 3) do guia rápido.

### Testes da História 1 (obrigatórios)

- [ ] T005 [P] [US1] Teste Vitest de `ComandaPedido`, com o pedido de exemplo da T001: a ordem e os textos do contrato do front-end (`Cozinha`, `Pedido 4`, `01/12/2026 às 12:35`, `WhatsApp/Balcão`, `Cliente: Maria`, `2` e `Marmita grande`, `1` e `Suco natural`, o quadro `Observação` com `sem pimenta`); sem o quadro com observação nula; `Pedido cancelado` só com `cancelado` `true`; sem `R$`, `Total`, `Pagamento`, `Dinheiro`, `Recebido`, `Troco`, o telefone, `Bendito Fogão` nem `Feito no dia, feito com amor!` em pedido em dinheiro com troco e telefone; quantidade `12` mostrada, em `bendito-delivary-app/tests/unit/ComandaPedido.test.jsx`
- [ ] T006 [P] [US1] Teste Vitest do seletor na `JanelaPedido`: aberta com `pedido`, `role="tablist"` com nome `Modelo de impressão`, abas `Cupom` (escolhida) e `Comanda da cozinha`, área `role="tabpanel"` com só o cupom; clique em `Comanda da cozinha` mostra só a comanda e volta com `Cupom`; setas para a direita e para a esquerda, Home e End trocam a aba, o foco e o modelo; só a aba escolhida com `tabindex="0"`; foco inicial em `Imprimir`; Tab preso na janela passando pela aba escolhida, `Fechar`, `Imprimir cupom e comanda` e `Imprimir`; com a comanda escolhida, `Imprimir` chama `imprimir('pedido')` uma vez e o foco fica nele; botões fora da área do modelo e iguais nos dois modelos; trocar o modelo não chama a API; aberta com `diaId`, `pedidoId` e `numero`, sem seletor, comanda nem `Imprimir cupom e comanda` enquanto carrega, em `500`, em falha de rede e em `404`, e com o seletor em `Cupom` depois do `200`; reaberta depois de escolher a comanda, volta em `Cupom`, em `bendito-delivary-app/tests/unit/JanelaPedidoSeletor.test.jsx`
- [ ] T007 [P] [US1] Teste Playwright em computador dos cenários 1, 2 e 3 do guia rápido, com o registro de requisições para o passo 5 do cenário 3 e a reabertura pelo `Reimprimir` da lista da spec 017 no passo 4, em `bendito-delivary-app/tests/e2e/comanda-desktop.spec.js`
- [ ] T008 [P] [US1] Teste Playwright em largura de celular do cenário 1 e do passo 3 do cenário 2 do guia rápido (sem rolagem horizontal, seletor e botões dentro da largura, cliente de 60 caracteres, item de nome longo e observação de 100 caracteres quebrando dentro da comanda), em `bendito-delivary-app/tests/e2e/comanda-mobile.spec.js`

### Implementação da História 1

- [ ] T009 [US1] Criar `ComandaPedido`, que recebe `pedido`, chama `montarComanda` e só desenha a comanda do contrato do front-end, com a quantidade e o nome em destaque, o quadro `Observação` com borda e texto em destaque e quebra de texto longo dentro da comanda, em `bendito-delivary-app/src/components/ComandaPedido.jsx`, dependente de T003
- [ ] T010 [US1] Acrescentar à `JanelaPedido`, no estado pronto, o estado `modelo` (`cupom` ao abrir), o seletor `Modelo de impressão` com as abas, o teclado e a classe `nao-imprimir` do contrato, a área `role="tabpanel"` que desenha só o `CupomPedido` ou só o `ComandaPedido`, e o botão `Imprimir cupom e comanda` com `nao-imprimir`, entre `Fechar` e `Imprimir`, ainda sem ação (a ação é da T015), com os botões fora da área do modelo; nos estados carregando, falha e não encontrado, nada muda, em `bendito-delivary-app/src/components/JanelaPedido.jsx`, dependente de T009
- [ ] T011 [US1] Ajustar os testes da spec 016 que a janela nova quebra, sem mudar o que verificam: os testes Playwright passam a procurar o botão `Imprimir` com `exact: true` e a volta do Tab passa a incluir a aba escolhida e `Imprimir cupom e comanda`, em `bendito-delivary-app/tests/unit/JanelaPedido.test.jsx`, `bendito-delivary-app/tests/e2e/cupom-registro-desktop.spec.js`, `bendito-delivary-app/tests/e2e/cupom-registro-mobile.spec.js`, `bendito-delivary-app/tests/e2e/impressao-pedido-desktop.spec.js`, `bendito-delivary-app/tests/e2e/impressao-pedido-mobile.spec.js`, `bendito-delivary-app/tests/e2e/pedido-reimprimir-desktop.spec.js` e `bendito-delivary-app/tests/e2e/pedido-reimprimir-mobile.spec.js`; se as HU-021 ou HU-022 já estiverem implementadas, o mesmo ajuste nos testes Playwright delas que procuram `Imprimir` sem correspondência exata, dependente de T010

**Checkpoint**: a comanda aparece na janela.

---

## Fase 3: Histórias 2 e 3, imprimir a comanda e os dois juntos (Prioridade: P1 e P2)

**Meta**: `Imprimir` imprime o modelo escolhido; `Imprimir cupom e comanda` imprime os dois, um por folha.

**Teste independente**: cenários 4, 5 e 6 e, em celular, os cenários 4 e 5 do guia rápido.

### Testes das Histórias 2 e 3 (obrigatórios)

- [ ] T012 [P] [US3] Teste Vitest de `Imprimir cupom e comanda` na `JanelaPedido`: botão entre `Fechar` e `Imprimir`, só no estado pronto; ao tocar, a área do modelo já tem o cupom e depois a comanda quando `imprimir('ambos')` é chamado (conferido no simulado de `imprimir`), uma vez por toque; depois do `afterprint`, a área volta a ter só o modelo escolhido, a janela continua aberta e o foco fica no botão; o mesmo com a comanda escolhida; não chama a API, em `bendito-delivary-app/tests/unit/JanelaPedidoAmbos.test.jsx`
- [ ] T013 [P] [US2] Teste Playwright em computador dos cenários 4, 5 e 6 do guia rápido, com `window.print` substituído por registro e `page.emulateMedia({ media: 'print' })`: modo `pedido` com a comanda escolhida mostra só a comanda, com largura de 80 mm e fundo do `body` branco, e seletor, botões, cupom, cabeçalho, abas, formulário e lista ocultos; com o cupom escolhido, só o cupom; modo `ambos` mostra o cupom e depois a comanda, com `break-before` `page` calculado na comanda, e nada mais; pedido com 15 itens inteiro nos dois; depois do `afterprint` disparado, só o modelo escolhido; nenhuma requisição durante as trocas e impressões; painel e movimentações iguais depois de três impressões de cada tipo, comparando antes e depois, em `bendito-delivary-app/tests/e2e/impressao-comanda-desktop.spec.js`
- [ ] T014 [P] [US2] Teste Playwright em largura de celular dos cenários 4 e 5 do guia rápido, com os mesmos meios de T013, sem rolagem horizontal, em `bendito-delivary-app/tests/e2e/impressao-comanda-mobile.spec.js`

### Implementação das Histórias 2 e 3

- [ ] T015 [US3] Ligar o `Imprimir cupom e comanda` da `JanelaPedido`, criado na T010: o toque liga `imprimindoAmbos` com `flushSync`, para a área do modelo desenhar o cupom e depois a comanda, registra uma escuta única de `afterprint` que desliga `imprimindoAmbos` e chama `imprimir('ambos')`, sem chamar a API e sem fechar a janela. `Imprimir` não muda: continua chamando `imprimir('pedido')`, que com a área da T010 e as regras da T004 imprime o modelo escolhido, em `bendito-delivary-app/src/components/JanelaPedido.jsx`, dependente de T004 e T010

**Checkpoint**: a comanda e os dois juntos são impressos.

---

## Fase 4: História 4, reimprimir a comanda (Prioridade: P2)

**Meta**: a comanda da reimpressão é igual à do registro.

**Teste independente**: cenário 7 e, em celular, o mesmo cenário do guia rápido.

Esta história não tem implementação própria: a reimpressão é da spec 016 pela lista da spec 017, e a comanda vem da T010.

### Testes da História 4 (obrigatórios)

- [ ] T016 [P] [US4] Teste Playwright em computador do cenário 7 do guia rápido, pela `ListaPedidos` da spec 017: texto da comanda reimpressa igual ao guardado no registro, com o nome gravado depois de mudar o item no cardápio; pedido cancelado pela lista com `Pedido cancelado` na comanda e no cupom, `Imprimir` e `Imprimir cupom e comanda` disponíveis, em `bendito-delivary-app/tests/e2e/comanda-reimprimir-desktop.spec.js`, dependente de T010
- [ ] T017 [P] [US4] Teste Playwright em largura de celular dos mesmos casos de T016, sem rolagem horizontal, em `bendito-delivary-app/tests/e2e/comanda-reimprimir-mobile.spec.js`, dependente de T010

**Checkpoint**: a comanda é reimpressa.

---

## Fase 5: Polimento

- [ ] T018 Rodar a suíte completa do app, confirmar que os testes das specs 001 a 019 passam (com os ajustes de T002 e T011), executar os cenários 1 a 8 do guia rápido e conferir por busca que os textos novos (`Modelo de impressão`, `Cupom`, `Comanda da cozinha`, `Cozinha`, `Observação`, `Imprimir cupom e comanda`) não têm emoji, travessão nem código de história, com acentuação correta (Artigo IV), em `bendito-delivary-app/`

**Checkpoint**: fim do pedido de merge do app.

---

## Fase 6: Documentação e protótipo

- [x] T019 Alinhar a data e a hora da comanda do protótipo a `dd/mm/aaaa às hh:mm` (`dataEHora` no lugar de `dataHora` na função `Comanda`) e acrescentar ao teste Playwright do protótipo, no bloco `Cupom e comanda da cozinha`, a conferência do formato na comanda, sem vírgula, em `prototipo/src/componentes/CupomPedido.jsx` e no teste `pedidos` do protótipo
- [x] T020 Acrescentar à spec 016 as notas desta história: no FR-006 e no item de `Imprimir` do contrato do front-end, que depois da HU-020 `Imprimir` imprime o modelo escolhido (o cupom ou a comanda); nas tarefas dela que criam `JanelaPedido.test.jsx`, `cupom-registro-desktop.spec.js`, `cupom-registro-mobile.spec.js`, `impressao-pedido-desktop.spec.js`, `impressao-pedido-mobile.spec.js`, `pedido-reimprimir-desktop.spec.js` e `pedido-reimprimir-mobile.spec.js` (números no plano), que a HU-020 ajusta esses testes (botão `Imprimir` com correspondência exata e volta do Tab), em `specs/016-imprimir-e-reimprimir-pedido/spec.md`, `specs/016-imprimir-e-reimprimir-pedido/contracts/api-ler-pedido.md` e `specs/016-imprimir-e-reimprimir-pedido/tasks.md`

---

## Dependências e ordem

- Fase 1: T001 e T002 em paralelo; T003 depois de T001; T004 depois de T002.
- História 1: T005 a T008 em paralelo; T009 depois de T003; T010 depois de T009; T011 depois de T010.
- Histórias 2 e 3: T012 a T014 em paralelo; T015 depois de T004 e T010.
- História 4: T016 e T017 em paralelo, depois de T010.
- T018 por último no pedido de merge do app. T019 e T020 entram no pedido de merge da documentação desta spec.

## Entrega incremental

| Pedido de merge | Repositório | Tarefas | Cenários do guia rápido |
|---|---|---|---|
| 1 | `bendito-delivary-app` | T001 a T018 | 1 a 8 |
| Documentação | `bendito-delivary-documentacao` | T019 e T020 | Nenhum (o teste do protótipo roda no próprio protótipo) |

O pedido do app leva os testes do código que entrega e funciona sozinho sobre as HU-001 a HU-019 implementadas. Não há pedido de merge na `bendito-delivary-api`.

## Exemplo de paralelismo

```text
Fase 1: T001 e T002 juntos.
História 1: T005, T006, T007 e T008 juntos.
Histórias 2 e 3: T012, T013 e T014 juntos.
História 4: T016 e T017 juntos.
```
