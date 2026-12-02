# Guia de Validação Rápida: Listar e estornar movimentações

Guia para provar, de ponta a ponta, que a listagem mostra as movimentações do dia na ordem certa e que o estorno marca a movimentação, registra a data e a hora e tira o valor dos totais. Os campos estão em [data-model.md](./data-model.md) e o contrato em [contracts/api-movimentacoes-e-estorno.md](./contracts/api-movimentacoes-e-estorno.md).

## Pré-requisitos

- Back-end do repositório `bendito-delivary-api` compilado e com PostgreSQL disponível, com as migrations até a V8 aplicadas.
- Front-end do repositório `bendito-delivary-app` instalado.
- HU-001 a HU-006 implementadas: a tela do dia, o registro de venda e de saída, o troco e o painel.
- Sessão de administrador válida para as chamadas de API. A proteção das rotas depende da HU-013.
- Um dia em andamento, criado pela HU-001, e o `diaId` dele, um número como `17`.
- Os lançamentos são criados por `POST /api/v1/dias/{diaId}/lancamentos` (HU-003, HU-004 e HU-005). No primeiro pedido de merge, ainda sem a rota de estorno, a movimentação estornada do cenário 4 é preparada gravando `estornado_em` direto no banco.
- Cada pedido de merge executa só os cenários das histórias que entrega. Primeiro pedido, com a Preparação e a História 1: cenários 1 a 8. Segundo pedido, com a História 2: cenários 9 a 16, mais o cenário 13 do guia rápido da HU-006 (estorno recalcula o painel).

## Cenário 1: dia sem movimentações

1. Parta de um dia em andamento sem nenhum lançamento.
2. Chame `GET /api/v1/dias/{diaId}/lancamentos` e confira `200`, `estado` `EM_ANDAMENTO` e `itens` vazio.
3. Abra a tela do dia e confira que, enquanto a listagem não chegou, aparece `Carregando as movimentações do dia.`, e depois aparece `Ainda não houve lançamentos neste dia.`.

Resultado esperado: o dia vazio informa que ainda não houve lançamentos, e nunca antes de a listagem chegar.

## Cenário 2: ordem e campos de cada linha

1. Registre, nesta ordem: venda de `32.50` em `DINHEIRO` pelo `WHATSAPP_BALCAO` com `valorRecebido` `50.00` e descrição `Marmita grande`; venda de `20.00` em `DINHEIRO` com `valorRecebido` `20.00`; venda de `40.00` em `PIX` pelo `IFOOD`; saída de `30.00` de `PAGAMENTO_MOTOBOY` pela `GAVETA`; sangria de `15.00`.
2. Chame a listagem e confira os cinco itens, da sangria no topo até a primeira venda no fim, cada um com `estornado` `false` e `estornadoEm` `null`, a primeira venda com `valorRecebido` `"50.00"` e `troco` `"17.50"`.
3. Abra a tela e confira, de cima para baixo: `Saída`, `Sangria · Dinheiro da gaveta`, `Saiu R$ 15,00`; `Saída`, `Pagamento de Motoboy · Dinheiro da gaveta`, `Saiu R$ 30,00`; `Venda`, `iFood · PIX`, `R$ 40,00`; `Venda`, `WhatsApp/Balcão · Dinheiro`, `R$ 20,00`, sem recebido nem troco; `Venda`, `WhatsApp/Balcão · Dinheiro`, `Marmita grande`, `R$ 32,50` e `Recebido R$ 50,00, troco R$ 17,50`. Cada linha traz o horário `hh:mm` do registro.

Resultado esperado: a ordem é da mais recente para a mais antiga, vendas e saídas são distinguíveis e o recebido e o troco aparecem só na venda em dinheiro com troco.

## Cenário 3: a listagem acompanha os registros

