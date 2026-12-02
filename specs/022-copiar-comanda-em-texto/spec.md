# Especificação da Funcionalidade: Copiar a comanda em texto

**Identificador da funcionalidade**: `022-copiar-comanda-em-texto`
**Ramo de trabalho**: `docs/hu-022-copiar-comanda-em-texto`
**Criada em**: 2026-12-02
**Status**: Pronta para implementação
**Entrada**: História de usuário HU-022, descrição em linguagem natural
**Fonte**: `docs/HUs/HU-022-copiar-comanda-em-texto.md`

## Visão geral

Nem toda cozinha tem impressora: muitas recebem o pedido por um grupo de WhatsApp. Esta funcionalidade acrescenta à janela do pedido o botão `Copiar comanda em texto`, que copia para a área de transferência do aparelho um texto com o que a cozinha precisa: o número do pedido, a data e a hora, o canal, o cliente, os itens com quantidade e a observação, sem nenhum preço, total ou forma de pagamento. O atendente cola o texto no grupo da cozinha ou na conversa com o motoboy. Depois de copiar, o botão mostra `Copiado` por 2 segundos. Quando o aparelho não deixa copiar, o botão mostra `Não foi possível copiar` pelo mesmo tempo.

Copiar só lê o pedido que a janela já mostra: não envia nada ao servidor, não altera o pedido, a venda ligada nem o caixa.

A janela do pedido, o cupom, a leitura de um pedido e a marca de cancelado são da HU-016 (spec 016). A comanda impressa, com o mesmo conteúdo sem preços, é da HU-020. A seção `WhatsApp` da janela, com as mensagens prontas e o botão `Copiar mensagem`, é da HU-021, e é nela que o botão desta história fica, como no protótipo validado. A lista de pedidos do dia, com `Reimprimir` e `WhatsApp`, que abrem a janela, é da HU-017. Esta especificação começa com a janela do pedido aberta e termina com o texto na área de transferência.

### Partes da HU e onde ficam

| Parte da HU | Dono | Onde |
|---|---|---|
| Janela do pedido, pedido lido, cancelado | Spec 016 | `JanelaPedido`, `PedidoDTO` |
| Conteúdo da comanda sem preços | Spec 020 | Mesmo conteúdo, formatado em texto por esta spec |
| Seção `WhatsApp` e o botão de cópia com `Copiado` | Spec 021 | Componente de cópia reaproveitado por esta spec, sem mudança |
| Texto da comanda, botão `Copiar comanda em texto`, comportamento sem área de transferência | Esta spec | FR-001 a FR-012 |

## Clarifications

### Session 2026-12-02

Decisões tomadas sem o responsável, no modo automático, pela opção recomendada. Os pontos que o protótipo validado já responde seguem o protótipo. Os demais foram confirmados pelo responsável em 02/12/2026 e estão marcados como decididos, com a alternativa descartada registrada.

