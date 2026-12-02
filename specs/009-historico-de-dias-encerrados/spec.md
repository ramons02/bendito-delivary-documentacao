# Especificação da Funcionalidade: Histórico de dias encerrados

**Identificador da funcionalidade**: `009-historico-de-dias-encerrados`
**Ramo de trabalho**: `docs/hu-009-historico-de-dias-encerrados`
**Criada em**: 2026-12-01
**Status**: Pronta para implementação
**Entrada**: História de usuário HU-009, descrição em linguagem natural
**Fonte**: `docs/HUs/HU-009-historico-de-dias-encerrados.md`

## Visão geral

Os caixas dos dias anteriores precisam ficar guardados para conferência e para tirar dúvidas depois. Esta funcionalidade entrega o histórico completo de dias encerrados: a lista de todos os dias encerrados, do mais recente para o mais antigo, com data, horário de início e de fechamento, total de entradas, despesas, resultado do dia e a diferença do fechamento identificada como sobra, falta ou exato; o filtro por período pela data de início do dia, com atalhos para os últimos 7 dias, o mês atual e todo o histórico; e, acima da lista, os totais do período filtrado: quantidade de dias, entradas, despesas, sangrias e resultado. Cada linha leva à consulta detalhada daquele dia.

O histórico é somente leitura e pode ser consultado a qualquer momento, com o dia em andamento aberto ou não. Os valores são calculados pelo servidor, com as fórmulas do Artigo VIII da constituição, e são os mesmos do resumo do dia (HU-006) e do histórico mínimo (HU-002).

A HU-002 entregou o histórico mínimo: a rota que lista os dias encerrados com os totais de cada dia e uma tela simples. Esta especificação estende essa rota e essa tela, sem duplicá-las. A diferença do fechamento vem da conferência cega da HU-008. A consulta detalhada de um dia, com as movimentações, é da HU-010. A exportação em CSV e a impressão são da HU-011. Gráficos de evolução e comparativos estão fora do escopo.

**Fronteira entre a lista (esta HU) e o detalhe (HU-010)**: esta história entrega a lista, o filtro, os atalhos, os totais do período e a ação `Ver detalhes` de cada linha, que abre o detalhe daquele dia por cima do histórico sem desfazer o filtro, a lista nem a posição de rolagem. O conteúdo do detalhe (valores apurados, troco, esperado, contado, movimentações, itens vendidos e pedidos), a leitura que o alimenta e o fechamento da consulta com a volta ao mesmo ponto são da HU-010.

## Clarifications

### Session 2026-12-01

Decisões tomadas no modo automático, pela opção recomendada. Todas foram confirmadas pelo responsável em 02/12/2026 e estão marcadas como decididas, com a alternativa descartada registrada.

