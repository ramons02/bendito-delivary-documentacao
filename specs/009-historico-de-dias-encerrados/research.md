# Pesquisa e Decisões: Histórico de dias encerrados

Fase 0 do plano. Cada decisão resolve uma incógnita do contexto técnico.

## Estender a rota da HU-002 ou criar outra

- **Decisão**: estender o `GET /api/v1/dias/encerrados` da HU-002 com os parâmetros opcionais `dataInicial` e `dataFinal` e com os campos `hoje`, `historicoVazio` e `totais` na resposta, e com `diferenca` e `situacao` em cada item. Nenhum campo da HU-002 sai nem muda de sentido.
- **Justificativa**: o contrato da HU-002 diz que filtros de período e a listagem completa pertencem à HU-009. Uma rota só evita duas consultas com a mesma regra financeira. Sem parâmetros, a rota continua devolvendo todos os dias encerrados, como na HU-002, então os testes dela continuam válidos.
- **Alternativas consideradas**: uma rota nova `GET /api/v1/historico`, que duplicaria a consulta dos totais por dia.

## Quem soma os totais do período

- **Decisão**: o servidor lê os dias do período em uma única consulta agregada, que devolve os totais de cada dia, e o serviço soma esses mesmos itens com decimais exatos para formar os totais do período. A quantidade de dias é a quantidade de itens.
- **Justificativa**: os totais do topo ficam iguais, por construção, à soma das linhas mostradas, e vêm do mesmo retrato da consulta. A regra financeira continua em um único lugar, a consulta da HU-002.
- **Alternativas consideradas**: uma segunda consulta só para os totais, que poderia ver outro instante. Somar na tela, como o protótipo, que duplicaria a regra no front-end e somaria texto decimal no navegador.

## Instante único

- **Decisão**: a lista, o indicador `historicoVazio` e a data de hoje são lidos na mesma transação somente de leitura com isolamento `REPEATABLE_READ`, aberta no método de entrada do serviço, `HistoricoService.listar`, chamado pelo controlador pelo proxy do Spring. A validação das datas roda dentro dessa transação, sem `REQUIRES_NEW`.
- **Justificativa**: lição da HU-006. Um fechamento concluído no meio da leitura não pode fazer o indicador de histórico vazio divergir da lista.
- **Alternativas consideradas**: `READ_COMMITTED` com duas instruções, que pode ver estados diferentes.

## Data de hoje para os atalhos

- **Decisão**: a resposta traz `hoje`, a data local do restaurante, obtida do mesmo relógio e do mesmo fuso que a HU-002 usa para criar o dia. A tela calcula os atalhos com aritmética de calendário sobre o texto `AAAA-MM-DD`, sem criar data no fuso do dispositivo: `Últimos 7 dias` vai de `hoje` menos seis dias até `hoje`, e `Este mês` vai do dia 1 até o último dia do mês de `hoje`, contando ano bissexto. **Decidido (confirmado pelo responsável em 02/12/2026).**
- **Justificativa**: a constituição manda usar o fuso do restaurante, e a HU-006 já proibiu o relógio do dispositivo na tela. Uma rota só para a data seria um pedido a mais por nada.
- **Alternativas consideradas**: relógio do dispositivo, como o protótipo simulado. Enviar o atalho ao servidor, que devolveria as datas, o que exige um pedido antes de preencher os campos.

## Atalhos antes da primeira resposta

- **Decisão**: `Últimos 7 dias` e `Este mês` ficam desabilitados até chegar a primeira resposta com `hoje`. Depois disso a tela guarda o `hoje` da resposta mais recente. `Tudo` e o filtro manual ficam sempre habilitados.
- **Justificativa**: sem `hoje` a tela não pode calcular as datas sem o relógio do dispositivo.
- **Alternativas consideradas**: pedir `GET /api/v1/dias/atual` só para saber a data, que não traz a data de hoje.

## Formato e validação das datas do filtro

