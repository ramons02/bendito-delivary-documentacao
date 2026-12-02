# Tarefas: Montar e registrar pedido

**Entrada**: Documentos de desenho em `/specs/015-montar-e-registrar-pedido/`
**Pré-requisitos**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/)
**Dependência de história**: as HU-001 a HU-007, a HU-013 e a HU-014 implementadas. A HU-013 entrega a sessão, o `http.js` e o `RotasProtegidasIT`. A HU-001 entrega o dia e a leitura do dia atual, a HU-002 a `DiaLancamentoGuard` e as mensagens de dia, as HU-003, HU-004 e HU-005 o `LancamentoService.registrarVenda`, o `LancamentoDTO`, a `MensagensLancamento`, os códigos, o `BlocoTroco` e `constants/venda.js`, a HU-006 o resumo, a HU-007 o `IdRotaFormato` e a listagem, e a HU-014 o cardápio e a listagem dos itens ativos.

**Testes**: Obrigatórios pelo Artigo XI da constituição, no mesmo pedido de merge do código que cobrem.

**Organização**: as tarefas são agrupadas por história de usuário.

## Formato: `[ID] [P?] [Story] Descrição`

- **[P]**: pode rodar em paralelo, em arquivos diferentes e sem dependência de tarefa incompleta.
- **[Story]**: história de usuário à qual a tarefa pertence: US1 a US5.
- Do cardápio (spec 014): a rota `GET /api/v1/itens-cardapio`, sem parâmetro, devolve só os ativos e é lida na tela por `cardapioService.listar()`; esta história acrescenta `listarPorIdsParaPedido(ids)` ao `IItemCardapioRepository`. A navegação por abas é o estado `aba` de `src/App.jsx` com os botões em `src/components/Cabecalho.jsx`; a aba `Pedidos` tem o valor `pedidos`.

## Convenções de caminho

- Back-end: `bendito-delivary-api/`, pacote `br.com.beneditofogao`, padrão `core/` mais `business/` do Artigo XII.
- Front-end: `bendito-delivary-app/`.

---

## Fase 1: Preparação do back-end

**Meta**: banco, modelo, mensagens, validação e as extensões do lançamento e do cardápio, sem alterar o `core/`.

