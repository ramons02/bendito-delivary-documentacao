---
description: Avalie o código atual em relação à especificação, ao plano e às tarefas da funcionalidade, e então acrescente ao tasks.md, como novas tarefas, todo trabalho ainda não construído, para que o implement possa concluí-lo.
---

## Entrada do usuário

```text
$ARGUMENTS
```

Você **DEVE** considerar a entrada do usuário antes de prosseguir (se não estiver vazia).

## Verificações antes da execução

**Verifique ganchos de extensão (antes da convergência)**:

- Verifique se `.specify/extensions.yml` existe na raiz do projeto.
- Se existir, leia o arquivo e procure entradas sob a chave `ganchos.before_converge`
- Se o YAML não puder ser analisado ou for inválido, ignore a verificação de ganchos em silêncio e continue normalmente
- Descarte ganchos em que `enabled` seja explicitamente `false`. Trate ganchos sem o campo `enabled` como habilitados por padrão.
- Para cada gancho restante, **não** tente interpretar nem avaliar expressões de `condition` do gancho:
  - Se o gancho não tiver o campo `condition`, ou ele estiver nulo/vazio, trate o gancho como executável
  - Se o gancho definir um `condition` não vazio, ignore o gancho e deixe a avaliação da condição para a implementação do HookExecutor
- Para cada gancho executável, emita a saída a seguir conforme o sinalizador `optional`:
  - **Gancho opcional** (`optional: true`):

    ```text
    ## Extension Ganchos

    **Gancho opcional prévio**: {extension}
    Comando: `/{command}`
    Descrição: {description}

    Prompt: {prompt}
    Para executar: `/{command}`
    ```

  - **Gancho obrigatório** (`optional: false`):

    ```text
    ## Extension Ganchos

    **Gancho automático prévio**: {extension}
    Executando: `/{command}`
    EXECUTE_COMMAND: {command}

    Aguarde o resultado do comando do gancho antes de prosseguir para o objetivo.
    ```
    Depois de emitir o bloco acima, você DEVE de fato invocar o gancho e aguardar que ele termine antes de continuar. Execute-o do mesmo modo que você executaria o comando por conta própria neste agente/sessão (a invocação pode diferir do id literal `{command}` mostrado acima, por exemplo, um agente em modo skills o executa como `/skill:speckit-...` ou `$speckit-...`). Emitir o bloco sozinho não executa o gancho.

- Se nenhum gancho estiver registrado ou `.specify/extensions.yml` não existir, ignore em silêncio

## Objetivo

Fechar a lacuna entre o que a especificação, o plano e as tarefas de uma funcionalidade exigem e o que o
código atual implementa. Leia `spec.md`, `plan.md` e `tasks.md` como a **única
fonte de intenção** (com a constituição como restrição soberana), avalie o estado
atual do código, determine quais requisitos, critérios de aceite, decisões do plano e
tarefas existentes estão não atendidos, incompletos ou apenas parcialmente satisfeitos, e **acrescente cada peça
de trabalho restante como uma nova tarefa rastreável** ao final de `tasks.md`, para que
`/speckit.implement` possa concluí-la. Este comando DEVE ser executado apenas depois de
`/speckit.implement` ter rodado sobre o `tasks.md` atual, e depois de `/speckit.tasks` ter produzido um `tasks.md` completo.

Isto **não** é uma ferramenta de diff e **não** acompanha mudanças. Ele avalia o estado presente
do código em relação aos artefatos da funcionalidade: sem git, sem comparação de branch, sem histórico.

## Restrições de operação

**SOMENTE ACRESCENTAR, NUNCA REESCREVER**: a **única** escrita do comando é acrescentar uma nova
seção `## Phase N: Convergence` ao `tasks.md`. Ele NÃO DEVE:

- modificar `spec.md` ou `plan.md` de nenhuma forma;
- reescrever, renumerar, reordenar ou excluir qualquer tarefa existente (incluindo tarefas de uma fase
  de Convergence anterior);
- modificar, criar ou excluir qualquer código da aplicação; concluir as tarefas acrescentadas é
  tarefa de `/speckit.implement`.

Quando o código já satisfaz tudo, o comando DEVE deixar o `tasks.md`
**inalterado byte a byte** (sem cabeçalho de Convergence vazio) e relatar um resultado limpo.

**Autoridade da Constituição**: a constituição do projeto (`.specify/memory/constitution.md`) é
**inegociável**. Código que viola um princípio MUST é o achado de maior severidade e
gera uma tarefa de remediação correspondente. Se a constituição for um template não preenchido,
ignore as verificações de constituição com elegância em vez de falhar.

## Passos de execução

### 1. Inicializar o Contexto de Convergência