- **Decisão**: o controlador recebe `dataInicial` e `dataFinal` como texto. A classe `HistoricoValidation` aceita só `AAAA-MM-DD` em dígitos ASCII e uma data que exista no calendário (análise estrita), e trata o texto vazio como não informado. A inicial é conferida antes da final. Data inválida é `FieldValidationException`, que responde `400` no formato `ErrorResponse`, com `[dataInicial] Informe a data inicial no formato AAAA-MM-DD.` ou `[dataFinal] Informe a data final no formato AAAA-MM-DD.`, como o `DIA_ID_OBRIGATORIO` da HU-002.
- **Justificativa**: lição das HUs anteriores: tipo convertido pelo Spring (`LocalDate` no parâmetro) faz o valor inválido virar erro de conversão e cair no `500` do `GlobalExceptionHandler`. A tela só envia datas do campo de data, sempre válidas, então o `400` só chega por chamada direta, e a tela o trata como falha de carregamento.
- **Alternativas consideradas**: aceitar `dd/mm/aaaa`, que o campo de data não envia. Ignorar a data inválida, que esconderia um erro de chamada.

## Data inicial posterior à final

- **Decisão**: aceita, sem erro. A consulta não encontra nenhum dia e os totais vêm zerados, como o protótipo validado. **Decidido (confirmado pelo responsável em 02/12/2026).**
- **Justificativa**: o protótipo validado faz isso, e ele vale como resposta do cliente.
- **Alternativas consideradas**: recusar com mensagem de erro, que o protótipo não tem.

## Ordem da lista

- **Decisão**: a da HU-002, do encerramento mais recente para o mais antigo, e o maior `id` primeiro no empate.
- **Justificativa**: os dias são sequenciais e não se sobrepõem, então a ordem pelo encerramento e pela data de início é a mesma. Manter a da HU-002 não muda o contrato dela. O desempate deixa a ordem estável.
- **Alternativas consideradas**: ordenar pela data de início, como o protótipo, que dá o mesmo resultado e mudaria o texto da HU-002.

## Sem paginação

- **Decisão**: a lista traz todos os dias do período. **Decidido (confirmado pelo responsável em 02/12/2026).**
- **Justificativa**: um caixa encerra um dia por dia, cerca de 365 linhas por ano, e o protótipo validado não tem paginação. Os totais do período continuam iguais à soma das linhas.
- **Alternativas consideradas**: paginação, que exigiria os totais de outra consulta e uma navegação que o protótipo não tem.

## Diferença do fechamento

- **Decisão**: a consulta lê a coluna `diferenca` gravada pela HU-008 no dia encerrado (V9), que a restrição dela mantém igual a `valor_contado - valor_esperado`, e a devolve em texto decimal com duas casas e sinal. O serviço deriva `situacao`: `SOBRA` quando positiva, `FALTA` quando negativa, `EXATO` quando zero. Dia encerrado sem valor contado devolve `diferenca` e `situacao` nulos, e a tela mostra `Sem conferência`. **Decidido (confirmado pelo responsável em 01/12/2026)**.
- **Justificativa**: o Artigo VIII define a quebra como contado menos esperado. O código da situação sai do servidor para a tela, o CSV da HU-011 e o detalhe da HU-010 usarem a mesma classificação. O dia sem conferência só existe em dados de antes da HU-008, mas não pode quebrar a lista.
- **Alternativas consideradas**: a tela classificar pelo sinal do texto, que repetiria a regra em cada tela. Esconder o dia sem conferência, que tiraria dias do histórico.

## Quantidade de lançamentos na linha

- **Decisão**: a linha mostra a coluna `Lançamentos`, com o `totalLancamentos` que a HU-002 já devolve. Decidido (confirmado pelo responsável em 01/12/2026). O protótipo ganhou a mesma coluna.
- **Justificativa**: o critério da HU-002 exige a quantidade de lançamentos no histórico. A HU-009 não a cita, mas não a proíbe. O protótipo foi alinhado por decisão do responsável em 01/12/2026, não por conta própria.
- **Alternativas consideradas**: retirar a quantidade da linha, que contraria a HU-002.

