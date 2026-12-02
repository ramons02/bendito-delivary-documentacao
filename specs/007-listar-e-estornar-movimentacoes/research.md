# Pesquisa e Decisões: Listar e estornar movimentações

Fase 0 do plano. Cada decisão resolve uma incógnita do contexto técnico.

## Como marcar o estorno

- **Decisão**: uma coluna `estornado_em`, data e hora com fuso, nula enquanto o lançamento não foi estornado, acrescentada à tabela `lancamento` pela migration `V8__adiciona_estornado_em_ao_lancamento`. O indicador `estornado` da resposta é derivado dela.
- **Justificativa**: é o nome que a HU-002, a HU-003, a HU-005 e a HU-006 já usam ao registrar a dependência. Uma única coluna guarda ao mesmo tempo o fato e a data e a hora do estorno, então não há como existir estorno sem momento nem momento sem estorno. Nada é excluído, como manda o Artigo XII.
- **Alternativas consideradas**: um indicador booleano e uma coluna de data separados, que poderiam divergir. Uma tabela de estornos à parte, que obrigaria uma junção em toda soma do painel e do histórico. Usar o `ativo` do `BaseModel`, que é a exclusão lógica e faria a movimentação sumir da listagem.

## Número da migration

- **Decisão**: `V8`, logo depois da `V7` da HU-006. Se a ordem de implementação mudar, a migration recebe o número seguinte livre na hora, sem mudar o conteúdo.
- **Justificativa**: a V2 é da HU-001, a V3 da HU-002, a V4 da HU-003, a V5 da HU-004, a V6 da HU-005 e a V7 da HU-006, e esta história depende da HU-006 implementada, porque altera a consulta do resumo.
- **Alternativas consideradas**: alterar uma migration anterior, que reescreveria o histórico de esquema de outra história.

## Rota da listagem

- **Decisão**: `GET /api/v1/dias/{diaId}/lancamentos`, no `LancamentoController`, devolvendo `{ diaId, estado, itens }`, com os itens no formato do `LancamentoDTO` acrescido de `estornado` e `estornadoEm`.
- **Justificativa**: é o mesmo recurso da rota de registro das HU-003 e HU-005, e o DTO único já serve venda e saída com os campos do outro tipo nulos. O estado do dia viaja junto para a tela decidir se oferece o estorno sem outra chamada e para vir do mesmo instante das linhas.
- **Alternativas consideradas**: pôr a listagem no módulo `dia`, como o resumo, o que faria o `DiaRepositoryImpl` conhecer a estrutura dos lançamentos. Uma rota `/movimentacoes`, que criaria um segundo nome para o mesmo recurso.

## Rota do estorno

- **Decisão**: `POST /api/v1/dias/{diaId}/lancamentos/{lancamentoId}/estorno`, sem corpo, resposta `200` com o lançamento estornado. É o caminho que o contrato da HU-002 já cita.
- **Justificativa**: o estorno é uma ação sobre o lançamento, não uma edição de campo, e manter o `diaId` no caminho permite que a guarda de dia encerrado da HU-002 recuse o estorno feito por uma tela aberta antes do fechamento.
- **Alternativas consideradas**: `PATCH` do lançamento com `estornado: true`, que abriria a porta à edição de campos, fora do escopo. `DELETE`, que sugere exclusão e contraria o Artigo XII.

## Ordem das verificações do estorno

- **Decisão**: `diaId` e existência do dia (`404`), dia em andamento com a linha travada (`422`), identificador e existência do lançamento naquele dia (`404`), lançamento ainda não estornado (`422`), gravação. Tudo na mesma transação, aberta no `LancamentoService.estornar`, que é o ponto de entrada chamado pelo controlador.
- **Justificativa**: a guarda trava o dia antes de olhar o lançamento, como no registro, então dois estornos da mesma movimentação e um estorno durante o fechamento ficam em fila na trava do dia. A segunda requisição já vê o estorno gravado ou o dia encerrado. A gravação usa `UPDATE ... SET estornado_em = ? WHERE id = ? AND dia_id = ? AND estornado_em IS NULL` e confere que uma linha mudou, como segunda proteção.
- **Alternativas consideradas**: conferir o lançamento antes do dia, que responderia `404` a uma tela de dia encerrado em vez de mandá-la recarregar. Travar só a linha do lançamento, que não serializa o estorno com o fechamento.

## Formato dos identificadores do caminho

- **Decisão**: o `diaId` e o `lancamentoId` chegam como texto e só valem como dígitos ASCII `[0-9]+` dentro do alcance de `Long`, com zeros à esquerda aceitos. É a regra do resumo da HU-006, extraída para `IdRotaFormato`, em `business/dia`, sem mudar o comportamento do resumo.
- **Justificativa**: a lição da HU-006 pede o formato aceito definido e testado (`+17`, `-1`, espaços, dígitos de outro alfabeto, número gigante). Reaproveitar a mesma conferência evita duas regras para o mesmo identificador em rotas novas. A rota de registro das HU-003 e HU-005 não muda.
- **Alternativas consideradas**: usar a interpretação da HU-002, que aceita sinal, e deixaria `+17` estornar no dia `17`. Tipar o caminho como `Long`, que faria o valor inválido virar `500`.

