# Especificação da Funcionalidade: Avisar o cliente pelo WhatsApp

**Identificador da funcionalidade**: `021-avisar-cliente-pelo-whatsapp`
**Ramo de trabalho**: `docs/hu-021-avisar-cliente-pelo-whatsapp`
**Criada em**: 2026-12-02
**Status**: Pronta para implementação
**Entrada**: História de usuário HU-021, descrição em linguagem natural
**Fonte**: `docs/HUs/HU-021-avisar-cliente-pelo-whatsapp.md`

## Visão geral

A maior parte dos pedidos chega pelo WhatsApp, e o atendente responde ao cliente por lá, digitando na mão a confirmação e os avisos de entrega. Esta funcionalidade acrescenta à janela do pedido (HU-016) a seção `WhatsApp`, com três mensagens prontas, montadas a partir do pedido: `Pedido recebido`, `Saiu para entrega` e `Pronto para retirada`. O atendente escolhe a mensagem, confere a prévia e toca em `Abrir no WhatsApp`, que abre a conversa com o telefone do pedido em outra aba, com o texto já escrito, pelo link `wa.me`. Quem envia é sempre o atendente, no aplicativo do WhatsApp. Sem telefone no pedido, o atendente copia a mensagem e cola na conversa que já está aberta.

**WhatsApp sem custo** (Artigo II e Artigo VIII): não há API do WhatsApp, paga ou não oficial, nem envio automático, resposta automática, recebimento de mensagens ou confirmação de leitura. O link `wa.me` não é integração. A mensagem é texto montado na tela a partir do pedido já lido: abrir a conversa ou copiar a mensagem não envia nada ao servidor, não altera o pedido, a venda ligada nem o caixa, e não grava a mensagem nem o fato de ela ter sido aberta ou copiada, em nenhum lugar. O sistema não sabe se a mensagem foi enviada ou lida.

O pedido, o telefone opcional guardado só com dígitos e a resposta com o pedido gravado são da HU-015. A janela do pedido, a leitura de um pedido e o indicador de cancelado são da HU-016. A lista de pedidos do dia, com o botão `WhatsApp` que abre a janela, é da HU-017, que deixou esse botão em tarefas condicionadas a esta história, executadas aqui por referência. A comanda e o seletor entre cupom e comanda são da HU-020, a comanda em texto da HU-022 e o cardápio para enviar da HU-023. Esta especificação começa quando a janela do pedido mostra um pedido não cancelado e termina quando a mensagem foi aberta no WhatsApp ou copiada, ou quando a janela é fechada.

## Clarifications

### Session 2026-12-02

Decisões tomadas sem o responsável, no modo automático, pela opção recomendada. Os pontos que o protótipo validado já responde seguem o protótipo. Os demais foram confirmados pelo responsável em 02/12/2026 e estão marcados como decididos, com a alternativa descartada registrada.

