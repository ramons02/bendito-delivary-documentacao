# Pesquisa e Decisões: Itens vendidos

Fase 0 do plano. Cada decisão resolve uma incógnita do contexto técnico.

## Relação calculada, não armazenada

- **Decisão**: a relação é calculada a cada leitura, por uma única instrução SQL sobre `item_pedido`, `pedido` e `lancamento` (tabelas da HU-015, V13, e da HU-003): soma de `quantidade` e de `preco_unitario * quantidade` agrupada por `item_pedido.nome`, só dos pedidos do dia cuja venda ligada tem `estornado_em IS NULL`. Nenhuma tabela, coluna, índice nem migration nova. A V16, reservada para esta história no lote, fica sem uso.
- **Justificativa**: o Artigo VIII manda somar os pedidos não cancelados, e o cancelado é o estorno da venda ligada (specs 015 e 007). Calculando na leitura, o cancelamento pela lista da HU-017 ou pelo estorno da HU-007 tira os itens sem nenhuma escrita a mais. Os índices da V13 (`UNIQUE (pedido_id, posicao)` e `(dia_id, registrado_em)` em `pedido`) já atendem a junção de um dia, com dezenas de pedidos.
- **Alternativas consideradas**: uma tabela de totais por item atualizada em cada registro e estorno, que duplicaria o dado e exigiria mexer nas escritas das HU-007, HU-015 e HU-017.

## Agrupamento e ordem

- **Decisão**: agrupar pelo texto exato do nome gravado (`GROUP BY ip.nome`). Ordenar no serviço, em Java: quantidade decrescente; na mesma quantidade, `Collator` do português do Brasil com força `PRIMARY` (sem diferenciar maiúsculas de minúsculas nem acentos); persistindo o empate, `String.compareTo`. O total (`quantidadeTotal` e `valorTotal`) é somado no serviço a partir das mesmas linhas.
- **Justificativa**: a HU agrupa pelo nome gravado; o protótipo validado ordena por quantidade e depois por `localeCompare` em `pt-BR`; as specs 010 e 011 já escreveram "na mesma quantidade, pelo nome em ordem alfabética". A ordenação do banco depende da collation da instalação e não é garantida; o `Collator` dá o mesmo resultado em qualquer ambiente. O desempate final torna a ordem determinística para os testes.
- **Alternativas consideradas**: `ORDER BY` no SQL com `COLLATE`, que depende das collations instaladas no PostgreSQL de cada ambiente; agrupar sem diferenciar maiúsculas, descartado na Clarification.

## Nome fixo da leitura usada pelo detalhe e pela exportação

- **Decisão**: a leitura é `IItensVendidosService.listarPorDia(Long diaId)`, em `business/pedido`, que devolve `RelacaoItensVendidos` (lista de `ItemVendido` com `nome`, `quantidade` e `valor`, mais `quantidadeTotal` e `valorTotal`). Ela não confere o dia: quem chama já conferiu. O `DetalheDiaService.obterDetalhe` (HU-010) e o `ExportacaoDiaService.exportarDetalhe` (HU-011) a chamam dentro da transação que abriram. A rota desta história usa `obterDoDia(String diaId)`, que confere o identificador e a existência do dia e devolve a mesma relação.
- **Justificativa**: as specs 010 e 011 deixaram o nome provisório ("serviço da relação de itens vendidos da HU-018", "leitura da relação da HU-018"). Um único método, com um único tipo de retorno, garante a igualdade entre aba, detalhe e CSV (FR-014). O serviço fica no módulo `pedido`, dono das tabelas lidas, e o módulo `dia` depende só da interface.
- **Alternativas consideradas**: o detalhe e a exportação fazerem cada um o próprio SQL, o que abriria a chance de duas ordens ou dois filtros diferentes.

## Transação

- **Decisão**: `listarPorDia` e `obterDoDia` têm `@Transactional(readOnly = true, isolation = REPEATABLE_READ)`. Chamado pelo detalhe ou pela exportação, `listarPorDia` participa da transação já aberta por eles, com o mesmo isolamento (propagação padrão, nunca `REQUIRES_NEW`). Chamado pela rota, `obterDoDia` é o ponto de entrada e abre a transação; a chamada interna a `listarPorDia` dentro da mesma classe não passa pelo proxy, por isso a anotação de `obterDoDia` é a que vale.
- **Justificativa**: lições das HU-006 (mesmo instante na leitura) e da chamada interna que não passa pelo proxy.
- **Alternativas consideradas**: transação só no repositório, que não cobriria a leitura do dia junto com a da relação.

