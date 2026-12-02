# Especificação da Funcionalidade: Fechar o caixa do dia com conferência cega

**Identificador da funcionalidade**: `008-fechar-caixa-do-dia`
**Ramo de trabalho**: `docs/hu-008-fechar-caixa-do-dia`
**Criada em**: 2026-12-01
**Status**: Pronta para implementação
**Entrada**: História de usuário HU-008, descrição em linguagem natural
**Fonte**: `docs/HUs/HU-008-fechar-caixa-do-dia.md`

## Visão geral

No fim do dia, o dinheiro da gaveta é contado e comparado com o que o sistema espera. Esta funcionalidade entrega o fechamento do caixa com conferência cega: o responsável informa primeiro o valor contado na gaveta e, se quiser, o troco que já estava na gaveta antes das vendas; só depois o sistema revela o valor esperado em gaveta e a diferença, identificada como sobra, falta ou batimento exato. O responsável pode recontar ou cancelar antes de confirmar. Ao confirmar, os valores da conferência ficam gravados com o dia, que vai para o histórico, e um novo dia começa vazio.

O valor esperado em gaveta segue o Artigo VIII da constituição: é o dinheiro em gaveta do dia (vendas em dinheiro menos as saídas da gaveta, como no resumo da HU-006) mais o troco que já estava na gaveta, que vale zero quando não é informado. A diferença é o valor contado menos o valor esperado.

A transição do dia (encerrar, criar o novo dia vazio, recusar escrita no dia encerrado, recusar dia sem movimentações) é da HU-002, e esta especificação a estende sem duplicá-la: o pedido de encerramento passa a levar os valores da conferência, e uma nova leitura, a conferência, calcula o esperado sem gravar nada. O painel do dia é da HU-006, o estorno é da HU-007, e o histórico, o detalhe e a exportação do dia encerrado são das HUs 009, 010 e 011.

## Clarifications

### Session 2026-12-01

Decisões tomadas no modo automático, com a opção recomendada. As quatro foram confirmadas pelo responsável em 01/12/2026; cada uma mantém registrada a alternativa descartada.

- Q: Quem calcula o valor esperado e a diferença, e como a conferência continua cega? → A: O servidor calcula, em uma leitura própria (a conferência) que só aceita o pedido quando o valor contado vem junto, e que não grava nada. A tela não soma valores, como na HU-006. Alternativa descartada: a tela somar o dinheiro em gaveta do resumo ao troco informado, o que duplicaria a regra financeira fora do servidor.
- Q: O painel do dia continua mostrando o dinheiro em gaveta, se a conferência é cega? → A (Decidido (confirmado pelo responsável em 01/12/2026)): Sim. A conferência cega vale para o valor esperado na janela de fechamento, que cobre o painel enquanto está aberta, exatamente como no protótipo validado. Alternativa descartada: esconder o dinheiro em gaveta do painel, o que mudaria o protótipo validado e a HU-006.
- Q: O que acontece se um lançamento ou um estorno entrar no dia, por outra aba, depois da conferência e antes da confirmação? → A (Decidido (confirmado pelo responsável em 01/12/2026)): A confirmação leva o valor esperado que foi mostrado. Se o servidor recalcular outro valor, recusa com a mensagem `Os lançamentos do dia mudaram depois da conferência. Confira o caixa de novo.`, nada é gravado e a janela volta à contagem com os valores digitados mantidos. Alternativa descartada: gravar o esperado recalculado sem avisar, o que gravaria uma diferença que o responsável nunca viu.
- Q: Qual o valor máximo aceito para o valor contado e para o troco que estava na gaveta? → A (Decidido (confirmado pelo responsável em 01/12/2026)): R$ 999.999,99 para os dois. Alternativa descartada: o teto de R$ 99.999,99 da venda, que poderia impedir o fechamento de um dia com muito dinheiro na gaveta.
- Q: Como ficam os dias encerrados antes desta entrega, sem os valores da conferência? → A (Decidido (confirmado pelo responsável em 01/12/2026)): Eles só existem se a HU-002 chegar a um ambiente antes desta história. A recomendação é publicar a HU-002 e a HU-008 juntas em produção, para todo dia encerrado em produção ter conferência. Em homologação, esses dias ficam com os quatro valores vazios, e a forma de exibi-los é das HUs 009, 010 e 011, que mostram `Sem conferência`. Alternativa descartada: preencher esses dias com valores inventados na migration.