1. Com a tela do dia aberta, registre uma venda e confira, sem recarregar a página, que ela aparece no topo da listagem.
2. Registre uma saída e confira que ela passa a ser a primeira linha.
3. Saia para a aba de pedidos e volte, e confira que a listagem foi pedida de novo.
4. Confira que a rede só fez pedidos de listagem ao abrir o dia, depois das ações e na volta à aba, sem pedidos periódicos.

Resultado esperado: a listagem acompanha o operador sem recarregar a página.

## Cenário 4: movimentação estornada na listagem

1. Prepare uma movimentação estornada: no primeiro pedido, gravando `estornado_em` direto no banco; no segundo, pela rota de estorno.
2. Chame a listagem e confira `estornado` `true` e `estornadoEm` com data, hora e fuso.
3. Na tela, confira a etiqueta `Estornada`, o texto `Estornada em dd/mm/aaaa às hh:mm` com a data e a hora gravadas, a linha em destaque próprio e a ausência de `Estornar` nela.

Resultado esperado: a movimentação estornada continua na lista, marcada, com a data e a hora do estorno.

## Cenário 5: dia inexistente ou identificador inválido na listagem

1. Chame `GET /api/v1/dias/999999/lancamentos` e confira `404` com `Dia não encontrado.`.
2. Repita com `abc`, `atual`, `+17`, `-1` e `99999999999999999999` e confira o mesmo `404`, sem `500`.
3. Chame com `017` no lugar de `17` e confira a mesma listagem do dia `17`.

Resultado esperado: identificador inválido nunca vira erro genérico.

## Cenário 6: dia encerrado é listável

1. Encerre o dia do cenário 2 pelo `POST /api/v1/dias/atual/encerrar` da HU-002.
2. Chame a listagem com o `diaId` encerrado e confira `estado` `ENCERRADO` e os mesmos cinco itens.
3. Confira que nenhum dia nem lançamento mudou.

Resultado esperado: a listagem de um dia encerrado é devolvida, somente leitura.

## Cenário 7: carregamento, falha e respostas fora de ordem

1. Com a listagem na tela, faça o pedido de listagem falhar, por exemplo derrubando a rede, e registre um lançamento que dispare um novo pedido.
2. Confira `Não foi possível atualizar as movimentações.` com `Tentar de novo`, as últimas linhas visíveis e nenhuma mensagem de dia sem lançamentos.
3. Restabeleça a rede, toque em `Tentar de novo`, confira o botão desabilitado durante o pedido e a listagem atual em seguida.
4. Dispare dois pedidos seguidos e atrase a resposta do primeiro, e confira que a tela mostra a do segundo.
5. Abra a tela com o servidor derrubado e confira só o aviso e `Tentar de novo`, sem linhas e sem a mensagem de dia sem lançamentos.

Resultado esperado: a falha não apaga nem inventa linhas, e a resposta antiga nunca sobrepõe a nova.

## Cenário 8: aba aberta antes do fechamento

1. Abra a tela do dia em duas abas, com lançamentos no dia.
2. Encerre o dia na primeira aba.
3. Na segunda aba, tente registrar uma venda.
4. Confira a recusa com a mensagem de dia encerrado, que a tela passa a exibir o dia em andamento atual, que as linhas do dia antigo somem enquanto a listagem do dia novo carrega e que a listagem do dia novo mostra `Ainda não houve lançamentos neste dia.`.
5. Confira na rede uma única recarga do dia atual, compartilhada entre o painel e a listagem.
6. Repita os passos 1 e 2 e, na segunda aba, volte à aba de vendas do dia sem lançar. Confira que a tela passa ao dia em andamento atual, com a listagem dele, porque a volta abre a tela de novo e lê o dia atual. A listagem do dia antigo com `estado` `ENCERRADO` e sem `Estornar` é conferida pela API no cenário 6 e, na tela, pelo teste Vitest da atualização da listagem.

Resultado esperado: a listagem nunca mostra linhas de um dia no lugar de outro.

## Cenário 9: estornar uma venda, com confirmação

