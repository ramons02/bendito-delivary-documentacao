# Guia de Validação Rápida: Calculadora de troco

Guia para provar, de ponta a ponta, que a calculadora mostra o troco, que o servidor exige e grava o valor recebido e que os totais não o usam. Os detalhes de campos estão em [data-model.md](./data-model.md) e o contrato está em [contracts/api-calculadora-de-troco.md](./contracts/api-calculadora-de-troco.md).

## Pré-requisitos

- Back-end do repositório `bendito-delivary-api` compilado e com PostgreSQL disponível, com as migrations até a V5 aplicadas.
- Front-end do repositório `bendito-delivary-app` instalado.
- Sessão de administrador válida para as chamadas de API. A proteção das rotas depende da HU-013.
- Um dia em andamento, criado pela HU-001, e o `diaId` dele, um número como `17`.
- Para o ponta a ponta de API, PostgreSQL real via Testcontainers ou uma instância local.

## Cenário 1: troco aparece na hora

1. Na tela de vendas, informe valor `32,50` e escolha Dinheiro.
2. Informe valor recebido `50,00`.
3. Confira que o troco `R$ 17,50` aparece em destaque sem confirmar a venda.

4. Apague o valor da venda e confira que nenhum troco é mostrado e que aparece a orientação de informar os dois valores. Repita apagando só o valor recebido.
5. Digite o valor recebido com vírgula e depois com ponto e confira que os dois são aceitos.

Resultado esperado: o troco é mostrado a cada alteração dos valores, e sem um dos dois valores só a orientação aparece.

## Cenário 2: sem troco

1. Informe valor recebido igual ao valor da venda.
2. Confira a indicação `Sem troco para devolver.`

Resultado esperado: troco zero é indicado, sem valor em destaque.

## Cenário 3: calculadora só em dinheiro

1. Escolha PIX e confira que a calculadora não aparece.
2. Volte para Dinheiro, informe um valor recebido, troque para Cartão de Débito e volte para Dinheiro.
3. Confira que o valor recebido voltou vazio.

Resultado esperado: a calculadora existe só em Dinheiro e o recebido é descartado ao trocar a forma.

## Cenário 4: atalhos

1. Informe valor `32,50` e escolha Dinheiro.
2. Toque em valor exato e confira que o recebido vale `32,50`, mesmo que o campo mostre `32,5`, e que o troco é zero.
3. Toque no atalho `R$ 50,00` e confira que o recebido vale `50`, e o troco, `R$ 17,50`.
4. Toque no atalho `R$ 20,00` e confira que a tela mostra quanto falta (`R$ 12,50`).
5. Limpe o valor da venda e confira que o atalho de valor exato some e os de nota continuam.

Resultado esperado: cada atalho preenche o recebido e recalcula o troco.

## Cenário 5: insuficiente na tela

1. Informe valor `32,50`, Dinheiro, recebido `30,00`, canal e demais campos.
2. Confirme.
3. Confira a mensagem de valor recebido menor que o da venda e que nada foi enviado.
4. Apague o valor recebido, confirme de novo e confira a mensagem `Informe quanto o cliente entregou, em reais.`, também sem nada enviado.

5. Deixe o canal em branco, com valor recebido preenchido, confirme e confira que o valor recebido continua no formulário.

Resultado esperado: a venda não é registrada e o que foi digitado permanece.

## Cenário 6: venda em dinheiro gravada pela API

1. Chame `POST /api/v1/dias/{diaId}/lancamentos` com `VENDA`, `valor` `32.50`, `formaPagamento` `DINHEIRO` e `valorRecebido` `50.00`.
2. Confira `201` com `valorRecebido` igual a `50.00` e `troco` igual a `17.50`. Depois da HU-005, a resposta também traz `categoria` e `origemRecurso` nulos (ajuste da T025 da HU-005).
3. Repita com `valorRecebido` `32.50` e confira `troco` igual a `0.00`.
4. Confira que o troco enviado no corpo, se houver, é ignorado.

Resultado esperado: o servidor calcula e grava o troco.

## Cenário 7: recusas de valorRecebido pela API

1. Envie `DINHEIRO` sem `valorRecebido` e confira `400` com `[valorRecebido] Informe quanto o cliente entregou, em reais.`
2. Envie `valorRecebido` `30.00` e também `32.49` para valor `32.50` e confira a mensagem de valor menor que o da venda.
3. Envie `0`, `-5.00`, `abc`, `1e3` e `+5`, e também texto vazio, que vale como ausente.
4. Envie `50.555` e `100000.00` e confira recusa por casas decimais e por teto. Envie `99999.99` para venda de `10.00` e confira o aceite.
5. Confira que nenhuma venda foi gravada nas tentativas recusadas.