## Cenários de Uso e Testes (obrigatório)

### História 1: Conferir às cegas e encerrar o caixa (Prioridade: P1)

Como responsável pelo caixa, quero informar o valor contado na gaveta e só depois ver o valor esperado e a diferença, para identificar sobra, falta ou batimento exato e encerrar o dia.

**Por que esta prioridade**: é o núcleo da história. Sem a conferência e o encerramento com os valores gravados, o dia não fecha e o histórico fica sem a quebra de caixa.

**Teste independente**: com um dia que tenha vendas em dinheiro e saídas da gaveta, abrir o fechamento, conferir que o esperado não aparece, informar o contado e o troco, conferir o resultado contra a conta feita à mão, confirmar e conferir que o dia encerrado tem os valores gravados e que um novo dia vazio está em andamento.

**Critérios de aceite**:

1. **Dado** que há um dia em andamento com lançamentos, **quando** escolho `Fechar o caixa do dia`, **então** sou levado à contagem sem ver o valor esperado em gaveta.
2. **Dado** que não informei o valor contado, **quando** tento conferir, **então** vejo a mensagem `Informe o valor contado na gaveta.` e nada é calculado nem mostrado.
3. **Dado** que informei o valor contado, **quando** confirmo a conferência, **então** vejo o esperado, o contado e o resultado: `Sobra de caixa` ou `Falta de caixa` com o valor da diferença, ou `Caixa batendo certinho` quando a diferença é zero.
4. **Dado** que informei o troco que já estava na gaveta, **quando** confirmo a conferência, **então** o valor esperado já o inclui.
5. **Dado** que deixei o troco em branco, **quando** confirmo a conferência, **então** o troco vale zero e o esperado é o dinheiro em gaveta do dia.
6. **Dado** que vi o resultado, **quando** confirmo o encerramento, **então** o dia vai para o histórico com o troco, o esperado, o contado, a diferença e o horário de fechamento registrado automaticamente, e a tela mostra um novo dia vazio.
7. **Dado** que um lançamento ou um estorno entrou no dia depois da minha conferência, **quando** confirmo o encerramento, **então** vejo `Os lançamentos do dia mudaram depois da conferência. Confira o caixa de novo.`, nada é gravado e volto à contagem com os valores que eu tinha digitado.
8. **Dado** que a tela estava aberta antes de o dia ser encerrado em outra aba, **quando** confiro ou confirmo o fechamento por ela, **então** vejo a mensagem de dia já encerrado da HU-002, a janela fecha e a tela passa a mostrar o dia em andamento atual.

**Entrega**: as três histórias entram juntas em um único pedido de merge por repositório de código, porque a janela de fechamento só existe com o botão (História 3) e com as saídas de recontar e cancelar (História 2).

---

### História 2: Recontar ou cancelar antes da confirmação (Prioridade: P2)

Como responsável pelo caixa, quero voltar à contagem ou desistir do fechamento antes de confirmar, para corrigir um erro de contagem ou continuar o dia.

**Por que esta prioridade**: contagem errada é comum na pressa do fim do dia. Sem recontar, a diferença gravada seria falsa; sem cancelar, o dia seria encerrado sem querer.

**Teste independente**: abrir o fechamento, conferir, recontar com outro valor e ver o novo resultado; depois cancelar na contagem e no resultado e conferir que o dia continua em andamento e que nada foi gravado.

**Critérios de aceite**:

1. **Dado** que estou no resultado, **quando** escolho `Recontar`, **então** volto à contagem, com os valores que eu tinha digitado, para informar outro valor.
2. **Dado** que recontei e informei outro valor, **quando** confirmo a conferência, **então** o resultado mostra a diferença do novo valor.
3. **Dado** que estou na contagem ou no resultado, **quando** escolho `Cancelar`, **então** a janela fecha, o dia continua em andamento e nada é gravado.

**Entrega**: junto das Histórias 1 e 3.

