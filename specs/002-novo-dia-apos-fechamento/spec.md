# Especificação da Funcionalidade: Novo dia após o fechamento

**Identificador da funcionalidade**: `002-novo-dia-apos-fechamento`
**Ramo de trabalho**: `docs/hu-002-novo-dia-apos-fechamento`
**Criada em**: 2026-11-30
**Status**: Pronta para implementação
**Entrada**: História de usuário HU-002, descrição em linguagem natural
**Fonte**: `docs/HUs/HU-002-novo-dia-apos-fechamento.md`

## Visão geral

O caixa do Bendito Fogão não tem abertura, mas tem encerramento. Quando o responsável fecha o dia, o dia encerrado precisa sair de cena sem perder nada e um novo dia precisa estar pronto para uso imediato. Esta funcionalidade garante essa transição automática: o dia encerrado fica arquivado no histórico, imutável e sem aceitar novos lançamentos, e um novo dia em andamento nasce vazio, com os totais zerados e os formulários disponíveis, sem nenhuma etapa extra para o operador.

O cálculo e a conferência do fechamento, com a contagem cega e a quebra de caixa, pertencem à HU-008. A listagem e a consulta detalhada do histórico pertencem à HU-009 e à HU-010. Esta especificação começa no instante em que o fechamento é concluído com sucesso e termina na garantia de que o dia seguinte já está pronto e que o dia encerrado não muda mais.

## Clarifications

### Session 2026-11-30

- Q: Quando o fechamento acontece à noite, perto da meia-noite, qual deve ser o início do novo dia? → A: A data e a hora exatas do momento do fechamento, mantendo sempre um dia em andamento e seguindo o comportamento já existente no protótipo. Se o fechamento ocorrer antes da meia-noite, o novo dia passa a ser um dia iniciado em data anterior a partir da meia-noite, e o aviso da HU-001 se aplica, sem bloquear lançamentos.

### Session 2026-11-30 (análise de consistência)

- Q: Como o sistema evita que uma tela com o dia antigo encerre o dia novo, já com movimentação? → A: O pedido de fechamento informa o dia que a tela está exibindo. Se esse dia não for o dia em andamento, o fechamento é recusado como dia já encerrado e nada muda.
- Q: O histórico deste momento mostra as movimentações do dia encerrado? → A: Mostra os valores do fechamento e a quantidade de lançamentos. A listagem das movimentações do dia encerrado pertence à consulta detalhada da HU-010.
- Q: Um dia em que todas as movimentações foram estornadas pode ser fechado? → A: Sim. A movimentação estornada continua registrada e visível, então o dia não está vazio. Só é recusado o dia sem nenhuma movimentação registrada.

## Cenários de Uso e Testes (obrigatório)

### História 1: Continuar lançando em um dia novo logo após o fechamento (Prioridade: P1)

Como responsável pelo caixa, quero que, ao encerrar o caixa, um novo dia já esteja pronto e vazio, para continuar lançando sem nenhuma etapa extra.

**Por que esta prioridade**: é o núcleo da funcionalidade. Sem a criação automática do novo dia, o operador fica sem onde lançar depois do fechamento e a operação para.

**Teste independente**: fechar um dia com lançamentos, conferir que a tela de vendas volta com um dia novo, com totais zerados e formulários disponíveis, e registrar uma venda nesse novo dia.

**Critérios de aceite**:

1. **Dado** que encerrei o caixa do dia, **quando** volto à tela de vendas, **então** vejo um dia novo, com totais zerados e formulários de venda e de saída disponíveis.
2. **Dado** que encerrei o caixa do dia, **quando** confiro o dia em andamento, **então** existe exatamente um dia em andamento e o dia encerrado não está mais em andamento.
3. **Dado** que o novo dia foi criado, **quando** fecho e reabro o sistema ou recarrego a página, **então** o novo dia continua em andamento, vazio e com os totais zerados.
4. **Dado** que o novo dia está em andamento, **quando** registro uma venda ou uma saída, **então** o lançamento é aceito normalmente.

---

### História 2: Proteger o dia encerrado contra qualquer escrita (Prioridade: P2)

Como responsável pelo caixa, quero que o dia encerrado não aceite mais escrita, para que os valores do fechamento não mudem depois de conferidos.

