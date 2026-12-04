# Especificação da Funcionalidade: Imprimir e reimprimir pedido

**Identificador da funcionalidade**: `016-imprimir-e-reimprimir-pedido`
**Ramo de trabalho**: `docs/hu-016-imprimir-e-reimprimir-pedido`
**Criada em**: 2026-12-01
**Status**: Pronta para implementação
**Entrada**: História de usuário HU-016, descrição em linguagem natural
**Fonte**: `docs/HUs/HU-016-imprimir-e-reimprimir-pedido.md`

## Visão geral

Depois de registrar o pedido, o atendente precisa do papel: para o cliente, para o entregador ou para conferir. Esta funcionalidade entrega a janela do pedido com a pré-visualização do cupom e os botões `Imprimir` e `Fechar`. Ela abre sozinha logo depois do registro (HU-015), com os dados que o próprio registro devolveu, e abre de novo, a qualquer momento, para reimprimir um pedido do dia, a partir do botão `Reimprimir` da lista de pedidos do dia (HU-017). Na reimpressão, a janela lê o pedido no servidor, para mostrar o estado atual, inclusive a marca de cancelado.

O cupom traz a marca, o número do pedido, a data e a hora, o nome do cliente, cada item com quantidade, preço unitário e subtotal, o total, o canal, a forma de pagamento, o valor recebido e o troco quando o pagamento é em dinheiro, a observação quando houver e o lema da marca. `Imprimir` abre a janela de impressão do navegador só com o cupom, em fundo claro, na largura de um cupom de 80 mm, sem botões nem navegação. Imprimir e reimprimir só leem: não alteram o pedido, a venda ligada nem o caixa.

O registro do pedido, a venda ligada e o `PedidoDTO` são da HU-015. O estorno da venda, que deixa o pedido cancelado, é da HU-007, e o cancelamento pela lista de pedidos da HU-017. A lista de pedidos do dia, com o botão `Reimprimir`, é da HU-017. A comanda da cozinha, o seletor entre cupom e comanda e a impressão dos dois juntos são da HU-020; as mensagens do WhatsApp na mesma janela, da HU-021; a comanda em texto, da HU-022. A folha de impressão e a função de imprimir da tela são da HU-011. Esta especificação começa quando o pedido acaba de ser registrado ou quando o atendente escolhe reimprimir, e termina quando a janela é fechada.

## Clarifications

### Session 2026-12-01

Decisões tomadas sem o responsável, no modo automático, pela opção recomendada. Os pontos que o protótipo validado já responde seguem o protótipo. Os demais foram confirmados pelo responsável em 02/12/2026 e estão marcados como decididos, com a alternativa descartada registrada.