---

### História 3: Não fechar um dia sem lançamentos (Prioridade: P2)

Como responsável pelo caixa, quero que o fechamento fique indisponível quando o dia não tem lançamentos, para não encerrar um dia vazio por engano.

**Por que esta prioridade**: a constituição proíbe fechar dia sem movimentações. A HU-002 já recusa no servidor; esta história deixa a tela coerente com a regra.

**Teste independente**: abrir um dia sem lançamentos, conferir o botão indisponível e a mensagem, registrar uma venda e conferir que o botão fica disponível.

**Critérios de aceite**:

1. **Dado** que o dia não tem nenhuma movimentação, **quando** olho o botão `Fechar o caixa do dia`, **então** ele está indisponível e a mensagem `Não há lançamentos para fechar.` explica o motivo.
2. **Dado** que registrei a primeira venda ou saída do dia, **quando** olho o botão, **então** ele fica disponível sem recarregar a página.
3. **Dado** que todas as movimentações do dia foram estornadas (depende da HU-007), **quando** olho o botão, **então** ele continua disponível, porque as movimentações continuam registradas, e o esperado da conferência não as inclui.

**Entrega**: junto das Histórias 1 e 2.

---

### Casos de Borda

- Valor contado igual a zero: é aceito (gaveta vazia) e a diferença é calculada normalmente.
- Valor contado com mais de duas casas decimais, negativo, com letras ou acima de R$ 999.999,99: a conferência é recusada com a mensagem do campo e nada é calculado.
- Troco que estava na gaveta em branco ou só com espaços: vale zero. Negativo ou inválido: `Informe um valor válido ou deixe em branco.`.
- Diferença exatamente zero: `Caixa batendo certinho`, sem valor de diferença, como no protótipo. Diferença de um centavo para mais ou para menos: sobra ou falta de R$ 0,01.
- Dinheiro em gaveta negativo (HU-006): o esperado pode ser negativo, e a diferença é calculada do mesmo jeito. O esperado aparece como `-R$ 50,00`.
- Movimentações estornadas (depende da HU-007): não entram no esperado. Um dia só com estornos pode ser fechado, com esperado igual ao troco informado.
- Lançamento ou estorno entre a conferência e a confirmação: a confirmação é recusada e a janela volta à contagem.
- Dia encerrado em outra aba enquanto a janela está aberta: a conferência ou a confirmação é recusada com a mensagem de dia já encerrado, a janela fecha e a tela recarrega o dia atual.
- Duas confirmações simultâneas do mesmo dia: só uma encerra, a outra recebe a mensagem de dia já encerrado (HU-002).
- Falha de rede ou erro do servidor na conferência: `Não foi possível conferir o caixa. Tente de novo.`, a janela continua na contagem com os valores mantidos.
- Falha de rede ou erro do servidor na confirmação: `Não foi possível fechar o caixa. Tente de novo.`, a janela continua no resultado. Se o encerramento tiver sido gravado antes da falha, a nova tentativa recebe a mensagem de dia já encerrado e a tela recarrega o dia atual, sem encerrar outro dia.
- Clique repetido em `Conferir` ou em `Confirmar fechamento`: o botão fica desabilitado enquanto o pedido está em andamento, e só um pedido sai.
- Fechamento perto da meia-noite: o horário de fechamento e o início do novo dia seguem a HU-002.
- Cancelar não grava nada: nem conferência, nem rascunho. Reabrir o fechamento começa com os campos vazios.
- Confirmação de estorno da HU-007 aberta quando o responsável escolhe fechar o caixa: ela é fechada sem estornar, e a janela de fechamento abre. Com a janela aberta, nada mais da tela do dia é acessível.
- Dia exibido encerrado por outra aba, com a listagem ou o resumo respondendo `estado` `ENCERRADO`: o botão continua como estava, e a conferência é recusada como dia já encerrado, levando a tela ao dia em andamento atual.
- Falha ao recarregar o dia atual depois de uma recusa: aviso com `Tentar de novo`, como na HU-006.

## Requisitos (obrigatório)

### Requisitos Funcionais