- Q: Como os atalhos "últimos 7 dias" e "mês atual" sabem a data de hoje, sem depender do relógio do dispositivo? → A: O servidor devolve, junto da lista, a data de hoje no fuso do restaurante (`hoje`), e a tela calcula os atalhos a partir dela. "Últimos 7 dias" vai de seis dias antes de hoje até hoje; "Este mês" vai do primeiro ao último dia do mês de hoje, como no protótipo. **Decidido (confirmado pelo responsável em 02/12/2026).** Alternativa descartada: usar a data do dispositivo, como o protótipo simulado, que diverge do servidor perto da meia-noite e em dispositivo com relógio errado.
- Q: O que acontece quando a data inicial é posterior à data final? → A: O filtro é aplicado como está e não encontra nenhum dia, então a tela mostra `Não há dias encerrados no período escolhido.` e os totais zerados, como o protótipo validado já faz. **Decidido (confirmado pelo responsável em 02/12/2026).** Alternativa descartada: recusar o filtro com mensagem de erro, que o protótipo não tem.
- Q: A linha do histórico continua mostrando a quantidade de lançamentos, que o critério da HU-002 exige, embora o protótipo não a mostre? → A: Sim. A linha ganha a coluna `Lançamentos`, depois de `Fechamento`, para não contrariar a HU-002. O protótipo ganhou a mesma coluna, alinhado por decisão do responsável em 01/12/2026. **Decidido (confirmado pelo responsável em 01/12/2026).** Alternativa descartada: retirar a quantidade da linha e deixá-la só no detalhe, o que contraria o critério da HU-002.
- Q: Como aparece um dia encerrado sem conferência, isto é, encerrado antes de a HU-008 existir, sem valor contado? → A: A diferença aparece como `Sem conferência`, e o dia continua na lista e nos totais do período normalmente. **Decidido (confirmado pelo responsável em 01/12/2026)**, junto da decisão da spec 008 de publicar a HU-002 e a HU-008 juntas em produção. Alternativa descartada: esconder o dia, que faria o histórico perder dias.
- Q: O horário de fechamento de um dia encerrado depois da meia-noite mostra a data? → A: Não. A coluna `Fechamento` mostra só a hora, `hh:mm`, como o protótipo validado. **Decidido (confirmado pelo responsável em 01/12/2026).** Alternativa descartada: mostrar `dd/mm hh:mm` quando a data do fechamento for diferente da data de início, que acrescentaria elemento à tela validada.
- Q: A lista é paginada? → A: Não. A lista traz todos os dias encerrados do período filtrado, porque há um único caixa e um dia encerrado por dia, cerca de 365 linhas por ano. **Decidido (confirmado pelo responsável em 02/12/2026).** Alternativa descartada: paginação, que o protótipo não tem e que obrigaria os totais a virem de outra consulta.

## Cenários de Uso e Testes (obrigatório)

### História 1: Consultar a lista de dias encerrados com os totais (Prioridade: P1)

Como responsável pelo caixa, quero ver todos os dias encerrados, do mais recente para o mais antigo, com os valores e a diferença do fechamento, e os totais de todo o histórico, para encontrar um dia e ver como ele terminou.

**Por que esta prioridade**: é o núcleo do histórico. Sem a lista não há filtro, atalho nem detalhe.

**Teste independente**: com três dias encerrados, um com sobra, um com falta e um exato, abrir o histórico e conferir a ordem, cada coluna de cada linha, a identificação da diferença e os totais de todo o histórico contra a soma feita à mão.

**Critérios de aceite**:

1. **Dado** que existem dias encerrados, **quando** acesso o histórico, **então** vejo a lista ordenada do mais recente para o mais antigo.
2. **Dado** que vejo a lista, **quando** olho uma linha, **então** vejo a data, os horários de início e de fechamento do dia, a quantidade de lançamentos, o total de entradas, as despesas, o resultado do dia e a diferença do fechamento.
3. **Dado** que um dia fechou com sobra, com falta ou batendo, **quando** olho a diferença, **então** vejo `Sobra de R$ X`, `Falta de R$ X` ou `Exato`.
4. **Dado** que ainda não há dias encerrados, **quando** acesso o histórico, **então** vejo `O histórico ainda está vazio.`.
5. **Dado** que não há filtro, **quando** olho o topo do histórico, **então** vejo `Totais de todo o histórico`, com a quantidade de dias, as entradas, as despesas, as sangrias e o resultado de todos os dias encerrados.
6. **Dado** que há um dia em andamento com lançamentos, **quando** acesso o histórico, **então** ele não aparece na lista nem nos totais, e posso consultar o histórico normalmente.
7. **Dado** que um dia teve movimentações estornadas (depende da HU-007), **quando** olho a linha e os totais, **então** os valores não incluem as estornadas, e a quantidade de lançamentos as conta.
8. **Dado** que acabei de encerrar um dia, **quando** acesso o histórico, **então** ele já aparece no topo da lista e nos totais.
9. **Dado** que acesso o histórico, **quando** a lista ainda não chegou, **então** vejo `Carregando o histórico.` e nenhum valor zerado no lugar dos totais.
10. **Dado** que não foi possível carregar o histórico, **quando** olho a tela, **então** vejo `Não foi possível carregar o histórico.` com `Tentar de novo`, sem lista e sem totais.

