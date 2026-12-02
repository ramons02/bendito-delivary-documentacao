# Especificação da Funcionalidade: Painel de resumo do dia

**Identificador da funcionalidade**: `006-painel-resumo-do-dia`
**Ramo de trabalho**: `docs/hu-006-painel-resumo-do-dia`
**Criada em**: 2026-12-01
**Status**: Pronta para implementação
**Entrada**: História de usuário HU-006, descrição em linguagem natural
**Fonte**: `docs/HUs/HU-006-painel-resumo-do-dia.md`

## Visão geral

Quem toca o caixa precisa saber, sem abrir relatório, quanto há na gaveta e como o dia está indo. Esta funcionalidade entrega o painel de resumo do dia: dinheiro em gaveta, recebimentos digitais, total de entradas, despesas, sangrias e resultado, mais o detalhe dos recebimentos digitais por forma de pagamento e o horário desde o qual o dia está em andamento. Os valores são calculados pelo servidor, conforme o Artigo VIII da constituição, a partir dos lançamentos do dia, e a tela os pede ao abrir o dia e depois de cada venda, saída ou estorno, sem recarregar a página.

O painel destaca o que merece atenção sem bloquear o movimento: o dinheiro em gaveta negativo e o resultado negativo. O troco que já estava na gaveta antes das vendas não entra no painel, só no fechamento do dia (HU-008). O valor recebido e o troco de uma venda em dinheiro nunca entram em nenhum total: no dinheiro em gaveta entra só o valor da venda.

O registro da venda pertence à HU-003, o troco à HU-004, o registro da saída à HU-005, a listagem e o estorno à HU-007 e o fechamento à HU-008. Esta especificação começa quando existem lançamentos gravados no dia e termina com os totais calculados, devolvidos pelo servidor e exibidos na tela. As movimentações estornadas deixam de somar nos totais quando a HU-007 entregar a coluna que marca o estorno.

## Clarifications

### Session 2026-12-01

- Q: Quem calcula os totais do painel, e como ele se mantém atualizado? → A: O servidor calcula, e a tela recarrega o resumo ao abrir o dia e depois de cada venda, saída ou estorno confirmado, sem recarregar a página. Não há atualização periódica, porque existe um único caixa e a tela só precisa refletir o que o próprio operador fez. A regra financeira fica em um único lugar, que é testado contra o PostgreSQL real, em vez de duplicada na tela.
- Q: O dinheiro em gaveta do painel soma o troco que estava na gaveta antes das vendas? → A: Não. O Artigo VIII e a HU dizem que esse troco só é considerado no fechamento do dia. O protótipo misturava o troco inicial no cálculo comum do painel, e foi corrigido: o painel mostra as vendas em dinheiro menos as saídas da gaveta, e o troco inicial só entra no valor esperado do fechamento.

## Cenários de Uso e Testes (obrigatório)

### História 1: Ver os totais do dia (Prioridade: P1)

Como responsável pelo caixa, quero ver dinheiro em gaveta, recebimentos digitais, total de entradas, despesas, sangrias e resultado do dia, para acompanhar o caixa a qualquer momento.

**Por que esta prioridade**: é o núcleo do painel. Sem os totais corretos não há conferência do caixa nem fechamento confiável.

**Teste independente**: com um dia que tenha vendas em dinheiro e digitais, despesas por gaveta e por Conta/PIX e uma sangria, consultar o resumo do dia e conferir cada total contra a soma feita à mão.

**Critérios de aceite**:

1. **Dado** que estou na tela de vendas do dia, **quando** olho o painel, **então** vejo dinheiro em gaveta, recebimentos digitais, total de entradas, despesas, sangrias e resultado do dia, e desde que horário o dia está em andamento.
2. **Dado** que o dia ainda não tem lançamentos, **quando** olho o painel, **então** todos os totais aparecem zerados.
3. **Dado** que registrei uma sangria, **quando** olho o painel, **então** ela aparece em sangrias, reduz o dinheiro em gaveta e não altera o resultado nem as despesas.
4. **Dado** que há uma saída por Conta/PIX, **quando** olho o painel, **então** ela soma nas despesas, e o dinheiro em gaveta permanece o mesmo.
5. **Dado** que registrei uma venda em dinheiro com valor recebido maior que o valor da venda, **quando** olho o painel, **então** o dinheiro em gaveta e o total de entradas aumentaram só pelo valor da venda, e o valor recebido e o troco não entram em nenhum total.
6. **Dado** que existem vendas em PIX, cartão de crédito, cartão de débito, voucher e pago online, **quando** olho o painel, **então** elas somam nos recebimentos digitais e não no dinheiro em gaveta.
7. **Dado** que o dia está encerrado, **quando** o resumo desse dia é pedido, **então** o servidor devolve os totais do dia sem alterar nada. A tela do dia encerrado é das HUs de histórico e de consulta detalhada.
8. **Dado** que um dia encerrado e o histórico da HU-002 mostram os totais do mesmo dia, **quando** os comparo, **então** os valores de entradas, despesas, sangrias e resultado são iguais.
9. **Dado** que a movimentação foi estornada (depende da HU-007), **quando** olho o painel, **então** ela não entra nos totais.
10. **Dado** que abro o dia na tela, **quando** o resumo ainda não chegou, **então** o painel indica que está carregando e não mostra zeros no lugar dos totais.

**Entrega**: esta história e a História 2 entram juntas no primeiro pedido de merge, junto da Preparação. Sem a História 2 o painel só mudaria ao recarregar a página.

---

### História 2: Acompanhar os totais sem recarregar a tela (Prioridade: P2)

Como responsável pelo caixa, quero que o painel mude sozinho quando eu lançar ou estornar uma movimentação, para não precisar recarregar a página.

**Por que esta prioridade**: o movimento é corrido, e um painel desatualizado leva a decisões erradas. Depende da História 1.

**Teste independente**: registrar uma venda e uma saída e conferir que os valores do painel mudam sem recarregar a página, e simular uma aba aberta antes do fechamento.

**Critérios de aceite**:

1. **Dado** que registro uma venda ou uma saída, **quando** confirmo, **então** os valores do painel mudam sem recarregar a página.
2. **Dado** que estorno uma movimentação (depende da HU-007), **quando** confirmo o estorno, **então** os valores do painel são recalculados sem ela.
3. **Dado** que a tela do dia estava aberta antes do fechamento do caixa e eu registro um lançamento por ela, **quando** a recusa por dia encerrado aparece, **então** o painel passa a mostrar os totais do dia em andamento atual.
4. **Dado** que dois pedidos de resumo seguidos estão em andamento, **quando** a resposta do primeiro chega depois da do segundo, **então** o painel mostra os valores do segundo, que é o mais recente.
5. **Dado** que não foi possível obter o resumo, **quando** olho o painel, **então** vejo o aviso de que não foi possível atualizar os totais, os últimos valores continuam visíveis e posso tentar de novo. Se a falha foi do primeiro resumo do dia exibido, vejo só o aviso e a opção de tentar de novo, sem valores e sem zeros.
6. **Dado** que registrei ou cancelei um pedido na aba de pedidos (depende das HU-015 e HU-017), **quando** volto à aba de vendas do dia, **então** o painel mostra os totais já recalculados.

**Entrega**: junto da História 1, no primeiro pedido de merge.

---

### História 3: Ver o que merece atenção (Prioridade: P2)

Como responsável pelo caixa, quero que o painel destaque o dinheiro em gaveta negativo e o resultado negativo, para conferir os lançamentos sem que o sistema trave o movimento.

**Por que esta prioridade**: o saldo negativo é sinal de lançamento esquecido ou errado. O destaque orienta a conferência e não bloqueia o atendimento.

**Teste independente**: lançar uma saída da gaveta maior que o dinheiro em gaveta e uma saída maior que as entradas, e conferir os dois destaques e que o lançamento continua liberado.

