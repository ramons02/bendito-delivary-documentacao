# Especificação da Funcionalidade: Calculadora de troco

**Identificador da funcionalidade**: `004-calculadora-de-troco`
**Ramo de trabalho**: `docs/hu-004-calculadora-de-troco`
**Criada em**: 2026-12-01
**Status**: Pronta para implementação
**Entrada**: História de usuário HU-004, descrição em linguagem natural
**Fonte**: `docs/HUs/HU-004-calculadora-de-troco.md`

## Visão geral

Quando o cliente paga em dinheiro, o responsável pelo caixa precisa saber na hora quanto devolver. Esta funcionalidade acrescenta ao formulário de venda uma calculadora de troco, exibida só quando a forma de pagamento é Dinheiro. O responsável informa quanto o cliente entregou, a tela mostra o troco em destaque enquanto ele digita, e os atalhos de valor exato e de notas comuns agilizam a digitação. O servidor exige o valor recebido nas vendas em dinheiro, recusa o que for menor que a venda, calcula o troco e o grava junto da venda.

O dinheiro em gaveta continua somando apenas o valor da venda, conforme o Artigo VIII. O valor recebido e o troco são informação de conferência e de cupom, e nunca entram nos totais. Esta especificação estende o registro da venda da HU-003 sem mudar a rota. A listagem e o estorno (HU-007), o painel (HU-006), o cupom (HU-016) e o pedido em dinheiro (HU-015) leem ou reaproveitam o que esta história grava.

## Clarifications

### Session 2026-12-01

- Q: Em venda paga em Dinheiro, o servidor exige o valor recebido? → A: Sim. O valor recebido é obrigatório e não pode ser menor que o valor da venda. Se faltar ou for menor, a venda é recusada com o campo `valorRecebido` indicado. Isso estende a HU-003 sem mudar a rota nem os campos existentes. As mudanças de comportamento são a nova obrigatoriedade do campo na venda em dinheiro e a recusa do campo nas demais formas, que na HU-003 o ignorariam como campo desconhecido. Sem o campo, as demais formas de pagamento não mudam.
- Q: O troco é guardado com a venda, e quem o calcula? → A: O servidor calcula `troco = valorRecebido - valor` e grava `valorRecebido` e `troco` junto da venda. A tela envia só o valor recebido e calcula o troco apenas como prévia para o operador. Assim tela e banco não divergem.
- Q: O que o servidor faz quando a forma de pagamento não é Dinheiro e a requisição traz `valorRecebido`? → A: Recusa com o campo `valorRecebido` indicado e mensagem fixa, para não gravar recebido e troco em PIX, cartão, voucher ou pago online por engano. Nessas formas os dois campos ficam nulos.

## Cenários de Uso e Testes (obrigatório)

### História 1: Ver o troco na hora ao receber em dinheiro (Prioridade: P1)

Como responsável pelo caixa, quero informar quanto o cliente entregou em dinheiro e ver na hora o troco a devolver, para não errar a conta nem atrasar o atendimento.

**Por que esta prioridade**: é o objetivo da história. Sem o troco na tela o operador volta a calcular de cabeça no meio do movimento.

**Teste independente**: no formulário de venda, escolher Dinheiro, informar o valor da venda e o valor recebido, e conferir que o troco aparece em destaque sem confirmar nada.

**Critérios de aceite**:

1. **Dado** que escolhi Dinheiro e informei o valor da venda, **quando** informo o valor recebido, **então** o troco a devolver aparece imediatamente em destaque.
2. **Dado** que o valor recebido é igual ao da venda, **quando** calculo, **então** o troco é zero e a tela indica que não há troco.
3. **Dado** que escolhi uma forma de pagamento diferente de Dinheiro, **quando** olho o formulário, **então** a calculadora não é exibida.
4. **Dado** que a calculadora estava preenchida e troquei a forma de pagamento para outra que não Dinheiro, **quando** olho o formulário, **então** a calculadora some e o valor recebido digitado é descartado.
5. **Dado** que ainda não informei o valor da venda ou o valor recebido, **quando** olho a calculadora, **então** vejo a orientação de informar os dois valores, e nenhum troco é mostrado.

