# Especificação da Funcionalidade: Listar e estornar movimentações

**Identificador da funcionalidade**: `007-listar-e-estornar-movimentacoes`
**Ramo de trabalho**: `docs/hu-007-listar-e-estornar-movimentacoes`
**Criada em**: 2026-12-01
**Status**: Pronta para implementação
**Entrada**: História de usuário HU-007, descrição em linguagem natural
**Fonte**: `docs/HUs/HU-007-listar-e-estornar-movimentacoes.md`

## Visão geral

Erros de digitação acontecem no balcão. Esta funcionalidade entrega a listagem das movimentações do dia, da mais recente para a mais antiga, e o estorno de uma movimentação lançada por engano. O estorno não apaga nada: a movimentação continua na lista, marcada como estornada, com a data e a hora do estorno, e deixa de somar em qualquer total, conforme o Artigo VIII da constituição.

A listagem mostra, em cada linha, o horário, o tipo, a descrição, o canal ou a categoria, a forma de pagamento ou a origem do recurso e o valor. Nas vendas em dinheiro com troco, mostra também o valor recebido e o troco devolvido. Estornar exige confirmação, só vale no dia em andamento e não se repete na mesma movimentação.

O registro da venda pertence à HU-003, o troco à HU-004, a saída à HU-005, o painel à HU-006 e o fechamento à HU-008. Esta especificação entrega a coluna que marca o estorno (`estornado_em`), a leitura das movimentações de um dia, a rota de estorno e a tela da listagem, e assume as tarefas que a HU-002 e a HU-006 deixaram condicionadas a ela: a exclusão dos estornados dos totais do resumo e do histórico, a guarda de dia encerrado no estorno e os testes de estorno dessas histórias.

## Clarifications

### Session 2026-12-01

Decisões tomadas sem o responsável, no modo automático, pela opção recomendada. Todas foram confirmadas pelo responsável em 02/12/2026 e estão marcadas como decididas, com a alternativa descartada registrada.

- Q: Como a listagem mostra o momento do estorno? → A: `Estornada em dd/mm/aaaa às hh:mm`, com data e hora, porque a HU-007 e o Artigo VIII dizem que a listagem mostra a data e a hora do estorno. Decidido (confirmado pelo responsável em 01/12/2026). Alternativa descartada: `Estornada às hh:mm`, só com a hora, como o protótipo mostrava antes; o protótipo foi alinhado por decisão do responsável em 01/12/2026 e passou a mostrar `Estornada em dd/mm/aaaa às hh:mm`.
- Q: O estorno pede um motivo? → A: Não. O estorno registra só a data e a hora, como a HU pede, e a confirmação é um toque a mais na própria linha. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: campo de motivo obrigatório na confirmação, que daria mais auditoria, mas que a HU e o protótipo não trazem e que atrasaria o balcão.
- Q: Um estorno pode ser desfeito? → A: Não. O estorno é definitivo: a movimentação estornada não volta a somar, e o lançamento certo é registrado de novo como uma movimentação nova. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: oferecer desfazer o estorno, que exigiria um segundo registro de auditoria e não está na HU.
- Q: A listagem é paginada? → A: Não. A listagem traz todas as movimentações do dia de uma vez, porque um dia de um único caixa tem poucas dezenas de lançamentos. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: paginar ou carregar mais ao rolar, que só se justifica com volume muito maior.
- Q: O que acontece quando o estorno falha por rede ou por erro do servidor? → A: A tela avisa `Não foi possível estornar a movimentação.`, nada muda e a confirmação continua aberta, com `Confirmar estorno` habilitado de novo, para o operador tentar outra vez. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: fechar a confirmação, o que obrigaria a reabri-la a cada tentativa.

## Cenários de Uso e Testes (obrigatório)

### História 1: Ver as movimentações do dia (Prioridade: P1)

Como responsável pelo caixa, quero ver as movimentações do dia em ordem cronológica, da mais recente para a mais antiga, para achar o que foi lançado e conferir o caixa.

**Por que esta prioridade**: sem a listagem não há como achar o lançamento errado, e o estorno depende dela.