**Critérios de aceite**:

1. **Dado** que o dinheiro em gaveta está negativo, **quando** olho o painel, **então** ele aparece em destaque de atenção, com a orientação de conferir os lançamentos.
2. **Dado** que o resultado do dia é negativo, **quando** olho o painel, **então** ele aparece em destaque de atenção.
3. **Dado** que o dinheiro em gaveta está negativo, **quando** tento lançar uma venda ou uma saída, **então** o lançamento continua liberado.
4. **Dado** que o dinheiro em gaveta volta a ser zero ou positivo, **quando** olho o painel, **então** o destaque some.

**Entrega**: junto da História 4, no segundo pedido de merge. Os indicadores de saldo negativo já saem do servidor no primeiro pedido e são testados nele.

---

### História 4: Ver os recebimentos digitais por forma de pagamento (Prioridade: P3)

Como responsável pelo caixa, quero ver o total de cada forma de pagamento digital, para conferir as maquininhas e o PIX.

**Por que esta prioridade**: é um detalhe de conferência que não muda os totais. Depende da História 1.

**Teste independente**: registrar vendas em cada forma digital e conferir que o detalhe traz o total de cada uma e que a soma é igual ao total dos recebimentos digitais.

**Critérios de aceite**:

1. **Dado** que vejo os recebimentos digitais, **quando** quero detalhe, **então** consigo ver o total por forma de pagamento: PIX, cartão de crédito, cartão de débito, voucher e pago online.
2. **Dado** que uma forma de pagamento digital não teve venda, **quando** olho o detalhe, **então** ela não aparece na lista.
3. **Dado** que nenhuma venda digital foi registrada, **quando** olho o detalhe, **então** vejo que nada foi recebido ainda.
4. **Dado** que somo os totais por forma de pagamento, **quando** comparo com os recebimentos digitais, **então** os valores são iguais.

**Entrega**: junto da História 3, no segundo pedido de merge. Os totais por forma já saem do servidor no primeiro pedido e são testados nele.

---

### Casos de Borda

- Dia sem nenhum lançamento: todos os totais zerados, `R$ 0,00`, sem aviso de atenção.
- Dia só com despesas: o total de entradas é zero e o resultado é negativo pelas despesas, com o destaque do resultado. O dinheiro em gaveta só fica negativo, com o destaque dele, quando alguma dessas saídas sai da gaveta. Uma despesa por Conta/PIX não mexe na gaveta.
- Dia só com sangrias: o resultado continua zero, as despesas continuam zero, e o dinheiro em gaveta fica negativo.
- Venda em dinheiro com valor recebido e troco: só o valor da venda entra nos totais.
- Valor máximo de R$ 99.999,99 em muitos lançamentos: as somas não perdem precisão nem estouram, e os valores são devolvidos com duas casas decimais.
- Lançamentos de outro dia: nunca entram nos totais do dia consultado.
- Dia informado que não existe, com identificador que não é número ou com número fora do alcance do identificador (como `99999999999999999999`): `404` com a mensagem de dia não encontrado.
- Dia encerrado: o resumo é devolvido normalmente, somente leitura.
- Consulta feita no meio de um registro ou de um fechamento: os totais devolvidos vêm todos do mesmo instante, nunca uma mistura de antes e depois.
- Dia iniciado em data anterior à de hoje: o painel mostra os totais normalmente, e o aviso de dia anterior continua sendo o da HU-001.
- Resposta antiga que chega depois de uma mais nova: ignorada.
- Falha ao obter o resumo: aviso, últimos valores mantidos e nova tentativa pelo operador, sem zeros no lugar dos valores.
- Falha ao obter o primeiro resumo do dia exibido, quando ainda não há valores a manter: aviso e `Tentar de novo`, sem valores e sem zeros.
- Troca do dia exibido (recusa por dia encerrado, `404` do resumo): os valores do dia anterior são descartados, e o painel volta a indicar que está carregando até chegar o resumo do dia novo. Os valores de um dia nunca aparecem no painel de outro.
- Pedido ou cancelamento de pedido feito em outra aba do sistema (HU-015 e HU-017): ao voltar à aba de vendas do dia, o painel pede o resumo de novo.
- Dia em andamento trocado por um fechamento feito em outra aba: o pedido do dia antigo ainda responde com os totais dele, e a tela recarrega o dia atual ao receber a recusa de um lançamento.
- Estorno (depende da HU-007): o lançamento estornado continua registrado, mas não soma. Antes da HU-007 nenhum lançamento está estornado.
- Dinheiro em gaveta exatamente zero: sem destaque. Resultado exatamente zero: sem destaque.