## Sangrias na linha

- **Decisão**: a linha não mostra as sangrias, que aparecem só nos totais do período, como a HU-009 e o protótipo. A resposta continua trazendo `totalSangrias` de cada dia.
- **Justificativa**: a HU-009 lista as colunas da linha sem as sangrias, e o protótipo validado também. A tela mínima da HU-002 as mostrava, e seus testes são ajustados.
- **Alternativas consideradas**: manter a coluna, que acrescenta elemento à tela validada.

## Carregamento, falha e respostas fora de ordem

- **Decisão**: cada pedido recebe uma numeração crescente, e só a resposta do mais recente é aplicada. Enquanto ele está em andamento, a tela mostra `Carregando o histórico.` no lugar da lista e dos totais, com `role="status"`. Na falha, mostra `Não foi possível carregar o histórico.` com `role="alert"`, sem mover o foco, sem lista e sem totais, e `Tentar de novo`, que repete o último pedido e fica desabilitado enquanto ele está em andamento.
- **Justificativa**: lição da HU-006. Diferente do painel, aqui o filtro muda o conjunto de dias, então manter a lista anterior mostraria dias de outro período sob o filtro novo.
- **Alternativas consideradas**: manter a última lista com o aviso, que confunde o período. Esperar um tempo antes de pedir a cada mudança de data, que o campo de data dispensa, porque só muda com a data completa.

## Troca de aba

- **Decisão**: ao sair da aba de histórico, o filtro é descartado, como no protótipo, cujo componente é desmontado. Ao voltar, a lista é pedida de novo, sem filtro, e inclui um dia encerrado no intervalo.
- **Justificativa**: segue o protótipo validado e garante que o dia acabado de encerrar aparece.
- **Alternativas consideradas**: guardar o filtro entre abas, que o protótipo não faz.

## Abertura do detalhe

- **Decisão**: `Ver detalhes` guarda na `HistoricoPage` o `id` do dia aberto e mostra por cima o componente de detalhe da HU-010, como o `Detalhe` modal do protótipo. A `HistoricoPage` continua montada, então filtro, lista e rolagem não mudam. O conteúdo do detalhe, a leitura dele e o botão de fechar são da HU-010. As tarefas deste ponto têm dono único nesta spec e são executadas no pedido de merge da HU-010, marcadas `[condicionado HU-010]`. Antes dele a linha não mostra o botão.
- **Justificativa**: o critério da HU-010 de voltar ao histórico no mesmo ponto depende de o histórico não ser desmontado. Um botão sem destino não pode ser entregue.
- **Alternativas consideradas**: rota própria para o detalhe, que desmontaria a lista e perderia a rolagem.

## Estorno

- **Decisão**: a exclusão dos estornados dos totais do histórico é da HU-007, que a acrescenta à consulta da HU-002 (`estornado_em IS NULL`). Esta história estende a mesma consulta e mantém essa condição. O teste que confere os estornados no histórico filtrado é `[condicionado HU-007]` e roda no primeiro pedido de merge desta história se a HU-007 já tiver sido mesclada, senão no pedido da HU-007.
- **Justificativa**: dono único da coluna e da regra é a HU-007.
- **Alternativas consideradas**: repetir a exclusão em outra consulta, que duplicaria a regra.

## Migration

- **Decisão**: nenhuma. A consulta filtra `dia` por `estado` e `data_inicio` e soma `lancamento` pelo índice por `dia_id` da V7 da HU-006.
- **Justificativa**: a escala é de um dia por dia. Um índice novo não traz ganho medível e ocuparia um número de migration sem necessidade (a V8 é da HU-007 e a V9 da HU-008; se um índice for preciso no futuro, usa o próximo número livre).
- **Alternativas consideradas**: índice em `dia (estado, data_inicio)`, que fica para quando houver medida.