- [ ] T001 Criar a migration com as tabelas `pedido` e `item_pedido`, colunas, restrições e índices do modelo de dados (`UNIQUE (dia_id, numero)`, `lancamento_id` único, cliente aparado e não vazio, telefone `^[0-9]{10,11}$`, observação aparada e não vazia, `UNIQUE (pedido_id, posicao)`, `UNIQUE (pedido_id, item_cardapio_id)`, `preco_unitario` maior que zero, quantidade de 1 a 999, índice `(dia_id, registrado_em)`), e que remove qualquer restrição de valores sobre `lancamento.origem` que a V4 tenha criado, procurando-a pelo catálogo, e cria `lancamento_origem_valida CHECK (origem IN ('MANUAL', 'PEDIDO'))`, em `bendito-delivary-api/src/main/resources/db/migration/V13__cria_pedido_e_item_pedido.sql`
- [ ] T002 [P] Criar o enum `OrigemLancamento` (`MANUAL`, `PEDIDO`) e acrescentar a `ILancamentoService` e a `LancamentoService` a sobrecarga `registrarVenda(String diaId, LancamentoDTO entrada, OrigemLancamento origem)`, com `@Transactional`, que aplica a mesma validação, a guarda, o troco e o `Clock` da venda e grava a origem recebida; a versão de dois argumentos mantém a assinatura e a anotação e delega com `OrigemLancamento.MANUAL`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/lancamento/OrigemLancamento.java`, `ILancamentoService.java` e `LancamentoService.java`
- [ ] T003 [P] Extrair da `LancamentoValidation` a regra do texto decimal (aparar as pontas, expressão sem sinal de mais nem notação científica, casas decimais, maior que zero e teto de 99999.99) para a classe `ValorDecimalFormato`, com métodos que dizem qual verificação falhou, e fazer a `LancamentoValidation` usá-la sem mudar mensagem nem ordem, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/lancamento/ValorDecimalFormato.java` e `LancamentoValidation.java`
- [ ] T004 [P] Acrescentar a `IItemCardapioRepository` e `ItemCardapioRepositoryImpl` o método `listarPorIdsParaPedido(Collection<Long> ids)`, que devolve os itens encontrados, ativos ou não, lidos com `SELECT ... WHERE id = ANY(?) FOR SHARE`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/cardapio/IItemCardapioRepository.java` e `ItemCardapioRepositoryImpl.java`
- [ ] T005 [P] Criar `PedidoModel`, estendendo `BaseModel`, e `ItemPedidoModel`, com os campos do modelo de dados, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/pedido/PedidoModel.java` e `ItemPedidoModel.java`
- [ ] T006 [P] Criar `PedidoEntradaDTO` e `ItemPedidoEntradaDTO`, com todos os campos como texto (inclusive `itemCardapioId` e `quantidade`, que aceitam número ou texto no JSON), e `PedidoDTO` e `ItemPedidoDTO`, com os campos da resposta do contrato e os valores como texto decimal com duas casas, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/pedido/PedidoEntradaDTO.java`, `ItemPedidoEntradaDTO.java`, `PedidoDTO.java` e `ItemPedidoDTO.java`
- [ ] T007 Criar `PedidoMapper`, que monta o `PedidoDTO` a partir do pedido, dos itens e da venda ligada (`canal`, `formaPagamento`, `total` igual ao `valor`, `valorRecebido`, `troco`), com `subtotal` igual a `precoUnitario` vezes `quantidade`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/pedido/PedidoMapper.java`, dependente de T005 e T006
- [ ] T008 [P] Criar a constante `MensagensPedido` com as 13 mensagens novas do contrato (12 de campo, sem o prefixo, e a de `PRECO_ALTERADO`), em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/pedido/MensagensPedido.java`
- [ ] T009 Criar `IPedidoRepository` e `PedidoRepositoryImpl` com SQL explícito: `proximoNumero(diaId)` (`COALESCE(MAX(numero), 0) + 1`), `inserir(pedido)` devolvendo o id pela coluna pedida de forma explícita, como o repositório do cardápio, `inserirItens(pedidoId, itens)` com a posição, e `buscarPorId(id)` com os itens na ordem da posição, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/pedido/IPedidoRepository.java` e `PedidoRepositoryImpl.java`, dependente de T001 e T005
- [ ] T010 [P] Teste que confere, texto a texto, as 13 constantes de `MensagensPedido` e as 9 reaproveitadas de `MensagensLancamento`, com o prefixo `[campo]` nas de campo, contra as tabelas do contrato, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/pedido/MensagensPedidoTest.java`
- [ ] T011 [P] Teste unitário de `PedidoValidation` cobrindo cada mensagem de campo do contrato, a ordem `cliente`, `telefone`, `itens`, `total`, `canal`, `formaPagamento`, `valorRecebido`, `observacao` (corpo com dois problemas recebe só o primeiro), a ordem interna de `itens` (lista, depois `itemCardapioId` e `quantidade` de cada elemento, depois repetição), de `total` e de `valorRecebido`; cliente só com espaços e com 60 e 61 caracteres; telefone vazio aceito como ausente, `9198888777` e `91988887777` aceitos, 9 e 12 dígitos, `(91) 98888-7777` e dígitos de outro alfabeto recusados; `itemCardapioId` `"abc"`, `-1`, `+3`, `true`, nulo, `99999999999999999999` e `007` (aceito); quantidade `0`, `1`, `999`, `1000`, `2.5`, `"x"`, nula; `total` `"0"`, `"-5.00"`, `"10.555"`, `"1e3"`, `"+5"`, `"99999.99"`, `"100000.00"` e com espaços nas pontas; valor recebido igual ao total, um centavo abaixo e informado fora de dinheiro; observação com 100 e 101 caracteres e só com espaços, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/pedido/PedidoValidationTest.java`
- [ ] T012 [P] Teste unitário de `ValorDecimalFormato` com os casos do `valor` da HU-003 (`0.01`, `99999.99`, `100000.00`, `10.555`, `-5.00`, `abc`, `1e3`, `+5`, espaços nas pontas) e confirmação de que `LancamentoValidationTest` da HU-003 e `LancamentoTrocoValidationTest` da HU-004 continuam passando sem alteração, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/ValorDecimalFormatoTest.java`
- [ ] T013 [P] Teste unitário da sobrecarga de `LancamentoService.registrarVenda`, conferindo que com `OrigemLancamento.PEDIDO` grava `PEDIDO`, que a versão de dois argumentos continua gravando `MANUAL`, e que as duas aplicam a mesma validação, guarda e troco, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/LancamentoOrigemPedidoTest.java`
- [ ] T014 Criar `IPedidoValidation` e `PedidoValidation`, que aparam cliente, telefone, total, valor recebido e observação, tratam vazio como ausente no telefone, no valor recebido e na observação, e conferem o corpo na ordem do contrato lançando `FieldValidationException` com as mensagens de `MensagensPedido` e de `MensagensLancamento`, usando `ValorDecimalFormato` para `total` e `valorRecebido` e a regra do `IdRotaFormato` para `itemCardapioId`, antes de qualquer acesso ao banco, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/pedido/IPedidoValidation.java` e `PedidoValidation.java`, dependente de T003, T006 e T008

**Checkpoint**: banco, modelo, mensagens e validação prontos. Ainda não há rota.

---

## Fase 2: História 2 no back-end, registrar o pedido e lançar a venda (Prioridade: P1)

**Meta**: a rota grava pedido, itens e venda ligada numa única transação.

**Teste independente**: cenários 4 a 7 do guia rápido, nos passos `API`.

### Testes da História 2 (obrigatórios)

- [ ] T015 [P] [US2] Teste unitário de `PedidoService.registrar` com dependências simuladas, conferindo a ordem das chamadas (validação, guarda, `listarPorIdsParaPedido`, comparação do total, `proximoNumero`, `registrarVenda` com `OrigemLancamento.PEDIDO`, `inserir`, `inserirItens`), a entrada da venda (`tipo` `VENDA`, `valor` igual ao total recalculado, canal, forma, valor recebido e descrição `Pedido N, <cliente>` com o cliente aparado), o `registrado_em` do pedido igual ao `registradoEm` da venda, o nome e o preço gravados vindos do cardápio, a posição na ordem do corpo, e nenhuma gravação quando a validação, a guarda, o cardápio ou a comparação recusam, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/pedido/PedidoServiceTest.java`
- [ ] T016 [P] [US2] Teste de ponta a ponta de API do `POST /api/v1/dias/{diaId}/pedidos` com os cenários 4 a 8 do guia rápido: `201` com todos os campos da resposta do contrato, venda gravada com `origem` `PEDIDO`, `descricao` `Pedido 1, Maria`, valor, canal e forma; dinheiro com `valorRecebido` `"100.00"` e `troco` `"36.00"` e com valor exato e troco `"0.00"`; PIX com os dois nulos; telefone e observação aparados e nulos quando ausentes; `total` igual à soma dos `subtotal`; mudança de preço e de nome do item no cardápio depois do registro sem alterar `item_pedido` nem a venda; e o pedido lido de novo pelo repositório depois de outra conexão, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/pedido/PedidoControllerIT.java`
- [ ] T017 [P] [US2] Teste de ponta a ponta de API da integração com o caixa: depois de um pedido em dinheiro e outro em PIX, `GET /api/v1/dias/{diaId}/lancamentos` (HU-007) traz as duas vendas com `origem` `PEDIDO` e a descrição do pedido, e `GET /api/v1/dias/{diaId}/resumo` (HU-006) soma os totais no dinheiro em gaveta, nos recebimentos digitais e no total de entradas, sem o valor recebido nem o troco, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/pedido/PedidoIntegracaoCaixaIT.java`

