# Especificação da Funcionalidade: Consulta detalhada de fechamento

**Identificador da funcionalidade**: `010-consulta-detalhada-de-fechamento`
**Ramo de trabalho**: `docs/hu-010-consulta-detalhada-de-fechamento`
**Criada em**: 2026-12-01
**Status**: Pronta para implementação
**Entrada**: História de usuário HU-010, descrição em linguagem natural
**Fonte**: `docs/HUs/HU-010-consulta-detalhada-de-fechamento.md`

## Visão geral

Quando o caixa de um dia fecha com sobra ou falta, é preciso abrir aquele dia e ver tudo o que aconteceu nele. Esta funcionalidade entrega a consulta detalhada de um dia encerrado: a data, o horário de início e o de fechamento, o troco que estava na gaveta, as vendas em dinheiro, os recebimentos digitais, o total de entradas, as despesas, as sangrias, o resultado do dia, o valor esperado em gaveta, o valor contado e a diferença, identificada como sobra, falta ou exato. Logo abaixo vêm todas as movimentações do dia, inclusive as estornadas, marcadas como tal e com a data e a hora do estorno. Quando o dia teve pedidos, o detalhe também mostra a relação de itens vendidos e a lista de pedidos, com os cancelados marcados.

A consulta é só de leitura. Ela não oferece estornar, alterar, cancelar, lançar nem reabrir, e o servidor não oferece escrita no caminho do detalhe. O detalhe abre por cima do histórico, como no protótipo, e ao ser fechado devolve o operador ao histórico no mesmo ponto: o mesmo filtro, os mesmos totais do período, a mesma posição na lista e o foco no botão da linha de onde ele saiu.

O histórico de dias encerrados, com a lista, o filtro, os totais do período e o botão `Ver detalhes` de cada linha, pertence à HU-009. O encerramento é da HU-002, a conferência cega e os valores do fechamento (troco que estava na gaveta, valor esperado, valor contado e diferença) da HU-008, os totais do dia da HU-006, a listagem das movimentações e o estorno da HU-007, o pedido da HU-015, o cancelamento do pedido da HU-017, a relação de itens vendidos da HU-018 e a exportação e a impressão do detalhe da HU-011. Esta especificação começa quando o operador escolhe um dia na lista do histórico e termina quando ele fecha o detalhe e volta ao histórico.

## Clarifications

### Session 2026-12-01

Decisões tomadas sem o responsável, no modo automático, pela opção recomendada. As que estavam em aberto foram confirmadas pelo responsável em 02/12/2026 e estão marcadas como decididas, com a alternativa descartada registrada.

