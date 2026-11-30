---
description: Converte as tarefas existentes em issues do GitHub acionáveis e ordenadas por dependência para a funcionalidade, com base nos artefatos de design disponíveis.
tools: ['github/github-mcp-server/list_issues', 'github/github-mcp-server/issue_write']
---

## Entrada do usuário

```text
$ARGUMENTS
```

Você **DEVE** considerar a entrada do usuário antes de prosseguir (se ela não estiver vazia).

## Verificações antes da execução

**Verificação de ganchos de extensão (antes da conversão de tarefas em issues)**:
- Verifique se `.specify/extensions.yml` existe na raiz do projeto.
- Se existir, leia o arquivo e procure entradas sob a chave `ganchos.before_taskstoissues`
- Se o YAML não puder ser interpretado ou estiver inválido, ignore a verificação de ganchos em silêncio e continue normalmente
- Descarte ganchos cujo campo `enabled` seja explicitamente `false`. Trate ganchos sem o campo `enabled` como habilitados por padrão.
- Para cada gancho restante, **não** tente interpretar nem avaliar as expressões de `condition`:
  - Se o gancho não tiver o campo `condition`, ou se ele for nulo ou vazio, trate o gancho como executável
  - Se o gancho definir um `condition` não vazio, ignore o gancho e deixe a avaliação da condição para a implementação do HookExecutor
- Para cada gancho executável, emita a saída abaixo conforme o sinalizador `optional`:
  - **Gancho opcional** (`optional: true`):
    ```
    ## Ganchos de extensão

    **Gancho opcional prévio**: {extension}
    Comando: `/{command}`
    Descrição: {description}

    Prompt: {prompt}
    Para executar: `/{command}`
    ```
  - **Gancho obrigatório** (`optional: false`):
    ```
    ## Ganchos de extensão

    **Gancho automático prévio**: {extension}
    Executando: `/{command}`
    EXECUTE_COMMAND: {command}

    Aguarde o resultado do comando do gancho antes de prosseguir para o roteiro.
    ```
    Depois de emitir o bloco acima, você DEVE realmente invocar o gancho e aguardar a sua conclusão antes de continuar. Execute-o do mesmo modo que você executaria o comando nesta sessão de agente (a invocação pode ser diferente do identificador literal `{command}` mostrado acima, por exemplo, um agente em modo skills o executa como `/skill:speckit-...` ou `$speckit-...`). Emitir o bloco sozinho não executa o gancho.
- Se nenhum gancho estiver registrado ou se `.specify/extensions.yml` não existir, ignore a etapa em silêncio

## Roteiro

1. Execute `.specify/scripts/bash/check-prerequisites.sh --json --require-tasks --include-tasks` a partir da raiz do repositório e leia a lista FEATURE_DIR e AVAILABLE_DOCS. Todos os caminhos devem ser absolutos. Para aspas simples em argumentos como "I'm Groot", use a sintaxe de escape, por exemplo 'I'\''m Groot' (ou use aspas duplas, se possível: "I'm Groot").
1. **SE EXISTIR**: carregue `.specify/memory/constitution.md` para obter os princípios do projeto e as restrições de governança.
1. A partir do script executado, extraia o caminho para **tarefas**.
1. Obtenha o remoto do Git executando:

```bash
git config --get remote.origin.url
```

> [!CAUTION]
> SÓ PROSSIGA PARA AS PRÓXIMAS ETAPAS SE O REMOTO FOR UMA URL DO GITHUB