- Q: O aviso `Pedido N registrado.` da HU-015 continua depois que a pré-visualização passa a abrir no registro? → A: Não. A janela do pedido toma o lugar do aviso, como no protótipo validado, que abre o cupom ao registrar e não mostra aviso. O número do pedido está no nome da janela e no cupom. Ao fechar a janela, o formulário já está limpo para o próximo pedido. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: manter o aviso atrás da janela, que repetiria a informação e acrescentaria à tela um elemento que o protótipo validado não tem.
- Q: Na reimpressão, a janela usa os dados que a lista de pedidos já tem ou lê o pedido no servidor? → A: Lê o pedido no servidor por uma leitura própria de um pedido, ao abrir. Assim o cupom sempre traz os itens, os valores e o estado atual (cancelado ou não), qualquer que seja o formato da lista da HU-017. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: depender dos dados da lista, que obrigaria a HU-017 a carregar todos os itens de todos os pedidos só para a reimpressão.
- Q: Como aparece a data e a hora no cupom? → A: `dd/mm/aaaa às hh:mm`, o formato da listagem da spec 007 e do CSV da spec 011, recortado do horário do pedido no fuso do restaurante, sem depender do fuso do aparelho. Decidido (confirmado pelo responsável em 01/12/2026). O protótipo foi alinhado a este formato na consolidação do lote, com teste Playwright.
- Q: O preço unitário aparece em toda linha do cupom? → A: Sim, `<preço> cada` em toda linha, também com quantidade 1, porque a HU pede quantidade, preço unitário e subtotal de cada item. Decidido (confirmado pelo responsável em 01/12/2026). O protótipo foi alinhado para mostrar `<preço> cada` em toda linha na consolidação do lote, com teste Playwright.
- Q: O telefone do cliente aparece no cupom? → A: Não. A HU não o lista entre os dados do cupom e o protótipo não o mostra. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: imprimir o telefone, útil ao entregador, mas que expõe um dado pessoal no papel sem pedido do cliente.
- Q: Como a janela se comporta no teclado? → A: Ao abrir, o foco vai para `Imprimir` (ou para `Fechar`, enquanto o pedido carrega ou quando a leitura falha) e fica dentro da janela enquanto ela está aberta. A tecla Esc fecha, como `Fechar`. Tocar fora da janela não a fecha. Ao fechar, o foco volta ao botão de onde a janela foi aberta: `Registrar pedido`, depois do registro, ou o `Reimprimir` da linha, na reimpressão. Segue o padrão da janela do detalhe da spec 010. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: fechar ao tocar fora, que fecharia a janela por engano no balcão.
- Q: Um pedido de dia já encerrado pode ser lido para reimpressão? → A: A leitura de um pedido responde para qualquer dia, em andamento ou encerrado, porque é só leitura e a janela pode estar aberta quando outra aba fecha o caixa. A tela só oferece a reimpressão dos pedidos do dia exibido, pela lista da HU-017. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: recusar pedido de dia encerrado, que faria a reimpressão falhar logo depois do fechamento em outra aba.
- Q: Como o cupom marca o pedido cancelado? → A: Com a faixa `Pedido cancelado` logo abaixo do número, como no protótipo, legível no papel sem depender de cor. Cancelado é o pedido cuja venda ligada foi estornada (Artigo VIII, HU-007 e HU-017). Segue o protótipo.
- Q: Em dinheiro sem troco, o cupom mostra o troco? → A: Sim, `Troco` `R$ 0,00`, como no protótipo. Fora de dinheiro, nem `Recebido` nem `Troco` aparecem. Segue o protótipo.

## Cenários de Uso e Testes (obrigatório)

### História 1: Ver o cupom logo depois de registrar (Prioridade: P1)

Como responsável pelo caixa, quero ver o cupom do pedido assim que o registro termina, para conferir e imprimir sem procurar o pedido.

**Por que esta prioridade**: é o caminho de todo pedido no balcão. Sem ele não há papel.

**Teste independente**: registrar um pedido com dois itens, em dinheiro com troco e com observação, e conferir a janela `Pedido 1` aberta com todos os dados do cupom; fechar e conferir o formulário limpo e o foco em `Registrar pedido`.

**Critérios de aceite**:

1. **Dado** que registrei um pedido, **quando** o registro termina, **então** vejo a pré-visualização do cupom com os dados do pedido.
2. **Dado** que estou na pré-visualização, **quando** escolho `Fechar`, **então** volto à tela de pedidos com o pedido já registrado e o formulário limpo para o próximo.
3. **Dado** que o pedido foi pago em dinheiro com troco, **quando** olho o cupom, **então** vejo o valor recebido e o troco.
4. **Dado** que o pedido não foi pago em dinheiro, **quando** olho o cupom, **então** não vejo valor recebido nem troco.
5. **Dado** que o pedido tem observação, **quando** olho o cupom, **então** vejo a observação; sem observação, a linha não aparece.
6. **Dado** que estou na pré-visualização, **quando** aperto Esc, **então** a janela fecha como em `Fechar`.

---

### História 2: Imprimir o cupom (Prioridade: P1)

Como responsável pelo caixa, quero imprimir o cupom em papel estreito e claro, para entregar ao cliente ou ao entregador.

**Por que esta prioridade**: é o objetivo da história.

**Teste independente**: na pré-visualização, escolher `Imprimir` e conferir, na visualização de impressão, só o cupom, em fundo branco, na largura de 80 mm, sem botões, sem cabeçalho, sem abas e sem o formulário; conferir que nada mudou no pedido nem no caixa.

**Critérios de aceite**:

1. **Dado** que estou na pré-visualização, **quando** escolho `Imprimir`, **então** a janela de impressão abre só com o cupom, em fundo claro e sem botões.
2. **Dado** que imprimi, **quando** fecho a janela de impressão, **então** a pré-visualização continua aberta e posso imprimir de novo ou fechar.
3. **Dado** que imprimi um pedido, **quando** olho o caixa e o pedido, **então** nada mudou: nem os totais, nem as movimentações, nem o pedido.

---

### História 3: Reimprimir um pedido do dia (Prioridade: P2)

Como responsável pelo caixa, quero reabrir o cupom de qualquer pedido do dia, para imprimir de novo quando a impressão falha ou quando preciso de outra via.

**Por que esta prioridade**: resolve a falha de impressão. Depende da lista de pedidos do dia (HU-017), onde fica o botão `Reimprimir`.

**Teste independente**: com três pedidos no dia, um deles cancelado, reimprimir cada um pela lista e conferir o mesmo cupom do registro, com `Pedido cancelado` no cancelado; pela API, ler cada pedido e conferir os mesmos dados.

**Critérios de aceite**:

1. **Dado** que há pedidos no dia, **quando** escolho reimprimir um deles, **então** vejo o mesmo cupom e posso imprimir de novo.
2. **Dado** que o pedido foi cancelado, **quando** abro o cupom, **então** ele traz a marca de cancelado.
3. **Dado** que o preço ou o nome de um item mudou no cardápio depois do registro, **quando** reimprimo, **então** o cupom traz o nome e o preço gravados no pedido.
4. **Dado** que escolhi reimprimir, **quando** o pedido ainda não chegou, **então** vejo `Carregando o pedido.` e `Imprimir` não aparece.
5. **Dado** que a leitura do pedido falhou, **quando** olho a janela, **então** vejo `Não foi possível carregar o pedido.` com `Tentar de novo` e `Fechar`.

---

### Casos de Borda

- Pedido com um único item de quantidade 1: a linha traz `1 x <nome>`, `<preço> cada` e o subtotal igual ao preço.
- Nome de item, nome do cliente ou observação longos: o texto quebra dentro da largura do cupom, sem cortar e sem rolagem horizontal, na tela e no papel.
- Pedido em dinheiro com valor exato: `Recebido` igual ao total e `Troco` `R$ 0,00`.
- Pedido cancelado reimpresso: o cupom traz `Pedido cancelado` e todos os dados do pedido, e pode ser impresso.
- Pedido cancelado com a janela aberta (estorno em outra aba): a janela mostra o que leu ao abrir; reabrir mostra a marca.
- Pedido registrado logo antes da meia-noite e reimpresso depois: o cupom traz a data e a hora do registro, não as do momento da reimpressão.
- Caixa fechado em outra aba com a janela aberta: a janela continua e imprime normalmente, porque só lê.
- Pedido inexistente ou de outro dia na leitura: `Pedido não encontrado.` na janela, só com `Fechar`.
- Falha de rede ou erro inesperado na leitura: `Não foi possível carregar o pedido.` com `Tentar de novo`, que lê de novo e fica desabilitado enquanto lê.
- Dois toques rápidos em `Imprimir`: a janela de impressão do navegador abre uma vez por toque concluído; nada é gravado em nenhum caso.
- Impressão cancelada na janela do navegador: nada muda e a pré-visualização continua aberta.
- Celular: a janela cabe na largura da tela, sem rolagem horizontal, e rola na vertical quando o cupom é longo.
- Pedido com muitos itens: o cupom cresce na vertical e sai inteiro na impressão, sem a altura da janela cortar itens.
- Tentativa de escrita no caminho da leitura de um pedido (`POST`, `PUT`, `PATCH`, `DELETE`): recusada com resposta de erro, nunca `2xx`, e nada muda.

## Requisitos (obrigatório)

### Requisitos Funcionais

