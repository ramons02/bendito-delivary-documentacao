# Guia de Validação Rápida: Painel de resumo do dia

Guia para provar, de ponta a ponta, que o painel mostra os totais corretos do dia, acompanha o operador e destaca o que merece atenção. Os detalhes de campos estão em [data-model.md](./data-model.md) e o contrato está em [contracts/api-resumo-do-dia.md](./contracts/api-resumo-do-dia.md).

## Pré-requisitos

- Back-end do repositório `bendito-delivary-api` compilado e com PostgreSQL disponível, com as migrations até a V7 aplicadas.
- Front-end do repositório `bendito-delivary-app` instalado.
- Sessão de administrador válida para as chamadas de API. A proteção das rotas depende da HU-013 (login do administrador).
- Um dia em andamento, criado pela HU-001, e o `diaId` dele, um número como `17`.
- Os lançamentos são criados pelas rotas das HU-003, HU-004 e HU-005, com `POST /api/v1/dias/{diaId}/lancamentos`.
- A data e a hora usam o fuso do restaurante configurado no servidor, e não o relógio do dispositivo do operador.
- Para o ponta a ponta de API, PostgreSQL real via Testcontainers ou uma instância local.
- Enquanto a HU-007 não estiver entregue, o cenário 13 não é executado, e nenhum lançamento está estornado. O passo 5 do cenário 10 só é executado quando a HU-015 e a HU-017 estiverem entregues.
- Cada pedido de merge executa só os cenários das histórias que entrega. Primeiro pedido, com a Preparação e as Histórias 1 e 2: cenários 1 a 12. O cenário 13 (estorno) é executado no pedido de merge da HU-007. Segundo pedido, com as Histórias 3 e 4: cenários 14 a 16.

## Cenário 1: dia sem lançamentos

1. Parta de um dia em andamento sem nenhum lançamento.
2. Chame `GET /api/v1/dias/{diaId}/resumo`.
3. Confira que a resposta é `200`, que todos os valores são `"0.00"`, que as cinco formas de pagamento digitais vêm com `"0.00"` e que os dois indicadores de saldo negativo são `false`.
4. Abra a tela do dia e confira que, enquanto o resumo não chegou, aparece `Carregando os totais do dia.` sem nenhum zero, e depois todos os totais aparecem zerados e o painel mostra `Dia em andamento desde` com a data e a hora de início do dia.

5. Repita com um dia em andamento iniciado em data anterior à de hoje e confira que os totais aparecem normalmente, junto do aviso de dia anterior da HU-001.

Resultado esperado: o dia vazio mostra tudo zerado, sem aviso de atenção, e a tela não mostra zeros antes de obter o resumo.

## Cenário 2: totais do Artigo VIII

1. Registre vendas de R$ 100,00 em `DINHEIRO` (com `valorRecebido` `100.00`), R$ 50,00 em `PIX`, R$ 30,00 em `CARTAO_CREDITO`, R$ 20,00 em `CARTAO_DEBITO`, R$ 10,00 em `VOUCHER_VR` e R$ 40,00 em `PAGO_ONLINE_APP`.
2. Registre as saídas de R$ 30,00 de `PAGAMENTO_MOTOBOY` com origem `GAVETA`, R$ 20,00 de `COMPRA_INSUMOS` com origem `CONTA_PIX` e R$ 15,00 de `SANGRIA`.
3. Chame `GET /api/v1/dias/{diaId}/resumo`.
4. Confira `vendasEmDinheiro` `"100.00"`, `saidasDaGaveta` `"45.00"`, `dinheiroEmGaveta` `"55.00"`, `recebimentosDigitais` `"150.00"`, `totalEntradas` `"250.00"`, `despesas` `"50.00"`, `sangrias` `"15.00"` e `resultado` `"200.00"`.
5. Confira que `porFormaPagamento` traz `PIX` `"50.00"`, `CARTAO_CREDITO` `"30.00"`, `CARTAO_DEBITO` `"20.00"`, `VOUCHER_VR` `"10.00"` e `PAGO_ONLINE_APP` `"40.00"`, nessa ordem.
6. Abra a tela do dia e confira que o painel mostra os mesmos valores em reais: dinheiro em gaveta, recebimentos digitais, total de entradas, despesas, sangrias e resultado, e as notas de cada cartão (as notas do dinheiro em gaveta com `vendasEmDinheiro` e `saidasDaGaveta`, e as de resultado, despesas e sangrias).

