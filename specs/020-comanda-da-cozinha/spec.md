# Especificação da Funcionalidade: Comanda da cozinha

**Identificador da funcionalidade**: `020-comanda-da-cozinha`
**Ramo de trabalho**: `docs/hu-020-comanda-da-cozinha`
**Criada em**: 2026-12-02
**Status**: Pronta para implementação
**Entrada**: História de usuário HU-020, descrição em linguagem natural
**Fonte**: `docs/HUs/HU-020-comanda-da-cozinha.md`

## Visão geral

Depois de registrar o pedido, o atendente leva o papel para a cozinha. A cozinha não precisa de preço: precisa do número do pedido, do que preparar e da observação bem visível. Esta funcionalidade acrescenta à janela do pedido da HU-016 a comanda da cozinha, um seletor entre `Cupom` e `Comanda da cozinha` e o botão `Imprimir cupom e comanda`, que imprime os dois, cada um em uma folha.

A comanda traz `Cozinha`, o número do pedido em destaque, a marca de cancelado quando for o caso, a data e a hora do registro, o canal, o nome do cliente, cada item com a quantidade em destaque e a observação em destaque, quando houver. Não traz preço, subtotal, total, forma de pagamento, valor recebido, troco nem telefone. `Imprimir` passa a imprimir o modelo escolhido no seletor; `Imprimir cupom e comanda` imprime o cupom e, na folha seguinte, a comanda. A impressão sai em fundo claro, sem botões, na largura de cupom de 80 mm. Imprimir só lê: não altera o pedido, a venda ligada nem o caixa.

O conteúdo da comanda é definido uma única vez, nesta especificação, e a HU-022 (copiar a comanda em texto) usa o mesmo conteúdo para montar o texto. A janela do pedido, o cupom, a leitura de um pedido, a reimpressão e o modo de impressão `pedido` são da HU-016; a lista dos pedidos do dia, com `Reimprimir`, é da HU-017; as mensagens do WhatsApp na mesma janela, da HU-021; a comanda em texto, da HU-022; a função de imprimir da tela e a folha de impressão, da HU-011. Esta especificação começa quando a janela do pedido está pronta, depois do registro ou da reimpressão, e termina quando a janela é fechada.

## Clarifications

### Session 2026-12-02

Decisões tomadas sem o responsável, no modo automático, pela opção recomendada. Os pontos que o protótipo validado já responde seguem o protótipo. Os demais foram confirmados pelo responsável em 02/12/2026 e estão marcados como decididos, com a alternativa descartada registrada.

- Q: Como o atendente escolhe entre o cupom e a comanda? → A: Por um seletor de duas abas no alto da janela, `Cupom` e `Comanda da cozinha`, no grupo `Modelo de impressão`, como no protótipo validado. A área abaixo mostra só o modelo escolhido. Segue o protótipo.
- Q: Qual modelo aparece quando a janela abre? → A: Sempre `Cupom`, inclusive na reimpressão, como no protótipo. A escolha vale só enquanto a janela está aberta. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: lembrar o último modelo escolhido, que faria o atendente imprimir a comanda achando que era o cupom.
- Q: O que `Imprimir` imprime depois desta história? → A: O modelo escolhido no seletor: o cupom, como na HU-016, ou a comanda. `Imprimir cupom e comanda` imprime os dois, o cupom primeiro e a comanda na folha seguinte, qualquer que seja o modelo escolhido. Segue o protótipo.
- Q: A comanda mostra só a hora ou a data e a hora? → A: A data e a hora do registro, no formato `dd/mm/aaaa às hh:mm`, o mesmo do cupom (spec 016) e o da comanda em texto da HU-022, que pede data e hora. O protótipo validado mostra a data e a hora; a forma completa `às` segue a decisão do responsável de 01/12/2026 de data e hora completas, e o protótipo foi alinhado a ela nesta entrega, com teste Playwright. Decidido.
- Q: Em que ordem os dados aparecem na comanda? → A: `Cozinha`; `Pedido N` em destaque; `Pedido cancelado`, quando cancelado; a data e a hora e o nome do canal na mesma linha; `Cliente: <nome>`; os itens, na ordem do pedido, cada um com a quantidade em destaque seguida do nome; e, só quando houver, o quadro `Observação` com o texto em destaque. Sem a marca nem o lema, que são do cupom. Segue o protótipo.
- Q: O telefone do cliente aparece na comanda? → A: Não. A HU não o lista e o protótipo não o mostra. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: imprimir o telefone para o entregador, que expõe um dado pessoal no papel da cozinha sem pedido do cliente.
- Q: O seletor e `Imprimir cupom e comanda` aparecem enquanto o pedido carrega na reimpressão? → A: Não. Aparecem só com o pedido pronto, como `Imprimir` (spec 016). Enquanto carrega, na falha e no não encontrado, a janela segue a HU-016 sem mudança.
- Q: Como o seletor se comporta no teclado? → A: O Tab entra no seletor pela aba escolhida; as setas para a esquerda e para a direita passam de uma aba para a outra e já trocam o modelo; Home e End vão à primeira e à última. O foco inicial da janela continua em `Imprimir` (spec 016). Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: cada aba como uma parada própria do Tab, sem setas, que foge do padrão de abas dos leitores de tela.
- Q: O que muda no resto da janela ao trocar o modelo, e onde fica o foco depois de imprimir? → A: O seletor troca só a área do modelo; os botões e as seções que outras histórias põem na janela (WhatsApp da HU-021, cópia da comanda da HU-022) continuam iguais nos dois modelos. Depois de `Imprimir` ou de `Imprimir cupom e comanda`, o foco continua no botão tocado, como em `Imprimir` na HU-016. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: esconder o WhatsApp quando a comanda está escolhida, que mudaria a janela das HU-021 e HU-022 sem pedido delas.
- Q: Como uma folha separa o cupom da comanda numa impressora de rolo? → A: A impressão conjunta põe uma quebra de página antes da comanda. Na impressora comum, saem duas folhas; na de rolo de 80 mm, a quebra vira o ponto de corte ou o espaço entre as duas, conforme a impressora do restaurante. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: duas chamadas de impressão seguidas, que abriria a janela do navegador duas vezes.

