# Tarefas: Página inicial

**Entrada**: Documentos de desenho em `/specs/012-pagina-inicial/`
**Pré-requisitos**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/)
**Dependência de história**: a HU-001 entrega a `DiaPage`. A HU-013 entrega `sessaoService.confirmar()`, a `LoginPage` com `aoVoltar`, a rota `GET /api/v1/sessao`, o estado `tela` do `App` e o passo de preparação dos testes de tela (`tests/e2e/apoio/sessao.setup.js`), no primeiro pedido de merge dela, onde estas tarefas também entram.

**Testes**: Obrigatórios pelo Artigo XI da constituição, no mesmo pedido de merge do código que cobrem.

**Organização**: as tarefas são agrupadas por história de usuário. Os testes de tela das duas histórias ficam numa fase própria, depois da ligação no `App`, porque a página só é alcançada por ele; todos entram no mesmo pedido de merge.

## Formato: `[ID] [P?] [Story] Descrição`

- **[P]**: pode rodar em paralelo, em arquivos diferentes e sem dependência de tarefa incompleta.
- **[Story]**: história de usuário à qual a tarefa pertence: US1 ou US2.
- Os nomes da HU-013 são os da spec 013 (observação do plano).

## Convenções de caminho

- Front-end: `bendito-delivary-app/`. Nenhuma mudança em `bendito-delivary-api/`.

---

## Fase 1: Preparação (infraestrutura compartilhada)

**Meta**: logo, fontes, textos fixos, ícones e estilo da página.

- [ ] T001 [P] Copiar `prototipo/public/logo.jpeg` do repositório de documentação para `bendito-delivary-app/public/logo.jpeg`, sem alterar a imagem
- [ ] T002 [P] Conferir e ajustar `bendito-delivary-app/index.html`: `lang="pt-BR"`, título `Bendito Fogão Caixa`, ícone `/logo.jpeg` e as fontes `Nunito` (400, 600, 700, 800) e `Pacifico` com `display=swap`, como o `index.html` do protótipo
- [ ] T003 [P] Criar as constantes com todos os textos fixos do contrato de tela (topo, apresentação, `CATEGORIAS` com as seis chaves e nomes, `BENEFICIOS` com cor, título e texto, `CANAIS` com os cinco canais do Artigo II, chamada final, `CONTATOS`, `Carregando`) e `PRAZO_CONFERENCIA_SESSAO_MS = 10000`, em `bendito-delivary-app/src/constants/paginaInicial.js`
- [ ] T004 [P] Criar os seis ícones de traço do protótipo (`vendas`, `saidas`, `troco`, `fechamento`, `historico`, `relatorios`) com `aria-hidden`, copiados de `prototipo/src/componentes/Inicio.jsx`, em `bendito-delivary-app/src/components/IconesPaginaInicial.jsx`
- [ ] T005 [P] Criar a folha da página com as regras `ini-` de `prototipo/src/estilos.css` (cores do Artigo III, topo fixo, quebras em 1024, 820 e 640 pixels, faixa de categorias com rolagem própria até 640 pixels), acrescida de `scroll-margin-top` igual à altura do topo nas seções `#recursos` e `#canais`, botões com altura mínima de 44 pixels, fonte de reserva do sistema e a tela de espera centralizada, em `bendito-delivary-app/src/styles/paginaInicial.css`

**Checkpoint**: a base visual está pronta.

---

## Fase 2: História 1, ver a página inicial (Prioridade: P1)

**Meta**: a página do contrato, sem dado financeiro e sem chamada ao servidor.

**Teste independente**: cenários 1, 2, 4, 5 e 8 do guia rápido, pelos testes da Fase 4.

### Testes da História 1 (obrigatórios)

- [ ] T006 [P] [US1] Teste Vitest de `PaginaInicialPage`: regiões `banner`, `main` e `contentinfo`; um único `h1` com `Seu caixa de delivery, simples como pedir uma marmita.`; ordem das seções do FR-005; a navegação `Seções da página` com `O que você controla` (`#recursos`) e `Canais` (`#canais`); a marca `Bendito Fogão, início` (`#inicio`); as seis categorias, os três cartões com cor e texto e os cinco canais na ordem do contrato; a chamada final; os três contatos; texto alternativo `Bendito Fogão Marmitaria Delivery` na logo da apresentação e vazio nas do topo e do rodapé; cada um dos três acessos chama `aoEntrar`; nenhuma chamada a `fetch` durante a montagem e os cliques; nenhum `R$` no texto; ao montar, `window.scrollTo(0, 0)` com `abrirNaAncora` falso, mesmo com `#canais` no endereço; com `abrirNaAncora` verdadeiro e `#canais` no endereço, a seção `canais` levada à vista; e o texto sem emoji, travessão, hífen solto nem código de história, em `bendito-delivary-app/tests/unit/PaginaInicialPage.test.jsx`