Resultado esperado: cada total é igual à soma feita à mão pelas fórmulas do Artigo VIII.

## Cenário 3: sangria

1. Parta do dia do cenário 2.
2. Registre mais uma sangria de R$ 10,00.
3. Chame o resumo e confira que `sangrias` passou para `"25.00"`, que `dinheiroEmGaveta` passou para `"45.00"` e que `despesas` e `resultado` não mudaram.

Resultado esperado: a sangria entra em sangrias, reduz o dinheiro em gaveta e não altera despesas nem resultado.

## Cenário 4: valor recebido, troco e valores máximos

1. Parta de um dia vazio.
2. Registre uma venda de `80.00` em `DINHEIRO` com `valorRecebido` `100.00`, que gera troco de `20.00`.
3. Chame o resumo e confira que `vendasEmDinheiro`, `dinheiroEmGaveta` e `totalEntradas` são `"80.00"`.
4. Registre uma saída de `30.00` por `CONTA_PIX` e confira que `dinheiroEmGaveta` continua `"80.00"`.
5. Registre três vendas de `99999.99` em `PIX` e confira `recebimentosDigitais` `"299999.97"`, `PIX` `"299999.97"`, `totalEntradas` `"300079.97"`, `resultado` `"300049.97"` e `dinheiroEmGaveta` `"80.00"`, sem perda de precisão.

Resultado esperado: só o valor da venda entra nos totais, a saída por Conta/PIX não mexe na gaveta e as somas grandes saem exatas, com duas casas.

## Cenário 5: dia encerrado é consultável e somente leitura

1. Encerre o dia do cenário 2 pelo `POST /api/v1/dias/atual/encerrar` da HU-002 e guarde o `diaId` do dia encerrado.
2. Chame `GET /api/v1/dias/{diaId}/resumo` com o dia encerrado e confira `estado` igual a `ENCERRADO` e os mesmos totais de antes do encerramento.
3. Tente `POST`, `PUT`, `PATCH` e `DELETE` em `/api/v1/dias/{diaId}/resumo` e confira que cada requisição é recusada com resposta de erro (nunca `2xx`), sem executar nenhuma ação.
4. Confira que, depois das leituras, nenhum dia nem lançamento mudou e nenhum dia novo foi criado além do criado pelo encerramento.

Resultado esperado: o resumo de um dia encerrado é devolvido sem nenhuma alteração.

## Cenário 6: dia inexistente ou identificador inválido

1. Chame `GET /api/v1/dias/999999/resumo` e confira `404` com a mensagem `Dia não encontrado.`.
2. Repita com `abc`, com `atual` e com `99999999999999999999` no lugar do `diaId` e confira o mesmo `404`, sem erro `500`.
3. Confira que o dia em andamento continua o mesmo.

Resultado esperado: dia inexistente ou identificador inválido nunca vira erro genérico, e nada muda.

## Cenário 7: coerência com o histórico

1. Encerre um dia com vendas e saídas e guarde o `diaId` dele.
2. Chame `GET /api/v1/dias/encerrados` e leia as entradas, as despesas, as sangrias e o resultado desse dia.
3. Chame `GET /api/v1/dias/{diaId}/resumo` e confira que `totalEntradas`, `despesas`, `sangrias` e `resultado` são iguais aos do histórico.

Resultado esperado: os dois lugares que calculam os totais do dia encerrado mostram os mesmos valores.

## Cenário 8: leitura consistente durante lançamentos

1. Dispare vendas e saídas em paralelo no dia em andamento.
2. Enquanto elas rodam, chame o resumo repetidas vezes.
3. Em cada resposta, confira que `dinheiroEmGaveta` é `vendasEmDinheiro` menos `saidasDaGaveta`, que `totalEntradas` é `vendasEmDinheiro` mais `recebimentosDigitais` e que `resultado` é `totalEntradas` menos `despesas`.

Resultado esperado: nenhuma resposta mistura valores de instantes diferentes.

## Cenário 9: índice por dia

