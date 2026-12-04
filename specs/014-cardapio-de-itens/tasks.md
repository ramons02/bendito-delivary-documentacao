# Tarefas: Cardápio de itens

**Entrada**: Documentos de desenho em `/specs/014-cardapio-de-itens/`
**Pré-requisitos**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/)
**Dependência de história**: as HU-001 a HU-013 implementadas. A HU-007 entrega o `IdRotaFormato`, as HU-001 e HU-002 a navegação das abas (estado `aba` em `src/App.jsx`), e a HU-013 a sessão, o `RotasProtegidasIT` e o cabeçalho `Cabecalho.jsx` com o `Sair`. A HU-015 entrega a montagem do pedido, e as tarefas que dependem dela são condicionadas.

**Testes**: Obrigatórios pelo Artigo XI da constituição, no mesmo pedido de merge do código que cobrem.

**Organização**: as tarefas são agrupadas por história de usuário.

## Formato: `[ID] [P?] [Story] Descrição`

- **[P]**: pode rodar em paralelo, em arquivos diferentes e sem dependência de tarefa incompleta.
- **[Story]**: história de usuário à qual a tarefa pertence: US1, US2 ou US3.
- **[condicionado HU-015]**: a tarefa só é executada quando a HU-015 entregar a montagem do pedido, no pedido de merge dela, que a cita por referência.
- A HU-023 acrescenta à `CardapioPage` a seção `Cardápio para enviar`, cuja prévia repete o nome e o preço dos itens ativos: os testes de tela desta especificação buscam os itens dentro da lista `Itens do cardápio`, ajuste feito pela tarefa da spec 023 que corrige as buscas dos testes da spec 014.
- As rotas desta especificação nascem protegidas pela sessão da HU-013: os testes de API usam a sessão da base de testes dela e as linhas do cardápio entram no `RotasProtegidasIT` (T056 a T058).

## Convenções de caminho

- Back-end: `bendito-delivary-api/`, pacote `br.com.beneditofogao`, padrão `core/` mais `business/` do Artigo XII. Tudo em `business/cardapio`, módulo existente.
- Front-end: `bendito-delivary-app/`.

---

## Fase 1: Preparação (infraestrutura compartilhada)

**Meta**: mensagens, entrada, exceção, DTO, validação, consulta de nome repetido, migration e utilitários do front-end, sem alterar o `core/`.