## Mensagens fixas novas

- **Decisão**: duas mensagens na constante única `MensagensLancamento`: `Movimentação não encontrada.` (`LANCAMENTO_NAO_ENCONTRADO`, `404`, `EntidadeNaoEncontradaException`) e `Esta movimentação já foi estornada.` (`LANCAMENTO_JA_ESTORNADO`, `422`, `BusinessException`). As de dia não encontrado e de dia encerrado são as da HU-002.
- **Justificativa**: as duas exceções respondem no formato `ApiResponse` no `GlobalExceptionHandler` real, o mesmo das recusas de dia, então a tela trata um formato só. `RuleValidationException` responderia `ErrorResponse` e não é usada.
- **Alternativas consideradas**: responder `409` à movimentação já estornada, que exigiria mudar o `core/`.

## Leitura da listagem no mesmo instante

- **Decisão**: o `LancamentoService.listar` abre uma transação somente de leitura com isolamento `REPEATABLE_READ`, lê o dia pelo `buscarPorId` sem trava da HU-002 e os lançamentos numa única instrução, ordenada por `registrado_em` decrescente e `id` decrescente.
- **Justificativa**: a lição da HU-006: o estado do dia e as linhas vêm do mesmo retrato, mesmo com um fechamento ou um registro no meio. A ordem por `id` desempata lançamentos do mesmo instante.
- **Alternativas consideradas**: duas leituras em `READ_COMMITTED`, que poderiam mostrar o dia em andamento com linhas de depois do fechamento.

## Totais sem os estornados

- **Decisão**: acrescentar `estornado_em IS NULL` às somas do resumo da HU-006 (`ResumoDiaRepositoryImpl`) e do histórico da HU-002 (`DiaRepositoryImpl`), no segundo pedido de merge, junto da rota de estorno. A contagem de lançamentos da HU-001 e da HU-002 continua contando todos.
- **Justificativa**: é o que as duas histórias deixaram registrado como dependência, e o Artigo VIII diz que a movimentação estornada não entra em nenhum total, mas continua registrada. Até o segundo pedido nada pode estornar, então os totais já estão certos.
- **Alternativas consideradas**: uma visão do banco só com os não estornados, que esconderia a regra e mudaria a consulta de quem lê o histórico completo.

## Atualização da listagem na tela

- **Decisão**: a tela pede a listagem ao abrir o dia, ao voltar à aba de vendas do dia e depois de venda, saída e estorno, numera os pedidos e aplica só a resposta do mais recente, e trata carregamento, falha, primeira falha e troca do dia como o painel da HU-006. A recarga do dia atual em caso de `404` ou de dia encerrado é única por falha e compartilhada com o painel.
- **Justificativa**: o mesmo comportamento já decidido para o painel, pelas mesmas razões: um único caixa, sem atualização periódica, e nunca mostrar um estado falso, que aqui seria a mensagem de dia sem lançamentos no lugar de uma listagem que não chegou.
- **Alternativas consideradas**: acrescentar a linha nova localmente com a resposta do registro, sem pedir a listagem, o que deixaria a tela errada quando outra aba lançou ou estornou.

## Confirmação e foco

- **Decisão**: a confirmação fica na própria linha, como no protótipo, com `Confirmar estorno` e `Cancelar`, uma linha por vez. Ao abrir, o foco vai para `Cancelar`; ao cancelar, volta para `Estornar`; depois do estorno, vai para a linha estornada.
- **Justificativa**: o protótipo validado responde a forma da confirmação. O foco inicial em `Cancelar` evita que um segundo toque de teclado confirme sem querer.
- **Alternativas consideradas**: uma janela de confirmação, que o protótipo não usa.

## Data e hora na tela sem fuso do dispositivo

- **Decisão**: o horário da linha (`hh:mm`) e a data e a hora do estorno (`dd/mm/aaaa às hh:mm`) são montados por troca de texto a partir de `registradoEm` e `estornadoEm`, que já vêm no fuso do restaurante, sem criar data no fuso do dispositivo.
- **Justificativa**: é a regra do FR-010 da HU-006 para o início do dia. O protótipo usa `toLocaleTimeString` porque é simulado.
- **Alternativas consideradas**: converter com o fuso do navegador, que mostraria outra hora num dispositivo com fuso errado.

## Estratégia de testes

- **Decisão**: unitários do serviço e da conferência de formato, ponta a ponta de API com PostgreSQL real para a listagem, o estorno e a concorrência, os testes condicionados das HU-002 e HU-006 executados por referência, Vitest para o serviço de API e os componentes, Playwright em computador e em largura de celular para a listagem e o estorno, e um teste a mais no protótipo para a ordem da listagem.
- **Justificativa**: é o que o Artigo XI exige, com os testes no mesmo pedido de merge do código que cobrem.
- **Alternativas consideradas**: verificação manual, que a constituição não aceita como substituta da suíte.
