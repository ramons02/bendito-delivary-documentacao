---
description: Executa uma análise não destrutiva de consistência e de qualidade entre os artefatos spec.md, plan.md e tasks.md após a geração das tarefas.
---

## Entrada do usuário

```text
$ARGUMENTS
```

Você **DEVE** considerar a entrada do usuário antes de prosseguir (se ela não estiver vazia).

## Verificações antes da execução

**Verificação de ganchos de extensão (antes da análise)**:
- Verifique se `.specify/extensions.yml` existe na raiz do projeto.
- Se existir, leia o arquivo e procure entradas sob a chave `ganchos.before_analyze`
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

    Aguarde o resultado do comando do gancho antes de prosseguir para o objetivo.
    ```
    Depois de emitir o bloco acima, você DEVE realmente invocar o gancho e aguardar a sua conclusão antes de continuar. Execute-o do mesmo modo que você executaria o comando nesta sessão de agente (a invocação pode ser diferente do identificador literal `{command}` mostrado acima, por exemplo, um agente em modo skills o executa como `/skill:speckit-...` ou `$speckit-...`). Emitir o bloco sozinho não executa o gancho.
- Se nenhum gancho estiver registrado ou se `.specify/extensions.yml` não existir, ignore a etapa em silêncio

## Objetivo

Identificar inconsistências, duplicações, ambiguidades e itens subespecificados entre os três artefatos centrais (`spec.md`, `plan.md`, `tasks.md`) antes da implementação. Este comando DEVE ser executado apenas depois que `/speckit.tasks` tiver produzido com sucesso um `tasks.md` completo.

## Restrições de operação

**ESTRITAMENTE SOMENTE LEITURA**: **Não** modifique nenhum arquivo. Produza um relatório de análise estruturado. Ofereça um plano de correção opcional (o usuário precisa aprovar explicitamente antes que quaisquer comandos de edição posteriores sejam invocados manualmente).

**Autoridade da constituição**: A constituição do projeto (`.specify/memory/constitution.md`) é **não negociável** dentro deste escopo de análise. Conflitos com a constituição são automaticamente CRÍTICOS e exigem ajuste da especificação, do plano ou das tarefas, não diluição, reinterpretação nem omissão silenciosa do princípio. Se um princípio em si precisar mudar, isso deve ocorrer em uma atualização de constituição separada e explícita, fora de `/speckit.analyze`.

## Etapas de execução

### 1. Inicializar o contexto da análise

Execute `.specify/scripts/bash/check-prerequisites.sh --json --require-tasks --include-tasks` uma vez a partir da raiz do repositório e leia o JSON para obter FEATURE_DIR e AVAILABLE_DOCS. Derive os caminhos absolutos:

- SPEC = FEATURE_DIR/spec.md
- PLAN = FEATURE_DIR/plan.md
- TASKS = FEATURE_DIR/tasks.md

Aborte com uma mensagem de erro se algum arquivo obrigatório estiver ausente (oriente o usuário a executar o comando de pré-requisito que falta).
Para aspas simples em argumentos como "I'm Groot", use a sintaxe de escape, por exemplo 'I'\''m Groot' (ou use aspas duplas, se possível: "I'm Groot").

### 2. Carregar os artefatos (divulgação progressiva)

Carregue apenas o contexto mínimo necessário de cada artefato:

**De spec.md:**

- Visão geral e contexto
- Requisitos funcionais
- Critérios de sucesso (resultados mensuráveis, por exemplo, desempenho, segurança, disponibilidade, sucesso do usuário, impacto no negócio)
- Histórias de usuário
- Casos de borda (se existirem)

**De plan.md:**

- Escolhas de arquitetura e de stack
- Referências ao modelo de dados
- Fases
- Restrições técnicas

**De tasks.md:**

- IDs das tarefas
- Descrições
- Agrupamento por fase
- Marcadores de paralelismo [P]
- Caminhos de arquivo referenciados

**Da constituição:**

- Carregue `.specify/memory/constitution.md` para validar os princípios

### 3. Construir os modelos semânticos

Crie representações internas (não inclua artefatos brutos na saída):

- **Inventário de requisitos**: para cada Requisito Funcional (FR-###) e cada Critério de Sucesso (SC-###), registre uma chave estável. Use o identificador explícito FR-/SC- como chave primária quando ele existir e, opcionalmente, derive também um slug em forma de frase imperativa para legibilidade (por exemplo, "User can upload file" vira `user-can-upload-file`). Inclua apenas os Critérios de Sucesso que exijam trabalho construível (por exemplo, infraestrutura de teste de carga, ferramentas de auditoria de segurança) e exclua métricas de resultado pós-lançamento e KPIs de negócio (por exemplo, "Reduzir chamados de suporte em 50%").
- **Inventário de histórias e ações de usuário**: ações discretas do usuário com critérios de aceitação
- **Mapeamento de cobertura das tarefas**: mapeie cada tarefa para um ou mais requisitos ou histórias (inferência por palavra-chave ou por padrões de referência explícita, como IDs ou trechos de frase)
- **Conjunto de regras da constituição**: extraia os nomes dos princípios e as declarações normativas MUST/SHOULD

### 4. Passagens de detecção (análise eficiente em tokens)

Concentre-se em achados de alto sinal. Limite a 50 achados no total e agregue o restante em um resumo de excedentes.

#### A. Detecção de duplicação

- Identifique requisitos quase duplicados
- Marque a redação de menor qualidade para consolidação

#### B. Detecção de ambiguidade

- Sinalize adjetivos vagos (rápido, escalável, seguro, intuitivo, robusto) sem critérios mensuráveis
- Sinalize placeholders não resolvidos (TODO, TKTK, ???, `<placeholder>`, etc.)

#### C. Subespecificação

- Requisitos com verbos, mas sem objeto ou sem resultado mensurável
- Histórias de usuário sem alinhamento com critérios de aceitação
- Tarefas que referenciam arquivos ou componentes não definidos na especificação ou no plano

#### D. Alinhamento com a constituição

- Qualquer requisito ou elemento do plano que conflite com um princípio MUST
- Seções obrigatórias ou portões de qualidade da constituição que estejam ausentes

#### E. Lacunas de cobertura

- Requisitos sem nenhuma tarefa associada
- Tarefas sem requisito ou história mapeada
- Critérios de Sucesso que exigem trabalho construível (desempenho, segurança, disponibilidade) e não se refletem nas tarefas

#### F. Inconsistência

- Deriva de terminologia (o mesmo conceito nomeado de formas diferentes entre os arquivos)
- Entidades de dados referenciadas no plano, mas ausentes na especificação (ou o contrário)
- Contradições na ordem das tarefas (por exemplo, tarefas de integração antes das tarefas de configuração básica, sem nota sobre a dependência)
- Requisitos conflitantes (por exemplo, um exige Next.js enquanto o outro especifica Vue)

### 5. Atribuição de severidade

Use esta heurística para priorizar os achados:

- **CRÍTICO**: viola um princípio MUST da constituição, artefato central da especificação ausente, ou requisito sem nenhuma cobertura que bloqueie a funcionalidade básica
- **ALTO**: requisito duplicado ou conflitante, atributo de segurança ou de desempenho ambíguo, critério de aceitação não testável
- **MÉDIO**: deriva de terminologia, falta de cobertura de tarefas não funcionais, caso de borda subespecificado
- **BAIXO**: melhorias de estilo e de redação, redundância menor que não afeta a ordem de execução

### 6. Produzir o relatório compacto de análise

Produza um relatório em Markdown (sem gravar arquivos) com a seguinte estrutura:

## Relatório de análise da especificação

| ID | Categoria | Severidade | Local(is) | Resumo | Recomendação |
|----|----------|----------|-------------|---------|----------------|
| A1 | Duplicação | ALTO | spec.md:L120-134 | Dois requisitos semelhantes ... | Unifique a redação; mantenha a versão mais clara |

(Adicione uma linha por achado; gere IDs estáveis com o prefixo da inicial da categoria.)

**Tabela de resumo de cobertura:**

| Chave do requisito | Tem tarefa? | IDs das tarefas | Observações |
|-----------------|-----------|----------|-------|

**Problemas de alinhamento com a constituição:** (se houver)

**Tarefas não mapeadas:** (se houver)

**Métricas:**

- Total de requisitos
- Total de tarefas
- Cobertura % (requisitos com 1 ou mais tarefas)
- Contagem de ambiguidades
- Contagem de duplicações
- Contagem de problemas críticos

### 7. Fornecer as próximas ações

No fim do relatório, emita um bloco conciso de próximas ações:

- Se existirem problemas CRÍTICOS: recomende resolvê-los antes de `/speckit.implement`
- Se houver apenas problemas BAIXOS ou MÉDIOS: o usuário pode prosseguir, mas recebe sugestões de melhoria
- Forneça sugestões explícitas de comandos, por exemplo: "Execute /speckit.specify com refinamento", "Execute /speckit.plan para ajustar a arquitetura", "Edite tasks.md manualmente para adicionar cobertura para 'performance-metrics'"

### 8. Oferecer correção

Pergunte ao usuário: "Você quer que eu sugira edições concretas de correção para os N principais problemas?" (**Não** aplique as edições automaticamente.)

### 9. Verificar ganchos de extensão

Após o relatório, verifique se `.specify/extensions.yml` existe na raiz do projeto.
- Se existir, leia o arquivo e procure entradas sob a chave `ganchos.after_analyze`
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

## Princípios de operação

### Eficiência de contexto

- **Mínimo de tokens de alto sinal**: concentre-se em achados acionáveis, não em documentação exaustiva
- **Divulgação progressiva**: carregue os artefatos de forma incremental; não despeje todo o conteúdo na análise
- **Saída eficiente em tokens**: limite a tabela de achados a 50 linhas; resuma o excedente
- **Resultados determinísticos**: reexecutar sem alterações deve produzir IDs e contagens consistentes

### Diretrizes de análise

- **NUNCA modifique arquivos** (esta análise é somente leitura)
- **NUNCA invente seções ausentes** (se algo estiver ausente, informe com precisão)
- **Priorize violações da constituição** (elas são sempre CRÍTICAS)
- **Prefira exemplos a regras exaustivas** (cite instâncias específicas, não padrões genéricos)
- **Relate zero problemas com naturalidade** (emita um relatório de sucesso com estatísticas de cobertura)

## Contexto

$ARGUMENTS