### Implementação da História 1

- [ ] T007 [US1] Criar `PaginaInicialPage` com as propriedades `aoEntrar` e `abrirNaAncora`, os três acessos ligados a `aoEntrar`, as seções e os textos das constantes, os ícones, a folha da página e, ao montar, a ida à seção da âncora `#recursos` ou `#canais` do endereço só com `abrirNaAncora` verdadeiro, e ao topo nos demais casos (FR-020), sem chamada ao servidor, em `bendito-delivary-app/src/pages/PaginaInicialPage.jsx`, dependente de T001, T003, T004 e T005

**Checkpoint**: a página existe e passa nos testes unitários.

---

## Fase 3: História 2, chegar à tela certa ao abrir o sistema (Prioridade: P1)

**Meta**: tela de espera, conferência com prazo, decisão da tela de entrada e ida ao login.

**Teste independente**: cenários 3, 6 e 7 do guia rápido, pelos testes da Fase 4.

### Testes da História 2 (obrigatórios)

- [ ] T008 [P] [US2] Teste Vitest de `telaDeEntrada`: `decidirTelaDeEntrada` devolve `sistema` só para a sessão `{ usuario: 'admin', segundosRestantes: 28800 }` e `inicio` para `null`, `undefined`, `{}` e `{ segundosRestantes: 'sim' }`; `conferirSessaoComPrazo` resolve a sessão e `null` como vieram, `null` para outro valor e para rejeição, `null` aos 10000 milissegundos com relógio simulado e resposta atrasada descartada, e nunca rejeita, em `bendito-delivary-app/tests/unit/telaDeEntrada.test.js`
- [ ] T009 [P] [US2] Teste Vitest de `TelaEspera`: logo com texto alternativo vazio, `Carregando` com `role="status"` e sem emoji, travessão nem hífen solto, em `bendito-delivary-app/tests/unit/TelaEspera.test.jsx`
- [ ] T010 [P] [US2] Teste Vitest da tela de entrada do `App`, com `sessaoService.confirmar`, `DiaPage`, `LoginPage` e o serviço do dia da HU-001 simulados: a tela de espera primeiro; a sessão mostra a `DiaPage` e `PaginaInicialPage` nunca é montada; `null`, rejeição e 10000 milissegundos sem resposta mostram a página inicial; resposta atrasada não troca a tela; cada acesso mostra a `LoginPage`; dois acessos seguidos mostram uma única `LoginPage`; a primeira decisão passa `abrirNaAncora` verdadeiro e a volta do login passa falso, com `aoVoltar` levando à página inicial no topo mesmo com `#canais` no endereço; `sessaoService.confirmar` chamada uma única vez; nenhum serviço de dado do caixa chamado antes de `sistema`, em `bendito-delivary-app/tests/unit/App.entrada.test.jsx`

### Implementação da História 2

- [ ] T011 [P] [US2] Criar `decidirTelaDeEntrada(resultado)` e `conferirSessaoComPrazo(conferir, prazoMs = PRAZO_CONFERENCIA_SESSAO_MS)`, que corre a conferência contra o prazo, normaliza o resultado pela tabela do modelo de dados e nunca rejeita, em `bendito-delivary-app/src/utils/telaDeEntrada.js`, dependente de T003
- [ ] T012 [P] [US2] Criar `TelaEspera` com a logo e `Carregando` em `role="status"`, em `bendito-delivary-app/src/components/TelaEspera.jsx`, dependente de T001, T003 e T005
- [ ] T013 [US2] Alterar o `App` criado pela spec 013: `TelaEspera` no estado `confirmando`, o inicial; ao montar, uma única chamada de `conferirSessaoComPrazo(sessaoService.confirmar)` e a decisão por `decidirTelaDeEntrada`, aplicada só se o estado ainda for `confirmando`, guardando a sessão para o temporizador da HU-013; `PaginaInicialPage` com `abrirNaAncora` verdadeiro só quando veio da primeira decisão e `aoEntrar` que passa a `login` só a partir de `inicio`; `LoginPage` com `aoVoltar` que passa a `inicio`; o sistema (HU-001) em `sistema`, sem pedir dado do caixa antes; as transições de login aceito, `Sair` e sessão expirada ficam com a HU-013, em `bendito-delivary-app/src/App.jsx`, dependente de T007, T011, T012 e, na spec 013, da criação da `App` e da `LoginPage`

**Checkpoint**: o sistema abre na tela certa e passa nos testes unitários.

---

## Fase 4: Testes de tela das duas histórias

