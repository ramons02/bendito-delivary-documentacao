# Tarefas: Cardápio para enviar ao cliente

**Entrada**: Documentos de desenho em `/specs/023-cardapio-para-enviar/`
**Pré-requisitos**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/)
**Dependência de história**: as HU-001 a HU-022 implementadas, na ordem da numeração. A HU-014 entrega a `CardapioPage`, o `cardapioService.listar`, o `src/utils/itemCardapio.js`, o `src/constants/cardapio.js` e os testes de tela do cardápio; a HU-021 entrega o botão de copiar (`BotaoCopiar`), a função de cópia (`copiarTexto`) e a função de link (`linkWhatsApp`, em `src/utils/whatsapp.js`); a HU-013 a sessão e o estado de sessão do Playwright (`tests/e2e/apoio/sessao.setup.js`).

**Testes**: Obrigatórios pelo Artigo XI da constituição, no mesmo pedido de merge do código que cobrem.

**Organização**: as tarefas são agrupadas por história de usuário. As Histórias 1 e 2 dividem o mesmo componente e entram juntas na Fase 2.

## Formato: `[ID] [P?] [Story] Descrição`

- **[P]**: pode rodar em paralelo, em arquivos diferentes e sem dependência de tarefa incompleta.
- **[Story]**: história de usuário à qual a tarefa pertence: US1, US2 ou US3.

## Convenções de caminho

- Front-end: `bendito-delivary-app/`.
- Protótipo: `bendito-delivary-documentacao/prototipo/`.
- Nenhuma tarefa no `bendito-delivary-api`.

---

## Fase 1: Preparação

**Meta**: textos fixos da seção.

- [X] T001 Acrescentar ao arquivo de constantes do cardápio os textos do contrato de tela: `Cardápio para enviar`, `Lista só os itens ativos, com preço, pronta para colar na conversa ou no status do WhatsApp.`, `Cardápio do Bendito Fogão`, `Feito no dia, feito com amor!`, `Abrir no WhatsApp` e `Copiar cardápio`, sem mudar as constantes da spec 014, em `bendito-delivary-app/src/constants/cardapio.js`

**Checkpoint**: textos prontos, sem tela nova.

---

## Fase 2: Histórias 1 e 2, ver, copiar e abrir no WhatsApp (Prioridade: P1)

**Meta**: funções puras do texto e do link, comparação compartilhada e o componente da seção.

**Teste independente**: cenários 1 a 4 do guia rápido, pelo componente.

### Testes das Histórias 1 e 2 (obrigatórios)

- [X] T002 [P] [US1] Teste Vitest das funções puras: `textoCardapio` com a massa do [data-model.md](./data-model.md) devolvendo exatamente o texto esperado (título, linha vazia, `Água mineral: R$ 4,00`, `Bolo de pote: R$ 9,00`, `Marmita grande: R$ 28,00`, `Suco natural: R$ 8,50`, linha vazia, lema, sem `\n` no fim e sem `Prato antigo`); nenhum U+00A0 no texto; preço `99999.99` como `R$ 99.999,99`; `Água mineral` e `agua mineral` juntos, o de menor `id` primeiro; `Água mineral` antes de `Bolo`; nome com `*` e `_` sem escape; lista vazia e lista só de inativos devolvendo só `Cardápio do Bendito Fogão`; a lista recebida não é alterada. `linkWhatsApp(null, texto)` da spec 021 com o texto do cardápio: começa com `https://wa.me/?text=`, sem número; `decodeURIComponent` da parte depois de `text=` igual ao texto; `&`, `#`, `?`, `+`, `%`, acento e quebra de linha codificados. `compararItensPorNome`: ordem do português sem diferenciar maiúsculas, minúsculas e acentos, empate pelo `id`, em `bendito-delivary-app/tests/unit/textoCardapio.test.js`
- [X] T003 [P] [US1] Teste Vitest de `CardapioParaEnviar` (cobre também a História 2), com o botão de copiar da spec 021 real e a área de transferência simulada: `section` rotulada `Cardápio para enviar`, texto de ajuda, `<pre>` com o texto de `textoCardapio`; com itens ativos, link `Abrir no WhatsApp` com `href` igual a `linkWhatsApp(null, texto)`, `target="_blank"` e `rel="noopener noreferrer"`; sem item ativo, o elemento sem `href`, com `role="link"`, `aria-disabled="true"` e a classe desativada, e o clique não abre nada; `Copiar cardápio` copiando o texto da prévia (só o título sem item ativo), mostrando `Copiado` e voltando ao rótulo depois de dois segundos com relógio simulado; cópia recusada (área de transferência e alternativa da spec 021 recusadas) mostrando `Não foi possível copiar`; troca da propriedade `itens` (item inativado, preço novo, nome novo, item novo) refletida na prévia e no `href`; 60 itens renderizados com todas as linhas; nenhuma chamada ao `cardapioService` em nenhuma ação, em `bendito-delivary-app/tests/unit/CardapioParaEnviar.test.jsx`

