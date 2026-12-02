# Especificação da Funcionalidade: Cardápio de itens

**Identificador da funcionalidade**: `014-cardapio-de-itens`
**Ramo de trabalho**: `docs/hu-014-cardapio-de-itens`
**Criada em**: 2026-12-01
**Status**: Pronta para implementação
**Entrada**: História de usuário HU-014, descrição em linguagem natural
**Fonte**: `docs/HUs/HU-014-cardapio-de-itens.md`

## Visão geral

Os itens vendidos, como marmitas e bebidas, têm nome e preço que quase nunca mudam. Esta funcionalidade entrega a aba Cardápio, onde o responsável pelo caixa cadastra cada item uma vez, corrige o nome e o preço, e inativa o item que saiu de linha, sem excluí-lo. Os itens ativos ficam disponíveis para a montagem de pedidos da HU-015, e o cardápio fica guardado no servidor, de modo que permanece ao fechar e reabrir o sistema.

O cadastro não parte do zero. O repositório da API já tem um módulo de cardápio com a tabela `item_cardapio` (migration V1), o cadastro, a alteração, a listagem e a troca de situação. Esta especificação parte desse módulo, mantém a tabela, o índice de nome único sem diferenciar maiúsculas de minúsculas e a regra de preço maior que zero, e muda o que a HU e as specs já mescladas exigem: as recusas passam a dizer qual campo corrigir e com que mensagem, o nome repetido ganha mensagem própria, o preço ganha teto e limite de casas decimais, a inativação e a reativação passam a ser ações explícitas, e o recurso passa a usar o mesmo prefixo das demais rotas da API. A seção "O que muda no módulo existente" resume as mudanças.

Esta especificação começa quando o operador abre a aba Cardápio e termina com o item gravado, alterado, inativado ou reativado. A montagem do pedido, a gravação do preço no pedido e a recusa de item inativo no registro do pedido são da HU-015. O texto do cardápio para enviar ao cliente, na mesma aba, é da HU-023. O login e a proteção das rotas são da HU-013.

## Clarifications

### Session 2026-12-01

Decisões tomadas sem o responsável, no modo automático, pela opção recomendada. Os pontos que o protótipo validado já responde seguem o protótipo e não estão aqui. Os demais foram confirmados pelo responsável em 02/12/2026 e estão marcados como decididos, com a alternativa descartada registrada.

- Q: O recurso do cardápio continua em `/api/itens-cardapio`, sem versão, ou passa ao prefixo `/api/v1` das demais rotas? → A: Passa a `/api/v1/itens-cardapio`. A spec 002 deixou o ajuste do módulo existente para depois, e nenhuma tela usa o caminho antigo ainda, porque o repositório do app está vazio. O caminho antigo deixa de existir. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: manter `/api/itens-cardapio`, o que deixaria a API com dois padrões de caminho.
- Q: Como o servidor recusa nome vazio, preço inválido e nome repetido? → A: Como erro de campo, com o nome do campo entre colchetes e a mensagem do protótipo, no mesmo formato das HU-003 e HU-005: `[nome] Informe o nome do item.`, `[preco] Informe um preço maior que zero.` e `[nome] Já existe um item com esse nome.`, sempre com o código `400`. Hoje o módulo responde `422` com um texto que não identifica o campo, e o nome repetido sai com o texto genérico de duplicidade do `core/`. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: manter o `422` sem campo, o que obrigaria a tela a deduzir o campo pelo texto.
- Q: O preço tem teto e limite de casas decimais? → A: Sim, as regras do valor da venda da HU-003: no máximo duas casas decimais, sem arredondar em silêncio, e no máximo R$ 99.999,99. O preço viaja como texto, para que um formato inválido seja recusado com o campo indicado. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: aceitar qualquer valor que caiba na coluna, até R$ 99.999.999,99, como o módulo faz hoje, o que deixaria passar um preço com zeros a mais.
- Q: Inativar e reativar usam a troca de situação que o módulo já tem? → A: Não. Passam a ser duas ações explícitas, inativar e reativar, que deixam o item na situação pedida mesmo que ele já esteja nela. A troca de situação atual inverte o estado: com o sistema aberto em duas telas, um toque em `Inativar` numa tela desatualizada reativaria o item sem aviso. A troca de situação deixa de ser oferecida. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: manter a troca de situação, mais simples, mas sujeita a esse erro.
- Q: Em que ordem a lista do cardápio aparece? → A: Os ativos primeiro e, dentro de cada grupo, pelo nome em ordem alfabética do português, como no protótipo. A ordenação é feita pela tela. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: ordem de cadastro, mais simples, mas difícil de consultar num cardápio grande.
- Q: Os espaços do meio do nome contam na comparação de nome repetido? → A: Não são alterados. O servidor só remove os espaços das pontas, como o módulo já faz e como o protótipo faz, e compara sem diferenciar maiúsculas de minúsculas. `Marmita  grande`, com dois espaços, é outro nome. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: reduzir os espaços repetidos a um, que mudaria o nome digitado sem o operador ver.
- Q: Depois de adicionar um item, para onde vai o foco? → A: Para o campo `Nome do item`, já limpo, para cadastrar o próximo em seguida. Depois de salvar uma edição, o foco volta ao botão `Editar` do item. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: deixar o foco no botão, o que obriga a voltar ao campo a cada item.