**Meta**: Playwright em computador e em largura de celular, com a rota `GET /api/v1/sessao` da HU-013 interceptada (ativa, inativa, erro `500`, falha de rede, resposta inesperada e demora de 15 segundos com relógio do Playwright).

- [ ] T014 [P] [US1] Teste Playwright em computador da página inicial, com a conferência inativa: cenário 1 (ordem e textos, sessão expirada), cenário 2 (links de seção com o título abaixo do topo fixo, marca, endereço com `#canais`), cenário 4 (só a conferência entre os pedidos ao servidor, sem `R$`), cenário 5 em 1024, 1280 e 1920 pixels (sem rolagem horizontal, conteúdo na largura, botões com 44 pixels) e cenário 8 (redação do Artigo IV, cores e fonte do Artigo III, papéis, fonte e logo bloqueadas), em `bendito-delivary-app/tests/e2e/pagina-inicial-desktop.spec.js`, dependente de T013
- [ ] T015 [P] [US1] Teste Playwright em largura de celular da página inicial: cenários 1, 4 e 8, e o cenário 5 em 320, 390 e 768 pixels (sem rolagem horizontal, links ausentes do topo, `Entrar` no topo, logo antes do título, `Entrar no sistema` na largura toda, faixa de categorias com rolagem própria), em `bendito-delivary-app/tests/e2e/pagina-inicial-mobile.spec.js`, dependente de T013
- [ ] T016 [P] [US2] Teste Playwright em computador da tela de entrada: cenário 3 (os três acessos levam ao login e o voltar à página inicial no topo, inclusive depois de usar o link `Canais`, clique duplo, sessão aberta depois sem troca nem conferência nova), cenário 6 (espera e vendas do dia, `Seu caixa de delivery` nunca visível, nenhum dado do caixa pedido antes da conferência) e cenário 7 (rede, `500`, resposta inesperada e demora com a página inicial aos 10 segundos e a resposta tardia ignorada), em `bendito-delivary-app/tests/e2e/entrada-desktop.spec.js`, dependente de T013
- [ ] T017 [P] [US2] Teste Playwright em largura de celular dos mesmos cenários de T016, com a rolagem até a chamada final no lugar do link `Canais`, que não aparece no topo do celular, em `bendito-delivary-app/tests/e2e/entrada-mobile.spec.js`, dependente de T013

**Checkpoint**: as duas histórias estão completas e testadas.

---

## Fase 5: Acabamento

- [ ] T018 Conferir os testes que a T004 da spec 001 trouxe do protótipo para `bendito-delivary-app/tests/e2e/` e retirar deles os casos da página inicial (bloco `Página inicial` de `inicio-e-login.spec.js` e a parte da página inicial de `redacao.spec.js`), cobertos agora por T014 a T017, sem tocar nos casos do login, que são da HU-013, dependente de T014 e T015
- [ ] T019 Rodar a suíte completa do app, Vitest e Playwright nos dois projetos (computador e celular), e confirmar que os testes de tela das specs 001 a 011 continuam passando com a tela de espera antes das vendas do dia, em `bendito-delivary-app/`, dependente de T018

---

## Dependências e ordem de execução

- Fase 1: T001 a T005 em paralelo, sem dependência.
- Fase 2: T006 em paralelo com a Fase 1; T007 depois de T001, T003, T004 e T005.
- Fase 3: T008, T009 e T010 em paralelo com as fases anteriores; T011 depois de T003; T012 depois de T001, T003 e T005; T013 depois de T007, T011, T012 e, na spec 013, da criação da `App` e da `LoginPage`.
- Fase 4: T014 a T017 em paralelo, depois de T013.
- Fase 5: T018 depois de T014 e T015; T019 depois de T018.
- Dependência externa: a HU-001 (`DiaPage`) mesclada antes; da HU-013, no mesmo pedido de merge, a rota `GET /api/v1/sessao`, `sessaoService.confirmar()`, a `App` com o estado `tela` e a `LoginPage` (tarefas citadas no plano).

## Paralelismo

- Preparação: T001, T002, T003, T004 e T005.
- Testes unitários: T006, T008, T009 e T010.
- Implementação: T011 e T012.
- Testes de tela: T014, T015, T016 e T017.

## Estratégia de entrega

- As 19 tarefas entram no primeiro pedido de merge da HU-013, que executa também os cenários 1 a 8 do guia rápido desta spec.
- Nenhuma migration.
- Cobertura: FR-001 a FR-004 em T008, T010, T011, T013, T016 e T017; FR-005 a FR-013 e FR-019 em T006, T007, T014 e T015; FR-014 em T006, T010, T013, T016 e T017; FR-015 em T006, T010, T014 e T015; FR-016 a FR-018 em T005, T006, T009, T014 e T015; FR-020 em T006, T007, T010, T014 e T016.
