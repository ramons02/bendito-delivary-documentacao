# Especificação da Funcionalidade: Consultar e cancelar pedidos do dia

**Identificador da funcionalidade**: `017-consultar-e-cancelar-pedidos-do-dia`
**Ramo de trabalho**: `docs/hu-017-consultar-e-cancelar-pedidos-do-dia`
**Criada em**: 2026-12-01
**Status**: Pronta para implementação
**Entrada**: História de usuário HU-017, descrição em linguagem natural
**Fonte**: `docs/HUs/HU-017-consultar-e-cancelar-pedidos-do-dia.md`

## Visão geral

Durante o expediente, o atendente precisa achar um pedido, conferir o que foi lançado e desfazer um pedido registrado por engano, sem perder o rastro para a auditoria. Esta funcionalidade acrescenta à aba `Pedidos` a seção `Pedidos de hoje`, com os pedidos do dia em andamento do mais recente para o mais antigo, e o cancelamento de um pedido, com confirmação na própria linha.

**O que é um pedido cancelado**: a spec 015 decidiu que todo pedido tem exatamente uma venda ligada e que os valores do caixa ficam só nela. Cancelar o pedido é estornar essa venda, como manda o Artigo VIII, com o mesmo comportamento do estorno da HU-007: a venda continua na listagem de movimentações, marcada como estornada com a data e a hora, e deixa de somar em todos os totais. Um pedido está cancelado exatamente quando a venda ligada a ele está estornada, e o momento do cancelamento é o momento do estorno. Não existe uma segunda marca no pedido. Por isso estornar a venda pela listagem de movimentações também cancela o pedido, sem nenhuma ação a mais, e os dois caminhos nunca divergem.

O registro do pedido é da HU-015, o estorno e a listagem de movimentações da HU-007, o painel da HU-006, a guarda de dia encerrado da HU-002, a janela do pedido com o cupom e a reimpressão da HU-016, as mensagens do WhatsApp da HU-021, a relação de itens vendidos da HU-018 e os pedidos de dias encerrados, no detalhe do dia, da HU-010. Esta especificação começa quando a aba `Pedidos` é exibida e termina com o pedido cancelado marcado na lista e a venda dele estornada no dia em andamento.

## Clarifications

### Session 2026-12-01

Decisões tomadas sem o responsável, no modo automático, pela opção recomendada. Os pontos que o protótipo validado já responde seguem o protótipo e não estão aqui. Os demais foram confirmados pelo responsável em 02/12/2026 e estão marcados como decididos, com a alternativa descartada registrada.

