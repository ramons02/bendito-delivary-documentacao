# Guia de Validação Rápida: Fechar o caixa do dia com conferência cega

Guia para provar, de ponta a ponta, que o fechamento é cego, calcula o esperado e a diferença pelo Artigo VIII, grava os valores no dia encerrado e deixa recontar e cancelar sem gravar nada. Os campos estão em [data-model.md](./data-model.md) e o contrato em [contracts/api-fechamento-do-caixa.md](./contracts/api-fechamento-do-caixa.md).

## Pré-requisitos

- Back-end do repositório `bendito-delivary-api` compilado, com PostgreSQL disponível e as migrations até a V9 aplicadas.
- Front-end do repositório `bendito-delivary-app` instalado.
- Sessão de administrador válida. A proteção das rotas depende da HU-013.
- HU-001 a HU-007 implementadas, porque as histórias são implementadas em ordem.
- Um dia em andamento e o `diaId` dele, como `17`. Os lançamentos são criados pelas rotas das HU-003 e HU-005, e o estorno pela rota da HU-007.
- Para a ponta a ponta de API, PostgreSQL real via Testcontainers ou uma instância local.
- O único pedido de merge desta história executa todos os cenários.

## Cenário 1: conferência cega e resultado

1. Registre o dia do exemplo da HU-006: vendas de R$ 100,00 em dinheiro e R$ 150,00 em formas digitais, saídas de R$ 30,00 de motoboy pela gaveta, R$ 20,00 de insumos por Conta/PIX e R$ 15,00 de sangria. O dinheiro em gaveta é R$ 55,00.
2. Abra a tela do dia e escolha `Fechar o caixa do dia`. Confira que a janela abre na contagem, com o foco em `Dinheiro contado na gaveta`, e que nenhum valor esperado aparece.
3. Chame `POST /api/v1/dias/atual/conferir` sem `valorContado` e confira `400` com `[valorContado] Informe o valor contado na gaveta.` e nenhum valor esperado na resposta.
4. Na tela, informe `80,00` no contado e `20,00` no troco e escolha `Conferir`. Confira `Sobra de caixa` com `R$ 5,00`, `Esperado em gaveta` `R$ 75,00` e `Contado em gaveta` `R$ 80,00`.
5. Chame a conferência com `valorContado` `"70.00"` e `trocoInicial` `"20.00"` e confira `diferenca` `"-5.00"` e `situacao` `FALTA`. Com `"75.00"`, confira `"0.00"` e `EXATO`.
6. Confira que o dia continua em andamento e que nada foi gravado no dia.

Resultado esperado: o esperado só aparece depois do contado, e os valores batem com a conta feita à mão.

## Cenário 2: troco em branco e contado zero

1. No mesmo dia, confira com contado `55,00` e troco em branco. Confira `Caixa batendo certinho`, sem valor de diferença, e `Esperado em gaveta` `R$ 55,00`.
2. Chame a conferência com `trocoInicial` ausente, com `null`, com `""` e com `"  "`, e confira `trocoInicial` `"0.00"` nas quatro.
3. Confira com contado `0` e confira `Falta de caixa` com `R$ 55,00`.

Resultado esperado: o troco em branco vale zero e o contado zero é aceito.

## Cenário 3: validação dos valores

1. Na tela, tente conferir com o contado vazio e confira `Informe o valor contado na gaveta.` abaixo do campo, sem pedido ao servidor.
2. Repita com `-5`, `abc`, `10,555`, `1000000` no contado, e com `-1`, `abc`, `1,555` e `1000000` no troco, e confira a mensagem de cada caso, com o que foi digitado mantido.
3. Chame a conferência com os mesmos valores e confira cada `400` com a mensagem fixa do contrato, na ordem: contado antes do troco, e dentro de cada valor formato, casas, não negativo, teto (`-5.555` recebe a de casas decimais).
4. Chame com o contado inválido e um `diaId` inexistente e confira que vem o `400` do contado, não o `404`.

Resultado esperado: valores inválidos nunca chegam ao cálculo, e as mensagens são as fixas.

## Cenário 4: confirmar o fechamento

1. Confira com contado `80,00` e troco `20,00` e escolha `Confirmar fechamento`.
2. Confira que a janela fecha, a tela mostra o novo dia vazio e o painel pede o resumo do novo dia.
3. Confira na resposta do encerramento `diaEncerrado` com `trocoInicial` `"20.00"`, `valorEsperado` `"75.00"`, `valorContado` `"80.00"`, `diferenca` `"5.00"`, `situacao` `SOBRA` e `encerradoEm` preenchido, e `diaEmAndamento` sem valores de conferência.
4. Consulte a tabela `dia` e confira as quatro colunas gravadas no dia encerrado e nulas no novo dia.
5. Chame o encerramento sem `valorEsperado` e confira `400` com `[valorEsperado] Confira o caixa antes de confirmar o fechamento.`.

Resultado esperado: o dia vai para o histórico com os valores mostrados, e o novo dia começa vazio.

## Cenário 5: recontar e cancelar

1. Abra o fechamento, confira com `80,00`, escolha `Recontar` e confira a contagem com `80,00` e `20,00` ainda digitados e o foco no contado.
2. Troque para `75,00`, confira e veja `Caixa batendo certinho`.
3. Escolha `Cancelar` no resultado e confira que a janela fecha, o foco volta ao botão `Fechar o caixa do dia` e o dia continua em andamento, sem nada gravado.
4. Abra de novo e confira os campos vazios. Escolha `Cancelar` na contagem e confira o mesmo.