1. **Buscar as issues existentes para eliminar duplicidades**: antes de criar qualquer coisa, monte o conjunto de IDs de tarefa que você está prestes a processar a partir de `tasks.md` (cada um é um `T` seguido de **pelo menos** três dígitos, por exemplo `T001`; `/speckit.converge` atribui IDs novos com `T{M+1:03d}`, que é um piso e não um teto, então a partir do momento em que um arquivo passa de 999 tarefas os IDs têm quatro dígitos ou mais). Em seguida, use a ferramenta `list_issues` do servidor GitHub MCP para procurar issues que já cubram esses IDs. Não passe valor para `state`, pois a omissão faz a ferramenta retornar tanto issues abertas quanto fechadas. Solicite `perPage: 100` para reduzir o número de chamadas e, como a ferramenta usa paginação por cursor, peça as páginas com o parâmetro `after` (usando o `endCursor` da resposta anterior). Para cada título de issue, compare com o padrão de ID de tarefa `\bT\d{3,}\b` (o `{3,}` aceita IDs de quatro dígitos ou mais; com `\d{3}` um título contendo `T1000` não casaria de jeito nenhum, porque o `\b` final não pode ficar entre dois dígitos, e essa tarefa ficaria silenciosamente sem deduplicação e sem criação; as fronteiras de palavra ainda impedem que um token como `ST001` case e forçam o consumo de toda a sequência de dígitos, de modo que `T100` nunca pode casar dentro de `T1000`; isso também reconhece títulos escritos como `T001 ...`, `T001: ...` ou `[T001] ...`) e, quando o título casar com um dos seus IDs de tarefa, marque esse ID como já possuindo uma issue. Pare de paginar assim que todos os IDs de tarefa tiverem sido encontrados, ou quando não houver mais páginas, para não continuar buscando todo o histórico de issues do repositório depois que todos os IDs de tarefa estiverem contabilizados. Isso limita o número de chamadas em repositórios com grande histórico de issues e ainda evita duplicidades quando o comando é reexecutado depois que `tasks.md` é regenerado ou a skill é invocada de novo.
1. Para cada tarefa da lista, use o servidor GitHub MCP para criar uma nova issue no repositório correspondente ao remoto do Git. As linhas de tarefa em `tasks.md` começam com uma caixa de seleção Markdown, então primeiro remova o `- [ ]` inicial (e quaisquer marcadores `[P]` / `[US#]`) para recuperar o ID da tarefa e a sua descrição. Crie a issue com um único título canônico no formato `T001: <descrição>`, com o ID escrito uma única vez seguido da descrição da tarefa (por exemplo, a linha `- [ ] T001 Create project structure` vira o título `T001: Create project structure`).
   - **Ignore** qualquer tarefa cujo ID já esteja presente no conjunto de issues existentes obtido na etapa anterior e informe isso (por exemplo, `T001 já tem uma issue, ignorando`).
   - Crie issues apenas para as tarefas que ainda não têm uma issue correspondente.

> [!CAUTION]
> SOB NENHUMA CIRCUNSTÂNCIA CRIE ISSUES EM REPOSITÓRIOS QUE NÃO CORRESPONDAM À URL DO REMOTO

## Verificações após a execução

**Verificação de ganchos de extensão (depois da conversão de tarefas em issues)**:
Verifique se `.specify/extensions.yml` existe na raiz do projeto.
- Se existir, leia o arquivo e procure entradas sob a chave `ganchos.after_taskstoissues`
- Se o YAML não puder ser interpretado ou estiver inválido, ignore a verificação de ganchos em silêncio e continue normalmente
- Descarte ganchos cujo campo `enabled` seja explicitamente `false`. Trate ganchos sem o campo `enabled` como habilitados por padrão.
- Para cada gancho restante, **não** tente interpretar nem avaliar as expressões de `condition`:
  - Se o gancho não tiver o campo `condition`, ou se ele for nulo ou vazio, trate o gancho como executável
  - Se o gancho definir um `condition` não vazio, ignore o gancho e deixe a avaliação da condição para a implementação do HookExecutor
- Para cada gancho executável, emita a saída abaixo conforme o sinalizador `optional`:
  - **Gancho opcional** (`optional: true`):
    ```
    ## Ganchos de extensão

    **Gancho opcional**: {extension}
    Comando: `/{command}`
    Descrição: {description}

    Prompt: {prompt}
    Para executar: `/{command}`
    ```
  - **Gancho obrigatório** (`optional: false`):
    ```
    ## Ganchos de extensão

    **Gancho automático**: {extension}
    Executando: `/{command}`
    EXECUTE_COMMAND: {command}
    ```
    Depois de emitir o bloco acima, você DEVE realmente invocar o gancho e aguardar a sua conclusão antes de continuar. Execute-o do mesmo modo que você executaria o comando nesta sessão de agente (a invocação pode ser diferente do identificador literal `{command}` mostrado acima, por exemplo, um agente em modo skills o executa como `/skill:speckit-...` ou `$speckit-...`). Emitir o bloco sozinho não executa o gancho.
- Se nenhum gancho estiver registrado ou se `.specify/extensions.yml` não existir, ignore a etapa em silêncio
