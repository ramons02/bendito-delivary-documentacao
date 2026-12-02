# Tarefas: Imprimir e reimprimir pedido

**Entrada**: Documentos de desenho em `/specs/016-imprimir-e-reimprimir-pedido/`
**Pré-requisitos**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/)
**Dependência de história**: as HU-001 a HU-015 implementadas. A HU-015 entrega o módulo `pedido`, o `PedidoDTO`, a `PedidosPage`, o `FormPedido` e o `pedidoService`; a HU-007 o `IdRotaFormato`, o `ILancamentoRepository.buscarPorIdNoDia` e o estorno; a HU-011 o `imprimir(modo)` e a folha `impressao.css`; a HU-013 a sessão, o `http.js` e o `RotasProtegidasIT`; a HU-003 o `constants/venda.js`. A reimpressão pela lista depende da HU-017 (tarefas `[condicionado HU-017]`).

**Testes**: Obrigatórios pelo Artigo XI da constituição, no mesmo pedido de merge do código que cobrem.

**Organização**: as tarefas são agrupadas por história de usuário.

## Formato: `[ID] [P?] [Story] Descrição`

- **[P]**: pode rodar em paralelo, em arquivos diferentes e sem dependência de tarefa incompleta.
- **[Story]**: história de usuário à qual a tarefa pertence: US1 a US3.

## Convenções de caminho

- Back-end: `bendito-delivary-api/`, pacote `br.com.beneditofogao`, padrão `core/` mais `business/` do Artigo XII.
- Front-end: `bendito-delivary-app/`.

---

## Fase 1: Preparação do back-end

**Meta**: mensagem, exceção, campos `cancelado` e `canceladoEm` e leitura do repositório, sem alterar o `core/`.

- [ ] T001 [P] Acrescentar a `MensagensPedido` a constante `PEDIDO_NAO_ENCONTRADO` com `Pedido não encontrado.`, e ajustar o teste de mensagens da spec 015 para conferir as 14 constantes, com esta, texto a texto, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/pedido/MensagensPedido.java` e `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/pedido/MensagensPedidoTest.java`
- [ ] T002 [P] Criar `PedidoNaoEncontradoException`, que estende `EntidadeNaoEncontradaException` e sobrescreve `getMessage()` para devolver `MensagensPedido.PEDIDO_NAO_ENCONTRADO`, sem alterar o `core/`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/pedido/PedidoNaoEncontradoException.java`, dependente de T001
- [ ] T003 Acrescentar `cancelado` (booleano) e `canceladoEm` (data e hora com fuso, ou nulo) ao `PedidoDTO` e ao `PedidoMapper`, que preenche `cancelado` com `true` quando o `estornadoEm` da venda ligada não é nulo e `canceladoEm` com ele; o registro da spec 015 passa a devolver `cancelado` `false` e `canceladoEm` `null`, sem mudar nenhum outro campo, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/pedido/PedidoDTO.java` e `PedidoMapper.java`
- [ ] T004 [P] Acrescentar a `IPedidoRepository` e `PedidoRepositoryImpl` o `buscarPorIdNoDia(pedidoId, diaId)`, com SQL explícito `WHERE id = ? AND dia_id = ?`, sem trava, devolvendo o pedido com os itens na ordem de `posicao`, ou vazio, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/pedido/IPedidoRepository.java` e `PedidoRepositoryImpl.java`

**Checkpoint**: peças da leitura prontas. Ainda não há rota.

---

## Fase 2: História 3 no back-end, ler um pedido (Prioridade: P2)

**Meta**: a rota de leitura de um pedido, com o cancelado, para qualquer dia.

**Teste independente**: cenários 6, 7 e 8 do guia rápido.

### Testes da História 3 no back-end (obrigatórios)

