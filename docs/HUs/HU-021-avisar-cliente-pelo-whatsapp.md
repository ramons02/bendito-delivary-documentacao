# HU-021 Avisar o cliente pelo WhatsApp

## Contexto
A maior parte dos pedidos chega pelo WhatsApp, e o atendente responde ao cliente por lá. Hoje ele digita a confirmação e os avisos de entrega na mão, o que toma tempo na hora de maior movimento. O cliente pediu uma ajuda sem custo, então o sistema só prepara a mensagem e abre a conversa. Quem envia é o atendente.

## História
Como responsável pelo caixa, quero abrir o WhatsApp do cliente com a mensagem do pedido já escrita, para confirmar e avisar as etapas sem digitar.

## Regras de negócio
* Na janela do pedido há três mensagens: pedido recebido, saiu para entrega e pronto para retirada.
* A mensagem de pedido recebido traz o número, os itens com quantidade, a observação se houver, o total e a forma de pagamento.
* As outras duas trazem o nome do cliente e o número do pedido.
* Todas terminam com o lema da marca.
* O botão Abrir no WhatsApp só aparece quando o pedido tem telefone. Ele abre o link `wa.me` em outra aba, com a mensagem escolhida, e o envio é feito pelo atendente.
* Sem telefone, o atendente pode copiar a mensagem e colar na conversa que já está aberta.
* Pedido cancelado não oferece mensagens.
* Abrir ou copiar a mensagem não altera o pedido nem o caixa.
* Não há API paga nem envio automático. O sistema não sabe se a mensagem foi enviada ou lida.

## Critérios de aceite
* Dado que o pedido tem telefone, quando escolho a mensagem e toco em Abrir no WhatsApp, então a conversa com aquele número abre em outra aba com o texto pronto.
* Dado que escolho Saiu para entrega, quando olho a prévia, então vejo o nome do cliente e o número do pedido, sem lista de itens.
* Dado que o pedido não tem telefone, quando abro a janela, então não vejo Abrir no WhatsApp e vejo o aviso para copiar a mensagem.
* Dado que toco em Copiar mensagem, quando o texto é copiado, então o botão mostra Copiado por instantes.
* Dado que o pedido está cancelado, quando abro a janela, então não há seção de WhatsApp.

## Fora do escopo desta história
Envio automático, resposta automática, recebimento de mensagens, confirmação de leitura, WhatsApp Business API e serviços não oficiais.
