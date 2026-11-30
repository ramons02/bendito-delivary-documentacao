# HU-022 Copiar a comanda em texto

## Contexto
Nem toda cozinha tem impressora. Muitas recebem o pedido por um grupo de WhatsApp. O atendente precisa mandar a comanda para lá sem redigitar.

## História
Como responsável pelo caixa, quero copiar a comanda da cozinha como texto, para colar no grupo da cozinha ou enviar ao motoboy.

## Regras de negócio
* O texto traz o número do pedido, a data e hora, o canal, o cliente, os itens com quantidade e a observação em letras maiúsculas.
* O texto não traz preços, total nem forma de pagamento, como a comanda impressa.
* Copiar não altera o pedido nem o caixa.

## Critérios de aceite
* Dado que estou na janela do pedido, quando toco em Copiar comanda em texto, então o texto é copiado e o botão mostra Copiado por instantes.
* Dado que o pedido tem observação, quando colo o texto, então a observação aparece em uma linha própria.
* Dado que colo o texto, quando o leio, então não há nenhum valor em reais.

## Fora do escopo desta história
Envio automático ao grupo, impressão direta e controle de status de preparo.