**Entrega**: primeiro pedido de merge, junto da Preparação e da História 2.

---

### História 2: Filtrar por período (Prioridade: P1)

Como responsável pelo caixa, quero filtrar os dias encerrados por período, pela data de início do dia, e ver os totais só desse período, para conferir uma semana ou um mês.

**Por que esta prioridade**: com o histórico crescendo, achar um dia específico e conferir um período depende do filtro. Depende da História 1.

**Teste independente**: com dias encerrados em datas diferentes, informar uma data inicial e uma final e conferir que só os dias do período aparecem e que os totais mudam para os desse período; depois limpar o filtro e conferir que tudo volta.

**Critérios de aceite**:

1. **Dado** que informo uma data inicial e uma final, **quando** filtro, **então** vejo só os dias cuja data de início está no período, com as duas datas incluídas.
2. **Dado** que o filtro não encontra nada, **quando** consulto, **então** vejo `Não há dias encerrados no período escolhido.`.
3. **Dado** que filtro um período, **quando** olho o topo do histórico, **então** vejo `Totais do período escolhido`, com os totais só dos dias daquele período.
4. **Dado** que informei só a data inicial ou só a data final, **quando** filtro, **então** vejo os dias a partir da data inicial ou até a data final.
5. **Dado** que há um filtro informado, **quando** escolho `Limpar filtro`, **então** as datas ficam em branco, a lista volta a ter todos os dias e os totais voltam a ser de todo o histórico.
6. **Dado** que um dia começou antes da meia-noite e foi encerrado depois dela, **quando** filtro pela data do encerramento, **então** ele não aparece, porque o filtro usa a data de início.
7. **Dado** que a data inicial é posterior à final, **quando** filtro, **então** vejo `Não há dias encerrados no período escolhido.` e os totais zerados.

**Entrega**: primeiro pedido de merge, junto da História 1.

---

### História 3: Usar atalhos de período (Prioridade: P2)

Como responsável pelo caixa, quero atalhos para os últimos 7 dias, o mês atual e todo o histórico, para filtrar sem digitar datas.

**Por que esta prioridade**: agiliza o uso mais comum, mas o filtro manual já resolve. Depende da História 2.

**Teste independente**: com o servidor informando a data de hoje, escolher cada atalho e conferir as datas preenchidas, a lista e os totais.

**Critérios de aceite**:

1. **Dado** que escolho `Últimos 7 dias`, **quando** ele é aplicado, **então** a data inicial é seis dias antes de hoje, a final é hoje, e a lista e os totais acompanham.
2. **Dado** que escolho `Este mês`, **quando** ele é aplicado, **então** a data inicial é o primeiro dia do mês de hoje, a final é o último dia desse mês, e a lista e os totais acompanham.
3. **Dado** que escolho `Tudo`, **quando** ele é aplicado, **então** as datas ficam em branco e vejo todo o histórico com os totais de todo o histórico.
4. **Dado** que hoje é o dia do restaurante e não o do dispositivo, **quando** escolho um atalho, **então** as datas partem da data de hoje informada pelo servidor.

**Entrega**: segundo pedido de merge.

---

### História 4: Abrir o detalhe de um dia (Prioridade: P2)

Como responsável pelo caixa, quero escolher um dia da lista e ir à consulta detalhada daquele fechamento, para entender a origem de uma diferença.

**Por que esta prioridade**: é o caminho da lista ao detalhe, mas o detalhe pertence à HU-010. Sem ela, o botão não tem destino.

**Teste independente**: com a HU-010 entregue, filtrar um período, rolar a lista, escolher `Ver detalhes` em uma linha e conferir que o detalhe daquele dia abre por cima do histórico, e que o filtro, a lista e a posição continuam lá por baixo.

**Critérios de aceite**:

1. **Dado** que escolho um dia da lista, **quando** acesso o detalhe, **então** sou levado à consulta detalhada daquele fechamento (depende da HU-010).
2. **Dado** que o detalhe está aberto, **quando** olho o histórico por baixo dele, **então** o filtro, as datas, a lista e a posição de rolagem continuam como estavam (depende da HU-010).