- Q: O cancelamento grava uma marca própria no pedido, ou o cancelado vem do estorno da venda ligada? → A: Vem do estorno da venda ligada, sem coluna nova nem migration. O pedido está cancelado quando a venda ligada tem data e hora de estorno, e o momento do cancelamento é esse. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: gravar `cancelado_em` no pedido, que criaria dois lugares para o mesmo fato e obrigaria o estorno pela listagem a atualizar o pedido.
- Q: O botão `WhatsApp` aparece na lista antes de existirem as mensagens prontas (HU-021)? → A: Não. O botão `WhatsApp` da lista só entra junto da HU-021, que entrega as mensagens que a janela mostra. Até lá cada linha tem `Reimprimir` e, quando cabe, `Cancelar pedido`. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: mostrar já o `WhatsApp` abrindo a janela sem mensagens, como `Reimprimir`, o que daria ao atendente um botão que não faz o que diz.
- Q: A linha do pedido cancelado mostra a data e a hora do cancelamento? → A: Não. A linha mostra a etiqueta `Cancelado`, como o protótipo validado. A data e a hora ficam na venda estornada, na listagem de movimentações, no detalhe e nas exportações, onde o Artigo VIII as exige. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: repetir `Cancelado em dd/mm/aaaa às hh:mm` na linha do pedido.
- Q: Onde fica o foco depois de cancelar, e há aviso de sucesso? → A: O foco vai para `Reimprimir` da mesma linha, que continua no mesmo lugar da lista, e não há aviso: a etiqueta `Cancelado` aparece na linha que tem o foco. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: anunciar `Pedido N cancelado.`, que exigiria regra de quando o aviso some e concorreria com a janela do pedido que a spec 016 abre depois do registro.
- Q: O que a lista faz quando o dia exibido foi encerrado em outra aba do navegador? → A: Como a listagem de movimentações da HU-007: a leitura devolve o dia como encerrado, a lista continua com as linhas, sem `Cancelar pedido`, e não troca de dia sozinha. A troca acontece ao reabrir a aba ou numa recusa de dia encerrado. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: trocar de dia na hora, que faria a lista mudar sem ação do atendente.
- Q: Quais são as mensagens das novas recusas do servidor? → A: `Pedido não encontrado.` para pedido inexistente, de outro dia ou com identificador inválido, e `Este pedido já foi cancelado.` para o pedido cuja venda já está estornada, inclusive quando foi estornada pela listagem de movimentações. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: devolver as mensagens do estorno (`Movimentação não encontrada.` e `Esta movimentação já foi estornada.`), que falam de movimentação numa tela de pedidos.
- Q: `Reimprimir` abre a janela do pedido com os dados da lista ou a janela lê o pedido no servidor? → A: A janela lê o pedido no servidor, no modo de reimpressão definido pela spec 016, dona da janela (decisão de integração do lote, para um único comportamento da janela). A lista só passa o dia, o identificador e o número do pedido. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: abrir a janela com o item da lista, sem nova leitura, que daria à janela dois caminhos de dados e mostraria um estado velho se o pedido fosse cancelado em outra aba depois da última lista.
- Q: A lista é paginada? → A: Não. Traz todos os pedidos do dia de uma vez, como a listagem da HU-007 e o detalhe da HU-010, porque um único caixa faz poucas dezenas de pedidos por dia. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: paginar ou carregar mais ao rolar.

## Cenários de Uso e Testes (obrigatório)

### História 1: Ver os pedidos do dia (Prioridade: P1)

Como responsável pelo caixa, quero ver os pedidos do dia na aba de pedidos, do mais recente para o mais antigo, para achar um pedido e conferir o que foi lançado.

**Por que esta prioridade**: sem a lista não há como achar o pedido para cancelar nem para reimprimir.

**Teste independente**: registrar três pedidos, um deles com um único item, cancelar um deles pela API, abrir a aba `Pedidos` e conferir a ordem, o número, o horário, o cliente, a quantidade de itens, a forma de pagamento, o total e a etiqueta `Cancelado`; num dia sem pedidos, conferir a mensagem de lista vazia.

**Critérios de aceite**:

1. **Dado** que há pedidos no dia, **quando** olho a lista, **então** vejo todos, do mais recente para o mais antigo, com número, hora, cliente, total e situação.
2. **Dado** que não há pedidos, **quando** olho a lista, **então** vejo `Ainda não houve pedidos hoje.`.
3. **Dado** que acabei de registrar um pedido, **quando** o registro termina, **então** ele aparece no topo da lista sem recarregar a página.
4. **Dado** que um pedido tem um único item, **quando** olho a linha, **então** vejo `1 item`, e com mais de um, `N itens`.

---

### História 2: Cancelar um pedido lançado por engano (Prioridade: P1)

Como responsável pelo caixa, quero cancelar um pedido lançado por engano, com confirmação, para manter o caixa correto sem perder o registro do que aconteceu.

**Por que esta prioridade**: é o objetivo da história. Um pedido errado no caixa distorce os totais e o fechamento.

**Teste independente**: registrar um pedido em dinheiro, cancelar na lista com confirmação e conferir a etiqueta `Cancelado`, a venda estornada na listagem de movimentações e os totais do painel sem o valor do pedido; desistir na confirmação de outro pedido e conferir que nada mudou.

**Critérios de aceite**:

1. **Dado** que escolho cancelar um pedido, **quando** confirmo, **então** ele fica marcado como cancelado e os totais do painel são recalculados.
2. **Dado** que escolho cancelar, **quando** desisto na confirmação, **então** nada muda.
3. **Dado** que cancelei um pedido, **quando** olho a listagem de movimentações, **então** a venda dele aparece estornada, com a data e a hora do estorno.
4. **Dado** que o pedido já está cancelado, **quando** olho a linha, **então** não há opção de cancelar de novo.
5. **Dado** que deixei a tela aberta e o caixa foi fechado em outra aba, **quando** tento cancelar, **então** o cancelamento é recusado, nada muda no dia encerrado e a aba passa a mostrar o dia em andamento atual.
6. **Dado** que confirmei o cancelamento, **quando** o envio está em andamento, **então** a confirmação fica desabilitada e um novo toque não envia outro cancelamento.

---

### História 3: Estornar a venda do pedido pela listagem também cancela o pedido (Prioridade: P2)

Como responsável pelo caixa, quero que estornar a venda de um pedido pela listagem de movimentações cancele o pedido, para que a lista de pedidos e o caixa digam sempre a mesma coisa.

**Por que esta prioridade**: garante a coerência dos dois caminhos de desfazer um pedido. Depende da História 1.

**Teste independente**: registrar um pedido, estornar a venda `Pedido 1, <cliente>` na aba de vendas do dia, voltar à aba `Pedidos` e conferir `Cancelado` na linha e nenhuma opção de cancelar.

**Critérios de aceite**:

1. **Dado** que estorno a venda de um pedido pelas movimentações, **quando** confirmo, **então** o pedido aparece como cancelado.
2. **Dado** que o pedido foi cancelado pela lista de pedidos, **quando** tento estornar a venda dele pelas movimentações, **então** não há opção de estornar, porque a venda já está estornada.

---

### História 4: Reimprimir e avisar o cliente a partir da lista (Prioridade: P3)

Como responsável pelo caixa, quero abrir a janela de um pedido do dia a partir da lista, para reimprimir o cupom ou mandar a mensagem ao cliente sem digitar nada.

**Por que esta prioridade**: reaproveita a janela do pedido da HU-016 e as mensagens da HU-021. Depende da História 1.

**Teste independente**: com um pedido ativo e um cancelado, tocar em `Reimprimir` em cada um e conferir a janela do pedido com os dados dele, o cancelado com a marca de cancelado; com a HU-021 entregue, tocar em `WhatsApp` no ativo e conferir as mensagens, e conferir que o cancelado não tem `WhatsApp`.

**Critérios de aceite**:

1. **Dado** que há pedidos no dia, **quando** toco em `Reimprimir` em um deles, **então** a janela do pedido abre com os dados dele.
2. **Dado** que o pedido já está cancelado, **quando** olho a linha, **então** não há botão `WhatsApp`, e só resta `Reimprimir`.
3. **Dado** que toco em `WhatsApp` em um pedido ativo, **quando** a janela abre, **então** vejo as mensagens prontas para o cliente (com a HU-021 entregue).

---

### Casos de Borda

