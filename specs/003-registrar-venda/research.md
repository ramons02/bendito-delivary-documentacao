# Pesquisa e Decisões: Registrar venda

Fase 0 do plano. Cada decisão resolve uma incógnita do contexto técnico.

## Venda como lançamento em uma rota única

- **Decisão**: a venda é um lançamento do tipo `VENDA`, criado por `POST /api/v1/dias/{diaId}/lancamentos`, com o tipo no corpo. A tabela de lançamentos já existe pela HU-001, e esta história acrescenta `canal`, `formaPagamento`, `descricao` e `origem`. Nesta história a rota só aceita o tipo `VENDA`.
- **Justificativa**: a HU-002 já definiu a rota de lançamentos e a guarda que a protege, e a HU-005 vai criar a saída no mesmo recurso. Uma rota por tipo duplicaria a guarda do dia e o contrato de erro.
- **Alternativas consideradas**: uma rota `/vendas` separada de `/saidas`, que repetiria a guarda e fragmentaria o recurso do dia. Uma tabela por tipo, o que obrigaria somar duas tabelas em todo total do painel e na listagem cronológica.

## Valor como texto decimal

- **Decisão**: o valor chega como texto com ponto e até duas casas, é validado pela classe de validação e guardado como decimal com duas casas. A resposta devolve o valor também como texto.
- **Justificativa**: o `GlobalExceptionHandler` não trata erro de leitura do corpo, então um texto no lugar de um número cairia em `500`. Recebendo texto, o formato inválido vira recusa de campo com mensagem fixa. Texto também evita erro de ponto flutuante e combina com o tratamento de valores financeiros do contrato da HU-002.
- **Alternativas consideradas**: receber número e aceitar o `500` genérico em caso de formato inválido, o que contraria a regra de mostrar qual campo corrigir. Acrescentar um tratamento de leitura de corpo ao handler, que muda o `core/` por causa de um módulo, contra o Artigo XII.

## Limite do valor

- **Decisão**: o valor vai de R$ 0,01 a R$ 99.999,99, com duas casas decimais. A coluna aceita esse intervalo e a validação da aplicação o confere antes.
- **Justificativa**: a regra da constituição só exige valor maior que zero. Um teto evita erro de digitação, como zeros a mais, que distorceria o caixa, e cabe folgado na coluna decimal. Nenhuma venda de marmitaria se aproxima dele.
- **Alternativas consideradas**: sem teto, que deixa o erro de digitação passar. Um teto próximo do ticket médio, que recusaria venda legítima de encomenda grande.

## Descrição

- **Decisão**: opcional, até 80 caracteres, com os espaços das pontas removidos. Texto vazio ou só com espaços é gravado como ausente.
- **Justificativa**: 80 é o limite do campo no protótipo, então o comportamento da tela é preservado. Gravar ausente em vez de vazio mantém um único jeito de dizer "sem descrição".
- **Alternativas consideradas**: sem limite, o que deixaria a listagem quebrar em telas pequenas. Gravar texto vazio, que criaria dois estados para o mesmo significado.

## Erro de campo com FieldValidationException

- **Decisão**: os erros de campo usam `FieldValidationException`, que responde `400` no formato `ErrorResponse`, com `[campo] mensagem`. O servidor informa o primeiro campo com problema, e a tela valida todos antes de enviar.
- **Justificativa**: a história exige mostrar qual campo falta, e o texto entre colchetes identifica o campo sem criar formato novo. Uma exceção carrega um único campo, então o servidor devolve um por vez. A tela cobre o caso comum de vários campos errados antes de chamar a API.
- **Alternativas consideradas**: `NegocioException`, como o módulo `cardapio` faz, que responde `422` sem identificar o campo e obrigaria a tela a deduzi-lo pelo texto. Acrescentar uma lista de erros ao handler, que muda o `core/`.

## Recusa em dia encerrado

