# Pesquisa e Decisões: Consulta detalhada de fechamento

Fase 0 do plano. Cada decisão resolve uma incógnita do contexto técnico.

## Uma leitura única do detalhe

- **Decisão**: o servidor monta o detalhe inteiro em uma rota de leitura, `GET /api/v1/dias/{diaId}/detalhe`, que devolve o dia, o resumo da HU-006, os valores do fechamento da HU-008, as movimentações da HU-007, a relação de itens vendidos da HU-018 e os pedidos do dia. A tela faz um único pedido.
- **Justificativa**: uma única chamada dá à janela um único estado de carregamento e de falha, e todos os blocos saem da mesma transação. O servidor reaproveita os serviços das outras histórias, em vez de repetir as fórmulas do Artigo VIII ou a leitura das movimentações.
- **Alternativas consideradas**: a tela compor o detalhe com várias chamadas (resumo, listagem, fechamento, pedidos), o que multiplica os estados de carregamento e de falha da janela e deixa cada bloco poder chegar de um instante diferente. Uma rota `/fechamento`, que poderia colidir com rotas que a HU-008 venha a criar para o encerramento.

## Reaproveitamento dos serviços vizinhos

- **Decisão**: o `DetalheDiaService` chama o `IResumoDiaService` da HU-006 para os totais, o serviço de listagem da HU-007 para as movimentações e o `IItensVendidosService.listarPorDia` da HU-018. Os valores do fechamento e os pedidos de um dia encerrado são lidos pelo `IDetalheDiaRepository` desta história.
- **Justificativa**: cada regra fica em um único lugar. A HU-017 deixa fora do escopo a consulta de pedidos de dias encerrados, então essa leitura é desta história. Os valores do fechamento são gravados pela HU-008 no dia, e só esta história precisa lê-los de um dia passado.
- **Alternativas consideradas**: uma consulta SQL única que leia tudo, que duplicaria as fórmulas da HU-006 e o formato da HU-007.

## Transação e instante único

- **Decisão**: o `obterDetalhe` abre a transação somente de leitura com isolamento `REPEATABLE_READ`, e os serviços vizinhos chamados por ele entram nessa mesma transação (propagation padrão, nunca `REQUIRES_NEW`). A leitura do dia usa o `buscarPorId` sem bloqueio da HU-002.
- **Justificativa**: é a mesma decisão da HU-006 e da HU-007. O dia encerrado não muda, mas a leitura única evita que um encerramento no meio da leitura faça o detalhe misturar o dia em andamento com o encerrado.
- **Alternativas consideradas**: sem transação, que deixaria cada serviço ler um retrato diferente.

## Dia em andamento pedido ao detalhe

- **Decisão**: `422` com a mensagem fixa `Este dia ainda não foi encerrado.`, lançada como `BusinessException`, no formato `ApiResponse`, como as recusas de regra da HU-002.
- **Justificativa**: o detalhe é a consulta de um fechamento, e o dia em andamento não tem fechamento. A tela nunca pede esse dia, porque a lista do histórico só traz dias encerrados, mas a rota precisa de uma resposta definida para a requisição direta.
- **Alternativas consideradas**: devolver o dia em andamento com os valores do fechamento nulos, que confundiria o dia sem conferência com o dia não encerrado. Responder `404`, que diria que o dia não existe quando ele existe.

## Formato do diaId

- **Decisão**: o `diaId` do caminho chega como texto e só vale como dígitos ASCII `[0-9]+` dentro do alcance de `Long`; `017` é o dia `17`. O que não valer, e o dia que não existir, responde `404` com `Dia não encontrado.`.
- **Justificativa**: é a regra do resumo da HU-006 e da listagem da HU-007, aplicada no serviço antes de delegar à validação do módulo `dia`.
- **Alternativas consideradas**: receber `Long` no controlador, que transforma o valor inválido em erro de conversão e `500`.

## Situação da diferença calculada pelo servidor

