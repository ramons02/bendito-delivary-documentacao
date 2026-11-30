---
description: Gera um tasks.md acionável e ordenado por dependências para a funcionalidade, com base nos artefatos de design disponíveis.
handoffs:
  - label: Analisar Consistência
    agent: speckit.analyze
    prompt: Execute uma análise de consistência do projeto
    send: true
  - label: Implementar Projeto
    agent: speckit.implement
    prompt: Inicie a implementação em fases
    send: true
---

## Entrada do usuário

```text
$ARGUMENTS
```

Você **DEVE** considerar a entrada do usuário antes de prosseguir (se não estiver vazia).

## Verificações antes da execução

**Verificar ganchos de extensão (antes da geração de tarefas)**:
- Verifique se `.specify/extensions.yml` existe na raiz do projeto.
- Se existir, leia o arquivo e procure entradas na chave `ganchos.before_tasks`
- Se o YAML não puder ser interpretado ou for inválido, ignore a verificação de ganchos silenciosamente e continue normalmente
- Filtre os ganchos em que `enabled` seja explicitamente `false`. Trate ganchos sem o campo `enabled` como habilitados por padrão.
- Para cada gancho restante, **não** tente interpretar ou avaliar expressões `condition` dos ganchos:
  - Se o gancho não tiver o campo `condition`, ou se ele for nulo/vazio, trate o gancho como executável
  - Se o gancho definir uma `condition` não vazia, pule o gancho e deixe a avaliação da condição para a implementação do HookExecutor
- Para cada gancho executável, produza a saída a seguir com base no sinalizador `optional`:
  - **Gancho opcional** (`optional: true`):
    ```
    ## Extension Ganchos

    **Gancho opcional prévio**: {extension}
    Comando: `/{command}`
    Descrição: {description}

    Prompt: {prompt}
    Para executar: `/{command}`
    ```
  - **Gancho obrigatório** (`optional: false`):
    ```
    ## Extension Ganchos

    **Gancho automático prévio**: {extension}
    Executando: `/{command}`
    EXECUTE_COMMAND: {command}

    Aguarde o resultado do comando do gancho antes de prosseguir para o roteiro.
    ```
    Após emitir o bloco acima, você DEVE realmente invocar o gancho e aguardar sua conclusão antes de continuar. Execute-o da mesma forma que executaria o comando nesta sessão (a invocação pode ser diferente do identificador literal `{command}` mostrado acima, por exemplo, um agente em modo de skills o executa como `/skill:speckit-...` ou `$speckit-...`). Emitir o bloco sozinho não executa o gancho.
- Se nenhum gancho estiver registrado ou se `.specify/extensions.yml` não existir, pule silenciosamente

## Esboço

1. **Configuração**: Execute `.specify/scripts/bash/setup-tasks.sh --json` a partir da raiz do repositório e interprete FEATURE_DIR, TASKS_TEMPLATE_CONTENT, TASKS_TEMPLATE e a lista AVAILABLE_DOCS. `FEATURE_DIR` e `TASKS_TEMPLATE` devem ser caminhos absolutos quando fornecidos. `AVAILABLE_DOCS` é uma lista de nomes de documentos/caminhos relativos disponíveis em `FEATURE_DIR` (por exemplo `research.md` ou `contracts/`). Para aspas simples em argumentos como "I'm Groot", use a sintaxe de escape: por exemplo 'I'\''m Groot' (ou aspas duplas, se possível: "I'm Groot").

2. **Carregar documentos de design**: Leia a partir de FEATURE_DIR:
   - **Obrigatório**: plan.md (stack técnica, bibliotecas, estrutura), spec.md (histórias de usuário com prioridades)
   - **Opcional**: data-model.md (entidades), contracts/ (contratos de interface), research.md (decisões), quickstart.md (cenários de teste)
   - **SE EXISTIR**: Carregue `.specify/memory/constitution.md` para princípios do projeto e restrições de governança
   - Observação: Nem todos os projetos têm todos os documentos. Gere tarefas com base no que estiver disponível.

