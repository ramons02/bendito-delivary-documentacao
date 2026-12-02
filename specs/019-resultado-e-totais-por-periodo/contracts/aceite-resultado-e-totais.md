# Contrato: Resultado do dia e totais por período

Esta história não expõe rota nova. Este documento fixa quais interfaces existentes ela usa, o que os testes de aceite conferem em cada uma e a única mudança de interface: a cor dos valores do cartão de totais do histórico. O caminho completo depende do prefixo da API, mostrado aqui como `/api`. Todas as rotas exigem sessão de administrador e respondem `401` sem ela (HU-013); esta história não acrescenta linha ao `RotasProtegidasIT`, porque não cria rota.

## Interfaces usadas

| Rota | Dona | O que o teste de aceite confere |
|---|---|---|
| `GET /api/v1/dias/{diaId}/resumo` | HU-006 | `resultado` igual a `totalEntradas` menos `despesas`; `sangrias` fora de `despesas` e de `resultado`; `resultadoNegativo` verdadeiro só com `resultado` menor que zero |
| `POST /api/v1/dias/{diaId}/lancamentos/{lancamentoId}/estorno` | HU-007 | Usada para estornar uma venda e a venda ligada a um pedido (pedido cancelado) |
| `POST /api/v1/dias/{diaId}/pedidos` | HU-015 | Usada para registrar o pedido; o `lancamentoId` da resposta é a venda ligada |
| `GET /api/v1/dias/encerrados?dataInicial=AAAA-MM-DD&dataFinal=AAAA-MM-DD` | HU-009 | `totais` só dos dias com data de início no período, iguais às somas da massa do modelo de dados; dia em andamento fora |
| `GET /api/v1/dias/encerrados/exportacao?dataInicial=AAAA-MM-DD&dataFinal=AAAA-MM-DD` | HU-011 | Última linha `Total do período (N dias)`, ou `(1 dia)`, com entradas, despesas, sangrias e resultado iguais aos `totais` do histórico para as mesmas datas |

As demais rotas usadas para montar a massa são as das HU-003 e HU-005 (lançar venda e saída), da HU-008 (encerrar, pelo `FechamentoTesteApoio`) e da HU-014 (criar o item do cardápio). Esta história não confere de novo as recusas de data do histórico e da exportação, que são da HU-009 e da HU-011, com as mensagens `[dataInicial] Informe a data inicial no formato AAAA-MM-DD.` e `[dataFinal] Informe a data final no formato AAAA-MM-DD.`.

## Garantias conferidas

- Nenhuma resposta das rotas acima tem campo de custo ou de lucro por item.
- Lançar uma sangria não muda `despesas` nem `resultado` do resumo, e o resultado do período não muda com as sangrias dos dias dele.
- O valor de uma venda estornada e o da venda de um pedido cancelado não entram em `totalEntradas`, em `resultado`, nos `totais` do período nem na linha de total do CSV.
- Os testes não alteram nenhum dado além da massa que criam.

## Contrato do front-end

- O `TotaisPeriodo` da HU-009 continua recebendo o título e os totais como hoje, sem propriedade nova, e continua mostrando os rótulos `Dias`, `Entradas`, `Despesas`, `Sangrias` e `Resultado` com os valores formatados do texto decimal (`R$ 150,00`, `-R$ 10,00`).
- O valor de `Entradas` leva a classe de valor positivo e o de `Despesas` a de valor negativo; `Dias` e `Sangrias` não levam classe de cor.
- O valor de `Resultado` leva a classe de valor negativo quando o texto decimal recebido começa com `-`, e a de valor positivo nos demais casos, inclusive `"0.00"`.
- A regra vale com os dois títulos, `Totais de todo o histórico` e `Totais do período escolhido`. Enquanto o histórico carrega ou falha, o cartão não aparece (HU-009).
- Nenhum texto novo, nenhum texto de atenção no histórico. O destaque do resultado negativo, com `Atenção: o resultado do dia está negativo.`, continua só no painel (HU-006).
- As classes são as mesmas que o painel da HU-006 usa para o valor do resultado do dia, com as cores do protótipo (verde para positivo, vermelho para negativo).
