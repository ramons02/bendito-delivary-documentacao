# Guia de Validação Rápida: Histórico de dias encerrados

Guia para provar, de ponta a ponta, que o histórico lista os dias encerrados, filtra por período, aplica os atalhos e mostra os totais certos. Os campos estão em [data-model.md](./data-model.md) e o contrato em [contracts/api-historico.md](./contracts/api-historico.md).

## Pré-requisitos

- Back-end do repositório `bendito-delivary-api` com PostgreSQL disponível e as migrations das HU-001 a HU-008 aplicadas.
- Front-end do repositório `bendito-delivary-app` instalado.
- Sessão de administrador válida. A proteção das rotas depende da HU-013.
- Dias encerrados criados pelas rotas das HU-003, HU-005 e HU-008: lançar e encerrar com o valor contado. Para datas passadas e para o dia sem conferência, os testes inserem os dias diretamente no banco.
- Data e hora no fuso do restaurante configurado no servidor. Nos testes, o relógio do servidor é fixado, e "hoje" é `2026-12-01` quando não dito outro.
- Massa padrão dos cenários: dia 14 de `2026-11-20`, encerrado `2026-11-20T21:00:00-03:00`, exato; dia 15 de `2026-11-28`, encerrado `2026-11-29T00:30:00-03:00`, sem conferência; dia 16 de `2026-11-29`, com falta de R$ 3,00; dia 17 de `2026-11-30`, com sobra de R$ 5,00, os dois como no exemplo do contrato.
- Cada pedido de merge executa só os cenários das histórias que entrega. Primeiro pedido (Preparação, Histórias 1 e 2): cenários 1 a 14. Cenário 15 (estorno): no primeiro pedido se a HU-007 já estiver mesclada, senão no pedido da HU-007. Segundo pedido (História 3): cenários 16 e 17. Cenário 18 (detalhe): no pedido de merge da HU-010.

## Cenário 1: histórico vazio

1. Sem nenhum dia encerrado, chame `GET /api/v1/dias/encerrados`.
2. Confira `200`, `historicoVazio` `true`, `itens` vazio, `quantidadeDias` `0`, valores `"0.00"` e `hoje` `"2026-12-01"`.
3. Abra a aba de histórico e confira `O histórico ainda está vazio.`, `Totais de todo o histórico` com `0` dias e `R$ 0,00`.

## Cenário 2: lista ordenada e colunas

1. Com a massa padrão, chame a rota sem parâmetros.
2. Confira a ordem 17, 16, 15, 14 e, no item 17, todos os campos do exemplo do contrato.
3. Na tela, confira as colunas `Data`, `Início`, `Fechamento`, `Lançamentos`, `Entradas`, `Despesas`, `Resultado do dia` e `Diferença do caixa` e a linha do dia 17: `30/11/2026`, `08:15`, `23:48`, `12`, `R$ 842,50`, `R$ 120,00`, `R$ 722,50`, `Sobra de R$ 5,00`.
4. Confira que a linha do dia 15 mostra `28/11/2026` e o fechamento `00:30`, sem data.

## Cenário 3: identificação da diferença

1. Confira na resposta `SOBRA` com `"5.00"` (dia 17), `FALTA` com `"-3.00"` (dia 16), `EXATO` com `"0.00"` (dia 14) e `diferenca` e `situacaoDiferenca` nulos (dia 15).
2. Na tela, confira `Sobra de R$ 5,00`, `Falta de R$ 3,00`, `Exato` e `Sem conferência`.

## Cenário 4: totais de todo o histórico e coerência

1. Confira que `totais` é a soma dos quatro itens e `quantidadeDias` `4`, e que o dia 15, sem conferência, entra nos totais.
2. Para cada dia, chame `GET /api/v1/dias/{diaId}/resumo` da HU-006 e confira que entradas, despesas, sangrias e resultado são iguais aos do item.
3. Na tela, confira `Totais de todo o histórico` com `Dias`, `Entradas`, `Despesas`, `Sangrias` e `Resultado` iguais à resposta, e um resultado negativo como `-R$ 50,00` quando a massa tiver despesas maiores que as entradas.

## Cenário 5: dia em andamento e dia recém-encerrado

1. Lance uma venda no dia em andamento e chame a rota: ele não aparece na lista nem nos totais.
2. Encerre o dia pela HU-008, volte à aba de histórico e confira que ele aparece no topo e nos totais.
3. Confira que o histórico abre normalmente com o dia em andamento com lançamentos e sem lançamentos.

## Cenário 6: carregamento e falha

1. Atrase a resposta da rota na tela e confira `Carregando o histórico.` no lugar dos totais e da lista, sem zeros.
2. Faça a rota responder `500` e confira `Não foi possível carregar o histórico.`, `Tentar de novo`, sem totais e sem lista, e o foco onde estava.
3. Escolha `Tentar de novo`, confira o botão desabilitado durante o pedido e reabilitado se falhar de novo, e a lista ao responder `200`, com o filtro mantido.
4. Repita com falha de rede e com `400`.

## Cenário 7: filtro com as duas datas

