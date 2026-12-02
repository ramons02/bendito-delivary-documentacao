# Guia de Validação Rápida: Resultado do dia e totais por período

Guia para provar, de ponta a ponta, os cinco critérios de aceite da HU-019. A massa está em [data-model.md](./data-model.md) e as interfaces em [contracts/aceite-resultado-e-totais.md](./contracts/aceite-resultado-e-totais.md).

## Pré-requisitos

- Back-end do repositório `bendito-delivary-api` com PostgreSQL disponível e as migrations das HU-001 a HU-015 aplicadas.
- Front-end do repositório `bendito-delivary-app` instalado.
- Sessão de administrador válida (HU-013).
- Implementadas as HU-006, HU-007, HU-008, HU-009, HU-011, HU-013, HU-014 e HU-015.
- Cada pedido de merge executa só os cenários que entrega. Primeiro pedido (API): cenários 1 a 4. Segundo pedido (app): cenários 5 a 7.

## Cenário 1: resultado do dia e sangria

1. No dia em andamento, lance uma venda de R$ 100,00 em dinheiro e um Pagamento de Motoboy de R$ 30,00 pela gaveta.
2. Chame `GET /api/v1/dias/{diaId}/resumo` e confira `totalEntradas` `"100.00"`, `despesas` `"30.00"`, `sangrias` `"0.00"`, `resultado` `"70.00"` e `resultadoNegativo` `false`.
3. Lance uma Sangria de R$ 20,00 e confira `resultado` `"70.00"`, `despesas` `"30.00"`, `sangrias` `"20.00"` e `dinheiroEmGaveta` `"50.00"`.
4. Confira que nenhuma chave da resposta fala de custo ou de lucro por item.

## Cenário 2: resultado negativo do dia

1. Encerre o dia do cenário 1 com contado R$ 50,00.
2. No dia novo, antes de qualquer lançamento, confira `resultado` `"0.00"` e `resultadoNegativo` `false`.
3. Lance uma venda de R$ 50,00 em PIX e uma Compra de Insumos de R$ 130,00 por Conta/PIX.
4. Confira `resultado` `"-80.00"`, `resultadoNegativo` `true` e `dinheiroEmGaveta` `"0.00"`.

## Cenário 3: estorno e pedido cancelado

1. No dia do cenário 1, antes de encerrá-lo, lance uma venda de R$ 40,00 em PIX e confira `resultado` `"110.00"`; estorne-a e confira `"70.00"`.
2. Registre um pedido de um item de R$ 28,00 em PIX, confira `resultado` `"98.00"`, estorne a venda pelo `lancamentoId` do pedido e confira `"70.00"`.

## Cenário 4: totais do período e linha de total do CSV

1. Com os dias B e C da massa encerrados e o dia A inserido com data de início dez dias antes de hoje, chame `GET /api/v1/dias/encerrados?dataInicial=<hoje>&dataFinal=<hoje>`.
2. Confira `totais` com `quantidadeDias` `2`, `totalEntradas` `"150.00"`, `totalDespesas` `"160.00"`, `totalSangrias` `"20.00"` e `resultado` `"-10.00"`, que o dia A não está nos itens e que o item do dia B tem `totalLancamentos` `5`, contando a venda estornada e a venda do pedido cancelado.
3. Chame a exportação com as mesmas datas e confira a última linha `Total do período (2 dias);;;;150,00;160,00;20,00;-10,00;;;;`.
4. Repita com o período do dia A: `quantidadeDias` `1` e `Total do período (1 dia);;;;500,00;0,00;0,00;500,00;;;;`.
5. Repita sem filtro: `quantidadeDias` `3`, resultado `"490.00"` e `Total do período (3 dias);;;;650,00;160,00;20,00;490,00;;;;`.
6. Com um dia em andamento com lançamentos, confira que ele não entra em nenhum dos totais acima.

## Cenário 5: cor do cartão de totais

1. Com totais de resultado `"-10.00"`, confira `-R$ 10,00` com a classe de valor negativo.
2. Com `"0.00"` e com `"490.00"`, confira a classe de valor positivo.
3. Confira `Entradas` com a classe positiva, `Despesas` com a negativa, e `Dias` e `Sangrias` sem classe de cor, com os dois títulos.

## Cenário 6: percurso na tela em computador

1. Se o dia em andamento já tiver lançamentos de outro teste, encerre-o com `fecharCaixa` e qualquer valor contado, para começar num dia vazio.
2. Na aba de histórico, escolha `Últimos 7 dias`, copie a data de `Até` (hoje) para `De` e anote os valores do cartão `Totais do período escolhido`. Daqui até ler o cartão são duas ações (atalho e ajuste de `De`); com o atalho só, uma, o que prova o SC-005.
3. Na aba de vendas do dia, lance uma venda de R$ 100,00 em dinheiro e um Pagamento de Motoboy de R$ 30,00 pela gaveta, e confira `Resultado do dia` `R$ 70,00`.
4. Lance uma Sangria de R$ 20,00 e confira `Resultado do dia` ainda `R$ 70,00`, `Sangrias` `R$ 20,00` e a nota `Retirada de dinheiro, não entra no resultado`.
5. Lance uma venda de R$ 40,00 em PIX, estorne-a pela listagem e confira `Resultado do dia` `R$ 70,00`.
6. Lance uma Compra de Insumos de R$ 150,00 por Conta/PIX e confira `Resultado do dia` `-R$ 80,00` com `Atenção: o resultado do dia está negativo.`.
7. Encerre o dia com contado R$ 50,00, volte ao histórico com o mesmo filtro e confira que, em relação ao anotado no passo 2, `Dias` cresceu 1, `Entradas` cresceu R$ 100,00, `Despesas` cresceu R$ 180,00, `Sangrias` cresceu R$ 20,00 e `Resultado` diminuiu R$ 80,00, comparando por valor.
8. Escolha `Exportar CSV`, abra o arquivo baixado e confira que a última linha começa com `Total do período (` e traz entradas, despesas, sangrias e resultado iguais aos do cartão.
9. Filtre só a data de ontem e confira que a lista não tem nenhuma linha com a data de hoje.

## Cenário 7: percurso na tela em largura de celular

1. Repita os passos 1 a 9 do cenário 6 em largura de celular, inclusive o `Exportar CSV`, sem rolagem horizontal da página, e confira o resultado do período com a classe de valor negativo quando o valor do cartão ficar negativo.
