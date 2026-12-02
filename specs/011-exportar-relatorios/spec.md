# Especificação da Funcionalidade: Exportar relatórios

**Identificador da funcionalidade**: `011-exportar-relatorios`
**Ramo de trabalho**: `docs/hu-011-exportar-relatorios`
**Criada em**: 2026-12-01
**Status**: Pronta para implementação
**Entrada**: História de usuário HU-011, descrição em linguagem natural
**Fonte**: `docs/HUs/HU-011-exportar-relatorios.md`

## Visão geral

O contador ou o dono pode pedir os números do caixa em planilha ou em papel. Esta funcionalidade entrega duas exportações em CSV e a impressão do relatório. A primeira exportação é a lista dos dias encerrados do período filtrado no histórico, com uma linha por dia e, no fim, uma linha com o total do período. A segunda é o detalhe de um dia encerrado: primeiro o resumo do dia, depois a relação de itens vendidos, quando o dia teve pedidos, e por fim as movimentações, com as estornadas identificadas e com a data e a hora do estorno. O CSV usa ponto e vírgula como separador, vírgula decimal e cabeçalhos com acentuação correta, para abrir direto em planilhas em português do Brasil. A impressão sai em fundo claro, sem botões e sem elementos de navegação.

Os números exportados são os mesmos que a tela mostra: os totais seguem o Artigo VIII da constituição e as movimentações estornadas ficam fora de todos os totais, mas continuam listadas. O arquivo é montado pelo servidor, a partir dos dias encerrados gravados, e a tela só pede o arquivo e o entrega ao operador.

O histórico, o filtro por período e os totais do período são da HU-009. A consulta detalhada de um dia é da HU-010. O fechamento, com o troco que estava na gaveta, o valor esperado, o valor contado e a diferença, é da HU-008. A listagem e o estorno são da HU-007, e a relação de itens vendidos é da HU-018. Esta especificação começa quando o operador está no histórico ou no detalhe de um dia encerrado e termina com o arquivo CSV entregue ou com a impressão aberta.

## Clarifications

### Session 2026-12-01

Decisões tomadas sem o responsável, no modo automático, pela opção recomendada. Os pontos que o protótipo validado já responde seguem o protótipo e não estão aqui. Os demais foram confirmados pelo responsável em 02/12/2026 e estão marcados como decididos, com a alternativa descartada registrada.

