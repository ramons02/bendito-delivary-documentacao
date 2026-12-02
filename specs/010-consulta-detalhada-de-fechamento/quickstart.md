# Guia de Validação Rápida: Consulta detalhada de fechamento

Guia para provar, de ponta a ponta, que o detalhe de um dia encerrado mostra os valores apurados, a diferença, todas as movimentações e, quando houver, os itens vendidos e os pedidos, sem nenhuma ação de escrita, e que fechar o detalhe devolve o operador ao histórico no mesmo ponto. Os campos estão em [data-model.md](./data-model.md) e o contrato em [contracts/api-detalhe-do-dia.md](./contracts/api-detalhe-do-dia.md).

## Pré-requisitos

- Back-end do repositório `bendito-delivary-api` compilado, com PostgreSQL disponível e as migrations das HU-001 a HU-008 aplicadas.
- Front-end do repositório `bendito-delivary-app` instalado, com o histórico da HU-009.
- Sessão de administrador válida. A proteção das rotas depende da HU-013.
- Os lançamentos são criados pelas rotas das HU-003, HU-004 e HU-005, o estorno pela rota da HU-007 e o encerramento com a conferência pela rota da HU-008.
- Para o ponta a ponta de API, PostgreSQL real via Testcontainers ou uma instância local.
- Cada pedido de merge executa só os cenários das histórias que entrega. Primeiro pedido, com a Preparação e as Histórias 1 e 2: cenários 1 a 10, e o cenário 18 do guia rápido da spec 009. Pedidos de merge da HU-018, que executam a História 3 por referência, depois da HU-015 e da HU-017: cenários 11 e 12.

## Cenário 1: detalhe de um dia com sobra

1. Registre o dia do exemplo da HU-006: vendas de R$ 100,00 em `DINHEIRO`, R$ 50,00 em `PIX`, R$ 30,00 em `CARTAO_CREDITO`, R$ 20,00 em `CARTAO_DEBITO`, R$ 10,00 em `VOUCHER_VR` e R$ 40,00 em `PAGO_ONLINE_APP`; saídas de R$ 30,00 de `PAGAMENTO_MOTOBOY` pela `GAVETA`, R$ 20,00 de `COMPRA_INSUMOS` por `CONTA_PIX` e R$ 15,00 de `SANGRIA`.
2. Encerre o dia pela conferência da HU-008 com R$ 50,00 de troco que estava na gaveta e R$ 110,00 contados, e guarde o `diaId`.
3. Chame `GET /api/v1/dias/{diaId}/detalhe` e confira `200`, `estado` `ENCERRADO`, o `resumo` igual ao do exemplo da HU-006 e `fechamento` com `trocoInicial` `"50.00"`, `valorEsperado` `"105.00"`, `valorContado` `"110.00"`, `diferenca` `"5.00"` e `situacao` `SOBRA`.
4. No histórico, toque em `Ver detalhes` na linha do dia e confira a janela `Detalhe do caixa` com `Vendas de dd/mm/aaaa`, `Dia iniciado às hh:mm e fechado às hh:mm`, a etiqueta `Sobra de R$ 5,00` e os nove valores, nesta ordem: `Troco que estava na gaveta` R$ 50,00, `Vendas em dinheiro` R$ 100,00, `Recebimentos digitais` R$ 150,00, `Total de entradas` R$ 250,00, `Despesas` R$ 50,00, `Sangrias` R$ 15,00, `Resultado do dia` R$ 200,00, `Esperado em gaveta` R$ 105,00 e `Contado em gaveta` R$ 110,00.

Resultado esperado: cada valor é igual à soma feita à mão pelas fórmulas do Artigo VIII e aos valores do fechamento.

## Cenário 2: falta e exato

1. Repita o cenário 1 com R$ 100,00 contados e confira `diferenca` `"-5.00"`, `situacao` `FALTA` e a etiqueta `Falta de R$ 5,00`.
2. Repita com R$ 105,00 contados e confira `diferenca` `"0.00"`, `situacao` `EXATO` e a etiqueta `Exato`.
3. Repita com o troco que estava na gaveta em branco e R$ 55,00 contados e confira `trocoInicial` `"0.00"`, `valorEsperado` `"55.00"` e `Exato`.

Resultado esperado: a etiqueta identifica sobra, falta ou exato, com o valor da diferença sem sinal.

## Cenário 3: dia encerrado sem a conferência

1. Prepare um dia encerrado com lançamentos e sem os valores da conferência, gravado direto no banco de teste, como um dia encerrado antes da HU-008.
2. Chame o detalhe e confira os cinco campos de `fechamento` nulos e o `resumo` normal.
3. Abra o detalhe na tela e confira `Não registrado` no troco, no esperado e no contado, a etiqueta `Sem conferência` e os demais valores normais.

Resultado esperado: o detalhe não inventa uma conferência que não aconteceu.

## Cenário 4: somente leitura

1. Com o detalhe do cenário 1 aberto, confira que não há `Estornar`, `Cancelar`, `Reabrir`, `Reimprimir`, `WhatsApp` nem formulário de lançamento na janela.
2. Tente `POST`, `PUT`, `PATCH` e `DELETE` em `/api/v1/dias/{diaId}/detalhe` e confira que cada um é recusado com resposta de erro, nunca `2xx`.
3. Confira que nenhum dia, lançamento ou pedido mudou e que nenhum dia novo foi criado.

Resultado esperado: a consulta não oferece nem aceita escrita.

## Cenário 5: voltar ao histórico no mesmo ponto