### Implementação das Histórias 1 e 2

- [X] T004 [US1] Extrair a comparação de nomes da `CardapioPage` para a função pura `compararItensPorNome(a, b)` (`Intl.Collator('pt-BR', { sensitivity: 'base' })` sobre `nome`, empate por `a.id - b.id`), exportada de `bendito-delivary-app/src/utils/itemCardapio.js`, e fazer a `CardapioPage` usá-la dentro de cada grupo (ativos primeiro), sem mudar a ordem da lista, em `bendito-delivary-app/src/utils/itemCardapio.js` e `bendito-delivary-app/src/pages/CardapioPage.jsx`
- [X] T005 [US1] Criar `textoCardapio(itens)` (filtra `ativo`, ordena uma cópia por `compararItensPorNome`, formata `Number(preco)` com `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })` trocando U+00A0 por espaço comum, junta as linhas com `\n`; sem ativos, só o título), com os textos de T001, em `bendito-delivary-app/src/utils/textoCardapio.js`, dependente de T001 e T004
- [X] T006 [US1] Criar o componente `CardapioParaEnviar` conforme o contrato de tela: `section` rotulada pelo título, texto de ajuda, `<pre>` com quebra automática das linhas, link `Abrir no WhatsApp` habilitado ou desativado sem `href` e fora da tabulação, e o botão de copiar da spec 021 com o rótulo `Copiar cardápio`, sem estado próprio e sem chamada de serviço, com o estilo do protótipo (`.whats-previa`, `.whats-acoes`, botões com alvo de toque grande e quebra dos botões em largura de celular), em `bendito-delivary-app/src/components/CardapioParaEnviar.jsx`, dependente de T005

**Checkpoint**: o componente monta, copia e abre o texto certo a partir de uma lista.

---

## Fase 3: História 3, prévia sempre atual na aba (Prioridade: P1)

**Meta**: a seção ligada à lista da `CardapioPage`.

**Teste independente**: cenário 5 do guia rápido.

### Testes da História 3 (obrigatórios)

- [X] T007 [P] [US3] Teste Vitest da `CardapioPage` com a seção, com o `cardapioService` simulado como nos testes da spec 014: a seção não aparece enquanto `Carregando o cardápio...` está na tela nem depois de `Não foi possível carregar o cardápio.`, e aparece depois de `Tentar de novo` com sucesso; aparece depois do formulário e da lista; com a massa, a prévia igual ao texto esperado; depois de `inativar` e `reativar` com sucesso, a prévia sem e com o item, sem nova chamada a `listar`; depois de `atualizar` com sucesso, preço e nome novos na posição alfabética; depois de `criar`, o item novo na prévia; com edição aberta e preço digitado sem salvar, a prévia com o preço gravado; com `atualizar` rejeitado por `[nome] Já existe um item com esse nome.` ou por falha de rede, e com `inativar` rejeitado, a prévia sem mudança; com `404` `Item do cardápio não encontrado.`, a seção some durante a nova leitura e volta com a lista nova; inativar o último ativo deixa a prévia só com o título e o link desativado, e reativar o habilita, em `bendito-delivary-app/tests/unit/CardapioPageEnvio.test.jsx`

