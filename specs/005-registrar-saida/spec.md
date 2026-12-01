# Especificação da Funcionalidade: Registrar saída

**Identificador da funcionalidade**: `005-registrar-saida`
**Ramo de trabalho**: `docs/hu-005-registrar-saida`
**Criada em**: 2026-12-01
**Status**: Pronta para implementação
**Entrada**: História de usuário HU-005, descrição em linguagem natural
**Fonte**: `docs/HUs/HU-005-registrar-saida.md`

## Visão geral

Durante o expediente sai dinheiro do caixa para pagar motoboy, comprar item de última hora ou aliviar o excesso na gaveta. Esta funcionalidade permite ao responsável pelo caixa registrar uma saída com valor, categoria e origem do recurso, com uma descrição opcional, no dia em andamento. O sistema grava o horário sozinho, recusa o que estiver incompleto ou inválido dizendo qual campo corrigir, e deixa o formulário pronto para a próxima saída sem recarregar a tela.

A categoria separa despesa de sangria, e a origem separa o dinheiro da gaveta da conta ou do PIX. A sangria é só retirada de dinheiro da gaveta, então sempre sai da gaveta e não entra no resultado. A saída com origem na gaveta reduz o dinheiro em gaveta, e a saída por Conta/PIX não mexe nele, conforme o Artigo VIII da constituição.

O registro da venda pertence à HU-003 e o troco à HU-004. O painel de resumo do dia pertence à HU-006, a listagem e o estorno das movimentações pertencem à HU-007. Esta especificação começa quando o responsável confirma o formulário de saída e termina com a saída gravada no dia em andamento, classificada de modo que o painel possa separar despesa de sangria e dinheiro da gaveta de saída por Conta/PIX. A saída entra pela mesma rota de lançamentos da HU-003, como extensão compatível.

## Clarifications

### Session 2026-12-01

- Q: Uma saída com origem na gaveta maior que o dinheiro que há na gaveta no momento, que deixaria o dinheiro em gaveta negativo, é recusada? → A: Não. A saída é aceita e registrada, e o painel mostra o saldo mesmo negativo. O caixa pode ter troco que estava na gaveta antes das vendas, informado só no fechamento, ou vendas ainda não lançadas, e travar o movimento por isso atrapalharia o balcão. A diferença aparece na conferência do fechamento.
- Q: Como o servidor trata a sangria que chega sem origem ou com origem Conta/PIX? → A: A sangria sem origem é gravada com origem Dinheiro da gaveta. A sangria com origem Conta/PIX é recusada com o campo da origem do recurso indicado e nada é gravado. A tela já fixa a origem, e o servidor só protege contra uma tela antiga ou uma chamada direta.

## Cenários de Uso e Testes (obrigatório)

### História 1: Registrar uma saída no dia em andamento (Prioridade: P1)

Como responsável pelo caixa, quero registrar uma saída com valor, categoria e origem do recurso, para que o dinheiro em gaveta e as despesas do dia reflitam a realidade.

**Por que esta prioridade**: sem a saída registrada o dinheiro em gaveta, as despesas e o resultado do dia ficam errados.

**Teste independente**: com um dia em andamento, preencher valor, categoria e origem, confirmar, e conferir que a saída foi gravada no dia, com o horário do momento, e que ela aparece na listagem e nos totais.

**Critérios de aceite**:

1. **Dado** que estou na tela de vendas do dia, **quando** informo valor, categoria e origem e confirmo, **então** a saída é gravada no dia em andamento com horário automático e aparece no topo da listagem de movimentações, e os totais do painel são atualizados na hora.
2. **Dado** que a origem é Dinheiro da gaveta, **quando** confirmo, **então** o dinheiro em gaveta diminui pelo valor da saída.
3. **Dado** que a origem é Conta/PIX, **quando** confirmo, **então** o dinheiro em gaveta permanece o mesmo.
4. **Dado** que a categoria é Pagamento de Motoboy, Compra de Insumos, Compra Emergencial ou Outras Despesas, **quando** confirmo, **então** a saída conta como despesa no resultado do dia. **Dado** que a categoria é Sangria, **então** ela não conta como despesa nem entra no resultado.
5. **Dado** que preenchi também a descrição, **quando** confirmo, **então** a descrição fica guardada com a saída. **Dado** que não preenchi, **então** a saída é aceita sem descrição.
6. **Dado** que registrei uma saída, **quando** fecho e reabro o sistema ou recarrego a página, **então** a saída continua no dia.
7. **Dado** que a saída com origem na gaveta é maior que o dinheiro em gaveta, **quando** confirmo, **então** a saída é registrada e o dinheiro em gaveta passa a mostrar o saldo, ainda que negativo.

**Entrega**: esta história e a História 2 entram juntas no mesmo pedido de merge, porque sem a História 2 a tela deixaria escolher Sangria com Conta/PIX e o servidor recusaria.

---

### História 2: Registrar a sangria sempre com origem na gaveta (Prioridade: P2)

Como responsável pelo caixa, quero que a sangria saia sempre do dinheiro da gaveta, para que ela reduza a gaveta e não entre no cálculo do resultado.

**Por que esta prioridade**: a sangria é a única categoria com origem obrigatória, e errar a origem distorce a gaveta.

**Teste independente**: escolher Sangria, conferir que a origem está fixada em Dinheiro da gaveta, confirmar, e conferir que a sangria foi gravada na gaveta. Chamar o servidor direto com Sangria sem origem e com Conta/PIX.

**Critérios de aceite**:

1. **Dado** que escolhi Sangria, **quando** olho a origem, **então** ela está fixada em Dinheiro da gaveta e a opção Conta/PIX não pode ser escolhida.
2. **Dado** que confirmei uma sangria, **quando** ela é gravada, **então** a origem é Dinheiro da gaveta, o dinheiro em gaveta diminui e a sangria não conta como despesa.
3. **Dado** que a sangria chega ao servidor sem origem, **quando** ela é registrada, **então** a origem gravada é Dinheiro da gaveta.
4. **Dado** que a sangria chega ao servidor com origem Conta/PIX, **quando** o servidor a recebe, **então** a saída é recusada com o campo da origem do recurso indicado e nada é gravado.
5. **Dado** que escolhi Sangria e depois troquei para outra categoria, **quando** olho a origem, **então** ela continua em Dinheiro da gaveta e posso mudá-la para Conta/PIX.

---

### História 3: Recusar saída incompleta, inválida ou fora do dia em andamento (Prioridade: P2)

Como responsável pelo caixa, quero que o sistema recuse a saída com dados faltando ou inválidos e me diga o que corrigir, para não gravar valores errados no caixa.

**Por que esta prioridade**: o caixa só é confiável se o que sai for válido. É a proteção que acompanha o registro.

**Teste independente**: tentar confirmar sem categoria, sem origem, com valor zero e com valor inválido, e conferir que cada tentativa é recusada com o campo indicado e que nada é gravado.

**Critérios de aceite**:

1. **Dado** que não escolhi categoria, **quando** tento confirmar, **então** vejo qual campo falta e a saída não é registrada.
2. **Dado** que a categoria não é Sangria e não escolhi a origem, **quando** tento confirmar, **então** vejo que falta a origem e a saída não é registrada.
3. **Dado** que informei valor zero, negativo ou inválido, **quando** tento confirmar, **então** vejo uma mensagem de valor inválido e a saída não é registrada.
4. **Dado** que informei um valor acima do limite ou com mais de duas casas decimais, **quando** tento confirmar, **então** a saída é recusada com o campo valor indicado.
5. **Dado** que a descrição passa de 80 caracteres, **quando** o servidor a recebe, **então** a saída é recusada com o campo descrição indicado.
6. **Dado** que deixei a tela aberta antes do fechamento do caixa, **quando** tento registrar a saída por ela, **então** a saída é recusada, nada é gravado no dia novo e a tela passa a mostrar o dia em andamento atual, com o que digitei ainda no formulário para eu confirmar de novo no dia novo.
7. **Dado** que a saída foi recusada, **quando** olho o formulário, **então** o que eu digitei continua preenchido para eu corrigir.
8. **Dado** que a saída chega ao servidor com um campo que só vale para venda, como canal de venda, forma de pagamento ou valor recebido, **quando** o servidor a recebe, **então** ela é recusada com o campo indicado e nada é gravado. O mesmo vale para uma venda que traga categoria ou origem do recurso.