- Q: Quais são os textos das três mensagens? → A: Os do protótipo validado (`mensagemPedido` em `prototipo/src/utils.js`), transcritos no FR-004 a FR-006. Segue o protótipo.
- Q: A mensagem é montada na tela ou o servidor ganha uma rota que devolve o texto? → A: Na tela, a partir do pedido que a janela já tem (a resposta do registro ou a leitura de um pedido da spec 016), sem rota nova e sem migration. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: uma rota de mensagem no servidor, que acrescentaria uma chamada a cada troca de mensagem sem regra que só o servidor conheça.
- Q: Qual mensagem vem escolhida ao abrir a janela? → A: `Pedido recebido`, toda vez que a janela abre, também quando aberta pelo botão `WhatsApp` da lista. A escolha não é lembrada entre aberturas. Segue o protótipo, que começa sempre em `Pedido recebido`.
- Q: A mensagem de pedido recebido traz o valor recebido e o troco do pagamento em dinheiro? → A: Não. Traz só o total e o nome da forma de pagamento, como pede a HU, sem preço de item (Artigo VIII). Segue o protótipo.
- Q: Como aparece o telefone na seção? → A: `Cliente: (91) 98888-7777` com 11 números e `Cliente: (91) 3333-4444` com 10, como no protótipo. O link usa só os dígitos, com `55` na frente (Artigo VIII). Segue o protótipo.
- Q: Quanto tempo o botão mostra `Copiado`, e o que acontece se a cópia falhar? → A: Dois segundos, como no protótipo; na falha, o botão mostra `Não foi possível copiar` pelos mesmos dois segundos. Um novo toque copia de novo e recomeça a contagem. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: manter `Copiado` até a próxima ação, que deixaria o botão dizendo `Copiado` depois de trocar a mensagem.
- Q: Trocar a mensagem escolhida enquanto o botão mostra `Copiado` mantém o rótulo? → A: Não. Trocar a mensagem volta o botão a `Copiar mensagem` na hora, porque a mensagem nova ainda não foi copiada. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: deixar o rótulo seguir até o fim dos dois segundos, como o protótipo, que diria `Copiado` sobre um texto que não foi copiado.
- Q: Para onde vai o foco quando a janela é aberta pelo botão `WhatsApp` da lista? → A: Para a opção `Pedido recebido` da seção `WhatsApp`, assim que o pedido lido aparece, e não para `Imprimir`. Enquanto o pedido carrega, o foco fica em `Fechar`, como na spec 016; se o pedido lido estiver cancelado, não há seção, e o foco vai para `Imprimir`, como na reimpressão. Ao fechar, o foco volta ao `WhatsApp` da linha (spec 017). Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: o mesmo foco de `Reimprimir`, que no celular deixaria a seção fora da tela logo depois de o atendente pedir o WhatsApp.
- Q: A janela aberta antes de o pedido ser cancelado em outra aba continua oferecendo as mensagens? → A: Sim, até ser fechada, como a spec 016 define para o cupom: a janela mostra o que leu ao abrir. Reabrir pela lista mostra o pedido cancelado, sem a seção. Como abrir e copiar não gravam nada, não há o que recusar. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: ler o pedido de novo antes de abrir o WhatsApp, que acrescentaria uma chamada ao servidor a cada toque.
- Q: Como as três opções de mensagem se comportam no teclado? → A: Como um grupo de botões de opção: o Tab entra no grupo pela opção escolhida, as setas movem a escolha entre as três e o Tab seguinte sai do grupo. Cada opção é anunciada como escolhida ou não. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: três botões soltos, cada um parada do Tab, como o protótipo, que se anuncia como opção mas não responde às setas.
- Q: O resultado da cópia é anunciado a leitor de tela? → A: Sim. Além do rótulo do botão, `Copiado` ou `Não foi possível copiar` é anunciado por uma região de aviso discreta da seção, sem mover o foco. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: só trocar o rótulo, como o protótipo, que muitos leitores de tela não anunciam no botão que já tem o foco.
- Q: `Abrir no WhatsApp` é botão ou link? → A: É um link com a aparência de botão, que abre o endereço `wa.me` em outra aba, como no protótipo. O nome visível é `Abrir no WhatsApp`. Segue o protótipo.

## Cenários de Uso e Testes (obrigatório)

### História 1: Confirmar o pedido recebido pelo WhatsApp (Prioridade: P1)

Como responsável pelo caixa, quero abrir a conversa do cliente com a confirmação do pedido já escrita, para confirmar sem digitar.

**Por que esta prioridade**: é o uso de todo pedido que chega pelo WhatsApp, logo depois do registro.

**Teste independente**: registrar um pedido com telefone, dois itens e observação, conferir na janela a seção `WhatsApp` com `Pedido recebido` escolhida, a prévia com o número, os itens, a observação, o total, a forma de pagamento e o lema, `Cliente: (91) 98888-7777` e o link `Abrir no WhatsApp` para `https://wa.me/5591988887777?text=` com o texto codificado, em outra aba; conferir que nada foi enviado ao servidor.

**Critérios de aceite**:

1. **Dado** que o pedido tem telefone, **quando** escolho a mensagem e toco em `Abrir no WhatsApp`, **então** a conversa com aquele número abre em outra aba com o texto pronto.
2. **Dado** que abro a janela de um pedido não cancelado, **quando** olho a seção `WhatsApp`, **então** `Pedido recebido` está escolhida e a prévia traz o número, os itens com quantidade, a observação se houver, o total, a forma de pagamento e o lema.
3. **Dado** que o pedido não tem observação, **quando** olho a prévia, **então** não há linha de observação.
4. **Dado** que abri a conversa ou copiei a mensagem, **quando** olho o pedido e o caixa, **então** nada mudou.

---

### História 2: Avisar que o pedido saiu ou está pronto (Prioridade: P1)

Como responsável pelo caixa, quero escolher a mensagem da etapa do pedido, para avisar a saída para entrega ou a retirada sem digitar.

**Por que esta prioridade**: são os avisos que o atendente mais repete no horário de maior movimento.

**Teste independente**: na janela de um pedido com telefone, escolher `Saiu para entrega` e conferir a prévia com o nome do cliente e o número, sem itens nem valores, e o link com o texto novo; escolher `Pronto para retirada` e conferir o mesmo.

**Critérios de aceite**:

1. **Dado** que escolho `Saiu para entrega`, **quando** olho a prévia, **então** vejo o nome do cliente e o número do pedido, sem lista de itens.
2. **Dado** que escolho `Pronto para retirada`, **quando** olho a prévia, **então** vejo o nome do cliente e o número do pedido, sem lista de itens.
3. **Dado** que troquei a mensagem, **quando** toco em `Abrir no WhatsApp` ou em `Copiar mensagem`, **então** vai o texto da mensagem escolhida.

---

### História 3: Copiar a mensagem quando o pedido não tem telefone (Prioridade: P2)

Como responsável pelo caixa, quero copiar a mensagem, para colar na conversa que já está aberta quando o pedido não tem telefone.

**Por que esta prioridade**: o telefone é opcional (HU-015), e muitos pedidos são registrados sem ele.

**Teste independente**: registrar um pedido sem telefone, conferir a seção sem `Abrir no WhatsApp` e com o aviso para copiar; tocar em `Copiar mensagem` e conferir o texto na área de transferência e o botão com `Copiado` por dois segundos.

**Critérios de aceite**:

1. **Dado** que o pedido não tem telefone, **quando** abro a janela, **então** não vejo `Abrir no WhatsApp` e vejo o aviso para copiar a mensagem.
2. **Dado** que toco em `Copiar mensagem`, **quando** o texto é copiado, **então** o botão mostra `Copiado` por instantes.
3. **Dado** que o pedido tem telefone, **quando** olho a seção, **então** também posso copiar a mensagem.
4. **Dado** que a cópia não foi permitida pelo navegador, **quando** toco em `Copiar mensagem`, **então** o botão mostra `Não foi possível copiar` por instantes e nada muda.

---

### História 4: Pedido cancelado não oferece mensagens (Prioridade: P2)

Como responsável pelo caixa, quero que o pedido cancelado não ofereça mensagens, para não confirmar ao cliente um pedido que não vale mais.

**Por que esta prioridade**: evita um aviso errado ao cliente. Depende do cancelamento das HU-007 e HU-017.

**Teste independente**: cancelar um pedido com telefone, reabrir a janela pela lista e conferir o cupom com `Pedido cancelado` e nenhuma seção `WhatsApp`.

**Critérios de aceite**:

1. **Dado** que o pedido está cancelado, **quando** abro a janela, **então** não há seção de WhatsApp.

---

### História 5: Abrir as mensagens pela lista de pedidos (Prioridade: P3)

Como responsável pelo caixa, quero tocar em `WhatsApp` na linha de um pedido do dia, para avisar a etapa do pedido sem procurar a mensagem.