1. Depois de aplicar a V7, consulte o catálogo de índices do PostgreSQL para a tabela `lancamento`.
2. Confira que existe um índice sobre `dia_id`.

Resultado esperado: a consulta do resumo lê os lançamentos de um dia pelo índice.

## Cenário 10: painel muda sem recarregar a página

1. Abra a tela do dia com o painel zerado.
2. Registre uma venda em dinheiro de R$ 80,00 com valor recebido de R$ 100,00 e confira que, sem recarregar a página, o dinheiro em gaveta e o total de entradas passaram a R$ 80,00.
3. Registre uma sangria de R$ 30,00 e confira que, sem recarregar a página, o dinheiro em gaveta passou a R$ 50,00, as sangrias a R$ 30,00 e o resultado continua R$ 80,00.
4. Confira que a rede só fez pedidos de resumo depois das ações e ao abrir o dia, sem pedidos periódicos.
5. Quando a HU-015 e a HU-017 existirem: registre um pedido de R$ 25,00 em dinheiro na aba de pedidos, volte à aba de vendas do dia e confira que o dinheiro em gaveta e o total de entradas subiram R$ 25,00. Cancele o pedido, volte à aba de vendas do dia e confira que voltaram ao valor anterior.

Resultado esperado: o painel acompanha cada lançamento sem recarregar a página e sem atualização periódica.

## Cenário 11: aba aberta antes do fechamento

1. Abra a tela do dia em duas abas.
2. Encerre o dia na primeira aba.
3. Na segunda aba, tente registrar uma venda.
4. Confira que o lançamento é recusado com a mensagem de dia encerrado, que a tela passa a exibir o dia em andamento atual, que os valores do dia antigo somem enquanto o resumo do dia novo carrega e que o painel mostra os totais zerados do dia novo.
5. Na segunda aba, peça `GET /api/v1/dias/{diaId}/resumo` com o `diaId` do dia encerrado e confira que ele responde `200` com `estado` `ENCERRADO` e os totais dele, sem alteração.

Resultado esperado: o painel da aba antiga passa a mostrar o dia novo, e nada é gravado no dia encerrado.

## Cenário 12: falha ao obter o resumo

1. Com o painel mostrando totais, faça o pedido de resumo falhar, por exemplo derrubando a rede ou o servidor.
2. Registre ou tente um lançamento que dispare um novo pedido de resumo.
3. Confira que aparece `Não foi possível atualizar os totais.` com o botão `Tentar de novo`, que os últimos valores continuam visíveis e que nenhum zero aparece no lugar deles.
4. Restabeleça a rede, toque em `Tentar de novo` e confira que os totais atuais aparecem e o aviso some.
5. Dispare dois pedidos seguidos e atrase a resposta do primeiro, e confira que o painel mostra os valores do segundo.
6. Abra a tela do dia com o servidor derrubado e confira que, sem valores a manter, aparecem só `Não foi possível atualizar os totais.` e `Tentar de novo`, sem nenhum zero. Toque em `Tentar de novo` com o servidor de volta e confira que o botão fica desabilitado durante o pedido e que os totais aparecem.

Resultado esperado: a falha não apaga nem inventa valores, e a resposta antiga nunca sobrepõe a nova.

## Cenário 13: estorno recalcula o painel (depende da HU-007)

1. Registre uma venda em dinheiro de R$ 40,00 e uma saída de R$ 15,00 pela gaveta.
2. Estorne a venda pela listagem e confira, sem recarregar a página, que o dinheiro em gaveta, o total de entradas e o resultado foram recalculados sem ela.
3. Estorne a saída e confira que o dinheiro em gaveta voltou a incluir o valor dela.
4. Chame o resumo pela API e confira os mesmos valores.

Resultado esperado: a movimentação estornada continua registrada, mas não soma nos totais.

## Cenário 14: dinheiro em gaveta negativo em destaque