### Implementação da História 3

- [X] T008 [US3] Renderizar na `CardapioPage`, depois do formulário `Novo item do cardápio` e da lista `Itens do cardápio`, na largura inteira da aba, `<CardapioParaEnviar itens={...} />` com a mesma lista de itens gravados que a lista usa, só quando o estado da leitura é de sucesso (não na leitura em andamento, inclusive a nova leitura depois do `404`, nem na falha), sem mudar mais nada da página, em `bendito-delivary-app/src/pages/CardapioPage.jsx`, dependente de T004 e T006

**Checkpoint**: a aba Cardápio mostra a prévia sempre igual à lista gravada.

---

## Fase 4: Testes de tela e specs vizinhas

**Meta**: os fluxos em computador e em largura de celular, e os testes de tela da spec 014 sem ambiguidade com a prévia.

**Teste independente**: cenários 1 a 7 do guia rápido.

- [X] T009 [US3] Ajustar os testes da spec 014 que buscam um item pelo texto na página inteira para buscá-lo dentro da lista `Itens do cardápio`, sem mudar o que cada teste confere, e conferir no Vitest da página as buscas por expressão regular e as contagens de botões e links, em `bendito-delivary-app/tests/e2e/cardapio-cadastro-desktop.spec.js`, `cardapio-cadastro-mobile.spec.js`, `cardapio-edicao-desktop.spec.js`, `cardapio-edicao-mobile.spec.js`, `cardapio-situacao-desktop.spec.js`, `cardapio-situacao-mobile.spec.js`, `cardapio-pedido-desktop.spec.js`, `cardapio-pedido-mobile.spec.js` e `bendito-delivary-app/tests/unit/CardapioPage.test.jsx`, dependente de T008
- [X] T010 [P] [US3] Teste Playwright em computador, com a sessão da HU-013, permissões de área de transferência concedidas e itens cadastrados pela tela com sufixo próprio da execução (banco compartilhado entre arquivos): prévia com os itens da execução na ordem alfabética, com os preços, sem o inativo, começando pelo título e terminando pelo lema; `Copiar cardápio` com `Copiado`, volta ao rótulo e texto da área de transferência igual à prévia; `Abrir no WhatsApp` abrindo outra aba em `https://wa.me/?text=` (rota `https://wa.me/**` interceptada e respondida no contexto) com o texto decodificado igual à prévia; nenhum pedido a `/api/` registrado durante os toques em `Abrir no WhatsApp` e `Copiar cardápio` (FR-011 e FR-012); inativar, reativar, editar preço e nome e cadastrar refletidos na prévia; edição sem salvar sem efeito; sem itens ativos, com a leitura da lista interceptada devolvendo só inativos: prévia só com o título, link com `aria-disabled="true"` e sem `href`, clique sem abrir aba e elemento pulado pela tecla Tab; com a leitura da lista interceptada com erro, a seção ausente, em `bendito-delivary-app/tests/e2e/cardapio-envio-desktop.spec.js`, dependente de T008
- [X] T011 [P] [US3] Teste Playwright em largura de celular dos mesmos fluxos de prévia, cópia e abertura de T010, mais: seção abaixo da lista, sem rolagem lateral da página (`scrollWidth` igual à largura da janela), item com nome de 60 caracteres quebrado dentro do cartão e botões com altura de alvo de toque grande, em `bendito-delivary-app/tests/e2e/cardapio-envio-mobile.spec.js`, dependente de T008

**Checkpoint**: pedido de merge do app pronto, com os cenários 1 a 7.

---

## Fase 5: Alinhamento do protótipo (Artigos IX e XI)

