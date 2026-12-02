# Especificação da Funcionalidade: Registrar venda

**Identificador da funcionalidade**: `003-registrar-venda`
**Ramo de trabalho**: `docs/hu-003-registrar-venda`
**Criada em**: 2026-11-30
**Status**: Pronta para implementação
**Entrada**: História de usuário HU-003, descrição em linguagem natural
**Fonte**: `docs/HUs/HU-003-registrar-venda.md`

## Visão geral

As vendas do Bendito Fogão chegam por canais diferentes e são pagas de formas diferentes, e o registro é feito no meio do movimento. Esta funcionalidade permite ao responsável pelo caixa registrar uma venda com valor, canal de venda e forma de pagamento, com uma descrição opcional, no dia em andamento. O sistema grava o horário sozinho, recusa o que estiver incompleto ou inválido dizendo qual campo falta, e deixa o formulário pronto para a próxima venda sem recarregar a tela.

O cálculo de troco pertence à HU-004. A listagem e o estorno das movimentações pertencem à HU-007, o painel de resumo do dia pertence à HU-006 e o pedido que lança uma venda automática pertence à HU-015. Esta especificação começa quando o responsável confirma o formulário de venda e termina com a venda gravada no dia em andamento, classificada de modo que o painel possa separar dinheiro em gaveta de recebimentos digitais.

## Clarifications

### Session 2026-11-30

- Q: Qual é o valor máximo aceito para uma venda? → A: R$ 99.999,99, com duas casas decimais. Nenhuma venda de marmitaria chega perto disso, então o teto só barra erro de digitação, como um valor com zeros a mais. O valor mínimo é R$ 0,01.
- Q: Qual é o tamanho máximo da descrição? → A: 80 caracteres, o mesmo limite do campo no protótipo. A descrição é opcional, e um texto só com espaços vale como descrição ausente.
- Q: Quando mais de um campo está errado, a recusa do servidor lista todos? → A: Não. A recusa do servidor informa o primeiro campo com problema, na ordem tipo, valor, canal, forma de pagamento, descrição (a HU-004 acrescenta o valor recebido entre a forma de pagamento e a descrição, e a HU-005 acrescenta categoria e origem do recurso entre o valor recebido e a descrição). A tela valida todos os campos antes de enviar e mostra todos os que faltam de uma vez. A validação do servidor é a rede de proteção.
- Q: O que acontece quando o valor chega em um formato que não é número? → A: A venda é recusada com o campo valor indicado, como qualquer outro valor inválido, e nunca com uma falha genérica. A forma técnica de garantir isso fica no plano e no contrato.
- Q: O registro da venda é exclusivo de venda? → A: Não. O registro de lançamentos do dia é combinado com a HU-002 e comporta venda e saída. Nesta história só a venda é aceita, e a saída entra pela HU-005 sem mudar a rota nem os campos da venda.
- Q: O servidor protege contra o envio duplicado da mesma venda? → A: Não. Duas vendas iguais podem ser legítimas. A proteção fica na tela, que desabilita a confirmação enquanto o envio está em andamento.

## Cenários de Uso e Testes (obrigatório)

### História 1: Registrar uma venda no dia em andamento (Prioridade: P1)

Como responsável pelo caixa, quero registrar uma venda com valor, canal de venda e forma de pagamento, para saber quanto entrou, por onde e como foi pago.

**Por que esta prioridade**: é o núcleo do caixa. Sem venda registrada não há entrada, painel nem fechamento.

**Teste independente**: com um dia em andamento, preencher valor, canal e forma de pagamento, confirmar, e conferir que a venda foi gravada no dia, com o horário do momento, e que ela aparece na listagem e nos totais.

**Critérios de aceite**:

1. **Dado** que estou na tela de vendas do dia, **quando** preencho valor, canal e forma de pagamento e confirmo, **então** a venda é gravada no dia em andamento com horário automático e aparece no topo da listagem de movimentações, e os totais do painel são atualizados na hora.
2. **Dado** que a venda foi paga em dinheiro, **quando** confirmo, **então** ela conta no dinheiro em gaveta pelo valor da venda. A HU-004 acrescenta que, em dinheiro, a confirmação exige também o valor recebido.
3. **Dado** que a venda foi paga em PIX, cartão de crédito, cartão de débito, voucher ou pago online, **quando** confirmo, **então** ela conta nos recebimentos digitais e não no dinheiro em gaveta.
4. **Dado** que preenchi também a descrição, **quando** confirmo, **então** a descrição fica guardada com a venda. **Dado** que não preenchi, **então** a venda é aceita sem descrição.
5. **Dado** que registrei uma venda, **quando** fecho e reabro o sistema ou recarrego a página, **então** a venda continua no dia.

---

### História 2: Recusar venda incompleta, inválida ou fora do dia em andamento (Prioridade: P2)

Como responsável pelo caixa, quero que o sistema recuse a venda com dados faltando ou inválidos e me diga o que corrigir, para não gravar valores errados no caixa.