**Teste independente**: com um dia que tenha vendas em dinheiro com e sem troco, vendas digitais, despesas e uma sangria, abrir a tela do dia e conferir a ordem, os campos de cada linha e a distinção entre vendas e saídas.

**Critérios de aceite**:

1. **Dado** que há movimentações no dia, **quando** olho a listagem, **então** vejo todas, da mais recente para a mais antiga, com vendas e saídas distinguíveis.
2. **Dado** que olho uma venda, **quando** leio a linha, **então** vejo o horário, o tipo `Venda`, o canal e a forma de pagamento, a descrição quando houver e o valor.
3. **Dado** que olho uma saída, **quando** leio a linha, **então** vejo o horário, o tipo `Saída`, a categoria e a origem do recurso, a descrição quando houver e o valor precedido de `Saiu`.
4. **Dado** que a venda foi em dinheiro com troco, **quando** leio a linha, **então** vejo o valor recebido e o troco devolvido. Venda em dinheiro sem troco e venda em outra forma não mostram essa informação.
5. **Dado** que não há movimentações, **quando** olho a listagem, **então** vejo `Ainda não houve lançamentos neste dia.`.
6. **Dado** que uma movimentação está estornada, **quando** olho a linha, **então** ela continua na lista, marcada como estornada, com a data e a hora do estorno, e sem opção de estornar.
7. **Dado** que registro uma venda ou uma saída, **quando** o registro termina com sucesso, **então** ela aparece no topo da listagem sem recarregar a página.
8. **Dado** que abro a tela do dia, **quando** a listagem ainda não chegou, **então** vejo que ela está carregando, e não a mensagem de que não houve lançamentos.
9. **Dado** que não foi possível obter a listagem, **quando** olho a seção, **então** vejo o aviso de que não foi possível atualizar as movimentações, as últimas linhas continuam visíveis e posso tentar de novo.

**Entrega**: esta história entra no primeiro pedido de merge, junto da Preparação.

---

### História 2: Estornar uma movimentação lançada por engano (Prioridade: P1)

Como responsável pelo caixa, quero estornar uma movimentação lançada por engano, com confirmação, para corrigir o caixa mantendo a auditoria.

**Por que esta prioridade**: é a única forma de corrigir um lançamento, já que nenhuma movimentação é alterada nem excluída. Depende da História 1.

**Teste independente**: estornar uma venda e uma saída da gaveta, conferir a marcação, a data e a hora do estorno e os totais recalculados, desistir de um estorno na confirmação e tentar estornar de novo e em dia encerrado.

**Critérios de aceite**:

1. **Dado** que escolho estornar uma movimentação, **quando** confirmo, **então** ela fica marcada como estornada e os totais do painel são recalculados sem ela, sem recarregar a página.
2. **Dado** que confirmei um estorno, **quando** olho a movimentação, **então** vejo a data e a hora em que o estorno foi feito.
3. **Dado** que escolho estornar, **quando** cancelo na confirmação, **então** nada muda e nenhum pedido de estorno é enviado.
4. **Dado** que uma movimentação já foi estornada, **quando** olho a linha, **então** não há opção de estornar de novo, e o servidor recusa um segundo estorno dela.
5. **Dado** que o estorno de uma saída da gaveta é confirmado, **quando** o painel é recalculado, **então** o dinheiro em gaveta volta a incluir aquele valor.
6. **Dado** que o estorno de uma sangria é confirmado, **quando** o painel é recalculado, **então** as sangrias diminuem, o dinheiro em gaveta volta a incluir o valor e o resultado não muda.
7. **Dado** que a tela do dia estava aberta antes do fechamento do caixa, **quando** tento estornar por ela, **então** o estorno é recusado com a mensagem de dia encerrado e a tela passa a mostrar o dia em andamento atual.
8. **Dado** que confirmei o estorno, **quando** o pedido está em andamento, **então** a confirmação fica desabilitada e um novo toque não envia outro estorno.
9. **Dado** que o estorno falhou por rede ou por erro do servidor, **quando** olho a linha, **então** vejo o aviso de que não foi possível estornar, nada mudou e posso confirmar de novo.
10. **Dado** que estornei uma venda, **quando** consulto um dia encerrado no histórico, **então** os totais dele não incluem as movimentações estornadas.

