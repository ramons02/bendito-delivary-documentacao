# HU-008 Fechar o caixa do dia com conferência cega

## Contexto
No fim do dia, o dinheiro físico da gaveta é contado e comparado com o que o sistema espera. A conferência é cega para que a contagem não seja influenciada pelo valor esperado.

## História
Como responsável pelo caixa, quero encerrar o caixa do dia informando o valor contado na gaveta e ver só depois a diferença para o esperado, para identificar sobra, falta ou batimento exato.

## Regras de negócio
* O valor esperado é calculado como define o Artigo VIII da constituição, incluindo o troco que já estava na gaveta antes das vendas, quando informado.
* O troco que já estava na gaveta é um campo opcional na hora do fechamento. Se ficar em branco, vale zero.
* O valor esperado só é revelado depois que o valor contado for informado.
* Diferença é valor contado menos valor esperado. Positiva é sobra, negativa é falta, zero é batimento exato.
* Não é possível fechar o caixa de um dia sem movimentações.
* O horário de fechamento é registrado automaticamente.
* Depois de encerrado, o dia vai para o histórico e não pode ser alterado, e um novo dia começa vazio.
* É possível voltar e recontar antes da confirmação final.
* O fechamento pode ser cancelado antes da confirmação final.

## Critérios de aceite
* Dado que há um dia em andamento, quando escolho fechar o caixa do dia, então sou levado à contagem sem ver o valor esperado em gaveta.
* Dado que o dia não tem nenhuma movimentação, quando olho o botão de fechar o caixa, então ele está indisponível e uma mensagem explica que não há lançamentos para fechar.
* Dado que estou no resultado, quando escolho recontar, então volto à contagem para informar outro valor.
* Dado que informei o valor contado, quando confirmo a conferência, então vejo o esperado, o contado e o resultado: sobra, falta ou batimento exato, com o valor da diferença.
* Dado que vi o resultado, quando confirmo o encerramento, então o dia vai para o histórico e a tela mostra um novo dia vazio.
* Dado que não informei o valor contado, quando tento conferir, então vejo uma mensagem pedindo o valor.
* Dado que informei o troco que já estava na gaveta, quando confirmo a conferência, então o valor esperado já o inclui.
* Dado que estou na contagem ou no resultado, quando cancelo, então o dia continua em andamento e nada é gravado.

## Fora do escopo desta história
Contagem por cédula e moeda.
