# Tarefas: Avisar o cliente pelo WhatsApp

**Entrada**: Documentos de desenho em `/specs/021-avisar-cliente-pelo-whatsapp/`
**Pré-requisitos**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/)
**Dependência de história**: as HU-015, HU-016 e HU-017 implementadas no app. A HU-015 entrega o `PedidoDTO` com `telefone`; a HU-016 a `JanelaPedido` com os modos aberto por `pedido` e de leitura, o indicador `cancelado`, `utils/cupom.js` (`nomeForma` e o formato de moeda) e a classe `nao-imprimir`; a HU-017 a `ListaPedidos`, `utils/listaPedidos.js` (`botoesDaLinha`), `constants/listaPedidos.js` e as tarefas condicionadas do botão `WhatsApp`.

**Testes**: Obrigatórios pelo Artigo XI da constituição, no mesmo pedido de merge do código que cobrem. Não há teste de API, porque a API não muda.

**Organização**: as tarefas são agrupadas por história de usuário.

## Formato: `[ID] [P?] [Story] Descrição`

- **[P]**: pode rodar em paralelo, em arquivos diferentes e sem dependência de tarefa incompleta.
- **[Story]**: história de usuário à qual a tarefa pertence: US1 a US5.

## Convenções de caminho

- Front-end: `bendito-delivary-app/`. O back-end não muda.

---

## Fase 1: Preparação do front-end

**Meta**: textos, funções puras das mensagens e do link e a função de cópia, testados sem tela.

- [X] T001 [P] Teste Vitest de `utils/whatsapp.js`: `ETAPAS_WHATSAPP` com as três chaves e rótulos na ordem do contrato; `mensagemPedido` com o pedido do exemplo do contrato dá, linha a linha, o texto de `Pedido recebido`, e sem observação (nula e texto vazio) não traz a linha `Observação:`; com um item de quantidade 1 dá `1 x <nome>`; com 15 itens, 15 linhas na ordem do pedido; `Pagamento:` com o nome mostrado de `DINHEIRO`, `PIX`, `CARTAO_CREDITO` e `PAGO_ONLINE_APP` (`Pago Online no App`); `Total: R$ 64,00` com o espaço não separável normalizado; em dinheiro com troco, sem valor recebido nem troco; nenhum preço de item, canal nem telefone no texto; `entrega` e `retirada` dão os textos exatos do contrato, sem itens e sem `R$`; as três terminam com `Feito no dia, feito com amor!`; `formatarTelefone` dá `(91) 98888-7777` com 11 dígitos, `(91) 3333-4444` com 10 e o próprio valor com outro tamanho; `linkWhatsApp('91988887777', texto)` começa com `https://wa.me/5591988887777?text=` e, decodificado, devolve o texto com quebras de linha, `&`, `#`, `?`, `+`, `%`, aspas e acentos; `linkWhatsApp(null, texto)` começa com `https://wa.me/?text=`, em `bendito-delivary-app/tests/unit/whatsapp.test.js`
- [X] T002 [P] Teste Vitest de `utils/copiar.js`: `copiarTexto` devolve `true` quando `navigator.clipboard.writeText` resolve; quando ele rejeita ou não existe, usa a alternativa (`document.execCommand('copy')` simulado) e devolve o resultado dela; devolve `false` sem lançar quando as duas falham; a área de texto temporária é `readonly`, criada dentro do `recipiente` com o texto inteiro selecionado (`selectionStart` 0 e `selectionEnd` igual ao tamanho), removida em todos os casos, e o foco volta ao elemento que o tinha; sem `recipiente`, usa `document.body`, em `bendito-delivary-app/tests/unit/copiar.test.js`
- [X] T003 Criar as constantes `WhatsApp`, `Mensagem para o cliente`, `Pedido recebido`, `Saiu para entrega`, `Pronto para retirada`, `Abrir no WhatsApp`, `Copiar mensagem`, `Copiado`, `Não foi possível copiar`, `Este pedido não tem telefone. Copie a mensagem e cole na conversa.`, `Cliente:` e o lema `Feito no dia, feito com amor!`, e as funções puras `ETAPAS_WHATSAPP`, `mensagemPedido`, `formatarTelefone` e `linkWhatsApp` do contrato, usando `nomeForma` e o formato de moeda de `utils/cupom.js` da spec 016, em `bendito-delivary-app/src/constants/whatsapp.js` e `bendito-delivary-app/src/utils/whatsapp.js`
- [X] T004 Criar `copiarTexto(texto, recipiente)` do contrato, com a alternativa por área de texto temporária `readonly` dentro do `recipiente`, devolução do foco e retorno `true` ou `false` sem lançar, em `bendito-delivary-app/src/utils/copiar.js`