---

### História 2: Usar atalhos de valor exato e de notas (Prioridade: P2)

Como responsável pelo caixa, quero tocar em um atalho para preencher o valor recebido, para agilizar a digitação.

**Por que esta prioridade**: é ganho de velocidade sobre a História 1, que já resolve a conta.

**Teste independente**: com Dinheiro e o valor da venda informados, tocar em cada atalho e conferir o valor recebido preenchido e o troco recalculado.

**Critérios de aceite**:

1. **Dado** que uso um atalho de nota, **quando** o toco, **então** o valor recebido é preenchido e o troco é recalculado.
2. **Dado** que o valor da venda está informado, **quando** toco em valor exato, **então** o valor recebido fica igual ao da venda e o troco é zero.
3. **Dado** que o valor da venda ainda não foi informado, **quando** olho os atalhos, **então** o atalho de valor exato não aparece, e os de nota continuam disponíveis.
4. **Dado** que um atalho de nota é menor que o valor da venda, **quando** o toco, **então** o valor recebido é preenchido e a tela mostra quanto falta para cobrir a venda.

---

### História 3: Recusar valor recebido insuficiente ou inválido (Prioridade: P2)

Como responsável pelo caixa, quero que a venda em dinheiro não seja registrada com valor recebido menor que o da venda, para o caixa não ficar errado.

**Por que esta prioridade**: protege o caixa e acompanha o registro da venda em dinheiro.

**Teste independente**: tentar confirmar uma venda em dinheiro sem valor recebido, com valor menor que o da venda e com valor inválido, e conferir que cada tentativa é recusada com o campo indicado e que nada é gravado.

**Critérios de aceite**:

1. **Dado** que o valor recebido é menor que o da venda, **quando** tento confirmar, **então** vejo que o valor é insuficiente e a venda não é registrada.
2. **Dado** que escolhi Dinheiro e não informei o valor recebido, **quando** tento confirmar, **então** vejo que preciso informar quanto o cliente entregou e a venda não é registrada.
3. **Dado** que o valor recebido tem mais de duas casas decimais, passa do limite ou não é um número, **quando** tento confirmar, **então** a venda é recusada com o campo valor recebido indicado.
4. **Dado** que a recusa aconteceu, **quando** olho o formulário, **então** o que digitei continua preenchido para eu corrigir.
5. **Dado** que a requisição chega ao servidor com forma de pagamento diferente de Dinheiro e com valor recebido, **quando** o servidor a recebe, **então** ela é recusada com o campo valor recebido indicado e nada é gravado.

---

### História 4: Guardar o recebido e o troco com a venda (Prioridade: P3)

Como responsável pelo caixa, quero que o valor recebido e o troco fiquem guardados com a venda em dinheiro, para conferir depois e para o cupom.

**Por que esta prioridade**: sustenta a listagem da HU-007 e o cupom da HU-016. Entra no mesmo pedido de merge da História 3, porque o servidor exige o valor recebido já na História 3 e a tela só o envia aqui.

**Teste independente**: registrar uma venda em dinheiro com troco e conferir que a resposta e o registro gravado trazem o valor recebido e o troco calculados pelo servidor.

**Critérios de aceite**:

1. **Dado** que registrei uma venda em dinheiro com valor recebido maior que o da venda, **quando** o registro termina, **então** a venda guarda o valor recebido e o troco igual à diferença, e o servidor calculou o troco.
2. **Dado** que registrei uma venda em dinheiro com valor recebido igual ao da venda, **quando** o registro termina, **então** o troco gravado é zero.
3. **Dado** que registrei uma venda em PIX, cartão, voucher ou pago online, **quando** o registro termina, **então** valor recebido e troco ficam ausentes.
4. **Dado** que registrei uma venda em dinheiro com troco, **quando** olho o dinheiro em gaveta, **então** ele aumentou só pelo valor da venda, nunca pelo valor recebido nem pelo troco.
5. **Dado** que registrei a venda, **quando** recarrego a página ou reabro o sistema, **então** o valor recebido e o troco continuam com a venda.