- **FR-001**: A tela MUST oferecer o botão `Fechar o caixa do dia` junto do painel do dia em andamento, como no protótipo.
- **FR-002**: O botão MUST ficar indisponível, com a mensagem `Não há lançamentos para fechar.`, enquanto o dia exibido não tiver nenhuma movimentação registrada. A tela MUST saber disso pelo `totalLancamentos` do dia atual (HU-001), MUST passar a considerar o dia com movimentação depois de registrar com sucesso uma venda ou uma saída, e MUST usar também a quantidade de `itens` de cada listagem da HU-007 (`GET /api/v1/dias/{diaId}/lancamentos`), contando as estornadas.
- **FR-003**: Ao escolher o botão, a tela MUST abrir a janela `Fechar o caixa do dia` na etapa de contagem, com o campo `Dinheiro contado na gaveta` com o foco, os dois campos de valor com teclado numérico no celular, o campo opcional `Troco que já estava na gaveta antes das vendas (opcional)`, o texto `Conte o dinheiro que está na gaveta e informe o total. O valor esperado só aparece depois da sua contagem.` e os botões `Cancelar` e `Conferir`. Nenhum valor esperado aparece nessa etapa.
- **FR-004**: O servidor MUST oferecer a conferência do caixa: recebe o dia exibido, o valor contado e o troco que estava na gaveta, e devolve o troco considerado, o valor esperado, o valor contado, a diferença e a situação, sem gravar nada e sem encerrar o dia.
- **FR-005**: A conferência MUST exigir o valor contado. Sem ele, o servidor MUST recusar o pedido e MUST NOT devolver o valor esperado, para que a conferência seja cega também fora da tela.
- **FR-006**: O valor esperado MUST ser o dinheiro em gaveta do dia, calculado como no resumo da HU-006 (vendas em dinheiro menos saídas da gaveta, sem valor recebido nem troco da venda e sem as movimentações estornadas), mais o troco que estava na gaveta. Troco ausente, nulo ou em branco MUST valer zero.
- **FR-007**: A diferença MUST ser o valor contado menos o valor esperado. A situação MUST ser `SOBRA` quando a diferença é positiva, `FALTA` quando é negativa e `EXATO` quando é zero.
- **FR-008**: O valor contado e o troco MUST seguir o formato de valor da HU-003 (sinal de menos opcional, dígitos e ponto com dígitos opcionais, espaços das pontas removidos, sem notação científica nem sinal de mais) e MUST ter no máximo duas casas decimais, MUST NOT ser negativos e MUST ser de no máximo `999999.99`. Zero é aceito nos dois.
- **FR-009**: Depois de uma conferência aceita, a tela MUST mostrar a etapa de resultado com `Sobra de caixa` ou `Falta de caixa` seguido do valor absoluto da diferença, ou `Caixa batendo certinho` sem valor, `Esperado em gaveta` e `Contado em gaveta` com os valores do servidor, o texto `Ao confirmar o fechamento, o dia vai para o histórico e não poderá ser alterado. Um novo dia começa vazio.` e os botões `Recontar`, `Cancelar` e `Confirmar fechamento`.
- **FR-010**: `Recontar` MUST voltar à etapa de contagem com os valores digitados mantidos e o foco no campo do valor contado, sem gravar nada.
- **FR-011**: `Cancelar`, na contagem ou no resultado, MUST fechar a janela sem gravar nada, com o dia em andamento intacto e o foco de volta no botão `Fechar o caixa do dia`. Reabrir a janela MUST começar com os campos vazios.
- **FR-012**: `Confirmar fechamento` MUST enviar o encerramento da HU-002 com o dia exibido, o valor contado, o troco e o valor esperado que foi mostrado. O servidor MUST recalcular o esperado na mesma transação que trava o dia e o encerra, e MUST gravar no dia encerrado o troco considerado, o valor esperado, o valor contado e a diferença, junto do momento do encerramento da HU-002, de forma atômica com a transição.
- **FR-013**: IF o esperado recalculado na confirmação for diferente do valor esperado enviado, THEN o servidor MUST recusar com `422` e a mensagem fixa `Os lançamentos do dia mudaram depois da conferência. Confira o caixa de novo.`, sem encerrar o dia nem gravar nada.
- **FR-014**: As verificações da conferência e do encerramento MUST seguir esta ordem, e cada uma só roda se a anterior passou: `diaId` informado (HU-002), valor contado, troco, valor esperado (só no encerramento), existência do dia (HU-002), dia em andamento (HU-002), dia sem movimentações (HU-002) e, só no encerramento, conferência atualizada. Dentro do valor contado e do troco, a ordem é: formato, casas decimais, não negativo, teto; o valor esperado só é conferido quanto a formato e casas decimais, e pode ser negativo.
- **FR-015**: As recusas de campo MUST usar as mensagens fixas do contrato, no formato de erro de campo das histórias anteriores (`[campo] texto`). As recusas de dia (não encontrado, sem dia em andamento, já encerrado, sem movimentações) MUST ser as mesmas da HU-002, com as mesmas mensagens fixas.
- **FR-016**: A tela MUST validar os dois campos antes de enviar a conferência, com os mesmos textos do servidor sem o prefixo do campo, e MUST mostrar o erro abaixo do campo, mantendo o que foi digitado. A tela MUST converter a vírgula em ponto antes de enviar, com a mesma conversão da HU-003, e MUST NOT enviar o troco em branco. Um erro de campo que vier do servidor MUST aparecer no campo indicado entre colchetes, e um erro do campo `valorEsperado`, que o formulário não tem, MUST levar a janela de volta à contagem com a mensagem dele.
- **FR-017**: Enquanto a conferência ou a confirmação está em andamento, o botão correspondente MUST ficar desabilitado, e MUST voltar a ficar habilitado se o pedido falhar.
- **FR-018**: IF a conferência ou a confirmação for recusada como dia já encerrado, dia encerrado, dia não encontrado, sem dia em andamento ou dia sem movimentações, THEN a tela MUST fechar a janela, mostrar a mensagem recebida e recarregar o dia atual uma vez, como a HU-002 define, sem laço. Se a recarga do dia atual falhar, vale o aviso com `Tentar de novo` da HU-006 (FR-017 dela), que repete a recarga.
- **FR-019**: IF a confirmação for recusada por conferência desatualizada, THEN a tela MUST voltar à etapa de contagem com os valores digitados mantidos e mostrar a mensagem recebida, para o responsável conferir de novo.
- **FR-020**: IF a conferência falhar por rede ou erro do servidor, THEN a tela MUST mostrar `Não foi possível conferir o caixa. Tente de novo.` e continuar na contagem com os valores mantidos. IF a confirmação falhar por rede ou erro do servidor, THEN a tela MUST mostrar `Não foi possível fechar o caixa. Tente de novo.` e continuar no resultado. Os avisos de falha MUST ser anunciados a leitor de tela (`role="alert"`) sem mover o foco.
- **FR-021**: Depois do encerramento com sucesso, a tela MUST seguir a HU-002: fechar a janela, descartar o estado do dia encerrado e recarregar o dia atual, que é o novo dia vazio, com o painel da HU-006 pedindo o resumo do novo dia.
- **FR-022**: Os quatro valores gravados no dia encerrado MUST ficar imutáveis, como todo o dia encerrado (HU-002), e MUST ficar disponíveis para o histórico, o detalhe e a exportação das HUs 009, 010 e 011.
- **FR-023**: O dia em andamento MUST NOT ter nenhum dos quatro valores da conferência gravados. Eles só existem no dia encerrado por esta história.
- **FR-024**: A conferência e o encerramento MUST exigir sessão de administrador. A autenticação e o teste dessa exigência são da HU-013.
- **FR-025**: A janela de fechamento MUST ser modal e exclusiva: enquanto está aberta, nenhuma outra ação da tela do dia fica acessível, e abri-la fecha a confirmação de estorno da HU-007 que estiver aberta, sem estornar.
- **FR-026**: IF o dia exibido tiver sido encerrado por outra aba e a listagem da HU-007 ou o resumo da HU-006 responderem com `estado` `ENCERRADO`, THEN o botão MUST continuar como estava, e a tela MUST passar ao dia em andamento atual na primeira recusa da conferência ou da confirmação (FR-018), como a HU-007 faz com o estorno.