**Entrega**: esta história entra no segundo pedido de merge, junto das tarefas condicionadas da HU-002 e da HU-006 que ela assume.

---

### Casos de Borda

- Dia sem nenhuma movimentação: a listagem mostra `Ainda não houve lançamentos neste dia.`, e a resposta traz a lista vazia.
- Duas movimentações com o mesmo horário de registro: a de maior identificador, que foi gravada depois, aparece antes.
- Venda em dinheiro recebida com o valor exato (troco zero): a linha não mostra recebido nem troco.
- Venda de pedido (HU-015): aparece como as demais vendas, com a descrição montada pelo pedido. O pedido fica cancelado ao estornar a venda pela listagem, porque a HU-017 deriva o cancelado do estorno da venda ligada, sem mudar o estorno.
- Movimentação estornada: continua visível, marcada como estornada, com `Estornada em dd/mm/aaaa às hh:mm`, sem `Estornar`, e fora de todos os totais.
- Dia em que todas as movimentações foram estornadas: a listagem mostra todas marcadas, os totais ficam zerados e o dia ainda pode ser encerrado, porque as movimentações continuam registradas (HU-002).
- Segundo estorno da mesma movimentação, por outra aba ou por requisição direta: recusado com `Esta movimentação já foi estornada.`, sem mudar a data e a hora do primeiro estorno.
- Dois estornos simultâneos da mesma movimentação: só um vale, o outro recebe a recusa de já estornada.
- Estorno durante o fechamento: ou o estorno entra antes do fechamento e a movimentação fica fora dos totais do dia encerrado, ou é recusado como dia encerrado. Nunca há estorno gravado em dia encerrado.
- Estorno de movimentação de outro dia, inexistente ou com identificador inválido: `404` com `Movimentação não encontrada.`, sem alterar nada.
- Dia inexistente ou com identificador inválido na listagem ou no estorno: `404` com `Dia não encontrado.`.
- Identificador com sinal (`+17`, `-1`), espaços, dígitos de outro alfabeto ou fora do alcance do número: tratado como não encontrado. Zeros à esquerda são aceitos, e `017` é o mesmo que `17`.
- Dia exibido encerrado por outra aba: a listagem pedida com o `diaId` antigo responde normalmente com `estado` `ENCERRADO`, e a tela mostra as linhas sem `Estornar`. A tela passa ao dia em andamento atual na próxima recusa de lançamento ou de estorno, como o painel da HU-006, ou quando a aba de vendas do dia volta a ser exibida, porque a volta abre a tela de novo e lê o dia em andamento atual, como na abertura da HU-001.
- Dia encerrado: a listagem é devolvida normalmente, somente leitura, e a tela do dia não oferece estorno. A listagem do dia encerrado na tela é da HU-010.
- Estorno que passa da meia-noite: a data e a hora gravadas são as do momento do estorno, no fuso do restaurante, e podem ser de data posterior à de início do dia.
- Toque duplo em `Confirmar estorno`: um único pedido é enviado.
- Estorno feito por engano: não há como desfazê-lo; o lançamento é registrado de novo.
- Falha de rede ao estornar: aviso, nada muda e a confirmação continua aberta para nova tentativa.
- Falha ao obter a listagem: aviso, últimas linhas mantidas e `Tentar de novo`. Nunca aparece a mensagem de dia sem lançamentos no lugar de uma listagem que não chegou.
- Falha ao obter a primeira listagem do dia exibido: só o aviso e `Tentar de novo`.
- Troca do dia exibido (recusa por dia encerrado, `404` do dia): as linhas do dia anterior são descartadas e a listagem volta a indicar que está carregando.
- Resposta antiga da listagem que chega depois de uma mais nova: ignorada.
- Venda registrada na aba de pedidos (HU-015): ao voltar à aba de vendas do dia, a listagem é pedida de novo.

## Requisitos (obrigatório)