## Cenários de Uso e Testes (obrigatório)

### História 1: Ver a comanda da cozinha (Prioridade: P1)

Como responsável pelo caixa, quero ver a comanda do pedido na janela do pedido, para conferir o que a cozinha vai receber.

**Por que esta prioridade**: sem a comanda na tela não há o que imprimir para a cozinha.

**Teste independente**: registrar um pedido com dois itens, em PIX, com observação, escolher `Comanda da cozinha` e conferir número, data e hora, canal, cliente, itens e observação, sem nenhum valor em reais nem forma de pagamento; voltar a `Cupom` e conferir o cupom da HU-016.

**Critérios de aceite**:

1. **Dado** que estou na pré-visualização do pedido, **quando** escolho a comanda da cozinha, **então** vejo número, data e hora, cliente, canal, itens e observação, sem nenhum valor em reais.
2. **Dado** que o pedido tem observação, **quando** olho a comanda, **então** a observação aparece em destaque, num quadro próprio com o título `Observação`.
3. **Dado** que o pedido não tem observação, **quando** olho a comanda, **então** o quadro `Observação` não aparece.
4. **Dado** que estou na comanda, **quando** escolho `Cupom`, **então** vejo o cupom da HU-016 e a comanda some.
5. **Dado** que abro a janela do pedido, **quando** ela fica pronta, **então** o modelo mostrado é o `Cupom`.

---

### História 2: Imprimir a comanda (Prioridade: P1)

Como responsável pelo caixa, quero imprimir só a comanda, para entregar à cozinha sem anotação manual.

**Por que esta prioridade**: é o objetivo da história.

**Teste independente**: na comanda, escolher `Imprimir` e conferir, na visualização de impressão, só a comanda, em fundo branco, na largura de 80 mm, sem botões, sem seletor, sem o cupom e sem a tela em volta; conferir que nada mudou no pedido nem no caixa.

**Critérios de aceite**:

1. **Dado** que estou na comanda, **quando** escolho `Imprimir`, **então** a janela de impressão abre só com a comanda, em fundo claro e sem botões.
2. **Dado** que estou no cupom, **quando** escolho `Imprimir`, **então** a janela de impressão abre só com o cupom, como na HU-016.
3. **Dado** que imprimi a comanda, **quando** olho o caixa e o pedido, **então** nada mudou.

---

### História 3: Imprimir o cupom e a comanda juntos (Prioridade: P2)

Como responsável pelo caixa, quero imprimir o cupom e a comanda de uma vez, para não repetir a impressão a cada pedido.

**Por que esta prioridade**: economiza um passo, mas as duas impressões separadas já resolvem.

**Teste independente**: na janela pronta, escolher `Imprimir cupom e comanda` e conferir, na visualização de impressão, o cupom e, na folha seguinte, a comanda, só os dois; fechar a impressão e conferir a janela como estava.

**Critérios de aceite**:

1. **Dado** que escolho imprimir o cupom e a comanda, **quando** a impressão abre, **então** saem as duas, uma por folha, o cupom primeiro.
2. **Dado** que imprimi os dois, **quando** fecho a janela de impressão, **então** a pré-visualização volta a mostrar só o modelo que estava escolhido.

---

### História 4: Reimprimir a comanda (Prioridade: P2)