1. No histórico com vários dias, filtre um período, role a lista até um dia do meio e toque em `Ver detalhes` nele.
2. Confira que o foco foi para o título do detalhe e que a tecla Tab não sai da janela.
3. Toque em `Voltar ao histórico` e confira o mesmo filtro, os mesmos totais do período, a mesma posição da lista, o foco no `Ver detalhes` daquela linha e nenhum novo pedido de histórico na rede.
4. Abra de novo e feche com a tecla Esc, e confira o mesmo resultado.

Resultado esperado: fechar o detalhe devolve o operador exatamente aonde ele estava.

## Cenário 6: dia inexistente, inválido ou em andamento

1. Chame `GET /api/v1/dias/999999/detalhe` e confira `404` com `Dia não encontrado.`.
2. Repita com `abc`, `atual`, `+17`, `-1` e `99999999999999999999` e confira o mesmo `404`, sem `500`. Chame com `017` para o dia `17` encerrado e confira o detalhe dele.
3. Chame com o `diaId` do dia em andamento e confira `422` com `Este dia ainda não foi encerrado.` e que nada mudou.
4. Na tela, simule o `404` e o `422` ao abrir o detalhe e confira a mensagem recebida em `role="alert"`, só com `Voltar ao histórico`.

Resultado esperado: identificador inválido nunca vira erro genérico, e o dia em andamento não tem detalhe.

## Cenário 7: carregamento, falha e respostas fora de ordem

1. Atrase a resposta do detalhe e confira `Carregando o detalhe do dia.` em `role="status"`, sem valores e sem zeros.
2. Faça o pedido falhar e confira `Não foi possível carregar o detalhe do dia.` em `role="alert"`, com `Tentar de novo` e `Voltar ao histórico`.
3. Restabeleça o servidor, toque em `Tentar de novo`, confira que o botão fica desabilitado durante o pedido e que o detalhe aparece.
4. Abra o detalhe de um dia com a resposta atrasada, feche, abra o de outro dia e solte a primeira resposta depois da segunda. Confira que a janela mostra só o segundo dia.

Resultado esperado: a janela nunca mostra zeros falsos nem valores de outro dia.

## Cenário 8: coerência com o resumo, o histórico e a listagem

1. Para o dia do cenário 1, chame `GET /api/v1/dias/{diaId}/resumo`, `GET /api/v1/dias/{diaId}/lancamentos` e `GET /api/v1/dias/encerrados`.
2. Confira que `resumo` do detalhe é igual ao resumo, que `movimentacoes` é igual aos `itens` da listagem e que entradas, despesas, sangrias e resultado são iguais aos do histórico.

Resultado esperado: os lugares que mostram o mesmo dia mostram os mesmos valores.

## Cenário 9: movimentações com estorno

1. Num dia em andamento, registre uma venda em dinheiro de R$ 80,00 recebida com R$ 100,00, uma venda de R$ 40,00 em PIX e uma saída de R$ 15,00 pela gaveta. Estorne a venda em PIX pela HU-007.
2. Encerre o dia pela HU-008 e abra o detalhe.
3. Confira as três movimentações da mais recente para a mais antiga, a venda em PIX com `Estornada` e `Estornada em dd/mm/aaaa às hh:mm`, a venda em dinheiro com `Recebido R$ 100,00, troco R$ 20,00`, nenhuma linha com `Estornar`, e `Total de entradas` R$ 80,00, sem a estornada.

Resultado esperado: a estornada aparece marcada, com a data e a hora do estorno, e fora dos totais.

## Cenário 10: dia encerrado sem movimentações

1. Prepare um dia encerrado sem nenhum lançamento, vindo de dados antigos (gravado direto no banco de teste).
2. Abra o detalhe e confira `movimentacoes` vazia, os totais zerados e `Ainda não houve lançamentos neste dia.` na seção `Movimentações do dia`.

Resultado esperado: o detalhe de um dia vazio abre sem erro.

## Cenário 11: itens vendidos e pedidos (depende da HU-015, da HU-017 e da HU-018)

1. Num dia em andamento, registre o pedido 1 de Ana com 2 marmitas grandes de R$ 28,00 em PIX, o pedido 2 de Bruno com 1 marmita pequena de R$ 20,00 em dinheiro e o pedido 3 de Carla com 1 marmita grande em PIX. Cancele o pedido 3.
2. Encerre o dia pela HU-008 e chame o detalhe.
3. Confira `itensVendidos` com `Marmita grande` 2 e `"56.00"` e `Marmita pequena` 1 e `"20.00"`, `itensVendidosTotal` 3 e `"76.00"`, e `pedidos` com os três, do 3 ao 1, o 3 com `cancelado` verdadeiro.
4. Na tela, confira `Itens vendidos` com a linha `Total de itens`, `Pedidos do dia` com `Pedido 3` marcado `Cancelado`, `Pedido 2` com `1 item` e `Pedido 1` com `2 itens`, e, em `Movimentações do dia`, a venda do pedido 3 estornada.

Resultado esperado: os itens vendidos somam só os pedidos não cancelados, e o cancelado aparece marcado.

## Cenário 12: dia sem pedidos e dia com todos os pedidos cancelados (depende da HU-015, da HU-017 e da HU-018)

1. Abra o detalhe do dia do cenário 1, sem pedidos, e confira que as seções `Itens vendidos` e `Pedidos do dia` não aparecem.
2. Prepare um dia com um único pedido, cancelado, encerre e abra o detalhe. Confira `Pedidos do dia` com o pedido marcado e `Itens vendidos` com `Ainda não há itens vendidos.`.

Resultado esperado: as seções só aparecem quando o dia teve pedidos.

## Comandos de referência

Os comandos exatos são os dos repositórios de código, conforme o Artigo XI da constituição: JUnit 5 com Mockito, Testcontainers com PostgreSQL real, Vitest e Playwright em computador e em largura de celular. Este guia não substitui a suíte do repositório.