### Entidades-Chave

- **Dia de caixa**: o período operacional definido nas HU-001 e HU-002. Ao ser encerrado por esta história, passa a guardar o troco que estava na gaveta, o valor esperado, o valor contado e a diferença. A situação (sobra, falta ou exato) é derivada da diferença e não é guardada.
- **Conferência**: o cálculo do valor esperado e da diferença para um valor contado e um troco informados. Não é guardada: é calculada a cada pedido, e só a da confirmação fica gravada no dia encerrado.

## Critérios de Sucesso (obrigatório)

### Resultados Mensuráveis

- **SC-001**: Em 100% dos fechamentos, o valor esperado só aparece depois que o valor contado foi informado.
- **SC-002**: Em 100% dos dias testados, o valor esperado é igual ao dinheiro em gaveta do resumo do mesmo dia mais o troco informado, e a diferença é igual ao contado menos o esperado.
- **SC-003**: Em 100% dos fechamentos confirmados, o dia encerrado guarda exatamente o troco, o esperado, o contado e a diferença mostrados na tela.
- **SC-004**: 0% dos cancelamentos e das recontagens gravam qualquer valor ou encerram o dia.
- **SC-005**: 0% dos fechamentos gravam uma diferença calculada sobre lançamentos diferentes dos que estavam no dia no momento da confirmação.
- **SC-006**: Em 100% dos dias sem movimentações, o botão de fechar fica indisponível com a mensagem de motivo.