## Requisitos (obrigatório)

### Requisitos Funcionais

- **FR-001**: O painel MUST mostrar dinheiro em gaveta, recebimentos digitais, total de entradas, despesas, sangrias e resultado do dia.
- **FR-002**: Os totais MUST seguir o Artigo VIII da constituição: dinheiro em gaveta é a soma das vendas em dinheiro menos as saídas cuja origem do recurso é a gaveta, incluindo as sangrias; recebimentos digitais somam as vendas em PIX, cartão de crédito, cartão de débito, voucher e pago online; total de entradas é a soma de todas as vendas; despesas são as saídas que não são sangria; sangrias somam as saídas de categoria sangria; resultado é o total de entradas menos as despesas.
- **FR-003**: O dinheiro em gaveta do painel MUST NOT somar o troco que já estava na gaveta antes das vendas, que só entra no valor esperado do fechamento (HU-008).
- **FR-004**: O valor recebido e o troco de uma venda em dinheiro MUST NOT entrar em nenhum total. Nas vendas, só o valor da venda é somado.
- **FR-005**: As movimentações estornadas MUST NOT entrar nos totais. A coluna que marca o estorno é entregue pela HU-007, e a consulta dos totais passa a excluí-las quando ela existir. Antes disso nenhum lançamento está estornado.
- **FR-006**: A sangria MUST reduzir o dinheiro em gaveta, MUST aparecer em sangrias e MUST NOT entrar nas despesas nem no resultado.
- **FR-007**: O painel MUST destacar o dinheiro em gaveta negativo com a orientação de conferir os lançamentos, sem bloquear nenhum lançamento.
- **FR-008**: O painel MUST destacar o resultado do dia negativo.
- **FR-009**: O painel MUST permitir ver o total de cada forma de pagamento digital, na ordem PIX, cartão de crédito, cartão de débito, voucher e pago online, e a soma dessas formas MUST ser igual aos recebimentos digitais.
- **FR-010**: O painel MUST mostrar desde que data e hora o dia está em andamento, a partir da data e da hora de início do dia, sem depender do relógio do dispositivo. A tela monta `dd/mm/aaaa hh:mm` trocando o texto de `dataInicio` e `horaInicio`, sem converter por fuso do dispositivo.
- **FR-011**: Os totais MUST ser calculados pelo servidor, em uma única consulta agregada sobre os lançamentos do dia, com valores decimais exatos, devolvidos como texto decimal com duas casas, sem arredondamento em silêncio.
- **FR-012**: O servidor MUST oferecer a leitura do resumo de um dia identificado pelo `diaId`, que chega como texto decimal e é interpretado pelo serviço. IF o dia não existir, o identificador não for texto de dígitos ASCII `[0-9]+` (sinal como `+17` ou `-1` é recusado; `017` é aceito e igual a `17`) ou o número estiver fora do alcance do identificador, THEN o servidor MUST responder `404` com a mensagem fixa de dia não encontrado, a mesma da HU-002.
- **FR-013**: A leitura do resumo MUST ser somente leitura: MUST funcionar para o dia em andamento e para o dia encerrado, MUST NOT criar, encerrar nem alterar dia ou lançamento, e MUST NOT oferecer rota de escrita.
- **FR-014**: Todos os valores de um mesmo resumo MUST vir do mesmo instante, de uma única leitura consistente: as somas saem de uma única consulta, e o estado e a data e hora de início do dia são lidos na mesma transação somente de leitura, com isolamento que dê um único retrato (`REPEATABLE_READ`).
- **FR-015**: A tela MUST pedir o resumo do dia exibido ao abrir o dia, sempre que a aba de vendas do dia volta a ser exibida e depois de registrar uma venda, de registrar uma saída e de estornar uma movimentação, sem recarregar a página e sem atualização periódica. Registrar e cancelar um pedido (HU-015 e HU-017) acontecem na aba de pedidos, que não mostra o painel: ele os reflete porque pede o resumo quando a aba de vendas do dia volta a ser exibida, sem chamada a partir da aba de pedidos (spec 015).
- **FR-016**: A tela MUST ignorar a resposta de um pedido de resumo que chegue depois da resposta de um pedido mais novo.
- **FR-017**: IF um lançamento for recusado por dia encerrado ou por dia não encontrado, ou o resumo responder `404`, THEN a tela MUST recarregar o dia atual (a recarga da recusa já é da HU-003 e da HU-005) e depois pedir o resumo do dia novo, que passa a ser o exibido, descartando os valores do dia anterior. A recarga acontece uma vez por falha, sem laço: se o resumo do dia novo também falhar, vale o tratamento de falha do FR-018, e se a recarga do dia atual falhar, a tela mostra o mesmo aviso com `Tentar de novo`, que repete a recarga.
- **FR-018**: IF o resumo não puder ser obtido, THEN a tela MUST avisar que não foi possível atualizar os totais, MUST manter os últimos valores mostrados e MUST oferecer tentar de novo. A tela MUST NOT mostrar zeros no lugar de valores que não obteve. Se a falha for do primeiro resumo do dia exibido, não há valores a manter, e a tela mostra só o aviso e `Tentar de novo`. Enquanto um pedido de nova tentativa está em andamento, `Tentar de novo` fica desabilitado e volta a ficar habilitado se o pedido falhar. O aviso é anunciado a leitor de tela, sem mover o foco.
- **FR-019**: Enquanto o primeiro resumo do dia exibido não chegou, inclusive depois de uma troca do dia exibido, a tela MUST indicar que os totais estão carregando e MUST NOT mostrar zeros nem valores de outro dia.
- **FR-020**: Os valores de entradas, despesas, sangrias e resultado do resumo de um dia encerrado MUST ser iguais aos do histórico de dias encerrados da HU-002 para o mesmo dia.
- **FR-021**: A leitura do resumo MUST exigir sessão de administrador. A autenticação e o teste dessa exigência são entregues pela HU-013.
- **FR-022**: O painel MUST mostrar, como no protótipo, a nota de cada cartão: `Vendas em dinheiro R$ X menos saídas da gaveta, com sangrias, R$ Y` no dinheiro em gaveta (com `vendasEmDinheiro` e `saidasDaGaveta` do servidor), `Entradas menos despesas` no resultado, `Motoboy, insumos e outros gastos` nas despesas e `Retirada de dinheiro, não entra no resultado` nas sangrias.

