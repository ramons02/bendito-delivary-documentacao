# HU-001 Vendas do dia sem abertura de caixa

## Contexto
A operação é manual e corrida. Ninguém quer cumprir uma etapa de abertura antes de poder anotar uma venda. O dia simplesmente está em andamento e as vendas entram nele.

## História
Como responsável pelo caixa, quero abrir o sistema e já poder lançar as vendas do dia, para registrar sem etapas extras durante o movimento.

## Regras de negócio
* Não existe abertura de caixa nem bloqueio de lançamentos.
* Há sempre um dia em andamento, que reúne as vendas e saídas ainda não fechadas.
* O horário de início do dia é registrado automaticamente na primeira vez que ele existe.
* Os dados do dia em andamento permanecem ao fechar e reabrir o sistema.
* O dia em andamento vale até o fechamento, mesmo que passe da meia-noite.
* Se o dia começou em uma data anterior à de hoje, o painel avisa para fechar o caixa. O aviso não bloqueia lançamentos.

## Critérios de aceite
* Dado que acesso o sistema, quando a tela do dia carrega, então os formulários de venda e saída já estão disponíveis, sem nenhuma etapa prévia.
* Dado que já lancei vendas, quando fecho e reabro o sistema, então o dia continua com os mesmos lançamentos.
* Dado que acesso o sistema, quando olho o topo da tela, então vejo que se trata das vendas de hoje e desde que horário o dia está em andamento.
* Dado que o dia em andamento começou em uma data anterior à de hoje, quando olho o painel, então vejo um aviso informando a data de início e pedindo para fechar o caixa do dia.
* Dado que não há lançamentos, quando olho o painel e a listagem, então os totais estão zerados e a listagem informa que ainda não houve lançamentos.

## Fora do escopo desta história
Fechamento do dia, tratado em história própria.