**Por que esta prioridade**: o fechamento é a conferência do dia. Se um lançamento, estorno ou cancelamento entrar depois, os valores conferidos deixam de valer e o caixa perde a confiança.

**Teste independente**: encerrar um dia, tentar lançar, estornar ou cancelar nele e conferir que o sistema recusa a operação e informa que o dia está encerrado.

**Critérios de aceite**:

1. **Dado** que o dia foi encerrado, **quando** tento lançar uma venda ou uma saída nele, **então** o sistema recusa o lançamento e informa que o dia está encerrado.
2. **Dado** que o dia foi encerrado, **quando** procuro uma forma de lançar nele, **então** ela não existe.
3. **Dado** que deixei uma tela aberta antes do fechamento, **quando** tento lançar por ela depois do fechamento, **então** o lançamento é recusado e a tela passa a mostrar o dia em andamento atual.
4. **Dado** que o dia foi encerrado, **quando** tento estornar ou cancelar um lançamento dele, **então** o sistema recusa a operação e os valores do fechamento não mudam.

---

### História 3: Consultar o dia encerrado no histórico (Prioridade: P3)

Como responsável pelo caixa, quero que o dia encerrado fique disponível no histórico logo após o fechamento, com seus valores, para consultar a qualquer momento. As movimentações do dia encerrado são consultadas no detalhe da HU-010.

**Por que esta prioridade**: o histórico é a memória do caixa. O dia encerrado precisa estar lá imediatamente, com os valores do momento do fechamento, para conferências e para a operação não depender de anotações externas.

**Teste independente**: encerrar um dia com movimentações, abrir o histórico e conferir que o dia aparece com os valores e a quantidade de lançamentos do fechamento, e que esses valores não mudam em consultas posteriores.

**Critérios de aceite**:

1. **Dado** que encerrei o caixa do dia, **quando** abro o histórico, **então** o dia encerrado aparece com seus valores e a quantidade de lançamentos.
2. **Dado** que consultei o dia encerrado, **quando** comparo os valores com os do momento do fechamento, **então** eles não mudaram.
3. **Dado** que o dia foi encerrado em uma data anterior, **quando** abro o histórico, **então** ele continua disponível e inalterado.

---

### Casos de Borda

- Fechamento exatamente na virada da meia-noite: o novo dia começa com a data e a hora locais do momento do fechamento, e o dia encerrado mantém a data de início que tinha.
- Fechamento pouco antes da meia-noite: o novo dia começa com a data do fechamento. A partir da meia-noite ele passa a ser um dia iniciado em data anterior e o aviso de fechamento da HU-001 se aplica, sem bloquear lançamentos.
- Falha no meio do fechamento: o dia continua em andamento e nenhum dia novo é criado, sem estado pela metade.
- Duas tentativas de fechamento simultâneas a partir de abas diferentes: apenas uma conclui e gera o novo dia; a outra é recusada por o dia já estar encerrado.
- Aba com o dia antigo tentando fechar depois que o novo dia já recebeu lançamentos: o fechamento é recusado como dia já encerrado, o novo dia não é encerrado e a tela passa a mostrar o dia em andamento atual.
- Dia cujas movimentações foram todas estornadas: pode ser fechado, porque as movimentações continuam registradas.
- Aba aberta antes do fechamento tentando lançar depois dele: o lançamento é recusado e a tela passa a mostrar o dia em andamento atual.
- Tentativa de estornar ou cancelar um lançamento de dia encerrado: a operação é recusada e os valores do fechamento continuam iguais.
- Pedido de fechamento ou de lançamento com um dia que não existe ou com um identificador que não é um número válido: o sistema responde que o dia não foi encontrado, com mensagem fixa, e nada muda.
- Fechar e reabrir o sistema logo após o fechamento: o dia encerrado continua no histórico e o novo dia continua em andamento, vazio.
- Vários fechamentos em sequência: cada um encerra o dia em andamento e cria outro, mantendo sempre um único dia em andamento.
- Histórico sem nenhum dia encerrado: a tela do histórico informa que ainda não há dias encerrados, sem erro.
- Dia encerrado sem nenhuma movimentação, vindo de dados antigos: o histórico o exibe assim mesmo, sem erro de cálculo.
- Dia encerrado aberto em uma tela de detalhe: os dados aparecem somente para leitura, sem ação de lançar, alterar ou reabrir.

