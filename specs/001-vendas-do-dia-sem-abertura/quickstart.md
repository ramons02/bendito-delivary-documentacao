# Guia de Validação Rápida: Vendas do dia sem abertura de caixa

Guia para provar, de ponta a ponta, que o dia em andamento funciona. Os detalhes de campos estão em [data-model.md](./data-model.md) e o contrato está em [contracts/api-dia-atual.md](./contracts/api-dia-atual.md).

## Pré-requisitos

- Back-end do repositório `bendito-delivary-api` compilado e com PostgreSQL disponível.
- Front-end do repositório `bendito-delivary-app` instalado.
- Sessão de administrador válida para as chamadas de API. A proteção da rota depende da HU-013 (login do administrador).
- A comparação de datas usa o fuso do restaurante configurado no servidor, e não o relógio do dispositivo do operador.
- Para o ponta a ponta de API, PostgreSQL real via Testcontainers ou uma instância local.

## Cenário 1: primeiro acesso cria o dia sem abertura

1. Parta de um banco sem nenhum dia em andamento.
2. Chame `GET /api/v1/dias/atual`.
3. Confira que a resposta tem `estado` igual a `EM_ANDAMENTO`, `dataInicio` igual à data local de hoje e `horaInicio` preenchido.
4. Abra a tela do dia no front-end e confirme que os formulários de venda e de saída já estão disponíveis, sem etapa de abertura.

Resultado esperado: o dia nasce no primeiro acesso, com data e horário de início, e a tela já aceita lançamentos.

## Cenário 2: chamadas repetidas não duplicam o dia

1. Chame `GET /api/v1/dias/atual` duas vezes seguidas.
2. Compare o `id` e o `horaInicio` das duas respostas.

Resultado esperado: as duas respostas trazem o mesmo `id` e o mesmo `horaInicio`.

## Cenário 3: lançamento sobrevive a fechar e reabrir

1. Com o dia em andamento, registre um lançamento pela história de venda ou de saída.
2. Recarregue a tela do dia e, em seguida, feche e reabra o navegador.
3. Confira que o lançamento continua associado ao dia em andamento.

Resultado esperado: o lançamento permanece e o dia continua com os mesmos dados.

## Cenário 4: estado vazio

1. Parta de um dia em andamento sem lançamentos.
2. Abra a tela do dia.

Resultado esperado: os totais aparecem zerados e a listagem informa que ainda não houve lançamentos.

## Cenário 5: aviso de dia iniciado em data anterior

1. Prepare um dia em andamento com `dataInicio` de ontem e nenhum encerramento.
2. Chame `GET /api/v1/dias/atual`.
3. Confira que `iniciadoEmDataAnterior` vem verdadeiro e que `dataInicio` é a data de ontem.
4. Abra a tela do dia e confirme que o aviso com a data de início aparece.
5. Lance uma venda e uma saída.

Resultado esperado: o aviso aparece com a data correta e nenhum lançamento é bloqueado.

## Cenário 6: título do topo usa a data real do dia

1. Com um dia iniciado hoje, abra a tela e confira o título e o horário de início.
2. Com um dia iniciado ontem, abra a tela e confira que o topo mostra a data de ontem e o horário de início real.

Resultado esperado: o título reflete a data real de início do dia, e não a data do acesso.

## Comandos de referência

Os comandos exatos de execução são os dos repositórios de código, conforme o Artigo XI da constituição:

- Testes unitários do back-end: JUnit 5 com Mockito.
- Ponta a ponta de API: Testcontainers com PostgreSQL real.
- Front-end: Vitest para funções e componentes.
- Tela: Playwright em computador e em largura de celular, para cada fluxo afetado.

Este guia não substitui a suíte do repositório. A suíte é a prova exigida pelo Artigo XI.

## Resultado da execução

Executado em 02/12/2026 sobre a `main`, com a API e o app rodando localmente sobre um PostgreSQL novo, com as migrations até a V8. A tela foi conferida no navegador em largura de computador (1280) e de celular (390).

- Cenários de API (1, 2, 3 e 5): 6 verificações, todas aprovadas. O primeiro acesso criou o dia com a data de hoje, as chamadas repetidas trouxeram o mesmo `id` e o mesmo `horaInicio` e o banco ficou com um único dia.
- Cenários de tela (1, 3, 4, 5 e 6): 7 verificações em cada largura, todas aprovadas. O lançamento continuou no dia depois de recarregar a página e de abrir um navegador novo.
- Cenários 5 e 6 com dia iniciado ontem: o dia em andamento foi preparado direto no banco com `dataInicio` de ontem, e o aviso, o topo com a data real e os lançamentos de venda e de saída pela tela foram aprovados.
- Proteção da rota por sessão de administrador: não executada, depende da HU-013.