**Entrega**: no pedido de merge da HU-010, que executa estas tarefas por referência. Antes dela, a linha não mostra `Ver detalhes`.

---

### Casos de Borda

- Histórico vazio: `O histórico ainda está vazio.`, totais `Totais de todo o histórico` com `0` dias e `R$ 0,00`, atalhos e filtro disponíveis.
- Histórico com dias, período sem nenhum: `Não há dias encerrados no período escolhido.` e totais zerados.
- Data inicial posterior à final: mesmo comportamento do período sem dias.
- Só uma das datas informada: período aberto do outro lado.
- Dia que começou antes da meia-noite e foi encerrado depois: aparece pela data de início e mostra só a hora do fechamento.
- Dia encerrado sem nenhuma movimentação, vindo de dados antigos: aparece com valores `R$ 0,00`, sem erro.
- Dia encerrado sem conferência, sem valor contado: `Sem conferência` na diferença; continua nos totais do período.
- Dia com movimentações estornadas: valores sem as estornadas, quantidade de lançamentos com elas (depende da HU-007).
- Resultado do dia ou do período negativo: aparece como `-R$ 50,00`, sem bloquear nada.
- Dia em andamento: nunca aparece no histórico.
- Data em formato inválido enviada ao servidor (como `2026-02-30` ou `01/12/2026`): recusada com a mensagem fixa da data, sem cair no erro genérico. A tela nunca envia esse formato, e, se a recusa chegar, mostra a falha de carregamento.
- Datas enviadas vazias: tratadas como não informadas.
- Respostas fora de ordem, quando o filtro muda rápido: a tela só aplica a do pedido mais recente.
- Troca de aba: ao sair da aba de histórico o filtro é descartado, como no protótipo; ao voltar, a lista é pedida de novo, sem filtro.
- Muitos dias, de anos de uso: a lista traz todos os dias do período, e a tabela rola dentro do próprio cartão, sem rolagem horizontal da página no celular.
- Consulta feita durante um fechamento: a lista e os totais vêm do mesmo instante, com ou sem o dia que está sendo encerrado, nunca uma mistura.
- Valores próximos do máximo, em muitos dias: as somas do período não perdem precisão.

## Requisitos (obrigatório)

### Requisitos Funcionais