- **FR-001**: Depois de um registro de pedido com sucesso (HU-015), a tela MUST limpar o formulário, a busca e o pedido montado e abrir a janela do pedido com o cupom montado a partir da resposta do registro, sem nova leitura. A janela MUST tomar o lugar do aviso `Pedido N registrado.` da HU-015, que deixa de existir.
- **FR-002**: A janela do pedido MUST ter o nome acessível `Pedido N`, ser modal e oferecer `Imprimir` e `Fechar`. `Fechar` e a tecla Esc MUST fechar a janela; tocar fora dela MUST NOT fechá-la.
- **FR-003**: O cupom MUST mostrar, nesta ordem: a marca `Bendito Fogão` com `Marmitaria delivery`; `Pedido N` e a data e a hora do registro no formato `dd/mm/aaaa às hh:mm`; `Pedido cancelado`, quando o pedido está cancelado; `Cliente:` com o nome; cada item, na ordem do pedido, com `<quantidade> x <nome>`, o subtotal e `<preço unitário> cada`; `Total` com o total; `Canal` e `Pagamento` com os nomes do canal e da forma de pagamento; `Recebido` e `Troco`, só quando a forma é dinheiro; `Observação:` com o texto, só quando houver; e o lema `Feito no dia, feito com amor!`.
  - Nota da spec 024 (04/12/2026): o nome e o lema do cupom passam a vir da identidade da marca, e o cupom ganha, logo acima do lema, uma linha `WhatsApp DD NNNNN-NNNN` para cada WhatsApp preenchido na identidade, sem o Instagram. O cupom reimpresso sai com a identidade atual; nenhum pedido gravado muda (spec 024, FR-035, FR-037 e FR-039).
- **FR-004**: Os valores do cupom MUST ser os gravados: nome e preço de cada item como gravados no pedido (HU-015), total, canal, forma, valor recebido e troco como gravados na venda ligada. Mudanças posteriores no cardápio MUST NOT alterar o cupom.
- **FR-005**: A data e a hora do cupom MUST ser as do registro do pedido, no fuso do restaurante, e MUST NOT variar com o fuso do aparelho.
- **FR-006**: `Imprimir` MUST abrir a janela de impressão do navegador com só o cupom: fundo branco, texto escuro, largura de 80 mm, sem botões, sem a janela em volta, sem cabeçalho, abas, formulário nem lista. Ao fechar a janela de impressão, a pré-visualização MUST continuar aberta, como estava. Depois da HU-020, `Imprimir` imprime o modelo escolhido no seletor, o cupom ou a comanda (spec 020).
- **FR-007**: Imprimir e reimprimir MUST NOT alterar o pedido, a venda ligada, as movimentações nem os totais do dia, e MUST NOT enviar nenhuma escrita ao servidor.
- **FR-008**: O sistema MUST oferecer a leitura de um pedido pelo dia e pelo identificador, com os mesmos campos da resposta do registro (HU-015) e o indicador de cancelado. A leitura MUST responder para pedido de dia em andamento ou encerrado, e MUST recusar com `Pedido não encontrado.` o pedido inexistente, de outro dia ou com identificador fora do formato, e com `Dia não encontrado.` o dia inexistente ou fora do formato.
- **FR-009**: Um pedido MUST ser indicado como cancelado quando a venda ligada a ele está estornada (Artigo VIII). A resposta do registro (HU-015) MUST trazer o indicador como não cancelado. O mesmo pedido traz o momento do cancelamento, que é o do estorno, usado pela lista da HU-017 e não mostrado no cupom.
- **FR-010**: Na reimpressão, a janela MUST abrir já com o nome `Pedido N` e ler o pedido no servidor. Enquanto lê, MUST mostrar `Carregando o pedido.` anunciado a leitor de tela, com `Fechar` e sem `Imprimir`. Na falha de rede ou erro inesperado, MUST mostrar `Não foi possível carregar o pedido.` anunciado a leitor de tela, com `Tentar de novo` e `Fechar`; `Tentar de novo` MUST ficar desabilitado enquanto lê. Com pedido ou dia não encontrado, MUST mostrar `Pedido não encontrado.` anunciado a leitor de tela, só com `Fechar`. Se a janela for fechada antes da resposta, a resposta MUST ser descartada.
- **FR-011**: A reimpressão MUST ser oferecida para qualquer pedido do dia exibido, cancelado ou não, pelo botão `Reimprimir` de cada linha da lista de pedidos do dia (HU-017).
- **FR-012**: Ao abrir, o foco MUST ir para `Imprimir` ou, enquanto ele não aparece, para `Fechar`, e MUST ficar dentro da janela enquanto ela estiver aberta. Quando `Imprimir` aparece depois da leitura e o foco ainda está em `Fechar`, o foco MUST ir para `Imprimir`. Ao fechar, o foco MUST voltar ao botão de onde a janela foi aberta: `Registrar pedido`, já habilitado quando a janela abre depois do registro, ou o `Reimprimir` da linha, na reimpressão.
- **FR-013**: A janela MUST caber na largura do celular sem rolagem horizontal e rolar na vertical quando o cupom for mais alto que a tela. Textos longos MUST quebrar dentro do cupom.
- **FR-014**: A leitura de um pedido MUST exigir sessão de administrador e, sem sessão válida, MUST responder `401` antes de qualquer outra verificação. A rota entra no teste de rotas protegidas da HU-013.
- **FR-015**: O caminho da leitura de um pedido MUST NOT aceitar escrita: `POST`, `PUT`, `PATCH` e `DELETE` MUST ser recusados com resposta de erro, nunca `2xx`, sem efeito.