## Requisitos (obrigatório)

### Requisitos Funcionais

- **FR-001**: WHEN o fechamento de um dia é concluído com sucesso, o sistema MUST marcar o dia como encerrado, registrar o momento do encerramento e retirá-lo do estado em andamento.
- **FR-002**: Na mesma operação do fechamento, o sistema MUST criar um novo dia em andamento, vazio e com os totais zerados, de forma atômica: ou o dia é encerrado e o novo dia é criado, ou nada muda.
- **FR-003**: O novo dia MUST ter data e hora de início iguais ao momento local do restaurante em que o fechamento foi concluído.
- **FR-004**: O sistema MUST manter no máximo um dia em andamento por vez, em qualquer momento da transição.
- **FR-005**: O dia encerrado MUST recusar qualquer lançamento novo, informando que o dia está encerrado.
- **FR-006**: O dia encerrado MUST permanecer inalterado: valores, movimentações e momento do encerramento não mudam depois do fechamento.
- **FR-007**: O dia encerrado MUST ficar disponível no histórico imediatamente após o fechamento, com seus valores e a quantidade de lançamentos. A consulta das movimentações do dia encerrado é entregue pela HU-010.
- **FR-008**: Após o fechamento, a tela de vendas MUST apresentar o novo dia em andamento com os totais zerados e os formulários de venda e de saída disponíveis, sem etapa adicional para o operador.
- **FR-009**: O novo dia e o dia encerrado MUST persistir quando o usuário fechar e reabrir o sistema ou recarregar a página.
- **FR-010**: IF um lançamento for tentado em um dia encerrado por uma tela aberta antes do fechamento, THEN o sistema MUST recusar o lançamento e a tela MUST passar a mostrar o dia em andamento atual.
- **FR-011**: O sistema MUST recusar qualquer escrita em um dia encerrado, inclusive estorno ou cancelamento de lançamento, para que os valores do fechamento não mudem.
- **FR-012**: O sistema MUST recusar o fechamento de um dia em andamento sem nenhuma movimentação registrada, mantendo o dia em andamento. A movimentação estornada conta como registrada.
- **FR-013**: O pedido de fechamento e o pedido de criação de lançamento MUST identificar o dia que a tela exibe. IF esse dia não for o dia em andamento, THEN o sistema MUST recusar o pedido como dia já encerrado, sem encerrar nenhum outro dia e sem gravar o lançamento no dia novo.
- **FR-014**: As recusas desta funcionalidade MUST ter mensagem fixa e documentada no contrato, para que a tela reconheça a recusa por dia encerrado e recarregue o dia atual, sem depender de interpretar texto livre.
- **FR-015**: A quantidade de lançamentos de um dia MUST contar todos os lançamentos registrados, inclusive os estornados.
- **FR-016**: IF o dia informado em qualquer pedido que receba o identificador do dia não existir ou o identificador não for um número válido, THEN o sistema MUST responder `404` com o código de erro `DIA_NAO_ENCONTRADO` e a mensagem fixa `Dia não encontrado.`, em vez do erro genérico `500`. O identificador do dia chega como texto decimal e é interpretado pelo serviço.
- **FR-017**: As verificações do fechamento MUST seguir a ordem: campo `diaId` informado (`DIA_ID_OBRIGATORIO`), existência do dia (`DIA_NAO_ENCONTRADO`), se é o dia em andamento (`DIA_JA_ENCERRADO`) e dia sem movimentações (`DIA_SEM_MOVIMENTACOES`). A HU-008 acrescenta os campos da conferência (`valorContado`, `trocoInicial` e `valorEsperado`) logo depois do `diaId` e a conferência atualizada no fim, sem mudar a ordem relativa destas.
- **FR-018**: Os totais de entradas, despesas, sangrias e resultado do histórico MUST excluir os lançamentos estornados quando a coluna de estorno do lançamento existir. Essa coluna (`estornado_em`) é entregue pela HU-007, especificada em `specs/007-listar-e-estornar-movimentacoes` (migration V8); antes dela nenhum lançamento está estornado.