1. Parta de um dia com uma venda de R$ 40,00 em PIX e uma venda de R$ 32,50 em dinheiro.
2. Toque em `Estornar` na venda em PIX e confira `Confirmar estorno` e `Cancelar` na linha, com o foco em `Cancelar`.
3. Toque em `Cancelar` e confira que nada mudou, que nenhum pedido de estorno foi enviado e que o foco voltou a `Estornar`.
4. Toque em `Estornar` de novo e em `Confirmar estorno`. Confira, sem recarregar a página, a linha marcada `Estornada em dd/mm/aaaa às hh:mm`, sem `Estornar`, o foco na linha, e o painel com recebimentos digitais e total de entradas sem os R$ 40,00.
5. Chame a listagem pela API e confira `estornado` `true`, `estornadoEm` preenchido e os demais campos iguais aos de antes.
6. Num dia em andamento que passou da meia-noite, estorne uma venda registrada antes dela e confira que `Estornada em` mostra a data do momento do estorno, posterior à do registro.

Resultado esperado: o estorno exige confirmação, marca a venda e a tira dos totais sem alterar mais nada.

## Cenário 10: estornar uma saída da gaveta e uma sangria

1. Parta de um dia com uma venda de R$ 100,00 em dinheiro, uma saída de R$ 30,00 de Pagamento de Motoboy pela gaveta e uma sangria de R$ 10,00. O dinheiro em gaveta é R$ 60,00.
2. Estorne a saída e confira o dinheiro em gaveta em R$ 90,00, as despesas em R$ 0,00 e o resultado em R$ 100,00.
3. Estorne a sangria e confira o dinheiro em gaveta em R$ 100,00, as sangrias em R$ 0,00 e o resultado ainda em R$ 100,00.
4. Chame o resumo da HU-006 pela API e confira os mesmos valores.

Resultado esperado: o dinheiro em gaveta volta a incluir o valor da saída estornada.

## Cenário 11: não estornar de novo

1. Estorne uma movimentação e guarde o `estornadoEm`.
2. Chame `POST /api/v1/dias/{diaId}/lancamentos/{lancamentoId}/estorno` de novo e confira `422` com `Esta movimentação já foi estornada.`.
3. Confira que o `estornadoEm` continua o mesmo.
4. Em uma segunda aba que ainda mostra a linha sem estorno, confirme o estorno dela e confira a mensagem, a confirmação fechada e a linha marcada depois da nova listagem.

Resultado esperado: um segundo estorno é sempre recusado, e o primeiro não muda.

## Cenário 12: estorno em dia encerrado

1. Registre uma venda, guarde o `diaId` e o `lancamentoId`, e encerre o dia.
2. Chame o estorno com esses identificadores e confira `422` com `Este dia está encerrado e não aceita lançamentos. A tela foi atualizada para o dia em andamento.`, e que nada mudou.
3. Na tela de uma aba aberta antes do fechamento, confirme o estorno e confira a mensagem, a tela passando ao dia em andamento atual e a listagem e o painel do dia novo.
4. Chame o estorno com o dia encerrado e um `lancamentoId` inválido, como `abc`, e confira o mesmo `422`, porque o dia é conferido antes do lançamento.

Resultado esperado: nenhum estorno é gravado em dia encerrado.

## Cenário 13: movimentação inexistente, de outro dia ou identificador inválido

1. Chame o estorno com um `lancamentoId` que não existe, com `abc`, `+5`, `-5` e `99999999999999999999`, e confira `404` com `Movimentação não encontrada.`.
2. Chame o estorno com o `diaId` do dia em andamento e o `lancamentoId` de um lançamento de outro dia e confira o mesmo `404`.
3. Chame com um `diaId` inexistente ou `abc` e confira `404` com `Dia não encontrado.`.
4. Chame com `017` no lugar de `17` e com zeros à esquerda no `lancamentoId`, e confira o estorno feito.
5. Confira que nenhum lançamento mudou nos passos 1 a 3.