- Q: Quem monta o CSV, o servidor ou a tela? → A: O servidor. Ele lê os dias encerrados do período inteiro, sem depender de quantas linhas a tela carregou, e formata os valores decimais exatos. A tela só pede o arquivo e o entrega para download. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: a tela montar o CSV a partir dos dados que já mostra, como faz o protótipo, o que deixaria de fora colunas que a lista do histórico não traz (troco, esperado, contado) e os dias que a tela não carregou.
- Q: Em que ordem saem as movimentações no CSV do detalhe? → A: Da mais recente para a mais antiga, a mesma ordem da listagem da HU-007 e do protótipo. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: ordem cronológica crescente, mais comum em planilha, mas diferente do que o operador vê na tela.
- Q: Como sai o fechamento de um dia que passou da meia-noite? → A: Só a hora, `hh:mm`, como no protótipo, ao lado da data de início do dia, que é a data que o histórico usa. Decidido (confirmado pelo responsável em 01/12/2026). Alternativa descartada: data e hora no campo de fechamento, que deixaria a coluna com dois formatos.
- Q: Como o CSV trata um texto digitado pelo operador que começa com `=`, `+`, `-` ou `@`, que a planilha leria como fórmula? → A: O servidor acrescenta um apóstrofo antes do texto livre (descrição da movimentação e nome do item) que comece com um desses caracteres, com tabulação ou com retorno de linha, para a planilha mostrar o texto sem executá-lo. Valores, datas e nomes fixos não mudam. Decidido (confirmado pelo responsável em 01/12/2026). O CSV do protótipo aplica a mesma proteção. Alternativa descartada: exportar o texto como foi digitado, como o protótipo fazia antes, o que abriria a planilha do contador para fórmulas vindas de um lançamento.
- Q: O que a tela faz quando o arquivo não pode ser obtido? → A: Mostra `Não foi possível exportar o CSV.`, anunciado a leitor de tela, e o botão `Exportar CSV` volta a ficar habilitado para tentar de novo. Nada muda no histórico nem no detalhe. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: tentar de novo sozinha, o que poderia baixar dois arquivos.
- Q: Como aparece a data e a hora do estorno no CSV? → A: `dd/mm/aaaa às hh:mm`, o mesmo formato da listagem da spec 007 (`Estornada em dd/mm/aaaa às hh:mm`), numa coluna própria `Estornada em`, vazia nas movimentações válidas. Decidido (confirmado pelo responsável em 01/12/2026). O CSV do protótipo usa o mesmo formato. Alternativa descartada: `dd/mm/aaaa hh:mm`, que a planilha reconheceria como data, mas que diferiria do texto da tela.
- Q: O que sai na coluna `Situação` de um dia encerrado sem os valores da conferência, vindo de antes da HU-008? → A: `Sem conferência`, igual à etiqueta da tela do histórico (HU-009) e do detalhe (HU-010); troco, esperado, contado e diferença continuam vazios. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: deixar a situação vazia, porque o caso não ocorre em produção pela decisão 4 da HU-008, o que deixaria o arquivo diferente da tela.
- Q: Como fica a linha de total de um período com um único dia? → A: `Total do período (1 dia)`, no singular, e `Total do período (N dias)` nos demais, pelo Artigo IV (português correto). Decidido (confirmado pelo responsável em 01/12/2026). O protótipo escrevia `(1 dias)`; o protótipo foi alinhado por decisão do responsável em 01/12/2026 e escreve `(1 dia)`.

## Cenários de Uso e Testes (obrigatório)

### História 1: Exportar a lista de dias encerrados do período (Prioridade: P1)

Como responsável pelo caixa, quero exportar em CSV a lista dos dias encerrados do período filtrado, com o total do período, para enviar ao contador.

**Por que esta prioridade**: é o relatório que o contador pede com mais frequência e o ponto de partida para conferir qualquer dia.

**Teste independente**: com três dias encerrados de exemplo, filtrar um período que contenha dois deles, exportar o CSV, abri-lo como texto e conferir o separador, a vírgula decimal, os cabeçalhos acentuados, uma linha por dia do período, na ordem do histórico, e a linha de total.

**Critérios de aceite**:

1. **Dado** que estou no histórico com um período filtrado, **quando** escolho exportar CSV, **então** recebo um arquivo com uma linha por dia encerrado do período, do mais recente para o mais antigo, e no fim uma linha com o total do período.
2. **Dado** que estou no histórico sem filtro, **quando** escolho exportar CSV, **então** o arquivo traz todos os dias encerrados, e o total é o de todo o histórico.
3. **Dado** que não há dias encerrados no período, **quando** olho a exportação, **então** a opção de exportar CSV fica indisponível.
4. **Dado** que abro o arquivo numa planilha em português do Brasil, **quando** olho as colunas, **então** cada valor está na sua coluna, os cabeçalhos aparecem com acentuação correta e os valores monetários usam vírgula decimal.
5. **Dado** que um dia teve movimentações estornadas, **quando** olho a linha dele, **então** os totais do dia não incluem as estornadas.
6. **Dado** que o período tem um único dia, **quando** olho a linha de total, **então** ela diz `Total do período (1 dia)`.
7. **Dado** que escolhi exportar, **quando** o arquivo ainda não chegou, **então** o botão fica indisponível, e um novo toque não pede outro arquivo.
8. **Dado** que não foi possível obter o arquivo, **quando** olho a tela, **então** vejo `Não foi possível exportar o CSV.` e posso tentar de novo.

**Entrega**: esta história entra no primeiro pedido de merge, junto da Preparação.

---

### História 2: Exportar o detalhe de um dia (Prioridade: P1)