**Checkpoint**: textos, link e cópia prontos e testados.

---

## Fase 2: Histórias 1, 2 e 3, a seção WhatsApp na janela (Prioridade: P1, P1 e P2)

**Meta**: a seção com as três mensagens, o link e a cópia, na janela do pedido.

**Teste independente**: cenários 1 a 5, 8 e 9 do guia rápido.

### Testes das Histórias 1, 2 e 3 (obrigatórios)

- [X] T005 [P] [US3] Teste Vitest de `BotaoCopiar`, com temporizadores simulados e `copiarTexto` simulado: mostra o `rotulo`; depois de cópia com sucesso mostra `Copiado` e volta ao `rotulo` aos 2000 ms; depois de falha mostra `Não foi possível copiar` pelo mesmo tempo; um segundo toque aos 1000 ms copia de novo e mantém `Copiado` até 2000 ms depois dele; mudar a propriedade `texto` volta ao `rotulo` na hora; desmontar durante a contagem não gera erro nem atualização; o foco continua no botão; o resultado aparece em `role="status"`; classe `nao-imprimir` e nunca desabilitado; dentro de um elemento `role="dialog"`, `copiarTexto` recebe esse elemento como segundo argumento, e fora dele, nenhum, em `bendito-delivary-app/tests/unit/BotaoCopiar.test.jsx`
- [X] T006 [P] [US1] Teste Vitest de `AvisoWhatsApp`: região com o nome `WhatsApp` e o título `WhatsApp`, classe `nao-imprimir`; grupo `Mensagem para o cliente` com três opções na ordem, `Pedido recebido` escolhida ao montar; a seta para baixo ou para a direita escolhe a próxima e troca a prévia; a prévia igual a `mensagemPedido` da etapa escolhida; com telefone, `Cliente: (91) 98888-7777` e o link `Abrir no WhatsApp` com `href` de `linkWhatsApp` da mensagem escolhida, `target="_blank"` e `rel="noopener noreferrer"`, que muda ao trocar a mensagem; sem telefone, o aviso `Este pedido não tem telefone. Copie a mensagem e cole na conversa.` e nenhum link; `Copiar mensagem` presente com e sem telefone, copiando o texto da mensagem escolhida; trocar a mensagem depois de copiar volta o botão a `Copiar mensagem`; nenhum serviço chamado e nada gravado em `localStorage` nem `sessionStorage`, em `bendito-delivary-app/tests/unit/AvisoWhatsApp.test.jsx`
- [X] T007 [P] [US1] Teste Playwright em computador dos cenários 1 a 6 e 8 do guia rápido, com a área de transferência permitida no contexto, a outra aba conferida pelo evento `popup` com o endereço do link, a rede registrada para provar nenhuma requisição durante as ações da seção, a escrita na área de transferência e o `execCommand` forçados a falhar no passo 6 do cenário 4, o pedido cancelado do cenário 6 pela lista da spec 017 e, no passo 3 do cenário 6, o cancelamento numa segunda página do mesmo contexto com a janela aberta na primeira, em `bendito-delivary-app/tests/e2e/whatsapp-pedido-desktop.spec.js`
- [X] T008 [P] [US1] Teste Playwright em largura de celular dos cenários 1, 3, 4 e 9 do guia rápido: sem rolagem horizontal, alvos de toque grandes e, com `page.emulateMedia({ media: 'print' })` depois de `Imprimir`, a seção `WhatsApp` oculta, em `bendito-delivary-app/tests/e2e/whatsapp-pedido-mobile.spec.js`

### Implementação das Histórias 1, 2 e 3