**Por que esta prioridade**: os avisos de saída e de retirada acontecem depois do registro, a partir da lista. Depende da lista da HU-017.

**Teste independente**: com um pedido ativo e um cancelado na lista, tocar em `WhatsApp` no ativo e conferir a janela com a seção `WhatsApp` e o foco em `Pedido recebido`; conferir que o cancelado não tem `WhatsApp`; fechar e conferir o foco de volta no `WhatsApp` da linha.

**Critérios de aceite**:

1. **Dado** que toco em `WhatsApp` em um pedido ativo, **quando** a janela abre, **então** vejo as mensagens prontas para o cliente.
2. **Dado** que o pedido já está cancelado, **quando** olho a linha, **então** não há botão `WhatsApp`.

---

### Casos de Borda

- Pedido com um único item de quantidade 1: a prévia traz `1 x <nome>`.
- Pedido com muitos itens: a prévia cresce na vertical e mostra todos, um por linha; o link leva o texto inteiro.
- Nome do cliente, nome de item ou observação com `&`, `#`, `?`, `+`, `%`, aspas ou acentos: o link leva o texto codificado e a conversa abre com o texto igual ao da prévia.
- Nome do cliente com 60 caracteres e observação com 100: o texto quebra dentro da prévia, sem rolagem horizontal, também no celular.
- Telefone com 10 números (fixo): o link é montado do mesmo jeito; se o número não usa WhatsApp, quem avisa é o próprio WhatsApp.
- Pedido em dinheiro com troco: a mensagem de pedido recebido traz só `Total` e `Pagamento: Dinheiro`, sem valor recebido nem troco.
- Pedido sem observação: a prévia não tem a linha `Observação:`.
- Janela aberta pela reimpressão enquanto o pedido carrega ou quando a leitura falha: não há seção `WhatsApp` até o pedido chegar (spec 016).
- Pedido cancelado em outra aba com a janela aberta: a seção continua até a janela fechar; reabrir pela lista mostra o pedido cancelado, sem a seção.
- Caixa fechado em outra aba com a janela aberta: a seção continua e funciona, porque só lê.
- Dois toques rápidos em `Copiar mensagem`: copia duas vezes o mesmo texto e o botão mostra `Copiado` por dois segundos a partir do último toque.
- Janela fechada enquanto o botão mostra `Copiado`: nada acontece depois, e a janela reaberta mostra `Copiar mensagem`.
- Navegador que bloqueia a abertura de outra aba: o WhatsApp não abre, nada muda no sistema, e o atendente pode copiar a mensagem. É comportamento do navegador, sem teste próprio; que nada muda no sistema é provado pelo cenário 5 do guia rápido.
- Impressão do cupom ou da comanda: a seção `WhatsApp` não sai no papel.
- Pedido de dia já encerrado, aberto numa janela que já estava aberta: a seção funciona normalmente.

## Requisitos (obrigatório)

### Requisitos Funcionais