### Requisitos Funcionais

- **FR-001**: A listagem MUST mostrar todas as movimentações do dia exibido, vendas e saídas, inclusive as estornadas, de uma vez, sem paginação.
- **FR-002**: Cada linha MUST mostrar o horário do registro no formato `hh:mm`, o tipo (`Venda` ou `Saída`), a descrição quando houver, o canal e a forma de pagamento na venda ou a categoria e a origem do recurso na saída, pelos nomes mostrados das HU-003 e HU-005 separados por ` · `, e o valor em reais, como `R$ 32,50` na venda e `Saiu R$ 60,00` na saída. O horário é montado do texto de `registradoEm`, sem converter pelo fuso do dispositivo.
- **FR-003**: Na venda com forma de pagamento `DINHEIRO` e troco maior que zero, a linha MUST mostrar `Recebido R$ X, troco R$ Y`, com o valor recebido e o troco gravados pela HU-004. Nas demais vendas e nas saídas, essa informação MUST NOT aparecer.
- **FR-004**: A ordem MUST ser da movimentação mais recente para a mais antiga, pelo momento do registro, e, no mesmo momento, pelo identificador maior primeiro.
- **FR-005**: WHEN o dia não tiver movimentações, a listagem MUST mostrar `Ainda não houve lançamentos neste dia.`.
- **FR-006**: A movimentação estornada MUST permanecer na lista, com a etiqueta `Estornada`, com destaque visual próprio que não dependa só da cor, e com o texto `Estornada em dd/mm/aaaa às hh:mm`, montado do texto de `estornadoEm` sem converter pelo fuso do dispositivo.
- **FR-007**: O botão `Estornar` MUST aparecer só nas movimentações não estornadas e só quando o dia exibido está em andamento.
- **FR-008**: Estornar MUST exigir confirmação: `Estornar` troca, na própria linha, por `Confirmar estorno` e `Cancelar`, e só uma linha fica em confirmação por vez: abrir a confirmação de outra linha fecha a anterior sem enviar nada. `Cancelar` MUST fechar a confirmação sem enviar nada nem mudar nada.
- **FR-009**: O servidor MUST gravar no estorno a data e a hora do momento, no fuso do restaurante, na coluna `estornado_em` do lançamento, e MUST NOT alterar nenhum outro campo nem excluir o lançamento. A data e a hora de um estorno nunca mudam depois de gravadas. O estorno não pede motivo e não pode ser desfeito: o lançamento certo é registrado de novo como uma movimentação nova.
- **FR-010**: As movimentações estornadas MUST NOT entrar em nenhum total: o resumo do dia (HU-006) e os totais do histórico de dias encerrados (HU-002) passam a excluí-las nesta entrega. Elas continuam contando na quantidade de lançamentos do dia e na regra de que um dia sem movimentações não pode ser encerrado.
- **FR-011**: O estorno MUST valer só no dia em andamento. IF o dia informado estiver encerrado ou não for mais o dia em andamento, THEN o servidor MUST responder `422` com a mensagem fixa de dia encerrado da HU-002 e MUST NOT gravar nada.
- **FR-012**: IF a movimentação já estiver estornada, THEN o servidor MUST responder `422` com `Esta movimentação já foi estornada.` e MUST NOT mudar a data e a hora do estorno já gravado.
- **FR-013**: O `diaId` e o identificador do lançamento chegam no caminho como texto e só valem como dígitos ASCII `[0-9]+` dentro do alcance de `Long` (sinal, espaços e dígitos de outros alfabetos são recusados; `017` é aceito e igual a `17`), a mesma regra do resumo da HU-006. IF o `diaId` não valer ou o dia não existir, THEN `404` com `Dia não encontrado.`. IF o identificador do lançamento não valer, o lançamento não existir ou pertencer a outro dia, THEN `404` com `Movimentação não encontrada.`.
- **FR-014**: O estorno MUST conferir nesta ordem, cada passo só se o anterior passou: o `diaId` e a existência do dia; o dia em andamento, com a linha do dia travada pela guarda da HU-002; o identificador e a existência do lançamento naquele dia; o lançamento ainda não estornado. Só então grava, tudo na mesma transação.
- **FR-015**: A leitura da listagem MUST ser somente leitura, MUST funcionar para o dia em andamento e para o encerrado, e MUST trazer o estado do dia e as movimentações do mesmo instante, lidos na mesma transação somente de leitura com isolamento `REPEATABLE_READ`.
- **FR-016**: A tela MUST pedir a listagem do dia exibido ao abrir o dia, sempre que a aba de vendas do dia volta a ser exibida e depois de registrar uma venda, de registrar uma saída e de estornar uma movimentação, sem recarregar a página e sem atualização periódica, e MUST ignorar a resposta de um pedido de listagem que chegue depois da de um pedido mais novo.
- **FR-017**: Depois de um estorno confirmado com sucesso, a tela MUST pedir de novo a listagem e o resumo do dia (HU-006).
- **FR-018**: IF a listagem não puder ser obtida por rede ou por erro do servidor, THEN a tela MUST mostrar `Não foi possível atualizar as movimentações.` com `Tentar de novo`, MUST manter as últimas linhas mostradas e MUST NOT mostrar `Ainda não houve lançamentos neste dia.` no lugar delas. Se a falha for da primeira listagem do dia exibido, mostra só o aviso e o botão. `Tentar de novo` fica desabilitado enquanto o novo pedido está em andamento e volta a ficar habilitado se ele falhar.
- **FR-019**: Enquanto a primeira listagem do dia exibido não chegou, inclusive depois de uma troca do dia exibido, a tela MUST mostrar `Carregando as movimentações do dia.` e MUST NOT mostrar linhas de outro dia nem a mensagem de dia sem lançamentos.
- **FR-020**: IF a listagem responder `404`, ou um lançamento ou um estorno for recusado por dia encerrado ou por dia não encontrado, THEN a tela MUST recarregar o dia atual uma única vez por falha, compartilhada com o painel da HU-006, passar a exibir esse dia e pedir a listagem e o resumo dele, descartando as linhas do dia anterior, sem laço. Se a recarga do dia atual falhar, a tela mostra `Não foi possível atualizar as movimentações.` com `Tentar de novo`, que repete a recarga.
- **FR-021**: Enquanto um pedido de estorno está em andamento, `Confirmar estorno` MUST ficar desabilitado e novos toques MUST ser ignorados. Quando o pedido termina com falha, o botão volta a ficar habilitado.
- **FR-022**: A tela MUST tratar a recusa do estorno assim: `422` de dia encerrado ou `404` de dia não encontrado, mostrar a mensagem e seguir o FR-020; `404` de movimentação não encontrada, mostrar a mensagem, fechar a confirmação e pedir a listagem de novo; `422` de movimentação já estornada, mostrar a mensagem, fechar a confirmação e pedir a listagem e o resumo de novo; `500` ou falha de rede, mostrar `Não foi possível estornar a movimentação.`, manter a confirmação aberta e nada mudar.
- **FR-023**: Os avisos da listagem e do estorno MUST ser anunciados a leitor de tela (`role="alert"`) sem mover o foco, e o carregamento como estado (`role="status"`). Ao abrir a confirmação, o foco MUST ir para `Cancelar`; ao cancelar, MUST voltar ao `Estornar` da linha; depois do estorno com sucesso, MUST ir para a linha estornada.
- **FR-024**: Dois estornos simultâneos da mesma movimentação MUST resultar em um único estorno gravado, e o estorno e o fechamento do dia MUST ser serializados pela trava do dia, para nunca existir estorno gravado em dia encerrado.
- **FR-025**: A leitura da listagem e o estorno MUST exigir sessão de administrador. A autenticação e o teste dessa exigência são entregues pela HU-013.

