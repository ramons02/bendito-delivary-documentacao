# Especificação da Funcionalidade: Itens vendidos

**Identificador da funcionalidade**: `018-itens-vendidos`
**Ramo de trabalho**: `docs/hu-018-itens-vendidos`
**Criada em**: 2026-12-01
**Status**: Pronta para implementação
**Entrada**: História de usuário HU-018, descrição em linguagem natural
**Fonte**: `docs/HUs/HU-018-itens-vendidos.md`

## Visão geral

No fim do dia, o responsável quer saber o que foi vendido, por exemplo quantas marmitas grandes saíram, sem somar pedido por pedido. Esta funcionalidade entrega a relação de itens vendidos de um dia: para cada item, a quantidade e o valor somados dos pedidos do dia que não foram cancelados, agrupados pelo nome gravado no pedido, da maior quantidade para a menor, com uma linha final `Total de itens`. Vendas lançadas sem pedido não têm itens e não entram.

A relação aparece em três lugares:

1. Na aba `Pedidos`, na seção `Itens vendidos hoje`, com a relação do dia em andamento, atualizada a cada pedido registrado ou cancelado, sem recarregar a página.
2. No detalhe de um dia encerrado (HU-010), na seção `Itens vendidos`.
3. No CSV do detalhe de um dia encerrado (HU-011), no bloco `Itens vendidos`, logo depois do resumo do dia.

O detalhe do dia e a exportação já foram especificados nas specs 010 e 011 com a relação vazia e com as tarefas que a preenchem condicionadas a esta história. Esta especificação fixa a leitura da relação, que as duas usam, e executa por referência essas tarefas condicionadas, nos pedidos de merge desta história, sem duplicá-las. As specs 010 e 011 continuam donas delas.

O pedido, os itens com nome e preço gravados e a venda ligada são da HU-015. O cancelamento do pedido é o estorno da venda ligada (Artigo VIII): pela lista de pedidos da HU-017 ou pela listagem de movimentações da HU-007. Esta especificação começa quando a tela ou outra leitura pede a relação de um dia e termina com a relação mostrada ou exportada.

## Clarifications

### Session 2026-12-01

Decisões tomadas sem o responsável, no modo automático, pela opção recomendada. Os pontos que o protótipo validado já responde seguem o protótipo e não estão aqui. Os demais foram confirmados pelo responsável em 02/12/2026 e estão marcados como decididos, com a alternativa descartada registrada.

- Q: Como desempatar dois itens com a mesma quantidade? → A: Pelo nome, em ordem alfabética do português, sem diferenciar maiúsculas de minúsculas nem acentos na comparação. É o que o protótipo validado faz e o que as specs 010 e 011 já escreveram. Segue o protótipo.
- Q: O agrupamento pelo nome gravado diferencia maiúsculas de minúsculas? → A: Sim, o agrupamento é pelo texto exato gravado no pedido. O cardápio (HU-014) não aceita dois itens com o mesmo nome sem diferenciar maiúsculas, então dois textos diferentes só aparecem quando o item foi renomeado entre um pedido e outro, e nesse caso a relação mostra as duas linhas, como a HU manda ("agrupados pelo nome gravado no pedido"). Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: juntar nomes que só diferem em maiúsculas, que esconderia a troca de nome feita no cardápio.
- Q: Como a seção da aba `Pedidos` fica atualizada sem recarregar a página? → A: A seção pede a relação ao servidor quando a aba é exibida, depois de cada pedido registrado com sucesso na aba e depois de cada cancelamento confirmado na lista de pedidos da aba. O estorno feito na aba de vendas do dia aparece quando o atendente volta à aba `Pedidos`, que pede a relação de novo. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: pedir a relação de tempos em tempos, que geraria tráfego sem mudança e não atende a outra aba aberta de forma melhor.
- Q: O que a seção mostra enquanto carrega e quando falha? → A: No primeiro carregamento da aba, `Carregando os itens vendidos.` anunciado a leitor de tela, sem tabela e sem zeros. Numa recarga depois de um pedido, a tabela anterior continua visível até a resposta chegar. Na falha, a tabela some e aparece `Não foi possível carregar os itens vendidos.` com `Tentar de novo`, porque uma relação antiga depois de um pedido novo enganaria a conferência. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: manter a relação antiga com um aviso, que deixaria números errados na tela.
- Q: A linha `Total de itens` é somada pela tela? → A: Não. A quantidade e o valor totais vêm prontos do servidor, junto da relação, e a tela só formata. Assim a tabela do detalhe do dia (HU-010) reaproveita o mesmo componente com o total que já recebe. Segue a lição da HU-010 e a constituição (valores do servidor).