- Q: "A observação em letras maiúsculas" quer dizer o rótulo ou o texto da observação? → A: O rótulo: a linha é `OBSERVAÇÃO: <texto como foi digitado>`, como no protótipo validado (`textoComanda` e o teste `Comanda em texto` dele, que confere `OBSERVAÇÃO: sem pimenta`). O rótulo em maiúsculas e a linha própria já destacam a observação no grupo. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: passar também o texto para maiúsculas (`OBSERVAÇÃO: SEM PIMENTA`), que muda o que o atendente digitou e diverge do protótipo validado.
- Q: Como aparece a data e a hora no texto? → A: `dd/mm/aaaa às hh:mm`, o formato do cupom da spec 016, recortado do horário do registro no fuso do restaurante, sem depender do fuso do aparelho. Segue a decisão do responsável de 01/12/2026 (data e hora completas). O protótipo usava `01/12/2026, 12:35`. Protótipo alinhado na consolidação do lote (decisão do responsável em 01/12/2026).
- Q: Onde fica o botão? → A: Na seção `WhatsApp` da janela do pedido (HU-021), depois de `Copiar mensagem`, como no protótipo validado (`AvisoWhatsApp.jsx`). Segue o protótipo.
- Q: Pedido cancelado oferece a cópia da comanda? → A: Não. A seção `WhatsApp`, onde o botão fica, não aparece em pedido cancelado (HU-021), como no protótipo validado. Uma comanda de pedido cancelado não deve chegar à cozinha. Segue o protótipo. A comanda impressa do pedido cancelado, com a marca, continua pela HU-020.
- Q: O que acontece quando a área de transferência não está disponível (navegador sem permissão, endereço sem conexão segura, como o sistema aberto pelo endereço da rede local)? → A: O sistema tenta primeiro a cópia pela área de transferência do navegador e, se ela não existir ou for recusada, tenta o modo alternativo de cópia por seleção de texto, que funciona sem conexão segura. Se os dois falharem, o botão mostra `Não foi possível copiar` por 2 segundos e volta a `Copiar comanda em texto`; nada é gravado e o atendente pode tentar de novo. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: abrir uma caixa com o texto selecionado para o atendente copiar à mão, que acrescentaria à janela validada um elemento que o protótipo não tem; o protótipo já responde a falha com `Não foi possível copiar`.
- Q: Quanto tempo é "por instantes"? → A: 2 segundos, como no protótipo validado. Um novo toque durante esse tempo copia de novo e conta os 2 segundos a partir dele. Segue o protótipo quanto ao tempo; o recomeço da contagem é decisão desta spec, porque o protótipo deixava o primeiro prazo apagar o aviso do segundo toque. Protótipo alinhado na consolidação do lote (decisão do responsável em 01/12/2026).
- Q: O telefone ou o lema da marca entram no texto? → A: Não. A HU não os lista e o protótipo não os traz. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: incluir o telefone para o motoboy, que espalharia um dado pessoal num grupo da cozinha sem pedido do cliente.
- Q: O sistema registra que a comanda foi copiada ou enviada à cozinha? → A: Não. Copiar não grava nada e o sistema não sabe se o texto foi colado ou enviado; o controle de status de preparo está fora do escopo da HU. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: marcar o pedido como `Enviado à cozinha`, que criaria estado novo no pedido e uma escrita a cada cópia.
- Q: O texto copiado é sempre igual para o mesmo pedido? → A: Sim. Ele é montado do pedido gravado: nome do item como gravado no pedido, data e hora do registro, sem nada do momento da cópia. Copiar de novo, pela reimpressão, dá o mesmo texto.

## Cenários de Uso e Testes (obrigatório)

### História 1: Copiar a comanda em texto (Prioridade: P1)

Como responsável pelo caixa, quero copiar a comanda da cozinha como texto, para colar no grupo da cozinha ou enviar ao motoboy sem redigitar.

**Por que esta prioridade**: é o objetivo da história e o caminho das cozinhas sem impressora.

**Teste independente**: registrar um pedido com dois itens e observação, tocar em `Copiar comanda em texto` na janela, conferir `Copiado` no botão e, na área de transferência, o texto com as linhas do FR-003, sem `R$`, total nem forma de pagamento; conferir que nada foi enviado ao servidor e que o caixa não mudou.

**Critérios de aceite**:

1. **Dado** que estou na janela do pedido, **quando** toco em `Copiar comanda em texto`, **então** o texto é copiado e o botão mostra `Copiado` por instantes.
2. **Dado** que o pedido tem observação, **quando** colo o texto, **então** a observação aparece em uma linha própria, com o rótulo `OBSERVAÇÃO:`.
3. **Dado** que o pedido não tem observação, **quando** colo o texto, **então** não há linha de observação.
4. **Dado** que colo o texto, **quando** o leio, **então** não há nenhum valor em reais, nem total, nem forma de pagamento.
5. **Dado** que copiei a comanda, **quando** olho o caixa e o pedido, **então** nada mudou.
6. **Dado** que reabro um pedido do dia pela lista, **quando** copio a comanda, **então** o texto é igual ao copiado logo depois do registro.
7. **Dado** que o pedido está cancelado, **quando** abro a janela, **então** não há `Copiar comanda em texto`.

---

### História 2: Área de transferência indisponível (Prioridade: P2)

Como responsável pelo caixa, quero saber quando a cópia não deu certo, para não colar no grupo um texto antigo achando que é o pedido novo.

**Por que esta prioridade**: protege a cozinha de receber o pedido errado. Acontece pouco, porque o modo alternativo de cópia cobre a maior parte dos casos.

