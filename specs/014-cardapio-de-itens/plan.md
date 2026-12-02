# Plano de Implementação: Cardápio de itens

**Identificador da funcionalidade**: `014-cardapio-de-itens` | **Ramo de trabalho**: `docs/hu-014-cardapio-de-itens` | **Data**: 2026-12-01 | **Spec**: [spec.md](./spec.md)
**Entrada**: Especificação da funcionalidade em `/specs/014-cardapio-de-itens/spec.md`

## Resumo

Esta funcionalidade entrega a aba Cardápio: cadastro, edição, inativação e reativação dos itens, com nome e preço, guardados no servidor. Parte do módulo `cardapio` que já existe na API (tabela `item_cardapio` da V1, controlador em `/api/itens-cardapio`) e o estende: as rotas passam a `/api/v1/itens-cardapio`, o controlador deixa de herdar do `GenericController`, os erros de campo passam a `400` com `[campo] mensagem` e as mensagens do protótipo, o nome repetido ganha mensagem própria, o preço viaja como texto e ganha teto e limite de casas, a troca de situação vira inativar e reativar explícitos, e a migration V12 acrescenta as restrições do teto e do nome aparado. No front-end, a `CardapioPage` lista os itens, com o formulário de item novo e a edição no próprio item, como no protótipo.

## Contexto Técnico

- **Linguagem e versão**: Java 25 no back-end, JavaScript com React 19 no front-end.
- **Dependências principais**: Spring Boot 4.1 com `JdbcTemplate` e SQL explícito, sem Spring Data JPA. Flyway para as migrations. React com Vite.
- **Armazenamento**: PostgreSQL. Tabela `item_cardapio` existente; migration V12 com duas restrições `CHECK`. Nenhuma coluna nova.
- **Testes**: JUnit 5 com Mockito para validação, mapper, mensagens e serviço; Testcontainers com PostgreSQL real para as rotas e as restrições; Vitest para utilitário, serviço e componentes; Playwright em computador e em largura de celular.
- **Plataforma alvo**: aplicação web responsiva, usada no balcão em computador, tablet e celular.
- **Tipo de projeto**: aplicação web com back-end e front-end separados, nos repositórios `bendito-delivary-api` e `bendito-delivary-app`.
- **Metas de desempenho**: o cardápio de uma marmitaria tem dezenas de itens; a relação sai numa única consulta, sem paginação. Sem meta numérica.
- **Restrições**: nunca excluir item; nunca alterar pedido; mensagens fixas iguais às do protótipo; `core/` sem mudança; proteção das rotas pela HU-013.
- **Escala e âmbito**: um único caixa, um único restaurante e um único perfil de administrador.

## Verificação da Constituição

*Portão: precisa passar antes da pesquisa da Fase 0 e ser reconferido depois do desenho da Fase 1.*

Conferido contra `.specify/memory/constitution.md`.

- [x] Sem rastro de IA em commits, pedidos de merge, ramos, tags, comentários e documentos (Artigos IV e X)
- [x] Trabalho em ramo próprio a partir de `dev`, entregue por pedido de merge mesclado só pelo responsável (Artigo X)
- [x] Back-end Java 25 com Spring Boot 4.1 na arquitetura `core/` mais `business/`, com SOLID e sem JPA, estendendo o módulo existente (Artigos VI e XII)
- [x] Exclusão lógica: nenhuma rota de exclusão, inativação por `ativo` (Artigos VIII e XII)
- [x] Plano de testes: unitários, regressão, ponta a ponta de API com PostgreSQL real e Playwright em computador e em largura de celular, com Vitest no front-end (Artigo XI)
- [x] Regras financeiras respeitadas: preço gravado no pedido, item inativo fora da montagem e presente nos pedidos antigos (Artigo VIII)
- [x] Texto da interface sem emoji, sem travessão, sem código de história e com acentuação correta (Artigos III, IV e VII)
- [x] Artefatos alinhados: o cardápio está no escopo do Artigo II e no protótipo; as divergências do protótipo estão registradas abaixo e não o alteram (Artigo IX)
- [x] Migration versionada (V12) e revisada no pedido de merge (Artigo XII)
- [x] Impacto de versão avaliado: MINOR, decidido (confirmado pelo responsável em 02/12/2026). A mudança do caminho `/api/itens-cardapio` quebraria um cliente, mas nenhum existe (Artigo X). Alternativa descartada: MAJOR

