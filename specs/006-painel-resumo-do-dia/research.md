# Pesquisa e Decisões: Painel de resumo do dia

Fase 0 do plano. Cada decisão resolve uma incógnita do contexto técnico.

## Quem calcula os totais

- **Decisão**: o servidor calcula os totais, em uma rota de leitura `GET /api/v1/dias/{diaId}/resumo`, e a tela só os exibe.
- **Justificativa**: foi a resposta do esclarecimento de 2026-12-01. A regra financeira do Artigo VIII fica em um único lugar, testado contra o PostgreSQL real, em vez de duplicada na tela e no servidor. O fechamento e o histórico (HU-002, HU-008, HU-009) usam as mesmas fórmulas e passam a poder reaproveitar o resumo.
- **Alternativas consideradas**: a tela somar a lista de lançamentos, como o protótipo faz, o que duplicaria a regra financeira no front-end e a deixaria sem teste com banco real. Calcular os totais e gravá-los no dia, o que criaria um dado derivado que pode divergir dos lançamentos, principalmente depois do estorno.

## Como o painel se mantém atualizado

- **Decisão**: a tela pede o resumo ao abrir o dia e depois de cada venda, saída ou estorno confirmado, sem recarregar a página. Não há atualização periódica.
- **Justificativa**: existe um único caixa e um único operador, então o que muda o painel é sempre uma ação dele naquela tela. Uma atualização periódica geraria tráfego sem ganho e uma decisão a mais, o intervalo. Se uma segunda aba do navegador alterar o dia, o painel dela se atualiza na próxima ação ou ao recarregar. A venda e o cancelamento de um pedido (HU-015 e HU-017) acontecem em outra aba do sistema, então o painel pede o resumo sempre que a aba de vendas do dia volta a ser exibida.
- **Alternativas consideradas**: atualização a cada alguns segundos, para refletir outra aba, que não se justifica com um único caixa. Canal de eventos do servidor para a tela, que é desproporcional à escala do sistema.

## Respostas fora de ordem

- **Decisão**: cada pedido de resumo recebe uma numeração crescente na tela, e só a resposta do pedido mais recente é aplicada. As respostas de pedidos mais antigos que chegam depois são descartadas.
- **Justificativa**: o operador pode lançar duas vendas em sequência rápida, e a resposta do primeiro pedido pode chegar depois da do segundo. Sem a regra, o painel mostraria um total desatualizado.
- **Alternativas consideradas**: bloquear um novo pedido enquanto há outro em andamento, o que atrasaria a atualização depois do segundo lançamento.

## Falha ao obter o resumo

- **Decisão**: se o pedido falhar por erro do servidor ou por rede, a tela avisa que não foi possível atualizar os totais, mantém os últimos valores e oferece tentar de novo. Nunca mostra zeros no lugar de um total que não obteve. Enquanto o primeiro resumo do dia não chegou, a tela mostra que está carregando.
- **Justificativa**: um zero falso no dinheiro em gaveta leva o operador a conferir o caixa por engano ou, pior, a confiar num valor errado. Manter o último valor conhecido, com o aviso, é mais seguro e a HU pede que o lançamento não seja bloqueado.
- **Alternativas consideradas**: mostrar os últimos valores do dia anterior depois de uma troca de dia, o que exibiria valores de outro dia. A troca de dia descarta os valores e volta a carregar. Esconder o painel na falha, que tira a informação do operador sem necessidade. Repetir o pedido sozinho em laço, que esconderia o problema e geraria tráfego.

## Uma única consulta agregada

- **Decisão**: o servidor lê os totais com uma única instrução SQL agregada sobre os lançamentos do dia, com somas condicionadas por tipo, forma de pagamento, categoria e origem do recurso, por `JdbcTemplate` e SQL explícito. As somas derivadas, como o dinheiro em gaveta, os recebimentos digitais e o resultado, são calculadas no serviço com decimais exatos a partir dessas somas.
- **Justificativa**: o dia (estado, data e hora de início) é lido na mesma transação somente de leitura, com isolamento `REPEATABLE_READ`, para vir do mesmo retrato das somas. Uma instrução só lê um retrato consistente do dia, de modo que um lançamento gravado no meio da leitura nunca faz os totais divergirem entre si. Várias consultas, uma por total, poderiam ver estados diferentes do dia. O Artigo XII manda SQL explícito com `JdbcTemplate`, sem Spring Data JPA.
- **Alternativas consideradas**: uma consulta por total, que perde a consistência. Carregar todos os lançamentos e somar no serviço, que traz dados desnecessários e duplica a regra no código.

## Valores decimais

- **Decisão**: os valores são lidos como decimal exato, somados sem arredondamento e devolvidos como texto com duas casas, como o resto dos valores financeiros.
- **Justificativa**: o texto decimal evita a perda de precisão do número de ponto flutuante do JSON, e as somas de valores com duas casas já têm duas casas, então não há o que arredondar.
- **Alternativas consideradas**: devolver número no JSON, que pode perder precisão e foge do padrão da HU-003.

## Troco inicial e valor recebido fora do painel

- **Decisão**: o dinheiro em gaveta do painel é as vendas em dinheiro menos as saídas da gaveta, sem o troco que estava na gaveta antes das vendas. O valor recebido e o troco de uma venda nunca são lidos pela consulta.
- **Justificativa**: o Artigo VIII e a HU-006 dizem que o troco inicial só é considerado no fechamento, e o Artigo VIII também diz que o dinheiro em gaveta soma só as vendas em dinheiro. A consulta nem lê as colunas de valor recebido e de troco, então elas não podem entrar nos totais.
- **Alternativas consideradas**: somar o troco inicial no painel, como o protótipo fazia no cálculo comum, o que contraria a HU. O protótipo foi corrigido nesta especificação, e o valor esperado do fechamento passou a ter função própria.