## Assumptions

- A transição do dia, a guarda de escrita em dia encerrado, a recusa de dia sem movimentações, a interpretação do `diaId` e as mensagens fixas de dia são da HU-002, e esta história as usa sem mudá-las. O corpo do encerramento da HU-002 é estendido, como ela mesma previu, com o valor contado, o troco e o valor esperado, e a ordem de verificações dela ganha os campos novos logo depois do `diaId`.
- O dinheiro em gaveta é calculado pela mesma consulta do resumo da HU-006, sem mudar o resumo.
- A exclusão dos estornados das somas é da HU-007. As histórias são implementadas em ordem, então a HU-007 já existe quando esta for implementada, e os testes de estorno desta história rodam no pedido de merge dela.
- O histórico, o detalhe e a exportação dos valores do fechamento são das HUs 009, 010 e 011. Esta história grava os valores e os devolve na resposta do encerramento.
- Contagem por cédula e moeda está fora do escopo, conforme a HU.
- Existe um único caixa e um único perfil, o de administrador. A autenticação é da HU-013.
- Data e hora usam o fuso do restaurante configurado no servidor (HU-002).
- O protótipo validado já tem o fluxo desta história (`Painel.jsx` e `Fechamento.jsx`), e esta especificação o segue sem alterá-lo. Diferenças só de produção: no protótipo o esperado é calculado na tela e não há falha de rede, conferência desatualizada nem recarga do dia, que são próprias da aplicação com servidor.
- O protótipo aceita valor contado zero e mantém os valores digitados ao recontar; a especificação segue os dois comportamentos.
- A HU diz que o resultado mostra o valor da diferença. No batimento exato a diferença é zero, e o protótipo validado mostra só `Caixa batendo certinho`, sem valor; a especificação segue o protótipo.
- Os textos fixos da tela são: `Fechar o caixa do dia`, `Não há lançamentos para fechar.`, `Conte o dinheiro que está na gaveta e informe o total. O valor esperado só aparece depois da sua contagem.`, `Dinheiro contado na gaveta`, `Troco que já estava na gaveta antes das vendas (opcional)`, `Cancelar`, `Conferir`, `Sobra de caixa`, `Falta de caixa`, `Caixa batendo certinho`, `Esperado em gaveta`, `Contado em gaveta`, `Ao confirmar o fechamento, o dia vai para o histórico e não poderá ser alterado. Um novo dia começa vazio.`, `Recontar`, `Confirmar fechamento`, `Não foi possível conferir o caixa. Tente de novo.` e `Não foi possível fechar o caixa. Tente de novo.`. Os valores aparecem como `R$ 55,00` e os negativos como `-R$ 50,00`, como na HU-006.