- Q: O detalhe é uma tela própria ou uma janela por cima do histórico? → A: Uma janela por cima do histórico, como no protótipo validado (`Detalhe do caixa`). Assim o histórico continua montado por baixo, com o filtro, os totais e a posição da lista, e fechar o detalhe devolve o operador ao mesmo ponto sem recarregar nada. Respondido pelo protótipo, sem levar ao cliente.
- Q: Como o detalhe mostra a diferença? → A: Como no protótipo validado: uma etiqueta no topo, `Sobra de R$ X`, `Falta de R$ X` ou `Exato`, sem linha própria na lista de valores. A etiqueta já traz a situação e o valor da diferença. Respondido pelo protótipo.
- Q: O dia fechado depois da meia-noite mostra a data do fechamento? → A: Não. O texto segue o protótipo validado, `Dia iniciado às hh:mm e fechado às hh:mm`, só com as horas. Decidido (confirmado pelo responsável em 01/12/2026). Alternativa descartada: mostrar `fechado em dd/mm/aaaa às hh:mm` quando a data do fechamento for posterior à de início, que ajudaria a ler um dia que passou da meia-noite, mas muda o texto de uma tela validada.
- Q: Como aparece o momento do estorno no detalhe? → A: `Estornada em dd/mm/aaaa às hh:mm`, o mesmo texto da listagem da HU-007, porque o detalhe reaproveita a linha de movimentação dela, e a HU-007 e o Artigo VIII pedem a data e a hora do estorno. Decidido (confirmado pelo responsável em 01/12/2026). Alternativa descartada: `Estornada às hh:mm`, só com a hora, como o protótipo mostrava antes; o protótipo foi alinhado por decisão do responsável em 01/12/2026.
- Q: O que o detalhe mostra para um dia encerrado sem os valores da conferência, como um dia encerrado antes da HU-008 existir? → A: `Não registrado` no troco que estava na gaveta, no esperado em gaveta e no contado em gaveta, e a etiqueta `Sem conferência` no lugar da diferença. Os totais do dia e as movimentações aparecem normalmente. Decidido (confirmado pelo responsável em 01/12/2026). Alternativa descartada: mostrar zero, que inventaria uma conferência que não aconteceu.
- Q: Como a linha do pedido conta os itens? → A: `1 item` no singular e `N itens` no plural. O protótipo mostrava sempre `itens`, inclusive `1 itens`, o que fere a redação correta do Artigo IV. Decidido (confirmado pelo responsável em 01/12/2026). O protótipo foi alinhado por decisão do responsável em 01/12/2026.
- Q: As movimentações e os pedidos do detalhe são paginados? → A: Não. O detalhe traz tudo do dia de uma vez, como a listagem da HU-007, porque um dia de um único caixa tem poucas dezenas de lançamentos e de pedidos. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: paginar ou carregar mais ao rolar, que só se justifica com volume muito maior.
- Q: Como o detalhe se fecha pelo teclado? → A: Pelo botão `Voltar ao histórico` e pela tecla Esc. Ao abrir, o foco vai para o título do detalhe e fica dentro da janela enquanto ela está aberta. Ao fechar, volta ao botão `Ver detalhes` da linha de onde o operador saiu. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: só o botão, sem a tecla Esc, que deixa a janela menos acessível.

## Cenários de Uso e Testes (obrigatório)

### História 1: Ver os valores apurados do fechamento (Prioridade: P1)

Como responsável pelo caixa, quero abrir um dia encerrado e ver os valores apurados e a diferença do fechamento, para entender a origem de uma sobra ou de uma falta.

**Por que esta prioridade**: é o núcleo da consulta. Sem os valores e a diferença não há como conferir um dia passado.

**Teste independente**: com um dia encerrado com sobra, abrir o detalhe pela lista do histórico, conferir cada valor contra a soma feita à mão pelas fórmulas do Artigo VIII, conferir a etiqueta da diferença, procurar uma ação de alteração e voltar ao histórico no mesmo ponto.

**Critérios de aceite**:

1. **Dado** que escolhi um dia do histórico, **quando** abro o detalhe, **então** vejo a data, o horário de início e o de fechamento, o troco que estava na gaveta, as vendas em dinheiro, os recebimentos digitais, o total de entradas, as despesas, as sangrias, o resultado do dia, o esperado em gaveta, o contado em gaveta e a diferença identificada como sobra, falta ou exato.
2. **Dado** que o valor contado foi maior que o esperado, **quando** abro o detalhe, **então** vejo `Sobra de R$ X` com o valor da diferença. Com o contado menor, vejo `Falta de R$ X`. Com os dois iguais, vejo `Exato`.
3. **Dado** que estou no detalhe, **quando** procuro uma opção de alterar, estornar, cancelar, lançar ou reabrir, **então** ela não existe.
4. **Dado** que estou no detalhe, **quando** fecho a consulta, **então** volto ao histórico no mesmo ponto: o mesmo filtro, os mesmos totais do período, a mesma posição na lista e o foco no botão `Ver detalhes` da linha de onde saí.
5. **Dado** que abro o detalhe, **quando** os dados ainda não chegaram, **então** vejo que o detalhe está carregando, sem valores e sem zeros no lugar deles.
6. **Dado** que não foi possível obter o detalhe, **quando** olho a janela, **então** vejo o aviso de que não foi possível carregar o detalhe do dia e posso tentar de novo ou voltar ao histórico.
7. **Dado** que o dia foi encerrado sem os valores da conferência, **quando** abro o detalhe, **então** vejo `Não registrado` no troco, no esperado e no contado, com a etiqueta `Sem conferência` no lugar da diferença, e os demais valores normalmente.

