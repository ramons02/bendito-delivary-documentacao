# Especificação da Funcionalidade: Vendas do dia sem abertura de caixa

**Identificador da funcionalidade**: `001-vendas-do-dia-sem-abertura`
**Ramo de trabalho**: `docs/hu-001-spec`
**Criada em**: 2026-11-30
**Status**: Pronta para implementação
**Entrada**: História de usuário HU-001, descrição em linguagem natural
**Fonte**: `docs/HUs/HU-001-vendas-do-dia-sem-abertura.md`

## Visão geral

O sistema de caixa da marmitaria não tem etapa de abertura. O dia está sempre em andamento e já aceita lançamentos, porque a operação é manual e corrida. Esta funcionalidade garante que o operador consiga registrar vendas e saídas assim que abre o sistema, que o dia em andamento seja identificado na tela e que os lançamentos sobrevivam ao fechar e reabrir o sistema. O fechamento do caixa e o início de um novo dia são tratados em histórias próprias e ficam fora desta especificação.

## Clarifications

### Session 2026-11-30

- Q: Quando o dia em andamento deve ser criado e ter o horário de início registrado? → A: No primeiro acesso ao sistema, quando ainda não existe um dia em andamento, mesmo sem nenhum lançamento.
- Q: Quando o dia em andamento começou em uma data anterior, o que o topo da tela deve mostrar como referência do dia? → A: A data real de início do dia. Se começou hoje, aparece como vendas de hoje; se começou antes, mostra a data anterior junto do aviso para fechar o caixa.

## Cenários de Uso e Testes (obrigatório)

### História 1: Lançar vendas já na abertura do sistema (Prioridade: P1)

Como responsável pelo caixa, quero abrir o sistema e já poder lançar as vendas do dia, para registrar sem etapas extras durante o movimento.

**Por que esta prioridade**: é o núcleo da funcionalidade. Sem isso, o operador perde tempo com uma abertura que a operação manual não tem e o caixa fica sem os lançamentos do dia.

**Teste independente**: pode ser testado abrindo o sistema sem nenhum dia fechado ou aberto, verificando que os formulários de venda e saída já estão disponíveis, lançando um item, fechando e reabrindo o sistema e conferindo que o lançamento continua lá.

**Critérios de aceite**:

1. **Dado** que acesso o sistema, **quando** a tela do dia carrega, **então** os formulários de venda e saída já estão disponíveis, sem nenhuma etapa prévia.
2. **Dado** que já lancei vendas, **quando** fecho e reabro o sistema, **então** o dia continua com os mesmos lançamentos.
3. **Dado** que não há lançamentos, **quando** olho o painel e a listagem, **então** os totais estão zerados e a listagem informa que ainda não houve lançamentos.

---

### História 2: Reconhecer o dia em andamento no topo da tela (Prioridade: P2)

Como responsável pelo caixa, quero ver no topo da tela a data e o horário de início do dia em andamento, para ter certeza de que estou lançando no dia certo.

**Por que esta prioridade**: o dia pode atravessar a meia-noite, então o operador precisa de uma referência clara de data e horário para não lançar no dia errado.

**Teste independente**: pode ser testado acessando o sistema e conferindo a data exibida e o horário de início do dia, recarregando a página e verificando que o horário de início não muda.

**Critérios de aceite**:

1. **Dado** que o dia em andamento começou hoje, **quando** olho o topo da tela, **então** vejo que se trata das vendas de hoje e desde que horário o dia está em andamento.
2. **Dado** que o dia em andamento começou em uma data anterior, **quando** olho o topo da tela, **então** vejo a data real de início do dia e o horário desde quando ele está em andamento.
3. **Dado** que o dia já estava em andamento, **quando** acesso novamente, **então** o horário de início exibido é o mesmo da primeira criação do dia.

---

### História 3: Aviso de dia iniciado em data anterior (Prioridade: P3)

Como responsável pelo caixa, quero ser avisado quando o dia em andamento começou em uma data anterior, para lembrar de fechar o caixa do dia, sem que o aviso atrapalhe os lançamentos.

**Por que esta prioridade**: o dia vale até o fechamento mesmo passando da meia-noite, e um dia esquecido distorce os totais. O aviso lembra o operador sem bloquear a operação.

**Teste independente**: pode ser testado com um dia em andamento cuja data de início seja anterior à data de hoje, verificando o aviso com a data de início e confirmando que uma venda ainda pode ser lançada.

**Critérios de aceite**:

1. **Dado** que o dia em andamento começou em uma data anterior à de hoje, **quando** olho o painel, **então** vejo um aviso informando a data de início e pedindo para fechar o caixa do dia.
2. **Dado** que o aviso de dia anterior está visível, **quando** lanço uma venda ou uma saída, **então** o lançamento é aceito normalmente, sem bloqueio.

---

### Casos de Borda

