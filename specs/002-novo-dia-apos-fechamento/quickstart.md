# Guia de Validação Rápida: Novo dia após o fechamento

Guia para provar, de ponta a ponta, que o fechamento encerra o dia e abre o dia seguinte. Os detalhes de campos estão em [data-model.md](./data-model.md) e o contrato está em [contracts/api-transicao-do-dia.md](./contracts/api-transicao-do-dia.md).

## Pré-requisitos

- Back-end do repositório `bendito-delivary-api` compilado e com PostgreSQL disponível.
- Front-end do repositório `bendito-delivary-app` instalado.
- Sessão de administrador válida para as chamadas de API. A proteção das rotas depende da HU-013 (login do administrador).
- Um dia em andamento com pelo menos uma movimentação, criado pela HU-001 e pelas histórias de venda e de saída.
- A data e a hora usam o fuso do restaurante configurado no servidor, e não o relógio do dispositivo do operador.
- Para o ponta a ponta de API, PostgreSQL real via Testcontainers ou uma instância local.

## Cenário 1: encerrar o dia cria o dia seguinte vazio

1. Parta de um dia em andamento com pelo menos uma movimentação.
2. Chame `POST /api/v1/dias/atual/encerrar` com o `diaId` do dia em andamento, em texto decimal, por exemplo `{ "diaId": "17" }`.
3. Confira que a resposta traz `diaEncerrado` com `estado` igual a `ENCERRADO` e `encerradoEm` preenchido.
4. Confira que a resposta traz `diaEmAndamento` com `estado` igual a `EM_ANDAMENTO`, `totalLancamentos` igual a zero e a data e a hora do momento do encerramento.
5. Abra a tela do dia e confirme que os totais estão zerados e os formulários de venda e de saída estão disponíveis.

Resultado esperado: o dia anterior fica encerrado e o novo dia já está pronto, sem etapa extra.

## Cenário 2: o novo dia persiste e o encerrado fica no histórico

1. Depois do encerramento, recarregue a tela e feche e reabra o navegador.
2. Confira que o dia em andamento continua o mesmo, vazio.
3. Chame `GET /api/v1/dias/encerrados`.
4. Confira que o dia encerrado aparece na lista, com o momento do encerramento, a quantidade de lançamentos e os valores de entradas, despesas, sangrias e resultado.
5. Confira que os valores são iguais aos do momento do fechamento.

Resultado esperado: o novo dia continua em andamento e o dia encerrado está disponível no histórico imediatamente.

## Cenário 3: lançamento no dia encerrado é recusado

1. Guarde o identificador do dia encerrado.
2. Tente criar um lançamento nesse dia por uma rota de venda ou de saída.
3. Confira que a resposta é `422` com a mensagem de dia encerrado.
4. Tente estornar (depende da HU-007) ou cancelar um lançamento desse dia.
5. Confira que a resposta é `422` com a mensagem de dia encerrado.
6. Consulte os lançamentos do dia encerrado e confirme que nada foi gravado nem alterado.

Resultado esperado: nenhum lançamento novo entra no dia encerrado.

## Cenário 4: aba aberta antes do fechamento

1. Abra a tela do dia em duas abas.
2. Encerre o dia na primeira aba.
3. Na segunda aba, tente lançar uma venda ou uma saída.
4. Confira que o lançamento é recusado e que a tela passa a mostrar o dia em andamento atual.

Resultado esperado: a aba antiga não grava no dia encerrado e se atualiza para o novo dia.

## Cenário 5: duas tentativas de encerramento simultâneas

1. Dispare duas chamadas `POST /api/v1/dias/atual/encerrar` ao mesmo tempo, com o mesmo `diaId`.
2. Confira que apenas uma responde `200` e a outra responde `422` com a mensagem de dia já encerrado.
3. Confira que existe exatamente um dia em andamento e apenas um dia encerrado novo.

Resultado esperado: a transição acontece uma única vez.

## Cenário 5B: aba com o dia antigo depois de um novo fechamento

1. Encerre o dia A e registre um lançamento no novo dia B.
2. Chame `POST /api/v1/dias/atual/encerrar` com o `diaId` do dia A.
3. Confira que a resposta é `422` com a mensagem de dia já encerrado.
4. Confira que o dia B continua em andamento, com o lançamento, e que nenhum dia novo foi criado.

Resultado esperado: o fechamento nunca atinge um dia diferente do que a tela exibia.

## Cenário 6: falha no meio da transição

1. Force uma falha na criação do novo dia, por exemplo com um conflito de unicidade.
2. Confira que a chamada de encerramento falha e que a transação é desfeita.
3. Confira que o dia continua em andamento e que nenhum dia novo foi criado.

Resultado esperado: não existe estado pela metade.