Observação sobre a base: o ramo parte da `dev`, com as specs 001 a 011. A implementação vem depois das HU-001 a HU-013, na ordem da numeração. Da HU-007 vem o `IdRotaFormato` (`business/dia`), reaproveitado para o `id` do item.

Observação sobre o módulo existente: o ponto de partida é o código da `dev` do `bendito-delivary-api`: `V1__cria_item_cardapio.sql`, as dez classes de `business/cardapio` e os testes `ItemCardapioControllerIT`, `ItemCardapioServiceTest`, `ItemCardapioValidationTest` e `CorsConfigIT`. O que cada classe ganha está no [data-model.md](./data-model.md) e as razões no [research.md](./research.md). Os quatro testes existentes mudam e estão nas tarefas T013, T014, T015 e T017.

Observação sobre os testes existentes que esta história quebra:

- `ItemCardapioControllerIT`: caminho `/api/itens-cardapio`, `ItemCardapioRequest` com `BigDecimal`, recusas esperadas em `422` (`nomeVazioOuPrecoInvalidoRetorna422`, `nomeDuplicadoSemDiferenciarMaiusculasRetorna422`), `toggle-status` (`inativarTiraDaListagemPadraoMasMantemComInativos`) e leitura do preço como número. Reescrito em T015, com o teste de situação substituído pelo `ItemCardapioSituacaoIT` de T041.
- `ItemCardapioServiceTest`: `duplicidadeDoBancoViraBusinessException` passa a esperar `FieldValidationException`; os testes de `atualizar` e de `toggleStatus` saem do arquivo, porque o serviço troca a alteração e não expõe mais a troca de situação. A alteração volta testada em T030 (`ItemCardapioEdicaoServiceTest`) e a situação em T040 (`ItemCardapioSituacaoServiceTest`). Reescrito em T014.
- `ItemCardapioValidationTest`: passa de `NegocioException` para `FieldValidationException` e de `ItemCardapioModel` para `ItemCardapioEntrada`. Reescrito em T013.
- `CorsConfigIT`: o caminho das duas chamadas `OPTIONS` passa a `/api/v1/itens-cardapio`. Ajustado em T017.
- `RotasProtegidasIT` (HU-013): a linha da rota antiga `/api/itens-cardapio` dá lugar às rotas novas. Ajustado em T056, T057 e T058.

Observação sobre as mensagens: nove mensagens fixas novas na constante `MensagensCardapio`: sete de campo (`nome` e `preco`), uma do parâmetro `inativos` e `Item do cardápio não encontrado.`. As mensagens de campo saem pelo `GlobalExceptionHandler` real com o prefixo `[campo]`. A tela tem as mesmas mensagens sem o prefixo, em `constants/cardapio.js`, mais os textos de carregamento e falha.

Observação sobre o protótipo: `Cardapio.jsx` e `App.jsx` já têm o formulário, a lista com edição no próprio item, as mensagens, a etiqueta `Inativo`, os botões e a ordem; o teste Playwright do cardápio no protótipo os cobre. Nada é alterado nele. Divergências registradas: o protótipo arredonda o preço com mais de duas casas, não tem teto, não tem carregamento nem falha, por usar dados locais, não apaga a mensagem de erro da edição quando o operador digita e vem com itens de exemplo (Artigo VII). A produção segue a spec. A seção `Cardápio para enviar` do protótipo é da HU-023.