## Cenários de Uso e Testes (obrigatório)

### História 1: Cadastrar itens e ver o cardápio (Prioridade: P1)

Como responsável pelo caixa, quero cadastrar itens com nome e preço e vê-los na lista do cardápio, para montar pedidos sem digitar valores.

**Por que esta prioridade**: sem itens cadastrados não há montagem de pedido. É o mínimo que já entrega valor.

**Teste independente**: com o cardápio vazio, ver a mensagem de cardápio vazio, cadastrar dois itens, tentar um nome repetido e um preço zero, fechar e reabrir o sistema e conferir os dois itens na lista e na relação de itens disponíveis para pedidos.

**Critérios de aceite**:

1. **Dado** que estou na tela do cardápio, **quando** informo nome e preço válidos e confirmo, **então** o item aparece na lista e fica disponível para novos pedidos.
2. **Dado** que o nome está vazio ou o preço é zero ou inválido, **quando** tento salvar, **então** vejo qual campo precisa de correção e o item não é salvo.
3. **Dado** que já existe um item com o mesmo nome, sem diferenciar maiúsculas de minúsculas, **quando** tento salvar outro igual, **então** vejo `Já existe um item com esse nome.` e o item não é salvo.
4. **Dado** que o cardápio está vazio, **quando** olho a lista, **então** vejo `O cardápio está vazio. Cadastre o primeiro item.`.
5. **Dado** que cadastrei itens, **quando** fecho e reabro o sistema, **então** os itens continuam na lista, com o mesmo nome, preço e situação.
6. **Dado** que confirmei o cadastro, **quando** a gravação ainda não terminou, **então** o botão fica indisponível e um novo toque não grava outro item.
7. **Dado** que não foi possível gravar, por falha de rede ou do servidor, **quando** olho a tela, **então** vejo `Não foi possível salvar o item. Tente de novo.` e o que digitei continua no formulário.

**Entrega**: esta história entra no primeiro pedido de merge, junto da Preparação.

---

### História 2: Editar nome e preço (Prioridade: P1)

Como responsável pelo caixa, quero corrigir o nome e o preço de um item, para que os próximos pedidos usem o valor atual.

**Por que esta prioridade**: o preço muda de tempos em tempos, e um nome digitado errado precisa ser corrigido sem criar outro item.

**Teste independente**: editar o nome e o preço de um item, conferir a lista, desistir de uma edição com `Cancelar`, tentar dar a um item o nome de outro e conferir a recusa.

**Critérios de aceite**:

1. **Dado** que edito o nome e o preço de um item, **quando** salvo, **então** a lista mostra o nome e o preço novos.
2. **Dado** que edito o preço de um item, **quando** salvo, **então** o novo preço vale para os próximos pedidos e os pedidos já emitidos mantêm o preço antigo.
3. **Dado** que estou editando, **quando** escolho `Cancelar`, **então** o item fica como estava.
4. **Dado** que dou a um item o nome de outro item, **quando** salvo, **então** vejo `Já existe um item com esse nome.` e nada muda.
5. **Dado** que deixo o nome vazio ou o preço zero ou inválido na edição, **quando** salvo, **então** vejo qual campo precisa de correção e nada muda.
6. **Dado** que edito um item inativo, **quando** salvo, **então** ele continua inativo, com o nome e o preço novos.