Como responsável pelo caixa, quero exportar em CSV o detalhe de um dia encerrado, com o resumo, os itens vendidos e as movimentações, para conferir uma diferença fora do sistema.

**Por que esta prioridade**: é como o contador confere a origem de uma sobra ou de uma falta. Usa a mesma formatação da História 1.

**Teste independente**: abrir o detalhe de um dia com vendas, saídas, uma movimentação estornada e pedidos, exportar o CSV e conferir o resumo, os itens vendidos e as movimentações, com a estornada identificada e com a data e a hora do estorno.

**Critérios de aceite**:

1. **Dado** que estou no detalhe de um dia, **quando** escolho exportar CSV, **então** recebo um arquivo com o resumo daquele dia e as suas movimentações.
2. **Dado** que olho o resumo no arquivo, **quando** leio as linhas, **então** vejo, nesta ordem, data, início, fechamento, troco que estava na gaveta, entradas, despesas, sangrias, resultado do dia, valor esperado, valor contado, diferença e situação (sobra, falta, exato ou sem conferência).
3. **Dado** que o dia teve pedidos (depende da HU-018), **quando** olho o arquivo, **então** a relação de itens vendidos aparece entre o resumo e as movimentações, com item, quantidade e valor.
4. **Dado** que o dia não teve pedidos, **quando** olho o arquivo, **então** não há bloco de itens vendidos, e as movimentações vêm logo depois do resumo.
5. **Dado** que o dia tem movimentações estornadas, **quando** exporto, **então** elas aparecem com a identificação de estornada e a data e a hora do estorno.
6. **Dado** que a descrição de uma movimentação tem ponto e vírgula, aspas ou começa com `=`, **quando** abro o arquivo numa planilha, **então** o texto fica inteiro numa única coluna e não é lido como fórmula.
7. **Dado** que escolhi exportar, **quando** o arquivo ainda não chegou ou não pôde ser obtido, **então** vale o mesmo comportamento dos critérios 7 e 8 da História 1.

**Entrega**: esta história entra no segundo pedido de merge. O bloco de itens vendidos é condicionado à HU-018 e entra no pedido de merge dela.

---

### História 3: Imprimir o relatório (Prioridade: P2)

Como responsável pelo caixa, quero imprimir a lista do período e o detalhe de um dia, para conferir no papel.

**Por que esta prioridade**: o papel é pedido com menos frequência que a planilha. Não depende do servidor.

**Teste independente**: no histórico e no detalhe de um dia, escolher imprimir e conferir, na visualização de impressão, o fundo claro, a ausência de botões, de filtros, do cabeçalho e das abas, e as estornadas identificadas por texto.

**Critérios de aceite**:

1. **Dado** que escolho imprimir no histórico, **quando** a impressão é aberta, **então** o relatório traz os totais do período e a lista dos dias, em fundo claro e sem botões.
2. **Dado** que escolho imprimir no detalhe de um dia, **quando** a impressão é aberta, **então** o relatório traz só o detalhe daquele dia, em fundo claro e sem botões.
3. **Dado** que a impressão é aberta, **quando** olho o relatório, **então** não aparecem o cabeçalho do sistema, as abas, os filtros, os atalhos de período nem a coluna de ações.
4. **Dado** que o dia impresso tem movimentações estornadas, **quando** olho o papel, **então** elas aparecem identificadas como estornadas por texto, com a data e a hora do estorno, sem depender de cor.
5. **Dado** que não há dias encerrados no período, **quando** olho o histórico, **então** a opção de imprimir também fica indisponível, como no protótipo.
6. **Dado** que fechei a janela de impressão, **quando** volto à tela, **então** ela continua como estava, com os botões e a navegação.

**Entrega**: esta história entra no terceiro pedido de merge.

---

### Casos de Borda