Observação sobre os nomes das specs vizinhas: a navegação das abas do sistema é o estado `aba` de `src/App.jsx` (HU-001 e HU-002), com os botões no `src/components/Cabecalho.jsx`, nome do protótipo adotado pela spec 013; os valores são `caixa`, `pedidos`, `cardapio` e `historico`. A relação de itens ativos que a HU-015 consome é `GET /api/v1/itens-cardapio` com `cardapioService.listar`; a HU-015 também acrescenta ao `IItemCardapioRepository` o `listarPorIdsParaPedido(ids)`, que lê os itens do pedido com `FOR SHARE`, sem mudar as rotas nem os métodos desta.

Observação sobre a sessão: as rotas do cardápio nascem protegidas pelo `SessaoFiltro` da HU-013, que responde `401` antes de qualquer verificação desta especificação. Os testes de API usam a sessão criada pelo `AbstractIntegrationTest` da HU-013 e os testes de tela o estado de `tests/e2e/apoio/sessao.setup.js`. As linhas do cardápio no `RotasProtegidasIT` são desta história (T056, T057 e T058).

Observação sobre a entrega: são três pedidos de merge, cada um com os testes do código que leva. O primeiro leva a Preparação e a História 1 (cenários 1 a 6 do guia rápido); nele o caminho antigo e o `toggle-status` deixam de existir. O segundo leva a História 2 (cenários 7 e 8). O terceiro leva a História 3 (cenários 10 e 12). Os cenários 9 e 11 e as tarefas T051 a T053 são condicionados à HU-015 e entram no pedido de merge dela.

## Estrutura do Projeto

### Documentação desta funcionalidade

```text
specs/014-cardapio-de-itens/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── api-cardapio.md
├── checklists/
│   └── requirements.md
├── spec.md
└── tasks.md
```

### Código-fonte de destino

```text
bendito-delivary-api/
├── src/main/java/br/com/beneditofogao/business/cardapio/
│   ├── ItemCardapioEntrada.java (novo)
│   ├── MensagensCardapio.java (novo)
│   ├── ItemCardapioNaoEncontradoException.java (novo)
│   ├── ItemCardapioDTO.java (alterado: preço em texto)
│   ├── ItemCardapioMapper.java (alterado)
│   ├── IItemCardapioValidation.java (alterado)
│   ├── ItemCardapioValidation.java (alterado)
│   ├── IItemCardapioRepository.java (alterado)
│   ├── ItemCardapioRepositoryImpl.java (alterado)
│   ├── IItemCardapioService.java (alterado)
│   ├── ItemCardapioService.java (alterado)
│   └── ItemCardapioController.java (alterado: sem GenericController, /api/v1)
├── src/main/resources/db/migration/
│   └── V12__restringe_item_cardapio.sql (novo)
└── src/test/java/br/com/beneditofogao/
    ├── business/cardapio/
    │   ├── ItemCardapioValidationTest.java (alterado)
    │   ├── MensagensCardapioTest.java (novo)
    │   ├── ItemCardapioMapperTest.java (novo)
    │   ├── ItemCardapioServiceTest.java (alterado)
    │   ├── ItemCardapioControllerIT.java (alterado)
    │   ├── ItemCardapioRestricoesBancoIT.java (novo)
    │   ├── ItemCardapioEdicaoServiceTest.java (novo)
    │   ├── ItemCardapioEdicaoIT.java (novo)
    │   ├── ItemCardapioSituacaoServiceTest.java (novo)
    │   ├── ItemCardapioSituacaoIT.java (novo)
    │   └── ItemCardapioPedidoIT.java (novo, condicionado à HU-015)
    ├── business/sessao/
    │   └── RotasProtegidasIT.java (alterado: rotas do cardápio)
    └── config/
        └── CorsConfigIT.java (alterado: caminho)

bendito-delivary-app/
├── src/
│   ├── App.jsx (alterado: aba `cardapio`)
│   ├── constants/
│   │   └── cardapio.js
│   ├── utils/
│   │   └── itemCardapio.js
│   ├── services/
│   │   └── cardapioService.js
│   ├── components/
│   │   ├── Cabecalho.jsx (alterado: botão da aba Cardápio)
│   │   ├── FormItemCardapio.jsx
│   │   └── ItemCardapioLinha.jsx
│   └── pages/
│       └── CardapioPage.jsx
└── tests/
    ├── unit/
    │   ├── itemCardapio.test.js
    │   ├── cardapioService.test.js
    │   ├── FormItemCardapio.test.jsx
    │   ├── CardapioPage.test.jsx
    │   ├── ItemCardapioLinhaEdicao.test.jsx
    │   └── ItemCardapioLinhaSituacao.test.jsx
    └── e2e/
        ├── cardapio-cadastro-desktop.spec.js
        ├── cardapio-cadastro-mobile.spec.js
        ├── cardapio-edicao-desktop.spec.js
        ├── cardapio-edicao-mobile.spec.js
        ├── cardapio-situacao-desktop.spec.js
        ├── cardapio-situacao-mobile.spec.js
        ├── cardapio-pedido-desktop.spec.js (condicionado à HU-015)
        └── cardapio-pedido-mobile.spec.js (condicionado à HU-015)
```