- Dois pedidos registrados no mesmo instante: o de número maior vem primeiro.
- Pedido cancelado: continua na lista, na mesma posição, com `Cancelado`, só com `Reimprimir`. O número dele não é reaproveitado (spec 015).
- Todos os pedidos do dia cancelados: a lista mostra todos marcados, sem a mensagem de lista vazia.
- Dois cancelamentos do mesmo pedido ao mesmo tempo, em duas abas: um cancela e o outro é recusado com `Este pedido já foi cancelado.`.
- Cancelamento pela lista e estorno da mesma venda pela listagem ao mesmo tempo: só um deles grava; o outro é recusado com a mensagem do caminho que perdeu.
- Cancelamento e fechamento do caixa ao mesmo tempo: ou o cancelamento entra antes e o dia fecha sem o valor do pedido, ou é recusado como dia encerrado.
- Pedido cancelado em outra aba depois que a lista foi carregada: a confirmação é recusada com `Este pedido já foi cancelado.`, a confirmação fecha e a lista é pedida de novo.
- Identificador de pedido inexistente, de outro dia, com sinal, espaços, dígitos de outro alfabeto ou fora do alcance: `Pedido não encontrado.`. Zeros à esquerda são aceitos.
- Dia que começou em data anterior à de hoje e continua em andamento: a lista e o cancelamento funcionam normalmente, porque o aviso da HU-001 não bloqueia ações.
- Dia exibido encerrado em outra aba: a lista mostra as linhas sem `Cancelar pedido` e sem trocar de dia.
- Abrir a confirmação de outra linha: a confirmação anterior fecha sem enviar nada.
- Falha de rede ou erro inesperado ao cancelar: nada muda, a tela mostra `Não foi possível cancelar o pedido.` e mantém a confirmação aberta.
- Falha ao carregar a lista: a tela mostra `Não foi possível atualizar os pedidos.` com `Tentar de novo`, sem trocar as linhas mostradas pela mensagem de lista vazia.
- Trocar de aba com uma confirmação aberta: ao voltar, nenhuma confirmação está aberta e a lista é pedida de novo.
- Cancelar não altera o pedido gravado: número, cliente, itens, preços, horário e venda ligada continuam os mesmos; só a venda ganha a data e a hora do estorno.

## Requisitos (obrigatório)

### Requisitos Funcionais