**Entrega**: esta história entra no segundo pedido de merge. O critério 2, na parte dos pedidos, é conferido no pedido de merge da HU-015.

---

### História 3: Inativar e reativar itens (Prioridade: P2)

Como responsável pelo caixa, quero inativar um item que saiu do cardápio e reativá-lo quando voltar, sem perder o histórico dos pedidos antigos.

**Por que esta prioridade**: o item que acabou não pode ser escolhido num pedido, mas não pode sumir dos pedidos já feitos.

**Teste independente**: inativar um item, conferir a etiqueta `Inativo` na lista e a ausência dele na relação de itens disponíveis para pedidos, reativá-lo e conferir que ele volta.

**Critérios de aceite**:

1. **Dado** que inativo um item, **quando** olho a lista do cardápio, **então** ele continua nela, com a etiqueta `Inativo` e o botão `Reativar`.
2. **Dado** que inativo um item, **quando** monto um pedido, **então** ele não aparece. **Quando** reativo, ele volta a aparecer.
3. **Dado** que estou na tela do cardápio, **quando** procuro uma forma de excluir um item, **então** não há nenhuma.
4. **Dado** que um item inativo foi usado em pedidos antigos, **quando** consulto esses pedidos, **então** o item continua neles.
5. **Dado** que a inativação ou a reativação não pôde ser feita, **quando** olho a tela, **então** vejo `Não foi possível alterar a situação do item.` e o item fica como estava.

**Entrega**: esta história entra no terceiro pedido de merge. Os critérios 2, na parte da montagem, e 4 são conferidos no pedido de merge da HU-015.

---

### Casos de Borda

- Nome só com espaços: vale como vazio, `[nome] Informe o nome do item.`.
- Nome com espaços nas pontas: gravado sem eles. `  marmita GRANDE ` é recusado se existir `Marmita grande`.
- Nome com 60 caracteres depois de remover os espaços das pontas: aceito. Com 61: `[nome] O nome do item deve ter no máximo 60 caracteres.`. A tela não deixa digitar mais de 60.
- Nome igual ao de um item inativo: recusado. O nome continua reservado pelo item inativo, que pode ser reativado ou renomeado.
- Renomear um item só trocando maiúsculas e minúsculas do próprio nome, como `marmita grande` para `Marmita grande`: aceito, porque o item não conflita consigo mesmo.
- Nome com acento: `Água mineral` e `agua mineral` são nomes diferentes. A comparação ignora só maiúsculas e minúsculas.
- Preço com vírgula ou ponto na tela: a tela aceita os dois como separador decimal e envia o texto com ponto.
- Preço com mais de duas casas, como `10,555`: recusado com `[preco] Use no máximo duas casas decimais.`, sem arredondar.
- Preço negativo ou zero: `[preco] Informe um preço maior que zero.`.
- Preço acima de R$ 99.999,99: `[preco] O preço deve ser de no máximo R$ 99.999,99.`.
- Preço ausente, com letras, com notação científica ou com sinal de mais: `[preco] Informe um preço válido, em reais.`.
- Nome e preço inválidos ao mesmo tempo: a tela mostra os dois de uma vez. O servidor informa o primeiro, na ordem nome e preço.
- Dois cadastros simultâneos com o mesmo nome, em duas telas: um é gravado e o outro recebe `[nome] Já existe um item com esse nome.`.
- Item alterado em outra tela: a última gravação vale. A lista é lida de novo sempre que a aba Cardápio é aberta.
- Inativar um item que outra tela já inativou: o item fica inativo, sem erro. O mesmo vale para reativar um item já ativo.
- Item inexistente, ou identificador que não seja número, na edição, na inativação ou na reativação: `Item do cardápio não encontrado.`. A tela mostra a mensagem e lê a lista de novo.
- Todos os itens inativos: a lista mostra os itens inativos, e não a mensagem de cardápio vazio. A montagem de pedidos da HU-015 mostra a mensagem dela de que não há itens ativos.
- Edição aberta num item e toque em `Editar` em outro: a primeira edição é descartada sem gravar, e só a segunda fica aberta, como no protótipo.
- Formulário de item novo preenchido e troca de aba: o que foi digitado é descartado.
- Falha ao carregar a lista: `Não foi possível carregar o cardápio.`, com `Tentar de novo`. O formulário de item novo continua disponível, e o servidor confere o nome repetido.
- Preço alterado depois de um pedido: o pedido mantém o preço gravado nele (Artigo VIII), pela HU-015.