3. **Executar fluxo de geração de tarefas**:
   - Carregue plan.md e extraia stack técnica, bibliotecas e estrutura do projeto
   - Carregue spec.md e extraia histórias de usuário com suas prioridades (P1, P2, P3 etc.)
   - Se data-model.md existir: Extraia entidades e mapeie para histórias de usuário
   - Se contracts/ existir: Mapeie contratos de interface para histórias de usuário
   - Se research.md existir: Extraia decisões para tarefas de configuração
   - Gere tarefas organizadas por história de usuário (veja Regras de geração de tarefas abaixo)
   - Gere grafo de dependências mostrando a ordem de conclusão das histórias de usuário
   - Crie exemplos de execução paralela por história de usuário
   - Valide a completude das tarefas (cada história de usuário tem todas as tarefas necessárias, testável de forma independente)

4. **Gerar tasks.md**: Use TASKS_TEMPLATE_CONTENT (da saída JSON acima) como estrutura. Para compatibilidade com scripts de configuração mais antigos que omitem TASKS_TEMPLATE_CONTENT, leia TASKS_TEMPLATE em vez disso. Preencha com:
   - Nome correto da funcionalidade de plan.md
   - Fase 1: Tarefas de configuração (inicialização do projeto)
   - Fase 2: Tarefas fundamentais (pré-requisitos bloqueantes para todas as histórias de usuário)
   - Fase 3+: Uma fase por história de usuário (em ordem de prioridade de spec.md)
   - Cada fase inclui: objetivo da história, critérios de teste independente, testes (se solicitados), tarefas de implementação
   - Fase Final: Polimento e preocupações transversais
   - Todas as tarefas devem seguir o formato estrito de checklist (veja Regras de geração de tarefas abaixo)
   - Caminhos de arquivo claros para cada tarefa
   - Seção de dependências mostrando a ordem de conclusão das histórias
   - Exemplos de execução paralela por história
   - Seção de estratégia de implementação (MVP primeiro, entrega incremental)

## Ganchos obrigatórios após a execução

**Você DEVE concluir esta seção antes de reportar a conclusão ao usuário.**

Verifique se `.specify/extensions.yml` existe na raiz do projeto.
- Se não existir, ou se nenhum gancho estiver registrado em `ganchos.after_tasks`, pule para o Relatório de conclusão.
- Se existir, leia o arquivo e procure entradas na chave `ganchos.after_tasks`.
- Se o YAML não puder ser interpretado ou for inválido, ignore a verificação de ganchos silenciosamente e continue para o Relatório de conclusão.
- Filtre os ganchos em que `enabled` seja explicitamente `false`. Trate ganchos sem o campo `enabled` como habilitados por padrão.
- Para cada gancho restante, **não** tente interpretar ou avaliar expressões `condition` dos ganchos:
  - Se o gancho não tiver o campo `condition`, ou se ele for nulo/vazio, trate o gancho como executável
  - Se o gancho definir uma `condition` não vazia, pule o gancho e deixe a avaliação da condição para a implementação do HookExecutor
- Para cada gancho executável, produza a saída a seguir com base no sinalizador `optional`:
  - **Gancho obrigatório** (`optional: false`) - **Você DEVE emitir `EXECUTE_COMMAND:` para cada gancho obrigatório**:
    ```
    ## Extension Ganchos

    **Gancho automático**: {extension}
    Executando: `/{command}`
    EXECUTE_COMMAND: {command}
    ```
    Após emitir o bloco acima, você DEVE realmente invocar o gancho e aguardar sua conclusão antes de continuar. Execute-o da mesma forma que executaria o comando nesta sessão (a invocação pode ser diferente do identificador literal `{command}` mostrado acima, por exemplo, um agente em modo de skills o executa como `/skill:speckit-...` ou `$speckit-...`). Emitir o bloco sozinho não executa o gancho.
  - **Gancho opcional** (`optional: true`):
    ```
    ## Extension Ganchos

    **Gancho opcional**: {extension}
    Comando: `/{command}`
    Descrição: {description}

    Prompt: {prompt}
    Para executar: `/{command}`
    ```

## Relatório de conclusão

Apresente o caminho para o tasks.md gerado e um resumo:
- Contagem total de tarefas
- Contagem de tarefas por história de usuário
- Oportunidades de paralelismo identificadas
- Critérios de teste independente para cada história
- Escopo de MVP sugerido (tipicamente apenas a História de Usuário 1)
- Validação de formato: Confirme que TODAS as tarefas seguem o formato de checklist (checkbox, ID, rótulos, caminhos de arquivo)

Contexto para geração de tarefas: $ARGUMENTS

O tasks.md deve ser imediatamente executável: cada tarefa deve ser específica o suficiente para que possa ser concluída sem contexto adicional.

## Regras de geração de tarefas