### Implementação da História 2

- [ ] T018 [US2] Criar `IPedidoService` e `PedidoService.registrar(diaId, entrada)`, com `@Transactional` no ponto de entrada, na ordem do contrato: validar o corpo; interpretar o `diaId` pelo `IdRotaFormato` e chamar a `DiaLancamentoGuard`; ler os itens por `listarPorIdsParaPedido` e recusar item ausente ou inativo com `FieldValidationException` em `itens`; recalcular o total em decimal exato e recusar divergência, comparando por valor decimal (`compareTo`), de modo que `64` e `64.00` são iguais, com `BusinessException` e a mensagem de `PRECO_ALTERADO`; obter o número; chamar `ILancamentoService.registrarVenda(diaId, entrada da venda, OrigemLancamento.PEDIDO)`; inserir o pedido com o `lancamentoId` e o `registradoEm` da venda e os itens com nome e preço do cardápio; e devolver o `PedidoDTO` pelo `PedidoMapper`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/pedido/IPedidoService.java` e `PedidoService.java`, dependente de T002, T004, T007, T009 e T014
- [ ] T019 [US2] Criar `PedidoController`, sem herdar do `GenericController`, com `@PostMapping` em `/api/v1/dias/{diaId}/pedidos`, `diaId` recebido como `String`, corpo `PedidoEntradaDTO` e resposta `201` com o `PedidoDTO` direto, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/pedido/PedidoController.java`, dependente de T018