Como responsável pelo caixa, quero reimprimir a comanda de um pedido do dia, para mandar outra via à cozinha.

**Por que esta prioridade**: resolve a falha de impressão. Depende da reimpressão da HU-016 pela lista da HU-017.

**Teste independente**: com dois pedidos no dia, um deles cancelado, reimprimir cada um pela lista, escolher `Comanda da cozinha` e conferir a mesma comanda do registro, com `Pedido cancelado` no cancelado.

**Critérios de aceite**:

1. **Dado** que reimprimo um pedido do dia, **quando** escolho a comanda, **então** ela sai igual à original.
2. **Dado** que o pedido foi cancelado, **quando** olho a comanda, **então** ela traz a marca `Pedido cancelado`.
3. **Dado** que o nome de um item mudou no cardápio depois do registro, **quando** reimprimo a comanda, **então** ela traz o nome gravado no pedido.

---

### Casos de Borda

- Item com quantidade 1: a linha traz `1` em destaque e o nome; a quantidade aparece sempre, também quando é 1.
- Quantidade de dois dígitos (por exemplo 12): o número cabe em destaque sem empurrar o nome para fora da largura.
- Nome de item, nome do cliente ou observação longos: o texto quebra dentro da largura da comanda, sem cortar e sem rolagem horizontal, na tela e no papel.
- Pedido com muitos itens: a comanda cresce na vertical e sai inteira na impressão, também na impressão conjunta.
- Pedido em dinheiro com troco: a comanda não mostra `Recebido`, `Troco`, `Dinheiro` nem valor nenhum.
- Pedido com telefone: a comanda não mostra o telefone.
- Pedido cancelado: `Imprimir` e `Imprimir cupom e comanda` continuam disponíveis, e o cupom e a comanda trazem `Pedido cancelado`.
- Pedido registrado logo antes da meia-noite e reimpresso depois: a comanda traz a data e a hora do registro.
- Seletor trocado várias vezes: nada é gravado nem pedido ao servidor; a troca é só da tela.
- Reimpressão ainda carregando, com falha ou com pedido não encontrado: sem seletor, sem comanda e sem `Imprimir cupom e comanda`, como na HU-016.
- Impressão cancelada na janela do navegador: nada muda e a pré-visualização volta ao modelo escolhido.
- Celular: o seletor e os três botões cabem na largura da tela, sem rolagem horizontal.

## Requisitos (obrigatório)

### Requisitos Funcionais

- **FR-001**: Com o pedido pronto, a janela do pedido (HU-016) MUST mostrar, acima do modelo, um seletor `Modelo de impressão` com as abas `Cupom` e `Comanda da cozinha`, e mostrar abaixo só o modelo escolhido. Ao abrir, pelo registro ou pela reimpressão, o modelo escolhido MUST ser `Cupom`. Enquanto o pedido carrega, na falha e no não encontrado, o seletor MUST NOT aparecer.
- **FR-002**: A comanda MUST mostrar, nesta ordem: `Cozinha`; `Pedido N` em destaque; `Pedido cancelado`, quando o pedido está cancelado; a data e a hora do registro no formato `dd/mm/aaaa às hh:mm` e o nome do canal; `Cliente: <nome>`; cada item, na ordem do pedido, com a quantidade em destaque e o nome gravado; e, só quando houver observação, o quadro `Observação` com o texto em destaque.
- **FR-003**: A comanda MUST NOT mostrar preço unitário, subtotal, total, forma de pagamento, valor recebido, troco, telefone, a marca nem o lema. Nenhum texto da comanda MUST conter `R$`.
  - Nota da spec 024 (04/12/2026): a identidade da marca, agora configurável, não entra na comanda: ela continua sem a marca e sem o lema (spec 024, FR-038).
