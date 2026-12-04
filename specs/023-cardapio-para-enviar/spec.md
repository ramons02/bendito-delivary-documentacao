# Especificação da Funcionalidade: Cardápio para enviar ao cliente

**Identificador da funcionalidade**: `023-cardapio-para-enviar`
**Ramo de trabalho**: `docs/hu-023-cardapio-para-enviar`
**Criada em**: 2026-12-02
**Status**: Pronta para implementação
**Entrada**: História de usuário HU-023, descrição em linguagem natural
**Fonte**: `docs/HUs/HU-023-cardapio-para-enviar.md`

## Visão geral

Muitos clientes perguntam pelo WhatsApp o que tem hoje, e o atendente digita a lista de itens e preços a cada conversa, esquecendo de tirar o item que acabou. Esta funcionalidade acrescenta à aba Cardápio a seção `Cardápio para enviar`: uma prévia do texto com os itens ativos, em ordem alfabética, com nome e preço, terminada pelo lema da marca, e dois botões, `Abrir no WhatsApp`, que abre o WhatsApp com o texto pronto para o atendente escolher o contato, e `Copiar cardápio`, que copia o mesmo texto.

A funcionalidade é só de tela. O cardápio, a lista da aba, os itens ativos e inativos, o preço e a ordem alfabética já são da spec 014. Esta especificação não cria rota, tabela nem migration: o texto é montado na tela a partir da lista que a aba Cardápio já lê do servidor, e é refeito a cada mudança gravada nessa lista. Abrir o WhatsApp e copiar o texto não enviam nada ao servidor e não alteram o cardápio.

| Parte da HU-023 | Dona | Onde |
|---|---|---|
| Itens ativos e inativos, nome, preço, inativar e reativar | HU-014 | `specs/014-cardapio-de-itens`, FR-002, FR-011, FR-017 e FR-018 |
| Leitura da lista da aba Cardápio, carregamento e falha | HU-014 | `specs/014-cardapio-de-itens`, FR-013 e FR-024 |
| Ordem alfabética do português | HU-014 | `specs/014-cardapio-de-itens`, FR-011 e pesquisa |
| Botão de copiar com `Copiado` por instantes e link `wa.me` | HU-021 | Spec 021, dona do botão, da cópia e do link |
| Texto do cardápio, prévia, link `wa.me` sem número e estado desativado | HU-023 (esta) | FR-001 a FR-012 |

## Clarifications

### Session 2026-12-02

Decisões tomadas no modo automático, pela opção recomendada. As que estavam em aberto foram confirmadas pelo responsável em 02/12/2026 e estão marcadas como decididas, com a alternativa descartada registrada.

