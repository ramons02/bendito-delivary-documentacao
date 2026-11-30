---
description: Executa o fluxo de planejamento de implementação usando o template de plano para gerar artefatos de design.
handoffs:
  - label: Criar Tarefas
    agent: speckit.tasks
    prompt: Divida o plano em tarefas
    send: true
  - label: Criar Checklist
    agent: speckit.checklist
    prompt: Crie uma checklist para o seguinte domínio...
---

## Entrada do usuário

```text
$ARGUMENTS
```

Você **DEVE** considerar a entrada do usuário antes de prosseguir (se não estiver vazia).

## Verificações antes da execução

**Verificar ganchos de extensão (antes do planejamento)**:
- Verifique se `.specify/extensions.yml` existe na raiz do projeto.
- Se existir, leia o arquivo e procure entradas na chave `ganchos.before_plan`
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

1. **Configuração**: Execute `.specify/scripts/bash/setup-plan.sh --json` a partir da raiz do repositório e interprete o JSON para obter FEATURE_SPEC, IMPL_PLAN, SPECS_DIR, BRANCH. Para aspas simples em argumentos como "I'm Groot", use a sintaxe de escape: por exemplo 'I'\''m Groot' (ou aspas duplas, se possível: "I'm Groot").

2. **Carregar contexto**: Leia FEATURE_SPEC e `.specify/memory/constitution.md`. Carregue o template de IMPL_PLAN (já copiado).

3. **Executar fluxo do plano**: Siga a estrutura do template IMPL_PLAN para:
   - Preencher Technical Context (marque incógnitas como "NEEDS CLARIFICATION")
   - Preencher a seção Constitution Check a partir da constituição
   - Avaliar gates (ERRO se houver violações injustificadas)
   - Fase 0: Gerar research.md (resolver todas as marcações NEEDS CLARIFICATION)
   - Fase 1: Gerar data-model.md, contracts/, quickstart.md
   - Reavaliar Constitution Check após o design

## Ganchos obrigatórios após a execução

**Você DEVE concluir esta seção antes de reportar a conclusão ao usuário.**

Verifique se `.specify/extensions.yml` existe na raiz do projeto.
- Se não existir, ou se nenhum gancho estiver registrado em `ganchos.after_plan`, pule para o Relatório de conclusão.
- Se existir, leia o arquivo e procure entradas na chave `ganchos.after_plan`.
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
    Para executar: `/{command}
    ```

## Relatório de conclusão

O comando termina após o design da Fase 1. Reporte a branch, o caminho de IMPL_PLAN e os artefatos gerados.

## Fases

### Fase 0: Esboço e Pesquisa

1. **Extrair incógnitas do Technical Context** acima:
   - Para cada NEEDS CLARIFICATION → tarefa de pesquisa
   - Para cada dependência → tarefa de boas práticas
   - Para cada integração → tarefa de padrões

2. **Gerar e despachar agentes de pesquisa**:

   ```text
   Para cada incógnita do contexto técnico:
     Tarefa: "Pesquisar {unknown} para o contexto da funcionalidade"
   Para cada escolha de tecnologia:
     Tarefa: "Buscar as boas práticas de {tech} em {domain}"
   ```

3. **Consolidar descobertas** em `research.md` usando o formato:
   - Decision: [o que foi escolhido]
   - Rationale: [por que foi escolhido]
   - Alternatives considered: [o que mais foi avaliado]

**Saída**: research.md com todas as marcações NEEDS CLARIFICATION resolvidas

### Fase 1: Design e Contratos

**Pré-requisitos:** `research.md` completo

1. **Extrair entidades da especificação da funcionalidade** → `data-model.md`:
   - Nome da entidade, campos, relacionamentos
   - Regras de validação dos requisitos
   - Transições de estado, se aplicável

2. **Definir contratos de interface** (se o projeto tiver interfaces externas) → `/contracts/`:
   - Identifique quais interfaces o projeto expõe para usuários ou outros sistemas
   - Documente o formato de contrato apropriado para o tipo de projeto
   - Exemplos: APIs públicas para bibliotecas, esquemas de comando para ferramentas CLI, endpoints para serviços web, gramáticas para parsers, contratos de UI para aplicações
   - Pule se o projeto for puramente interno (scripts de build, ferramentas pontuais etc.)

3. **Criar guia de validação quickstart** → `quickstart.md`:
   - Documente cenários de validação executáveis que comprovem que a funcionalidade funciona de ponta a ponta
   - Inclua pré-requisitos, comandos de configuração, comandos de teste/execução e resultados esperados
   - Use links ou referências para contratos e detalhes do modelo de dados em vez de duplicá-los
   - Não inclua código completo de implementação, corpos de model/service/controller, migrations ou suítes completas de teste
   - Mantenha este artefato como um guia de validação/execução; detalhes de implementação pertencem a `tasks.md` e à fase de implementação

**Saída**: data-model.md, /contracts/*, quickstart.md

## Regras principais

- Use caminhos absolutos para operações no sistema de arquivos; use caminhos relativos ao projeto para referências na documentação
- ERRO em falhas de gate ou esclarecimentos não resolvidos

## Concluído quando

- [ ] Fluxo do plano executado e artefatos de design gerados
- [ ] Ganchos de extensão despachados ou ignorados conforme as regras em Ganchos obrigatórios após a execução acima
- [ ] Conclusão reportada ao usuário com branch, caminho do plano e artefatos gerados