### Entidades-Chave

- **Pedido**: o pedido da HU-015, com número, horário, cliente, observação, itens com nome e preço gravados e a venda ligada. Esta história só o lê.
- **Cupom**: a representação impressa do pedido, montada na tela a partir do pedido. Não é gravado.
- **Cancelado**: estado do pedido cuja venda ligada foi estornada. Não é gravado no pedido; vem do estorno da venda.

## Critérios de Sucesso (obrigatório)

### Resultados Mensuráveis

- **SC-001**: Em 100% dos registros com sucesso, a pré-visualização do cupom abre sem nenhum toque a mais.
- **SC-002**: Em 100% das impressões, o papel traz só o cupom, em fundo claro e sem botões.
- **SC-003**: Imprimir ou reimprimir altera 0 pedidos, 0 vendas e 0 totais do dia.
- **SC-004**: 100% dos pedidos cancelados saem com `Pedido cancelado` no cupom, e 0 pedidos não cancelados saem com a marca.
- **SC-005**: O cupom reimpresso de um pedido traz os mesmos dados do cupom aberto no registro, em 100% dos pedidos não cancelados, mesmo depois de mudanças no cardápio.
- **SC-006**: O atendente chega do registro ao papel com no máximo dois toques: `Registrar pedido` e `Imprimir`, além da confirmação da janela do navegador.

## Assumptions

- O registro do pedido, a resposta com o pedido gravado (`PedidoDTO`), as tabelas `pedido` e `item_pedido` e a venda ligada são da HU-015 (spec 015). Esta história acrescenta o indicador de cancelado à mesma resposta e uma leitura de um pedido; não cria tabela nem migration.
- O estorno da venda, a coluna que o marca e a listagem de movimentações são da HU-007. Cancelar pela lista de pedidos é da HU-017, que também define a lista dos pedidos do dia e põe nela o botão `Reimprimir`, que abre esta janela. A HU-017 usa os mesmos campos do pedido para o cancelado (spec 017).
- A função de imprimir da tela e a folha de impressão são da HU-011 (spec 011). Esta história acrescenta o modo de impressão do cupom.
- Os nomes de canal e de forma de pagamento são os da HU-003 (Artigo II e Artigo VIII).
- A comanda, o seletor entre cupom e comanda e `Imprimir cupom e comanda` (HU-020), as mensagens do WhatsApp (HU-021) e `Copiar comanda em texto` (HU-022) entram depois, na mesma janela. Esta história não os mostra.
- A escolha da impressora, a impressão automática sem a janela do navegador e o corte de papel ficam fora do escopo; a largura de 80 mm é a do cupom na folha, e o ajuste fino fica com a impressora do restaurante.
- Data e hora usam o fuso do restaurante configurado no servidor.
- Existe um único caixa, um único restaurante e um único perfil, o de administrador.
- O protótipo validado traz a janela em `prototipo/src/componentes/CupomPedido.jsx` e a folha de impressão em `prototipo/src/estilos.css`. A spec segue os textos dele. As diferenças estão no plano: os textos de leitura e falha, que o protótipo não tem por não ter servidor, e as partes das HU-020 e HU-021 que a mesma janela já mostra.