**Entrega**: esta história e a História 2 entram juntas no primeiro pedido de merge, junto da Preparação.

---

### História 2: Ver todas as movimentações do dia encerrado (Prioridade: P1)

Como responsável pelo caixa, quero ver todas as movimentações do dia encerrado, inclusive as estornadas, para achar o lançamento que explica a diferença.

**Por que esta prioridade**: a diferença do caixa só se explica olhando os lançamentos. Depende da História 1, que abre o detalhe.

**Teste independente**: com um dia encerrado que tenha vendas, saídas e uma venda estornada, abrir o detalhe e conferir a ordem, os campos de cada linha, a marcação da estornada com a data e a hora do estorno e que ela não soma nos totais.

**Critérios de aceite**:

1. **Dado** que o dia teve movimentações, **quando** olho a listagem do detalhe, **então** vejo todas, da mais recente para a mais antiga, com as mesmas informações da listagem do dia em andamento: horário, tipo, descrição, canal ou categoria, forma de pagamento ou origem, valor e, na venda em dinheiro com troco, o recebido e o troco.
2. **Dado** que o dia teve movimentações estornadas, **quando** olho a listagem do detalhe, **então** elas aparecem marcadas como estornadas, com a data e a hora do estorno, e fora dos totais.
3. **Dado** que estou na listagem do detalhe, **quando** olho cada linha, **então** não há botão de estornar.

**Entrega**: junto da História 1, no primeiro pedido de merge.

---

### História 3: Ver os itens vendidos e os pedidos do dia encerrado (Prioridade: P2)

Como responsável pelo caixa, quero ver no detalhe de um dia encerrado a relação de itens vendidos e a lista de pedidos, com os cancelados marcados, para conferir o que saiu da cozinha naquele dia.

**Por que esta prioridade**: complementa a conferência de um dia que teve pedidos. Depende da HU-015, da HU-017 e da HU-018, que criam o pedido, o cancelamento e a relação de itens vendidos.

**Teste independente**: com um dia encerrado que teve pedidos, um deles cancelado, abrir o detalhe e conferir a relação de itens vendidos sem o pedido cancelado e a lista de pedidos com o cancelado marcado. Abrir um dia sem pedidos e conferir que as duas seções não aparecem.

**Critérios de aceite**:

1. **Dado** que o dia teve pedidos, **quando** abro o detalhe, **então** vejo a relação de itens vendidos, com cada item, a quantidade e o valor somados dos pedidos não cancelados, e o total de itens.
2. **Dado** que o dia teve pedidos, **quando** abro o detalhe, **então** vejo a lista de pedidos, do mais recente para o mais antigo, com o número, o cliente, o horário, a quantidade de itens, a forma de pagamento e o total de cada um.
3. **Dado** que um pedido do dia foi cancelado, **quando** olho a lista de pedidos do detalhe, **então** ele aparece marcado como `Cancelado` e os itens dele não entram na relação de itens vendidos.
4. **Dado** que o dia não teve pedidos, **quando** abro o detalhe, **então** as seções de itens vendidos e de pedidos não aparecem.
5. **Dado** que todos os pedidos do dia foram cancelados, **quando** abro o detalhe, **então** a lista de pedidos aparece com todos marcados e a relação de itens vendidos informa que não há itens vendidos.

**Entrega**: nos pedidos de merge da HU-018, por referência, depois que a HU-015 e a HU-017 estiverem entregues.

---

### Casos de Borda