- **FR-004**: Os dados da comanda MUST ser os gravados no pedido: número, data e hora do registro, canal, cliente, nome e quantidade de cada item, observação e o indicador de cancelado da HU-016. Mudanças posteriores no cardápio MUST NOT alterar a comanda. A data e a hora MUST NOT variar com o fuso do aparelho.
- **FR-005**: O conteúdo da comanda (número, data e hora, canal, cliente, itens com quantidade e nome, observação e cancelado) MUST ser montado num único lugar, que a comanda impressa desta história e o texto da comanda da HU-022 usam, para que os dois tragam os mesmos dados.
- **FR-006**: `Imprimir` MUST abrir a janela de impressão do navegador só com o modelo escolhido: o cupom, como na HU-016, ou a comanda. A comanda impressa MUST sair em fundo branco, texto escuro, largura de 80 mm, sem o seletor, sem botões, sem a janela em volta, sem cabeçalho, abas, formulário nem lista.
- **FR-007**: Com o pedido pronto, a janela MUST oferecer `Imprimir cupom e comanda`, que abre uma única janela de impressão do navegador com o cupom e, depois de uma quebra de página, a comanda, nas mesmas condições do FR-006, qualquer que seja o modelo escolhido. Ao fechar a janela de impressão, a pré-visualização MUST voltar a mostrar só o modelo escolhido, sem fechar a janela do pedido, com o foco no botão tocado. Trocar o modelo MUST mudar só a área do modelo, sem mexer nos botões nem nas seções que outras histórias põem na janela.
- **FR-008**: Trocar o modelo, imprimir e imprimir os dois MUST NOT alterar o pedido, a venda ligada, as movimentações nem os totais do dia, e MUST NOT enviar nenhuma requisição ao servidor.
- **FR-009**: O seletor MUST seguir o padrão de abas: a aba escolhida é a única parada do Tab no seletor; as setas para a esquerda e para a direita passam para a outra aba e já trocam o modelo; Home e End vão à primeira e à última aba. O foco inicial da janela MUST continuar em `Imprimir` (HU-016), e o Tab MUST continuar preso na janela, agora passando também pelo seletor e por `Imprimir cupom e comanda`.
- **FR-010**: Na reimpressão (HU-016 e HU-017), a comanda de um pedido MUST ser igual à aberta no registro do mesmo pedido, salvo a marca `Pedido cancelado` quando ele foi cancelado depois.
- **FR-011**: A janela, o seletor e os três botões (`Fechar`, `Imprimir cupom e comanda` e `Imprimir`) MUST caber na largura do celular sem rolagem horizontal. Textos longos da comanda MUST quebrar dentro dela.

### Entidades-Chave

- **Pedido**: o pedido da HU-015, lido como na HU-016, com o indicador de cancelado. Esta história só o lê.
- **Comanda**: a representação para a cozinha do pedido, montada na tela a partir dele, sem valores. Não é gravada. O mesmo conteúdo serve à comanda em texto da HU-022.
- **Modelo de impressão**: a escolha entre `Cupom` e `Comanda da cozinha` na janela do pedido. Vale só enquanto a janela está aberta e não é gravada.

## Critérios de Sucesso (obrigatório)

### Resultados Mensuráveis

- **SC-001**: 100% das comandas mostram número, data e hora, canal, cliente e todos os itens com quantidade, e a observação sempre que o pedido a tem.
- **SC-002**: 0 comandas mostram qualquer valor em reais ou a forma de pagamento.
- **SC-003**: Em 100% das impressões da comanda, o papel traz só a comanda, em fundo claro e sem botões.
- **SC-004**: Em 100% das impressões conjuntas, o papel traz o cupom e a comanda, cada um em uma folha, e nada mais.
- **SC-005**: Trocar o modelo e imprimir alteram 0 pedidos, 0 vendas e 0 totais do dia.
- **SC-006**: O atendente chega do registro à comanda impressa com no máximo três toques: `Registrar pedido`, `Comanda da cozinha` e `Imprimir`, ou dois, com `Imprimir cupom e comanda`, além da confirmação da janela do navegador.

## Assumptions

- A janela do pedido (`JanelaPedido`), o cupom (`CupomPedido`), a leitura de um pedido, o indicador de cancelado, a reimpressão e o modo de impressão `pedido` são da HU-016 (spec 016). Esta história acrescenta à janela o seletor, a comanda e `Imprimir cupom e comanda`, e à folha de impressão o modo dos dois juntos. Não cria rota, tabela nem migration.
- O registro, o `PedidoDTO` com `numero`, `registradoEm`, `cliente`, `canal`, `observacao` e `itens` (com `nome` e `quantidade`) e a venda ligada são da HU-015. O cancelado é o estorno da venda ligada (HU-007 e HU-017).
- A lista dos pedidos do dia, com `Reimprimir`, é da HU-017.
- A função de imprimir da tela e a folha de impressão são da HU-011.
- Os nomes de canal são os da HU-003 (Artigo II).
- As mensagens do WhatsApp (HU-021) e `Copiar comanda em texto` (HU-022) entram na mesma janela, cada uma pela sua história. A HU-022 usa o conteúdo da comanda definido aqui (FR-005).
- A escolha da impressora, o envio automático à impressora da cozinha, a tela de cozinha e o controle de status de preparo ficam fora do escopo (HU-020 e Artigo II).
- Data e hora usam o fuso do restaurante configurado no servidor, como na HU-016.
- O protótipo validado traz a comanda, o seletor e `Imprimir cupom e comanda` em `prototipo/src/componentes/CupomPedido.jsx`, e a folha de impressão em `prototipo/src/estilos.css`. A spec segue os textos dele. As diferenças estão no plano.