- **FR-001**: A aba `Pedidos` MUST mostrar a seção `Pedidos de hoje`, com todos os pedidos do dia exibido, do mais recente para o mais antigo pelo horário do registro e, no mesmo horário, pelo número maior primeiro, sem paginação.
- **FR-002**: Cada linha MUST mostrar `Pedido N`, o nome do cliente, `hh:mm · 1 item · <forma de pagamento>` ou `hh:mm · N itens · <forma de pagamento>`, com o nome mostrado da forma, o total em reais e, no pedido cancelado, a etiqueta `Cancelado`. A quantidade de itens é a soma das quantidades dos itens do pedido.
- **FR-003**: Sem pedidos no dia, a seção MUST mostrar `Ainda não houve pedidos hoje.`.
- **FR-004**: Um pedido MUST ser considerado cancelado exatamente quando a venda ligada a ele está estornada, e o momento do cancelamento MUST ser o momento do estorno. O cancelamento MUST NOT alterar nenhum outro dado do pedido nem da venda.
- **FR-005**: Cada linha MUST ter `Reimprimir`. Cada linha de pedido não cancelado MUST ter `WhatsApp`, entregue junto da HU-021. Cada linha de pedido não cancelado do dia em andamento MUST ter `Cancelar pedido`. Pedido cancelado MUST NOT ter `WhatsApp` nem `Cancelar pedido`, e dia encerrado MUST NOT ter `Cancelar pedido`.
- **FR-006**: `Reimprimir` e `WhatsApp` MUST abrir a janela do pedido da HU-016 no modo de reimpressão, com o dia, o identificador e o número do pedido da linha; a janela lê o pedido no servidor e mostra o estado atual dele (spec 016). Ao fechar a janela, o foco MUST voltar ao botão da linha que a abriu. As mensagens que a janela mostra para o pedido não cancelado são da HU-021.
- **FR-007**: Tocar em `Cancelar pedido` MUST mostrar na própria linha `Confirmar cancelamento` e `Voltar`, com o foco em `Voltar`. Só uma linha MUST ficar em confirmação por vez: abrir a de outra linha fecha a anterior sem enviar nada. `Voltar` MUST fechar sem enviar nada e devolver o foco a `Cancelar pedido`.
- **FR-008**: Confirmar MUST cancelar o pedido estornando a venda ligada, com a mesma guarda, a mesma gravação da data e da hora e as mesmas garantias do estorno da HU-007, numa única operação. Ou o estorno é gravado, ou nada muda.
- **FR-009**: O cancelamento MUST conferir, nesta ordem: o dia existe; o dia é o dia em andamento; o pedido existe naquele dia; o pedido ainda não está cancelado. IF o dia não existir, THEN `Dia não encontrado.`. IF o dia estiver encerrado ou não for mais o dia em andamento, THEN a mensagem de dia encerrado da HU-002. IF o pedido não existir, for de outro dia ou o identificador não valer, THEN `Pedido não encontrado.`. IF o pedido já estiver cancelado, por qualquer dos dois caminhos, THEN `Este pedido já foi cancelado.`. Em todas as recusas, nada muda.
- **FR-010**: Os identificadores do dia e do pedido MUST seguir a regra de formato da HU-007: só dígitos ASCII dentro do alcance do identificador, zeros à esquerda aceitos; o que não valer é tratado como não encontrado, nunca como erro inesperado.
- **FR-011**: Estornar a venda de um pedido pela listagem de movimentações (HU-007) MUST deixar o pedido cancelado, sem mudar o estorno da HU-007 nem as mensagens dele.
- **FR-012**: Depois de um cancelamento com sucesso, a tela MUST trocar a linha pelo pedido devolvido, já com `Cancelado`, levar o foco a `Reimprimir` da mesma linha e pedir a lista de novo. Se essa nova lista falhar, a linha continua cancelada e vale o aviso de falha do FR-017. O painel e a listagem de movimentações refletem o cancelamento ao voltar à aba de vendas do dia, como já definem as specs 006, 007 e 015; a aba `Pedidos` não os pede.
- **FR-013**: Enquanto o cancelamento está em andamento, `Confirmar cancelamento` MUST ficar desabilitado e novos toques MUST ser ignorados. Quando o envio termina com falha, o botão volta a ficar habilitado.
- **FR-014**: Nas recusas do cancelamento, a tela MUST mostrar a mensagem anunciada a leitor de tela no topo da seção `Pedidos de hoje`, sem mover o foco, e: com dia encerrado ou dia não encontrado, fechar a confirmação, pedir o dia em andamento atual, passar a exibi-lo e pedir a lista dele, mantendo o pedido em montagem; com `Pedido não encontrado.` ou `Este pedido já foi cancelado.`, fechar a confirmação e pedir a lista de novo; com falha de rede ou erro inesperado, mostrar `Não foi possível cancelar o pedido.`, manter a confirmação aberta e não mudar nada. A mensagem MUST sumir ao tocar em `Cancelar pedido` de qualquer linha ou ao trocar de aba.
- **FR-015**: A tela MUST pedir a lista do dia exibido quando a aba `Pedidos` é exibida, depois que o dia em andamento chega; depois de registrar um pedido com sucesso; depois de um cancelamento com sucesso; depois das recusas do FR-014 que pedem a lista; depois de passar a exibir outro dia; e em `Tentar de novo`. Não há atualização periódica. Com pedidos sobrepostos, só a resposta do mais recente MUST ser aplicada.
- **FR-016**: Enquanto a primeira lista do dia exibido não chegou, inclusive depois de passar a exibir outro dia, a seção MUST mostrar `Carregando os pedidos do dia.`, anunciado a leitor de tela, sem linhas de outro dia e sem a mensagem de lista vazia.
- **FR-017**: IF a lista não puder ser obtida por rede ou por erro do servidor, THEN a seção MUST mostrar `Não foi possível atualizar os pedidos.`, anunciado a leitor de tela, com `Tentar de novo`, MUST manter as últimas linhas e MUST NOT mostrar `Ainda não houve pedidos hoje.` no lugar delas. Na falha da primeira lista do dia exibido, mostra só o aviso e o botão. `Tentar de novo` fica desabilitado enquanto o novo pedido está em andamento. IF a lista responder dia não encontrado, THEN a tela MUST pedir o dia em andamento atual uma única vez, sem laço, e pedir a lista dele.
- **FR-018**: IF a lista disser que o dia exibido está encerrado, THEN a seção MUST mostrar as linhas sem `Cancelar pedido`, fechar a confirmação aberta e MUST NOT trocar de dia sozinha.
- **FR-019**: A leitura da lista MUST ser somente leitura e trazer o estado do dia e os pedidos do mesmo instante. Ela vale para o dia em andamento e para um dia encerrado pedido por identificador, sem mudar nada.
- **FR-020**: Trocar de aba MUST fechar a confirmação aberta, sem enviar nada.
- **FR-021**: A leitura da lista e o cancelamento MUST exigir sessão de administrador e, sem sessão válida, MUST responder `401` antes de qualquer outra verificação (HU-013).

