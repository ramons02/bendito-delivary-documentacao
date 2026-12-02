# Pesquisa e Decisões: Novo dia após o fechamento

Fase 0 do plano. Cada decisão resolve uma incógnita do contexto técnico.

## Atomicidade da transição

- **Decisão**: o encerramento do dia e a criação do novo dia acontecem na mesma transação do banco. A transação bloqueia a linha do dia em andamento com `SELECT ... FOR UPDATE`, grava o estado encerrado e o momento do encerramento, insere o novo dia e confirma. Qualquer falha desfaz tudo, e o dia continua em andamento.
- **Justificativa**: a história exige que o operador nunca fique sem dia em andamento nem veja o dia encerrado pela metade. A transação única elimina o estado intermediário e protege contra falhas no meio da operação.
- **Alternativas consideradas**: encerrar primeiro e criar o novo dia em uma segunda chamada, o que deixa uma janela sem dia em andamento. Criar o novo dia antes de encerrar o antigo, o que pode resultar em dois dias em andamento se a segunda etapa falhar.

## Um único dia em andamento

- **Decisão**: manter a restrição de unicidade parcial sobre o estado em andamento, já prevista na HU-001, e tratar o conflito de inserção devolvendo o dia já aberto, só na criação preguiçosa da HU-001. Dentro do encerramento, um conflito na inserção do novo dia é falha: a transação é desfeita, o dia continua em andamento e a resposta é `500`. A transição usa o bloqueio da linha para que duas tentativas simultâneas não criem dois dias.
- **Justificativa**: o sistema tem um único caixa. A garantia no banco protege contra abas simultâneas e contra falhas do front-end.
- **Alternativas consideradas**: confiar apenas na checagem da aplicação, que é frágil em concorrência. Usar um identificador fixo para o dia aberto, que simplifica a unicidade mas engessa o histórico.

## Início do novo dia

- **Decisão**: o novo dia recebe `dataInicio` e `horaInicio` iguais ao momento local do restaurante em que o fechamento foi concluído, capturado uma única vez na transação. O dia encerrado mantém a data e a hora de início que já tinha.
- **Justificativa**: foi a resposta do esclarecimento de 2026-11-30 e é o comportamento atual do protótipo. Também mantém a regra de existir sempre um dia em andamento.
- **Alternativas consideradas**: começar o novo dia à meia-noite seguinte, o que exigiria definir um horário de corte e deixaria o dia sem início por alguns minutos. Criar o novo dia só no próximo acesso, o que contraria a regra de existir sempre um dia em andamento.

## Recusa de lançamento em dia encerrado

- **Decisão**: a gravação de qualquer lançamento valida o estado do dia na mesma transação, com bloqueio da linha do dia ou com uma inserção condicional que só grava se o dia estiver em andamento. Se o dia estiver encerrado, a operação falha com o código de erro `DIA_ENCERRADO` e o lançamento não é gravado.
- **Justificativa**: a história exige zero lançamentos em dia encerrado, inclusive quando uma aba ficou aberta antes do fechamento. Validar apenas no front-end não impede a corrida entre o fechamento e o lançamento.
- **Alternativas consideradas**: validar só na camada de serviço antes da inserção, o que deixa uma janela entre a validação e a gravação. Confiar no front-end para esconder o formulário, o que não protege a API.

## Ordem entre fechamento e lançamento simultâneos

- **Decisão**: o fechamento bloqueia a linha do dia antes de calcular e gravar o encerramento. O lançamento também bloqueia a linha do dia antes de gravar. Assim, ou o lançamento entra antes do fechamento e é considerado nos valores do dia, ou entra depois e é recusado.
- **Justificativa**: sem uma ordem única de bloqueio, um lançamento poderia ser gravado depois do fechamento e alterar os valores já conferidos. O bloqueio da mesma linha serializa as duas operações.
- **Alternativas consideradas**: usar apenas validação otimista com versão do dia, que exigiria repetição no cliente e ainda deixaria a janela de erro. Usar gatilho no banco, que resolve a gravação mas dificulta a mensagem de erro amigável na API.