**CRÍTICO**: As tarefas DEVEM ser organizadas por história de usuário para permitir implementação e testes independentes.

**Testes são OPCIONAIS**: Gere tarefas de teste apenas se explicitamente solicitado na especificação da funcionalidade ou se o usuário solicitar abordagem TDD.

### Formato de checklist (obrigatório)

Toda tarefa DEVE seguir estritamente este formato:

```text
- [ ] [TaskID] [P?] [Story?] Descrição com caminho de arquivo
```

**Componentes do Formato**:

1. **Checkbox**: SEMPRE comece com `- [ ]` (checkbox markdown)
2. **Task ID**: Número sequencial (T001, T002, T003...) na ordem de execução
3. **Marcador [P]**: Inclua APENAS se a tarefa for paralelizável (arquivos diferentes, sem dependências de tarefas incompletas)
4. **Rótulo [Story]**: OBRIGATÓRIO apenas para tarefas da fase de história de usuário
   - Formato: [US1], [US2], [US3] etc. (mapeia para histórias de usuário de spec.md)
   - Fase de configuração: SEM rótulo de história
   - Fase fundamental: SEM rótulo de história
   - Fases de História de Usuário: DEVEM ter rótulo de história
   - Fase de polimento: SEM rótulo de história
5. **Descrição**: Ação clara com caminho de arquivo exato

**Exemplos**:

- CORRETO: `- [ ] T001 Criar estrutura do projeto conforme plano de implementação`
- CORRETO: `- [ ] T005 [P] Implementar middleware de autenticação em src/middleware/auth.py`
- CORRETO: `- [ ] T012 [P] [US1] Criar modelo User em src/models/user.py`
- CORRETO: `- [ ] T014 [US1] Implementar UserService em src/services/user_service.py`
- INCORRETO: `- [ ] Criar modelo User` (faltando ID e rótulo de história)
- INCORRETO: `T001 [US1] Criar modelo` (faltando checkbox)
- INCORRETO: `- [ ] [US1] Criar modelo User` (faltando Task ID)
- INCORRETO: `- [ ] T001 [US1] Criar modelo` (faltando caminho de arquivo)

### Organização das tarefas

1. **A partir das Histórias de Usuário (spec.md)**: ORGANIZAÇÃO PRINCIPAL:
   - Cada história de usuário (P1, P2, P3...) recebe sua própria fase
   - Mapeie todos os componentes relacionados para sua história:
     - Modelos necessários para aquela história
     - Serviços necessários para aquela história
     - Interfaces/UI necessárias para aquela história
     - Se testes forem solicitados: Testes específicos para aquela história
   - Marque dependências entre histórias (a maioria das histórias deve ser independente)

2. **A partir de Contratos**:
   - Mapeie cada contrato de interface → para a história de usuário que ele atende
   - Se testes forem solicitados: Cada contrato de interface → tarefa de teste de contrato [P] antes da implementação na fase daquela história

3. **A partir do Modelo de Dados**:
   - Mapeie cada entidade para a(s) história(s) de usuário que precisam dela
   - Se a entidade atender múltiplas histórias: Coloque na história mais cedo ou na fase de Configuração
   - Relacionamentos → tarefas de camada de serviço na fase apropriada da história

4. **A partir de Configuração/Infraestrutura**:
   - Infraestrutura compartilhada → Fase de Configuração (Fase 1)
   - Tarefas fundamentais/bloqueantes → Fase Fundamental (Fase 2)
   - Configuração específica da história → dentro da fase daquela história

### Estrutura de Fases

- **Fase 1**: Configuração (inicialização do projeto)
- **Fase 2**: Fundamental (pré-requisitos bloqueantes: DEVE ser concluída antes das histórias de usuário)
- **Fase 3+**: Histórias de Usuário em ordem de prioridade (P1, P2, P3...)
  - Dentro de cada história: Testes (se solicitados) → Modelos → Serviços → Endpoints → Integração
  - Cada fase deve ser um incremento completo e testável de forma independente
- **Fase Final**: Polimento e Preocupações Transversais

## Concluído quando

- [ ] tasks.md gerado com todas as fases, IDs de tarefa e caminhos de arquivo
- [ ] Ganchos de extensão despachados ou ignorados conforme as regras em Ganchos obrigatórios após a execução acima
- [ ] Conclusão reportada ao usuário com contagem de tarefas, detalhamento por história e escopo de MVP