- Dia encerrado com sobra, com falta e exato: a etiqueta mostra `Sobra de R$ X`, `Falta de R$ X` ou `Exato`, com o valor absoluto da diferença.
- Dia encerrado sem os valores da conferência, vindo de antes da HU-008: `Não registrado` no troco, no esperado e no contado, e com a etiqueta `Sem conferência` no lugar da diferença.
- Troco que estava na gaveta deixado em branco no fechamento: vale zero (HU-008) e aparece como `R$ 0,00`.
- Dia em que todas as movimentações foram estornadas: todas aparecem marcadas, e os totais do dia ficam zerados.
- Dia encerrado sem nenhuma movimentação, vindo de dados antigos: a listagem mostra `Ainda não houve lançamentos neste dia.`, e os totais aparecem zerados.
- Estorno feito depois da meia-noite: a data e a hora mostradas são as do estorno, que podem ser de data posterior à de início do dia.
- Dia fechado depois da meia-noite: o texto mostra só as horas de início e de fechamento, como no protótipo (decidido, confirmado pelo responsável em 01/12/2026).
- Dia em andamento pedido ao detalhe por requisição direta: recusado com `Este dia ainda não foi encerrado.`, sem alterar nada. A tela nunca o pede, porque a lista do histórico só traz dias encerrados.
- Dia inexistente, identificador que não é número, com sinal (`+17`, `-1`), com espaços, com dígitos de outro alfabeto ou fora do alcance do identificador: `Dia não encontrado.`. Zeros à esquerda são aceitos, e `017` é o dia `17`.
- Falha ao obter o detalhe: aviso, `Tentar de novo` e `Voltar ao histórico`, sem valores e sem zeros.
- Detalhe fechado e outro aberto antes de a resposta do primeiro chegar: a resposta do primeiro é ignorada, e a janela só mostra o dia aberto por último.
- Detalhe aberto com um filtro de período no histórico: ao fechar, o filtro, os totais do período e a posição da lista continuam os mesmos, sem novo pedido ao servidor.
- Venda de pedido na listagem de movimentações: aparece como as demais vendas, com a descrição montada pelo pedido (HU-015).
- Pedido cancelado: na lista de pedidos aparece com `Cancelado`, e a venda ligada a ele aparece estornada na listagem de movimentações (Artigo VIII).
- Dia em que todos os pedidos foram cancelados: a lista de pedidos aparece com todos marcados, e a relação mostra `Ainda não há itens vendidos.`.
- Pedido com um único item: a linha mostra `1 item`.
- Item que mudou de preço no cardápio depois do dia: a relação usa o preço gravado no pedido (Artigo VIII).
- Tentativa de escrita no caminho do detalhe (`POST`, `PUT`, `PATCH`, `DELETE`): recusada com resposta de erro, nunca `2xx`, e nada muda.

## Requisitos (obrigatório)

### Requisitos Funcionais