---

### História 4: Lançar a próxima saída sem recarregar a tela (Prioridade: P3)

Como responsável pelo caixa, quero que o formulário volte limpo depois de uma saída registrada, para lançar a próxima na hora.

**Por que esta prioridade**: o movimento é corrido e cada etapa a mais custa atendimento. Depende da História 1, mas é um ganho de velocidade, não de correção.

**Teste independente**: registrar uma saída e conferir que o formulário está limpo e pronto, e registrar uma segunda saída em seguida sem recarregar a página.

**Critérios de aceite**:

1. **Dado** que registrei uma saída, **quando** o registro termina com sucesso, **então** o formulário é limpo, com a origem também limpa, o foco volta ao campo de valor, que é o primeiro do formulário, e estou pronto para lançar a próxima sem recarregar a tela.
2. **Dado** que estou com o envio em andamento, **quando** toco de novo em confirmar, **então** o segundo toque é ignorado e só uma saída é registrada.
3. **Dado** que o envio terminou, com sucesso, com recusa ou com falha, **quando** olho o botão de confirmar, **então** ele está habilitado de novo.

---

### Casos de Borda

- Valor com vírgula ou com ponto digitado na tela: a tela aceita os dois como separador e envia ao servidor o texto decimal com ponto.
- Valor com mais de duas casas decimais, como 10,555: é recusado, sem arredondar em silêncio.
- Valor exatamente R$ 0,01 e exatamente R$ 99.999,99: são aceitos. R$ 100.000,00 ou maior: é recusado.
- Descrição com 80 caracteres: aceita. Com 81: recusada com o campo descrição indicado. Descrição só com espaços: a saída é aceita e a descrição fica ausente.
- Categoria ou origem com um nome que não existe na lista: recusado com o campo indicado.
- Sangria sem origem no servidor: gravada com origem Dinheiro da gaveta. Sangria com Conta/PIX: recusada.
- Saída por Conta/PIX com categoria diferente de Sangria: aceita, e não mexe no dinheiro em gaveta.
- Saída da gaveta maior que o dinheiro em gaveta: aceita, e o saldo pode ficar negativo.
- Saída com canal de venda, forma de pagamento ou valor recebido no corpo: recusada com o campo indicado. Os campos nulos, vazios ou só com espaços valem como ausentes.
- Venda com categoria ou origem do recurso no corpo: recusada com o campo indicado.
- Dia informado que não existe: a saída é recusada como dia não encontrado.
- Dia informado que já foi encerrado, ou que não é mais o dia em andamento: recusada como dia encerrado, sem gravar nada.
- Fechamento do caixa e registro de saída ao mesmo tempo: ou a saída entra antes do fechamento e conta nos valores do dia, ou entra depois e é recusada.
- Falha ao gravar: a saída não fica pela metade, e o formulário mantém o que foi digitado.
- Duas saídas iguais, uma depois da outra: as duas são gravadas, porque podem ser legítimas.
- Corpo da requisição com tipo ausente ou diferente de venda e de saída: recusado com o campo tipo indicado.
- Registro por um dia iniciado em data anterior à de hoje: aceito normalmente, porque o aviso da HU-001 não bloqueia lançamentos.

## Requisitos (obrigatório)

### Requisitos Funcionais

