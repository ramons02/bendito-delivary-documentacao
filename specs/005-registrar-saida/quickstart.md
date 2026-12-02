# Guia de Validação Rápida: Registrar saída

Guia para provar, de ponta a ponta, que a saída é registrada, classificada, validada e protegida contra dia encerrado. Os detalhes de campos estão em [data-model.md](./data-model.md) e o contrato está em [contracts/api-registrar-saida.md](./contracts/api-registrar-saida.md).

## Pré-requisitos

- Back-end do repositório `bendito-delivary-api` compilado e com PostgreSQL disponível, com as migrations até a V6 aplicadas.
- Front-end do repositório `bendito-delivary-app` instalado.
- Sessão de administrador válida para as chamadas de API. A proteção das rotas depende da HU-013 (login do administrador).
- Um dia em andamento, criado pela HU-001, e o `diaId` dele, um número como `17`.
- A data e a hora usam o fuso do restaurante configurado no servidor, e não o relógio do dispositivo do operador.
- Para o ponta a ponta de API, PostgreSQL real via Testcontainers ou uma instância local.
- Enquanto o painel (HU-006) e a listagem (HU-007) não estiverem entregues, onde um cenário fala em tela do dia, painel ou listagem, conferir pela resposta da API e pela leitura direta dos lançamentos do dia.
- Cada pedido de merge executa só os cenários das histórias que entrega. Primeira entrega, com a Preparação e as Histórias 1 e 2: cenários 1 a 7, 9 e 14 a 19. História 3: cenários 8, 12 e 13. História 4: cenários 10 e 11.

## Cenário 1: registrar uma saída por Conta/PIX

1. Chame `POST /api/v1/dias/{diaId}/lancamentos` com `tipo` `SAIDA`, `valor` `60.00`, `categoria` `PAGAMENTO_MOTOBOY`, `origemRecurso` `CONTA_PIX` e `descricao` `Diária`.
2. Confira que a resposta é `201` e traz `id` e `diaId` como números, `valor` igual a `60.00`, `origem` igual a `MANUAL`, `registradoEm` com o horário do servidor e `canal`, `formaPagamento`, `valorRecebido` e `troco` nulos.
3. Confira que a saída está gravada no dia e que o horário não veio da requisição.
4. Abra a tela do dia e confirme que a saída aparece no topo da listagem, que as despesas aumentaram e que o dinheiro em gaveta não mudou.

Resultado esperado: a saída fica no dia em andamento, com horário automático, e a saída por Conta/PIX não mexe na gaveta.

## Cenário 2: registrar uma saída pela gaveta

1. Anote o dinheiro em gaveta do dia, pela tela ou pela soma das vendas em dinheiro menos as saídas com origem na gaveta.
2. Registre uma saída com `categoria` `COMPRA_INSUMOS`, `origemRecurso` `GAVETA` e `valor` `30.00`.
3. Confira que o dinheiro em gaveta diminuiu em `30.00` e que a saída conta como despesa.
4. Repita com cada uma das outras três categorias de despesa e confira que todas contam como despesa.

Resultado esperado: a saída com origem na gaveta reduz o dinheiro em gaveta e as quatro categorias de despesa entram nas despesas.

## Cenário 3: sangria

1. Chame a rota com `tipo` `SAIDA`, `valor` `100.00` e `categoria` `SANGRIA`, sem `origemRecurso`, depois com `origemRecurso` vazia e com `origemRecurso` só com espaços. Confira `201` com `origemRecurso` igual a `GAVETA` nos três casos.
2. Repita com `origemRecurso` `GAVETA` e confira `201`.
3. Repita com `origemRecurso` `CONTA_PIX`. Confira `400` com `[origemRecurso] A sangria sempre sai do dinheiro da gaveta.` e que nada foi gravado.
4. Confira que as sangrias gravadas reduziram o dinheiro em gaveta e não entram nas despesas nem no resultado.

Resultado esperado: toda sangria gravada tem origem na gaveta, e a sangria com Conta/PIX é recusada.

## Cenário 4: saída da gaveta maior que o dinheiro em gaveta

1. Parta de um dia com R$ 20,00 de venda em dinheiro e nenhuma saída.
2. Registre uma saída de `50.00` com `categoria` `OUTRAS_DESPESAS` e `origemRecurso` `GAVETA`.
3. Confira `201` e que o dinheiro em gaveta passou a mostrar `-30.00`.

Resultado esperado: o sistema aceita a saída e mostra o saldo, ainda que negativo.

## Cenário 5: descrição opcional e limite

1. Registre uma saída sem o campo `descricao`, e outra com `descricao` só com espaços. Confira `201` nas duas e `descricao` nulo.
2. Registre uma saída com `descricao` de 80 caracteres e confira `201`.
3. Registre uma saída com `descricao` de 81 caracteres e confira `400` com `[descricao] A descrição deve ter no máximo 80 caracteres.` e nada gravado.

Resultado esperado: a descrição é opcional, só com espaços vale como ausente e o limite é de 80 caracteres.

## Cenário 6: campos faltando ou inválidos