## Cenários de Uso e Testes (obrigatório)

### História 1: Ver os itens vendidos do dia em andamento (Prioridade: P1)

Como responsável pelo caixa, quero ver na aba `Pedidos` a relação dos itens vendidos hoje, com a quantidade e o valor de cada um, para saber o que mais saiu sem somar pedido por pedido.

**Por que esta prioridade**: é o objetivo da história e a parte usada durante o expediente.

**Teste independente**: com dois pedidos registrados no dia, um com 2 marmitas grandes e 1 suco e outro com 1 marmita grande, e uma venda lançada sem pedido, abrir a aba `Pedidos` e conferir `Marmita grande` 3 e `R$ 84,00`, `Suco natural` 1 e `R$ 8,00`, nessa ordem, e `Total de itens` 4 e `R$ 92,00`, sem a venda avulsa.

**Critérios de aceite**:

1. **Dado** que há pedidos no dia, **quando** olho a relação de itens vendidos, **então** vejo cada item com a quantidade e o valor somados.
2. **Dado** que há itens com quantidades diferentes, **quando** olho a relação, **então** eles aparecem da maior quantidade para a menor e, na mesma quantidade, pelo nome em ordem alfabética.
3. **Dado** que o dia tem vendas lançadas sem pedido, **quando** olho a relação, **então** elas não aparecem nela.
4. **Dado** que não há pedidos no dia, **quando** olho a relação, **então** vejo `Ainda não há itens vendidos.`.
5. **Dado** que o mesmo item foi vendido com preços diferentes no dia, porque o preço mudou no cardápio entre um pedido e outro, **quando** olho a relação, **então** ele aparece numa só linha, com o valor somado pelos preços gravados em cada pedido.

---

### História 2: Relação atualizada a cada pedido registrado ou cancelado (Prioridade: P1)

Como responsável pelo caixa, quero que a relação acompanhe os pedidos que registro e cancelo, para não precisar recarregar a página.

**Por que esta prioridade**: sem a atualização, a relação mostraria números errados no meio do expediente.

**Teste independente**: registrar um pedido na aba `Pedidos` e conferir a relação atualizada sem recarregar; cancelar um pedido pela lista do dia e conferir que os itens dele saem; estornar a venda de outro pedido pela aba de vendas, voltar à aba `Pedidos` e conferir a relação sem os itens dele.

**Critérios de aceite**:

1. **Dado** que registro um pedido, **quando** confirmo, **então** a relação é atualizada sem recarregar a página.
2. **Dado** que cancelo um pedido, **quando** confirmo, **então** os itens dele saem da relação.
3. **Dado** que estornei a venda de um pedido pela listagem de movimentações, **quando** volto à aba `Pedidos`, **então** os itens dele não estão na relação.
4. **Dado** que todos os pedidos do dia foram cancelados, **quando** olho a relação, **então** vejo `Ainda não há itens vendidos.`.
5. **Dado** que a relação não pôde ser carregada, **quando** olho a seção, **então** vejo `Não foi possível carregar os itens vendidos.` e posso tentar de novo.

---

### História 3: Ver os itens vendidos de um dia encerrado, no detalhe e no CSV (Prioridade: P2)

Como responsável pelo caixa, quero ver no detalhe de um dia encerrado e no CSV dele a relação de itens vendidos naquele dia, para conferir depois do fechamento o que saiu.

**Por que esta prioridade**: complementa a conferência posterior. Depende do detalhe (HU-010) e da exportação (HU-011), que já reservaram o lugar da relação.

**Teste independente**: com um dia encerrado que teve três pedidos, um deles cancelado, abrir o detalhe e conferir a seção `Itens vendidos` sem os itens do cancelado; exportar o CSV do detalhe e conferir o bloco `Itens vendidos` entre o resumo e as movimentações, com os mesmos itens, quantidades e valores.

**Critérios de aceite**:

1. **Dado** que abro o detalhe de um dia encerrado que teve pedidos, **quando** olho a relação, **então** vejo os itens vendidos naquele dia.
2. **Dado** que exporto o CSV do detalhe de um dia com pedidos, **quando** abro o arquivo, **então** a relação de itens vendidos está logo depois do resumo do dia.
3. **Dado** que todos os pedidos do dia encerrado foram cancelados, **quando** abro o detalhe, **então** a seção `Itens vendidos` mostra `Ainda não há itens vendidos.` e o CSV não tem o bloco de itens vendidos.
4. **Dado** que o dia encerrado não teve pedidos, **quando** abro o detalhe ou o CSV, **então** não há seção nem bloco de itens vendidos.
5. **Dado** que o preço ou o nome de um item mudou no cardápio depois do fechamento, **quando** abro o detalhe do dia encerrado, **então** a relação continua com o nome e os valores gravados nos pedidos daquele dia.