- **FR-001**: O sistema MUST registrar uma saída no dia em andamento a partir de valor, categoria e origem do recurso, com descrição opcional, pela mesma rota de lançamentos da HU-003.
- **FR-002**: A categoria MUST ser uma destas: Pagamento de Motoboy, Compra de Insumos, Compra Emergencial, Outras Despesas, Sangria.
- **FR-003**: A origem do recurso MUST ser uma destas: Dinheiro da gaveta, Conta/PIX.
- **FR-004**: A sangria MUST sempre ter origem Dinheiro da gaveta. Na tela, a origem MUST ficar fixada e Conta/PIX MUST ficar indisponível. No servidor, sangria sem origem MUST ser gravada com origem Dinheiro da gaveta, e sangria com Conta/PIX MUST ser recusada com o campo da origem do recurso indicado.
- **FR-005**: O valor da saída MUST ser maior que zero, ter no máximo duas casas decimais e não passar de R$ 99.999,99, como o da venda.
- **FR-006**: O horário da saída MUST ser registrado automaticamente pelo servidor, no fuso do restaurante, e MUST NOT ser enviado pela tela.
- **FR-007**: A descrição MUST ser opcional, ter no máximo 80 caracteres, e um texto só com espaços MUST valer como descrição ausente.
- **FR-008**: A saída MUST ser gravada de modo que despesa e sangria sejam distinguíveis e que a saída com origem na gaveta seja distinguível da saída por Conta/PIX, para que o painel calcule dinheiro em gaveta, despesas, sangrias e resultado conforme o Artigo VIII. Esta história guarda os dados, e o cálculo dos totais pertence à HU-006.
- **FR-009**: O sistema MUST aceitar e registrar a saída com origem na gaveta mesmo que o dinheiro em gaveta fique negativo.
- **FR-010**: O pedido de registro MUST identificar o dia que a tela exibe. IF esse dia não existir, THEN o sistema MUST recusar como dia não encontrado. IF esse dia estiver encerrado ou não for mais o dia em andamento, THEN o sistema MUST recusar como dia encerrado, sem gravar a saída, conforme a guarda da HU-002.
- **FR-011**: A verificação do estado do dia e a gravação da saída MUST acontecer na mesma transação, para não existir janela entre a validação e a gravação.
- **FR-012**: IF algum campo estiver faltando ou inválido, THEN o sistema MUST recusar a saída informando qual campo precisa de correção e MUST NOT gravar nada.
- **FR-013**: O sistema MUST recusar, com o campo indicado, a saída que traga canal de venda, forma de pagamento ou valor recebido, e a venda que traga categoria ou origem do recurso. Campos nulos, vazios ou só com espaços valem como ausentes.
- **FR-014**: A saída gravada MUST persistir entre sessões e MUST permanecer associada ao dia em que foi registrada. Esta história não oferece rota de alteração nem de exclusão da saída.
- **FR-015**: A tela MUST validar todos os campos antes de enviar e mostrar de uma vez todos os que faltam ou estão inválidos.
- **FR-016**: Depois de uma saída registrada com sucesso, a tela MUST limpar o formulário, inclusive a origem, devolver o foco ao campo de valor e atualizar a listagem e os totais do dia. Depois de uma recusa, a tela MUST manter o que foi digitado.
- **FR-017**: Enquanto um envio está em andamento, a tela MUST desabilitar a confirmação e ignorar novos toques em confirmar, e MUST reabilitá-la quando o envio termina, com sucesso, com recusa ou com falha.
- **FR-018**: Toda saída registrada por esta rota MUST ter origem de lançamento manual.
- **FR-019**: As recusas MUST ter mensagem fixa e documentada no contrato, como na HU-003, para que a tela reconheça a recusa por dia encerrado e recarregue o dia atual.
- **FR-020**: O registro MUST exigir sessão de administrador. A autenticação e o teste dessa exigência são entregues pela HU-013.
- **FR-021**: Esta funcionalidade MUST NOT mudar a rota nem o método do registro da HU-003, e MUST NOT mudar os campos da venda.

### Entidades-Chave