### Entidades-Chave

- **Dia de caixa**: representa o período operacional do caixa. Tem data e hora de início, estado (em andamento ou encerrado) e, quando encerrado, o momento do encerramento. Existe no máximo um dia em andamento por vez. O dia encerrado é imutável.
- **Lançamento**: representa uma venda ou uma saída pertencente a um dia de caixa. Depois que o dia é encerrado, nenhum lançamento novo pode ser associado a ele. O detalhamento de como uma venda ou uma saída é criada pertence às histórias próprias.
- **Histórico**: é a visão dos dias encerrados, com seus valores, consultável a qualquer momento. As movimentações de cada dia são consultadas no detalhe da HU-010. Não é um armazenamento separado: o histórico lê os dias que estão no estado encerrado.

## Critérios de Sucesso (obrigatório)

### Resultados Mensuráveis

- **SC-001**: 100% dos fechamentos concluídos resultam em exatamente um novo dia em andamento e nenhum dia anterior em andamento.
- **SC-002**: Em 100% dos fechamentos, o novo dia aparece com os totais zerados e os formulários de venda e de saída disponíveis, sem nenhuma ação adicional do operador.
- **SC-003**: 100% das tentativas de lançamento em dia encerrado são recusadas, sem nenhum lançamento gravado.
- **SC-004**: 100% dos dias encerrados ficam consultáveis no histórico imediatamente após o fechamento, com valores iguais aos do momento do fechamento.
- **SC-007**: Zero fechamentos encerram um dia diferente do que a tela exibia.
- **SC-005**: Zero fechamentos concluídos deixam o sistema sem um dia em andamento.
- **SC-006**: Zero lançamentos são gravados em dia encerrado, mesmo com telas abertas antes do fechamento.

## Assumptions

- O ato de fechar o caixa, com a conferência cega e o cálculo da quebra, pertence à HU-008. Esta história começa quando o fechamento é concluído com sucesso.
- A listagem e a consulta detalhada do histórico pertencem à HU-009 e à HU-010. Esta história garante que o dia encerrado fica disponível, completo e inalterado.
- A recusa de fechar um dia sem movimentações é uma guarda desta história, aplicada na mesma operação do fechamento, conforme a constituição. A conferência cega da HU-008 usa a mesma operação e acrescenta os campos financeiros.
- O novo dia começa sem nenhum valor transportado: sem troco inicial, sem saldo e sem movimentações. A numeração dos pedidos recomeça em 1 no novo dia, conforme a constituição, e é aplicada pela história de pedidos.
- Data e hora usam o fuso do restaurante configurado no servidor, e não o relógio do dispositivo do operador.
- Existe um único caixa, um único restaurante e um único perfil de usuário, o de administrador.
- O histórico lê os dias encerrados existentes e não mantém uma cópia separada dos dados.
- A autenticação e a sessão do administrador são entregues pela HU-013. Esta história registra a dependência da proteção das rotas, sem deixar de executar a transição do dia. A resposta `401` do contrato é coberta por teste na HU-013 e fica fora desta entrega.
- A recusa de escrita em dia encerrado (História 2) vale para as rotas de lançamento, estorno e cancelamento à medida que as HU-003, HU-005, HU-007 e HU-017 forem entregues. Até lá, a guarda e os testes dela são validados com lançamentos de teste do próprio módulo.
- Dependência da HU-007: a coluna de estorno do lançamento (`estornado_em`, nula quando não estornado) é entregue pela HU-007, especificada em `specs/007-listar-e-estornar-movimentacoes` (migration V8). Esta história registra isso como dependência explícita. O cálculo dos totais do histórico exclui os lançamentos estornados quando a coluna existir, e a regra de que a movimentação estornada conta como registrada continua valendo. Os testes que dependem do estorno ficam condicionados à HU-007 nas tarefas.
- Os identificadores do dia e do lançamento são números inteiros (`Long`, `BIGSERIAL`). O `DiaModel` e o `LancamentoModel` estendem o `BaseModel` do `core/`; nenhum dia nem lançamento é removido, então o campo `ativo` fica sempre verdadeiro.