## Requisitos (obrigatório)

### Requisitos Funcionais

- **FR-001**: O sistema MUST oferecer a aba Cardápio, com o formulário `Novo item do cardápio` (campos `Nome do item` e `Preço`, botão `Adicionar ao cardápio`) e a lista `Itens do cardápio`.
- **FR-002**: Cada item MUST ter nome, preço e situação, ativo ou inativo. O item novo MUST nascer ativo.
- **FR-003**: O nome MUST ser obrigatório, MUST ser gravado sem os espaços das pontas e MUST ter no máximo 60 caracteres depois disso. Um nome só com espaços MUST valer como vazio.
- **FR-004**: O nome MUST NOT repetir o de outro item, ativo ou inativo, sem diferenciar maiúsculas de minúsculas, depois de removidos os espaços das pontas. A recusa MUST ser `[nome] Já existe um item com esse nome.`, inclusive quando dois cadastros simultâneos disputam o mesmo nome.
- **FR-005**: O preço MUST ser maior que zero, ter no máximo duas casas decimais e não passar de R$ 99.999,99. Um preço com mais casas MUST ser recusado, sem arredondar.
- **FR-006**: IF o nome ou o preço não atender às regras, THEN o servidor MUST recusar com a mensagem fixa do campo, entre colchetes, e MUST NOT gravar nada. Mensagens: `[nome] Informe o nome do item.`, `[nome] O nome do item deve ter no máximo 60 caracteres.`, `[nome] Já existe um item com esse nome.`, `[preco] Informe um preço válido, em reais.`, `[preco] Use no máximo duas casas decimais.`, `[preco] Informe um preço maior que zero.` e `[preco] O preço deve ser de no máximo R$ 99.999,99.`.
- **FR-007**: O servidor MUST conferir nesta ordem: o nome (vazio, tamanho), o preço (formato, casas decimais, maior que zero, teto), na alteração e na troca de situação a existência do item, e por fim o nome repetido. A recusa é a da primeira regra que falhar.
- **FR-008**: A tela MUST conferir as regras de nome e de preço dos FR-003 a FR-005, com o nome repetido conferido contra a lista exibida, antes de enviar, e MUST mostrar de uma vez todos os campos com problema, cada mensagem junto do seu campo e sem o prefixo entre colchetes. A mensagem de um campo MUST sumir quando o operador digita nele.
- **FR-009**: IF o servidor recusar um campo, THEN a tela MUST mostrar a mensagem junto do campo indicado entre colchetes e MUST manter o que foi digitado.
- **FR-010**: O item gravado MUST aparecer na lista e, se ativo, na relação de itens disponíveis para pedidos, sem recarregar a página. Depois de adicionar, o formulário MUST ser limpo e o foco MUST ir para `Nome do item`.
- **FR-011**: A lista MUST mostrar todos os itens, ativos e inativos, com o nome, o preço no formato `R$ 28,00` e, no inativo, a etiqueta `Inativo`. A ordem MUST ser: ativos primeiro e, em cada grupo, pelo nome em ordem alfabética do português.
- **FR-012**: Com o cardápio sem nenhum item, a lista MUST mostrar `O cardápio está vazio. Cadastre o primeiro item.`.
- **FR-013**: A lista MUST ser lida do servidor sempre que a aba Cardápio é aberta. Durante a leitura MUST aparecer `Carregando o cardápio...`, anunciado a leitor de tela. IF a leitura falhar, THEN a tela MUST mostrar `Não foi possível carregar o cardápio.`, anunciado como alerta, com o botão `Tentar de novo`, e MUST NOT mostrar uma lista antiga.
- **FR-014**: Cada item da lista MUST ter `Editar`. A edição MUST abrir no próprio item, com os campos `Nome` e `Preço` preenchidos, e os botões `Cancelar` e `Salvar`. Só uma edição MUST ficar aberta por vez: abrir outra descarta a anterior sem gravar.
- **FR-015**: Na edição, as regras e as mensagens dos FR-003 a FR-009 MUST valer, e o próprio item MUST NOT contar como nome repetido. Salvar MUST NOT mudar a situação do item. Depois de salvar, a edição MUST fechar, a lista MUST mostrar os valores novos e o foco MUST voltar ao `Editar` do item.
- **FR-016**: Mudar o preço MUST NOT alterar nenhum pedido já emitido. O preço vale para os pedidos registrados depois, porque o preço fica gravado no pedido (Artigo VIII, HU-015).
- **FR-017**: Cada item MUST ter `Inativar`, quando ativo, ou `Reativar`, quando inativo, sem confirmação. Inativar MUST deixar o item inativo e reativar MUST deixá-lo ativo, mesmo que ele já esteja na situação pedida, sem erro nesse caso. Depois da ação, o item vai para a sua posição na ordem da lista e o foco MUST ficar no botão de situação do mesmo item, agora `Reativar` ou `Inativar`.
- **FR-018**: O item inativo MUST continuar na lista do cardápio e MUST NOT aparecer na relação de itens disponíveis para pedidos. Reativado, MUST voltar a ela.
- **FR-019**: O sistema MUST NOT oferecer exclusão de item, nem na tela nem no servidor. Os pedidos antigos MUST continuar com os itens deles, inclusive os inativos.
- **FR-020**: Enquanto uma gravação (cadastro, edição, inativação ou reativação) está em andamento, o botão que a disparou MUST ficar indisponível e novos toques MUST ser ignorados. Ao terminar, com sucesso ou falha, ele volta a ficar disponível.
- **FR-021**: IF o cadastro ou a edição não puder ser gravado por rede ou por erro do servidor que não seja recusa de campo, THEN a tela MUST mostrar `Não foi possível salvar o item. Tente de novo.`, anunciado como alerta, e MUST manter o que foi digitado e a edição aberta. IF a inativação ou a reativação falhar, THEN a tela MUST mostrar `Não foi possível alterar a situação do item.` e MUST manter o item como estava. Os avisos somem na próxima gravação.
- **FR-022**: IF o item não existir, THEN o servidor MUST recusar a alteração, a inativação, a reativação e a consulta do item com `Item do cardápio não encontrado.`. A tela MUST mostrar essa mensagem, fechar a edição e ler a lista de novo.
- **FR-023**: O cardápio MUST ficar guardado no servidor e permanecer ao fechar e reabrir o sistema e ao reiniciar o servidor.
- **FR-024**: O servidor MUST oferecer a relação dos itens ativos, com identificador, nome e preço, para a montagem de pedidos da HU-015, e a relação de todos os itens para a aba Cardápio, que o texto do cardápio da HU-023 também usa, filtrando os ativos na tela. IF o pedido da relação trouxer, no parâmetro que inclui os inativos, valor diferente de `true` ou `false`, THEN o servidor MUST recusar com `[inativos] Informe true ou false.`.
- **FR-025**: As rotas do cardápio MUST exigir sessão de administrador e, sem sessão válida, MUST responder `401` antes de qualquer outra verificação. A autenticação é entregue pela HU-013; as rotas do cardápio entram no teste de rotas protegidas dela.