- **FR-001**: O histórico MUST listar todos os dias encerrados, e só eles, do encerramento mais recente para o mais antigo. Dias com o mesmo momento de encerramento seguem o maior identificador primeiro.
- **FR-002**: Cada linha MUST mostrar a data de início (`dd/mm/aaaa`), a hora de início (`hh:mm`), a hora do fechamento (`hh:mm`), a quantidade de lançamentos, o total de entradas, as despesas, o resultado do dia e a diferença do fechamento. As datas e horas são montadas por troca de texto dos valores recebidos, sem converter pelo fuso do dispositivo.
- **FR-003**: A diferença do fechamento MUST ser identificada como `Sobra de R$ X` quando positiva, `Falta de R$ X` quando negativa, com o valor absoluto, e `Exato` quando zero. Um dia encerrado sem conferência MUST mostrar `Sem conferência`.
- **FR-004**: Os valores de cada dia MUST seguir o Artigo VIII e ser iguais aos do resumo do dia (HU-006) e aos do histórico mínimo (HU-002): entradas é a soma das vendas, despesas são as saídas que não são sangria, sangrias somam as sangrias e resultado é entradas menos despesas. As movimentações estornadas MUST NOT entrar nos valores, e a quantidade de lançamentos MUST contá-las.
- **FR-005**: A diferença MUST ser o valor contado menos o valor esperado em gaveta, como gravados no fechamento pela HU-008. O histórico só lê esses valores e MUST NOT recalculá-los com outra fórmula.
- **FR-006**: O histórico MUST permitir filtrar por período pela data de início do dia, com data inicial e data final opcionais e as duas incluídas. Só a inicial é período aberto no fim; só a final, aberto no começo; nenhuma, todo o histórico.
- **FR-007**: Data inicial posterior à final MUST resultar em nenhum dia e totais zerados, sem mensagem de erro.
- **FR-008**: O histórico MUST oferecer `Limpar filtro` quando alguma data está informada, que deixa as duas em branco.
- **FR-009**: O histórico MUST oferecer os atalhos `Últimos 7 dias` (de seis dias antes de hoje até hoje), `Este mês` (do primeiro ao último dia do mês de hoje) e `Tudo` (datas em branco). Os atalhos MUST preencher as datas do filtro, e a lista e os totais MUST acompanhar. A data de hoje MUST ser a do restaurante, informada pelo servidor, e não a do dispositivo.
- **FR-010**: Acima da lista, o histórico MUST mostrar os totais do período filtrado: quantidade de dias, entradas, despesas, sangrias e resultado, iguais à soma dos valores dos dias da lista. O título é `Totais do período escolhido` quando alguma data está informada e `Totais de todo o histórico` quando nenhuma está.
- **FR-011**: A lista e os totais MUST vir do servidor em uma única leitura consistente, do mesmo instante, com os totais somados a partir dos mesmos dias da lista.
- **FR-012**: IF não há nenhum dia encerrado, THEN o histórico MUST mostrar `O histórico ainda está vazio.`. IF há dias encerrados, mas nenhum no período, THEN MUST mostrar `Não há dias encerrados no período escolhido.`. Em ambos os casos os totais aparecem zerados.
- **FR-013**: O servidor MUST recusar data inicial ou data final que não seja uma data válida no formato `AAAA-MM-DD`, com a mensagem fixa da data, verificando a inicial antes da final, sem cair no erro genérico. Data enviada vazia vale como não informada.
- **FR-014**: A leitura do histórico MUST ser somente leitura, MUST funcionar a qualquer momento, com ou sem lançamentos no dia em andamento, e MUST NOT alterar nenhum dia nem lançamento.
- **FR-015**: A tela MUST pedir a lista ao exibir a aba de histórico e a cada mudança do filtro, inclusive por atalho e por `Limpar filtro`, e MUST aplicar só a resposta do pedido mais recente.
- **FR-016**: Enquanto um pedido está em andamento, a tela MUST mostrar `Carregando o histórico.` no lugar da lista e dos totais, anunciado a leitor de tela como estado, e MUST NOT mostrar zeros nem valores de outro período.
- **FR-017**: IF a lista não puder ser obtida, THEN a tela MUST mostrar `Não foi possível carregar o histórico.` com `Tentar de novo`, sem lista e sem totais, anunciado a leitor de tela sem mover o foco. `Tentar de novo` repete o último pedido e fica desabilitado enquanto ele está em andamento. O filtro informado permanece.
- **FR-018**: Os atalhos `Últimos 7 dias` e `Este mês` MUST ficar desabilitados até a primeira resposta com a data de hoje chegar. `Tudo` e o filtro manual ficam sempre disponíveis.
- **FR-019**: Cada linha MUST oferecer `Ver detalhes`, que abre a consulta detalhada daquele dia (HU-010) por cima do histórico, sem desfazer o filtro, a lista nem a posição de rolagem. Essa ação é entregue no pedido de merge da HU-010, e antes dele a linha não a mostra.
- **FR-020**: O histórico MUST ser somente leitura na interface, sem ação de lançar, alterar, estornar, cancelar ou reabrir um dia.
- **FR-021**: A leitura do histórico MUST exigir sessão de administrador. A autenticação e o teste dessa exigência são entregues pela HU-013.
- **FR-022**: Os valores MUST aparecer em reais, no formato `R$ 55,00`, e os negativos como `-R$ 50,00`, formatados do texto decimal recebido, sem somar nem arredondar na tela.

### Entidades-Chave

- **Dia encerrado**: dia de caixa no estado encerrado (HU-002), com data e hora de início, momento do encerramento e os valores do fechamento gravados pela HU-008 (valor esperado, valor contado e diferença). Imutável.
- **Linha do histórico**: a visão de um dia encerrado, com os totais calculados dos lançamentos e a diferença do fechamento. Não é armazenada.
- **Período**: data inicial e data final opcionais, comparadas com a data de início do dia.
- **Totais do período**: quantidade de dias, entradas, despesas, sangrias e resultado dos dias do período. Não são armazenados.