- Acesso depois da meia-noite com o dia iniciado na data anterior: o mesmo dia continua em andamento e o aviso de fechamento aparece.
- Primeiro acesso sem nenhum lançamento: os totais aparecem zerados e a listagem informa que ainda não houve lançamentos.
- Fechar e reabrir o sistema ou recarregar a página: os lançamentos e o horário de início do dia são mantidos.
- Dia sem nenhum lançamento: o painel não gera valores negativos nem mensagem de erro.
- Acessos repetidos ao sistema: o horário de início do dia é registrado uma única vez e não muda a cada acesso.
- Aviso de dia anterior visível: nenhuma venda ou saída deixa de ser lançada por causa do aviso.

## Requisitos (obrigatório)

### Requisitos Funcionais

- **FR-001**: O sistema MUST manter sempre um dia em andamento, sem etapa de abertura de caixa.
- **FR-002**: O sistema MUST permitir lançar venda e saída assim que a tela do dia carrega, sem nenhuma etapa prévia.
- **FR-003**: O sistema MUST criar o dia em andamento e registrar a data e o horário de início no primeiro acesso, quando ainda não existir um dia em andamento, mesmo sem nenhum lançamento, sem alterá-los em acessos posteriores.
- **FR-004**: O sistema MUST manter os lançamentos e a data e o horário de início do dia de forma durável quando o usuário fecha e reabre o sistema.
- **FR-005**: O sistema MUST manter o mesmo dia em andamento até o fechamento, mesmo que o relógio passe da meia-noite.
- **FR-006**: O sistema MUST exibir no topo da tela a data e o horário de início reais do dia em andamento. Quando o dia começou hoje, a tela MUST indicar que se trata das vendas de hoje. Quando começou em data anterior, a tela MUST mostrar essa data anterior no topo, junto do aviso de fechamento.
- **FR-007**: IF a data de início do dia em andamento for anterior à data de hoje no fuso do restaurante, THEN o sistema MUST exibir um aviso com a data de início e pedir para fechar o caixa do dia.
- **FR-008**: O aviso de dia anterior MUST NOT bloquear o lançamento de vendas ou de saídas.
- **FR-009**: WHEN não houver lançamentos no dia, o sistema MUST exibir os totais zerados e informar na listagem que ainda não houve lançamentos.

### Entidades-Chave

- **Dia em andamento**: representa o período operacional aberto do caixa. Tem identificador numérico, data de início, horário de início, a coleção de lançamentos do dia e o estado em andamento. Existe no máximo um dia em andamento por vez. O encerramento não faz parte desta história.
- **Lançamento**: representa uma venda ou uma saída pertencente ao dia em andamento. Tem identificador numérico, tipo, valor e momento do registro. O detalhamento de como uma venda ou saída é criada pertence a histórias próprias; aqui interessa que o dia receba esses lançamentos e os preserve.

## Critérios de Sucesso (obrigatório)

### Resultados Mensuráveis

- **SC-001**: Um operador consegue iniciar o registro de uma venda assim que a tela carrega, sem nenhum passo de abertura, em 100% dos acessos.
- **SC-002**: 100% dos lançamentos feitos no dia permanecem visíveis depois de fechar e reabrir o sistema.
- **SC-003**: O aviso de dia iniciado em data anterior aparece em 100% dos casos em que a data de início do dia for anterior à data de hoje.
- **SC-004**: O aviso de dia anterior não impede nenhum lançamento, com zero lançamentos bloqueados por causa do aviso.
- **SC-005**: Em um dia sem lançamentos, o painel mostra todos os totais zerados e a listagem exibe a mensagem de vazio em 100% dos acessos.
- **SC-006**: A data e o horário de início do dia exibidos no topo coincidem com o momento em que o dia foi criado e não mudam entre acessos.

## Suposições

- Existe um único perfil de usuário, o de administrador, e um único caixa, portanto existe um único dia em andamento por vez.
- A data de início do dia é determinada pela data e hora local do restaurante no momento em que o dia é criado.
- O dia em andamento é criado automaticamente no primeiro acesso, quando ainda não existe nenhum dia em andamento, mesmo que não haja lançamento.
- A comparação com a data de hoje é feita pelo servidor com a data local do restaurante, e não com o relógio do dispositivo do operador.
- A autenticação e a sessão do administrador são entregues pela HU-013. Esta história registra a dependência da proteção da rota, sem deixar de criar e ler o dia em andamento.
- O fechamento do dia e a criação automática do dia seguinte são tratados em histórias próprias, HU-002 e HU-008, e não fazem parte desta especificação.
- O detalhamento de como uma venda ou uma saída é registrado pertence às histórias HU-003 e HU-005. Aqui interessa apenas que o dia já aceite esses lançamentos e os preserve.
- O painel de totais e a listagem de movimentações têm regras próprias nas histórias HU-006 e HU-007. Esta história garante apenas o estado vazio, com totais zerados e mensagem de que ainda não houve lançamentos.