- Período sem dias encerrados: `Exportar CSV` e `Imprimir` indisponíveis no histórico. Se o arquivo for pedido direto ao servidor, ele devolve só o cabeçalho e a linha `Total do período (0 dias)` com os totais zerados.
- Período com um único dia: `Total do período (1 dia)`.
- Histórico sem filtro: o arquivo traz todos os dias encerrados e o total de todo o histórico, mesmo que a tela não tenha mostrado todas as linhas.
- Dia em andamento: não é exportado. Ele não está no histórico e a tela não oferece exportar o detalhe dele. Se for pedido direto ao servidor, a recusa é `Este dia ainda não foi encerrado.`, a mesma do detalhe da HU-010.
- Dia inexistente ou identificador inválido no detalhe: `Dia não encontrado.`, a mesma mensagem da HU-002.
- Período com data inválida pedido direto ao servidor: recusado com a mensagem da data certa do filtro da HU-009 (`[dataInicial] Informe a data inicial no formato AAAA-MM-DD.` ou `[dataFinal] Informe a data final no formato AAAA-MM-DD.`). Data inicial depois da final: aceita, como no histórico, e o arquivo traz só o cabeçalho e o total zerado. A tela da HU-009 só envia datas válidas.
- Valores negativos (resultado, diferença): `-50,00`, com o sinal de menos e vírgula decimal.
- Valores de milhar: `1234,50`, sem separador de milhar, para a planilha ler o número.
- Dia sem itens vendidos (só vendas lançadas sem pedido): sem bloco de itens vendidos.
- Todos os pedidos do dia cancelados: sem bloco de itens vendidos, porque a relação soma só os pedidos não cancelados.
- Descrição vazia: célula vazia entre aspas.
- Descrição ou nome de item com ponto e vírgula, aspas ou quebra de linha: o texto vai entre aspas, com as aspas internas dobradas, e fica numa única célula.
- Texto livre que começa com `=`, `+`, `-`, `@`, tabulação ou retorno de linha: recebe um apóstrofo antes. Valores monetários negativos não são texto livre e não recebem apóstrofo.
- Movimentação estornada: `Estornada` na coluna `Situação` e a data e a hora do estorno em `Estornada em`. A movimentação válida traz `Válida` e `Estornada em` vazio.
- Estorno feito depois da meia-noite: a data do estorno pode ser posterior à data de início do dia, e sai como foi gravada.
- Dia que passou da meia-noite: data de início do dia e hora de fechamento, como no histórico.
- Dois dias encerrados com a mesma data de início: o nome do arquivo do detalhe é o mesmo, e o navegador decide como salvar o segundo.
- Clique duplo em `Exportar CSV`: um único pedido de arquivo.
- Falha de rede ou erro do servidor ao exportar: `Não foi possível exportar o CSV.`, o botão volta a ficar disponível e nada muda na tela.
- Dia fechado em outra aba durante a exportação da lista: o arquivo traz os dias encerrados no instante da leitura, e o total confere com as linhas do mesmo arquivo.
- Impressão em celular: a mesma visualização de impressão, usando a impressão do próprio navegador.
- Impressão cancelada na janela do navegador: a tela volta como estava.
- Dia encerrado antes de existir a conferência da HU-008: troco, esperado, contado e diferença saem vazios, e a situação sai `Sem conferência`, o mesmo texto da etiqueta do histórico da HU-009 e do detalhe da HU-010. Nenhum dia da produção chega nesse estado, porque a HU-008 é entregue antes desta.

## Requisitos (obrigatório)

### Requisitos Funcionais

