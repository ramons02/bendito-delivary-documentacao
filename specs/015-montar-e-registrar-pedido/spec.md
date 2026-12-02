# Especificação da Funcionalidade: Montar e registrar pedido

**Identificador da funcionalidade**: `015-montar-e-registrar-pedido`
**Ramo de trabalho**: `docs/hu-015-montar-e-registrar-pedido`
**Criada em**: 2026-12-01
**Status**: Pronta para implementação
**Entrada**: História de usuário HU-015, descrição em linguagem natural
**Fonte**: `docs/HUs/HU-015-montar-e-registrar-pedido.md`

## Visão geral

O cliente chega ao balcão, liga ou manda mensagem, diz o que quer, e o atendente precisa registrar o pedido em segundos. Esta funcionalidade entrega a aba `Pedidos`: de um lado os itens ativos do cardápio, com uma busca por nome; do outro, o pedido atual, com o nome do cliente, o telefone opcional, os itens com quantidade e subtotal, o total, o canal de venda, a forma de pagamento, a calculadora de troco quando o pagamento é em dinheiro e a observação opcional. Ao registrar, o pedido recebe o número sequencial do dia e o horário, o preço de cada item fica gravado nele, e o sistema lança no dia em andamento uma venda com o valor total, o canal, a forma de pagamento, o valor recebido e o troco, e a descrição `Pedido N, <cliente>`.

**Relação entre pedido e venda**: todo pedido registrado tem exatamente uma venda ligada a ele, gravada na mesma operação, e toda venda nascida de um pedido tem a origem `pedido`. O pedido guarda o que só ele tem (número, cliente, telefone, observação e os itens com o preço gravado). A venda guarda o que o caixa soma (valor, canal, forma de pagamento, valor recebido e troco). Não há segunda cópia desses dados financeiros no pedido: o total do pedido é o valor da venda ligada, e a venda é a única fonte dos totais do painel, da listagem, do fechamento e do histórico. Ou os dois são gravados, ou nenhum. A venda do pedido entra nos totais do dia como qualquer outra venda (Artigo VIII), aparece na listagem de movimentações com a descrição montada pelo pedido e não pode ser registrada pelo formulário de venda manual. Cancelar o pedido é estornar essa venda, o que é da HU-017.

O cardápio e seus itens são da HU-014. O registro de venda, a guarda do dia em andamento, o valor recebido e o troco são das HU-002, HU-003 e HU-004. O painel é da HU-006 e a listagem de movimentações da HU-007. A pré-visualização e a impressão do cupom são da HU-016, a lista de pedidos do dia e o cancelamento da HU-017, a relação de itens vendidos da HU-018, a comanda da HU-020 e as mensagens do WhatsApp da HU-021. Esta especificação começa quando o atendente abre a aba `Pedidos` e termina com o pedido e a venda gravados no dia em andamento e o formulário limpo para o próximo.

## Clarifications

### Session 2026-12-01

Decisões tomadas sem o responsável, no modo automático, pela opção recomendada. Os pontos que o protótipo validado já responde seguem o protótipo e não estão aqui. Os demais foram confirmados pelo responsável em 02/12/2026 e estão marcados como decididos, com a alternativa descartada registrada.