- **Decisão**: o serviço chama a guarda `DiaLancamentoGuard` da HU-002, que trava a linha do dia, confere que é o dia em andamento e só então deixa gravar, na mesma transação. A mensagem e o erro são os da HU-002, definidos uma única vez na constante da guarda.
- **Justificativa**: reaproveita a garantia contra a corrida entre fechamento e lançamento, sem segunda implementação. Uma única constante evita duas redações da mesma recusa.
- **Alternativas consideradas**: validar o estado do dia só na aplicação antes da inserção, o que deixa uma janela entre a validação e a gravação. Repetir a checagem dentro do módulo de lançamento, que duplicaria a regra.

## Horário da venda

- **Decisão**: o servidor grava o momento do registro com o relógio e o fuso do restaurante, a partir de um `Clock` injetado, e a tela nunca envia horário. A coluna guarda data e hora com fuso.
- **Justificativa**: evita depender do relógio do dispositivo do operador, como na HU-001 e na HU-002, e o `Clock` injetado permite testar o horário de forma determinística.
- **Alternativas consideradas**: aceitar o horário da tela, que varia por dispositivo e permite adulterar o caixa. Usar o relógio do banco, que dificulta o teste unitário do serviço.

## Origem da venda e a HU-015

- **Decisão**: o lançamento tem uma coluna `origem`, com padrão `MANUAL`. A rota desta história sempre grava `MANUAL` e não aceita o campo no corpo. A HU-015 reaproveita a regra de registro por dentro do back-end, na mesma transação do pedido, com `origem` igual a `PEDIDO`, e acrescenta a ligação com o pedido na migration dela.
- **Justificativa**: permite que o contrato de leitura já traga a origem e que a venda automática do pedido não passe pela rota pública, sem implementar nada do pedido agora.
- **Alternativas consideradas**: criar já a coluna de pedido, que ligaria esta história a uma tabela que ainda não existe. Deixar a HU-015 criar a coluna de origem, o que obrigaria alterar o contrato de leitura mais tarde.

## Envio duplicado

- **Decisão**: o servidor não deduplica. A tela desabilita a confirmação enquanto o envio está em andamento.
- **Justificativa**: duas vendas iguais em sequência podem ser legítimas, como dois clientes que pedem a mesma marmita. Uma chave de idempotência complicaria o contrato sem ganho para um caixa único.
- **Alternativas consideradas**: chave de idempotência por envio, que protegeria a retentativa de rede mas exige armazenar chaves. Janela de tempo para recusar vendas iguais, que bloquearia venda legítima.

## Classificação em dinheiro e digital

- **Decisão**: a venda guarda apenas a forma de pagamento. Dinheiro e as demais formas formam dois grupos disjuntos, e os totais são calculados na leitura, pelas fórmulas do Artigo VIII, na HU-006.
- **Justificativa**: guardar um campo derivado, como "entra na gaveta", criaria um segundo lugar para a mesma regra, que poderia divergir da forma de pagamento.
- **Alternativas consideradas**: gravar um indicador de gaveta na venda, que duplica informação e exige correção em cascata se a regra mudar.

## Fuso do restaurante

- **Decisão**: o `Clock` do serviço usa o fuso do restaurante, vindo da variável `TZ` do ambiente, documentada no repositório de infra.
- **Justificativa**: é o mesmo mecanismo da HU-001 e da HU-002, sem configuração nova.
- **Alternativas consideradas**: um fuso fixo no código, que quebra se o restaurante mudar de região.

## Estratégia de testes

- **Decisão**: unitários do serviço e da validação com JUnit 5 e Mockito. Ponta a ponta de API com PostgreSQL real via Testcontainers, incluindo a corrida com o fechamento. Vitest para o formulário e o serviço do front-end. Playwright em computador e em largura de celular.
- **Justificativa**: é o que o Artigo XI exige para toda funcionalidade.
- **Alternativas consideradas**: verificação manual fora do repositório, que a constituição não aceita como substituta da suíte.