### Entidades-Chave

- **Resumo do dia**: os totais calculados de um dia de caixa: dinheiro em gaveta, recebimentos digitais, total de entradas, despesas, sangrias, resultado, as vendas em dinheiro e as saídas da gaveta que formam o dinheiro em gaveta, o total por forma de pagamento digital e as indicações de saldo negativo. Não é armazenado: é calculado a cada leitura a partir dos lançamentos.
- **Dia de caixa**: o período operacional do caixa, definido na HU-001 e na HU-002. O resumo traz o estado e a data e a hora de início do dia.
- **Lançamento**: a venda ou a saída de um dia, definida na HU-001, na HU-003 e na HU-005. O resumo lê o tipo, o valor, a forma de pagamento, a categoria e a origem do recurso.

## Critérios de Sucesso (obrigatório)

### Resultados Mensuráveis

- **SC-001**: Em 100% dos dias testados, cada total do painel é igual à soma feita à mão pelas fórmulas do Artigo VIII.
- **SC-002**: O valor recebido e o troco de uma venda em dinheiro aparecem em 0% dos totais.
- **SC-003**: Depois de uma venda, uma saída ou um estorno confirmado, o painel mostra os novos valores sem recarregar a página, em 100% dos casos.
- **SC-004**: A soma dos totais por forma de pagamento digital é igual aos recebimentos digitais em 100% dos resumos, e as vendas em dinheiro mais os recebimentos digitais são iguais ao total de entradas.
- **SC-005**: Em 100% dos casos de dinheiro em gaveta negativo ou de resultado negativo, o destaque aparece, e nenhum lançamento é bloqueado por causa dele.
- **SC-006**: Em 100% das falhas ao obter o resumo, os últimos valores permanecem visíveis e nenhum zero é mostrado no lugar de um total não obtido.
- **SC-007**: Os totais de um dia encerrado são idênticos nos dois lugares em que aparecem, o resumo e o histórico, em 100% dos dias testados.