- Q: De onde a prévia tira os itens: da lista que a aba Cardápio já leu ou de uma leitura própria só dos ativos? → A: Da lista que a aba já leu, com ativos e inativos, filtrando os ativos na tela. A prévia muda junto com a lista, sem nova leitura, depois de cada cadastro, edição, inativação ou reativação gravados. **Decidido (confirmado pelo responsável em 02/12/2026).** Alternativa descartada: ler à parte a relação de itens ativos (`GET /api/v1/itens-cardapio` sem parâmetro), o que faria duas leituras na mesma aba e deixaria a prévia atrasada em relação à lista depois de cada gravação. A spec 014 é ajustada nas passagens que diziam que a HU-023 lê a relação de ativos.
- Q: O que a seção mostra enquanto a lista carrega ou quando a leitura falha? → A: A seção não aparece. Ela só é mostrada quando a lista foi lida com sucesso; enquanto carrega e depois de uma falha valem os avisos da spec 014 (`Carregando o cardápio...` e `Não foi possível carregar o cardápio.` com `Tentar de novo`). **Decidido (confirmado pelo responsável em 02/12/2026).** Alternativa descartada: mostrar a prévia só com o título, que pareceria um cardápio sem itens e poderia ser enviada ao cliente por engano.
- Q: Sem itens ativos, a prévia fica só com o título ou com o título e o lema? → A: Só com o título `Cardápio do Bendito Fogão`, como diz a HU. A regra de terminar com o lema vale para o texto com itens. **Decidido pela HU.** O protótipo mostrava o título, duas linhas vazias e o lema. Protótipo alinhado na consolidação do lote (decisão do responsável em 01/12/2026).
- Q: Sem itens ativos, `Copiar cardápio` também fica desativado? → A: Não. Só `Abrir no WhatsApp` fica desativado, como diz a HU e como o protótipo validado faz; `Copiar cardápio` continua disponível e copia o texto da prévia, só o título. **Decidido (confirmado pelo responsável em 02/12/2026).** Alternativa descartada: desativar também a cópia, regra que a HU não traz.
- Q: Qual é o formato do texto? → A: O do protótipo validado: a linha `Cardápio do Bendito Fogão`, uma linha vazia, uma linha por item ativo no formato `Nome: R$ 28,00`, uma linha vazia e o lema `Feito no dia, feito com amor!` (Artigo III). **Decidido pelo protótipo validado.**
- Q: Qual ordem alfabética? → A: A mesma da lista da aba, da spec 014: nome pela ordem alfabética do português, sem diferenciar maiúsculas, minúsculas e acentos, e, no empate, pelo identificador do item. **Decidido pela spec 014.**
- Q: Quanto tempo o botão mostra `Copiado`, e o que mostra se a cópia falhar? → A: Dois segundos, e na falha `Não foi possível copiar` pelo mesmo tempo, como o protótipo validado (`BotaoCopiar`). O botão é o mesmo das mensagens do pedido, da spec 021, dona do comportamento. **Decidido pelo protótipo validado.**
- Q: Onde fica a seção na aba? → A: Depois do formulário `Novo item do cardápio` e da lista `Itens do cardápio`, ocupando a largura inteira da aba, como o protótipo validado. Em celular, as três partes ficam uma abaixo da outra, na mesma ordem. **Decidido pelo protótipo validado.**
- Q: "Cardápio do dia" quer dizer que o cardápio depende do dia do caixa? → A: Não. O texto mostra os itens ativos no momento; o cardápio não pertence a um dia (Artigo VIII). Encerrar o caixa e começar outro dia não muda o texto. **Decidido pela constituição.**

## Cenários de Uso e Testes (obrigatório)

### História 1: Ver e copiar o cardápio pronto (Prioridade: P1)

Como responsável pelo caixa, quero ver na aba Cardápio o texto do cardápio com os itens ativos e seus preços e copiá-lo, para colar na conversa do cliente sem digitar.

**Por que esta prioridade**: é o mínimo que já responde ao "o que tem hoje?" em qualquer conversa, inclusive a que já está aberta.

**Teste independente**: com três itens ativos e um inativo, abrir a aba Cardápio, conferir a prévia com o título, os três itens em ordem alfabética com o preço, sem o inativo, e o lema no fim; tocar em `Copiar cardápio`, conferir `Copiado` e o texto copiado igual à prévia.

**Critérios de aceite**:

1. **Dado** que estou na aba Cardápio, **quando** olho a seção de envio, **então** vejo a prévia com os itens ativos e seus preços.
2. **Dado** que toco em `Copiar cardápio`, **quando** o texto é copiado, **então** o botão mostra `Copiado` por instantes.
3. **Dado** que copiei o texto, **quando** colo, **então** ele é igual à prévia, começa com `Cardápio do Bendito Fogão` e termina com `Feito no dia, feito com amor!`.
4. **Dado** que há itens inativos, **quando** olho a prévia, **então** eles não aparecem.
5. **Dado** que não há nenhum item ativo, **quando** olho a prévia, **então** ela mostra só `Cardápio do Bendito Fogão`.

**Entrega**: esta história entra no pedido de merge do app, junto da História 2 e da História 3.

---

### História 2: Abrir o WhatsApp com o cardápio (Prioridade: P1)

Como responsável pelo caixa, quero abrir o WhatsApp com o texto do cardápio já escrito, para escolher o contato e enviar sem copiar e colar.

**Por que esta prioridade**: é o caminho mais curto quando a conversa ainda não está aberta.