- **FR-001**: O detalhe MUST mostrar, de um dia encerrado, a data de início no título `Vendas de dd/mm/aaaa`, o texto `Dia iniciado às hh:mm e fechado às hh:mm` e os valores, nesta ordem e com estes rótulos: `Troco que estava na gaveta`, `Vendas em dinheiro`, `Recebimentos digitais`, `Total de entradas`, `Despesas`, `Sangrias`, `Resultado do dia`, `Esperado em gaveta` e `Contado em gaveta`. A data e as horas são montadas do texto de `dataInicio`, `horaInicio` e `encerradoEm`, sem converter pelo fuso do dispositivo.
- **FR-002**: Os totais do dia (vendas em dinheiro, recebimentos digitais, total de entradas, despesas, sangrias e resultado) MUST ser os do resumo do dia da HU-006 para o mesmo dia, calculados pelo servidor conforme o Artigo VIII, sem as movimentações estornadas.
- **FR-003**: O troco que estava na gaveta, o valor esperado, o valor contado e a diferença MUST ser os registrados no fechamento pela HU-008. O servidor MUST garantir que o valor esperado é o dinheiro em gaveta do resumo mais o troco que estava na gaveta e que a diferença é o valor contado menos o valor esperado.
- **FR-004**: A situação da diferença MUST ser `SOBRA` quando a diferença é positiva, `FALTA` quando é negativa e `EXATO` quando é zero, calculada pelo servidor. A tela MUST mostrar a etiqueta `Sobra de R$ X`, `Falta de R$ X` ou `Exato`, com X igual ao valor absoluto da diferença, com destaque que não dependa só da cor.
- **FR-005**: IF o dia encerrado não tiver os valores da conferência, THEN o servidor MUST devolver o troco, o esperado, o contado, a diferença e a situação como nulos, e a tela MUST mostrar `Não registrado` no troco, no esperado e no contado, com a etiqueta `Sem conferência` no lugar da diferença.
- **FR-006**: O detalhe MUST listar todas as movimentações do dia de uma vez, sem paginação, inclusive as estornadas, da mais recente para a mais antiga, com as mesmas informações e a mesma ordem da listagem da HU-007, e MUST marcar cada estornada com `Estornada` e `Estornada em dd/mm/aaaa às hh:mm`.
- **FR-007**: O detalhe MUST NOT oferecer estornar, alterar, cancelar, lançar, reabrir, reimprimir nem mandar mensagem. A listagem de movimentações do detalhe MUST NOT ter o botão `Estornar`.
- **FR-008**: WHEN o dia teve pedidos, o detalhe MUST mostrar a seção `Itens vendidos`, com a relação da HU-018 (item, quantidade e valor somados dos pedidos não cancelados, da maior quantidade para a menor e, empatados, pelo nome, e a linha `Total de itens`), e a seção `Pedidos do dia`, com cada pedido do mais recente para o mais antigo: `Pedido N`, o cliente, o horário, a quantidade de itens (`1 item` ou `N itens`), a forma de pagamento, o total e a etiqueta `Cancelado` nos cancelados. WHEN o dia não teve pedidos, as duas seções MUST NOT aparecer. Depende da HU-015, da HU-017 e da HU-018.
- **FR-009**: WHEN todos os pedidos do dia foram cancelados, a seção `Itens vendidos` MUST mostrar `Ainda não há itens vendidos.`.
- **FR-010**: O servidor MUST oferecer a leitura do detalhe de um dia identificado pelo `diaId`, que chega como texto. IF o `diaId` não for texto de dígitos ASCII `[0-9]+` dentro do alcance do identificador, ou o dia não existir, THEN o servidor MUST responder `404` com `Dia não encontrado.`, a mensagem fixa da HU-002. Zeros à esquerda são aceitos, e `017` é o dia `17`, a mesma regra do resumo da HU-006 e da listagem da HU-007.
- **FR-011**: IF o dia existir e ainda estiver em andamento, THEN o servidor MUST responder `422` com a mensagem fixa `Este dia ainda não foi encerrado.` e MUST NOT alterar nada.
- **FR-012**: A leitura do detalhe MUST ser somente leitura: MUST NOT criar, encerrar nem alterar dia, lançamento ou pedido, e MUST NOT oferecer rota de escrita no mesmo caminho. Toda tentativa de escrita nesse caminho MUST ser recusada com resposta de erro, nunca `2xx`.
- **FR-013**: Todos os valores de um detalhe MUST vir de uma única leitura consistente, em uma transação somente de leitura com isolamento `REPEATABLE_READ`, aberta no ponto de entrada do serviço.
- **FR-014**: O detalhe MUST abrir como janela por cima do histórico, com o nome acessível `Detalhe do caixa`, ao escolher `Ver detalhes` em uma linha da lista da HU-009, e MUST fechar pelo botão `Voltar ao histórico` e pela tecla Esc.
- **FR-015**: Ao fechar o detalhe, o histórico MUST continuar no mesmo ponto: o mesmo filtro, os mesmos totais do período e a mesma posição na lista, sem novo pedido ao servidor, e o foco MUST voltar ao botão `Ver detalhes` da linha de onde o operador saiu. Ao abrir, o foco MUST ir para o título do detalhe e ficar dentro da janela enquanto ela está aberta.
- **FR-016**: Enquanto o detalhe não chegou, a janela MUST mostrar `Carregando o detalhe do dia.`, anunciado como estado (`role="status"`), e MUST NOT mostrar valores nem zeros.
- **FR-017**: IF o detalhe não puder ser obtido por rede ou por erro do servidor, THEN a janela MUST mostrar `Não foi possível carregar o detalhe do dia.`, anunciado a leitor de tela (`role="alert"`) sem mover o foco, com os botões `Tentar de novo` e `Voltar ao histórico`. `Tentar de novo` fica desabilitado enquanto o novo pedido está em andamento e volta a ficar habilitado se ele falhar.
- **FR-018**: IF o detalhe responder `404` ou `422`, THEN a janela MUST mostrar a mensagem fixa recebida (`Dia não encontrado.` ou `Este dia ainda não foi encerrado.`) em `role="alert"`, só com `Voltar ao histórico`, sem `Tentar de novo`.
- **FR-019**: A janela MUST ignorar a resposta de um pedido de detalhe que não seja o do dia aberto por último, inclusive a de um detalhe já fechado.
- **FR-020**: A leitura do detalhe MUST exigir sessão de administrador. A autenticação e o teste dessa exigência são entregues pela HU-013.
- **FR-021**: Os valores aparecem em reais, como `R$ 55,00`, e os negativos como `-R$ 50,00`. A tela só formata o texto decimal recebido, sem somar nem arredondar.