## Histórico e imutabilidade

- **Decisão**: o histórico é uma leitura dos dias com estado encerrado na mesma tabela, ordenados pelo momento do encerramento. Não existe cópia separada. O dia encerrado não é editável por nenhuma rota, e o único caminho de escrita é a transição de encerramento.
- **Justificativa**: evita duplicação de dados e divergência entre o dia e o histórico. A imutabilidade é garantida pela ausência de operações de alteração e pela recusa de lançamento.
- **Alternativas consideradas**: copiar o dia para uma tabela de histórico no fechamento, o que duplicaria dados e criaria dois lugares para corrigir.

## Comportamento do front-end depois do fechamento

- **Decisão**: ao concluir o fechamento, a tela do dia descarta o estado local e chama a leitura do dia atual, que devolve o novo dia. O `diaEmAndamento` da resposta do fechamento não monta a tela. Se uma escrita for recusada com a mensagem fixa de dia encerrado, a tela mostra essa mensagem e recarrega o dia atual, exibindo o novo dia em andamento.
- **Justificativa**: a tela nunca inventa o novo dia nem mantém dados velhos. A mesma leitura da HU-001 resolve os dois casos.
- **Alternativas consideradas**: manter o novo dia na resposta do fechamento e montar a tela a partir dela, o que duplicaria a lógica de leitura. Recarregar a página inteira, que perde o contexto e é mais lento.

## Fuso do restaurante

- **Decisão**: o momento do fechamento é capturado no servidor com o fuso do restaurante configurado, e a data e a hora do novo dia são derivadas desse momento. O cliente não envia data nem hora.
- **Justificativa**: evita depender do relógio do dispositivo do operador e mantém a regra no servidor, como na HU-001.
- **Alternativas consideradas**: usar o fuso do navegador, que varia por dispositivo. Usar UTC direto na tela, que mostraria a data errada para o operador.

## Fechamento identifica o dia exibido

- **Decisão**: o pedido de fechamento leva o `diaId` que a tela exibe. O servidor trava a linha do dia em andamento com `SELECT ... FOR UPDATE` e recusa com `DIA_JA_ENCERRADO` se o `diaId` for outro.
- **Justificativa**: sem o `diaId`, uma aba desatualizada encerraria o dia novo já com lançamentos, e na corrida entre duas abas a segunda falharia pelo motivo errado, `DIA_SEM_MOVIMENTACOES`.
- **Alternativas consideradas**: corpo vazio, que deixa a aba antiga fechar o dia errado. Versão otimista com contador de revisão, que pede um campo a mais sem ganho para um único caixa.

## Dia inexistente ou id inválido

- **Decisão**: o id do dia chega do cliente como texto decimal e o serviço o interpreta. Dia inexistente ou valor que não é número válido responde `404` com `DIA_NAO_ENCONTRADO` e a mensagem fixa `Dia não encontrado.`, constante única no back-end, em qualquer rota que receba o id do dia. No fechamento, a ordem é: campo, existência do dia, se é o dia em andamento, dia sem movimentações.
- **Justificativa**: sem a interpretação no serviço, um id malformado cairia no erro genérico `500`.
- **Alternativas consideradas**: validar o formato só no front-end, que não protege a API. Responder `400` para formato inválido, que daria dois códigos para a mesma situação percebida pelo operador.

## Dia só com movimentações estornadas

- **Decisão**: conta como dia com movimentação. Só o dia sem nenhuma movimentação registrada é recusado.
- **Justificativa**: a movimentação estornada permanece visível e auditável, conforme o Artigo VIII, então o fechamento tem o que conferir.
- **Alternativas consideradas**: contar só movimentações ativas, o que impediria fechar um dia em que houve erro e estorno de tudo e obrigaria a deixá-lo aberto.
- **Dependência**: a coluna `estornado_em` do lançamento é entregue pela HU-007, especificada em `specs/007-listar-e-estornar-movimentacoes` (migration V8). Os totais do histórico excluem estornados quando a coluna existir; antes disso nenhum lançamento está estornado.