---

### Casos de Borda

- Venda lançada sem pedido: não tem itens e nunca entra na relação.
- Pedido cancelado, pela lista de pedidos ou pelo estorno da venda ligada na listagem de movimentações: os itens dele saem da relação.
- Item renomeado no cardápio entre dois pedidos do dia: a relação mostra duas linhas, uma com cada nome gravado.
- Mesmo item com preços diferentes no dia: uma linha, com o valor somado pelos preços gravados em cada pedido.
- Item inativado depois de vendido: continua na relação com o nome gravado.
- Dois itens com a mesma quantidade: ordem alfabética do nome, sem diferenciar maiúsculas de minúsculas nem acentos, como `Água` antes de `Suco`.
- Todos os pedidos cancelados: relação vazia, com `Ainda não há itens vendidos.` na aba e no detalhe, e sem bloco no CSV.
- Dia em andamento que começou em data anterior à de hoje: a seção mostra a relação do dia em andamento, que vale até o fechamento (Artigo VIII). O título continua `Itens vendidos hoje`, como no protótipo.
- Caixa fechado em outra aba enquanto a aba `Pedidos` estava aberta: a seção continua mostrando a relação do dia exibido até a aba ser mostrada de novo ou o próximo registro ser recusado por dia encerrado (HU-015); nos dois casos a aba passa ao dia em andamento atual e a seção pede a relação dele, vazia.
- Respostas fora de ordem, como duas recargas seguidas depois de dois pedidos rápidos: só a resposta do pedido de relação mais recente é aplicada.
- Falha de rede ou erro inesperado ao carregar: a tabela some e aparece `Não foi possível carregar os itens vendidos.` com `Tentar de novo`, desabilitado enquanto o novo pedido está em andamento.
- Falha ao carregar a relação não bloqueia o registro de pedidos: o formulário da HU-015 continua funcionando.
- Nome de item com ponto e vírgula, aspas ou começando por `=`: no CSV, a proteção de texto livre da HU-011.

## Requisitos (obrigatório)

### Requisitos Funcionais

- **FR-001**: A relação de itens vendidos de um dia MUST somar, por item, a quantidade e o valor (preço gravado vezes quantidade) dos itens dos pedidos daquele dia cuja venda ligada não está estornada, como manda o Artigo VIII.
- **FR-002**: Os itens MUST ser agrupados pelo texto exato do nome gravado no pedido (HU-015), e não pelo item do cardápio.
- **FR-003**: A relação MUST vir da maior quantidade para a menor e, na mesma quantidade, pelo nome em ordem alfabética do português, sem diferenciar maiúsculas de minúsculas nem acentos; persistindo o empate, pela ordem dos códigos do texto.
- **FR-004**: Vendas lançadas sem pedido MUST NOT entrar na relação.
- **FR-005**: A relação MUST trazer também o total: a soma das quantidades e a soma dos valores da relação, calculadas pelo servidor na mesma leitura. O valor total MUST ser igual à soma dos totais dos pedidos não cancelados do dia.
- **FR-006**: A relação MUST poder ser lida para qualquer dia existente, em andamento ou encerrado, sem alterar nada. O dia inexistente ou com identificador inválido MUST ser recusado com a mensagem de dia não encontrado da HU-002. A leitura MUST exigir sessão de administrador e, sem sessão válida, responder `401` antes de qualquer outra verificação (HU-013).
- **FR-007**: A aba `Pedidos` MUST mostrar, depois da lista de pedidos do dia, a seção `Itens vendidos hoje` com a relação do dia exibido na aba: a tabela `Item`, `Quantidade` e `Valor`, uma linha por item, e a linha `Total de itens` com a quantidade e o valor totais recebidos, sem somar na tela.
- **FR-008**: WHEN a relação é vazia, a seção MUST mostrar `Ainda não há itens vendidos.` no lugar da tabela.
- **FR-009**: A seção MUST pedir a relação quando a aba `Pedidos` é exibida, quando o dia exibido na aba muda, depois de cada pedido registrado com sucesso e depois de cada cancelamento confirmado na lista de pedidos da aba. Só a resposta do pedido de relação mais recente MUST ser aplicada.
- **FR-010**: No primeiro carregamento da aba, a seção MUST mostrar `Carregando os itens vendidos.` anunciado a leitor de tela, sem tabela e sem zeros. Numa recarga, a tabela anterior MUST continuar visível até a resposta chegar.
- **FR-011**: IF a leitura da relação falhar, THEN a seção MUST esconder a tabela, mostrar `Não foi possível carregar os itens vendidos.` anunciado a leitor de tela, sem mover o foco, com `Tentar de novo`, que pede a relação outra vez e fica desabilitado enquanto pede. A falha MUST NOT impedir o registro de pedidos.
- **FR-012**: O detalhe de um dia encerrado (HU-010) MUST mostrar a relação daquele dia na seção `Itens vendidos`, com a mesma tabela e a linha `Total de itens`, lida na mesma transação do restante do detalhe, nas condições já definidas pela spec 010 (seção só quando o dia teve pedidos e `Ainda não há itens vendidos.` quando todos foram cancelados).
- **FR-013**: O CSV do detalhe de um dia encerrado (HU-011) MUST trazer a relação daquele dia no bloco `Itens vendidos`, entre o resumo e as movimentações, só quando a relação não é vazia, no formato já definido pela spec 011.
- **FR-014**: A relação mostrada na aba, no detalhe e no CSV de um mesmo dia MUST ser a mesma: mesmos itens, na mesma ordem, com as mesmas quantidades e valores.
- **FR-015**: Os valores MUST aparecer na tela como `R$ 56,00` e as quantidades como número inteiro, só formatando o que o servidor enviou.