**Teste independente**: com itens ativos, tocar em `Abrir no WhatsApp` e conferir que abre outra aba no endereço `https://wa.me/?text=` com o texto da prévia, sem número de telefone; com todos os itens inativos, conferir o botão desativado e que tocar nele não abre nada.

**Critérios de aceite**:

1. **Dado** que toco em `Abrir no WhatsApp`, **quando** a aba abre, **então** o texto está pronto e eu escolho o contato.
2. **Dado** que não há nenhum item ativo, **quando** olho a seção, **então** `Abrir no WhatsApp` está desativado e tocar nele não abre nada.
3. **Dado** que abri o WhatsApp ou copiei o texto, **quando** volto à aba Cardápio, **então** o cardápio está como estava.

**Entrega**: no mesmo pedido de merge do app da História 1.

---

### História 3: Prévia sempre atual (Prioridade: P1)

Como responsável pelo caixa, quero que a prévia mude assim que eu altero o cardápio, para nunca enviar item que acabou nem preço antigo.

**Por que esta prioridade**: é o problema que motivou a história: o atendente esquece de atualizar a lista.

**Teste independente**: inativar um item e conferir que ele sai da prévia; reativá-lo e conferir que volta; alterar o preço e o nome de outro e conferir a prévia com o preço novo e o item na nova posição alfabética; cadastrar um item e conferir que ele entra.

**Critérios de aceite**:

1. **Dado** que inativo um item, **quando** olho a prévia, **então** ele não aparece.
2. **Dado** que reativo um item, **quando** olho a prévia, **então** ele volta, na sua posição alfabética.
3. **Dado** que altero o preço de um item, **quando** olho a prévia, **então** ela mostra o preço novo.
4. **Dado** que altero o nome de um item, **quando** olho a prévia, **então** ela mostra o nome novo na posição alfabética dele.
5. **Dado** que cadastro um item, **quando** olho a prévia, **então** ele aparece.
6. **Dado** que estou editando um item sem salvar, ou a gravação falhou, **quando** olho a prévia, **então** ela continua com os dados gravados.
7. **Dado** que inativo o último item ativo, **quando** olho a seção, **então** a prévia fica só com o título e `Abrir no WhatsApp` fica desativado; **quando** reativo um item, o botão volta a ficar disponível.

**Entrega**: no mesmo pedido de merge do app da História 1.

---

### Casos de Borda

- Nenhum item no cardápio: a lista da aba mostra a mensagem de cardápio vazio da spec 014, e a prévia mostra só o título, com `Abrir no WhatsApp` desativado. Provado na tarefa do componente e no cenário 4 do guia rápido.
- Todos os itens inativos: igual ao caso anterior na seção de envio; a lista continua mostrando os inativos (spec 014). Provado no cenário 4 do guia rápido.
- Dois itens cujos nomes só diferem por acento, como `Água mineral` e `agua mineral` (a spec 014 aceita os dois): ficam juntos na ordem, o de menor identificador primeiro. Provado na tarefa da função do texto.
- Nome com acento no início, como `Água mineral`: vem antes de `Bolo`, pela ordem do português, e não depois do `Z`. Provado na tarefa da função do texto.
- Preço com centavos e preço no teto: `R$ 8,50` e `R$ 99.999,99`, no mesmo formato da lista da aba. Provado na tarefa da função do texto.
- Nome com caracteres que o WhatsApp usa para formatar, como `*` ou `_`: o nome vai como está gravado, sem escape. Provado na tarefa da função do texto.
- Nome com `&`, `#`, `?`, `+`, `%` ou acento: o link leva o texto inteiro, codificado, e o WhatsApp recebe o texto igual à prévia. Provado na tarefa da função do link.
- Cardápio grande, com dezenas de itens: o texto e o link não têm limite próprio; `Copiar cardápio` é a alternativa se o WhatsApp cortar um link muito longo. Provado na tarefa do componente com 60 itens.
- Item alterado em outra tela: a prévia segue a lista mostrada, que é lida de novo sempre que a aba Cardápio é aberta (spec 014, FR-013). Provado no cenário 5 do guia rápido.
- Edição aberta sem salvar: a prévia mostra os dados gravados, não os digitados. Provado na tarefa da página.
- Gravação recusada ou com falha (nome repetido, preço inválido, rede): a prévia não muda. Provado na tarefa da página.
- Item não encontrado na edição ou na situação: a spec 014 lê a lista de novo; durante a nova leitura a seção some e volta com a lista nova. Provado na tarefa da página.
- Leitura da lista em andamento ou com falha: a seção não aparece. Provado na tarefa da página e no cenário 5 do guia rápido.
- Copiar quando o navegador não deixa usar a área de transferência: o botão mostra `Não foi possível copiar` por dois segundos e nada muda (comportamento do botão da spec 021). Provado na tarefa do componente.
- Tocar em `Abrir no WhatsApp` ou em `Copiar cardápio` várias vezes: cada toque abre ou copia o mesmo texto, sem nenhum pedido ao servidor. Provado no cenário 3 do guia rápido.
- Troca de dia no caixa (fechamento): o texto não muda. Provado pela função do texto, que não recebe nada do dia (tarefa da função do texto), e no cenário 6 do guia rápido.
- Celular: a prévia quebra as linhas longas dentro do cartão, sem rolagem lateral da página, e os botões ficam com alvo de toque grande (Artigo VII). Provado no teste de tela em largura de celular.