### Entidades-Chave

- **Pedido**: o pedido da HU-015, com número no dia, horário, cliente, telefone, observação, itens com o preço gravado e a venda ligada. Nesta história ganha a situação cancelado, derivada da venda ligada.
- **Venda do pedido**: o lançamento de venda com origem `pedido` da HU-015. Estornada, deixa o pedido cancelado e sai de todos os totais (Artigo VIII).
- **Pedido cancelado**: não é uma entidade nova; é o pedido cuja venda ligada está estornada. O momento do cancelamento é o do estorno.

## Critérios de Sucesso (obrigatório)

### Resultados Mensuráveis

- **SC-001**: Em 100% dos dias, a lista mostra todos os pedidos do dia, cancelados inclusive, na ordem do mais recente para o mais antigo.
- **SC-002**: Em 100% dos casos, um pedido aparece como cancelado se e somente se a venda ligada a ele está estornada, qualquer que tenha sido o caminho.
- **SC-003**: Depois de cancelar um pedido, os totais do dia diminuem exatamente o total do pedido, e o pedido continua visível na lista e a venda na listagem de movimentações.
- **SC-004**: Zero cancelamentos gravados em dia encerrado e zero pedidos cancelados duas vezes, inclusive com ações simultâneas.
- **SC-005**: Desistir na confirmação não envia nenhum cancelamento em 100% dos casos, e um segundo toque durante o envio nunca gera um segundo cancelamento.
- **SC-006**: O atendente acha um pedido do dia e o cancela em no máximo três toques a partir da aba `Pedidos`.

## Assumptions

- O pedido, a venda ligada, a numeração e a aba `Pedidos` são da HU-015, com os nomes técnicos da spec 015 (`pedido`, `item_pedido`, `lancamento_id`, `PedidoDTO`, `PedidosPage`, `pedidoService`).
- O estorno, a coluna `estornado_em`, a regra de formato dos identificadores e a listagem de movimentações são da HU-007; o estorno não muda.
- A guarda de dia encerrado e as mensagens de dia são da HU-002; o dia atual é da HU-001.
- O painel (HU-006) e a listagem de movimentações (HU-007) refletem o cancelamento quando a aba de vendas do dia volta a ser exibida.
- A janela do pedido (`JanelaPedido`), com o cupom (`CupomPedido`), a marca de cancelado e a leitura de um pedido, é da HU-016 (spec 016), que também acrescenta ao `PedidoDTO` os campos `cancelado` e `canceladoEm` usados aqui. As mensagens do WhatsApp são da HU-021 (spec 021).
- A relação de itens vendidos (HU-018) deixa de contar o pedido cancelado e é atualizada na mesma aba depois de um cancelamento, pela propriedade `aoCancelarPedido` da `ListaPedidos` (spec 018).
- Os pedidos de um dia encerrado aparecem no detalhe do dia (HU-010), que lê a mesma situação cancelado; consultar pedidos de dias encerrados na aba `Pedidos` está fora do escopo.
- Editar itens de um pedido já registrado está fora do escopo.
- O protótipo validado traz a seção em `prototipo/src/componentes/Pedidos.jsx`. A spec segue os textos dele; as diferenças estão no plano.
- Existe um único caixa, um único restaurante e um único perfil, o de administrador.