1. Envie sem `categoria`. Confira `400` com `[categoria] Escolha a categoria da saída.`
2. Envie com `categoria` `COMPRA_INSUMOS` e sem `origemRecurso`. Confira `400` com `[origemRecurso] Escolha de onde saiu o dinheiro.`
3. Envie `valor` igual a `0`, a `-5.00` e a `abc`. Confira `400` com o campo `valor` e a mensagem de cada caso.
4. Envie `valor` igual a `10.555`, a `99999.99` e a `100000.00`. Confira recusa por casas decimais, aceite e recusa pelo teto, com `[valor] O valor da saída deve ser de no máximo R$ 99.999,99.` Envie também `1e3` e `+5` e confira recusa por formato inválido.
5. Envie `categoria` e `origemRecurso` com valores fora da lista. Confira `400` com `[categoria] Categoria da saída inválida.` e `[origemRecurso] Origem do recurso inválida.`
6. Envie `tipo` ausente e `tipo` igual a `OUTRO`. Confira `400` com `[tipo] Informe o tipo do lançamento.`
7. Confira que nenhuma saída foi gravada nas tentativas recusadas.

Resultado esperado: cada recusa informa o campo, e nada é gravado.

## Cenário 7: campos de outro tipo

1. Envie uma saída com `canal`, e depois com `formaPagamento`, e depois com `valorRecebido`. Confira `400` com `[canal] O canal de venda só vale para venda.`, `[formaPagamento] A forma de pagamento só vale para venda.` e `[valorRecebido] O valor recebido só vale para venda.`
2. Envie uma venda com `categoria`, e depois com `origemRecurso`. Confira `400` com `[categoria] A categoria só vale para saída.` e `[origemRecurso] A origem do recurso só vale para saída.`
3. Envie esses campos nulos, vazios e só com espaços e confira que valem como ausentes.
4. Registre uma venda válida como na HU-003 e na HU-004 e confira `201`, com `categoria` e `origemRecurso` nulos na resposta.
5. Confira que nada foi gravado nas tentativas recusadas.

Resultado esperado: cada tipo só aceita os seus campos, e a venda existente continua funcionando.

## Cenário 8: a tela mostra todos os campos que faltam

1. Na aba de nova saída, deixe valor, categoria e origem em branco e confirme.
2. Confira que a tela mostra de uma vez a mensagem dos três campos e não chama a API.
3. Preencha só o valor e confirme. Confira que a tela mostra categoria e origem como faltando.
4. Digite o valor `0` e depois `abc` e confirme. Confira que a tela mostra a mensagem de valor inválido e não chama a API.
5. Digite `10,555` e depois `100000` com categoria e origem escolhidas. Confira que a tela mostra a mensagem de casas decimais e a do teto e não chama a API.
6. Digite `12,50` e depois `12.50` com categoria e origem escolhidas. Confira que a tela aceita os dois e envia `12.50`.

Resultado esperado: a tela valida tudo antes de enviar.

## Cenário 9: sangria na tela

1. Escolha Sangria. Confira que a origem fica fixada em Dinheiro da gaveta, que Conta/PIX está indisponível e que o texto `Sangria sempre sai do dinheiro da gaveta.` aparece.
2. Confirme com um valor e confira que a sangria foi gravada na gaveta.
3. Escolha Sangria e depois troque para Compra de Insumos. Confira que a origem continua em Dinheiro da gaveta e que dá para mudá-la para Conta/PIX.

Resultado esperado: a sangria só sai da gaveta, e a troca de categoria libera a origem.

## Cenário 10: formulário limpo e próxima saída

1. Registre uma saída pela tela.
2. Confira que o formulário voltou limpo, inclusive a origem, e que o foco voltou ao campo de valor, pronto para a próxima saída, sem recarregar a página.
3. Registre uma segunda saída em seguida.

Resultado esperado: duas saídas registradas sem recarregar a tela.

## Cenário 11: toque duplo na confirmação

1. Na tela, toque duas vezes rápido em confirmar com um formulário válido.
2. Confira que só uma saída foi gravada, que o botão ficou desabilitado durante o envio e que voltou a ficar habilitado quando o envio terminou.

Resultado esperado: o segundo toque é ignorado.

## Cenário 12: recusa mantém o que foi digitado

1. Provoque uma recusa, por exemplo com `descricao` acima do limite chamando a API, ou com a origem faltando na tela.
2. Confira que a tela mostra a mensagem junto do campo, que o que foi digitado continua preenchido e que a confirmação está habilitada.
3. Simule uma falha do servidor, como a API fora do ar. Confira que a tela avisa que não foi possível registrar, que o que foi digitado continua preenchido e que a confirmação volta a ficar habilitada.

Resultado esperado: o operador corrige sem redigitar.

## Cenário 13: aba aberta antes do fechamento

1. Abra a tela em duas abas e encerre o caixa em uma delas.
2. Na outra aba, preencha uma saída e confirme.
3. Confira a recusa com a mensagem fixa de dia encerrado, que nenhuma saída foi gravada no dia novo e que a aba passou a mostrar o dia em andamento atual.
4. Confira que o que foi digitado continua no formulário e que confirmar de novo grava a saída no dia novo.