**Checkpoint**: o pedido é registrado pela API e a venda entra no caixa.

---

## Fase 3: História 3 no back-end, recusar pedido incompleto ou inválido (Prioridade: P2)

**Meta**: provar pela API todas as recusas, sem gravação parcial.

**Teste independente**: cenários 10, 11 e 12 do guia rápido, nos passos `API`.

### Testes da História 3 (obrigatórios)

- [ ] T020 [P] [US3] Teste de ponta a ponta de API do cenário 10 do guia rápido: cada mensagem de campo do contrato com `400`, formato `ErrorResponse` e `[campo] mensagem`, nada gravado em `pedido`, `item_pedido` e `lancamento`; corpo inválido com `diaId` inexistente responde `400`; `diaId` `abc`, `+17`, `-1` e inexistente com corpo válido respondem `404` `Dia não encontrado.`; `GET`, `PUT`, `PATCH` e `DELETE` na rota respondem erro, nunca `2xx`, sem gravar nada (a HU-017 ajusta o passo de `GET` se criar a leitura neste caminho), em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/pedido/PedidoRecusasIT.java`
- [ ] T021 [P] [US3] Teste de ponta a ponta de API do cenário 11 do guia rápido: item inativo e item inexistente respondem `400` `[itens] Um item escolhido não está mais disponível no cardápio.`; `total` diferente do recalculado responde `422` `O preço de algum item mudou. Confira o total e registre de novo.` no formato `ApiResponse`; nada gravado nos dois casos; item indisponível num dia encerrado responde a recusa do dia, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/pedido/PedidoCardapioIT.java`
- [ ] T022 [P] [US3] Teste de ponta a ponta de API do cenário 12 e do passo 2 do cenário 15 do guia rápido: pedido com o `diaId` encerrado responde `422` com a mensagem de dia encerrado e não grava nada; pedido e fechamento disparados ao mesmo tempo terminam com o pedido gravado e contado no dia encerrado ou recusado, nunca pela metade, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/pedido/PedidoDiaEncerradoIT.java`
- [ ] T023 [P] [US3] Teste de ponta a ponta de API das restrições da V13, inserindo direto no banco: número repetido no dia, `lancamento_id` repetido, cliente vazio e com espaços nas pontas, telefone fora do formato, observação vazia, quantidade 0 e 1000, preço zero, item repetido no pedido e origem de lançamento fora de `MANUAL` e `PEDIDO` são recusados; `PEDIDO` é aceito em `lancamento.origem`, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/pedido/PedidoRestricoesBancoIT.java`

**Checkpoint**: todas as recusas provadas pela API.

---

## Fase 4: História 4 no back-end, numerar os pedidos do dia (Prioridade: P2)

**Meta**: provar a numeração sequencial por dia, também com registros simultâneos.

**Teste independente**: cenários 13 e 15 do guia rápido, nos passos `API`.

### Testes da História 4 (obrigatórios)

