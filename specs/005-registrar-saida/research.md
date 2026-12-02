# Pesquisa e Decisões: Registrar saída

Fase 0 do plano. Cada decisão resolve uma incógnita do contexto técnico.

## Saída como lançamento na rota única

- **Decisão**: a saída é um lançamento do tipo `SAIDA`, criado por `POST /api/v1/dias/{diaId}/lancamentos`, com o tipo no corpo, a mesma rota da venda. O serviço ganha um ponto de entrada `registrar` que valida os campos conforme o tipo e despacha para o registro de venda ou para o registro de saída. O `LancamentoController` passa a chamar esse ponto de entrada, e o registro de venda continua como método próprio, reaproveitado pela HU-015.
- **Justificativa**: a HU-002 e a HU-003 já definiram a rota de lançamentos e a guarda que a protege, e a pesquisa da HU-003 previu a saída no mesmo recurso. Uma rota por tipo duplicaria a guarda do dia e o contrato de erro.
- **Alternativas consideradas**: uma rota `/saidas` separada de `/vendas`, que repetiria a guarda e fragmentaria o recurso do dia. Uma tabela por tipo, o que obrigaria somar duas tabelas em todo total do painel e na listagem cronológica.

## Nome do campo da origem do recurso

- **Decisão**: o campo da origem do recurso se chama `origemRecurso` no contrato e `origem_recurso` na coluna. O campo `origem` do lançamento, definido na HU-003, continua indicando se o lançamento é manual ou de pedido.
- **Justificativa**: o lançamento já tem uma coluna `origem` com os valores `MANUAL` e `PEDIDO`. Reusar o nome para a origem do recurso criaria dois significados para o mesmo campo no mesmo registro.
- **Alternativas consideradas**: renomear o campo da HU-003, o que quebraria o contrato publicado na especificação anterior. Usar `origem` com os valores da gaveta e da conta, o que impediria a HU-015 de marcar o pedido.

## Códigos fixos

- **Decisão**: categorias e origens do recurso são códigos fixos em texto, `PAGAMENTO_MOTOBOY`, `COMPRA_INSUMOS`, `COMPRA_EMERGENCIAL`, `OUTRAS_DESPESAS`, `SANGRIA`, `GAVETA` e `CONTA_PIX`, com o nome mostrado mantido no front-end.
- **Justificativa**: é o mesmo tratamento dos canais e das formas de pagamento da HU-003. O servidor não depende de acentos nem de texto de tela, e a restrição do banco lista os códigos.
- **Alternativas consideradas**: gravar o nome mostrado, que quebraria se a redação mudasse. Tabela de categorias editável, que contraria o Artigo VIII, onde as categorias de saída são fixas.

## Sangria e origem

- **Decisão**: na tela, a origem fica fixada em Dinheiro da gaveta ao escolher Sangria, e Conta/PIX fica indisponível. No servidor, a sangria sem origem é gravada com `GAVETA`, e a sangria com `CONTA_PIX` é recusada com o campo `origemRecurso` indicado. A restrição do banco garante que toda sangria tem `GAVETA`.
- **Justificativa**: foi a resposta do esclarecimento de 2026-12-01. A tela já protege o operador, e o servidor protege contra uma tela antiga ou uma chamada direta, sem aceitar em silêncio uma sangria que não sairia da gaveta. Normalizar a ausência evita recusar um corpo que só omitiu o campo.
- **Alternativas consideradas**: gravar sempre `GAVETA` para a sangria e ignorar o que veio, o que esconderia erro da tela. Exigir a origem também na sangria, o que obrigaria a tela antiga a mandar um dado que ela já fixa.

## Saldo da gaveta negativo