---

### Casos de Borda

- Valor recebido digitado com vírgula ou com ponto: a tela aceita os dois e envia ao servidor o texto decimal com ponto.
- Valor recebido com mais de duas casas decimais, como 50,555: recusado, sem arredondar em silêncio.
- Valor recebido exatamente igual ao valor da venda: aceito, com troco zero.
- Valor recebido de R$ 0,01 abaixo do valor da venda: recusado como insuficiente.
- Valor recebido de R$ 99.999,99: aceito quando a venda é menor ou igual a esse valor. R$ 100.000,00 ou maior: recusado pelo teto.
- Valor recebido zero ou negativo: recusado como insuficiente, porque a venda tem no mínimo R$ 0,01.
- Valor da venda ainda vazio ou inválido na tela: nenhum troco é calculado e a orientação é mostrada.
- Troca da forma de pagamento de Dinheiro para outra e de volta para Dinheiro: o valor recebido digitado antes é descartado e a calculadora volta vazia.
- Venda recusada por outro motivo, como canal faltando: o valor recebido digitado continua preenchido.
- Aba aberta antes do fechamento do caixa: a venda é recusada como dia encerrado, a tela mostra o dia em andamento atual e o valor recebido digitado continua no formulário, como o resto do que foi digitado.
- Valor recebido enviado com forma de pagamento diferente de Dinheiro: recusado pelo servidor com o campo indicado.
- Valor recebido nulo, vazio ou só com espaços: vale como ausente. Em Dinheiro é recusado como faltando, e nas outras formas é aceito, porque não há valor recebido enviado.
- Troco com centavos, como 100,00 menos 32,50: calculado em decimal exato, sem erro de ponto flutuante, e igual a 67,50.
- Duas vendas em dinheiro seguidas: o formulário limpo não carrega o recebido da venda anterior.

## Requisitos (obrigatório)

### Requisitos Funcionais

- **FR-001**: A tela MUST exibir a calculadora de troco somente quando a forma de pagamento escolhida é Dinheiro. Ao escolher outra forma, MUST esconder a calculadora e descartar o valor recebido digitado.
- **FR-002**: A tela MUST mostrar, em destaque e sem confirmar a venda, o troco igual ao valor recebido menos o valor da venda, atualizado a cada alteração de um dos dois valores.
- **FR-003**: Quando o valor recebido é igual ao da venda, a tela MUST indicar que não há troco. Quando é menor, MUST mostrar quanto falta. Quando falta o valor da venda ou o valor recebido, MUST mostrar a orientação de informar os dois valores.
- **FR-004**: A tela MUST oferecer o atalho de valor exato, só quando o valor da venda está informado e válido, e os atalhos de nota de R$ 10, R$ 20, R$ 50, R$ 100 e R$ 200. Ao tocar em um atalho, MUST preencher o valor recebido e recalcular o troco.
- **FR-005**: O servidor MUST exigir `valorRecebido` em toda venda paga em Dinheiro, com no máximo duas casas decimais, no máximo R$ 99.999,99 e não menor que o valor da venda. IF faltar ou for inválido, THEN o servidor MUST recusar a venda informando o campo `valorRecebido` e MUST NOT gravar nada.
- **FR-006**: O servidor MUST calcular o troco como `valorRecebido - valor`, em decimal exato, e MUST gravá-lo junto da venda. A tela MUST NOT enviar o troco.
- **FR-007**: IF a forma de pagamento não é Dinheiro e a requisição traz `valorRecebido`, THEN o servidor MUST recusar a venda informando o campo `valorRecebido`. Nessas formas, valor recebido e troco MUST ficar ausentes.
- **FR-008**: A venda gravada MUST devolver `valorRecebido` e `troco` como texto decimal com duas casas, ou nulos quando a forma de pagamento não é Dinheiro.
- **FR-009**: O dinheiro em gaveta MUST somar apenas o valor da venda, e o valor recebido e o troco MUST NOT entrar em nenhum total, conforme o Artigo VIII. O cálculo dos totais pertence à HU-006.
- **FR-010**: O banco MUST garantir que a venda em dinheiro tem valor recebido e troco preenchidos, com valor recebido não menor que o valor da venda e troco igual à diferença, e que as demais vendas e as saídas têm os dois ausentes.
- **FR-011**: A tela MUST validar o valor recebido antes de enviar, junto dos demais campos da HU-003, e mostrar de uma vez todos os que faltam ou estão inválidos. Depois de uma recusa, MUST manter o valor recebido digitado.
- **FR-012**: Depois de uma venda registrada com sucesso, a tela MUST limpar também o valor recebido.
- **FR-013**: As recusas novas MUST ter mensagem fixa, documentada no contrato e mantida como constante única no back-end, como na HU-003.
- **FR-014**: Esta funcionalidade MUST NOT mudar a rota, o método nem as demais regras do registro da venda da HU-003.

