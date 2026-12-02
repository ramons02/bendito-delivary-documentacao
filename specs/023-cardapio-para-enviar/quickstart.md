# Guia de Validação Rápida: Cardápio para enviar ao cliente

Guia para provar, de ponta a ponta, os critérios de aceite da HU-023. A massa está em [data-model.md](./data-model.md) e as interfaces em [contracts/tela-cardapio-para-enviar.md](./contracts/tela-cardapio-para-enviar.md).

## Pré-requisitos

- Back-end do repositório `bendito-delivary-api` com PostgreSQL disponível e as HU-001 a HU-022 implementadas.
- Front-end do repositório `bendito-delivary-app` instalado.
- Sessão de administrador válida (HU-013).
- Cada pedido de merge executa só os cenários que entrega. Pedido do app: cenários 1 a 7. Pedido do protótipo: cenário 8.

## Cenário 1: prévia com os itens ativos

1. Cadastre os cinco itens da massa e inative `Prato antigo`.
2. Abra a aba Cardápio e confira, depois da lista, a seção `Cardápio para enviar` com o texto de ajuda.
3. Confira a prévia igual ao texto esperado da massa: título, `Água mineral` antes de `Bolo de pote`, preços `R$ 4,00`, `R$ 9,00`, `R$ 28,00` e `R$ 8,50`, sem `Prato antigo`, e o lema na última linha.

## Cenário 2: copiar o cardápio

1. Na mesma tela, toque em `Copiar cardápio`.
2. Confira o botão com `Copiado` e, depois de cerca de dois segundos, de novo `Copiar cardápio`.
3. Cole o texto num editor e confira que é igual à prévia, do título ao lema.

## Cenário 3: abrir o WhatsApp sem mudar nada

1. Toque em `Abrir no WhatsApp` e confira que abre outra aba em `https://wa.me/?text=...`, sem número, com o texto da prévia pronto para escolher o contato.
2. Volte à aba do sistema, toque de novo em `Abrir no WhatsApp` e em `Copiar cardápio`, e confira, nas ferramentas do navegador, que nenhum pedido foi feito ao servidor por esses toques.
3. Troque de aba e volte ao Cardápio: a lista e a prévia estão como estavam.

## Cenário 4: sem itens ativos

1. Com um cardápio só de itens inativos (num banco de teste, ou inativando todos), abra a aba Cardápio.
2. Confira a lista com os itens inativos e a prévia só com `Cardápio do Bendito Fogão`, sem o lema.
3. Confira `Abrir no WhatsApp` com aparência desativada; toque nele e nada abre; percorra a seção com a tecla Tab e confira que ele é pulado.
4. Toque em `Copiar cardápio` e confira que o texto copiado é só o título.
5. Reative um item e confira a prévia com ele e o lema, e `Abrir no WhatsApp` disponível.

## Cenário 5: prévia sempre atual

1. Com a massa do cenário 1, inative `Suco natural` e confira que ele sai da prévia; reative e confira que volta na última posição.
2. Edite o preço de `Marmita grande` para `30,00`, salve e confira `Marmita grande: R$ 30,00`.
3. Edite o nome de `Bolo de pote` para `Torta de frango`, salve e confira a nova linha depois de `Suco natural`.
4. Cadastre `Arroz extra` por `5,00` e confira a linha depois de `Água mineral` e antes de `Marmita grande`.
5. Abra a edição de `Marmita grande`, digite `99,00` sem salvar e confira a prévia com `R$ 30,00`; cancele.
6. Tente salvar `Marmita grande` com o nome de outro item e confira a recusa da spec 014 e a prévia sem mudança.
7. Altere um preço em outra aba do navegador e confira que a prévia desta aba só muda depois de sair e voltar à aba Cardápio.
8. Com o servidor parado, saia e volte à aba Cardápio: com `Carregando o cardápio...` e depois `Não foi possível carregar o cardápio.`, a seção `Cardápio para enviar` não aparece; com o servidor de volta, `Tentar de novo` traz a lista e a seção.

## Cenário 6: fechar o caixa não muda o texto

1. Copie o cardápio, feche o caixa do dia (HU-008) e volte à aba Cardápio.
2. Confira a prévia igual à de antes do fechamento.

## Cenário 7: celular

1. Em largura de celular, repita os cenários 1 e 3.
2. Confira a seção abaixo da lista, sem rolagem lateral da página, com a linha de um item de nome com 60 caracteres quebrada dentro do cartão e os dois botões com alvo de toque grande.

## Cenário 8: protótipo alinhado

1. No protótipo, inative todos os itens e confira a prévia só com `Cardápio do Bendito Fogão` e `Abrir no WhatsApp` sem endereço: o clique não abre nada e a tecla Tab o pula.
2. Confira que o texto do cardápio copiado tem espaço comum depois de `R$`.