- **Decisão**: o servidor devolve `situacao` igual a `SOBRA`, `FALTA` ou `EXATO`, a partir do sinal da diferença, e a tela só escolhe o texto da etiqueta.
- **Justificativa**: a regra da quebra de caixa do Artigo VIII fica junto da regra financeira, como os indicadores de saldo negativo da HU-006, e a HU-011 pode usar a mesma situação no CSV.
- **Alternativas consideradas**: a tela comparar o texto decimal com zero, que duplicaria a regra.

## Dia sem os valores da conferência

- **Decisão**: o troco, o esperado, o contado, a diferença e a situação vêm nulos, e a tela mostra `Não registrado` nos três valores e a etiqueta `Sem conferência`, o mesmo texto da lista do histórico da HU-009. Os totais e as movimentações aparecem normalmente.
- **Justificativa**: um dia encerrado só pela transição da HU-002, antes da HU-008, não teve conferência. Mostrar zero inventaria uma conferência. A coerência do esperado e da diferença só é conferida quando os valores existem.
- **Alternativas consideradas**: esconder o dia do detalhe, que tiraria do operador os lançamentos daquele dia.

## Pedidos e itens vendidos antes das histórias de pedido

- **Decisão**: a resposta traz `itensVendidos` e `pedidos` desde o primeiro pedido de merge, sempre como listas vazias até a HU-015, a HU-017 e a HU-018 serem entregues. As tarefas que passam a preenchê-las e a tela das duas seções são condicionadas a essas histórias e entram, por referência, nos pedidos de merge da HU-018.
- **Justificativa**: o contrato não muda quando as histórias de pedido chegam, e antes delas nenhum pedido existe, então as listas vazias são verdadeiras. Ler tabelas que ainda não existem quebraria a consulta.
- **Alternativas consideradas**: acrescentar os campos depois, que mudaria o contrato e os testes do primeiro pedido.

## Janela por cima do histórico

- **Decisão**: o detalhe é um componente de janela (`role="dialog"`, `aria-modal="true"`, nome `Detalhe do caixa`) aberto pela página do histórico, que continua montada por baixo. Fechar a janela só a desmonta.
- **Justificativa**: é o protótipo validado. Como a página do histórico não é desmontada, o filtro, os totais do período, a lista e a posição de rolagem continuam como estavam, sem novo pedido ao servidor, e o foco volta ao botão `Ver detalhes` de onde o operador saiu.
- **Alternativas consideradas**: uma rota de tela própria para o detalhe, que exigiria guardar e restaurar o filtro e a rolagem do histórico.

## Respostas fora de ordem

- **Decisão**: cada pedido de detalhe recebe uma numeração crescente na página do histórico, e só a resposta do pedido do dia aberto por último é aplicada. Fechar a janela invalida o pedido em andamento.
- **Justificativa**: o operador pode fechar um detalhe e abrir outro antes de a primeira resposta chegar. Sem a regra, a janela mostraria os valores de outro dia.
- **Alternativas consideradas**: bloquear `Ver detalhes` enquanto um pedido está em andamento, que travaria a navegação por causa de uma resposta lenta.

## Linha de movimentação reaproveitada

- **Decisão**: a listagem do detalhe usa o componente de linha da HU-007 em modo somente leitura, sem `Estornar`, com os mesmos textos, inclusive `Estornada em dd/mm/aaaa às hh:mm`.
- **Justificativa**: a HU pede as mesmas informações da listagem do dia, e o Artigo VIII pede a data e a hora do estorno no detalhe. Um único componente evita que os dois textos divirjam.
- **Alternativas consideradas**: um componente próprio do detalhe, que duplicaria a linha.

## Estratégia de testes

- **Decisão**: teste unitário do serviço, ponta a ponta de API com PostgreSQL real para a rota, a coerência com a HU-006, a HU-002 e a HU-007 e a rota somente leitura, Vitest do serviço do front-end e da janela, e Playwright em computador e em largura de celular. Os testes de pedidos e de itens vendidos viajam com os pedidos de merge da HU-018, que executam a História 3 por referência.
- **Justificativa**: é o que o Artigo XI exige, e os testes viajam com o código que cobrem.
- **Alternativas consideradas**: verificação manual fora do repositório, que a constituição não aceita.