- [ ] T005 [P] [US3] Teste unitário de `PedidoService.buscar` com repositórios simulados: ordem das verificações (dia inválido ou inexistente com `Dia não encontrado.` sem ler o pedido; `pedidoId` `abc`, `+3`, `-1`, com espaço, de outro alfabeto, `99999999999999999999`, inexistente e de outro dia com `Pedido não encontrado.` sem ler a venda; `017` aceito); `cancelado` `false` e `canceladoEm` nulo sem `estornadoEm`, e `true` e igual a ele com ele; nenhum método de gravação chamado; a `DiaLancamentoGuard` nunca chamada, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/pedido/PedidoLeituraServiceTest.java`
- [ ] T006 [P] [US3] Teste de ponta a ponta de API do `GET /api/v1/dias/{diaId}/pedidos/{pedidoId}` com os cenários 6 e 7 (passos 2 a 4) do guia rápido: `200` com todos os campos da resposta do contrato iguais aos da resposta `201` do registro, `cancelado` `false` e `canceladoEm` `null`; itens na ordem do pedido; nome e preço gravados depois de mudar o item no cardápio; `200` depois do encerramento do dia; `diaId` com zeros à esquerda aceito; `404` de dia e de pedido com as mensagens fixas no formato `ApiResponse`; pedido de outro dia como não encontrado; `POST`, `PUT`, `PATCH` e `DELETE` no caminho respondem erro, nunca `2xx`, sem mudar `pedido`, `item_pedido` e `lancamento`, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/pedido/PedidoLeituraIT.java`
- [ ] T007 [P] [US3] Teste de ponta a ponta de API do cenário 8 do guia rápido: depois do estorno da venda ligada pela rota de estorno da HU-007, a leitura do pedido traz `cancelado` `true`, `canceladoEm` igual ao `estornado_em` gravado e os demais campos iguais aos de antes, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/pedido/PedidoCanceladoIT.java`
- [ ] T008 [P] [US3] Ajustar os testes do registro da spec 015 aos campos novos, sem mudar o que verificam: o teste de ponta a ponta do registro passa a esperar `cancelado` `false` e `canceladoEm` `null` na resposta `201`, e o teste unitário do serviço de registro passa a conferir os dois montados pelo mapeador e a passar ao construtor os simulados de `IDiaRepository` e `ILancamentoRepository`, dependências novas da T009, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/pedido/PedidoControllerIT.java` e `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/pedido/PedidoServiceTest.java`, dependente de T003

### Implementação da História 3 no back-end

- [ ] T009 [US3] Acrescentar a `IPedidoService` e a `PedidoService` o `buscar(String diaId, String pedidoId)`, ponto de entrada chamado pelo controlador, com `@Transactional(readOnly = true, isolation = Isolation.REPEATABLE_READ)` nele e `IDiaRepository` e `ILancamentoRepository` como dependências novas por construtor, na ordem do contrato: `IdRotaFormato` e `IDiaRepository.buscarPorId` sem trava (senão `EntidadeNaoEncontradaException` com a constante de dia não encontrado da HU-002); `IdRotaFormato` e `IPedidoRepository.buscarPorIdNoDia` (senão `PedidoNaoEncontradoException`); `ILancamentoRepository.buscarPorIdNoDia(lancamentoId, diaId)` da HU-007; `PedidoMapper`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/pedido/IPedidoService.java` e `PedidoService.java`, dependente de T002, T003 e T004
- [ ] T010 [US3] Acrescentar ao `PedidoController` o `@GetMapping("/{pedidoId}")`, com `diaId` e `pedidoId` recebidos como `String` e resposta `200` com o `PedidoDTO` direto, sem nenhum mapeamento de escrita nesse caminho, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/pedido/PedidoController.java`, dependente de T009

**Checkpoint**: o pedido é lido pela API, com o cancelado.

---

## Fase 3: Polimento do back-end