- Q: O pedido guarda uma cópia do canal, da forma de pagamento, do valor recebido e do troco, ou lê da venda ligada? → A: Lê da venda ligada. O pedido guarda número, cliente, telefone, observação, horário e itens, e aponta para a venda, que guarda os valores do caixa. Assim não existem dois lugares para o mesmo valor e o cancelamento (HU-017) só precisa estornar a venda. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: copiar tudo para o pedido, como faz o protótipo, o que abriria a chance de o cupom mostrar um valor e o caixa somar outro.
- Q: O que acontece quando o preço de um item muda entre a montagem do pedido na tela e o registro? → A: A tela envia o total que mostrou. O servidor recalcula o total com os preços atuais do cardápio e, se divergir, recusa com `O preço de algum item mudou. Confira o total e registre de novo.`, sem gravar nada. A tela recarrega o cardápio, atualiza os preços das linhas e mantém o resto do pedido. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: gravar com o preço novo sem avisar, o que faria o cliente pagar um valor diferente do combinado, inclusive com troco calculado errado.
- Q: Qual é a quantidade máxima de um item no pedido? → A: 999. Nenhum pedido de marmitaria chega perto, e o teto só barra erro de digitação. Em 999 o botão de aumentar fica desabilitado e tocar no item de novo não muda a quantidade. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: sem teto, que deixaria um toque repetido sem limite chegar a um total absurdo.
- Q: Qual é o tamanho máximo do nome do cliente e da observação? → A: 60 caracteres no nome e 100 na observação, os limites dos campos do protótipo. Com 60 caracteres no nome, a descrição `Pedido N, <cliente>` cabe nos 80 caracteres da descrição da venda da HU-003 para qualquer número de pedido (no máximo 79 caracteres com um número de 10 dígitos), sem mudar aquele limite. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: aumentar o limite da descrição da venda, que mudaria o contrato da HU-003 sem necessidade.
- Q: O que a tela mostra logo depois de registrar, enquanto a pré-visualização do cupom (HU-016) não existe? → A: Limpa o formulário e mostra `Pedido N registrado.`, anunciado a leitor de tela. A HU-016 passa a abrir a pré-visualização do cupom no mesmo momento e retira o aviso (spec 016). Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: não mostrar nada, o que deixaria o atendente sem o número para dizer ao cliente.
- Q: O pedido pode ser registrado com o valor total acima de R$ 99.999,99? → A: Não. O total do pedido é o valor da venda, e a venda tem esse teto (HU-003). A tela mostra `O total do pedido deve ser de no máximo R$ 99.999,99.` junto do total e não envia. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: dividir em duas vendas, que é pagamento dividido, fora do escopo.
- Q: De onde a aba `Pedidos` tira o dia em andamento e o que mostra enquanto carrega? → A: Ao ser exibida, a aba pede o dia atual (HU-001) e os itens ativos do cardápio. Enquanto não chegam, mostra `Carregando os itens do cardápio.` anunciado a leitor de tela, com `Registrar pedido` desabilitado. Se qualquer um dos dois falhar, mostra `Não foi possível carregar o cardápio.` com `Tentar de novo`, que pede os dois outra vez. Trocar de aba descarta o pedido em montagem, como no protótipo validado. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: reaproveitar o dia que a aba de vendas carregou, que pode estar velho se o caixa foi fechado em outra aba.
- Q: O telefone é guardado como foi digitado? → A: Não. A tela aceita a máscara, como `(91) 98888-7777`, tira tudo que não é dígito antes de conferir e enviar, e o servidor só aceita de 10 a 11 dígitos, guardados só com dígitos, como manda o Artigo VIII. Telefone em branco é ausente. Segue o protótipo e a constituição.

## Cenários de Uso e Testes (obrigatório)

### História 1: Montar o pedido com os itens do cardápio (Prioridade: P1)

Como responsável pelo caixa, quero montar o pedido tocando nos itens do cardápio e ajustando as quantidades, vendo o total na hora, para não digitar valores.

**Por que esta prioridade**: é a parte que economiza tempo no balcão. Sem ela não existe pedido.

**Teste independente**: com itens ativos e um inativo no cardápio, abrir a aba `Pedidos`, conferir que o inativo não aparece, tocar nos itens, aumentar, diminuir e remover, e conferir as quantidades, os subtotais e o total a cada mudança, sem registrar nada.

**Critérios de aceite**:

1. **Dado** que estou na tela de pedidos, **quando** toco em um item do cardápio, **então** ele entra no pedido com quantidade 1 e o total é atualizado.
2. **Dado** que o item já está no pedido, **quando** toco nele de novo ou aumento a quantidade, **então** a quantidade sobe e o total acompanha.
3. **Dado** que o item está no pedido, **quando** diminuo até zero ou removo, **então** ele sai do pedido e o total acompanha.
4. **Dado** que o cardápio tem itens inativos, **quando** olho a lista de itens da tela de pedidos, **então** vejo só os ativos.
5. **Dado** que não há itens ativos, **quando** abro a tela de pedidos, **então** vejo `Não há itens ativos. Cadastre itens na aba Cardápio.`.

---

### História 2: Registrar o pedido e lançar a venda no caixa (Prioridade: P1)

Como responsável pelo caixa, quero registrar o pedido com o nome do cliente, o canal e a forma de pagamento, para que ele receba um número e a venda entre no caixa do dia sem eu lançar de novo.

**Por que esta prioridade**: é o objetivo da história. O pedido só vale se a venda entrar no caixa.

**Teste independente**: montar um pedido com dois itens, informar nome, canal e forma de pagamento, registrar, e conferir o número do pedido, a venda nas movimentações do dia com a descrição `Pedido 1, <cliente>`, o canal e a forma de pagamento, e os totais do painel atualizados.