## Requisitos (obrigatório)

### Requisitos Funcionais

- **FR-001**: A aba Cardápio MUST mostrar, depois do formulário de item novo e da lista, na largura inteira da aba, a seção `Cardápio para enviar`, com o texto de ajuda `Lista só os itens ativos, com preço, pronta para colar na conversa ou no status do WhatsApp.`, a prévia do texto e os botões `Abrir no WhatsApp` e `Copiar cardápio`.
- **FR-002**: Com ao menos um item ativo, o texto MUST ser, linha a linha: `Cardápio do Bendito Fogão`; uma linha vazia; uma linha por item ativo no formato `<nome>: <preço>`; uma linha vazia; `Feito no dia, feito com amor!`. As linhas MUST ser separadas por quebra de linha simples, sem espaço no fim nem quebra de linha depois do lema.
- **FR-003**: O texto MUST listar só os itens ativos, cada um uma vez, ordenados pelo nome na ordem alfabética do português, sem diferenciar maiúsculas, minúsculas e acentos, e, no empate, pelo identificador do item, a mesma comparação da lista da aba (spec 014).
- **FR-004**: O nome MUST aparecer como está gravado. O preço MUST aparecer no formato da lista da aba, como `R$ 28,00`, `R$ 8,50` e `R$ 99.999,99`, com espaço comum depois de `R$`.
- **FR-005**: Sem nenhum item ativo, o texto MUST ser só `Cardápio do Bendito Fogão`, sem o lema. Nesse caso, `Abrir no WhatsApp` MUST ficar desativado: não abre nada, nem pelo clique nem pelo teclado, fica fora da ordem de tabulação, é anunciado como indisponível a leitor de tela e fica com aparência desativada. `Copiar cardápio` MUST continuar disponível e copiar esse texto.
  - Nota da spec 024 (04/12/2026): no FR-002 e no FR-005, o nome do título (`Cardápio do <nome>`) e o lema passam a vir da identidade da marca, com o mesmo formato do texto (spec 024, FR-035).