1. Parta de um dia com uma venda em dinheiro de R$ 20,00.
2. Registre uma saída de R$ 70,00 pela gaveta.
3. Chame o resumo e confira `dinheiroEmGaveta` `"-50.00"` e `dinheiroEmGavetaNegativo` `true`.
4. Na tela, confira que o dinheiro em gaveta aparece em destaque com `Atenção: o dinheiro em gaveta ficou negativo. Confira os lançamentos.` e que os formulários de venda e de saída continuam disponíveis. Confira também as notas dos cartões, que continuam como no cenário 2.
5. Registre uma venda em dinheiro de R$ 60,00 e confira que o dinheiro em gaveta passa a R$ 10,00 e o destaque some.
6. Registre uma saída de R$ 10,00 pela gaveta e confira que o dinheiro em gaveta fica em R$ 0,00 e que não há destaque.
7. Parta de um dia só com uma sangria de R$ 10,00 e confira `dinheiroEmGaveta` `"-10.00"` com o destaque, `resultado` `"0.00"` sem destaque e `despesas` `"0.00"`.

Resultado esperado: o saldo negativo é destacado, não bloqueia nada e o destaque some quando o valor deixa de ser negativo.

## Cenário 15: resultado negativo em destaque

1. Parta de um dia com uma venda de R$ 10,00 em PIX.
2. Registre uma saída de R$ 40,00 por Conta/PIX.
3. Chame o resumo e confira `resultado` `"-30.00"` e `resultadoNegativo` `true`.
4. Na tela, confira que o resultado aparece em destaque com `Atenção: o resultado do dia está negativo.`.
5. Confira que um resultado exatamente zero não tem destaque.
6. Parta de um dia só com uma despesa de R$ 40,00 por Conta/PIX e confira `resultado` `"-40.00"` com o destaque e `dinheiroEmGaveta` `"0.00"` sem destaque.

Resultado esperado: o resultado negativo é destacado, e o zero exato não é.

## Cenário 16: detalhe dos recebimentos digitais por forma

1. Parta do dia do cenário 2 e no cartão de recebimentos digitais, confira a lista.
2. Confira que aparecem as cinco formas com os totais `R$ 50,00`, `R$ 30,00`, `R$ 20,00`, `R$ 10,00` e `R$ 40,00`, cuja soma é igual aos recebimentos digitais de `R$ 150,00`.
3. Parta de um dia só com vendas em dinheiro e confira que a lista de formas fica vazia e aparece `Nada recebido ainda`.
4. Parta de um dia com vendas só em PIX e confira que só o PIX aparece na lista.

Resultado esperado: o detalhe mostra só as formas com venda, e a soma bate com os recebimentos digitais.

## Comandos de referência

Os comandos exatos de execução são os dos repositórios de código, conforme o Artigo XI da constituição:

- Testes unitários do back-end: JUnit 5 com Mockito.
- Ponta a ponta de API: Testcontainers com PostgreSQL real.
- Front-end: Vitest para funções e componentes.
- Tela: Playwright em computador e em largura de celular, para cada fluxo afetado.

Este guia não substitui a suíte do repositório. A suíte é a prova exigida pelo Artigo XI.

## Resultado da execução

Executado em 02/12/2026 sobre a `main` com as HU-001 a HU-007, com a API e o app rodando localmente sobre um PostgreSQL novo, com as migrations até a V8. A tela foi conferida no navegador em largura de computador (1280) e de celular (390).

- Cenários de API e de banco (1 a 9, 14 e 15): 29 verificações, todas aprovadas. No cenário 8, 2296 leituras do resumo feitas durante vendas e saídas em paralelo vieram todas coerentes. No cenário 9, o catálogo do PostgreSQL mostra `idx_lancamento_dia` sobre `dia_id`.
- Cenários de tela (1, 2, 10 a 16): 25 verificações em cada largura, todas aprovadas. No cenário 12, a resposta atrasada do primeiro pedido de resumo chegou depois da do segundo e não sobrepôs os valores.
- Cenário 13, estorno recalcula o painel: executado em 02/12/2026 junto do guia rápido da HU-007 e executado de novo nesta rodada, aprovado na tela e pela API.
- Cenário 1, passo 5: o dia de data anterior foi preparado mudando a data de início do dia direto no banco. Os totais apareceram junto do aviso da HU-001.
- Cenário 10, passo 5: não executado, depende da HU-015 e da HU-017.
- Sessão de administrador: não executada, depende da HU-013. As chamadas foram feitas sem sessão, porque as rotas ainda não são protegidas.
