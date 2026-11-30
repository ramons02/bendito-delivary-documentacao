# HU-009 Histórico de dias encerrados

## Contexto
Os caixas dos dias anteriores precisam ficar guardados para conferência e para tirar dúvidas depois.

## História
Como responsável pelo caixa, quero consultar a lista de todos os dias encerrados, para encontrar um dia específico e ver como ele terminou.

## Regras de negócio
* Todo dia encerrado aparece no histórico, do mais recente para o mais antigo.
* Cada linha mostra data, horários de início e de fechamento do dia, total de entradas, despesas, resultado do dia e diferença do fechamento.
* A diferença é identificada como sobra, falta ou exato.
* É possível filtrar por período, usando a data de início do dia, e limpar o filtro.
* Cada linha leva ao detalhe daquele dia.
* Acima da lista, o histórico mostra os totais do período filtrado: quantidade de dias, entradas, despesas, sangrias e resultado. Sem filtro, o período é todo o histórico.
* Há atalhos de período para os últimos 7 dias, o mês atual e todo o histórico.
* O histórico pode ser consultado a qualquer momento.

## Critérios de aceite
* Dado que existem dias encerrados, quando acesso o histórico, então vejo a lista ordenada do mais recente para o mais antigo.
* Dado que informo uma data inicial e final, quando filtro, então vejo só os dias do período.
* Dado que o filtro não encontra nada, quando consulto, então vejo uma mensagem informando que não há dias encerrados no período.
* Dado que ainda não há dias encerrados, quando acesso o histórico, então vejo uma mensagem informando que o histórico está vazio.
* Dado que filtro um período, quando olho o topo do histórico, então vejo os totais só dos dias daquele período.
* Dado que escolho um atalho de período, quando ele é aplicado, então as datas do filtro são preenchidas e a lista e os totais acompanham.
* Dado que escolho um dia da lista, quando acesso o detalhe, então sou levado à consulta detalhada do fechamento.

## Fora do escopo desta história
Gráficos de evolução e comparativos.