Resultado esperado: identificador inválido nunca vira `500` e nunca estorna outra coisa.

## Cenário 14: estornos simultâneos e estorno durante o fechamento

1. Dispare dois estornos da mesma movimentação ao mesmo tempo e confira um `200` e um `422` de já estornada, com um único `estornadoEm`.
2. Dispare um estorno e o encerramento do mesmo dia ao mesmo tempo e confira que, ou o estorno entrou e a movimentação está fora dos totais do dia encerrado, ou o estorno foi recusado como dia encerrado e a movimentação não está estornada.

Resultado esperado: a trava do dia serializa as escritas.

## Cenário 15: falha ao estornar e toque duplo

1. Com a confirmação aberta, derrube a rede e toque em `Confirmar estorno`.
2. Confira `Não foi possível estornar a movimentação.`, a confirmação ainda aberta, `Confirmar estorno` habilitado de novo e nada mudado.
3. Restabeleça a rede e confirme. Confira o estorno feito.
4. Em outra movimentação, toque duas vezes rápido em `Confirmar estorno` e confira um único pedido de estorno na rede.

Resultado esperado: a falha não muda nada, e o toque duplo não gera dois pedidos.

## Cenário 16: histórico e fechamento com estornos

1. Registre uma venda de R$ 50,00 e uma de R$ 20,00, estorne a de R$ 50,00 e encerre o dia.
2. Chame `GET /api/v1/dias/encerrados` e confira `totalEntradas` `"20.00"` e `totalLancamentos` `2`.
3. Chame o resumo desse dia e confira `totalEntradas` `"20.00"`, igual ao histórico.
4. Num dia novo, registre uma venda, estorne-a e encerre o dia. Confira que o encerramento é aceito, porque a movimentação estornada continua registrada.

Resultado esperado: os totais do histórico e do resumo excluem os estornados, e o dia só com estornos pode ser encerrado.

## Comandos de referência

Os comandos exatos de execução são os dos repositórios de código, conforme o Artigo XI da constituição:

- Testes unitários do back-end: JUnit 5 com Mockito.
- Ponta a ponta de API: Testcontainers com PostgreSQL real.
- Front-end: Vitest para funções e componentes.
- Tela: Playwright em computador e em largura de celular, para cada fluxo afetado.

Este guia não substitui a suíte do repositório. A suíte é a prova exigida pelo Artigo XI.

## Resultado da execução

Executado em 02/12/2026 sobre a `main` com a HU-007, com a API e o app rodando localmente sobre um PostgreSQL novo, com as migrations até a V8. A tela foi conferida no navegador em largura de computador (1280) e de celular (390).

- Cenários de API (1, 2, 4, 5, 6, 9, 10, 11, 12, 13, 14 e 16): 37 verificações, todas aprovadas. No cenário 14, o encerramento entrou antes do estorno, que foi recusado como dia encerrado sem gravar `estornado_em`, um dos dois desfechos aceitos.
- Cenários de tela (1, 2, 3, 4, 7, 8, 9, 10, 11, 12 e 15): 27 verificações em cada largura, todas aprovadas depois do ajuste do passo 6 do cenário 8. A primeira execução desse passo esperava a listagem do dia antigo; a tela passou ao dia em andamento atual, que é o comportamento da abertura da tela desde a HU-001, e o passo e o caso de borda da spec foram alinhados a ele.
- Cenário 13 do guia rápido da HU-006, estorno recalcula o painel: aprovado na tela e pela API.
- Passos condicionados à HU-007 do guia rápido da HU-002 (cenários 3, 7 e 9): aprovados pelos cenários 12 e 16 deste guia.
- Passo 6 do cenário 9, estorno depois da meia-noite: não executado à mão, porque depende do relógio; coberto pelo `LancamentoEstornoIT`, que estorna com o relógio depois da meia-noite.