**Decisão de estrutura**: tudo no módulo `cardapio` existente do `business/`, sem módulo novo. O `core/` não muda. O `IdRotaFormato` é lido de `business/dia`, onde a HU-007 o colocou.

**Controlador**: o `ItemCardapioController` declara `GET` (relação, com `inativos` em `String`), `GET /{id}`, `POST`, `PUT /{id}`, `PATCH /{id}/inativar` e `PATCH /{id}/reativar`, com `id` em `String`, e não herda do `GenericController`. Nenhuma rota `DELETE`.

**Ordem no serviço**: no cadastro, normalizar, validar campos, conferir nome repetido, gravar. Na alteração, normalizar, validar campos, conferir `id` e existência, conferir nome repetido sem o próprio item, gravar nome e preço. Na inativação e na reativação, conferir `id` e existência, gravar a situação. A transação é aberta em cada método de entrada chamado pelo controlador. A violação do índice único vira a `FieldValidationException` do nome repetido.

**Tela**: a `CardapioPage` lê `listar({ incluirInativos: true })` a cada montagem, guarda a lista com `useReducer`, ordena com `Intl.Collator('pt-BR', { sensitivity: 'base' })`, mostra carregamento (`role="status"`), falha (`role="alert"` com `Tentar de novo`) e vazio, e guarda qual item está em edição (um por vez). O `FormItemCardapio` valida com `validarItem` antes de enviar, desabilita o botão durante o envio, limpa e devolve o foco a `Nome do item` no sucesso. A `ItemCardapioLinha` mostra nome, preço, etiqueta, `Editar` e `Inativar` ou `Reativar`, e a edição no próprio item com `Cancelar` e `Salvar`. Depois de inativar ou reativar, o foco fica no botão de situação do mesmo item, já na nova posição da lista.

## Fronteiras com outras histórias

| História | O que entrega | O que fica de fora desta |
|---|---|---|
| HU-014 (esta) | Cadastro, edição, inativação e reativação; relação de itens ativos e de todos | Montagem do pedido e texto para enviar |
| HU-007 | `IdRotaFormato` | O cardápio |
| HU-001 e HU-002 | Navegação das abas | A aba Cardápio, que esta acrescenta |
| HU-013 | Login, proteção das rotas, `Sair` no cabeçalho e o `RotasProtegidasIT` | As linhas do cardápio nesse teste, que esta acrescenta |
| HU-015 | Montagem do pedido com itens ativos, preço gravado no pedido, recusa de item inativo no registro | O cadastro dos itens |
| HU-018 | Itens vendidos, pelo nome gravado no pedido | O cardápio |
| HU-023 | Texto do cardápio para enviar, na mesma aba, com os itens ativos | O cadastro |

## Rastreamento de Complexidade

Sem violações que precisem de justificativa. O controlador deixa de herdar do `GenericController` pelo mesmo motivo das specs 002 a 009, registrado na pesquisa.