**Critérios de aceite**:

1. **Dado** que informei nome, itens, canal e forma de pagamento, **quando** registro, **então** o pedido recebe um número, a venda aparece nas movimentações do dia e os totais do painel são atualizados.
2. **Dado** que registrei o pedido, **quando** olho a venda lançada, **então** ela tem o valor total do pedido, o canal, a forma de pagamento e a descrição com o número do pedido e o nome do cliente.
3. **Dado** que registrei o pedido, **quando** o preço de um item muda depois no cardápio, **então** o pedido continua com o preço do momento do registro.
4. **Dado** que o pagamento é em dinheiro, **quando** informo o valor recebido, **então** vejo o troco como na venda comum e, ao registrar, a venda guarda o valor recebido e o troco.
5. **Dado** que informei um telefone com DDD e 10 ou 11 números, ou deixei o telefone em branco, **quando** registro, **então** o pedido é registrado normalmente.
6. **Dado** que informei uma observação, **quando** registro, **então** ela fica guardada com o pedido.
7. **Dado** que registrei o pedido, **quando** fecho e reabro o sistema, **então** o pedido e a venda continuam no dia.

---

### História 3: Recusar pedido incompleto ou inválido (Prioridade: P2)

Como responsável pelo caixa, quero que o sistema me diga o que falta antes de registrar, para não lançar um pedido errado no caixa.

**Por que esta prioridade**: protege o caixa e acompanha o registro.

**Teste independente**: tentar registrar sem nome, sem itens, sem canal, sem forma de pagamento, com telefone incompleto e em dinheiro com valor recebido menor que o total, e conferir cada mensagem junto do campo e que nada foi gravado, nem pedido nem venda.

**Critérios de aceite**:

1. **Dado** que falta o nome do cliente, os itens, o canal ou a forma de pagamento, **quando** tento registrar, **então** vejo o que falta e nada é registrado.
2. **Dado** que o pagamento é em dinheiro e o valor recebido é menor que o total, **quando** tento registrar, **então** vejo que o valor é insuficiente e nada é registrado.
3. **Dado** que informei um telefone com menos de 10 números, **quando** tento registrar, **então** vejo que o telefone está incompleto e nada é registrado.
4. **Dado** que um item do pedido foi inativado ou teve o preço alterado depois que montei o pedido, **quando** tento registrar, **então** vejo o aviso, nada é registrado e o pedido é atualizado para eu conferir.
5. **Dado** que deixei a tela aberta antes do fechamento do caixa, **quando** tento registrar, **então** o pedido é recusado, nada é gravado no dia novo e a tela passa a mostrar o dia em andamento atual, com o pedido montado ainda no formulário.
6. **Dado** que o pedido foi recusado, **quando** olho o formulário, **então** o que eu montei e digitei continua preenchido.

---

### História 4: Numerar os pedidos do dia e montar o próximo (Prioridade: P2)

Como responsável pelo caixa, quero que cada pedido receba o número seguinte do dia e que a tela fique pronta para o próximo, para atender a fila sem recarregar nada.

**Por que esta prioridade**: o número é o que o atendente fala para o cliente e para a cozinha. Depende da História 2.

**Teste independente**: registrar três pedidos seguidos e conferir os números 1, 2 e 3 e o formulário limpo a cada um; fechar o caixa, registrar um pedido no dia novo e conferir o número 1.

**Critérios de aceite**:

1. **Dado** que registrei o pedido, **quando** a tela é limpa, **então** posso montar o próximo, e o número seguinte é o anterior mais 1.
2. **Dado** que começou um novo dia, **quando** registro o primeiro pedido, **então** ele recebe o número 1.
3. **Dado** que estou com o envio em andamento, **quando** toco de novo em `Registrar pedido`, **então** o segundo toque é ignorado e só um pedido é registrado.
4. **Dado** que montei parte de um pedido, **quando** escolho `Limpar pedido`, **então** o formulário volta vazio sem registrar nada.

---

### História 5: Buscar itens pelo nome (Prioridade: P3)

Como responsável pelo caixa, quero digitar parte do nome de um item, para achá-lo rápido quando o cardápio é grande.

**Por que esta prioridade**: ganho de velocidade, não de correção.

**Teste independente**: com o cardápio de exemplo, digitar parte de um nome em maiúsculas e sem acento e conferir que só os itens que combinam aparecem; digitar algo que não existe e conferir a mensagem.

**Critérios de aceite**:

1. **Dado** que digito parte do nome de um item na busca, **quando** olho o cardápio na tela, **então** vejo só os itens que combinam.
2. **Dado** que nenhum item combina com a busca, **quando** olho o cardápio, **então** vejo `Nenhum item combina com a busca.`.
3. **Dado** que filtrei a busca, **quando** registro o pedido ou escolho `Limpar pedido`, **então** a busca volta vazia.

---

### Casos de Borda

- Busca sem diferenciar maiúsculas de minúsculas nem acentos: `REFRIGER` acha `Refrigerante lata`, e `feijao` acha `Feijão`. Espaços nas pontas da busca são ignorados.
- Item que já está no pedido e some da busca continua no pedido: a busca só filtra a lista de escolha.
- Quantidade 999: o botão de aumentar fica desabilitado e tocar no item de novo mantém 999.
- Diminuir com quantidade 1: a linha sai do pedido, como `Remover`.
- Total acima de R$ 99.999,99: a tela mostra a mensagem junto do total e não envia.
- Nome do cliente só com espaços: vale como ausente e é recusado. Espaços nas pontas do nome e da observação são removidos.
- Observação vazia ou só com espaços: o pedido é aceito sem observação.
- Telefone com máscara, como `(91) 98888-7777`: aceito, guardado como `91988887777`. Com 9 dígitos ou 12 dígitos: recusado.
- Pedido em dinheiro com valor recebido igual ao total: aceito com troco zero.
- Pagamento que não é dinheiro: a calculadora some e o valor recebido digitado é descartado.
- Item inativado ou com preço alterado em outra aba, depois de montado o pedido: recusa sem gravar, e a tela recarrega o cardápio.
- Dois pedidos registrados quase ao mesmo tempo: recebem números diferentes e seguidos, sem repetir nem pular.
- Pedido cancelado pela HU-017: o número dele não é reaproveitado, e o próximo segue o maior número do dia.
- Dia iniciado em data anterior à de hoje, ainda em andamento: o pedido é aceito e a numeração continua a do dia, porque o aviso da HU-001 não bloqueia lançamentos.
- Fechamento do caixa e registro do pedido ao mesmo tempo: ou o pedido entra antes do fechamento e conta nos valores do dia, ou entra depois e é recusado.
- Falha de rede ou erro inesperado ao registrar: nada fica pela metade, a tela mostra `Não foi possível registrar o pedido. Tente de novo.` e mantém o pedido montado.
- Falha ao carregar o cardápio: a tela mostra `Não foi possível carregar o cardápio.` com `Tentar de novo`, e o botão `Registrar pedido` fica desabilitado até o cardápio chegar.
- Mudança feita na aba `Cardápio`: ao voltar à aba `Pedidos`, a tela pede o cardápio de novo.
- Venda do pedido no formulário de venda manual: não existe; a venda só nasce do registro do pedido.

## Requisitos (obrigatório)

### Requisitos Funcionais

