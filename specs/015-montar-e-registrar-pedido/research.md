# Pesquisa e Decisões: Montar e registrar pedido

Fase 0 do plano. Cada decisão resolve uma incógnita do contexto técnico.

## Relação entre pedido e venda

- **Decisão**: o pedido é uma tabela própria, `pedido`, com a coluna `lancamento_id` obrigatória e única, que aponta para a venda do dia (tabela `lancamento` das HU-001 e HU-003). Um pedido tem exatamente uma venda, e uma venda tem no máximo um pedido. O pedido guarda número, cliente, telefone, observação e horário; os itens ficam em `item_pedido`. Valor, canal, forma de pagamento, valor recebido e troco ficam só na venda e são lidos dela por junção.
- **Justificativa**: o Artigo VIII diz que registrar o pedido lança uma venda e que cancelar o pedido é estornar essa venda. Com os valores do caixa só na venda, o painel, a listagem, o fechamento e o histórico continuam somando uma única tabela, e o pedido nunca diverge do caixa. A chave fica no pedido porque a venda já existe sem pedido (venda manual), e a HU-017 acha o pedido de uma venda estornada por `lancamento_id`.
- **Alternativas consideradas**: copiar canal, forma, recebido e troco para o pedido, como o protótipo, que cria dois lugares para o mesmo valor. Pôr `pedido_id` no lançamento, que obrigaria alterar a tabela de lançamentos de novo e criaria referência circular na gravação.

## Como o pedido lança a venda

- **Decisão**: `PedidoService.registrar` chama `ILancamentoService.registrarVenda(diaId, entrada, OrigemLancamento.PEDIDO)`, uma sobrecarga nova do método da HU-003. A versão de dois argumentos, usada pela rota de venda manual, continua com a mesma assinatura e passa a delegar com `OrigemLancamento.MANUAL`. O enum `OrigemLancamento` (`MANUAL`, `PEDIDO`) nasce nesta história em `business/lancamento`. As duas assinaturas levam `@Transactional`, e a transação do pedido, aberta em `PedidoService.registrar`, é a que vale (propagação padrão).
- **Justificativa**: reaproveita a validação da venda, a guarda do dia, o cálculo do troco e o horário do `Clock`, como as specs 003, 004 e 005 previram ("a HU-015 chama `registrarVenda` direto"). A sobrecarga não muda a assinatura nem as regras do método existente. As duas assinaturas são públicas e chamadas de fora da classe, então a anotação de transação vale nas duas (lição da chamada interna).
- **Alternativas consideradas**: um método `registrarVendaDoPedido` com outro nome, equivalente, mas que contradiria o texto das specs 003 e 005. Gravar o lançamento direto pelo repositório do pedido, que duplicaria a regra do troco e a guarda.

## Validação em duas etapas

- **Decisão**: primeiro os campos do corpo, sem banco, na ordem `cliente`, `telefone`, `itens`, `total`, `canal`, `formaPagamento`, `valorRecebido`, `observacao`. Depois a existência e o estado do dia, pela guarda. Depois os itens no cardápio, a comparação do total e só então a numeração e a gravação. Corpo inválido responde `400` mesmo que o dia não exista ou esteja encerrado, como na HU-003.
- **Justificativa**: mantém a ordem das specs de lançamento (campos, dia, gravação) e só consulta o cardápio sob a trava do dia. O valor recebido é comparado com o `total` enviado, já válido; se o total enviado divergir do recalculado, a recusa por preço alterado vem depois e nada é gravado.
- **Alternativas consideradas**: conferir o cardápio antes do dia, o que devolveria erro de item para um dia já encerrado e daria duas respostas para a mesma tela velha.

## Total enviado pela tela e preço alterado

- **Decisão**: a tela envia `total`, o valor que mostrou. O servidor lê os itens do cardápio com `FOR SHARE`, recalcula o total com os preços atuais e, se divergir, recusa com `422` e `O preço de algum item mudou. Confira o total e registre de novo.` (`BusinessException`, formato `ApiResponse`). Se algum item não existir ou estiver inativo, recusa com `400` e `[itens] Um item escolhido não está mais disponível no cardápio.`. Nos dois casos a tela recarrega o cardápio.
- **Justificativa**: lição da HU-008: a escrita reenvia o valor que a tela mostrou e o servidor o recalcula sob a trava. Em dinheiro, o troco calculado pelo atendente depende desse total. O `FOR SHARE` impede que uma edição de preço feita ao mesmo tempo grave entre a leitura e o fim da transação do pedido.
- **Alternativas consideradas**: gravar o preço atual sem avisar. A tela enviar os preços de cada item, que deixaria a tela definir o preço gravado.

## Numeração do pedido no dia

- **Decisão**: `numero = COALESCE(MAX(numero), 0) + 1` dos pedidos do dia, calculado depois que a guarda trava a linha do dia (`FOR UPDATE`). A restrição única `(dia_id, numero)` é a rede de proteção. Pedido cancelado continua ocupando o número.
- **Justificativa**: a trava do dia já serializa todos os lançamentos do dia, então dois pedidos simultâneos nunca leem o mesmo máximo. Segue o protótipo, que usa o maior número do dia mais 1.
- **Alternativas consideradas**: uma sequência do banco por dia, que exigiria criar e descartar sequências. Contar os pedidos do dia, que repetiria número se um dia um pedido fosse apagado.