- **FR-001**: O histórico MUST oferecer `Exportar CSV` da lista de dias encerrados do período filtrado, ou de todo o histórico quando não há filtro, com o mesmo período, pela data de início do dia, que a HU-009 usa na lista e nos totais.
- **FR-002**: O CSV da lista MUST ter uma linha de cabeçalho e uma linha por dia encerrado do período, do mais recente para o mais antigo, como a lista da HU-009, com as colunas `Data`, `Início`, `Fechamento`, `Troco que estava na gaveta`, `Entradas`, `Despesas`, `Sangrias`, `Resultado do dia`, `Esperado em gaveta`, `Contado em gaveta`, `Diferença` e `Situação`, nessa ordem.
- **FR-003**: O CSV da lista MUST terminar com uma linha de total: `Total do período (N dias)`, ou `Total do período (1 dia)` quando N é 1, na coluna `Data`, a soma de entradas, despesas, sangrias e resultado do dia nas colunas deles, e as demais colunas vazias. Os totais MUST ser iguais aos totais do período mostrados pela HU-009.
- **FR-004**: A opção `Exportar CSV` do histórico MUST ficar indisponível quando o período não tem dias encerrados.
- **FR-005**: O detalhe de um dia encerrado MUST oferecer `Exportar CSV` do detalhe daquele dia.
- **FR-006**: O CSV do detalhe MUST trazer, nesta ordem: o bloco do resumo do dia, o bloco de itens vendidos quando o dia teve pedidos não cancelados, e o bloco das movimentações, separados por uma linha vazia.
- **FR-007**: O bloco do resumo MUST começar pela linha `Resumo do dia` e trazer uma linha por campo, com o nome na primeira coluna e o valor na segunda: `Data`, `Início`, `Fechamento`, `Troco que estava na gaveta`, `Entradas`, `Despesas`, `Sangrias`, `Resultado do dia`, `Esperado em gaveta`, `Contado em gaveta`, `Diferença` e `Situação`, nessa ordem.
- **FR-008**: O bloco de itens vendidos MUST começar pela linha `Itens vendidos`, seguida do cabeçalho `Item`, `Quantidade` e `Valor` e de uma linha por item, com a relação da HU-018: soma por nome do item gravado no pedido, só dos pedidos não cancelados, da maior quantidade para a menor e, na mesma quantidade, pelo nome em ordem alfabética.
- **FR-009**: O bloco das movimentações MUST ter o cabeçalho `Horário`, `Tipo`, `Descrição`, `Canal ou categoria`, `Pagamento ou origem`, `Valor`, `Situação` e `Estornada em`, e uma linha por movimentação do dia, inclusive as estornadas, da mais recente para a mais antiga, como a listagem da HU-007. `Tipo` é `Venda` ou `Saída`; `Canal ou categoria` e `Pagamento ou origem` usam os nomes mostrados das HU-003 e HU-005; `Valor` é o valor da movimentação, sem sinal; `Situação` é `Válida` ou `Estornada`; `Estornada em` traz a data e a hora do estorno em `dd/mm/aaaa às hh:mm`, como a listagem da HU-007, vazia na movimentação válida.
- **FR-010**: O CSV MUST usar ponto e vírgula como separador de colunas, codificação UTF-8 com marca de ordem de bytes no início, para a planilha reconhecer a acentuação, e fim de linha `CRLF`.
- **FR-011**: Valores monetários MUST sair com duas casas, vírgula decimal, sem separador de milhar e com o sinal de menos quando negativos, como `1234,50` e `-50,00`. Datas MUST sair como `dd/mm/aaaa` e horas como `hh:mm`, no fuso do restaurante.
- **FR-012**: `Situação` do dia MUST ser `Sobra` quando a diferença é positiva, `Falta` quando é negativa e `Exato` quando é zero, pela regra da quebra de caixa do Artigo VIII. IF o dia não tiver os valores da conferência, THEN a `Situação` MUST ser `Sem conferência`, como na tela das HU-009 e HU-010, e o troco, o esperado, o contado e a diferença MUST sair vazios.
- **FR-013**: Os textos livres (descrição da movimentação e nome do item) MUST sair entre aspas, com as aspas internas dobradas, e, quando começarem com `=`, `+`, `-`, `@`, tabulação ou retorno de linha, MUST receber um apóstrofo antes do texto. Nomes fixos, datas, horas e valores MUST NOT receber aspas nem apóstrofo.
- **FR-014**: Os totais do CSV MUST seguir o Artigo VIII e MUST excluir as movimentações estornadas. Os valores de cada dia MUST ser iguais aos que a HU-009 mostra na lista e a HU-010 mostra no detalhe, e os de entradas, despesas, sangrias e resultado MUST ser iguais aos do `GET /api/v1/dias/encerrados` da HU-002 e do resumo da HU-006 para o mesmo dia.
- **FR-015**: O nome do arquivo MUST ser `caixas-bendito-fogao.csv` na lista e `caixa-dd-mm-aaaa.csv` no detalhe, com a data de início do dia, como no protótipo.
- **FR-016**: O servidor MUST montar os dois arquivos a partir dos dias encerrados gravados, numa leitura somente de leitura em que todos os valores de um arquivo vêm do mesmo instante, e MUST NOT criar, encerrar nem alterar dia, lançamento ou pedido.
- **FR-017**: O período da lista MUST ser informado pela data inicial e pela data final, ambas opcionais, no formato `AAAA-MM-DD`, comparadas com a data de início do dia, inclusive nas duas pontas. IF uma data for inválida, THEN o servidor MUST recusar com a mensagem da data certa do filtro da HU-009 e MUST NOT devolver arquivo. A data inicial posterior à final MUST ser tratada como no histórico da HU-009: aceita, sem dias.
- **FR-018**: O detalhe MUST ser exportado só para dia encerrado. O servidor MUST conferir nesta ordem: IF o identificador do dia não for texto de dígitos ASCII dentro do alcance do identificador, ou o dia não existir, THEN MUST recusar com `Dia não encontrado.`, a mesma da HU-002, com `017` aceito e igual a `17`; IF o dia estiver em andamento, THEN MUST recusar com `Este dia ainda não foi encerrado.`, a mesma do detalhe da HU-010.
- **FR-019**: Enquanto um pedido de arquivo está em andamento, o `Exportar CSV` que o fez MUST ficar indisponível e novos toques MUST ser ignorados. Ao terminar, com sucesso ou falha, o botão volta a ficar disponível, salvo a regra do FR-004.
- **FR-020**: IF o arquivo não puder ser obtido, por rede ou por resposta de erro do servidor, THEN a tela MUST mostrar `Não foi possível exportar o CSV.`, anunciado a leitor de tela sem mover o foco, MUST NOT entregar arquivo parcial e MUST NOT mudar o histórico nem o detalhe. O aviso some no próximo pedido de arquivo.
- **FR-021**: O histórico e o detalhe MUST oferecer `Imprimir`, que abre a impressão do navegador. No histórico, a impressão traz o título da seção de totais, os totais do período e a lista dos dias exibida. No detalhe, traz só o detalhe do dia. O `Imprimir` do histórico MUST ficar indisponível quando o período não tem dias encerrados.
- **FR-022**: A impressão MUST sair em fundo branco e texto escuro e MUST NOT mostrar botões, o cabeçalho do sistema, as abas, os filtros, os atalhos de período nem a coluna de ações da lista.
- **FR-023**: Na impressão do detalhe, as movimentações estornadas MUST aparecer identificadas por texto, com a data e a hora do estorno como a HU-010 as mostra, sem depender de cor.
- **FR-024**: Depois que a janela de impressão é fechada, com impressão ou cancelada, a tela MUST voltar como estava.
- **FR-025**: As duas exportações MUST exigir sessão de administrador. A autenticação e o teste dessa exigência são entregues pela HU-013.