### Entidades-Chave

- **Venda em dinheiro**: venda cuja forma de pagamento é Dinheiro. Guarda, além dos campos da HU-003, o valor recebido do cliente e o troco devolvido.
- **Valor recebido**: quanto o cliente entregou em dinheiro. Não é receita e não entra nos totais.
- **Troco**: diferença entre o valor recebido e o valor da venda, calculada pelo servidor e já devolvida ao cliente.

## Critérios de Sucesso (obrigatório)

### Resultados Mensuráveis

- **SC-001**: Em 100% das vendas em dinheiro, o troco aparece na tela assim que o valor da venda e o valor recebido são informados, sem confirmar a venda.
- **SC-002**: 100% das vendas em dinheiro gravadas têm valor recebido não menor que o valor da venda e troco igual à diferença exata.
- **SC-003**: 100% das tentativas com valor recebido ausente, menor que a venda, inválido, com mais de duas casas ou acima do limite são recusadas, com o campo indicado e nada gravado.
- **SC-004**: Zero vendas em PIX, cartão, voucher ou pago online são gravadas com valor recebido ou troco.
- **SC-005**: O dinheiro em gaveta aumenta em 100% dos casos só pelo valor da venda, nunca pelo valor recebido nem pelo troco.
- **SC-006**: A calculadora aparece em 100% das seleções de Dinheiro e em 0% das demais formas.

## Assumptions

- O registro da venda, os campos de valor, canal, forma de pagamento e descrição, a recusa em dia encerrado e o formulário limpo depois do sucesso são da HU-003. Esta história estende o formulário e o contrato da HU-003 sem mudar a rota nem os campos existentes, com a nova obrigatoriedade de `valorRecebido` em dinheiro.
- A listagem de movimentações, que mostra o valor recebido e o troco nas vendas em dinheiro com troco, e o estorno são da HU-007. O cupom do pedido, que traz o valor recebido e o troco, é da HU-016. Esta história guarda e devolve os dados que elas leem.
- O painel e o cálculo dos totais são da HU-006. O dinheiro em gaveta soma só o valor da venda.
- O pedido pago em dinheiro (HU-015) mostra a mesma calculadora e reaproveita por dentro do back-end a mesma regra de valor recebido, troco e recusa, sem passar pela rota desta história.
- Vendas em dinheiro gravadas pela HU-003 antes desta entrega não têm valor recebido. A migration desta história as completa com valor recebido igual ao valor e troco zero, para respeitar a restrição nova sem inventar troco.
- O troco que já estava na gaveta antes das vendas é outro conceito, informado no fechamento (HU-008), e não tem relação com o troco desta história.
- Não há controle de moedas nem de cédulas disponíveis na gaveta, conforme o fora de escopo da HU.
- Data e hora usam o fuso do restaurante configurado no servidor, e não o relógio do dispositivo do operador.
- Existe um único caixa, um único restaurante e um único perfil de usuário, o de administrador. A autenticação é da HU-013.
- Os códigos de forma de pagamento são os da HU-003, e `DINHEIRO` é o único que usa valor recebido e troco.