## Assumptions

- O registro da venda é da HU-003, o troco e o valor recebido da HU-004, o registro da saída da HU-005. Esta história lê os dados que elas gravam e não os altera.
- A listagem e o estorno de movimentações são da HU-007, que entrega a coluna `estornado_em` do lançamento. Até lá, a consulta dos totais não a referencia e nenhum lançamento está estornado. A HU-007 acrescenta à consulta a exclusão dos estornados e o teste correspondente, e os critérios de estorno desta história são condicionados a ela, e as tarefas desses critérios (T016, T030 e as partes condicionadas de T023, T024 e T025) são executadas no pedido de merge da HU-007.
- O fechamento e o valor esperado em gaveta são da HU-008. O troco que estava na gaveta é informado só ali, e o painel não o usa. O botão de fechar o caixa que aparece junto do painel no protótipo pertence à HU-008.
- O dia em andamento, a leitura do dia atual e o aviso de dia iniciado em data anterior são da HU-001. O encerramento, a guarda de dia encerrado e a lista de dias encerrados com seus totais são da HU-002. O resumo reaproveita a interpretação do `diaId` e a mensagem fixa de dia não encontrado da HU-002.
- A tela do dia encerrado, o histórico e a consulta detalhada são das HUs 009 e 010. Elas podem pedir o resumo de um dia encerrado, que o servidor já devolve.
- O pedido e o cancelamento de pedido (HU-015 e HU-017) lançam e estornam vendas por outro caminho e em outra aba do sistema. O painel os reflete porque pede o resumo ao voltar à aba de vendas do dia. A aba de pedidos não mostra o painel e não chama o resumo (spec 015).
- Gráficos e comparações entre dias estão fora do escopo, conforme a HU.
- Existe um único caixa, um único restaurante e um único perfil de usuário, o de administrador. Por isso não há atualização periódica: a tela só precisa refletir o que o próprio operador fez. A autenticação e a sessão são entregues pela HU-013.
- Data e hora usam o fuso do restaurante configurado no servidor, e não o relógio do dispositivo do operador.
- O painel do protótipo já traz o destaque do dinheiro em gaveta negativo, o resultado negativo e o detalhe por forma. O que foi alinhado nesta especificação: o troco inicial deixou de somar no dinheiro em gaveta do painel, o resultado negativo ganhou o texto de atenção, e o valor esperado do fechamento passou a somar o troco inicial por função própria.
- Os textos fixos da tela são: `Atenção: o dinheiro em gaveta ficou negativo. Confira os lançamentos.`, `Atenção: o resultado do dia está negativo.`, `Não foi possível atualizar os totais.`, o botão `Tentar de novo`, `Carregando os totais do dia.` e `Nada recebido ainda`. Os valores aparecem como `R$ 55,00`, e os negativos como `-R$ 50,00`, como o protótipo. O servidor não devolve texto de tela, só valores e indicadores.