### O que muda no módulo existente

O módulo `cardapio` da API, com a migration V1, já grava nome, preço e situação, com nome único sem diferenciar maiúsculas de minúsculas e preço maior que zero. Esta especificação mantém isso e muda:

| Hoje | Depois desta especificação |
|---|---|
| Rotas em `/api/itens-cardapio` | Rotas em `/api/v1/itens-cardapio` |
| Nome vazio, nome longo e preço inválido respondem `422` sem dizer o campo | Respondem `400` com `[campo] mensagem` (FR-006) |
| Nome repetido responde `422` com o texto genérico de duplicidade | Responde `400` com `[nome] Já existe um item com esse nome.` |
| Preço como número, sem teto nem limite de casas | Preço como texto, até duas casas e até R$ 99.999,99 (FR-005) |
| Troca de situação que inverte o estado | Inativar e reativar explícitos (FR-017) |
| Identificador do caminho lido como número (texto inválido cai no erro interno) | Identificador lido como texto e recusado com `Item do cardápio não encontrado.` |
| Alteração confere a existência antes do corpo | Corpo primeiro, depois existência, depois nome repetido (FR-007) |
| Sem restrição no banco para o teto do preço nem para o nome vazio | Restrições acrescentadas pela migration V12 |

### Entidades-Chave