### Entidades-Chave

- **Detalhe do dia encerrado**: a leitura completa de um dia encerrado: o dia, os totais do resumo, os valores do fechamento, as movimentações, a relação de itens vendidos e os pedidos. Não é armazenado: é montado a cada leitura.
- **Fechamento**: os valores registrados pela HU-008 no encerramento: troco que estava na gaveta, valor esperado, valor contado e diferença, com a situação derivada da diferença.
- **Dia de caixa**: o período operacional do caixa (HU-001 e HU-002), com a data e a hora de início e o momento do encerramento.
- **Movimentação**: a venda ou a saída do dia (HU-003, HU-004 e HU-005), com a data e a hora do estorno quando estornada (HU-007).
- **Pedido**: o pedido do dia (HU-015), com o número, o cliente, os itens com o preço gravado, a forma de pagamento, o total e a marca de cancelado (HU-017).
- **Item vendido**: a soma, por item, da quantidade e do valor dos pedidos não cancelados do dia (HU-018).

## Critérios de Sucesso (obrigatório)

### Resultados Mensuráveis

- **SC-001**: Em 100% dos dias encerrados testados, cada valor do detalhe é igual à soma feita à mão pelas fórmulas do Artigo VIII e aos valores do fechamento registrados.
- **SC-002**: Os totais de entradas, despesas, sangrias e resultado do detalhe são iguais aos do histórico (HU-002 e HU-009) e aos do resumo (HU-006) em 100% dos dias testados.
- **SC-003**: 100% das movimentações estornadas aparecem no detalhe, marcadas e com a data e a hora do estorno, e 0% delas entram nos totais.
- **SC-004**: Em 100% das consultas, nenhuma ação de escrita é oferecida, e nenhuma tentativa de escrita no detalhe altera dados.
- **SC-005**: Em 100% dos fechamentos do detalhe, o operador volta ao histórico com o mesmo filtro, os mesmos totais e a mesma posição da lista, sem recarregar a página.
- **SC-006**: Em 100% dos dias com pedidos, a soma dos valores da relação de itens vendidos é igual à soma dos totais dos pedidos não cancelados.

## Assumptions