- [X] T001 Criar `MensagensCardapio` com as nove mensagens fixas do [data-model.md](./data-model.md): as sete de campo, guardadas como campo e texto sem o prefixo (`nome`: `Informe o nome do item.`, `O nome do item deve ter no máximo 60 caracteres.`, `Já existe um item com esse nome.`; `preco`: `Informe um preço válido, em reais.`, `Use no máximo duas casas decimais.`, `Informe um preço maior que zero.`, `O preço deve ser de no máximo R$ 99.999,99.`), a do parâmetro (`inativos`: `Informe true ou false.`) e `Item do cardápio não encontrado.`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/cardapio/MensagensCardapio.java`
- [X] T002 [P] Criar o `record` `ItemCardapioEntrada(String nome, String preco)`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/cardapio/ItemCardapioEntrada.java`
- [X] T003 [P] Criar `ItemCardapioNaoEncontradoException`, que estende `EntidadeNaoEncontradaException` e sobrescreve `getMessage()` para devolver a mensagem fixa de item não encontrado de `MensagensCardapio`, sem alterar o `core/`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/cardapio/ItemCardapioNaoEncontradoException.java`, dependente de T001
- [X] T004 Alterar `ItemCardapioDTO` para `preco` em `String` e `ItemCardapioMapper` para formatar o preço com `setScale(2).toPlainString()` no `toDto` e ganhar `paraModel(ItemCardapioEntrada)`, que converte a entrada já validada em `ItemCardapioModel` com o preço em `BigDecimal` de escala 2, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/cardapio/ItemCardapioDTO.java` e `ItemCardapioMapper.java`, dependente de T002
- [X] T005 Alterar `IItemCardapioValidation` para `IGenericValidation<ItemCardapioEntrada>` e `ItemCardapioValidation` para validar a entrada já normalizada na ordem do [data-model.md](./data-model.md) (nome ausente, nome com mais de 60 caracteres contados por `codePointCount`, preço ausente ou fora de `-?[0-9]+(\.[0-9]*)?`, mais de duas casas, menor ou igual a zero, acima de `99999.99`), lançando `FieldValidationException` com o campo e a mensagem de `MensagensCardapio`, no lugar da `NegocioException`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/cardapio/IItemCardapioValidation.java` e `ItemCardapioValidation.java`, dependente de T001 e T002
- [X] T006 Acrescentar a `IItemCardapioRepository` e `ItemCardapioRepositoryImpl` o `existeNomeIgual(String nome, Long idIgnorado)`, com `SELECT EXISTS (... WHERE lower(nome) = lower(?) AND (? IS NULL OR id <> ?))`, a mesma expressão do índice `unique_item_cardapio_nome`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/cardapio/IItemCardapioRepository.java` e `ItemCardapioRepositoryImpl.java`
- [X] T007 [P] Criar a migration com `item_cardapio_preco_teto CHECK (preco <= 99999.99)` e `item_cardapio_nome_aparado CHECK (nome = btrim(nome) AND nome <> '')`, em `bendito-delivary-api/src/main/resources/db/migration/V12__restringe_item_cardapio.sql`
- [X] T008 [P] Criar as constantes do front-end: os textos fixos da tela listados nas Assumptions da spec, as mensagens de campo sem o prefixo, iguais às de T001, e `Item do cardápio não encontrado.`, em `bendito-delivary-app/src/constants/cardapio.js`
- [X] T009 [P] Criar as funções puras `validarItem({ nome, preco }, itens, idAtual)`, que devolve as mensagens de `nome` (vazio depois de aparar, mais de 60 caracteres, repetido contra `itens` sem diferenciar maiúsculas de minúsculas e ignorando `idAtual`) e de `preco` (formato com vírgula ou ponto, casas, maior que zero, teto), todas de uma vez, e `precoParaEnvio(texto)`, que apara e troca a vírgula decimal por ponto, como o `lancamentoService` da HU-003, em `bendito-delivary-app/src/utils/itemCardapio.js`, dependente de T008
- [X] T010 Implementar `cardapioService.listar({ incluirInativos })` e `cardapioService.criar({ nome, preco })`, com o preço por `precoParaEnvio`, rejeitando com o status e a mensagem do corpo (`message` ou `mensagem`) ou com a falha de rede, em `bendito-delivary-app/src/services/cardapioService.js`, dependente de T009

**Checkpoint**: regras, mensagens, migration e serviço do front-end prontos, sem rota nova nem tela.

---

## Fase 2: História 1, cadastrar itens e ver o cardápio (Prioridade: P1)

**Meta**: a aba Cardápio lista os itens e cadastra itens novos, no caminho `/api/v1/itens-cardapio`.

**Teste independente**: cenários 1 a 6 do guia rápido.

### Testes da História 1 (obrigatórios)