Execute `.specify/scripts/bash/check-prerequisites.sh --json --require-tasks --include-tasks` uma vez a partir da raiz do repositório e analise o JSON para obter FEATURE_DIR e AVAILABLE_DOCS. Derive os caminhos absolutos:

- SPEC = FEATURE_DIR/spec.md
- PLAN = FEATURE_DIR/plan.md
- TASKS = FEATURE_DIR/tasks.md
- CONSTITUTION = `.specify/memory/constitution.md` (se presente)
Se `spec.md`, `plan.md` ou `tasks.md` estiver faltando, PARE com uma mensagem clara e acionável que nomeie o
comando de pré-requisito a executar (`/speckit.specify` para uma especificação ausente, `/speckit.plan` para um plano ausente,
`/speckit.tasks` para tarefas ausentes). Não produza saída parcial.
Para aspas simples nos argumentos, como "I'm Groot", use a sintaxe de escape: por exemplo 'I'\''m Groot' (ou aspas duplas se possível: "I'm Groot").

### 2. Carregar os Artefatos (Divulgação Progressiva)

Carregue apenas o contexto mínimo necessário de cada artefato:

**De spec.md:**

- Requisitos Funcionais (FR-###)
- Critérios de Sucesso (SC-###): inclua apenas itens que exijam trabalho construível; exclua
  métricas de resultado pós-lançamento e KPIs de negócio
- Histórias de Usuário e seus Cenários de Aceite
- Casos de Borda (se presentes)

**De plan.md:**

- Escolhas de arquitetura/stack e decisões técnicas
- Referências ao Modelo de Dados
- Fases e pontos de contato nomeados (arquivos/componentes que o plano diz que serão criados ou editados)
- Restrições técnicas

**De tasks.md:**

- IDs de tarefa (para calcular o próximo ID e o próximo número de fase)
- Descrições, agrupamento por fase e caminhos de arquivo referenciados

**Da constituição (se não for um template não preenchido):**

- Nomes de princípios e declarações normativas MUST/SHOULD

### 3. Montar o Inventário de Intenção

Crie um modelo interno (não reproduza os artefatos brutos):

- **Inventário de requisitos**: uma chave estável por FR-### / SC-### / cenário de aceite de
  história de usuário (por exemplo, `US1/AC2`), mais as decisões do plano e os princípios da constituição que
  impõem obrigações construíveis.
- **Mapa de escopo de código**: a partir dos caminhos de arquivo nomeados em `plan.md` e `tasks.md`, mais uma busca
  por palavras-chave dos conceitos que cada requisito descreve, derive o conjunto de arquivos-fonte e
  componentes no escopo da avaliação. Limite a avaliação a esses; **não** infira
  escopo além do que os artefatos definem.

### 4. Avaliar o Código e Classificar os Achados

Para cada item do inventário de intenção, inspecione o código atual no escopo e produza um
`Finding` apenas onde houver lacuna. Classifique cada achado pelo **tipo de lacuna**:

- **`missing`**: o trabalho exigido está totalmente ausente do código.
- **`partial`**: o trabalho existe, mas ainda não satisfaz plenamente o requisito /
  critério de aceite / decisão do plano.
- **`contradicts`**: o código faz algo que conflita com a intenção declarada ou com um
  princípio MUST da constituição.
- **`unrequested`**: o código contém trabalho não solicitado pela especificação, pelo plano ou pelas tarefas
  (levantado para ciência; o converge **não** exclui código, apenas acrescenta uma tarefa para
  revisar/justificar ou remover).

Cada `Finding` registra: um id estável, o `source-ref` a que se rastreia, o `gap-type`, uma
severidade e uma descrição curta legível com a evidência (o arquivo/área observada).

**Casos de borda:**

- **Pouco ou nenhum código ainda**: trate todo o escopo especificado como trabalho restante
  `missing` em vez de falhar.
- **Nada resta**: produza zero achados e siga o ramo de convergência do Passo 7.

### 5. Atribuir Severidade

- **CRITICAL**: viola um princípio MUST da constituição, ou uma lacuna `missing`/`contradicts`
  que bloqueia a funcionalidade básica de uma história de usuário P1.
- **HIGH**: uma lacuna `missing` ou `partial` em um requisito funcional central ou critério de
  aceite.
- **MEDIUM**: uma lacuna `partial` em um requisito secundário, ou uma adição `unrequested` com
  justificativa pouco clara.
- **LOW**: lacunas parciais menores, polimento, ou adições `unrequested` de baixo risco.

### 6. Apresentar o Resumo de Achados na Sessão

Antes de acrescentar qualquer coisa, emita um resumo compacto, graduado por severidade (ainda sem escrita em arquivo):

## Achados de convergência

| ID | Gap Type | Severity | Source | Evidence | Remaining Work |
|----|----------|----------|--------|----------|----------------|
| F1 | missing  | HIGH     | FR-008 | Exemplo: nenhuma guarda de somente-acrescentar detectada em path/to/module.py ao escrever tasks.md | Adicionar imposição de somente-acrescentar |

**Métricas do resumo:**

- Requisitos / critérios de aceite verificados
- Decisões do plano verificadas
- Princípios da constituição verificados (ou "ignorados: template")
- Achados por tipo de lacuna (missing / partial / contradicts / unrequested)
- Achados por severidade

### 7. Acrescentar as tarefas de convergência (ou relatar convergência)

**Se houver um ou mais achados acionáveis** (desfecho `tasks_appended`):

Acrescente ao **final** de `tasks.md`, conforme o contrato de acréscimo:

1. Varra todos os IDs de tarefa existentes; seja `M` o máximo. Determine o próximo número de fase `N`
   (maior fase existente + 1).
2. Escreva um único novo cabeçalho de seção `## Phase N: Convergence`.
3. Emita um item de checklist por achado acionável, ordenado com CRITICAL/HIGH primeiro, atribuindo
   IDs com zeros à esquerda `T{M+1:03d}, T{M+2:03d}, ...`:

   ```markdown
   - [ ] T042 <imperative description> per <source-ref> (<gap-type>)
   ```

   `<source-ref>` rastreia a tarefa até sua origem: por exemplo, `FR-003`, `SC-002`,
   `US1/AC2`, `plan: storage decision`, `Constitution II`.

   `<gap-type>` é um de `missing`, `partial`, `contradicts`, `unrequested`.

   Tarefas de violação da constituição DEVEM ser emitidas primeiro e descritas como
   `CRITICAL`.
4. Nunca reutilize nem renumere IDs existentes. Se já existir uma fase de Convergence anterior, adicione uma nova
   fase, numerada separadamente, abaixo dela; não toque na antiga.

**Se não houver achados acionáveis** (desfecho `converged`):

- **Não** modifique o `tasks.md` de forma alguma: sem cabeçalho de fase vazio.
- Relate: **"Convergiu: a implementação satisfaz a especificação, o plano e as tarefas."**
- Inclua as contagens resumidas do que foi verificado.

### 8. Fornecer as próximas ações

- Em `tasks_appended`: informe quantas tarefas foram acrescentadas e sob qual fase, e recomende
  executar `/speckit.implement` para concluí-las; observe que uma nova execução do converge
  encontrará menos itens restantes, ou nenhum.
- Em `converged`: recomende prosseguir para a revisão / abertura de um PR. Nenhuma nova passagem do implement
  é necessária para o escopo especificado desta funcionalidade.

### 9. Verificar ganchos de extensão

Depois de produzir o resultado, verifique se `.specify/extensions.yml` existe na raiz do projeto.

- Se existir, leia o arquivo e procure entradas sob a chave `ganchos.after_converge`
- Se o YAML não puder ser analisado ou for inválido, ignore a verificação de ganchos em silêncio e continue normalmente
- Descarte ganchos em que `enabled` seja explicitamente `false`. Trate ganchos sem o campo `enabled` como habilitados por padrão.
- Para cada gancho restante, **não** tente interpretar nem avaliar expressões de `condition` do gancho:
  - Se o gancho não tiver o campo `condition`, ou ele estiver nulo/vazio, trate o gancho como executável
  - Se o gancho definir um `condition` não vazio, ignore o gancho e deixe a avaliação da condição para a implementação do HookExecutor
- Relate o desfecho da convergência (`converged` ou `tasks_appended`) na sessão antes de listar
  quaisquer ganchos, para que os usuários possam decidir se executam comandos de acompanhamento opcionais.
- Para cada gancho executável, emita a saída a seguir conforme o sinalizador `optional`:
  - **Gancho opcional** (`optional: true`):

    ```text
    ## Extension Ganchos

    **Gancho opcional**: {extension}
    Comando: `/{command}`
    Descrição: {description}

    Prompt: {prompt}
    Para executar: `/{command}`
    ```

  - **Gancho obrigatório** (`optional: false`):

    ```text
    ## Extension Ganchos

    **Gancho automático**: {extension}
    Executando: `/{command}`
    EXECUTE_COMMAND: {command}
    ```
    Depois de emitir o bloco acima, você DEVE de fato invocar o gancho e aguardar que ele termine antes de continuar. Execute-o do mesmo modo que você executaria o comando por conta própria neste agente/sessão (a invocação pode diferir do id literal `{command}` mostrado acima, por exemplo, um agente em modo skills o executa como `/skill:speckit-...` ou `$speckit-...`). Emitir o bloco sozinho não executa o gancho.

- Se nenhum gancho estiver registrado ou `.specify/extensions.yml` não existir, ignore em silêncio