Resultado esperado: recontar e cancelar nunca gravam nada.

## Cenário 6: dia sem lançamentos

1. Parta de um dia em andamento sem lançamentos e confira o botão `Fechar o caixa do dia` indisponível com `Não há lançamentos para fechar.`.
2. Chame a conferência e o encerramento com valores válidos e confira `422` com a mensagem de dia sem movimentações da HU-002.
3. Registre uma venda e confira que o botão fica disponível sem recarregar a página.
4. Registre um pedido na aba de pedidos (quando a HU-015 existir), volte à aba de vendas de um dia vazio e confira o botão disponível.

Resultado esperado: o dia vazio não fecha, e o botão acompanha a primeira movimentação.

## Cenário 7: lançamento entre a conferência e a confirmação

1. Confira o caixa e fique no resultado.
2. Em outra aba, registre uma venda em dinheiro de R$ 10,00 no mesmo dia.
3. Volte e escolha `Confirmar fechamento`. Confira `Os lançamentos do dia mudaram depois da conferência. Confira o caixa de novo.`, a janela na contagem com os valores digitados e o dia em andamento.
4. Confira de novo e veja o esperado `R$ 85,00`. Confirme e confira o encerramento.
5. Repita registrando uma venda por PIX entre a conferência e a confirmação e confira que o encerramento passa, porque o esperado não mudou.

Resultado esperado: nunca se grava uma diferença que o responsável não viu.

## Cenário 8: aba desatualizada e confirmação simultânea

1. Abra a tela do dia em duas abas e abra o fechamento nas duas.
2. Confirme o fechamento na primeira.
3. Na segunda, escolha `Conferir` ou `Confirmar fechamento` e confira a mensagem de dia já encerrado da HU-002, a janela fechada e a tela no novo dia.
4. Dispare duas confirmações simultâneas do mesmo dia pela API e confira um `200`, uma recusa de dia já encerrado e um único dia encerrado com os valores.

5. Com uma confirmação de estorno aberta na listagem, escolha `Fechar o caixa do dia` e confira que a confirmação fecha sem estornar e a janela de fechamento abre.
6. Simule falha na recarga do dia atual depois de uma recusa e confira o aviso com `Tentar de novo`, que repete a recarga.

Resultado esperado: o fechamento nunca atinge outro dia e acontece uma vez só.

## Cenário 9: falhas de rede

1. Simule falha de rede na conferência e confira `Não foi possível conferir o caixa. Tente de novo.`, a janela na contagem com os valores e `Conferir` habilitado de novo.
2. Simule falha de rede na confirmação e confira `Não foi possível fechar o caixa. Tente de novo.`, a janela no resultado e `Confirmar fechamento` habilitado de novo.
3. Simule uma confirmação gravada com a resposta perdida e repita: confira a mensagem de dia já encerrado e a tela no novo dia.
4. Clique duas vezes rápido em `Conferir` e em `Confirmar fechamento` e confira um único pedido de cada.

Resultado esperado: falha nunca deixa o fechamento pela metade nem dispara dois pedidos.

## Cenário 10: estornos e dinheiro em gaveta negativo

1. Estorne a venda em dinheiro de R$ 100,00 do dia do cenário 1 e confira, com troco em branco e contado `0`, `valorEsperado` `"-45.00"` e `Sobra de caixa` de `R$ 45,00`, com o esperado mostrado como `-R$ 45,00`.
2. Num dia novo, registre uma venda, estorne-a e confira o botão disponível e a conferência com esperado igual ao troco informado. Confirme e confira o encerramento.

Resultado esperado: estornadas ficam fora do esperado, e o esperado negativo é tratado como qualquer valor.

## Comandos de referência

Os comandos exatos são os dos repositórios de código, conforme o Artigo XI da constituição:

- Unitários do back-end: JUnit 5 com Mockito.
- Ponta a ponta de API: Testcontainers com PostgreSQL real.
- Front-end: Vitest.
- Tela: Playwright em computador e em largura de celular.

Este guia não substitui a suíte do repositório.

## Resultado da execução

Executado em 02/12/2026 sobre os ramos `feature/fechar-caixa-do-dia` da API e do app, com a API e o app rodando localmente sobre um PostgreSQL novo, com as migrations até a V9. A tela foi conferida no navegador em largura de computador (1280) e de celular (390).

- Cenários de API (1 a 4, 6, 7, 8 e 10): 34 verificações, todas aprovadas. A conferência não gravou nada no dia, as quatro colunas ficaram gravadas no dia encerrado e nulas no novo dia, o campo inválido veio antes do dia inexistente, a venda em dinheiro entre a conferência e a confirmação recusou como conferência desatualizada e a nova conferência mostrou o esperado de `85.00`, a venda por PIX no mesmo ponto não impediu o encerramento, e as duas confirmações simultâneas deram um `200`, uma recusa de dia já encerrado e um único dia encerrado.
- Cenários de tela (1 a 10): 20 verificações em cada largura, todas aprovadas, inclusive as duas abas no cenário 8, a confirmação de estorno fechada ao abrir a janela, a falha da recarga com `Tentar de novo`, as falhas de rede por interceptação, a confirmação gravada com a resposta perdida e o clique duplo com um único pedido.
- Passo 4 do cenário 6, a aba de pedidos: não executado, depende da HU-015.
- Proteção das rotas por sessão de administrador: não executada, depende da HU-013.