**Meta**: o protótipo validado segue a HU nas três divergências do plano.

**Teste independente**: cenário 8 do guia rápido.

- [x] T012 Alinhar o protótipo: `textoCardapio` devolve só `Cardápio do Bendito Fogão` quando não há item ativo e usa espaço comum depois de `R$`, em `prototipo/src/utils.js`; o link `Abrir no WhatsApp` desativado fica sem `href`, com `role="link"`, `aria-disabled="true"` e a classe `desativado`, em `prototipo/src/componentes/Cardapio.jsx`, sem mudar textos, posição nem estilo da seção
- [x] T013 Acrescentar ao bloco `Cardápio para enviar` do teste Playwright do cardápio do protótipo: sem item ativo, a prévia é exatamente `Cardápio do Bendito Fogão` e o link não tem `href`, não abre aba ao clique e é pulado pela tecla Tab; o texto copiado não tem U+00A0. Os testes existentes do bloco continuam passando sem a normalização de espaço, no diretório `prototipo/tests/e2e/`, dependente de T012

**Checkpoint**: alinhamento do protótipo pronto, no pedido de merge de consolidação do lote, com o cenário 8.

---

## Fase 6: Polimento

- [X] T014 Conferir por busca nos arquivos alterados do app e do protótipo que não há emoji, travessão, código de história nem texto sem acento nos textos de tela (Artigo IV), e rodar as suítes Vitest e Playwright do cardápio das specs 014 e 023, em `bendito-delivary-app/src/` e `prototipo/src/`, dependente de T009, T010, T011 e T013
- [X] T015 Executar os cenários 1 a 7 do guia rápido contra o app e registrar o resultado no pedido de merge do app, em `specs/023-cardapio-para-enviar/quickstart.md`, dependente de T014

---

## Dependências e ordem de execução

- T001 primeiro. T002 e T003 em paralelo, antes da implementação. T004, depois T005, depois T006.
- T007 em paralelo com a Fase 2. T008 depende de T004 e T006.
- T009, T010 e T011 dependem de T008; T010 e T011 em paralelo.
- T012 e T013 não dependem do app e podem ir antes.
- T014 e T015 por último.

## Paralelismo

- Fase 2: T002 e T003 juntos.
- Fase 4: T010 e T011 juntos.
- Fase 5 inteira em paralelo com as Fases 1 a 4.

## Estratégia de entrega

- Pedido de merge do app (`bendito-delivary-app`): T001 a T011, T014 e T015. Executa os cenários 1 a 7 do guia rápido. As três histórias entram juntas, porque a seção só tem valor ligada à aba.
- Pedido de merge de consolidação do lote 020 a 023 (`bendito-delivary-documentacao`): T012 e T013. Executa o cenário 8. Independe do primeiro.

## Cobertura

| Item | Tarefas | Guia rápido |
|---|---|---|
| FR-001 | T001, T003, T006, T008, T010 | 1 |
| FR-002 | T002, T005 | 1 |
| FR-003 | T002, T004, T005, T010 | 1, 5 |
| FR-004 | T002, T005 | 1, 5 |
| FR-005 | T002, T003, T006, T010, T012, T013 | 4, 8 |
| FR-006 | T003, T006, T011 | 2, 7 |
| FR-007 | T003, T007, T008, T010 | 5 |
| FR-008 | T007, T008, T010 | 5 |
| FR-009 | T002, T003, T006, T010 | 3 |
| FR-010 | T003, T010 | 2 |
| FR-011 | T003, T010 | 3, 6 |
| FR-012 | T010 | 3 |
| SC-001 | T002, T010 | 1 |
| SC-002 | T007, T010 | 5 |
| SC-003 | T010 | 2, 3 |
| SC-004 | T003, T010 | 3 |
| SC-005 | T003, T010 | 4 |
| Critérios da HU-023 | T003, T007, T010, T011 | 1 a 5 |
| Casos de borda | T002, T003, T007, T010, T011 | 3 a 7 |