- [X] T011 [P] [US1] Teste unitário de `MensagensCardapio`, conferindo o texto devolvido de cada mensagem, com o prefixo `[campo]` montado como o `GlobalExceptionHandler` real, contra a tabela do contrato, e a contagem de nove mensagens, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/cardapio/MensagensCardapioTest.java`
- [X] T012 [P] [US1] Teste unitário de `ItemCardapioMapper`: `toDto` com `28` virando `28.00`, `8.5` virando `8.50`, `ativo` mapeado; `paraModel` com `"9.5"` virando `9.50` de escala 2, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/cardapio/ItemCardapioMapperTest.java`
- [X] T013 [P] [US1] Reescrever o teste unitário de `ItemCardapioValidation` para `ItemCardapioEntrada` e `FieldValidationException`: item válido; nome nulo e vazio; 60 caracteres aceitos e 61 recusados; preço nulo, `abc`, `1e3`, `+5`, `5,00` e `.5`; `10.555`; `0`, `0.00` e `-5.00`; `100000.00` e `99999.99`; nome e preço inválidos juntos devolvendo só o nome; cada caso com o campo e a mensagem de T001, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/cardapio/ItemCardapioValidationTest.java`
- [X] T014 [P] [US1] Reescrever o teste unitário de `ItemCardapioService` para o cadastro e a leitura, com repositório e validação simulados: `criar` apara nome e preço com `strip()` e trata vazio como ausente antes de validar, valida antes de conferir o nome repetido e antes de gravar, não grava quando a validação falha ou o nome existe (`FieldValidationException` de nome repetido), e a `DataIntegrityViolationException` do índice vira a mesma `FieldValidationException`; `listar` com `null`, `false`, `true` e `talvez` (este com `[inativos] Informe true ou false.`); `buscar` com `id` inexistente e fora do formato virando `ItemCardapioNaoEncontradoException`. Os testes antigos de `atualizar` e de `toggleStatus` saem deste arquivo (a alteração volta em T030 e a situação em T040), em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/cardapio/ItemCardapioServiceTest.java`
- [X] T015 [P] [US1] Reescrever o teste de ponta a ponta de API do cardápio com PostgreSQL real, no caminho `/api/v1/itens-cardapio` e com o preço em texto: cadastro `201` com nome aparado, preço `"8.00"` e `ativo` verdadeiro; `id` e `ativo` do corpo ignorados; relação de ativos e de todos; `inativos=talvez` em `400`; consulta por `id` com `007`, e `404` com a mensagem fixa para `999999`, `abc`, `+7`, `-1`, `7a` e número fora do alcance; recusas de campo da tabela do contrato em `400` com o texto devolvido, sem gravar; nome repetido sem diferenciar maiúsculas de minúsculas em `400`; `GET /api/itens-cardapio`, `PATCH /api/v1/itens-cardapio/{id}/toggle-status` e `DELETE /api/v1/itens-cardapio/{id}` recusados sem `2xx` e sem efeito; cardápio vazio como `[]`. Substitui os testes antigos em `422` e o de `toggle-status`, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/cardapio/ItemCardapioControllerIT.java`
- [X] T016 [P] [US1] Teste de ponta a ponta de API das restrições e da corrida: a V12 recusa por SQL direto `preco` de `100000.00`, nome `' Marmita'` e nome vazio; o índice recusa `lower(nome)` igual; dois `POST` simultâneos com o mesmo nome terminam com um `201`, um `400` com `[nome] Já existe um item com esse nome.` e uma única linha, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/cardapio/ItemCardapioRestricoesBancoIT.java`
- [X] T017 [P] [US1] Ajustar o teste de CORS para chamar `OPTIONS` em `/api/v1/itens-cardapio`, sem mudar o que ele confere, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/config/CorsConfigIT.java`
- [X] T056 [P] [US1] Trocar, na tabela de rotas do `RotasProtegidasIT` da HU-013, a linha da rota antiga `/api/itens-cardapio` pelas de `GET /api/v1/itens-cardapio`, `GET /api/v1/itens-cardapio/{id}` e `POST /api/v1/itens-cardapio`, com o `401` antes da conferência do corpo, do parâmetro `inativos` e do `id`, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/sessao/RotasProtegidasIT.java`
- [X] T018 [P] [US1] Teste Vitest de `validarItem` e `precoParaEnvio`: as mesmas entradas de T013 com as mensagens sem prefixo, os dois campos de uma vez, nome repetido com espaços e maiúsculas, o próprio item ignorado por `idAtual`, `28,50` e `28.50` virando `28.50`, em `bendito-delivary-app/tests/unit/itemCardapio.test.js`
- [X] T019 [P] [US1] Teste Vitest de `cardapioService.listar` e `criar`: consulta com e sem `inativos=true`, corpo com o preço convertido, rejeição com status e mensagem em `400` (`message`), `404` (`mensagem`), `500` e rede, em `bendito-delivary-app/tests/unit/cardapioService.test.js`
- [X] T020 [P] [US1] Teste Vitest de `FormItemCardapio`: textos `Novo item do cardápio`, `Nome do item`, `Preço` e `Adicionar ao cardápio`; campo de nome com no máximo 60 caracteres e preço com teclado numérico; todas as mensagens de uma vez sem chamar o serviço; mensagem de um campo apagada ao digitar nele; botão desabilitado durante o envio e um único envio em clique duplo; sucesso com formulário limpo, foco em `Nome do item` e o item entregue à página; `400` com a mensagem sem o prefixo junto do campo indicado; falha de rede e `500` com `Não foi possível salvar o item. Tente de novo.` em `role="alert"`, o que foi digitado mantido e o aviso removido no próximo envio, em `bendito-delivary-app/tests/unit/FormItemCardapio.test.jsx`
- [X] T021 [P] [US1] Teste Vitest de `CardapioPage` na leitura e no cadastro: `Carregando o cardápio...` em `role="status"`; falha com `Não foi possível carregar o cardápio.` em `role="alert"`, `Tentar de novo`, nenhuma lista antiga e formulário disponível; cardápio vazio com `O cardápio está vazio. Cadastre o primeiro item.`; todos inativos sem a mensagem de vazio; ordem com ativos primeiro e nome em ordem alfabética do português (`Água mineral` antes de `Bolo`); preço `R$ 28,00` e etiqueta `Inativo`; item cadastrado entrando na lista sem nova leitura; nova leitura a cada montagem da página; formulário de item novo vazio depois de desmontar e montar a página. O texto de moeda é normalizado por causa do espaço não separável, em `bendito-delivary-app/tests/unit/CardapioPage.test.jsx`
- [X] T022 [P] [US1] Teste Playwright em computador dos cenários 1 a 6 do guia rápido, com a API real e falhas por interceptação de rota, incluindo a permanência depois de recarregar a página, em `bendito-delivary-app/tests/e2e/cardapio-cadastro-desktop.spec.js`
- [X] T023 [P] [US1] Teste Playwright em largura de celular dos mesmos casos de T022, sem rolagem horizontal, em `bendito-delivary-app/tests/e2e/cardapio-cadastro-mobile.spec.js`