- [ ] T024 [P] [US4] Teste de ponta a ponta de API da numeração: três pedidos recebem 1, 2 e 3; depois do encerramento, o primeiro pedido do dia novo recebe 1; um dia iniciado ontem e ainda em andamento continua a numeração dele; 10 registros simultâneos no mesmo dia recebem 1 a 10 sem repetição, com 10 vendas de origem `PEDIDO`; um pedido cuja venda foi estornada pela HU-007 continua ocupando o número e o seguinte recebe o maior mais 1, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/pedido/PedidoNumeracaoIT.java`

**Checkpoint**: fim do primeiro pedido de merge (API).

---

## Fase 5: Polimento do back-end

- [ ] T025 Rodar a suíte completa da API e confirmar que os testes das specs 001 a 011 passam sem alteração, em especial os da HU-003 que conferem `origem` `MANUAL` e os da HU-004 e HU-005 que passam pelo `registrarVenda` de dois argumentos e pela `LancamentoValidation` refatorada, em `bendito-delivary-api/`
- [ ] T026 Conferir por busca que `MensagensPedido`, os comentários da V13 e os nomes novos não têm emoji, travessão nem código de história, e que as mensagens têm acentuação correta (Artigo IV), em `bendito-delivary-api/src/main/`
- [ ] T058 Acrescentar à tabela de rotas do `RotasProtegidasIT` da HU-013 a linha de `POST /api/v1/dias/{diaId}/pedidos`, com o `401` antes da conferência do corpo e do dia, sem gravar pedido nem lançamento, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/sessao/RotasProtegidasIT.java`
- [ ] T059 Por referência, executar a T051 da spec 014 (cenário 9 e passo 3 do cenário 11 do guia rápido dela: preço gravado no pedido e item inativado num pedido antigo), em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/cardapio/ItemCardapioPedidoIT.java`, dependente de T019

---

## Fase 6: Preparação do front-end

**Meta**: regras puras do pedido e o serviço da rota, testados sem tela.

- [ ] T027 [P] Teste Vitest de `utils/pedido.js`: `adicionarItem` (quantidade 1, soma 1, mantém 999), `mudarQuantidade` (sobe até 999, desce, sai em 0), `removerItem`, `totalEmCentavos` (28,00 vezes 2 mais 8,00 dá 6400 centavos, sem erro de ponto flutuante como 0,10 vezes 3), `filtrarItens` (sem acento, sem caixa, pontas aparadas, `REFRIGER`, `feijao`), `validarPedido` (todas as mensagens da tela do contrato de uma vez, telefone com máscara aceito, teto do total, recebido em dinheiro), `montarCorpoPedido` (telefone só com dígitos, vírgula trocada por ponto, cliente e observação aparados, `valorRecebido` só em dinheiro, `total` com duas casas, itens na ordem) e `atualizarLinhasComCardapio` (preço e nome novos, linhas de itens que saíram do cardápio retiradas), em `bendito-delivary-app/tests/unit/pedido.test.js`
- [ ] T028 [P] Teste Vitest de `pedidoService.registrarPedido`, com a rota e o corpo enviados, o pedido devolvido em `201` e a falha devolvida com o status e a mensagem em `400`, `404`, `422`, `500` e falha de rede, em `bendito-delivary-app/tests/unit/pedidoService.test.js`
- [ ] T029 Criar as funções puras de T027, em `bendito-delivary-app/src/utils/pedido.js`
- [ ] T030 Criar `pedidoService.registrarPedido(diaId, dados)`, sobre o `http.js` da HU-013, em `bendito-delivary-app/src/services/pedidoService.js`

---

## Fase 7: História 1, montar o pedido com os itens do cardápio (Prioridade: P1)

**Meta**: a aba `Pedidos` com a lista de itens ativos e o pedido atual com quantidades e total.

**Teste independente**: cenários 1, 2 e o passo 1 do cenário 16 do guia rápido.

### Testes da História 1 (obrigatórios)

- [ ] T031 [P] [US1] Teste Vitest de `CardapioPedido`: um botão por item recebido com nome e preço `R$ 28,00`, toque chamando a ação com o id, `Não há itens ativos. Cadastre itens na aba Cardápio.` com lista vazia, em `bendito-delivary-app/tests/unit/CardapioPedido.test.jsx`
- [ ] T032 [P] [US1] Teste Vitest de `FormPedido` na montagem: `Toque em um item do cardápio para adicionar.`, cada linha com `R$ 28,00 cada`, `Diminuir <nome>`, `Quantidade de <nome>`, `Aumentar <nome>` desabilitado em 999, subtotal e `Remover`, `Total do pedido` atualizado a cada mudança e `O total do pedido deve ser de no máximo R$ 99.999,99.` junto do total acima do teto, em `bendito-delivary-app/tests/unit/FormPedido.test.jsx`
- [ ] T033 [P] [US1] Teste Vitest de `PedidosPage`: pede o dia atual e o cardápio ao montar, `Carregando os itens do cardápio.` em `role="status"` com `Registrar pedido` desabilitado, `Não foi possível carregar o cardápio.` em `role="alert"` com `Tentar de novo` (desabilitado enquanto pede) quando o dia ou o cardápio falha, recarga ao voltar à aba, só a resposta da carga mais recente aplicada quando duas se sobrepõem, e pedido em montagem descartado ao trocar de aba, em `bendito-delivary-app/tests/unit/PedidosPage.test.jsx`
- [ ] T034 [P] [US1] Teste Playwright em computador dos cenários 1, 2 e do passo 1 do cenário 16 do guia rápido, em `bendito-delivary-app/tests/e2e/pedido-montar-desktop.spec.js`
- [ ] T035 [P] [US1] Teste Playwright em largura de celular dos cenários 1, 2 e do passo 1 do cenário 16 do guia rápido, sem rolagem horizontal, em `bendito-delivary-app/tests/e2e/pedido-montar-mobile.spec.js`

### Implementação da História 1

- [ ] T036 [US1] Criar `PedidosPage`, com estado em `useReducer`, que pede o dia atual (HU-001) e os itens ativos (`cardapioService.listar()`, da HU-014) ao ser exibida, mostra carregamento e falha com `Tentar de novo`, e acrescentar a aba `Pedidos` (valor `pedidos`) à navegação do sistema, entre `Vendas do dia` e `Cardápio`, como no protótipo, ajustando os testes Vitest e Playwright da navegação que contam ou listam as abas, sem mudar o que verificam, em `bendito-delivary-app/src/pages/PedidosPage.jsx`, `bendito-delivary-app/src/App.jsx`, `bendito-delivary-app/src/components/Cabecalho.jsx` e nos testes da navegação, dependente de T029
- [ ] T037 [US1] Criar `CardapioPedido`, com a grade de botões dos itens ativos e a mensagem de cardápio vazio, alvos de toque grandes, em `bendito-delivary-app/src/components/CardapioPedido.jsx`, dependente de T036
- [ ] T038 [US1] Criar `FormPedido` com a lista de itens do pedido, os botões de quantidade (aumentar desabilitado em 999), `Remover`, o total formatado a partir dos centavos e a mensagem do teto junto do total, em `bendito-delivary-app/src/components/FormPedido.jsx`, dependente de T036

**Checkpoint**: o pedido é montado na tela.

---

## Fase 8: História 5, buscar itens pelo nome (Prioridade: P3)

**Meta**: a busca filtra a lista de itens sem mexer no pedido.

**Teste independente**: cenário 3 do guia rápido.

### Testes da História 5 (obrigatórios)

- [ ] T039 [P] [US5] Teste Vitest da busca do `CardapioPedido`: rótulo `Buscar item`, texto de exemplo `Digite parte do nome`, filtro sem acento e sem caixa, `Nenhum item combina com a busca.` e o pedido montado inalterado pela busca, em `bendito-delivary-app/tests/unit/CardapioPedidoBusca.test.jsx`
- [ ] T040 [P] [US5] Teste Playwright em computador do cenário 3 do guia rápido, em `bendito-delivary-app/tests/e2e/pedido-busca-desktop.spec.js`
- [ ] T041 [P] [US5] Teste Playwright em largura de celular do cenário 3 do guia rápido, em `bendito-delivary-app/tests/e2e/pedido-busca-mobile.spec.js`

### Implementação da História 5

- [ ] T042 [US5] Acrescentar o campo de busca ao `CardapioPedido`, filtrando por `filtrarItens`, com o texto da busca guardado no estado da `PedidosPage` para ser limpo junto do pedido, em `bendito-delivary-app/src/components/CardapioPedido.jsx` e `bendito-delivary-app/src/pages/PedidosPage.jsx`, dependente de T037

---

## Fase 9: História 2, registrar o pedido e lançar a venda (Prioridade: P1)

**Meta**: os campos do pedido, a calculadora em dinheiro e o envio com sucesso.

**Teste independente**: cenários 4 a 8 do guia rápido.

### Testes da História 2 (obrigatórios)

- [ ] T043 [P] [US2] Teste Vitest do registro no `FormPedido`: rótulos `Nome do cliente` (até 60 caracteres), `Telefone com DDD (opcional)`, `Observação (opcional)` (até 100), `Canal de venda` e `Forma de pagamento` pelos nomes da constituição, `BlocoTroco` só em `Dinheiro` com o total do pedido e o valor recebido descartado ao trocar de forma, corpo enviado por `montarCorpoPedido` com o `diaId` exibido, e, no sucesso, formulário e busca limpos e `Pedido N registrado.` em `role="status"`, que some ao tocar no próximo item, ao enviar de novo e em `Limpar pedido`, em `bendito-delivary-app/tests/unit/FormPedidoRegistro.test.jsx`. Com a HU-016, o aviso é retirado e este teste é ajustado pela tarefa da spec 016 que adapta os testes do aviso à janela do pedido.
- [ ] T044 [P] [US2] Teste Playwright em computador dos cenários 4 a 8 do guia rápido, conferindo a venda e os totais na aba de vendas do dia, em `bendito-delivary-app/tests/e2e/pedido-registrar-desktop.spec.js`
- [ ] T045 [P] [US2] Teste Playwright em largura de celular dos cenários 4, 5 e 8 do guia rápido, com teclado numérico no valor recebido, em `bendito-delivary-app/tests/e2e/pedido-registrar-mobile.spec.js`

### Implementação da História 2

- [ ] T046 [US2] Acrescentar ao `FormPedido` os campos do cliente, do telefone e da observação, os grupos de canal e de forma com `constants/venda.js`, o `BlocoTroco` da HU-004 em dinheiro com o total do pedido e a mensagem de erro por propriedade, a validação de `validarPedido` antes de enviar, o envio por `pedidoService.registrarPedido` com o `diaId` da `PedidosPage`, e, no sucesso, a limpeza do pedido e da busca e o aviso `Pedido N registrado.`, que some ao tocar no próximo item ou ao enviar de novo, em `bendito-delivary-app/src/components/FormPedido.jsx` e `bendito-delivary-app/src/pages/PedidosPage.jsx`, dependente de T030, T038 e T042. Com a HU-016, o aviso é retirado pela tarefa da spec 016 que abre a janela do pedido no registro.

**Checkpoint**: o pedido é registrado pela tela.

---

## Fase 10: História 3, recusar pedido incompleto ou inválido (Prioridade: P2)

**Meta**: mensagens da tela e tratamento de cada recusa do servidor, mantendo o pedido montado.

**Teste independente**: cenários 9, 11, 12 e o passo 2 do cenário 16 do guia rápido.

### Testes da História 3 (obrigatórios)

- [ ] T047 [P] [US3] Teste Vitest das recusas no `FormPedido` e na `PedidosPage`: formulário vazio mostra as quatro mensagens de uma vez sem chamar a API; telefone incompleto; dinheiro sem recebido e com recebido menor; `400` de cada campo com a mensagem sem o prefixo junto do campo e `[total]` junto do total; `400` de item indisponível recarregando o cardápio e retirando a linha; `422` de preço alterado em `role="alert"`, recarregando o cardápio e atualizando preços e total; `422` de dia encerrado e `404` em `role="alert"`, pedindo o dia atual e enviando o `diaId` novo no próximo envio; `500` e falha de rede com `Não foi possível registrar o pedido. Tente de novo.`; em todos, o pedido montado e os campos mantidos e o foco não movido, em `bendito-delivary-app/tests/unit/FormPedidoRecusas.test.jsx`
- [ ] T048 [P] [US3] Teste Playwright em computador dos cenários 9, 11, 12 e do passo 2 do cenário 16 do guia rápido, em `bendito-delivary-app/tests/e2e/pedido-recusas-desktop.spec.js`
- [ ] T049 [P] [US3] Teste Playwright em largura de celular dos cenários 9 e 12 do guia rápido, em `bendito-delivary-app/tests/e2e/pedido-recusas-mobile.spec.js`

### Implementação da História 3

- [ ] T050 [US3] Tratar no `FormPedido` e na `PedidosPage` as respostas de recusa do contrato do front-end: mensagem por campo pelo texto entre colchetes, recarga do cardápio com `atualizarLinhasComCardapio` no item indisponível e no preço alterado, recarga do dia atual no dia encerrado e no dia não encontrado, e a mensagem de falha de envio, mantendo o pedido montado, em `bendito-delivary-app/src/components/FormPedido.jsx` e `bendito-delivary-app/src/pages/PedidosPage.jsx`, dependente de T046

---

## Fase 11: História 4, numerar os pedidos e montar o próximo (Prioridade: P2)

**Meta**: um único envio por toque e o formulário pronto para o próximo.

**Teste independente**: cenários 13 e 14 do guia rápido.

### Testes da História 4 (obrigatórios)

- [ ] T051 [P] [US4] Teste Vitest do envio no `FormPedido`: dois toques rápidos geram uma única chamada, `Registrar pedido` desabilitado durante o envio e reabilitado depois do sucesso e de cada recusa, `Limpar pedido` esvazia o pedido, os campos, as mensagens, a busca e o aviso `Pedido N registrado.` sem chamar a API, e dois registros seguidos mostram `Pedido 1 registrado.` e `Pedido 2 registrado.` com os números da resposta, em `bendito-delivary-app/tests/unit/FormPedidoEnvio.test.jsx`. Com a HU-016, o aviso é retirado e este teste é ajustado pela tarefa da spec 016 que adapta os testes do aviso à janela do pedido.
- [ ] T052 [P] [US4] Teste Playwright em computador dos cenários 13 e 14 do guia rápido, em `bendito-delivary-app/tests/e2e/pedido-numeracao-desktop.spec.js`
- [ ] T053 [P] [US4] Teste Playwright em largura de celular do cenário 13 do guia rápido, em `bendito-delivary-app/tests/e2e/pedido-numeracao-mobile.spec.js`

### Implementação da História 4

- [ ] T054 [US4] Desabilitar `Registrar pedido` enquanto o envio está em andamento, ignorando novos toques, e criar `Limpar pedido`, que esvazia o pedido, os campos, as mensagens, a busca e o aviso, em `bendito-delivary-app/src/components/FormPedido.jsx`, dependente de T046. Com a HU-016, o aviso é retirado pela tarefa da spec 016 que abre a janela do pedido no registro.

**Checkpoint**: fim do segundo pedido de merge (app).

---

## Fase 12: Polimento do front-end e specs vizinhas

- [ ] T055 Por referência, executar o passo 4 do cenário 6 do guia rápido da spec 008, condicionado à HU-015 nas tarefas T037 e T038 dela (registrar um pedido na aba `Pedidos`, voltar à aba de vendas de um dia vazio e conferir `Fechar o caixa do dia` disponível), completando `bendito-delivary-app/tests/e2e/fechar-caixa-sem-lancamentos-desktop.spec.js` e `bendito-delivary-app/tests/e2e/fechar-caixa-sem-lancamentos-mobile.spec.js`, dependente de T046
- [ ] T060 Por referência, executar a T052 e a T053 da spec 014 (cenários 9 e 11 do guia rápido dela, com a aba `Pedidos`), em `bendito-delivary-app/tests/e2e/cardapio-pedido-desktop.spec.js` e `bendito-delivary-app/tests/e2e/cardapio-pedido-mobile.spec.js`, dependente de T046
- [ ] T056 Rodar a suíte completa do app e os cenários 1 a 17 do guia rápido, e conferir por busca que os textos novos da tela não têm emoji, travessão nem código de história (Artigo IV), em `bendito-delivary-app/`
- [x] T057 Ajustar a spec 006 para dizer que a aba `Pedidos` não pede o resumo, porque o painel não está montado nela, e que o painel reflete o pedido ao voltar à aba de vendas do dia: o FR-015 e a suposição sobre pedidos de `specs/006-painel-resumo-do-dia/spec.md`, o contrato do front-end de `specs/006-painel-resumo-do-dia/contracts/api-resumo-do-dia.md`, a observação sobre pedidos de `specs/006-painel-resumo-do-dia/plan.md` e a T046 de `specs/006-painel-resumo-do-dia/tasks.md`

---

## Dependências e ordem

- Fase 1: T007 depende de T005 e T006; T009 de T001 e T005; T014 de T003, T006 e T008. T010 a T013 em paralelo, cada um com a tarefa que cobre.
- Fase 2 depois da Fase 1: T015 a T017 em paralelo; T018 depois de T002, T004, T007, T009 e T014; T019 depois de T018.
- Fases 3 e 4 depois de T019; T020 a T024 em paralelo.
- Fase 5 por último no primeiro pedido de merge.
- Fase 6 depois do primeiro pedido mesclado: T027 e T028 em paralelo; T029 e T030 depois.
- História 1: T031 a T035 em paralelo; T036 depois de T029; T037 e T038 depois de T036.
- História 5 depois de T037: T039 a T041 em paralelo; T042.
- História 2 depois de T038 e T042: T043 a T045 em paralelo; T046 depois de T030, T038 e T042.
- História 3 depois de T046: T047 a T049 em paralelo; T050.
- História 4 depois de T046: T051 a T053 em paralelo; T054.
- T058 e T059 no primeiro pedido, T059 depois de T019. T055 e T060 depois de T046; T056 por último no segundo pedido. T057 entra no pedido de merge da documentação desta spec.

## Entrega incremental

| Pedido de merge | Repositório | Tarefas | Cenários do guia rápido |
|---|---|---|---|
| 1 | `bendito-delivary-api` | T001 a T026, T058 e T059 (T051 da spec 014) | 10 e 15, e os passos `API` de 4, 5, 6, 7, 11, 12 e 13 |
| 2 | `bendito-delivary-app` | T027 a T056 e T060 (T052 e T053 da spec 014) | 1 a 17 |
| Documentação | `bendito-delivary-documentacao` | T057 | Nenhum |

Cada pedido leva os testes do código que entrega. O primeiro funciona sozinho pela API; o segundo depende do primeiro mesclado.

## Exemplo de paralelismo

```text
Fase 1: T002, T003, T004, T005, T006, T008 juntos; depois T010 a T013 juntos.
História 2 no back-end: T015, T016 e T017 juntos.
Fases 3 e 4: T020, T021, T022, T023 e T024 juntos.
História 1: T031, T032, T033, T034 e T035 juntos.
```