## Critérios de Sucesso (obrigatório)

### Resultados Mensuráveis

- **SC-001**: Em 100% dos históricos testados, a lista traz todos os dias encerrados do período, e só eles, do mais recente para o mais antigo.
- **SC-002**: Em 100% dos períodos testados, cada total do topo é igual à soma das linhas mostradas, e cada valor de linha é igual ao do resumo do mesmo dia.
- **SC-003**: Em 100% dos dias testados, a diferença aparece com a identificação correta: sobra, falta, exato ou sem conferência.
- **SC-004**: Cada atalho preenche as datas certas a partir da data de hoje do restaurante em 100% dos casos, inclusive na virada do mês.
- **SC-005**: O responsável encontra um dia de um período conhecido em até três ações: escolher o atalho ou as datas e localizar a linha.
- **SC-006**: Em 100% das falhas de carregamento, a tela não mostra valores zerados nem de outro período.

## Assumptions

- O histórico mínimo, com a rota de listagem dos dias encerrados e a tela simples, é da HU-002. Esta história estende a mesma rota com o filtro, a data de hoje, os totais do período, o indicador de histórico vazio e a diferença do fechamento, sem tirar nenhum campo, e estende a mesma tela.
- A conferência cega, o valor esperado, o valor contado e a diferença são da HU-008, especificada em `specs/008-fechar-caixa-do-dia`, que os grava no dia encerrado nas colunas `troco_inicial`, `valor_esperado`, `valor_contado` e `diferenca` (V9). Esta história só os lê.
- A coluna que marca o estorno e a exclusão dos estornados dos totais do histórico são da HU-007, que já assume essa tarefa condicionada da HU-002. Esta história mantém essa exclusão na consulta que estende.
- A consulta detalhada é da HU-010, inclusive a leitura que a alimenta e o fechamento da consulta com a volta ao mesmo ponto. Esta história entrega o botão de cada linha e a garantia de que o histórico não perde o estado com o detalhe aberto, executados no pedido de merge da HU-010.
- A exportação em CSV da lista e a impressão são da HU-011, que usa o mesmo período filtrado. Os botões de exportar e imprimir do protótipo pertencem a ela.
- A HU-019 também cita os totais do período no histórico. Esta história os entrega, e a HU-019 os referencia, sem nova regra.
- Existe um único caixa, um único restaurante e um único perfil de usuário, o de administrador. A autenticação é entregue pela HU-013.
- Data e hora usam o fuso do restaurante configurado no servidor.
- O protótipo validado já tem a lista, o filtro, os atalhos, os totais e as mensagens desta história, e ganhou a coluna `Lançamentos` na linha, que a HU-002 exige (o protótipo foi alinhado por decisão do responsável em 01/12/2026, com teste Playwright). Divergências registradas: o protótipo usa o relógio do dispositivo nos atalhos e no formato das horas, por ser simulado; não tem `Sem conferência`, porque todo dia de exemplo tem conferência; não tem carregamento nem falha, porque lê dados locais.
- Os textos fixos da tela são: `De`, `Até`, `Limpar filtro`, `Últimos 7 dias`, `Este mês`, `Tudo`, `Totais de todo o histórico`, `Totais do período escolhido`, `Dias`, `Entradas`, `Despesas`, `Sangrias`, `Resultado`, `Dias encerrados`, as colunas `Data`, `Início`, `Fechamento`, `Lançamentos`, `Entradas`, `Despesas`, `Resultado do dia` e `Diferença do caixa`, `Ver detalhes`, `Sobra de R$ X`, `Falta de R$ X`, `Exato`, `Sem conferência`, `O histórico ainda está vazio.`, `Não há dias encerrados no período escolhido.`, `Carregando o histórico.`, `Não foi possível carregar o histórico.` e `Tentar de novo`.