**Por que esta prioridade**: o caixa só é confiável se o que entra for válido. É a proteção que acompanha o registro.

**Teste independente**: tentar confirmar sem canal, sem forma de pagamento, com valor zero e com valor inválido, e conferir que cada tentativa é recusada com o campo indicado e que nada é gravado.

**Critérios de aceite**:

1. **Dado** que não escolhi canal ou forma de pagamento, **quando** tento confirmar, **então** vejo qual campo falta e a venda não é registrada.
2. **Dado** que informei valor zero, negativo ou inválido, **quando** tento confirmar, **então** vejo uma mensagem de valor inválido e a venda não é registrada.
3. **Dado** que informei um valor acima do limite ou com mais de duas casas decimais, **quando** tento confirmar, **então** a venda é recusada com o campo valor indicado.
4. **Dado** que deixei a tela aberta antes do fechamento do caixa, **quando** tento registrar a venda por ela, **então** a venda é recusada, nada é gravado no dia novo e a tela passa a mostrar o dia em andamento atual, com o que digitei ainda no formulário para eu confirmar de novo no dia novo.
5. **Dado** que a venda foi recusada, **quando** olho o formulário, **então** o que eu digitei continua preenchido para eu corrigir.

---

### História 3: Lançar a próxima venda sem recarregar a tela (Prioridade: P3)

Como responsável pelo caixa, quero que o formulário volte limpo depois de uma venda registrada, para lançar a próxima na hora.

**Por que esta prioridade**: o movimento é corrido e cada etapa a mais custa atendimento. Depende da História 1, mas é um ganho de velocidade, não de correção.

**Teste independente**: registrar uma venda e conferir que o formulário está limpo e pronto, e registrar uma segunda venda em seguida sem recarregar a página.

**Critérios de aceite**:

1. **Dado** que registrei uma venda, **quando** o registro termina com sucesso, **então** o formulário é limpo e estou pronto para lançar a próxima sem recarregar a tela.
2. **Dado** que estou com o envio em andamento, **quando** toco de novo em confirmar, **então** o segundo toque é ignorado e só uma venda é registrada.

---

### Casos de Borda

- Valor com vírgula ou com ponto digitado na tela: a tela aceita os dois como separador e envia ao servidor o texto decimal com ponto.
- Valor com mais de duas casas decimais, como 10,555: é recusado, sem arredondar em silêncio.
- Valor exatamente R$ 0,01 e exatamente R$ 99.999,99: são aceitos.
- Valor R$ 100.000,00 ou maior: é recusado.
- Descrição com 80 caracteres: aceita. Com 81: recusada com o campo descrição indicado.
- Descrição só com espaços: a venda é aceita e a descrição fica ausente.
- Canal ou forma de pagamento com um nome que não existe na lista: recusado com o campo indicado.
- Dia informado que não existe: a venda é recusada como dia não encontrado.
- Dia informado que já foi encerrado, ou que não é mais o dia em andamento: recusada como dia encerrado, sem gravar nada.
- Fechamento do caixa e registro de venda ao mesmo tempo: ou a venda entra antes do fechamento e conta nos valores do dia, ou entra depois e é recusada.
- Falha ao gravar: a venda não fica pela metade, e o formulário mantém o que foi digitado.
- Duas vendas iguais, uma depois da outra: as duas são gravadas, porque podem ser legítimas.
- Corpo da requisição com tipo diferente de venda: recusado com o campo tipo indicado.
- Registro por um dia iniciado em data anterior à de hoje: aceito normalmente, porque o aviso da HU-001 não bloqueia lançamentos.

## Requisitos (obrigatório)

### Requisitos Funcionais