- A lista do histórico, o filtro, os atalhos de período, os totais do período e o botão `Ver detalhes` de cada linha são da HU-009. Esta história abre o detalhe a partir desse botão e testa o critério da HU-009 de que escolher um dia leva à consulta detalhada. A spec 009 deixou para o pedido de merge desta história, por referência, as três tarefas da História 4 dela, marcadas `[condicionado HU-010]`: o botão `Ver detalhes` na `TabelaHistorico`, o estado do dia aberto na `HistoricoPage` e os testes `HistoricoDetalhe.test.jsx`, `historico-detalhe-desktop.spec.js` e `historico-detalhe-mobile.spec.js`, com o cenário 18 do guia rápido dela.
- O encerramento, o momento do encerramento (`encerradoEm`), a interpretação do `diaId` e a mensagem fixa de dia não encontrado são da HU-002.
- A conferência cega e o registro do troco que estava na gaveta, do valor esperado, do valor contado e da diferença são da HU-008, especificada em `specs/008-fechar-caixa-do-dia`, que grava os quatro valores no dia encerrado e não grava a situação. Esta história só os lê e deriva a situação.
- Os totais do dia vêm do resumo da HU-006, que já devolve o resumo de um dia encerrado.
- A listagem das movimentações de um dia, inclusive encerrado, a coluna `estornado_em` e a linha de movimentação da tela são da HU-007, especificada em `specs/007-listar-e-estornar-movimentacoes`. Esta história reaproveita a leitura e a linha dela em modo somente leitura, sem o botão `Estornar`. Os nomes dos campos da movimentação seguem o contrato da spec 007.
- O pedido é da HU-015, o cancelamento da HU-017 e a relação de itens vendidos da HU-018. A HU-017 deixa de fora a consulta de pedidos de dias encerrados, que é desta história. Até essas histórias serem entregues, nenhum pedido existe, a resposta traz as listas de pedidos e de itens vendidos vazias e as seções não aparecem.
- A exportação em CSV e a impressão do detalhe são da HU-011, que acrescenta os botões `Exportar CSV` e `Imprimir` à janela e pode usar a mesma leitura do detalhe.
- Reabrir um dia encerrado está fora do escopo, conforme a HU e o Artigo VIII.
- Existe um único caixa, um único restaurante e um único perfil de administrador. A autenticação é da HU-013.
- Data e hora usam o fuso do restaurante configurado no servidor, e não o relógio do dispositivo do operador.
- Os textos fixos da tela são: `Detalhe do caixa`, `Vendas de dd/mm/aaaa`, `Dia iniciado às hh:mm e fechado às hh:mm`, os nove rótulos do FR-001, `Sobra de R$ X`, `Falta de R$ X`, `Exato`, `Sem conferência`, `Não registrado`, `Itens vendidos`, `Item`, `Quantidade`, `Valor`, `Total de itens`, `Ainda não há itens vendidos.`, `Pedidos do dia`, `Pedido N`, `1 item`, `N itens`, `Cancelado`, `Voltar ao histórico`, `Carregando o detalhe do dia.`, `Não foi possível carregar o detalhe do dia.` e `Tentar de novo`. Os textos da seção de movimentações, inclusive o título `Movimentações do dia`, são os do componente da HU-007. A mensagem fixa nova do servidor é uma: `Este dia ainda não foi encerrado.`.
- O protótipo (`Detalhe.jsx`) já traz a janela, o título, o texto de início e de fechamento, a etiqueta da diferença, os nove valores, os itens vendidos, os pedidos com o cancelado marcado, as movimentações sem estorno e `Voltar ao histórico`. O texto do estorno com data e hora e o singular `1 item` foram alinhados no protótipo por decisão do responsável em 01/12/2026, com teste Playwright. Resta uma divergência, sem alterar o protótipo: a falta de Esc. O carregamento, a falha e o `Não registrado` com a etiqueta `Sem conferência` são próprios da tela de produção, porque o protótipo lê os dados do navegador de forma síncrona.