### Entidades-Chave

- **Lançamento (movimentação)**: a venda ou a saída de um dia, definida na HU-001, na HU-003, na HU-004 e na HU-005. Esta história acrescenta a data e a hora do estorno, nula enquanto não estornado, e o indicador derivado de estornado.
- **Dia de caixa**: o período operacional do caixa, da HU-001 e da HU-002. A listagem traz o estado do dia, que decide se a tela oferece o estorno.
- **Listagem do dia**: as movimentações de um dia, da mais recente para a mais antiga, junto do estado do dia. Não é armazenada.

## Critérios de Sucesso (obrigatório)

### Resultados Mensuráveis

- **SC-001**: Em 100% dos dias testados, a listagem traz todas as movimentações do dia, nenhuma de outro dia, na ordem da mais recente para a mais antiga.
- **SC-002**: Depois de um estorno confirmado, o painel e a listagem mostram os novos valores sem recarregar a página em 100% dos casos.
- **SC-003**: As movimentações estornadas aparecem em 0% dos totais do resumo do dia e do histórico.
- **SC-004**: Nenhum estorno é gravado em dia encerrado, e nenhuma movimentação recebe dois estornos, em 100% das tentativas, inclusive simultâneas.
- **SC-005**: 100% das movimentações estornadas mostram a data e a hora do estorno.
- **SC-006**: Cancelar na confirmação não altera nada nem envia pedido em 100% dos casos.
- **SC-007**: Em 100% das falhas ao obter a listagem, as últimas linhas permanecem visíveis e a mensagem de dia sem lançamentos não aparece no lugar delas.

