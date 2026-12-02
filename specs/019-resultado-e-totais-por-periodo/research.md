# Pesquisa: Resultado do dia e totais por período

Fase 0 do plano. Não restou nenhuma dúvida técnica em aberto. As decisões abaixo registram por que esta história não cria nada além de testes e da cor do cartão.

## 1. Sem rota, sem tabela, sem migration

- **Decisão**: reaproveitar o resumo da HU-006, o histórico da HU-009 e o CSV da HU-011. A migration V17, reservada no lote para esta história, fica sem uso. **A confirmar** pelo responsável (está também nas Clarifications da spec).
- **Justificativa**: os cinco critérios da HU-019 já são cumpridos por essas leituras, com as fórmulas do Artigo VIII. Uma rota própria de apuração repetiria a leitura do histórico, a `HistoricoValidation` e as mensagens de data, e poderia dar dois totais para o mesmo período.
- **Alternativas consideradas**: rota `GET /api/v1/resultados?dataInicial&dataFinal`, descartada pela duplicação; tabela de totais por dia gravada no fechamento, descartada porque o dia encerrado não muda e o cálculo a cada leitura já é exato.

## 2. Cor do cartão de totais

- **Decisão**: o `TotaisPeriodo` da HU-009 aplica a cor de valor positivo a `Entradas`, a de valor negativo a `Despesas`, nenhuma a `Dias` e `Sangrias`, e a `Resultado` a cor de valor negativo quando o texto decimal recebido começa com `-` e a positiva nos demais casos, inclusive `"0.00"`. Sem texto de atenção no histórico. **A confirmar** a ausência do texto de atenção (Clarifications da spec).
- **Justificativa**: é o que o protótipo validado faz em `Historico.jsx` (classes `positivo` e `negativo` da `.resumo-grade`), e a spec 009 não define cor. O sinal do texto é a fonte, sem converter o valor para número, como a FR-022 da spec 009 pede para a formatação. O `BigDecimal` do servidor não produz `-0.00`.
- **Alternativas consideradas**: texto `Atenção: o resultado do período está negativo.`, descartado por acrescentar elemento à tela validada; colorir também a coluna `Resultado do dia` da tabela, descartado porque o protótipo não colore.

## 3. Pedido cancelado no teste

- **Decisão**: o teste de aceite registra um pedido pela rota da HU-015 e estorna a venda ligada pela rota de estorno da HU-007, usando o `lancamentoId` devolvido pelo pedido.
- **Justificativa**: pelo Artigo VIII, cancelar o pedido é estornar a venda ligada, e estornar a venda pela listagem também cancela o pedido. A HU-017, que traz a tela de cancelamento, está em especificação no mesmo lote e não é necessária.
- **Alternativas consideradas**: depender da rota de cancelamento da HU-017, descartada para não prender esta entrega a uma spec irmã ainda não mesclada.

## 4. Massa de teste com datas diferentes

- **Decisão**: no teste de API, os dois dias de dentro do período são criados e encerrados pelas rotas reais, com a data de hoje do servidor; o dia de fora é inserido direto no banco com data de início dez dias antes de hoje, com uma venda, como a spec 009 faz para datas passadas.
- **Justificativa**: as rotas reais só criam dias com a data de hoje; o dia de fora prova o "só desse período".
- **Alternativas consideradas**: avançar o relógio de teste entre os dias, descartada porque o `Clock` fixado é compartilhado pelos testes da base.

## 5. Teste de tela sem banco limpo

- **Decisão**: o teste de tela lê o cartão `Totais do período escolhido` com `De` e `Até` iguais à data de hoje antes de encerrar o dia e confere, depois, que cada total cresceu exatamente pelos valores do dia encerrado (dias mais 1), comparando por valor decimal. A data de hoje vem do `hoje` do histórico, pelo atalho `Últimos 7 dias`, cujo `Até` é hoje.
- **Justificativa**: o banco do Playwright é compartilhado pelos arquivos de teste, então valores absolutos dependeriam da ordem. A diferença é exata.
- **Alternativas consideradas**: interceptar o `GET /api/v1/dias/encerrados`, descartada porque não provaria a regra no servidor; limpar o banco antes do teste, descartada porque não existe auxiliar para isso nas specs mescladas.