Resultado esperado: cada recusa informa o campo `valorRecebido` e nada é gravado.

## Cenário 8: valor recebido fora do dinheiro

1. Envie `PIX`, `valor` `32.50` e `valorRecebido` `50.00`.
2. Confira `400` com `[valorRecebido] O valor recebido só vale para pagamento em dinheiro.`
3. Envie `PIX` sem `valorRecebido`, e também com `valorRecebido` vazio ou só com espaços, e confira `201` com `valorRecebido` e `troco` nulos.

Resultado esperado: recebido e troco existem só em dinheiro.

## Cenário 9: dinheiro em gaveta não usa o recebido

1. Registre uma venda de `32.50` em dinheiro com recebido `50.00`.
2. Confira, com os totais do painel (HU-006) ou, até ele existir, somando os lançamentos do dia direto no banco, que o dinheiro em gaveta aumentou `32.50` e não `50.00` nem `17.50`.

Resultado esperado: só o valor da venda entra no dinheiro em gaveta.

## Cenário 10: persistência

1. Registre uma venda em dinheiro com troco, recarregue a página e reinicie a aplicação.
2. Confira que `valorRecebido` e `troco` continuam com a venda, consultando a tabela `lancamento`, porque a listagem na tela é da HU-007.

Resultado esperado: os dois campos persistem.

## Cenário 11: restrições do banco

1. Tente inserir direto uma venda em dinheiro sem recebido, com recebido menor que o valor, com troco diferente da diferença, com recebido acima de `99999.99` e uma venda em PIX com recebido.
2. Confira que o banco recusa todas.

Resultado esperado: o banco garante a coerência mesmo sem a aplicação.

## Cenário 12: aba aberta antes do fechamento

1. Abra a tela em duas abas e encerre o caixa em uma delas.
2. Na outra, preencha uma venda em dinheiro com valor recebido e confirme.
3. Confira a recusa por dia encerrado, que a tela passou a mostrar o dia atual e que o valor recebido continua no formulário.

Resultado esperado: o recebido digitado não se perde na recusa.

## Cenário 13: duas vendas em dinheiro seguidas

1. Registre uma venda em dinheiro com valor recebido e espere o formulário limpar.
2. Escolha Dinheiro de novo para uma segunda venda.
3. Confira que o valor recebido da venda anterior não foi carregado e que a calculadora está vazia.

Resultado esperado: o recebido de uma venda não passa para a seguinte.

## Cenário 14: migration sobre vendas antigas

1. Parta de um banco com vendas em dinheiro gravadas pela HU-003 e aplique a V5.
2. Confira que cada uma ficou com `valor_recebido` igual ao `valor` e troco zero e que os totais não mudaram.

Resultado esperado: a migration não quebra dados existentes.

## Comandos de referência

Os comandos exatos de execução são os dos repositórios de código, conforme o Artigo XI da constituição:

- Testes unitários do back-end: JUnit 5 com Mockito.
- Ponta a ponta de API: Testcontainers com PostgreSQL real.
- Front-end: Vitest para funções e componentes.
- Tela: Playwright em computador e em largura de celular, para cada fluxo afetado.

Este guia não substitui a suíte do repositório. A suíte é a prova exigida pelo Artigo XI.

## Resultado da execução

Executado em 02/12/2026 sobre a `main` com as HU-001 a HU-007, com a API e o app rodando localmente sobre um PostgreSQL novo, com as migrations até a V8. A tela foi conferida no navegador em largura de computador (1280) e de celular (390).

- Cenários de API e de banco (6, 7, 8, 9 e 11): 24 verificações, todas aprovadas. O troco enviado no corpo foi ignorado, e o banco recusou as cinco inserções incoerentes do cenário 11 pelas restrições da V5.
- Cenário 10, persistência: aprovado. A venda em dinheiro com troco continuou com `valor_recebido` `50.00` e `troco` `17.50` na tabela `lancamento` e na listagem da HU-007 depois de reiniciar a API.
- Cenário 14, migration sobre vendas antigas: aprovado num banco à parte com as migrations V1 a V4 e três vendas antigas. Depois da V5, as duas vendas em dinheiro ficaram com `valor_recebido` igual ao `valor` e troco `0.00`, a venda em PIX ficou com os dois campos nulos, e as somas não mudaram.
- Cenários de tela (1, 2, 3, 4, 5, 12 e 13): 10 verificações em cada largura, todas aprovadas. No cenário 4, os atalhos preenchem o recebido com duas casas, como `50,00`, o que a decisão já registrada para os atalhos prevê.
- Sessão de administrador: não executado, depende da HU-013.