- [ ] T011 Acrescentar à tabela de rotas do `RotasProtegidasIT` da HU-013 a linha de `GET /api/v1/dias/{diaId}/pedidos/{pedidoId}` (passo 1 do cenário 7 do guia rápido), com o `401` antes da conferência do dia e do pedido, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/sessao/RotasProtegidasIT.java`, dependente de T010
- [ ] T012 Rodar a suíte completa da API, confirmar que os testes das specs 001 a 015 passam (com os ajustes de T001 e T008), e conferir por busca que a mensagem nova e os nomes novos não têm emoji, travessão nem código de história, com acentuação correta (Artigo IV), em `bendito-delivary-api/`

**Checkpoint**: fim do primeiro pedido de merge (API).

---

## Fase 4: Preparação do front-end

**Meta**: regras do cupom, modo de impressão e leitura do pedido, testados sem tela.

- [ ] T013 [P] Teste Vitest de `utils/cupom.js`: `dataHoraCupom('2026-12-01T12:35:09-03:00')` dá `01/12/2026 às 12:35` sem mudar com o fuso do processo de teste; `linhasDoCupom` dá `2 x Marmita grande`, `R$ 56,00` e `R$ 28,00 cada`, e também `R$ 8,00 cada` com quantidade 1; `nomeCanal('WHATSAPP_BALCAO')` dá `WhatsApp/Balcão` e `nomeForma('PIX')` dá `PIX`; `mostraTroco` só em `DINHEIRO`; valores com espaço não separável normalizado, em `bendito-delivary-app/tests/unit/cupom.test.js`
- [ ] T014 [P] Acrescentar ao teste Vitest de `imprimir(modo)` da spec 011 o caso do modo `pedido`: marca `data-imprimir` com `pedido`, chama `window.print` uma vez e remove a marca no `afterprint`, sem mudar os casos `lista` e `detalhe`, em `bendito-delivary-app/tests/unit/impressao.test.js`
- [ ] T015 [P] Teste Vitest de `pedidoService.buscarPedido`, com a rota chamada, o pedido devolvido em `200` e a falha devolvida com o status e a mensagem em `404`, `500` e falha de rede, em `bendito-delivary-app/tests/unit/pedidoServiceLeitura.test.js`
- [ ] T016 Criar as funções puras de T013 (`dataHoraCupom`, `linhasDoCupom`, `nomeCanal`, `nomeForma`, `mostraTroco`), com a formatação de moeda já usada pela listagem da spec 007 e os nomes de `constants/venda.js`, em `bendito-delivary-app/src/utils/cupom.js`
- [ ] T017 Acrescentar `buscarPedido(diaId, pedidoId)` ao `pedidoService`, sobre o `http.js` da HU-013, em `bendito-delivary-app/src/services/pedidoService.js`
- [ ] T018 Acrescentar à folha de impressão o modo `pedido` (só a `JanelaPedido` visível, sem fundo escurecido nem posição fixa, sem `.nao-imprimir`, cupom com largura de 80 mm, fundo branco, texto preto, bordas tracejadas pretas, `@page` com margem de 6 mm), sem mudar os modos `lista` e `detalhe`, e aceitar `pedido` em `imprimir(modo)` se ela validar os modos, em `bendito-delivary-app/src/styles/impressao.css` e `bendito-delivary-app/src/utils/impressao.js`

---

## Fase 5: História 1, ver o cupom logo depois de registrar (Prioridade: P1)

**Meta**: o registro abre a janela do pedido com o cupom, no lugar do aviso.

**Teste independente**: cenários 1, 2 e 3 e o passo 2 do cenário 10 do guia rápido.

### Testes da História 1 (obrigatórios)

- [ ] T019 [P] [US1] Teste Vitest de `CupomPedido`: a ordem e os textos do contrato do front-end (`Bendito Fogão`, `Marmitaria delivery`, `Pedido 4`, `01/12/2026 às 12:35`, `Cliente: Maria`, `2 x Marmita grande`, `R$ 56,00`, `R$ 28,00 cada`, `Total` `R$ 64,00`, `Canal` `WhatsApp/Balcão`, `Pagamento` `Dinheiro`, `Recebido` `R$ 100,00`, `Troco` `R$ 36,00`, `Observação: sem pimenta`, `Feito no dia, feito com amor!`); `Troco` `R$ 0,00` em dinheiro exato; sem `Recebido` nem `Troco` em `PIX`; sem `Observação:` com observação nula; sem telefone; `Pedido cancelado` só com `cancelado` `true`, em `bendito-delivary-app/tests/unit/CupomPedido.test.jsx`
- [ ] T020 [P] [US1] Teste Vitest de `JanelaPedido` aberta com `pedido`: `role="dialog"`, `aria-modal`, nome `Pedido 4`, cupom sem chamar a API, `Imprimir` e `Fechar`, foco em `Imprimir` ao abrir, Tab preso na janela, Esc e `Fechar` chamando `onFechar`, toque fora sem fechar, foco devolvido ao elemento de origem ao fechar, em `bendito-delivary-app/tests/unit/JanelaPedido.test.jsx`. A HU-020 ajusta a volta do Tab deste teste para incluir a aba escolhida e `Imprimir cupom e comanda` (T011 da spec 020).
- [ ] T021 [P] [US1] Teste Vitest do registro na `PedidosPage`: depois do `201`, o formulário, as mensagens e a busca limpos, a janela `Pedido N` aberta com os dados da resposta, sem chamar `buscarPedido`, `Registrar pedido` já habilitado quando a janela abre, sem o aviso `Pedido N registrado.`, e o foco em `Registrar pedido` depois de `Fechar`; depois de uma recusa, nenhuma janela, em `bendito-delivary-app/tests/unit/PedidosPageCupom.test.jsx`
- [ ] T022 [P] [US1] Teste Playwright em computador dos cenários 1, 2 e 3 do guia rápido, em `bendito-delivary-app/tests/e2e/cupom-registro-desktop.spec.js`. A HU-020 ajusta este teste para procurar `Imprimir` com correspondência exata e para a volta do Tab nova (T011 da spec 020).
- [ ] T023 [P] [US1] Teste Playwright em largura de celular dos cenários 1 e 3 e do passo 2 do cenário 10 do guia rápido (sem rolagem horizontal, rolagem vertical do cupom, nome do cliente e observação de 60 e 100 caracteres quebrando dentro do cupom), em `bendito-delivary-app/tests/e2e/cupom-registro-mobile.spec.js`. A HU-020 ajusta este teste para procurar `Imprimir` com correspondência exata e para a volta do Tab nova (T011 da spec 020).

### Implementação da História 1

- [ ] T024 [US1] Criar `CupomPedido`, que só desenha o cupom do contrato do front-end com as funções de `utils/cupom.js`, com quebra de texto longo dentro do cupom e a fonte da marca no nome e no lema (Artigo III), em `bendito-delivary-app/src/components/CupomPedido.jsx`, dependente de T016
- [ ] T025 [US1] Criar `JanelaPedido` no modo aberto com `pedido`: `role="dialog"`, `aria-modal="true"`, nome `Pedido N`, `CupomPedido`, `Fechar` e `Imprimir` com a classe `nao-imprimir`, foco inicial, Tab preso, Esc, toque fora sem efeito e devolução do foco à origem, em `bendito-delivary-app/src/components/JanelaPedido.jsx`, dependente de T024
- [ ] T026 [US1] No sucesso do registro, limpar o pedido, os campos, as mensagens e a busca, reabilitar `Registrar pedido` e só então chamar a propriedade nova `aoRegistrarPedido(pedido)` do `FormPedido`, com a qual a `PedidosPage` abre a `JanelaPedido` com a resposta e `Registrar pedido` como origem (a mesma propriedade avisa a lista da spec 017 e a relação da spec 018), retirando o aviso `Pedido N registrado.` e o estado que o controlava, em `bendito-delivary-app/src/pages/PedidosPage.jsx` e `bendito-delivary-app/src/components/FormPedido.jsx`, dependente de T025
- [ ] T027 [US1] Ajustar os testes da spec 015 e os executados por referência por ela que conferem o aviso ou que registram pela tela e seguem na mesma aba: passam a conferir a janela `Pedido N` (com o número que antes estava no aviso) e a fechá-la antes do passo seguinte, sem mudar o que verificam, em `bendito-delivary-app/tests/unit/FormPedidoRegistro.test.jsx`, `bendito-delivary-app/tests/unit/FormPedidoEnvio.test.jsx`, `bendito-delivary-app/tests/e2e/pedido-registrar-desktop.spec.js`, `bendito-delivary-app/tests/e2e/pedido-registrar-mobile.spec.js`, `bendito-delivary-app/tests/e2e/pedido-recusas-desktop.spec.js`, `bendito-delivary-app/tests/e2e/pedido-recusas-mobile.spec.js`, `bendito-delivary-app/tests/e2e/pedido-numeracao-desktop.spec.js`, `bendito-delivary-app/tests/e2e/pedido-numeracao-mobile.spec.js`, `bendito-delivary-app/tests/e2e/fechar-caixa-sem-lancamentos-desktop.spec.js`, `bendito-delivary-app/tests/e2e/fechar-caixa-sem-lancamentos-mobile.spec.js`, `bendito-delivary-app/tests/e2e/cardapio-pedido-desktop.spec.js` e `bendito-delivary-app/tests/e2e/cardapio-pedido-mobile.spec.js`, dependente de T026

**Checkpoint**: o registro abre o cupom.

---

## Fase 6: História 2, imprimir o cupom (Prioridade: P1)

**Meta**: `Imprimir` abre a impressão só com o cupom, sem alterar nada.

**Teste independente**: cenários 4 e 5 do guia rápido.

### Testes da História 2 (obrigatórios)

- [ ] T028 [P] [US2] Teste Vitest de `Imprimir` na `JanelaPedido`: chama `imprimir('pedido')` uma vez por toque, não chama a API e mantém a janela aberta depois do `afterprint`, em `bendito-delivary-app/tests/unit/JanelaPedidoImpressao.test.jsx`
- [ ] T029 [P] [US2] Teste Playwright em computador dos cenários 4 e 5 do guia rápido, com `window.print` substituído por registro e `page.emulateMedia({ media: 'print' })`: fundo do `body` branco; só o cupom visível, com largura de 80 mm; botões, cabeçalho, abas, formulário e itens do cardápio ocultos; janela aberta depois do `afterprint`; nenhuma requisição de escrita durante a impressão; painel e movimentações iguais depois de três impressões; pedido com 15 itens sai inteiro na mídia de impressão, sem item cortado, em `bendito-delivary-app/tests/e2e/impressao-pedido-desktop.spec.js`. A HU-020 ajusta este teste para procurar `Imprimir` com correspondência exata (T011 da spec 020).
- [ ] T030 [P] [US2] Teste Playwright em largura de celular do cenário 4 do guia rápido, com os mesmos meios de T029, em `bendito-delivary-app/tests/e2e/impressao-pedido-mobile.spec.js`. A HU-020 ajusta este teste para procurar `Imprimir` com correspondência exata (T011 da spec 020).

### Implementação da História 2

- [ ] T031 [US2] Ligar `Imprimir` da `JanelaPedido` a `imprimir('pedido')`, sem chamada à API e sem fechar a janela, em `bendito-delivary-app/src/components/JanelaPedido.jsx`, dependente de T018 e T025

**Checkpoint**: o cupom é impresso.

---

## Fase 7: História 3 no front-end, reimprimir um pedido do dia (Prioridade: P2)

**Meta**: a janela lê o pedido no modo de reimpressão; a lista da HU-017 a abre.

**Teste independente**: passo 1 do cenário 10 do guia rápido; cenário 9 e passo 3 do cenário 10 com a HU-017.

### Testes da História 3 no front-end (obrigatórios)

- [ ] T032 [P] [US3] Teste Vitest de `JanelaPedido` aberta com `diaId`, `pedidoId` e `numero`: nome `Pedido N` desde a abertura; `Carregando o pedido.` em `role="status"` com `Fechar` e sem `Imprimir`, foco em `Fechar`; `200` mostra o cupom e leva o foco a `Imprimir` se ele ainda estava em `Fechar`; `Pedido cancelado` com `cancelado` `true`; `500` e falha de rede com `Não foi possível carregar o pedido.` em `role="alert"`, `Tentar de novo` desabilitado enquanto lê e cupom depois do sucesso; `404` com `Pedido não encontrado.` só com `Fechar`; resposta de leitura antiga descartada; resposta chegada depois de fechar sem efeito, em `bendito-delivary-app/tests/unit/JanelaPedidoLeitura.test.jsx`
- [ ] T033 [P] [US3] [condicionado HU-017] Teste Playwright em computador do cenário 9 e do passo 3 do cenário 10 do guia rápido, pela lista de pedidos do dia da spec 017 (`ListaPedidos`): `Reimprimir` abre o mesmo cupom do registro, imprime, devolve o foco ao `Reimprimir` da linha, e o pedido cancelado sai com `Pedido cancelado`; leitura interceptada para falhar mostra a mensagem e `Tentar de novo`, em `bendito-delivary-app/tests/e2e/pedido-reimprimir-desktop.spec.js`. A HU-020 ajusta este teste para procurar `Imprimir` com correspondência exata (T011 da spec 020).
- [ ] T034 [P] [US3] [condicionado HU-017] Teste Playwright em largura de celular dos mesmos casos de T033, sem rolagem horizontal, em `bendito-delivary-app/tests/e2e/pedido-reimprimir-mobile.spec.js`. A HU-020 ajusta este teste para procurar `Imprimir` com correspondência exata (T011 da spec 020).

### Implementação da História 3 no front-end

- [ ] T035 [US3] Acrescentar à `JanelaPedido` o modo de leitura: pedir o pedido por `pedidoService.buscarPedido` ao abrir, com numeração crescente por leitura, estados de carregando, falha com `Tentar de novo` e não encontrado do contrato do front-end, descarte de resposta antiga ou depois de fechar, e o foco em `Imprimir` quando ele aparece e o foco ainda está em `Fechar`; e rodar a suíte completa do app e os cenários 1 a 5 e os passos 1 e 2 do cenário 10 do guia rápido, conferindo por busca que os textos novos não têm emoji, travessão nem código de história (Artigo IV), em `bendito-delivary-app/src/components/JanelaPedido.jsx`, dependente de T017, T025 e T031

**Checkpoint**: fim do segundo pedido de merge (app). As T033 e T034 entram no pedido de merge do app da HU-017.

---

## Fase 8: Specs vizinhas

- [x] T036 Ajustar a spec 015 para dizer que o aviso `Pedido N registrado.` vale até a HU-016 entrar, e que a HU-016 o troca pela janela do pedido: as Clarifications, o FR-022 e as Assumptions de `specs/015-montar-e-registrar-pedido/spec.md`, a observação sobre o protótipo e a linha da HU-016 em `specs/015-montar-e-registrar-pedido/plan.md`, a pesquisa "Depois do registro" de `specs/015-montar-e-registrar-pedido/research.md`, o contrato do front-end em sucesso e a frase sobre o cancelado no DTO de `specs/015-montar-e-registrar-pedido/contracts/api-registrar-pedido.md`, os cenários 4 e 13 de `specs/015-montar-e-registrar-pedido/quickstart.md` e uma nota nas tarefas de registro, de envio e de limpar de `specs/015-montar-e-registrar-pedido/tasks.md`

---

## Dependências e ordem

- Fase 1: T002 depende de T001; T001, T003 e T004 em paralelo.
- Fase 2 depois da Fase 1: T005 a T007 em paralelo; T008 depois de T003; T009 depois de T002, T003 e T004; T010 depois de T009.
- Fase 3: T011 depois de T010; T012 por último no primeiro pedido.
- Fase 4 depois do primeiro pedido mesclado: T013 a T015 em paralelo; T016, T017 e T018 depois dos seus testes.
- História 1: T019 a T023 em paralelo; T024 depois de T016; T025 depois de T024; T026 depois de T025; T027 depois de T026.
- História 2: T028 a T030 em paralelo; T031 depois de T018 e T025.
- História 3 no front-end: T032 em paralelo com as demais; T035 depois de T017, T025 e T031, por último no segundo pedido.
- T033 e T034 depois da lista da HU-017, no pedido de merge do app dela. T036 entra no pedido de merge da documentação desta spec.

## Entrega incremental

| Pedido de merge | Repositório | Tarefas | Cenários do guia rápido |
|---|---|---|---|
| 1 | `bendito-delivary-api` | T001 a T012 | 6, 7 e 8 |
| 2 | `bendito-delivary-app` | T013 a T032 e T035 | 1 a 5 e os passos 1 e 2 do 10 |
| App da HU-017 | `bendito-delivary-app` | T033 e T034, por referência | 9 e o passo 3 do 10 |
| Documentação | `bendito-delivary-documentacao` | T036 | Nenhum |

Cada pedido leva os testes do código que entrega. O primeiro funciona sozinho pela API; o segundo depende do primeiro mesclado.

## Exemplo de paralelismo

```text
Fase 1: T001, T003 e T004 juntos.
História 3 no back-end: T005, T006, T007 e T008 juntos.
Fase 4: T013, T014 e T015 juntos.
História 1: T019, T020, T021, T022 e T023 juntos.
```