- **FR-006**: A prévia MUST mostrar exatamente o texto que é copiado e enviado ao WhatsApp, preservando as linhas vazias e quebrando as linhas longas dentro do cartão.
- **FR-007**: O texto MUST ser montado a partir da lista de itens que a aba Cardápio mostra, com os dados gravados, e MUST mudar, sem nova leitura do servidor, depois de cada cadastro, edição, inativação ou reativação gravados com sucesso. Dados digitados numa edição ainda não salva e gravações recusadas ou com falha MUST NOT mudar o texto.
- **FR-008**: A seção MUST aparecer só quando a lista da aba foi lida com sucesso. Enquanto a lista é lida, inclusive nas novas leituras da spec 014, e depois de uma falha de leitura, a seção MUST NOT aparecer.
- **FR-009**: Com ao menos um item ativo, `Abrir no WhatsApp` MUST abrir, em outra aba, o endereço `https://wa.me/?text=` seguido do texto codificado para endereço, sem número de telefone, para o atendente escolher o contato no WhatsApp. A nova aba MUST NOT ter acesso à página do sistema.
- **FR-010**: `Copiar cardápio` MUST copiar o texto para a área de transferência e mostrar `Copiado` no lugar do rótulo por dois segundos; se a cópia falhar, MUST mostrar `Não foi possível copiar` pelo mesmo tempo. Depois, o rótulo volta a `Copiar cardápio`. É o comportamento do botão de copiar da spec 021.
- **FR-011**: Abrir o WhatsApp e copiar o texto MUST NOT fazer nenhum pedido ao servidor e MUST NOT alterar o cardápio nem o caixa. O sistema não sabe se o texto foi enviado.
- **FR-012**: Esta funcionalidade MUST NOT criar rota nem alterar as rotas do cardápio. A leitura da lista e a proteção por sessão são as da spec 014 e da HU-013.

### Entidades-Chave

- **Item do cardápio**: da spec 014, com nome, preço e situação. Esta história só lê os itens que a aba já mostra.
- **Texto do cardápio**: não é guardado. É montado na tela a partir dos itens ativos, a cada mudança da lista.

## Critérios de Sucesso (obrigatório)

### Resultados Mensuráveis

- **SC-001**: Em 100% dos casos testados, o texto traz só os itens ativos, em ordem alfabética, com o preço atual, e termina com o lema quando há itens.
- **SC-002**: Depois de inativar, reativar, editar ou cadastrar um item, a prévia mostra a mudança na mesma tela, sem recarregar a página, em 100% dos casos testados.
- **SC-003**: O atendente tem o cardápio pronto para enviar com um único toque a partir da aba Cardápio, em `Abrir no WhatsApp` ou em `Copiar cardápio`.
- **SC-004**: Zero alterações no cardápio e zero pedidos ao servidor causados por abrir o WhatsApp ou copiar o texto.
- **SC-005**: Sem itens ativos, `Abrir no WhatsApp` não abre nada em 100% das tentativas.

## Assumptions

- A aba Cardápio, a página `CardapioPage`, a leitura da lista com ativos e inativos (`cardapioService.listar({ incluirInativos: true })`), os estados de carregamento e de falha, o preço em texto com ponto (`"28.00"`), a formatação de moeda da lista e a ordem alfabética com `Intl.Collator('pt-BR', { sensitivity: 'base' })` e empate pelo identificador são da spec 014.
- O botão de copiar com `Copiado` e a função de cópia com alternativa para navegador sem área de transferência são criados pela spec 021 (HU-021), implementada antes desta. Os nomes técnicos (`BotaoCopiar`, `copiarTexto`) são os da spec 021.
- A HU-021 também monta links `wa.me`, com o número do cliente. A função de link da spec 021 (`linkWhatsApp`) aceita o telefone nulo e então devolve o endereço sem número, que esta história usa.
- As HU-001 a HU-022 são implementadas antes desta, na ordem da numeração.
- Não há rota, tabela nem migration nova.
- Catálogo do WhatsApp Business, envio em massa, imagens dos itens e envio automático estão fora do escopo, conforme a HU e o Artigo II.
- O protótipo validado traz a seção em `prototipo/src/componentes/Cardapio.jsx` e o texto em `textoCardapio` de `prototipo/src/utils.js`. A spec segue os textos dele. Divergências que havia: sem itens ativos o protótipo mostrava o título, duas linhas vazias e o lema, em vez de só o título; o link desativado do protótipo mantinha o endereço, só bloqueado pelo estilo, e abria o WhatsApp pelo teclado; e o preço no texto do protótipo trazia o espaço não separável depois de `R$`, e esta spec usa espaço comum. Protótipo alinhado na consolidação do lote (decisão do responsável em 01/12/2026).
- Existe um único caixa, um único restaurante e um único perfil, o de administrador.
