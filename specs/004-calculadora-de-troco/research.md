# Pesquisa e Decisões: Calculadora de troco

Fase 0 do plano. Cada decisão resolve uma incógnita do contexto técnico.

## Valor recebido obrigatório em dinheiro

- **Decisão**: o servidor exige `valorRecebido` em toda venda em dinheiro e o recusa quando é menor que o valor da venda, com o campo indicado. Decisão do usuário de 2026-12-01.
- **Justificativa**: a regra da história diz que o valor recebido não pode ser menor que o da venda, e a listagem da HU-007 e o cupom da HU-016 mostram valor recebido e troco. Só a validação no servidor garante isso para qualquer cliente da API.
- **Alternativas consideradas**: deixar o valor recebido opcional, o que deixaria listagem e cupom sem troco em parte das vendas e a regra só na tela.

## Troco calculado e gravado pelo servidor

- **Decisão**: a tela envia só `valorRecebido`. O servidor calcula `troco = valorRecebido - valor` em `BigDecimal` e grava os dois. A tela calcula o troco só como prévia, em centavos inteiros.
- **Justificativa**: uma única fonte de verdade evita divergência entre tela, banco e cupom, e o decimal exato evita erro de ponto flutuante.
- **Alternativas consideradas**: a tela calcular e enviar o troco, o que exigiria o servidor conferir a conta e abriria divergência.

## Valor recebido fora do dinheiro

- **Decisão**: `valorRecebido` em forma de pagamento diferente de `DINHEIRO` é recusado com `[valorRecebido] O valor recebido só vale para pagamento em dinheiro.` Nessas formas os dois campos ficam nulos, garantido por restrição no banco.
- **Justificativa**: evita gravar recebido e troco em PIX, cartão, voucher ou pago online, e esconde menos erro da tela do que ignorar o campo.
- **Alternativas consideradas**: ignorar o campo em silêncio, o que mascararia um defeito da tela.

## Ordem das verificações

- **Decisão**: `tipo`, `valor`, `canal`, `formaPagamento`, `valorRecebido`, `descricao`. A descrição continua por último, como na HU-003, e o `valorRecebido` só é conferido depois de `valor` e `formaPagamento`, de que depende.
- **Justificativa**: preserva o comportamento da HU-003 para quem não usa o campo e mantém uma ordem previsível e testável.
- **Alternativas consideradas**: conferir o valor recebido logo depois do valor, o que exigiria a forma de pagamento antes de ela ser validada.

## Dados e restrições no banco

- **Decisão**: a migration V5 `adiciona_recebimento_em_dinheiro_em_lancamento` acrescenta as colunas `valor_recebido` e `troco`, anuláveis e com a mesma precisão do `valor`. Antes de criar as restrições, preenche as vendas em dinheiro já gravadas com `valor_recebido` igual ao `valor` e `troco` zero. As restrições garantem o par preenchido e coerente em dinheiro, o par nulo nos demais casos e o teto de 99999.99.
- **Justificativa**: a V4 é da HU-003, e a V5 não pode quebrar linhas existentes. Completar as vendas antigas com troco zero não inventa troco, porque o dinheiro em gaveta usa só o `valor`.
- **Alternativas consideradas**: restrição só na aplicação, que não protege contra gravação direta. Deixar as vendas antigas fora da restrição, o que criaria dois estados para o mesmo tipo de venda.

## Totais não usam recebido nem troco

- **Decisão**: o dinheiro em gaveta soma só `valor`. `valorRecebido` e `troco` são informação de conferência e de cupom.
- **Justificativa**: Artigo VIII e a regra da HU, em que entra o valor da venda e o troco é a diferença já devolvida.
- **Alternativas consideradas**: somar o recebido e subtrair o troco, que daria o mesmo número com mais risco de erro.

## Comportamento da tela

- **Decisão**: a calculadora aparece só em Dinheiro. Trocar a forma descarta o recebido. Os atalhos são valor exato (só com o valor da venda válido) e notas de R$ 10, 20, 50, 100 e 200, como no protótipo (`BlocoTroco.jsx`). O resultado é anunciado em região de aviso para leitores de tela. Depois do sucesso, o recebido é limpo junto do formulário.
- **Justificativa**: espelha o protótipo validado e evita carregar o recebido de uma venda para outra.
- **Alternativas consideradas**: manter o recebido ao trocar de forma, o que poderia gravar um valor que o operador não vê.

## Reaproveitamento pelo pedido

- **Decisão**: a regra de valor recebido, troco e recusa fica em `LancamentoService`, e a HU-015 a reaproveita por dentro do back-end para o pedido em dinheiro, com origem `PEDIDO`. A tela do pedido reaproveita o componente `BlocoTroco`.
- **Justificativa**: uma única implementação da regra financeira (Artigo XII).
- **Alternativas consideradas**: duplicar a regra no módulo de pedido.

## Estratégia de testes

- **Decisão**: teste unitário de `LancamentoValidation` e do serviço, teste de regressão da migration V5 sobre as vendas em dinheiro anteriores, ponta a ponta de API com PostgreSQL real, das recusas, da gravação, dos totais e das restrições do banco, Vitest para `calcularTroco`, `BlocoTroco`, `FormVenda` e `lancamentoService`, e Playwright em computador e em largura de celular.
- **Justificativa**: é o que o Artigo XI exige para toda funcionalidade.
- **Alternativas consideradas**: verificação manual, que a constituição não aceita como substituta da suíte.