## Rota de leitura

- **Decisão**: `GET /api/v1/dias/{diaId}/itens-vendidos`, no novo `ItensVendidosController` do módulo `pedido`, com o `diaId` como texto conferido pelo `IdRotaFormato` da HU-007, e o dia lido pela busca sem bloqueio da HU-002 (`404` `Dia não encontrado.` para formato inválido ou dia inexistente). Vale para dia em andamento e encerrado. Responde o `ItensVendidosDTO` direto, com `diaId`, `itens` e `total`. Protegida pela sessão da HU-013 (`401` primeiro).
- **Justificativa**: a aba `Pedidos` precisa da relação do dia em andamento atualizada a cada pedido; o caminho segue o recurso do dia, como o resumo (HU-006) e a listagem (HU-007). Um controlador próprio evita disputar o `PedidoController` com as HU-015 e HU-017, escritas em paralelo.
- **Alternativas consideradas**: devolver a relação junto da lista de pedidos da HU-017, o que prenderia esta história à rota de outra; calcular na tela a partir da lista de pedidos, o que exigiria os itens de cada pedido na tela e somaria fora do servidor.

## Tela da aba Pedidos

- **Decisão**: `ItensVendidosHoje`, com as propriedades `diaId` e `recarga` (um contador), mostra a seção `Itens vendidos hoje`. Pede a relação ao montar, quando `diaId` muda e quando `recarga` muda; numera os pedidos e só aplica a resposta do mais recente. A `PedidosPage` (HU-015) incrementa `recarga` depois de cada registro com sucesso, pela propriedade nova `aoRegistrarPedido` do `FormPedido`, e depois de cada cancelamento confirmado, pela propriedade `aoCancelarPedido` do componente da lista de pedidos da HU-017. A tabela é o `TabelaItensVendidos`, com as propriedades `itens` e `total`, que não soma nada e mostra `Ainda não há itens vendidos.` para a lista vazia.
- **Justificativa**: o protótipo calcula a relação a cada renderização; com servidor, o equivalente é pedir de novo a cada mudança feita na aba. Trocar de aba desmonta a `PedidosPage` (spec 015), então voltar à aba pede a relação de novo e cobre o estorno feito na aba de vendas. Separar tabela e seção deixa a tabela reaproveitável no detalhe da HU-010, que recebe o total pronto.
- **Alternativas consideradas**: consulta periódica, descartada na Clarification; estado global de pedidos, que o Artigo VII não permite.

## Tarefas condicionadas das specs 010 e 011

- **Decisão**: esta história executa por referência, sem duplicar, as tarefas que as specs 010 e 011 condicionaram a ela: da spec 010, a História 3 inteira (T026 e T030 no pedido de merge da API, T027, T028, T029 e T031 no pedido de merge do app), com os cenários 11 e 12 do guia rápido dela; da spec 011, T027 e T032 no pedido de merge da API, com o cenário 12 do guia rápido dela. A spec 010 e a 011 continuam donas e passam a citar os números das tarefas desta.
- **Justificativa**: as tarefas da História 3 da spec 010 só precisam do pedido (HU-015), da relação (esta) e do cancelado, que é o estorno da venda ligada; a HU-017 não acrescenta dado. Lição da HU-009: a tarefa condicionada depende só do que precisa. Com isso, os critérios da HU-018 sobre o detalhe e o CSV são entregues junto com ela.
- **Alternativas consideradas**: deixar a História 3 da spec 010 num segundo pedido de merge dela, depois desta, o que entregaria a HU-018 sem um dos critérios de aceite.

## Estratégia de testes

- **Decisão**: unitários do serviço (ordem, desempate, total, conferência do dia) com JUnit 5 e Mockito; ponta a ponta de API com PostgreSQL real para a rota, a soma, o cancelamento pelo estorno da HU-007, os casos de borda e a igualdade entre a rota, o detalhe e o CSV; Vitest do serviço do front-end, da tabela, da seção e da integração com a página; Playwright em computador e em largura de celular.
- **Justificativa**: Artigo XI.
- **Alternativas consideradas**: nenhuma; a constituição não aceita verificação manual no lugar da suíte.