- **FR-001**: O sistema MUST registrar uma venda no dia em andamento a partir de valor, canal de venda e forma de pagamento, com descrição opcional.
- **FR-002**: O canal de venda MUST ser um destes: WhatsApp/Balcão, Telefone, iFood, App Próprio, Rappi/Outros.
- **FR-003**: A forma de pagamento MUST ser uma destas: Dinheiro, PIX, Cartão de Crédito, Cartão de Débito, Voucher/VR, Pago Online no App.
- **FR-004**: O valor da venda MUST ser maior que zero, ter no máximo duas casas decimais e não passar de R$ 99.999,99.
- **FR-005**: O horário da venda MUST ser registrado automaticamente pelo servidor, no fuso do restaurante, e MUST NOT ser enviado pela tela.
- **FR-006**: A descrição MUST ser opcional, ter no máximo 80 caracteres, e um texto só com espaços MUST valer como descrição ausente.
- **FR-007**: A venda em dinheiro MUST ser distinguível das demais formas de pagamento, para que o painel some o dinheiro em gaveta e os recebimentos digitais conforme o Artigo VIII. Esta história guarda os dados para isso, e o cálculo dos totais pertence à HU-006.
- **FR-008**: O pedido de registro MUST identificar o dia que a tela exibe. IF esse dia não existir, THEN o sistema MUST recusar como dia não encontrado. IF esse dia estiver encerrado ou não for mais o dia em andamento, THEN o sistema MUST recusar como dia encerrado, sem gravar a venda, conforme a guarda da HU-002.
- **FR-009**: A verificação do estado do dia e a gravação da venda MUST acontecer na mesma transação, para não existir janela entre a validação e a gravação.
- **FR-010**: IF algum campo estiver faltando ou inválido, THEN o sistema MUST recusar a venda informando qual campo precisa de correção e MUST NOT gravar nada.
- **FR-011**: A venda gravada MUST persistir entre sessões e MUST permanecer associada ao dia em que foi registrada. Esta história não oferece rota de alteração nem de exclusão da venda.
- **FR-012**: A tela MUST validar todos os campos antes de enviar e mostrar de uma vez todos os que faltam ou estão inválidos.
- **FR-013**: Depois de uma venda registrada com sucesso, a tela MUST limpar o formulário e atualizar a listagem e os totais do dia. Depois de uma recusa, a tela MUST manter o que foi digitado.
- **FR-014**: Enquanto um envio está em andamento, a tela MUST ignorar novos toques em confirmar.
- **FR-015**: Toda venda registrada por esta rota MUST ter origem manual. O modelo MUST permitir uma origem de pedido no futuro, sem que esta história a implemente.
- **FR-016**: As recusas MUST ter mensagem fixa e documentada no contrato, como na HU-002, para que a tela reconheça a recusa por dia encerrado e recarregue o dia atual.
- **FR-017**: O registro MUST exigir sessão de administrador. A autenticação e o teste dessa exigência são entregues pela HU-013.

### Entidades-Chave

- **Venda**: um lançamento do tipo venda de um dia de caixa. Tem valor, canal de venda, forma de pagamento, descrição opcional, origem e o momento do registro. Pertence a exatamente um dia e é gravada no dia em andamento.
- **Canal de venda**: um dos cinco canais fixos do Artigo II. Indica por onde a venda chegou.
- **Forma de pagamento**: uma das seis formas fixas. Dinheiro separa a venda do restante, que entra nos recebimentos digitais.
- **Lançamento**: a entidade comum de venda e de saída, definida na HU-001 e na HU-002. Esta história acrescenta os campos específicos da venda. A saída é da HU-005.

## Critérios de Sucesso (obrigatório)

### Resultados Mensuráveis

- **SC-001**: 100% das vendas válidas confirmadas ficam gravadas no dia em andamento, com horário automático e todos os dados informados.
- **SC-002**: 100% das tentativas com valor zero, negativo, inválido, acima do limite, canal ou forma de pagamento ausente ou inexistente são recusadas, com o campo indicado e nada gravado.
- **SC-003**: Zero vendas são gravadas em dia encerrado, inclusive por telas abertas antes do fechamento.
- **SC-004**: 100% das vendas em dinheiro e das demais formas de pagamento são distinguíveis para o cálculo do painel.
- **SC-005**: O operador registra uma venda e já pode lançar a próxima sem recarregar a página, em 100% dos registros com sucesso.
- **SC-006**: Um segundo toque em confirmar durante o envio nunca gera uma segunda venda.

## Assumptions

- O cálculo de troco e a calculadora pertencem à HU-004. Esta história registra a venda e não guarda valor recebido nem troco. A HU-004 estende o formulário e o contrato sem mudar a rota nem os campos existentes: passa a exigir `valorRecebido` nas vendas em dinheiro e a recusá-lo nas demais formas, que são as únicas mudanças de comportamento, e a gravar o troco calculado pelo servidor.
- A listagem e o estorno de movimentações pertencem à HU-007, e o painel de resumo pertence à HU-006. Esta história entrega os dados que elas leem. A atualização da listagem e dos totais na tela usa os serviços dessas histórias à medida que forem entregues.
- A venda automática lançada por um pedido é da HU-015. Ela reaproveita a mesma regra de registro por dentro do back-end, com origem de pedido e descrição própria, e não pela rota desta história.
- O tipo saída é da HU-005 e entra na mesma rota de lançamentos. Nesta história a rota só aceita o tipo venda. Depois da HU-005, a rota passa a aceitar também o tipo saída e a recusar `categoria` e `origemRecurso` na venda, e a resposta da venda ganha esses dois campos nulos.
- O dia em andamento, a leitura do dia atual e a restrição de um único dia em andamento são da HU-001. O encerramento e a guarda de dia encerrado são da HU-002.
- Data e hora usam o fuso do restaurante configurado no servidor, e não o relógio do dispositivo do operador.
- Existe um único caixa, um único restaurante e um único perfil de usuário, o de administrador.
- A autenticação e a sessão do administrador são entregues pela HU-013. Esta história registra a dependência da proteção da rota.
- A tela mostra os nomes dos canais e das formas de pagamento como estão na constituição, e o servidor identifica cada um por um código fixo, definido no contrato.