- [X] T009 [US3] Criar `BotaoCopiar({ texto, rotulo })` do contrato: chama `copiarTexto` com a janela mais próxima como `recipiente`, mostra `Copiado` ou `Não foi possível copiar` por 2000 ms, recomeça a contagem a cada toque, volta ao rótulo quando `texto` muda, limpa o temporizador ao desmontar, anuncia o resultado em `role="status"` visualmente oculto e tem alvo de toque grande; é o botão que as specs 022 e 023 reaproveitam, em `bendito-delivary-app/src/components/BotaoCopiar.jsx`, dependente de T004
- [X] T010 [US1] Criar `AvisoWhatsApp({ pedido })` do contrato: região `WhatsApp` com a classe `nao-imprimir`, grupo de botões de opção nativos `Mensagem para o cliente` com a etapa escolhida no `useState` (início `recebido`), prévia com quebras de linha preservadas e quebra de palavras longas, `Cliente:` com o telefone mascarado ou o aviso sem telefone, o link `Abrir no WhatsApp` só com telefone e o `BotaoCopiar` `Copiar mensagem` com o texto escolhido, com alvos de toque grandes e sem rolagem horizontal no celular, em `bendito-delivary-app/src/components/AvisoWhatsApp.jsx`, dependente de T003 e T009
- [X] T011 [US1] Montar a `AvisoWhatsApp` na `JanelaPedido` da spec 016, com o pedido pronto e `cancelado` falso, depois da área do modelo da spec 020 e antes dos botões da janela; sem a seção enquanto carrega, na falha de leitura e com `Pedido não encontrado.`; os controles da seção na circulação do Tab da janela, em `bendito-delivary-app/src/components/JanelaPedido.jsx`, dependente de T010

**Checkpoint**: a janela do pedido mostra as mensagens, abre o WhatsApp e copia.

---

## Fase 3: História 4, pedido cancelado sem mensagens, e foco inicial (Prioridade: P2)

**Meta**: a seção some no pedido cancelado e a janela ganha o foco inicial na seção.

**Teste independente**: cenário 6 e os passos 1 a 3 do cenário 7 do guia rápido.

### Testes da História 4 (obrigatórios)

- [X] T012 [P] [US4] Teste Vitest da seção na `JanelaPedido`: aberta com `pedido` não cancelado mostra a região `WhatsApp` entre a área do modelo (spec 020) e os botões; com `cancelado` `true` não mostra a região, `Abrir no WhatsApp` nem `Copiar mensagem`; depois de a janela mostrar o pedido, nenhuma nova leitura é feita até ela fechar, e a seção continua mesmo que o pedido seja cancelado em outro lugar; no modo de leitura, nenhuma seção com `Carregando o pedido.`, com `Não foi possível carregar o pedido.` e com `Pedido não encontrado.`, e a seção depois do `200` não cancelado; com `focoInicial` `whatsapp`, o foco em `Fechar` enquanto carrega, em `Pedido recebido` quando o pedido não cancelado chega e em `Imprimir` quando o pedido lido está cancelado; com `focoInicial` omitido, o foco da spec 016 (`Imprimir`); o Tab circula pelos controles da seção sem sair da janela; ao fechar, o foco volta ao elemento de origem, em `bendito-delivary-app/tests/unit/JanelaPedidoWhatsApp.test.jsx`

### Implementação da História 4

- [X] T013 [US4] Acrescentar à `JanelaPedido` a propriedade `focoInicial` (`padrao` por omissão ou `whatsapp`) com o foco do contrato, sem mudar o foco das aberturas pelo registro e por `Reimprimir`; e à `PedidosPage` a abertura da janela com `focoInicial` `whatsapp` quando a origem é o botão `WhatsApp` da linha, pela mesma ação de abrir a janela da spec 017 acrescida da indicação da origem, em `bendito-delivary-app/src/components/JanelaPedido.jsx` e `bendito-delivary-app/src/pages/PedidosPage.jsx`, dependente de T011

**Checkpoint**: pedido cancelado sem mensagens; a janela sabe abrir na seção.

---

## Fase 4: História 5, WhatsApp pela lista de pedidos (Prioridade: P3)

**Meta**: o botão `WhatsApp` da lista, das tarefas condicionadas da spec 017, executadas por referência.

**Teste independente**: cenário 7 do guia rápido e o cenário 14 do guia rápido da spec 017.

### Testes da História 5 (obrigatórios)

- [X] T014 [P] [US5] Executar por referência, neste pedido de merge, a tarefa de testes do botão `WhatsApp` da spec 017 (condicionada a esta história, dono único lá): no Vitest, a linha não cancelada tem `WhatsApp`, também com o dia exibido encerrado, e a cancelada não tem; tocar nele chama a ação de abrir a janela com o pedido, o próprio botão como origem e a origem `WhatsApp`, e a `PedidosPage` abre a `JanelaPedido` no modo de leitura, como `Reimprimir`, com `focoInicial` `whatsapp`; no Playwright, o cenário 14 do guia rápido da spec 017 e o cenário 7 deste guia, em computador e em largura de celular, com o foco em `Pedido recebido` quando o pedido chega e de volta ao `WhatsApp` da linha ao fechar, em `bendito-delivary-app/tests/unit/ListaPedidosWhatsApp.test.jsx`, `bendito-delivary-app/tests/e2e/pedido-whatsapp-lista-desktop.spec.js` e `bendito-delivary-app/tests/e2e/pedido-whatsapp-lista-mobile.spec.js`