### Entidades-Chave

- **Item vendido**: uma linha da relação de um dia. Tem o nome gravado no pedido, a quantidade somada e o valor somado dos pedidos não cancelados. Não é armazenado: é calculado a cada leitura.
- **Relação de itens vendidos**: a lista dos itens vendidos de um dia, ordenada, com o total de quantidade e de valor.
- **Pedido e item do pedido**: os da HU-015, com o nome e o preço gravados no registro.
- **Venda ligada**: a venda do pedido (HU-015). Estornada, ela marca o pedido como cancelado (Artigo VIII, HU-017 e HU-007).

## Critérios de Sucesso (obrigatório)

### Resultados Mensuráveis

- **SC-001**: O responsável sabe quantas unidades de cada item saíram no dia sem somar nenhum pedido à mão, em 100% dos dias com pedidos.
- **SC-002**: Em 100% dos dias, o valor total da relação é igual à soma dos totais dos pedidos não cancelados, e nenhum item de pedido cancelado nem nenhuma venda sem pedido aparece na relação.
- **SC-003**: Depois de registrar ou cancelar um pedido na aba `Pedidos`, a relação mostrada reflete a mudança sem recarregar a página em 100% dos casos.
- **SC-004**: Para um mesmo dia encerrado, a relação da aba (quando era o dia em andamento), a do detalhe e a do CSV são idênticas em itens, ordem, quantidades e valores.
- **SC-005**: Mudar o nome ou o preço de um item no cardápio altera 0 linhas da relação de dias já encerrados.

## Assumptions

- O pedido, o item do pedido com o nome e o preço gravados e a venda ligada por `lancamento_id` são da HU-015 (migration V13). O cancelado é o estorno da venda ligada, como as specs 015 e 007 definem; a HU-017 entrega o botão de cancelar na lista de pedidos do dia.
- A aba `Pedidos`, a leitura do dia atual e o momento do registro com sucesso são da HU-015. A lista `Pedidos de hoje` e o cancelamento na aba são da HU-017. Esta história acrescenta a seção `Itens vendidos hoje` depois dessa lista, como no protótipo validado.
- O detalhe do dia encerrado, com a seção de itens vendidos e a de pedidos, é da HU-010. A exportação, com o bloco de itens vendidos, é da HU-011. As tarefas delas condicionadas a esta história são executadas nos pedidos de merge desta, por referência.
- A HU diz que a relação fica "no resumo" do CSV. A spec 011 e o protótipo validado põem o bloco `Itens vendidos` logo depois do bloco do resumo do dia, antes das movimentações, e esta spec segue esse lugar.
- A relação de período (vários dias), o ranking entre dias e o custo ou lucro por item estão fora do escopo da HU-018 e da constituição.
- Data e hora usam o fuso do restaurante configurado no servidor. Existe um único caixa, um único restaurante e um único perfil, o de administrador.
- O protótipo validado traz a seção em `prototipo/src/componentes/Pedidos.jsx` (`Itens vendidos hoje`) e no `Detalhe.jsx` (`Itens vendidos`), com o componente `ItensVendidos.jsx` e a função `itensVendidos` de `utils.js`. A spec segue os textos dele. As diferenças estão no plano: o carregamento, a falha e o total vindo do servidor, que o protótipo não tem por não ter servidor.