**Teste independente**: abrir o sistema com a área de transferência do navegador ausente e conferir que a cópia ainda funciona pelo modo alternativo; depois, com os dois modos falhando, conferir `Não foi possível copiar` por 2 segundos e o botão de volta a `Copiar comanda em texto`, sem nada gravado.

**Critérios de aceite**:

1. **Dado** que o navegador não oferece a área de transferência (endereço sem conexão segura) ou recusa a permissão, **quando** toco em `Copiar comanda em texto`, **então** o texto é copiado pelo modo alternativo e o botão mostra `Copiado`.
2. **Dado** que nenhum dos dois modos consegue copiar, **quando** toco no botão, **então** ele mostra `Não foi possível copiar` por 2 segundos e volta a `Copiar comanda em texto`.
3. **Dado** que a cópia falhou, **quando** toco de novo, **então** o sistema tenta copiar outra vez.

---

### Casos de Borda

- Pedido com um único item de quantidade 1: a linha é `1 x <nome>`.
- Item com nome longo, cliente com nome longo ou observação com 100 caracteres: o texto leva tudo, sem cortar; a quebra de linha fica com o aplicativo onde ele é colado.
- Pedido sem observação: o texto termina na última linha de item, sem linha vazia no fim.
- Nome do item mudado no cardápio depois do registro: o texto traz o nome gravado no pedido.
- Pedido registrado antes da meia-noite e copiado depois: o texto traz a data e a hora do registro.
- Pedido sem telefone: a seção `WhatsApp` aparece com o aviso para copiar a mensagem (HU-021), e `Copiar comanda em texto` funciona do mesmo jeito.
- Dois toques rápidos: cada toque copia o mesmo texto; o botão mostra `Copiado` até 2 segundos depois do último toque.
- Janela fechada enquanto o botão mostra `Copiado` ou `Não foi possível copiar`: o aviso some com a janela e nada acontece depois; reabrir a janela mostra `Copiar comanda em texto`.
- Janela aberta pela reimpressão enquanto o pedido carrega ou quando a leitura falha (spec 016): não há seção `WhatsApp`, então não há o botão.
- Pedido cancelado em outra aba com a janela aberta: a janela mostra o que leu ao abrir (spec 016), e a cópia traz o texto do pedido lido; reabrir a janela já não mostra o botão.
- Área de transferência ausente (endereço sem conexão segura, como o sistema aberto pelo endereço da rede local): a cópia segue pelo modo alternativo.
- Permissão de área de transferência recusada pelo navegador: a cópia segue pelo modo alternativo.
- Os dois modos falham: `Não foi possível copiar` por 2 segundos, e nada é gravado.
- Depois de copiar, o foco continua no botão, inclusive quando a cópia usou o modo alternativo, e não sai da janela.
- Celular: o botão tem alvo de toque grande e cabe na largura da tela com os demais botões da seção, sem rolagem horizontal.

## Requisitos (obrigatório)

### Requisitos Funcionais

