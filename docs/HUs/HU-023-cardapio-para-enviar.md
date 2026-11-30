# HU-023 Cardápio para enviar ao cliente

## Contexto
Muitos clientes perguntam "o que tem hoje?" pelo WhatsApp. Hoje o atendente digita a lista de itens e preços a cada conversa, e esquece de atualizar quando um item acaba.

## História
Como responsável pelo caixa, quero um texto do cardápio do dia, pronto para enviar, para responder rápido e sempre com os itens e preços atuais.

## Regras de negócio
* O texto lista só os itens ativos, em ordem alfabética, com nome e preço.
* Item inativado deixa de aparecer no texto e volta quando reativado.
* O texto termina com o lema da marca.
* Abrir no WhatsApp usa o link `wa.me` sem número, e o atendente escolhe para quem enviar. Também é possível copiar o texto.
* Sem itens ativos, a prévia fica só com o título e o botão Abrir no WhatsApp fica desativado.
* Enviar ou copiar não altera o cardápio.

## Critérios de aceite
* Dado que estou na aba Cardápio, quando olho a seção de envio, então vejo a prévia com os itens ativos e seus preços.
* Dado que inativo um item, quando olho a prévia, então ele não aparece.
* Dado que altero o preço de um item, quando olho a prévia, então ela mostra o preço novo.
* Dado que toco em Copiar cardápio, quando o texto é copiado, então o botão mostra Copiado por instantes.
* Dado que toco em Abrir no WhatsApp, quando a aba abre, então o texto está pronto e eu escolho o contato.

## Fora do escopo desta história
Catálogo do WhatsApp Business, envio em massa, imagens dos itens e envio automático.