## Preço e nome gravados no item do pedido

- **Decisão**: `item_pedido` guarda `item_cardapio_id`, `nome`, `preco_unitario`, `quantidade` e `posicao`. O subtotal é calculado na leitura (`preco_unitario * quantidade`).
- **Justificativa**: o Artigo VIII manda gravar o preço; a HU-018 agrupa pelo nome gravado no pedido; a posição mantém a ordem em que o atendente montou o pedido, para o cupom (HU-016) e a comanda (HU-020).
- **Alternativas consideradas**: ler nome e preço do cardápio, o que mudaria pedidos antigos quando o cardápio muda.

## Identificadores e números do corpo como texto

- **Decisão**: `itemCardapioId` e `quantidade` são lidos pelo DTO de entrada como texto (o Jackson converte o número JSON em texto) e validados pela `PedidoValidation`. `itemCardapioId` segue a regra do `IdRotaFormato` da HU-007 (dígitos ASCII no alcance de `Long`, zeros à esquerda aceitos). `quantidade` só aceita dígitos ASCII, de 1 a 999. `total` e `valorRecebido` são texto decimal, como o `valor` da HU-003.
- **Justificativa**: lição das HU-003 e HU-009: campo tipado que recebe texto inválido vira erro de leitura e `500`. Lido como texto, vira recusa de campo com mensagem fixa.
- **Alternativas consideradas**: `Long` e `Integer` no DTO, que deixaria `"abc"` cair no `500` genérico.

## Telefone

- **Decisão**: a tela tira tudo que não é dígito antes de validar e enviar. O servidor apara as pontas, trata vazio como ausente e só aceita `^[0-9]{10,11}$`, gravando como veio. Restrição no banco com a mesma expressão.
- **Justificativa**: Artigo VIII (guardado só com dígitos, DDD e 10 ou 11 números) e protótipo (`soDigitos`, `telefoneValido`).
- **Alternativas consideradas**: o servidor também tirar a máscara, que aceitaria lixo como `91a98888b7777`.

## Tela da aba Pedidos

- **Decisão**: `PedidosPage` pede o dia atual (HU-001) e os itens ativos do cardápio (HU-014) ao ser exibida, e passa os itens a `CardapioPedido` (lista com busca) e o dia a `FormPedido` (pedido atual). As regras puras (acrescentar, mudar quantidade, total em centavos, filtro sem acento, validação, montagem do corpo, atualização das linhas pelo cardápio novo) ficam em `utils/pedido.js`, testadas sem tela. O estado usa `useReducer` e vive na página; trocar de aba descarta o pedido em montagem, como no protótipo. O `BlocoTroco` da HU-004 é reaproveitado com o total do pedido e a mensagem de erro recebida por propriedade.
- **Justificativa**: Artigo VII (estado com os ganchos do React) e o desenho do protótipo, que tem as mesmas duas colunas.
- **Alternativas consideradas**: guardar o pedido em montagem acima das abas, o que diverge do protótipo validado sem pedido do cliente.

## Depois do registro, antes da HU-016

- **Decisão**: a tela limpa o formulário e a busca e mostra `Pedido N registrado.` em `role="status"`. A HU-016 acrescenta a pré-visualização do cupom no mesmo ponto, com o `PedidoDTO` da resposta, e retira o aviso (spec 016).
- **Justificativa**: o atendente precisa do número para o cliente. A resposta já traz tudo o que o cupom usa, então a HU-016 não precisa de leitura nova para o pedido recém-registrado.
- **Alternativas consideradas**: esperar a HU-016 para entregar a tela, o que prenderia esta história a outra sem necessidade.

## Painel e listagem do dia

- **Decisão**: a aba `Pedidos` não chama o resumo (HU-006) nem a listagem (HU-007). As duas são pedidas de novo quando a aba de vendas do dia volta a ser exibida, como as specs 006 e 007 já definem. A spec 006 dizia que a HU-015 pediria o resumo depois de registrar; o texto dela é ajustado nesta entrega, porque o painel não está montado na aba de pedidos.
- **Justificativa**: pedir um resumo que nenhuma tela mostra seria tráfego sem efeito.
- **Alternativas consideradas**: manter o painel montado e escondido, que diverge do protótipo.

## Estratégia de testes

- **Decisão**: unitários de validação, mensagens e serviço com JUnit 5 e Mockito. Ponta a ponta de API com PostgreSQL real via Testcontainers, incluindo restrições do banco, numeração simultânea e corrida com o fechamento. Vitest para `utils/pedido.js`, `pedidoService` e os componentes. Playwright em computador e em largura de celular.
- **Justificativa**: Artigo XI.
- **Alternativas consideradas**: nenhuma; a constituição não aceita verificação manual no lugar da suíte.