## Reconhecimento das recusas pela tela

- **Decisão**: cada recusa tem mensagem fixa, documentada no contrato e mantida como constante única no back-end. A tela reconhece a recusa por dia encerrado comparando a mensagem. Um teste confere que a constante e o contrato coincidem.
- **Justificativa**: o `ApiResponse` atual não tem campo de código e o `core/` não muda por causa de um módulo (Artigo XII). Texto livre sem contrato quebraria a tela a cada ajuste de redação.
- **Alternativas consideradas**: acrescentar o campo `codigo` ao `ApiResponse`, o que muda todas as respostas. Recarregar o dia atual depois de qualquer `422`, o que esconderia erros de preenchimento do operador.

## Formato de resposta e código de status

- **Decisão**: as respostas de sucesso devolvem o objeto direto, como o `ItemCardapioController` já faz. As falhas usam o `ApiResponse` do `GlobalExceptionHandler`, com `sucesso`, `mensagem`, `dados` e `erros`. Regra de negócio responde `422`, recurso inexistente responde `404` e falha inesperada responde `500`, que são os códigos que o handler já trata. O fechamento de um dia que já foi encerrado e a tentativa de lançar em dia encerrado entram como regra de negócio, em `422`.
- **Justificativa**: reaproveita o tratamento de erro existente e evita alterar o `core/`. O Artigo XII pede que o `core/` não mude por causa de um módulo.
- **Alternativas consideradas**: usar `409` para conflito, que é mais preciso em REST, mas exigiria um tipo de exceção e um tratamento novos no `core/`. Usar um campo `codigo` no corpo de erro, que o `ApiResponse` atual não tem e obrigaria a mudar o formato de todas as respostas.

## Prefixo das rotas do dia

- **Decisão**: manter `/api/v1/dias`, como a HU-001 fixou, mesmo que o módulo `cardapio` existente use `/api` sem versão. O prefixo do recurso do dia é decidido uma única vez, na primeira implementação de API do dia, e vale para as duas histórias.
- **Justificativa**: o recurso do dia é o mesmo nas duas histórias e não pode ter dois caminhos. O ajuste do módulo `cardapio` fica fora do escopo desta história.
- **Alternativas consideradas**: trocar esta história para `/api` e deixar a HU-001 divergente, o que fragmentaria o recurso. Trocar as duas histórias e o módulo existente, o que amplia o escopo sem necessidade.

## Nomenclatura das classes do módulo

- **Decisão**: seguir o módulo `cardapio` existente, com `DiaModel`, `DiaDTO`, `DiaMapper`, `IDiaRepository`, `DiaRepositoryImpl`, `IDiaService`, `DiaService`, `IDiaValidation`, `DiaValidation` e `DiaController`, no pacote `br.com.beneditofogao.business.dia`.
- **Justificativa**: é o padrão real do repositório e o que o Artigo XII descreve. O plano inicial da HU-001 usou `br.com.beneditofogao` e nomes sem `Model` e sem interface, o que não corresponde ao código.
- **Alternativas consideradas**: manter a nomenclatura do plano da HU-001, o que criaria dois padrões no mesmo pacote.

## Estratégia de testes

- **Decisão**: cobrir a transição com teste unitário do serviço e da validação, teste de regressão para concorrência e falha no meio, ponta a ponta de API com PostgreSQL real e Playwright em computador e em largura de celular. Incluir Vitest para o serviço e para os componentes da tela do dia e do histórico mínimo.
- **Justificativa**: é o que o Artigo XI exige para toda funcionalidade, incluindo a regressão de defeitos e a tela nas duas larguras.
- **Alternativas consideradas**: verificação manual fora do repositório, que a constituição expressamente não aceita como substituta da suíte.