- **FR-001**: A aba `Pedidos` MUST mostrar só os itens ativos do cardápio (HU-014), com nome e preço, e pedir o cardápio de novo sempre que a aba volta a ser exibida.
- **FR-002**: Tocar em um item MUST acrescentá-lo ao pedido com quantidade 1 ou, se já estiver no pedido, aumentar a quantidade em 1, até o máximo de 999.
- **FR-003**: Cada linha do pedido MUST mostrar o nome, o preço unitário, a quantidade com os botões de diminuir e aumentar, o subtotal e `Remover`. Diminuir de 1 ou remover MUST tirar a linha do pedido. As linhas ficam na ordem em que foram acrescentadas.
- **FR-004**: O total MUST ser a soma de preço por quantidade de cada linha, atualizado a cada mudança, em centavos exatos.
- **FR-005**: A busca MUST filtrar a lista de itens ativos por parte do nome, sem diferenciar maiúsculas de minúsculas nem acentos, e MUST NOT alterar o pedido montado.
- **FR-006**: O nome do cliente MUST ser obrigatório, com no máximo 60 caracteres depois de remover os espaços das pontas.
- **FR-007**: O telefone MUST ser opcional. Quando informado, MUST ter 10 ou 11 dígitos depois de retirar o que não é dígito, e MUST ser guardado só com dígitos. Telefone em branco vale como ausente.
- **FR-008**: O pedido MUST ter ao menos um item, cada um com quantidade inteira de 1 a 999, sem o mesmo item em duas linhas.
- **FR-009**: O canal de venda e a forma de pagamento MUST ser obrigatórios e seguir as listas da HU-003.
- **FR-010**: Quando a forma de pagamento é dinheiro, a tela MUST mostrar a calculadora de troco da HU-004 com o total do pedido, e o valor recebido MUST ser obrigatório e não menor que o total. Nas outras formas, a calculadora MUST sumir e o valor recebido MUST ser descartado.
- **FR-011**: A observação MUST ser opcional, com no máximo 100 caracteres, e um texto só com espaços MUST valer como ausente.
- **FR-012**: A tela MUST validar todos os campos antes de enviar e mostrar de uma vez tudo o que falta ou está inválido, cada mensagem junto do campo, e MUST NOT enviar o pedido nesse caso.
- **FR-013**: Ao registrar, o sistema MUST, numa única operação no dia em andamento: conferir que o dia é o dia em andamento, conferir que cada item está ativo no cardápio, recalcular o total com os preços atuais, dar ao pedido o próximo número do dia, gravar o horário do servidor, gravar cada item com o nome e o preço do momento, e lançar a venda ligada ao pedido. Ou tudo é gravado, ou nada é.
- **FR-014**: A venda lançada pelo pedido MUST ter o valor igual ao total do pedido, o canal e a forma de pagamento escolhidos, o valor recebido e o troco quando for dinheiro, a origem `pedido` e a descrição `Pedido N, <cliente>`, e MUST seguir as mesmas regras e restrições da venda da HU-003 e da HU-004.
- **FR-015**: O número do pedido MUST ser o maior número do dia mais 1, começando em 1 em cada dia novo, sem repetir nem pular entre pedidos registrados ao mesmo tempo. Pedido cancelado continua ocupando o número.
- **FR-016**: O horário do pedido MUST ser o mesmo da venda ligada, definido pelo servidor no fuso do restaurante, e MUST NOT ser enviado pela tela.
- **FR-017**: O preço gravado em cada item do pedido MUST NOT mudar quando o preço ou o nome do item mudar no cardápio, nem quando o item for inativado.
- **FR-018**: IF o total que a tela mostrou divergir do total recalculado pelo servidor, THEN o sistema MUST recusar com `O preço de algum item mudou. Confira o total e registre de novo.`, sem gravar nada, e a tela MUST recarregar o cardápio, atualizar o preço das linhas e manter o restante do pedido.
- **FR-019**: IF algum item do pedido não existir ou estiver inativo no momento do registro, THEN o sistema MUST recusar com `Um item escolhido não está mais disponível no cardápio.` junto dos itens, sem gravar nada, e a tela MUST recarregar o cardápio e tirar do pedido as linhas cujo item não está mais ativo.
- **FR-020**: IF o dia exibido estiver encerrado ou não for mais o dia em andamento, THEN o sistema MUST recusar com a mensagem de dia encerrado da HU-002, sem gravar nada, e a tela MUST mostrar o dia em andamento atual mantendo o pedido montado, como no registro de venda da HU-003.
- **FR-021**: As recusas MUST ter mensagem fixa e documentada no contrato, e a recusa de campo MUST indicar o campo, como na HU-003 As recusas que não são de campo (preço alterado, dia encerrado, dia não encontrado, falha de envio) MUST aparecer anunciadas a leitor de tela acima de `Registrar pedido`, e nenhuma mensagem MUST mover o foco.
- **FR-022**: Depois de um registro com sucesso, a tela MUST limpar o formulário, a busca e o pedido montado, e mostrar `Pedido N registrado.` anunciado a leitor de tela, até o próximo item tocado, o próximo envio ou `Limpar pedido`. Depois de uma recusa, a tela MUST manter o que foi montado e digitado. Com a HU-016 (spec 016, T026), o aviso é retirado e a janela do pedido com o cupom abre no lugar dele.
- **FR-023**: Enquanto o envio está em andamento, o botão `Registrar pedido` MUST ficar desabilitado e novos toques MUST ser ignorados. Ele volta a ficar habilitado ao fim do envio, com sucesso ou recusa.
- **FR-024**: `Limpar pedido` MUST esvaziar o pedido, os campos, as mensagens e a busca, sem gravar nada.
- **FR-025**: A venda do pedido MUST aparecer na listagem de movimentações (HU-007) e nos totais do painel (HU-006) do dia, que os mostram ao voltar à aba de vendas do dia. A aba `Pedidos` não mostra o painel nem a listagem.
- **FR-026**: Ao ser exibida, a aba `Pedidos` MUST pedir o dia em andamento e os itens ativos do cardápio, mostrar `Carregando os itens do cardápio.` enquanto não chegam e, se algum falhar, `Não foi possível carregar o cardápio.` com `Tentar de novo`. `Registrar pedido` MUST ficar desabilitado enquanto os dois não chegaram. Com cargas sobrepostas, só a resposta da mais recente MUST ser aplicada. Trocar de aba MUST descartar o pedido em montagem, como no protótipo.
- **FR-027**: O registro MUST exigir sessão de administrador e, sem sessão válida, MUST responder `401` antes de qualquer outra verificação. A autenticação é entregue pela HU-013; a rota entra no teste de rotas protegidas dela.