### Entidades-Chave

- **Exportação da lista**: arquivo CSV com os dias encerrados de um período e a linha de total. Não é armazenado: é montado a cada pedido.
- **Exportação do detalhe**: arquivo CSV com o resumo, os itens vendidos e as movimentações de um dia encerrado. Não é armazenado.
- **Dia encerrado**: o dia de caixa da HU-002, com o fechamento da HU-008 (troco que estava na gaveta, valor esperado, valor contado e diferença) e o momento do encerramento.
- **Movimentação**: a venda ou a saída do dia, das HU-003 e HU-005, com a data e a hora do estorno da HU-007.
- **Item vendido**: a soma por item dos pedidos não cancelados do dia, da HU-018.

## Critérios de Sucesso (obrigatório)

### Resultados Mensuráveis

- **SC-001**: Em 100% dos períodos testados, o CSV da lista traz exatamente os dias encerrados do período, um por linha, e a linha de total é igual aos totais do período mostrados no histórico.
- **SC-002**: Em 100% dos dias testados, os valores do CSV do detalhe são iguais aos que a consulta detalhada mostra.
- **SC-003**: 100% dos arquivos abrem numa planilha em português do Brasil com cada valor na sua coluna, acentuação correta e valores reconhecidos como números.
- **SC-004**: 100% das movimentações estornadas aparecem no CSV e na impressão identificadas como estornadas, com a data e a hora do estorno, e em 0% dos totais.
- **SC-005**: Em 100% das impressões, não aparece nenhum botão, filtro, aba ou cabeçalho do sistema, e o fundo é claro.
- **SC-006**: Nenhum texto digitado pelo operador é lido como fórmula pela planilha, em 100% dos casos testados.
- **SC-007**: Exportar e imprimir não alteram nenhum dia, lançamento ou pedido em 100% dos casos.