- **FR-001**: A janela do pedido (HU-016) MUST mostrar a seção `WhatsApp` para todo pedido não cancelado, depois do cupom (e da comanda da HU-020, quando houver) e antes dos botões da janela, tanto aberta pelo registro quanto aberta pela lista. A seção MUST NOT aparecer para pedido cancelado, nem enquanto o pedido carrega, nem quando a leitura falhou ou o pedido não foi encontrado. O cancelado é o do pedido que a janela tem (a resposta do registro ou a leitura feita ao abrir); a janela não lê o pedido de novo por causa da seção, então um cancelamento feito em outra aba depois da abertura só aparece ao reabrir.
- **FR-002**: A seção MUST oferecer a escolha de uma, e só uma, das três mensagens, nesta ordem: `Pedido recebido`, `Saiu para entrega` e `Pronto para retirada`, num grupo com o nome `Mensagem para o cliente`. Ao abrir a janela, `Pedido recebido` MUST estar escolhida. No teclado, o grupo MUST se comportar como grupo de botões de opção: o Tab entra pela opção escolhida e as setas movem a escolha.
- **FR-003**: A seção MUST mostrar a prévia da mensagem escolhida, com as quebras de linha do texto, e trocar a prévia na hora em que a escolha muda. O texto quebra dentro da prévia, sem rolagem horizontal.
- **FR-004**: A mensagem `Pedido recebido` MUST ser, linha a linha: `Olá, <cliente>! Recebemos o seu pedido <número> no Bendito Fogão.`; uma linha vazia; uma linha `<quantidade> x <nome>` por item, na ordem do pedido, com o nome gravado; `Observação: <texto>`, só quando houver; uma linha vazia; `Total: <total>`; `Pagamento: <nome da forma de pagamento>`; uma linha vazia; e `Feito no dia, feito com amor!`.
- **FR-005**: A mensagem `Saiu para entrega` MUST ser `Olá, <cliente>! O seu pedido <número> do Bendito Fogão saiu para entrega. Bom apetite!`, uma linha vazia e `Feito no dia, feito com amor!`.
- **FR-006**: A mensagem `Pronto para retirada` MUST ser `Olá, <cliente>! O seu pedido <número> do Bendito Fogão está pronto para retirada no balcão.`, uma linha vazia e `Feito no dia, feito com amor!`.
  - Nota da spec 024 (04/12/2026): nas três mensagens (FR-004 a FR-006), o nome da marca (`do <nome>` e `no <nome>`) e o lema passam a vir da identidade da marca, com a mesma preposição de hoje (spec 024, FR-035).
- **FR-007**: Os dados das mensagens MUST ser os gravados no pedido: cliente, número, itens com nome e quantidade, observação, total e forma de pagamento. O total MUST seguir o formato de moeda do cupom (`R$ 1.234,56`) e a forma de pagamento o nome mostrado da HU-003. As mensagens MUST NOT trazer preço de item, valor recebido, troco, canal nem telefone.
- **FR-008**: Com telefone no pedido, a seção MUST mostrar `Cliente: <telefone>` com a máscara `(DD) NNNNN-NNNN` para 11 números e `(DD) NNNN-NNNN` para 10, e o link `Abrir no WhatsApp`, que abre em outra aba o endereço `https://wa.me/55<telefone só com dígitos>?text=<mensagem escolhida codificada>`, sem passar ao WhatsApp a página de origem. Abrir o link MUST NOT fechar a janela do pedido nem mudar a mensagem escolhida.
- **FR-009**: Sem telefone no pedido, a seção MUST mostrar `Este pedido não tem telefone. Copie a mensagem e cole na conversa.` e MUST NOT mostrar `Abrir no WhatsApp`.
- **FR-010**: A seção MUST ter `Copiar mensagem`, com ou sem telefone, que copia para a área de transferência o texto da mensagem escolhida, igual à prévia. Depois da cópia, o botão MUST mostrar `Copiado` por dois segundos e voltar a `Copiar mensagem`; se a cópia falhar, MUST mostrar `Não foi possível copiar` pelos mesmos dois segundos. Um novo toque MUST copiar de novo e recomeçar a contagem. Trocar a mensagem escolhida MUST devolver o botão a `Copiar mensagem` na hora. O botão MUST manter o foco durante a troca de rótulo, e o resultado (`Copiado` ou `Não foi possível copiar`) MUST ser anunciado a leitor de tela sem mover o foco.
- **FR-011**: Escolher a mensagem, abrir o WhatsApp e copiar MUST NOT enviar nenhuma requisição ao servidor, MUST NOT alterar o pedido, a venda ligada, as movimentações nem os totais do dia, e MUST NOT gravar a mensagem nem o fato de ter sido aberta ou copiada, nem no servidor nem no navegador.
- **FR-012**: A seção MUST ficar fora da impressão do cupom e da comanda.
- **FR-013**: Na janela aberta pelo botão `WhatsApp` da lista (HU-017), o foco MUST ir para a opção `Pedido recebido` quando o pedido lido aparece não cancelado; enquanto carrega, MUST ficar em `Fechar`, como na spec 016; se o pedido lido estiver cancelado, MUST ir para `Imprimir`, como na reimpressão. Na janela aberta pelo registro ou por `Reimprimir`, o foco inicial MUST continuar o da spec 016. Os controles da seção MUST entrar na circulação do Tab dentro da janela.
- **FR-014**: Cada linha de pedido não cancelado da lista de pedidos do dia MUST ter o botão `WhatsApp`, que abre a janela do pedido como `Reimprimir`, no modo de leitura da spec 016, também com o dia exibido encerrado, e o pedido cancelado MUST NOT tê-lo (spec 017, FR-005 e FR-006). Ao fechar a janela, o foco MUST voltar ao `WhatsApp` da linha.
- **FR-015**: As opções de mensagem, `Abrir no WhatsApp` e `Copiar mensagem` MUST ter alvo de toque grande e caber na largura do celular sem rolagem horizontal (Artigo VII).