### Implementação da História 1

- [X] T024 [US1] Alterar `IItemCardapioService` e `ItemCardapioService` para `listar(String inativos)`, `buscar(String id)` e `criar(ItemCardapioEntrada)`, removendo o `salvar(ItemCardapioModel)` e o `atualizar(Long, ItemCardapioModel)` antigos. `listar` aceita `null` e `false` (ativos) e `true` (todos), e recusa outro valor com a `FieldValidationException` de `inativos`; `buscar` confere o `id` pelo `IdRotaFormato` da HU-007 e lança `ItemCardapioNaoEncontradoException`; `criar`, em transação aberta nesse método, apara com `strip()`, trata vazio como ausente, valida, chama `existeNomeIgual(nome, null)`, grava pelo `salvar` do repositório e converte a `DataIntegrityViolationException` na `FieldValidationException` de nome repetido, sem usar o `executarComTratamentoDuplicidade` do `GenericService`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/cardapio/IItemCardapioService.java` e `ItemCardapioService.java`, dependente de T003, T004, T005, T006 e T007
- [X] T025 [US1] Reescrever `ItemCardapioController` sem herdar do `GenericController`, em `/api/v1/itens-cardapio`, com `GET` (parâmetro `inativos` em `String`), `GET /{id}` (`id` em `String`) e `POST` (corpo `ItemCardapioEntrada`, resposta `201`), sem `PUT`, `PATCH` nem `DELETE` nesta fase, removendo o `ItemCardapioRequest`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/cardapio/ItemCardapioController.java`, dependente de T024
- [X] T026 [P] [US1] Implementar `FormItemCardapio` como descrito no plano e em T020, com `validarItem` contra a lista recebida da página e `cardapioService.criar`, em `bendito-delivary-app/src/components/FormItemCardapio.jsx`, dependente de T009 e T010
- [X] T027 [P] [US1] Implementar `ItemCardapioLinha` só com a exibição: nome, preço `R$ 28,00` e etiqueta `Inativo`, em `bendito-delivary-app/src/components/ItemCardapioLinha.jsx`, dependente de T008
- [X] T028 [US1] Implementar `CardapioPage` com a leitura a cada montagem, os estados de carregamento, falha com `Tentar de novo` e vazio, a ordem com `Intl.Collator('pt-BR', { sensitivity: 'base' })` e empate pelo `id`, o `FormItemCardapio` e a lista de `ItemCardapioLinha`, com estado em `useReducer`, em `bendito-delivary-app/src/pages/CardapioPage.jsx`, dependente de T026 e T027
- [X] T029 [US1] Acrescentar a aba `Cardápio` (valor `cardapio` do estado `aba`) à navegação do sistema, depois de `Vendas do dia` e antes de `Histórico`, abrindo a `CardapioPage`; a aba `Pedidos` da HU-015 entra depois, antes dela, como no protótipo; ajustar os testes de tela que listam as abas, em `bendito-delivary-app/src/App.jsx` e `bendito-delivary-app/src/components/Cabecalho.jsx`, dependente de T028

