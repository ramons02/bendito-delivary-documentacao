# Pesquisa e Decisões: Vendas do dia sem abertura de caixa

Fase 0 do plano. Cada decisão resolve uma incógnita do contexto técnico.

## Criação automática do dia em andamento

- **Decisão**: o dia em andamento é criado no primeiro acesso, de forma idempotente. A leitura do dia atual cria o dia quando ainda não existe um dia em andamento e, quando já existe, apenas o devolve. Uma restrição de unicidade no banco garante que nunca existam dois dias em andamento ao mesmo tempo.
- **Justificativa**: a regra da história diz que há sempre um dia em andamento e que o dia é criado no primeiro acesso, mesmo sem lançamento. A criação idempotente evita que duas abas ou dois acessos simultâneos criem dias duplicados.
- **Alternativas consideradas**: criar o dia apenas no primeiro lançamento, o que quebraria a regra de haver sempre um dia em andamento e deixaria o topo sem horário de início. Criar o dia explicitamente por uma ação de abertura, que é justamente o que a história elimina.

## Identificação de "um único dia em andamento"

- **Decisão**: garantir no banco que só exista um dia com estado em andamento, por meio de restrição de unicidade sobre o estado em andamento. A criação usa transação com tratamento de conflito para devolver o dia já existente.
- **Justificativa**: o sistema tem um único caixa. A garantia no banco protege contra acessos simultâneos e mantém a regra mesmo se o front-end falhar.
- **Alternativas consideradas**: confiar apenas na checagem da aplicação, que é frágil em concorrência. Usar um identificador fixo para o dia aberto, que simplifica a unicidade mas engessa o histórico.

## Data e horário de início

- **Decisão**: guardar a data e o horário de início no momento da criação do dia, em colunas separadas, usando a data local do restaurante como referência. O valor não é recalculado em acessos posteriores.
- **Justificativa**: o topo mostra a data e o horário desde quando o dia está em andamento, e o aviso compara a data de início com a data de hoje. Guardar o valor na criação mantém o horário estável e auditável.
- **Alternativas consideradas**: derivar o início do primeiro lançamento, que não atende ao caso de dia criado antes de qualquer venda. Recalcular a cada acesso, que apagaria a informação de quando o dia começou.

## Aviso de dia iniciado em data anterior

- **Decisão**: o aviso é uma condição calculada na leitura do dia atual, no servidor: se a data de início for anterior à data de hoje no fuso do restaurante, a resposta inclui um indicador de aviso e a data de início. O front-end apenas exibe o aviso e nunca bloqueia ações por causa dele.
- **Justificativa**: mantém a regra no servidor, próxima da fonte da data, e deixa o front-end simples. Como o aviso não bloqueia, ele não precisa de estado próprio.
- **Alternativas consideradas**: calcular o aviso só no front-end, o que duplicaria a regra de data e ficaria dependente do relógio do dispositivo. Guardar um sinalizador do aviso no banco, que exigiria manutenção desnecessária.

## Durabilidade entre sessões

- **Decisão**: os dados do dia em andamento ficam no PostgreSQL. O `localStorage` permanece apenas no protótipo.
- **Justificativa**: a constituição define PostgreSQL como banco da aplicação final e o `localStorage` como recurso provisório do protótipo. A durabilidade entre sessões é requisito da história.
- **Alternativas consideradas**: manter o `localStorage` também na aplicação final, o que contraria a constituição e não sustenta acesso por mais de um dispositivo.

## Contrato de leitura do dia atual

- **Decisão**: expor a leitura do dia atual por um recurso dedicado, que cria o dia quando necessário e devolve data de início, horário de início, indicador de dia anterior e a quantidade de lançamentos.
- **Justificativa**: uma única chamada resolve o carregamento da tela e a criação implícita, sem exigir que o front-end conheça a regra de criação.
- **Alternativas consideradas**: separar criar e ler em duas chamadas, o que acrescenta uma etapa que a história quer evitar. Deixar o front-end montar o dia, o que espalharia a regra de negócio.

## Estratégia de testes

- **Decisão**: cobrir a unidade do serviço e da validação com JUnit 5 e Mockito, sem Spring, em classes com sufixo `Test`, o ponta a ponta de API e a regressão com PostgreSQL real via Testcontainers, em classes com sufixo `IT`, e a tela com Playwright em computador e em largura de celular. Trazer as verificações do protótipo para o repositório como testes Playwright é pré-requisito, conforme a disposição transitória do Artigo XI.
- **Justificativa**: é o que o Artigo XI exige para toda funcionalidade.
- **Alternativas consideradas**: verificação manual fora do repositório, que a constituição expressamente não aceita como substituta da suíte.