1. Chame a rota com `dataInicial=2026-11-29&dataFinal=2026-11-30` e confira os dias 17 e 16 e os totais do exemplo do contrato.
2. Na tela, preencha `De` e `Até` com essas datas e confira a lista, `Totais do período escolhido` e os valores.

## Cenário 8: uma data só e limpar filtro

1. Chame com só `dataInicial=2026-11-29`: dias 17 e 16. Com só `dataFinal=2026-11-28`: dias 15 e 14.
2. Chame com `dataInicial=` vazio: todos os dias.
3. Na tela, preencha só `De`, confira `Limpar filtro` visível, escolha-o e confira as datas em branco, todos os dias e `Totais de todo o histórico`. Sem data preenchida, `Limpar filtro` não aparece.

## Cenário 9: período sem dias e datas invertidas

1. Chame com `dataInicial=2026-10-01&dataFinal=2026-10-31`: `itens` vazio, totais zerados, `historicoVazio` `false`.
2. Chame com `dataInicial=2026-11-30&dataFinal=2026-11-20`: mesmo resultado, `200`.
3. Na tela, confira `Não há dias encerrados no período escolhido.` e os totais zerados nos dois casos.

## Cenário 10: filtro pela data de início

1. Chame com `dataInicial=2026-11-29&dataFinal=2026-11-29` e confira que o dia 15, iniciado em `2026-11-28` e encerrado em `2026-11-29`, não aparece.
2. Chame com `dataInicial=2026-11-28&dataFinal=2026-11-28` e confira que ele aparece.

## Cenário 11: datas inválidas

1. Chame com `dataInicial=2026-02-30`, `01/12/2026`, `2026-1-5`, `abc` e com dígitos de outro alfabeto, e confira `400` com `[dataInicial] Informe a data inicial no formato AAAA-MM-DD.`, nunca `500`.
2. Chame com `dataInicial=2026-11-01&dataFinal=2026-13-01` e confira `400` com `[dataFinal] Informe a data final no formato AAAA-MM-DD.`.
3. Chame com as duas inválidas e confira a mensagem de `dataInicial`.
4. Chame com um parâmetro desconhecido e confira que ele é ignorado.

## Cenário 12: respostas fora de ordem e troca de aba

1. Na tela, mude o filtro duas vezes seguidas, com a primeira resposta chegando depois da segunda, e confira que a lista é a do segundo filtro.
2. Preencha um filtro, vá à aba de vendas do dia e volte: o filtro está em branco e a lista foi pedida de novo.

## Cenário 13: instante único e somente leitura

1. Dispare a listagem enquanto um fechamento é concluído e confira que `historicoVazio`, os itens e os totais são todos de antes ou todos de depois.
2. Envie `POST`, `PUT`, `PATCH` e `DELETE` para `/api/v1/dias/encerrados` e confira resposta de erro, nunca `2xx`, e nenhum dia nem lançamento alterado.
3. Na tela, confira que não há ação de lançar, alterar, estornar, cancelar ou reabrir.

## Cenário 14: celular e muitos dias

1. Com 400 dias encerrados e valores de R$ 99.999,99, confira que a lista traz todos, que os totais saem exatos e que a soma das linhas é igual aos totais.
2. Em largura de celular, confira que os campos de filtro e os atalhos cabem na tela, que a tabela rola dentro do cartão e que a página não tem rolagem horizontal.

## Cenário 15: estorno (depende da HU-007)

1. Num dia encerrado com uma venda estornada antes do encerramento, chame a rota com um filtro que o inclua.
2. Confira que `totalEntradas` do item e dos totais não inclui a estornada e que `totalLancamentos` a conta.

## Cenário 16: atalhos

1. Com `hoje` `2026-12-01`, escolha `Últimos 7 dias` e confira `De` `2026-11-25`, `Até` `2026-12-01`, e a lista e os totais do período.
2. Escolha `Este mês` e confira `De` `2026-12-01`, `Até` `2026-12-31`.
3. Escolha `Tudo` e confira as datas em branco e `Totais de todo o histórico`.
4. Com o dispositivo em outra data e fuso, confira que os atalhos usam o `hoje` do servidor.
5. Confira que, a partir da aba de histórico aberta, o dia 16 é encontrado em até três ações: escolher `Últimos 7 dias` e localizar a linha.

## Cenário 17: atalhos nas viradas e antes da primeira resposta

1. Com `hoje` `2026-03-03`, confira `Últimos 7 dias` de `2026-02-25` a `2026-03-03`. Com `hoje` `2024-02-10`, `Este mês` de `2024-02-01` a `2024-02-29`. Com `hoje` `2027-01-04`, `Últimos 7 dias` de `2026-12-29` a `2027-01-04`.
2. Antes da primeira resposta e quando a primeira falhou, confira `Últimos 7 dias` e `Este mês` desabilitados e `Tudo` habilitado.

## Cenário 18: detalhe (depende da HU-010)

1. Filtre um período, role a lista e escolha `Ver detalhes` no dia 16.
2. Confira que o detalhe do dia 16 abre por cima do histórico e que, por baixo, o filtro, as datas, a lista e a rolagem continuam iguais.
3. Antes da HU-010, confira que a linha não mostra `Ver detalhes`.