**Checkpoint**: primeiro pedido de merge. Executa os cenários 1 a 6 com T011 a T023.

---

## Fase 3: História 2, editar nome e preço (Prioridade: P1)

**Meta**: cada item pode ser editado no próprio lugar, sem mudar a situação.

**Teste independente**: cenários 7 e 8 do guia rápido.

### Testes da História 2 (obrigatórios)

- [X] T030 [P] [US2] Teste unitário de `ItemCardapioService.atualizar`, com repositório e validação simulados: ordem normalizar, validar, conferir `id` e existência, conferir nome repetido com o próprio `id` ignorado, gravar; corpo inválido com `id` inexistente devolvendo a recusa de campo; `id` fora do formato e inexistente com `ItemCardapioNaoEncontradoException` sem gravar; nome de outro item com a `FieldValidationException` de nome repetido sem gravar; violação do índice convertida; `ativo` nunca gravado, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/cardapio/ItemCardapioEdicaoServiceTest.java`
- [X] T031 [P] [US2] Teste de ponta a ponta de API de `PUT /api/v1/itens-cardapio/{id}` com PostgreSQL real: `200` com nome e preço novos; item inativo continua inativo; `ativo` do corpo ignorado; renomear só trocando maiúsculas do próprio nome aceito; nome de outro item em `400`; recusas de campo da tabela do contrato; corpo inválido com `id` inexistente em `400`; corpo válido com `999999`, `abc` e `+7` em `404` com a mensagem fixa; nenhuma recusa altera a linha, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/cardapio/ItemCardapioEdicaoIT.java`
- [X] T057 [P] [US2] Acrescentar à tabela de rotas do `RotasProtegidasIT` a linha de `PUT /api/v1/itens-cardapio/{id}`, com o `401` antes da conferência do corpo e do `id`, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/sessao/RotasProtegidasIT.java`, dependente de T056
- [X] T032 [P] [US2] Acrescentar ao teste Vitest do serviço os casos de `cardapioService.atualizar`: caminho com o `id`, preço convertido e as mesmas rejeições de T019, em `bendito-delivary-app/tests/unit/cardapioService.test.js`, dependente de T019
- [X] T033 [P] [US2] Teste Vitest da edição em `ItemCardapioLinha` e `CardapioPage`: `Editar` abre os campos `Nome` e `Preço` preenchidos; `Cancelar` restaura; uma edição por vez, abrir outra descarta a primeira; mensagens de uma vez e apagadas ao digitar; `Salvar` desabilitado durante o envio; sucesso fecha a edição, atualiza a linha e devolve o foco a `Editar`; `400` junto do campo; `404` com `Item do cardápio não encontrado.`, edição fechada e nova leitura da lista; rede e `500` com `Não foi possível salvar o item. Tente de novo.` e a edição aberta, em `bendito-delivary-app/tests/unit/ItemCardapioLinhaEdicao.test.jsx`
- [X] T034 [P] [US2] Teste Playwright em computador dos cenários 7 e 8 do guia rápido, em `bendito-delivary-app/tests/e2e/cardapio-edicao-desktop.spec.js`
- [X] T035 [P] [US2] Teste Playwright em largura de celular dos mesmos casos de T034, em `bendito-delivary-app/tests/e2e/cardapio-edicao-mobile.spec.js`

### Implementação da História 2

- [X] T036 [US2] Acrescentar a `IItemCardapioService` e `ItemCardapioService` o `atualizar(String id, ItemCardapioEntrada)`, em transação aberta nesse método, na ordem de T030, gravando pelo `atualizar` do repositório (só `nome` e `preco`) e devolvendo o item relido, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/cardapio/IItemCardapioService.java` e `ItemCardapioService.java`, dependente de T024
- [X] T037 [US2] Acrescentar ao `ItemCardapioController` o `PUT /{id}`, com `id` em `String` e resposta `200`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/cardapio/ItemCardapioController.java`, dependente de T036
- [X] T038 [P] [US2] Acrescentar `cardapioService.atualizar(id, { nome, preco })`, em `bendito-delivary-app/src/services/cardapioService.js`, dependente de T010
- [X] T039 [US2] Acrescentar a edição no próprio item a `ItemCardapioLinha` (`Editar`, `Nome`, `Preço`, `Cancelar`, `Salvar`, validação com `validarItem` e o próprio `id`) e à `CardapioPage` o controle de uma edição por vez, a troca da linha pelo item devolvido e a nova leitura no `404`, em `bendito-delivary-app/src/components/ItemCardapioLinha.jsx` e `bendito-delivary-app/src/pages/CardapioPage.jsx`, dependente de T028 e T038

**Checkpoint**: segundo pedido de merge. Executa os cenários 7 e 8 com T030 a T035, e continua executando T011 a T023.

---

## Fase 4: História 3, inativar e reativar itens (Prioridade: P2)

**Meta**: inativar e reativar explícitos, sem exclusão.

**Teste independente**: cenários 10 e 12 do guia rápido.

### Testes da História 3 (obrigatórios)

- [X] T040 [P] [US3] Teste unitário de `ItemCardapioService.inativar` e `reativar`, com repositório simulado: `id` fora do formato e inexistente com `ItemCardapioNaoEncontradoException` sem gravar; `definirAtivo` chamado com `false` e `true`; repetir a ação sem erro; item devolvido, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/cardapio/ItemCardapioSituacaoServiceTest.java`
- [X] T041 [P] [US3] Teste de ponta a ponta de API de `PATCH /api/v1/itens-cardapio/{id}/inativar` e `/reativar` com PostgreSQL real: `200` com `ativo` falso e verdadeiro; repetir cada um com `200` e a mesma situação; item inativo fora da relação padrão e presente com `inativos=true`; nome e preço sem mudança; nome de item inativo continua recusado como repetido; `999999` e `abc` em `404` com a mensagem fixa. Substitui o antigo teste de `toggle-status`, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/cardapio/ItemCardapioSituacaoIT.java`
- [X] T058 [P] [US3] Acrescentar à tabela de rotas do `RotasProtegidasIT` as linhas de `PATCH /api/v1/itens-cardapio/{id}/inativar` e `PATCH /api/v1/itens-cardapio/{id}/reativar`, com o `401` antes da conferência do `id`, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/sessao/RotasProtegidasIT.java`, dependente de T057
- [X] T042 [P] [US3] Acrescentar ao teste Vitest do serviço os casos de `cardapioService.inativar` e `reativar`: caminhos, sem corpo, e as mesmas rejeições de T019, em `bendito-delivary-app/tests/unit/cardapioService.test.js`, dependente de T032
- [X] T043 [P] [US3] Teste Vitest da situação em `ItemCardapioLinha`: `Inativar` no item ativo e `Reativar` no inativo, sem confirmação; botão desabilitado durante o pedido e um único pedido em clique duplo; sucesso com a etiqueta e o botão trocados, a ordem refeita e o foco no botão de situação do mesmo item; falha de rede e `500` com `Não foi possível alterar a situação do item.` em `role="alert"` e o item como estava; `404` com `Item do cardápio não encontrado.` e nova leitura; nenhum botão de excluir, em `bendito-delivary-app/tests/unit/ItemCardapioLinhaSituacao.test.jsx`
- [X] T044 [P] [US3] Teste Playwright em computador dos cenários 10 e 12 do guia rápido, em `bendito-delivary-app/tests/e2e/cardapio-situacao-desktop.spec.js`
- [X] T045 [P] [US3] Teste Playwright em largura de celular dos mesmos casos de T044, em `bendito-delivary-app/tests/e2e/cardapio-situacao-mobile.spec.js`