Resultado esperado: a saída nunca cai no dia errado sem o operador confirmar de novo.

## Cenário 14: dia que não existe

1. Chame a rota com um `diaId` numérico inexistente, como `999999`, e com um `diaId` em formato inválido, como `abc`.
2. Confira `404` com a mensagem `Dia não encontrado.` nos dois casos.

Resultado esperado: nenhum erro interno para um dia inexistente.

## Cenário 15: saída e fechamento ao mesmo tempo

1. Dispare o registro de uma saída e o encerramento do dia ao mesmo tempo.
2. Confira que a saída entrou antes do fechamento e conta nos valores do dia encerrado, ou que foi recusada por dia encerrado.
3. Confira que nenhuma saída ficou gravada em dia encerrado depois do fechamento.

Resultado esperado: os valores do fechamento nunca mudam por causa de uma saída tardia.

## Cenário 16: dia iniciado em data anterior

1. Parta de um dia iniciado em data anterior à de hoje, com o aviso da HU-001 visível.
2. Registre uma saída.
3. Confira que a saída é aceita.

Resultado esperado: o aviso não bloqueia o registro.

## Cenário 17: persistência e ausência de alteração e exclusão

1. Registre uma saída, reinicie a aplicação sobre o mesmo banco e recarregue a tela. Confira que a saída continua no dia.
2. Chame `PUT`, `PATCH` e `DELETE` sobre o recurso de lançamentos. Confira que a requisição é recusada com resposta de erro (nunca `2xx`), sem executar nenhuma ação, e que nenhuma saída mudou.

Resultado esperado: a saída persiste, e não há como alterá-la nem excluí-la por esta história.

## Cenário 18: restrições do banco

1. Tente inserir direto no banco uma saída sem `categoria`, uma sem `origem_recurso`, uma com categoria ou origem fora da lista, uma com `canal`, uma com `forma_pagamento`, uma com `valor_recebido`, uma com `troco`, uma com valor zero, uma com valor acima de `99999.99` e uma sangria com `CONTA_PIX`.
2. Tente inserir direto uma venda com `categoria` e uma com `origem_recurso`.
3. Confira que o banco recusa todas.

Resultado esperado: o banco impede dado de um tipo no outro, mesmo sem passar pela aplicação.

## Cenário 19: totais coerentes

1. Parta de um dia com R$ 200,00 de venda em dinheiro. Registre uma saída de R$ 60,00 de Pagamento de Motoboy por Conta/PIX, uma de R$ 30,00 de Compra de Insumos pela gaveta e uma sangria de R$ 100,00.
2. Confira, por leitura direta dos lançamentos do dia ou pelos totais do painel (HU-006), que as despesas somam R$ 90,00, as sangrias somam R$ 100,00, o resultado do dia é R$ 110,00 e o dinheiro em gaveta é R$ 70,00.
3. Confira que despesas mais sangrias dão a soma de todas as saídas, que são grupos disjuntos.

Resultado esperado: os dados gravados bastam para calcular os totais do Artigo VIII sem ambiguidade.

## Comandos de referência

Os comandos exatos de execução são os dos repositórios de código, conforme o Artigo XI da constituição:

- Testes unitários do back-end: JUnit 5 com Mockito.
- Ponta a ponta de API: Testcontainers com PostgreSQL real.
- Front-end: Vitest para funções e componentes.
- Tela: Playwright em computador e em largura de celular, para cada fluxo afetado.

Este guia não substitui a suíte do repositório. A suíte é a prova exigida pelo Artigo XI.

## Resultado da execução

Executado em 02/12/2026 sobre a `main` com as HU-001 a HU-007, com a API e o app rodando localmente sobre um PostgreSQL novo, com as migrations até a V8. A tela foi conferida no navegador em largura de computador (1280) e de celular (390). Como o painel (HU-006) e a listagem (HU-007) já estão entregues, os passos que falam em tela do dia, painel ou listagem foram conferidos na própria tela.

- Cenários de API e de banco (1 a 7, 14, 15, 16, 17, 18 e 19): 70 verificações, todas aprovadas. No cenário 15, as três rodadas de saída e encerramento disparados ao mesmo tempo terminaram com a saída antes do fechamento, contada nos valores do dia encerrado, um dos dois desfechos aceitos, e nenhuma saída ficou gravada depois do encerramento. No cenário 18, o banco recusou as 13 inserções diretas inválidas e aceitou a inserção válida de controle.
- Cenários de tela (1, 2, 8 a 13 e 16): 20 verificações em cada largura, todas aprovadas.
- Cenário 17, persistência: a saída registrada continuou no dia e na listagem depois de reiniciar a API sobre o mesmo banco e recarregar a tela. `PUT`, `PATCH` e `DELETE` foram recusados sem alterar a saída.
- Cenário 16: o dia de data anterior foi preparado mudando a data de início do dia direto no banco. O aviso da HU-001 apareceu e a saída foi aceita.
- Sessão de administrador: não executada, depende da HU-013. As chamadas foram feitas sem sessão, porque as rotas ainda não são protegidas.