### Entidades-Chave

- **Pedido**: o que o cliente pediu num dia de caixa. Tem número no dia, horário, nome do cliente, telefone opcional, observação opcional, os itens do pedido e a venda ligada. Pertence a exatamente um dia e a exatamente uma venda.
- **Item do pedido**: uma linha do pedido. Aponta para o item do cardápio e guarda o nome e o preço unitário do momento do registro e a quantidade. O subtotal é preço por quantidade.
- **Venda do pedido**: o lançamento do tipo venda da HU-003, com origem `pedido`, que leva o valor total, o canal, a forma de pagamento, o valor recebido e o troco, e é a única fonte dos totais do caixa.
- **Item do cardápio**: o item da HU-014, com nome, preço e situação ativa ou inativa. Só os ativos entram em pedido novo.

## Critérios de Sucesso (obrigatório)

### Resultados Mensuráveis

- **SC-001**: O atendente registra um pedido sem digitar nenhum valor em reais além do valor recebido em dinheiro: itens, preços, total e troco vêm do cardápio e do cálculo do sistema em 100% dos pedidos.
- **SC-002**: 100% dos pedidos registrados têm exatamente uma venda ligada, com valor igual à soma de preço gravado por quantidade dos itens.
- **SC-003**: 100% das tentativas sem nome, sem itens, sem canal, sem forma de pagamento, com telefone incompleto ou com valor recebido insuficiente são recusadas com o campo indicado e sem gravar pedido nem venda.
- **SC-004**: Os números dos pedidos de cada dia formam a sequência 1, 2, 3 e assim por diante, sem repetição nem lacuna, inclusive com registros simultâneos.
- **SC-005**: Zero pedidos e zero vendas de pedido gravados em dia encerrado.
- **SC-006**: Mudar o preço de um item no cardápio altera 0 pedidos já registrados.
- **SC-007**: Um segundo toque em `Registrar pedido` durante o envio nunca gera um segundo pedido.

## Assumptions

- O cardápio, a listagem dos itens ativos e a inativação são da HU-014, sobre a tabela `item_cardapio` (migration V1). A tela lê os itens ativos por `GET /api/v1/itens-cardapio`, com os nomes técnicos da spec 014.
- O dia em andamento e a leitura do dia atual são da HU-001, a guarda de dia encerrado da HU-002, o registro de venda da HU-003 e o valor recebido e o troco da HU-004. Esta história os reaproveita por dentro do servidor, sem passar pela rota de venda manual.
- A pré-visualização do cupom é da HU-016, a lista de pedidos do dia e o cancelamento da HU-017, a relação de itens vendidos da HU-018, a comanda das HU-020 e HU-022 e as mensagens do WhatsApp da HU-021. Elas leem o que esta história grava. O protótipo já mostra essas partes na mesma aba, e cada uma entra na aplicação com a sua história.
- Cancelado é um estado do pedido que vem do estorno da venda ligada, definido pela HU-017 e exposto como `cancelado` e `canceladoEm` no `PedidoDTO` pela HU-016. Nesta história nenhum pedido está cancelado, mas a numeração já conta os pedidos de qualquer estado.
- O detalhe do dia encerrado (HU-010) lê os pedidos gravados aqui, com os campos que o contrato dele já define.
- Data e hora usam o fuso do restaurante configurado no servidor.
- Existe um único caixa, um único restaurante e um único perfil, o de administrador.
- O protótipo validado traz a aba `Pedidos` em `prototipo/src/componentes/Pedidos.jsx`. A spec segue os textos dele. As diferenças estão no plano: o aviso `Pedido N registrado.` até a HU-016, que o troca pela janela do cupom, a recusa por preço alterado e os textos de carregamento do cardápio, que o protótipo não tem por não ter servidor.