### Implementação da História 3

- [X] T046 [US3] Acrescentar a `IItemCardapioRepository` e `ItemCardapioRepositoryImpl` o `definirAtivo(Long id, boolean ativo)`, com `UPDATE item_cardapio SET ativo = ? WHERE id = ?`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/cardapio/IItemCardapioRepository.java` e `ItemCardapioRepositoryImpl.java`
- [X] T047 [US3] Acrescentar a `IItemCardapioService` e `ItemCardapioService` o `inativar(String id)` e o `reativar(String id)`, cada um em transação aberta nesse método, conferindo o `id` pelo `IdRotaFormato` e a existência, chamando `definirAtivo` e devolvendo o item relido, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/cardapio/IItemCardapioService.java` e `ItemCardapioService.java`, dependente de T036 e T046
- [X] T048 [US3] Acrescentar ao `ItemCardapioController` o `PATCH /{id}/inativar` e o `PATCH /{id}/reativar`, com `id` em `String`, sem corpo e resposta `200`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/cardapio/ItemCardapioController.java`, dependente de T037 e T047
- [X] T049 [P] [US3] Acrescentar `cardapioService.inativar(id)` e `cardapioService.reativar(id)`, em `bendito-delivary-app/src/services/cardapioService.js`, dependente de T038
- [X] T050 [US3] Acrescentar a `ItemCardapioLinha` os botões `Inativar` e `Reativar`, com o estado de envio e o aviso de falha, e à `CardapioPage` a troca da linha pelo item devolvido e a nova leitura no `404`, em `bendito-delivary-app/src/components/ItemCardapioLinha.jsx` e `bendito-delivary-app/src/pages/CardapioPage.jsx`, dependente de T039 e T049

**Checkpoint**: terceiro pedido de merge. Executa os cenários 10 e 12 com T040 a T045, e continua executando os testes das fases anteriores.

---

## Fase 5: Condicionadas à HU-015

**Meta**: provar, quando a montagem do pedido existir, que o preço gravado no pedido não muda e que o item inativo some da montagem. Entram nos pedidos de merge da HU-015, que as cita por referência: T051 no primeiro (API) e T052 e T053 no segundo (app).

- [ ] T051 [P] [US2] [condicionado HU-015] Teste de ponta a ponta de API do cenário 9 e do passo 3 do cenário 11: pedido registrado com o preço antigo continua com ele, e com o mesmo total, depois de `PUT` no item; pedido novo usa o preço novo; pedido antigo com item inativado continua com o item, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/cardapio/ItemCardapioPedidoIT.java`
- [ ] T052 [P] [US3] [condicionado HU-015] Teste Playwright em computador dos cenários 9 e 11 do guia rápido, com a montagem do pedido da HU-015, em `bendito-delivary-app/tests/e2e/cardapio-pedido-desktop.spec.js`
- [ ] T053 [P] [US3] [condicionado HU-015] Teste Playwright em largura de celular dos mesmos casos de T052, em `bendito-delivary-app/tests/e2e/cardapio-pedido-mobile.spec.js`