- **Decisão**: a saída com origem na gaveta é aceita mesmo que deixe o dinheiro em gaveta negativo. O servidor não calcula nem consulta o saldo na gravação.
- **Justificativa**: foi a resposta do esclarecimento de 2026-12-01. O troco que estava na gaveta antes das vendas só é informado no fechamento, e há vendas que ainda não foram lançadas, então o saldo calculado durante o dia não é o saldo real. Recusar travaria o balcão, e a conferência do fechamento mostra a diferença. Sem consulta ao saldo, a gravação também não ganha uma leitura que concorreria com o fechamento.
- **Alternativas consideradas**: recusar a saída quando o saldo ficaria negativo, que ignora o troco inicial e bloqueia o operador. Avisar sem recusar, o que exigiria um campo de aviso no contrato sem ganho para um caixa único.

## Campos de outro tipo recusados

- **Decisão**: o servidor recusa `canal`, `formaPagamento` e `valorRecebido` na saída, e `categoria` e `origemRecurso` na venda, com o campo indicado. Campo nulo, vazio ou só com espaços vale como ausente. A mensagem de `valorRecebido` na saída é própria, `O valor recebido só vale para venda.`, igual em forma às de `canal` e `formaPagamento`.
- **Justificativa**: a HU-004 já recusa o valor recebido fora do dinheiro, e a mesma lógica vale aqui, com mensagem própria na saída, no padrão `só vale para venda`, porque a da HU-004 fala em pagamento em dinheiro e não faz sentido para uma saída: o contrato é por tipo, e ignorar em silêncio esconderia erro da tela. A recusa mantém o banco sem dado de outro tipo, o que as restrições também garantem.
- **Alternativas consideradas**: ignorar os campos do outro tipo, como acontece com campos desconhecidos, o que gravaria uma intenção errada sem aviso. Uma classe de requisição por tipo, o que mudaria o contrato da rota.

## Valor e descrição

- **Decisão**: valem os limites da HU-003: valor de R$ 0,01 a R$ 99.999,99 com duas casas, em texto decimal, e descrição opcional de até 80 caracteres, com os espaços das pontas removidos. A mensagem do teto na saída é própria, `O valor da saída deve ser de no máximo R$ 99.999,99.`, para não falar em venda.
- **Justificativa**: um único conjunto de regras para o valor evita duas validações que poderiam divergir. A mensagem própria só troca a palavra venda por saída.
- **Alternativas consideradas**: teto diferente para a saída, sem motivo de negócio. Reusar a mensagem do teto da venda, que confundiria o operador.

## Restrições no banco por tipo

- **Decisão**: a migration `V6__adiciona_campos_de_saida_em_lancamento.sql` acrescenta `categoria` e `origem_recurso`, ambas anuláveis, e as restrições: saída com `categoria` e `origem_recurso` preenchidas e sem `canal` nem `forma_pagamento`, venda sem `categoria` nem `origem_recurso`, códigos limitados às listas e sangria só com `GAVETA`. A ausência de `valor_recebido` e de `troco` na saída já é restrição da V5.
- **Justificativa**: a integridade por tipo não pode depender só da aplicação, porque a HU-007, a HU-015 e outras histórias também gravam lançamentos. Não há saída gravada antes desta entrega, então a migration não precisa completar dados.
- **Alternativas consideradas**: validar só na aplicação, que deixaria uma gravação direta criar dado inconsistente. Tabelas separadas por tipo, que já foram descartadas na HU-003.

## DTO único com campos nulos

- **Decisão**: a resposta de venda e de saída usa o mesmo DTO. Os campos que não pertencem ao tipo vêm como `null`. A venda ganha `categoria` e `origemRecurso` nulos.
- **Justificativa**: a listagem da HU-007 lê os dois tipos pelo mesmo contrato e não precisa de duas formas. Acrescentar campos nulos não altera nenhum campo existente.
- **Alternativas consideradas**: uma resposta por tipo, que obrigaria o cliente a distinguir antes de ler. Omitir os campos nulos, que daria duas formas para o mesmo registro.

## Recusa em dia encerrado

- **Decisão**: o serviço chama a guarda `DiaLancamentoGuard` da HU-002, que trava a linha do dia, confere que é o dia em andamento e só então deixa gravar, na mesma transação. A mensagem e o erro são os da HU-002.
- **Justificativa**: reaproveita a garantia contra a corrida entre fechamento e lançamento, sem segunda implementação.
- **Alternativas consideradas**: validar o estado do dia só na aplicação antes da inserção, o que deixa uma janela entre a validação e a gravação.