## Estorno

- **Decisão**: a consulta desta entrega não referencia a coluna `estornado_em`, porque ela é entregue pela HU-007. A HU-007 acrescenta a condição `estornado_em IS NULL` à consulta e o teste de estorno, sem mudar nenhum campo da resposta. Os critérios de estorno desta história são condicionados à HU-007.
- **Justificativa**: referenciar uma coluna que ainda não existe quebraria a consulta. Antes da HU-007 nenhum lançamento está estornado, então os totais já estão certos.
- **Alternativas consideradas**: antecipar a coluna nesta história, que invadiria o escopo da HU-007 e a decisão dela sobre o modelo do estorno.

## Módulo e rota

- **Decisão**: o resumo entra no módulo `dia` do `business/`, em classes próprias (`ResumoDiaDTO`, `FormaPagamentoTotalDTO`, `ResumoDiaTotais`, `IResumoDiaRepository`, `ResumoDiaRepositoryImpl`, `IResumoDiaService`, `ResumoDiaService`, `ResumoDiaMapper`), e a rota é um método a mais no `DiaController`: `GET /api/v1/dias/{diaId}/resumo`.
- **Justificativa**: o recurso é o dia, o prefixo `/api/v1/dias` já foi fixado na HU-001, e a interpretação do `diaId` e a mensagem de dia não encontrado são do módulo `dia`, da HU-002. A consulta que soma lançamentos fica em um repositório próprio, para o `DiaRepositoryImpl` não passar a conhecer a estrutura dos lançamentos. O módulo `lancamento` fica só com a escrita, como na HU-003 e na HU-005.
- **Alternativas consideradas**: pôr o resumo no módulo `lancamento`, com a rota em `/dias/{diaId}/lancamentos/resumo`, que mistura leitura agregada com a rota de escrita e duplicaria a interpretação do `diaId`. Criar um módulo `resumo`, que fragmentaria o recurso do dia.

## Índice por dia

- **Decisão**: criar o índice de `lancamento` por `dia_id` pela migration `V7__cria_indice_de_lancamento_por_dia`.
- **Justificativa**: nenhuma migration anterior (V2 a V6) cria índice em `dia_id`, e a consulta lê todos os lançamentos de um dia a cada ação do operador. O PostgreSQL não indexa a chave estrangeira sozinho.
- **Correção na implementação (02/12/2026)**: a V2 da HU-001 já cria `idx_lancamento_dia ON lancamento (dia_id)`. A V7 foi mantida com `CREATE INDEX IF NOT EXISTS`, sem efeito no banco, para não duplicar o índice e manter a numeração prevista.
- **Alternativas consideradas**: nenhum índice, que obrigaria a leitura da tabela inteira conforme o histórico cresce. Alterar a V2 da HU-001, que reescreveria uma migration de outra especificação.

## Coerência com o histórico de dias encerrados

- **Decisão**: o `GET /api/v1/dias/encerrados` da HU-002 já devolve entradas, despesas, sangrias e resultado de cada dia encerrado. Esta história não altera esse código. Um teste de ponta a ponta confere que, para o mesmo dia encerrado, os valores do resumo e os do histórico são iguais.
- **Justificativa**: as mesmas fórmulas do Artigo VIII existem em dois lugares, e o teste impede que divirjam. Unificar a consulta das duas rotas é uma melhoria possível depois, sem mudar contrato.
- **Alternativas consideradas**: fazer o histórico chamar o resumo agora, o que alteraria a implementação da HU-002 fora do escopo desta história.

## Indicadores de saldo negativo

- **Decisão**: o servidor devolve `dinheiroEmGavetaNegativo` e `resultadoNegativo`, e a tela usa os indicadores para o destaque.
- **Justificativa**: a regra de que um saldo negativo merece atenção fica junto da regra financeira, e a tela não precisa interpretar o sinal de um texto decimal.
- **Alternativas consideradas**: a tela comparar o texto com zero, o que a obrigaria a converter o valor e duplicaria a regra.

## Formato do diaId

- **Decisão**: o `diaId` do caminho só vale como texto de dígitos ASCII `[0-9]+` dentro do alcance de `Long`. `+17`, `-1` e dígitos de outros alfabetos respondem `404` com a mensagem fixa. Zeros à esquerda são aceitos, e `017` é o dia `17`.
- **Justificativa**: a HU-002 (T007) interpreta o texto decimal sem restringir sinal nem alfabeto, então a restrição é só desta rota, aplicada no serviço antes de delegar à validação do módulo `dia`, sem alterar a HU-002.
- **Alternativas consideradas**: recusar zeros à esquerda, o que divergiria da interpretação da HU-002 sem ganho.

## Estratégia de testes

- **Decisão**: cobrir o cálculo derivado com teste unitário do serviço, as somas com ponta a ponta de API e PostgreSQL real, a coerência com o histórico, o instante único da leitura com teste de regressão de concorrência, a rota somente leitura, e a tela com Vitest e Playwright em computador e em largura de celular. Os testes de back-end de todas as histórias viajam com o primeiro pedido de merge, porque o código que eles cobrem vem da Preparação.
- **Justificativa**: é o que o Artigo XI exige para toda funcionalidade, incluindo a regressão de defeitos e a tela nas duas larguras.
- **Alternativas consideradas**: verificação manual fora do repositório, que a constituição expressamente não aceita como substituta da suíte.