---

## Fase 6: Acabamento

- [X] T054 Registrar no `CHANGELOG.md` da API, na seção da próxima versão, a mudança do caminho para `/api/v1/itens-cardapio`, a troca do `toggle-status` por inativar e reativar, as recusas em `400` e o preço em texto, e no do app a aba Cardápio, em `bendito-delivary-api/CHANGELOG.md` e `bendito-delivary-app/CHANGELOG.md`, no pedido de merge de cada mudança
- [X] T055 Conferir por busca o Artigo IV (sem emoji, sem travessão, sem código de HU em tela) nos textos de `constants/cardapio.js`, `MensagensCardapio` e componentes, no pedido de merge de cada história

---

## Dependências e ordem de execução

- Fase 1 antes de todas. T001 antes de T003, T005 e T008 (mesmos textos); T002 antes de T004 e T005; T008 antes de T009; T009 antes de T010.
- História 1: testes T011 a T023 junto da implementação T024 a T029, no mesmo pedido de merge. T024 depende de T003 a T007; T025 de T024; T028 de T026 e T027; T029 de T028.
- História 2 depende da História 1 (T036 de T024, T039 de T028).
- História 3 depende da História 2 (T047 de T036, T048 de T037, T050 de T039).
- Fase 5 depende da HU-015 e entra no pedido dela.
- T019, T032 e T042 editam o mesmo arquivo em fases diferentes, nunca em paralelo. O mesmo vale para T056, T057 e T058.

## Estratégia de entrega

1. Primeiro pedido de merge: Fase 1 e História 1. Cenários 1 a 6. O caminho antigo e o `toggle-status` deixam de existir; a edição volta no segundo pedido.
2. Segundo pedido de merge: História 2. Cenários 7 e 8.
3. Terceiro pedido de merge: História 3. Cenários 10 e 12.
4. Pedidos de merge da HU-015: T051 no primeiro (API) e T052 e T053 no segundo (app), pelas tarefas de referência da spec 015. Cenários 9 e 11.
