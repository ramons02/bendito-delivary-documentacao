# HU-002 Novo dia começa limpo após o fechamento

## Contexto
Depois que o caixa do dia é fechado, as vendas seguintes pertencem a um novo dia. O responsável não precisa fazer nada para isso acontecer.

## História
Como responsável pelo caixa, quero que, ao fechar o dia, um novo dia comece sozinho e vazio, para continuar lançando sem etapas extras.

## Regras de negócio
* Ao encerrar o caixa do dia, o dia fechado vai para o histórico e não aceita mais lançamentos.
* Um novo dia em andamento é criado automaticamente, sem lançamentos e com os totais zerados.
* O histórico do dia fechado pode ser consultado a qualquer momento. As movimentações de cada dia são vistas na consulta detalhada do fechamento.

## Critérios de aceite
* Dado que encerrei o caixa do dia, quando volto à tela de vendas, então vejo um dia novo, com totais zerados e formulários disponíveis.
* Dado que encerrei o caixa do dia, quando consulto o histórico, então o dia encerrado está lá com seus valores e a quantidade de lançamentos.
* Dado que o dia foi encerrado, quando procuro uma forma de lançar nele, então ela não existe.

## Fora do escopo desta história
O cálculo e a conferência do fechamento, e a lista de movimentações do dia encerrado, que pertence à consulta detalhada.