## Totais pertencem à HU-006

- **Decisão**: a saída guarda apenas categoria e origem do recurso. Despesas, sangrias, resultado e dinheiro em gaveta são calculados na leitura, pelas fórmulas do Artigo VIII, na HU-006. Esta história prova, com leitura direta dos lançamentos, que os dados bastam: despesa e sangria são grupos disjuntos, a sangria reduz a gaveta, e a saída por Conta/PIX não mexe nela.
- **Justificativa**: guardar um campo derivado, como "reduz a gaveta", criaria um segundo lugar para a mesma regra, que poderia divergir da origem do recurso.
- **Alternativas consideradas**: gravar um indicador de gaveta na saída, que duplica informação e exige correção em cascata se a regra mudar.

## Envio duplicado

- **Decisão**: o servidor não deduplica. A tela desabilita a confirmação enquanto o envio está em andamento e a reabilita quando o envio termina, com sucesso, com recusa ou com falha.
- **Justificativa**: duas saídas iguais em sequência podem ser legítimas, como dois pagamentos de motoboy no mesmo valor. Uma chave de idempotência complicaria o contrato sem ganho para um caixa único.
- **Alternativas consideradas**: chave de idempotência por envio, que exige armazenar chaves. Janela de tempo para recusar saídas iguais, que bloquearia saída legítima.

## Horário e fuso

- **Decisão**: o servidor grava o momento do registro com o `Clock` injetado, no fuso do restaurante vindo da variável `TZ`, e a tela nunca envia horário.
- **Justificativa**: é o mesmo mecanismo da HU-001, da HU-002 e da HU-003, e permite testar o horário de forma determinística.
- **Alternativas consideradas**: aceitar o horário da tela, que varia por dispositivo e permite adulterar o caixa.

## Impacto de versão

- **Decisão**: propor MINOR no back-end, porque a rota da HU-003 ainda não foi publicada em versão e só a tela a consome, então aceitar o tipo `SAIDA` e recusar `categoria` e `origemRecurso` na venda não quebra cliente externo.
- **Justificativa**: o Artigo X pede a avaliação do impacto a cada entrega. Se a HU-003 for publicada antes, a recusa nova na venda passa a ser mudança incompatível, e a versão é decisão do responsável.
- **Alternativas consideradas**: PATCH, que subestimaria um recurso novo.

## Protótipo

- **Decisão**: o `FormSaida.jsx` do protótipo já faz o que a especificação pede: categoria, origem fixada em Dinheiro da gaveta na sangria, mensagens de campo faltando, descrição de até 80 caracteres e formulário limpo depois da confirmação. Ele não confere o teto nem as casas decimais do valor e usa uma única mensagem para valor zero ou inválido, como o `FormVenda.jsx`, e não devolve o foco ao campo de valor nem desabilita a confirmação, porque a gravação do protótipo é local e síncrona. Esse rigor e o controle do envio entram só na tela de produção. Nenhuma mudança no protótipo é necessária, e o `caixa-do-dia.spec.js` já cobre a saída e a sangria.
- **Justificativa**: o Artigo IX pede o alinhamento dos artefatos. A conferência não achou divergência.
- **Alternativas consideradas**: mudar o protótipo para espelhar as mensagens do servidor, sem necessidade, porque as mensagens de tela do protótipo já coincidem com as do contrato nos campos categoria e origem.

## Estratégia de testes

- **Decisão**: unitários do serviço e da validação com JUnit 5 e Mockito. Ponta a ponta de API com PostgreSQL real via Testcontainers, incluindo a corrida com o fechamento, as restrições do banco e a prova dos totais por leitura direta. Regressão do dia encerrado. Vitest para o formulário e o serviço do front-end. Playwright em computador e em largura de celular.
- **Justificativa**: é o que o Artigo XI exige para toda funcionalidade.
- **Alternativas consideradas**: verificação manual fora do repositório, que a constituição não aceita como substituta da suíte.