- **Item do cardápio**: nome, preço e situação (ativo ou inativo), com o momento do cadastro. Nunca é excluído. É a tabela `item_cardapio` da migration V1.
- **Pedido**: da HU-015. Grava o nome e o preço de cada item no registro, e por isso não muda quando o item é editado ou inativado.

## Critérios de Sucesso (obrigatório)

### Resultados Mensuráveis

- **SC-001**: O operador cadastra um item preenchendo só dois campos e tocando em um botão, e em 100% dos cadastros aceitos o formulário fica limpo e pronto para o próximo item, sem outro toque.
- **SC-002**: 100% das tentativas com nome vazio, nome longo, nome repetido, preço zero, negativo, inválido, com mais de duas casas ou acima do teto são recusadas, com o campo indicado e nada gravado.
- **SC-003**: Em 100% dos casos testados, um item inativo não aparece na montagem de pedidos e volta a aparecer quando reativado.
- **SC-004**: Em 100% dos casos testados, mudar o preço de um item não altera nenhum pedido já emitido.
- **SC-005**: 100% dos itens cadastrados continuam no cardápio depois de fechar e reabrir o sistema.
- **SC-006**: Nenhum item é excluído, em 100% das operações oferecidas.

## Assumptions

- O módulo `cardapio` da API (V1, `ItemCardapioController`, `ItemCardapioService`, `ItemCardapioValidation`, `ItemCardapioRepositoryImpl`) é o ponto de partida e é estendido, não recriado. A tabela, o índice único e a regra de preço maior que zero continuam.
- As HU-001 a HU-013 são implementadas antes desta, na ordem da numeração. Da HU-007 vem a regra de formato do identificador de rota (`IdRotaFormato`), reaproveitada aqui.
- A montagem do pedido, a busca por nome, a gravação do preço no pedido e a recusa de item inativo no registro do pedido são da HU-015. Esta especificação entrega a relação de itens ativos que ela usa. Os critérios que dependem do pedido são conferidos no pedido de merge da HU-015.
- A seção `Cardápio para enviar`, na mesma aba, é da HU-023, e usa a lista de todos os itens que a aba já leu, filtrando os ativos na tela (spec 023).
- A navegação entre as abas do sistema vem das HU-001 e HU-002, e a sessão da HU-013. Esta especificação acrescenta a aba Cardápio a essa navegação.
- Existe um único caixa e um único perfil de administrador.
- O cardápio de produção começa vazio. Os itens de exemplo do protótipo, com preços fictícios, valem só para o protótipo (Artigo VII).
- Controle de estoque, ficha técnica, fotos, categorias, adicionais e combos estão fora do escopo, conforme a HU.
- O protótipo (`Cardapio.jsx`, `App.jsx` e o teste Playwright do cardápio) já tem o formulário, a lista com edição no próprio item, as mensagens, a etiqueta `Inativo`, os botões `Inativar` e `Reativar`, a mensagem de cardápio vazio e a ordem da lista. Divergências registradas, sem alteração do protótipo: o protótipo arredonda o preço com mais de duas casas em vez de recusá-lo, não tem teto de preço, não tem carregamento nem falha, porque os dados são locais, e na edição não apaga a mensagem de erro quando o operador digita. A produção segue esta especificação.
- Os textos fixos da tela são os do protótipo (`Novo item do cardápio`, `Nome do item`, `Preço`, `Adicionar ao cardápio`, `Itens do cardápio`, `Editar`, `Inativar`, `Reativar`, `Inativo`, `Nome`, `Cancelar`, `Salvar`, `O cardápio está vazio. Cadastre o primeiro item.`) e os novos desta especificação (`Carregando o cardápio...`, `Não foi possível carregar o cardápio.`, `Tentar de novo`, `Não foi possível salvar o item. Tente de novo.`, `Não foi possível alterar a situação do item.`).