## Assumptions

- O registro da venda é da HU-003, o valor recebido e o troco da HU-004, a saída da HU-005. Esta história lê o que elas gravam e só acrescenta a coluna do estorno.
- A coluna `estornado_em` é desta história. A HU-002 e a HU-006 deixaram condicionadas a ela a exclusão dos estornados dos totais do histórico e do resumo, a guarda de dia encerrado no estorno e os testes de estorno, e esta história as executa no segundo pedido de merge, por referência às tarefas delas.
- O dia em andamento, a leitura do dia atual e o estado vazio são da HU-001. O encerramento, a guarda `DiaLancamentoGuard`, a interpretação do `diaId` e as mensagens de dia não encontrado e de dia encerrado são da HU-002.
- O painel e o pedido do resumo são da HU-006. Esta história só chama o pedido do resumo depois do estorno e compartilha com ele a recarga do dia atual.
- O fechamento é da HU-008, a listagem do dia encerrado no detalhe é da HU-010 e a exportação, com a data e a hora do estorno, é da HU-011. Elas podem pedir a listagem de um dia encerrado, que o servidor já devolve.
- O pedido (HU-015) lança vendas com origem `PEDIDO`, que aparecem na listagem como as demais. O cancelamento do pedido, e o cancelamento do pedido quando a venda dele é estornada pela listagem (Artigo VIII), são da HU-017, que deriva o cancelado do estorno da venda ligada e cancela pelo estorno desta história, sem mudá-lo.
- Existe um único caixa e um único perfil de administrador, por isso não há atualização periódica da listagem. A autenticação é da HU-013.
- Data e hora usam o fuso do restaurante configurado no servidor, e não o relógio do dispositivo do operador.
- Os textos fixos da tela são: `Movimentações do dia`, `Venda`, `Saída`, `Saiu`, `Recebido R$ X, troco R$ Y`, `Estornada`, `Estornada em dd/mm/aaaa às hh:mm`, `Estornar`, `Confirmar estorno`, `Cancelar`, `Ainda não houve lançamentos neste dia.`, `Carregando as movimentações do dia.`, `Não foi possível atualizar as movimentações.`, `Tentar de novo` e `Não foi possível estornar a movimentação.`. As mensagens fixas novas do servidor são duas: `Movimentação não encontrada.` e `Esta movimentação já foi estornada.`.
- O protótipo (`ListaMovimentos.jsx`) já traz a ordem, os campos, o recebido e o troco, a etiqueta de estornada, a confirmação na própria linha e a mensagem de dia vazio. Ele mostrava o estorno como `Estornada às hh:mm`, só com a hora; o protótipo foi alinhado por decisão do responsável em 01/12/2026 e mostra `Estornada em dd/mm/aaaa às hh:mm`, com data e hora, como a HU e o Artigo VIII pedem, com teste Playwright.