### Implementação da História 5

- [X] T015 [US5] Executar por referência a tarefa da spec 017 que acrescenta à `ListaPedidos` o botão `WhatsApp` nas linhas não canceladas e a regra dele à função `botoesDaLinha`, ajustando o teste de `utils/listaPedidos.js` dela; o botão chama a ação de abrir a janela com a origem `WhatsApp` de T013, em `bendito-delivary-app/src/components/ListaPedidos.jsx`, `bendito-delivary-app/src/utils/listaPedidos.js` e `bendito-delivary-app/tests/unit/listaPedidos.test.js`, dependente de T013
- [X] T016 [US5] Ajustar o teste Vitest da `ListaPedidos` da spec 017, que conferia nenhum `WhatsApp` antes desta história: passa a conferir `WhatsApp` nas linhas não canceladas, inclusive em dia encerrado, e nenhum `WhatsApp` nas canceladas, sem mudar o que verifica além disso, em `bendito-delivary-app/tests/unit/ListaPedidos.test.jsx`, dependente de T015

**Checkpoint**: o atendente abre as mensagens pela lista.

---

## Fase 5: Polimento do front-end e specs vizinhas

- [X] T017 Ajustar os testes Vitest da `JanelaPedido` da spec 016 que montam a janela com pedido não cancelado: onde conferem a ordem exata do Tab entre `Imprimir` e `Fechar` ou a lista completa de controles da janela, passam a incluir os controles da seção `WhatsApp`, sem mudar o que verificam além disso, em `bendito-delivary-app/tests/unit/JanelaPedido.test.jsx` e `bendito-delivary-app/tests/unit/JanelaPedidoLeitura.test.jsx`, dependente de T011
- [X] T018 Rodar a suíte completa do app, inclusive os testes Playwright de impressão do pedido da spec 016 (`impressao-pedido-desktop.spec.js` e `impressao-pedido-mobile.spec.js`), que passam a cobrir a seção fora do papel, e os cenários 1 a 9 deste guia rápido; conferir por busca que os textos novos da tela e das mensagens não têm emoji, travessão nem código de história, com acentuação correta (Artigo IV), e que `AvisoWhatsApp.jsx`, `BotaoCopiar.jsx`, `utils/whatsapp.js` e `utils/copiar.js` não importam serviço, `http.js` nem armazenamento do navegador, em `bendito-delivary-app/`, dependente de T008, T013, T014, T016 e T017

**Checkpoint**: fim do pedido de merge do app.

---

## Fase 6: Documentação das specs vizinhas

- [x] T019 Ajustar a spec 017 para citar esta spec: a suposição que dizia que as mensagens do WhatsApp são da HU-021 "ainda não especificada" passa a citar a spec 021; a legenda `[condicionado HU-021]` e a observação sobre a entrega do plano passam a dizer que as tarefas condicionadas entram no pedido de merge do app da spec 021, executadas por referência na T014 e na T015 dela, em `specs/017-consultar-e-cancelar-pedidos-do-dia/spec.md`, `specs/017-consultar-e-cancelar-pedidos-do-dia/plan.md` e `specs/017-consultar-e-cancelar-pedidos-do-dia/tasks.md`

---

## Dependências e ordem

- Fase 1: T001 e T002 em paralelo; T003 e T004 depois.
- Histórias 1, 2 e 3: T005 a T008 em paralelo; T009 depois de T004; T010 depois de T003 e T009; T011 depois de T010.
- História 4: T012 em paralelo com a Fase 2; T013 depois de T011.
- História 5: T014 em paralelo; T015 depois de T013; T016 depois de T015.
- Fase 5: T017 depois de T011; T018 por último no pedido de merge do app.
- T019 entra no pedido de merge da documentação desta spec.

## Entrega incremental

| Pedido de merge | Repositório | Tarefas | Cenários do guia rápido |
|---|---|---|---|
| App | `bendito-delivary-app` | T001 a T018 | 1 a 9, e o 14 do guia rápido da spec 017 |
| Documentação | `bendito-delivary-documentacao` | T019 | Nenhum |

O pedido do app leva os testes do código que entrega e as tarefas condicionadas da spec 017 (T014 e T015 por referência). Depende dos pedidos de merge do app das HU-016 e HU-017 mesclados. Não há pedido de merge da API.

## Exemplo de paralelismo

```text
Fase 1: T001 e T002 juntos.
Histórias 1, 2 e 3: T005, T006, T007, T008 e T012 juntos.
```