### Entidades-Chave

- **Pedido**: o pedido da HU-015, com número, cliente, telefone opcional só com dígitos, observação, itens com nome e quantidade gravados, total e forma de pagamento da venda ligada, e o indicador de cancelado da HU-016. Esta história só o lê.
- **Mensagem do WhatsApp**: texto montado na tela a partir do pedido, para uma das três etapas. Não é gravado em nenhum lugar.
- **Link do WhatsApp**: endereço `wa.me` com `55`, o telefone e a mensagem codificada. Não é gravado.

## Critérios de Sucesso (obrigatório)

### Resultados Mensuráveis

- **SC-001**: Em 100% dos pedidos não cancelados com telefone, o atendente abre a conversa com a mensagem pronta em no máximo dois toques a partir da janela do pedido: a escolha da mensagem e `Abrir no WhatsApp`.
- **SC-002**: Em 100% das mensagens, o texto aberto no WhatsApp e o texto copiado são iguais à prévia.
- **SC-003**: Abrir ou copiar uma mensagem altera 0 pedidos, 0 vendas e 0 totais e grava 0 registros.
- **SC-004**: 0 pedidos cancelados oferecem mensagens, e 0 pedidos sem telefone oferecem `Abrir no WhatsApp`.
- **SC-005**: 100% das mensagens de saída para entrega e de retirada saem sem itens nem valores, e 100% das três mensagens terminam com o lema da marca.

## Assumptions

- O pedido, o telefone opcional com DDD guardado só com dígitos e o `PedidoDTO` com `telefone` são da HU-015 (spec 015).
- A janela do pedido (`JanelaPedido`), os modos aberto pelo registro e de leitura, o indicador `cancelado`, o formato de moeda e os nomes de forma de pagamento do cupom são da HU-016 (spec 016). Esta história acrescenta a seção à janela, sem mudar o cupom.
- O botão `WhatsApp` da lista é da HU-017 (spec 017), em tarefas condicionadas a esta história, executadas por referência no pedido de merge do app desta história.
- O seletor entre cupom e comanda, a comanda e `Imprimir cupom e comanda` são da HU-020; `Copiar comanda em texto` é da HU-022, que põe o botão dela nesta seção, depois de `Copiar mensagem`; o cardápio para enviar, que também usa `wa.me` e o botão de copiar, é da HU-023. Os nomes técnicos compartilhados com as specs 020, 022 e 023 estão no plano.
- Nenhuma rota, tabela nem migration nova.
- O envio é sempre do atendente. Envio automático, resposta automática, recebimento de mensagens, confirmação de leitura, WhatsApp Business API e serviços não oficiais estão fora do escopo (Artigo II).
- O protótipo validado traz a seção em `prototipo/src/componentes/AvisoWhatsApp.jsx`, o botão de copiar em `prototipo/src/componentes/BotaoCopiar.jsx` e os textos em `prototipo/src/utils.js`. A spec segue os textos dele; as diferenças estão no plano.
- Existe um único caixa, um único restaurante e um único perfil, o de administrador.