- **Saída**: um lançamento do tipo saída de um dia de caixa. Tem valor, categoria, origem do recurso, descrição opcional, origem do lançamento e o momento do registro. Pertence a exatamente um dia e é gravada no dia em andamento.
- **Categoria da saída**: uma das cinco categorias fixas do Artigo VIII, que separa despesa de sangria. Quatro são despesa, e Sangria não é.
- **Origem do recurso**: Dinheiro da gaveta ou Conta/PIX. Indica de onde saiu o dinheiro e decide se a saída reduz o dinheiro em gaveta.
- **Lançamento**: a entidade comum de venda e de saída, definida na HU-001 e na HU-002. Esta história acrescenta os campos específicos da saída. A venda é da HU-003.

## Critérios de Sucesso (obrigatório)

### Resultados Mensuráveis

- **SC-001**: 100% das saídas válidas confirmadas ficam gravadas no dia em andamento, com horário automático e todos os dados informados.
- **SC-002**: 100% das tentativas com valor zero, negativo, inválido, acima do limite, categoria ou origem ausente ou inexistente são recusadas, com o campo indicado e nada gravado.
- **SC-003**: Zero saídas são gravadas em dia encerrado, inclusive por telas abertas antes do fechamento.
- **SC-004**: 100% das saídas são distinguíveis entre despesa e sangria, e entre origem na gaveta e Conta/PIX, para o cálculo do painel.
- **SC-005**: 100% das sangrias gravadas têm origem Dinheiro da gaveta, e 100% das tentativas de sangria com Conta/PIX são recusadas.
- **SC-006**: O operador registra uma saída e já pode lançar a próxima sem recarregar a página, em 100% dos registros com sucesso.
- **SC-007**: Um segundo toque em confirmar durante o envio nunca gera uma segunda saída.

## Assumptions

- O registro da venda, o formato de erro, a recusa em dia encerrado e o formulário limpo depois do sucesso são da HU-003. Esta história estende a rota de lançamentos sem mudar a rota nem os campos da venda. As mudanças de comportamento em relação à HU-003 e à HU-004 são duas: o tipo saída passa a ser aceito, e a venda que traga categoria ou origem do recurso passa a ser recusada, quando antes esses campos seriam ignorados como desconhecidos.
- O valor recebido e o troco são da HU-004, e a saída não os usa. A saída que traga valor recebido é recusada, como a venda fora de dinheiro na HU-004, mas com mensagem própria, `O valor recebido só vale para venda.`, no mesmo padrão das recusas de canal de venda e de forma de pagamento.
- O nome do campo da origem do recurso no contrato é `origemRecurso`, porque o campo `origem` do lançamento já indica se o lançamento é manual ou de pedido. Nas mensagens e nos textos desta especificação, "origem" na saída significa a origem do recurso.
- O painel e o cálculo dos totais são da HU-006, a listagem e o estorno de movimentações são da HU-007. Esta história entrega os dados que elas leem, e a atualização da listagem e dos totais na tela usa os serviços dessas histórias à medida que forem entregues.
- A coluna `estornado_em` do lançamento é entregue pela HU-007. Esta história não a lê nem a grava, e os totais que excluem estornadas passam a valer quando a coluna existir.
- Os limites do valor e da descrição são os da HU-003: R$ 0,01 a R$ 99.999,99 e 80 caracteres.
- O troco que já estava na gaveta antes das vendas é informado só no fechamento (HU-008). Por isso o dinheiro em gaveta durante o dia pode ficar negativo sem erro, e a conferência do fechamento mostra a diferença.
- Contas a pagar de longo prazo e folha de pagamento estão fora do escopo, conforme a HU.
- Data e hora usam o fuso do restaurante configurado no servidor, e não o relógio do dispositivo do operador.
- Existe um único caixa, um único restaurante e um único perfil de usuário, o de administrador. A autenticação e a sessão são entregues pela HU-013.
- A tela mostra os nomes das categorias e das origens como estão na história de usuário e no protótipo, e o servidor identifica cada um por um código fixo, definido no contrato.