## Cenário 7: dia sem movimentações

1. Parta de um dia em andamento sem nenhuma movimentação.
2. Chame `POST /api/v1/dias/atual/encerrar` com o `diaId` do dia em andamento.
3. Confira que a resposta é `422` com a mensagem de dia sem movimentações.
4. Confira que o dia continua em andamento.
5. Condicionado à HU-007: registre uma venda, estorne-a e chame o encerramento de novo. Confira que o dia é encerrado, porque a movimentação estornada continua registrada.

Resultado esperado: a regra da constituição que impede fechar um dia vazio é respeitada.

## Cenário 8: encerramento perto da meia-noite

1. Encerre um dia pouco antes da meia-noite.
2. Confira que o novo dia começa com a data e a hora do momento do encerramento.
3. Depois da meia-noite, consulte o dia atual.
4. Confira que o dia continua em andamento e que o aviso de dia iniciado em data anterior passa a aparecer, sem bloquear lançamentos.

Resultado esperado: o novo dia começa no momento do encerramento e o aviso da HU-001 se aplica a partir da meia-noite.

## Cenário 8B: dia inexistente ou id inválido

1. Chame `POST /api/v1/dias/atual/encerrar` com um `diaId` de um dia que não existe, por exemplo `{ "diaId": "999999" }`.
2. Confira que a resposta é `404` com a mensagem `Dia não encontrado.`.
3. Repita com um `diaId` que não é número, por exemplo `{ "diaId": "abc" }`, e confira o mesmo `404`, sem erro `500`.
4. Repita sem o campo `diaId` e confira `400` com `[diaId] Informe o dia que está sendo encerrado.`.
5. Tente criar um lançamento em `/api/v1/dias/999999/lancamentos` e confira o mesmo `404`.
6. Confira que o dia em andamento continua o mesmo.

Resultado esperado: dia inexistente ou id inválido nunca vira erro genérico, e nada muda.

## Cenário 9: dia encerrado é somente leitura

1. Abra o dia encerrado pelo histórico.
2. Confira os valores e a quantidade de lançamentos. As movimentações são conferidas no detalhe da HU-010. Com a coluna de estorno da HU-007, os totais excluem os lançamentos estornados.
3. Procure ações de lançar, alterar ou reabrir o dia.

Resultado esperado: o dia aparece completo e sem nenhuma ação de escrita.

## Comandos de referência

Os comandos exatos de execução são os dos repositórios de código, conforme o Artigo XI da constituição:

- Testes unitários do back-end: JUnit 5 com Mockito.
- Ponta a ponta de API: Testcontainers com PostgreSQL real.
- Front-end: Vitest para funções e componentes.
- Tela: Playwright em computador e em largura de celular, para cada fluxo afetado.

Este guia não substitui a suíte do repositório. A suíte é a prova exigida pelo Artigo XI.

## Resultado da execução

Executado em 02/12/2026 sobre a `main`, com a API e o app rodando localmente sobre um PostgreSQL novo, com as migrations até a V8. A tela foi conferida no navegador em largura de computador (1280) e de celular (390).

- Cenários de API (1, 2, 3, 5, 5B, 6, 7, 8, 8B e 9): 25 verificações, todas aprovadas. Os passos condicionados à HU-007 (estorno recusado em dia encerrado no cenário 3, dia só com venda estornada encerrado no cenário 7 e histórico sem o estornado no cenário 9) foram executados e aprovados.
- Cenário 5, encerramentos simultâneos: uma chamada respondeu `200` e a outra `422` com `Este dia já foi encerrado. A tela foi atualizada para o dia em andamento.`, com um único dia novo.
- Cenário 6, falha no meio da transição: a falha foi forçada por um gatilho no banco descartável que recusa a criação do novo dia com conflito de unicidade. O encerramento respondeu `500` com a mensagem de erro interno, o dia continuou em andamento e nenhum dia novo foi criado.
- Cenário 8, perto da meia-noite: o novo dia começou com a data e a hora do encerramento. A virada da meia-noite foi simulada preparando no banco a `dataInicio` de ontem: o dia continuou o mesmo, com o aviso e aceitando lançamento. O encerramento pouco antes da meia-noite não foi executado à mão, porque depende do relógio; está coberto pelo `DiaMeiaNoiteTest`.
- Cenários de tela (1, 2, 4 e 9): 5 verificações em cada largura, todas aprovadas. No cenário 9, o histórico mostra os dias encerrados com os valores e a quantidade e não tem nenhuma ação de escrita; o detalhe do dia encerrado depende da HU-010 e não foi executado.
- Ação de cancelar no cenário 3: não executada, depende da HU-017.
- Proteção das rotas por sessão de administrador: não executada, depende da HU-013.