- **FR-001**: A janela do pedido MUST oferecer o botão `Copiar comanda em texto` na seção `WhatsApp` (HU-021), depois de `Copiar mensagem`, sempre que a seção aparece: pedido carregado e não cancelado.
- **FR-002**: Pedido cancelado MUST NOT oferecer `Copiar comanda em texto`, porque a seção `WhatsApp` não aparece nele (HU-021).
- **FR-003**: O texto copiado MUST ter, nesta ordem, uma por linha: `COZINHA, PEDIDO <número>`; a data e a hora do registro no formato `dd/mm/aaaa às hh:mm`, uma vírgula, um espaço e o nome do canal; `Cliente: <nome do cliente>`; uma linha vazia; cada item, na ordem do pedido, como `<quantidade> x <nome>`; e, só quando o pedido tem observação, `OBSERVAÇÃO: <observação>`, com o texto da observação como gravado.
- **FR-004**: O texto MUST NOT trazer preço de item, subtotal, total, forma de pagamento, valor recebido, troco, telefone nem o lema da marca. Nenhum trecho `R$` MUST aparecer.
- **FR-005**: O texto MUST ser montado do pedido que a janela mostra, com o nome de cada item como gravado no pedido e a data e a hora do registro no fuso do restaurante, sem depender do fuso do aparelho. O mesmo pedido MUST dar sempre o mesmo texto.
- **FR-006**: As linhas MUST ser separadas por uma quebra de linha simples, sem espaço no fim de linha e sem quebra de linha no fim do texto.
- **FR-007**: Ao tocar no botão, o sistema MUST copiar o texto para a área de transferência do aparelho e, com sucesso, o botão MUST mostrar `Copiado` por 2 segundos e voltar a `Copiar comanda em texto`.
- **FR-008**: Quando a área de transferência do navegador não existe (endereço sem conexão segura) ou recusa a escrita (permissão negada), o sistema MUST tentar o modo alternativo de cópia por seleção de texto, sem deixar o foco sair da janela, e tratar o resultado como no FR-007 ou no FR-009.
- **FR-009**: Quando nenhum dos dois modos copia, o botão MUST mostrar `Não foi possível copiar` por 2 segundos e voltar a `Copiar comanda em texto`, e o botão MUST continuar habilitado para nova tentativa.
- **FR-010**: Um novo toque enquanto o botão mostra `Copiado` ou `Não foi possível copiar` MUST copiar de novo e contar os 2 segundos a partir do novo toque. O texto mostrado no botão MUST ser anunciado a leitor de tela. Depois de copiar, o foco MUST continuar no botão. Fechar a janela MUST descartar o aviso pendente.
- **FR-011**: Copiar MUST NOT enviar nenhuma requisição ao servidor e MUST NOT alterar o pedido, a venda ligada, as movimentações nem os totais do dia.
- **FR-012**: O botão MUST ter alvo de toque grande e caber na largura do celular sem rolagem horizontal, e MUST ficar fora da impressão, como os demais botões da janela.

### Entidades-Chave

- **Pedido**: o pedido da HU-015, lido pela janela da HU-016, com número, horário, cliente, canal, observação e itens com o nome gravado. Esta história só o lê.
- **Comanda em texto**: o texto montado do pedido para a cozinha. Não é gravado em lugar nenhum; existe só na área de transferência do aparelho.

## Critérios de Sucesso (obrigatório)

### Resultados Mensuráveis

- **SC-001**: O atendente leva a comanda para o grupo da cozinha com um toque em `Copiar comanda em texto` e a colagem, sem digitar nada.
- **SC-002**: 0 textos copiados trazem `R$`, total ou forma de pagamento.
- **SC-003**: Em 100% das cópias de pedidos com observação, a observação está numa linha própria; em 0% dos pedidos sem observação aparece a linha de observação.
- **SC-004**: Copiar a comanda altera 0 pedidos, 0 vendas e 0 totais e envia 0 requisições ao servidor.
- **SC-005**: Em 100% das tentativas, o botão mostra o resultado real: `Copiado` só quando o texto chegou à área de transferência e `Não foi possível copiar` quando não chegou.

## Assumptions

- A janela do pedido (`JanelaPedido`), o pedido lido (`PedidoDTO`, com `cancelado`), a data e a hora recortadas sem fuso do aparelho e os nomes mostrados de canal são da spec 016, mesclada. Esta história não cria rota, tabela nem migration.
- A comanda impressa e o seu conteúdo sem preços são da HU-020 (spec 020), que monta o conteúdo num único lugar (FR-005 dela). Esta história formata em texto esse mesmo conteúdo, sem depender do componente da comanda impressa.
- A seção `WhatsApp` da janela, o botão `Copiar mensagem` e o componente de cópia com `Copiado` são da HU-021 (spec 021), implementada antes desta, pela ordem numérica. A spec 021 é a dona do componente de cópia e já define o comportamento sem área de transferência pedido aqui (FR-008 a FR-010), com os mesmos textos e prazos; esta história o reaproveita sem mudá-lo.
- A observação tem no máximo 100 caracteres, em uma linha, e chega aparada (spec 015).
- O cardápio em texto para enviar é da HU-023, que também copia texto; o comportamento de cópia é o mesmo.
- Existe um único caixa, um único restaurante e um único perfil, o de administrador.
- O protótipo validado traz o botão em `prototipo/src/componentes/AvisoWhatsApp.jsx`, o texto em `textoComanda` e a cópia em `copiarTexto` de `prototipo/src/utils.js`, e o botão em `BotaoCopiar.jsx`. As divergências que havia estão no plano. Protótipo alinhado na consolidação do lote (decisão do responsável em 01/12/2026).