## Assumptions

- O histórico, o filtro por período pela data de início do dia, os atalhos, os totais do período e a mensagem de período sem dias são da HU-009. O `Exportar CSV` e o `Imprimir` do histórico ficam na tela dela e usam o período que ela mostra.
- A consulta detalhada, com o resumo, os itens vendidos, a lista de pedidos e as movimentações do dia encerrado, é da HU-010. O `Exportar CSV` e o `Imprimir` do detalhe ficam na tela dela. A lista de pedidos aparece na impressão do detalhe, porque faz parte da tela, mas não entra no CSV, que a HU-011 define com o resumo, os itens vendidos e as movimentações.
- O troco que estava na gaveta, o valor esperado, o valor contado, a diferença e o momento do fechamento são gravados pela HU-008 e pela HU-002. Esta história só os lê.
- A data e a hora do estorno (`estornadoEm`) e o momento do registro (`registradoEm`) de cada movimentação são da HU-007, que também define a ordem da listagem.
- A relação de itens vendidos é da HU-018, sobre os pedidos da HU-015 e os cancelamentos da HU-017. Até ela ser entregue, nenhum dia tem itens vendidos e o bloco não aparece. As tarefas do bloco são condicionadas a ela e entram no pedido de merge dela.
- As HUs 007 a 010 são implementadas antes desta, na ordem da numeração. Os nomes técnicos que elas ainda vão definir (serviços de leitura do histórico e do detalhe, colunas do fechamento) seguem as specs delas, e esta especificação se ajusta a eles sem mudar comportamento.
- O envio automático por e-mail e o PDF gerado pelo sistema estão fora do escopo, conforme a HU. Salvar a impressão como PDF pelo próprio navegador não é função do sistema.
- Existe um único caixa e um único perfil de administrador. A autenticação é da HU-013.
- Data e hora usam o fuso do restaurante configurado no servidor, e não o relógio do dispositivo do operador.
- O protótipo (`Historico.jsx`, `Detalhe.jsx` e `utils.js`) já traz os dois CSV, com as mesmas colunas, nomes de arquivo, marca de ordem de bytes e separador, e a impressão por modo (`lista` e `detalhe`), com o fundo claro e sem botões. Por decisão do responsável em 01/12/2026, o protótipo foi alinhado: escreve `(1 dia)` no total de um único dia, protege contra fórmula o texto livre que começa com `=`, `+`, `-`, `@`, tabulação ou retorno de linha e escreve o estorno como `dd/mm/aaaa às hh:mm`, com teste Playwright. Divergência que resta, de arquitetura: o protótipo monta o CSV na tela. A produção segue esta especificação.
- Os textos fixos da tela são: `Exportar CSV`, `Imprimir` e `Não foi possível exportar o CSV.`. O servidor não cria mensagem fixa nova: as recusas de data são as do filtro da HU-009 (`[dataInicial] Informe a data inicial no formato AAAA-MM-DD.` e `[dataFinal] Informe a data final no formato AAAA-MM-DD.`) e a do dia em andamento é a do detalhe da HU-010 (`Este dia ainda não foi encerrado.`).
