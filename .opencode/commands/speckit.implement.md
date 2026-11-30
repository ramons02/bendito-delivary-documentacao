---
description: Executa o plano de implementação processando e executando todas as tarefas definidas em tasks.md
---

## Entrada do usuário

```text
$ARGUMENTS
```

Você **DEVE** considerar a entrada do usuário antes de prosseguir (se ela não estiver vazia).

## Verificações antes da execução

**Verificação de ganchos de extensão (antes da implementação)**:
- Verifique se `.specify/extensions.yml` existe na raiz do projeto.
- Se existir, leia o arquivo e procure entradas sob a chave `ganchos.before_implement`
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

2. **Verificar o status dos checklists** (se FEATURE_DIR/checklists/ existir):
   - Trate os marcadores dos checklists como um portão somente leitura: leia o estado das caixas de seleção, informe o status e pergunte antes de prosseguir quando necessário; **não** modifique os arquivos nem os marcadores dos checklists
   - `checklists/requirements.md` é o checklist de qualidade da especificação mantido por `/speckit.specify` e `/speckit.clarify`; os checklists personalizados gerados por `/speckit.checklist` são artefatos de revisão da qualidade dos requisitos, de responsabilidade do revisor
   - Para checklists personalizados, `[x]` significa que o revisor concluiu que o critério de qualidade dos requisitos foi atendido; isso **não** significa que o trabalho de implementação está concluído
   - Leia todos os arquivos de checklist no diretório checklists/
   - Para cada checklist, conte:
     - Total de itens: todas as linhas que correspondem a `- [ ]` ou `- [X]` ou `- [x]`
     - Itens marcados: linhas que correspondem a `- [X]` ou `- [x]`
     - Itens não marcados: linhas que correspondem a `- [ ]`
   - Crie uma tabela de status:

     ```text
     | Checklist | Total | Marcados | Não marcados | Status |
     |-----------|-------|---------|-----------|--------|
     | ux.md     | 12    | 12      | 0         | OK      |
     | test.md   | 8     | 5       | 3         | FALHA   |
     | security.md | 6   | 6       | 0         | OK      |
     ```

   - Calcule o status geral:
     - **OK**: todos os checklists têm 0 itens não marcados
     - **FALHA**: um ou mais checklists têm itens não marcados

   - **Se algum checklist tiver itens não marcados**:
     - Exiba a tabela com as contagens de itens não marcados
     - **PARE** e pergunte: "Alguns checklists têm itens não marcados. Você quer prosseguir com a implementação mesmo assim? (sim/não)"
     - Aguarde a resposta do usuário antes de continuar
     - Se o usuário disser "no", "wait" ou "stop" (respostas literais em inglês), interrompa a execução
     - Se o usuário disser "yes", "proceed" ou "continue" (ou "sim", "prossiga", "continue"), vá para a etapa 3

   - **Se todos os checklists estiverem marcados**:
     - Exiba a tabela mostrando que todos os checklists passaram
     - Prossiga automaticamente para a etapa 3

3. Carregue e analise o contexto de implementação:
   - **OBRIGATÓRIO**: leia tasks.md para obter a lista completa de tarefas e o plano de execução
   - **OBRIGATÓRIO**: leia plan.md para obter a stack de tecnologia, a arquitetura e a estrutura de arquivos
   - **SE EXISTIR**: leia data-model.md para obter entidades e relacionamentos
   - **SE EXISTIR**: leia contracts/ para obter as especificações de API e os requisitos de teste
   - **SE EXISTIR**: leia research.md para obter as decisões e restrições técnicas
   - **SE EXISTIR**: leia .specify/memory/constitution.md para obter as restrições de governança
   - **SE EXISTIR**: leia quickstart.md para obter os cenários de integração

4. **Verificação da configuração do projeto**:
   - **OBRIGATÓRIO**: criar e verificar os arquivos de ignore com base na configuração real do projeto:

   **Lógica de detecção e criação**:
   - Verifique se o comando abaixo tem sucesso para determinar se o repositório é um repositório git (se for, crie e verifique o .gitignore):

     ```sh
     git rev-parse --git-dir 2>/dev/null
     ```

   - Verifique se existe Dockerfile* ou se há Docker no plan.md, então crie e verifique o .dockerignore
   - Verifique se existe .eslintrc*, então crie e verifique o .eslintignore
   - Verifique se existe eslint.config.*, então garanta que as entradas `ignores` da configuração cubram os padrões necessários
   - Verifique se existe .prettierrc*, então crie e verifique o .prettierignore
   - Verifique se existe .npmrc ou package.json, então crie e verifique o .npmignore (se houver publicação)
   - Verifique se existem arquivos terraform (*.tf), então crie e verifique o .terraformignore
   - Verifique se o .helmignore é necessário (charts helm presentes), então crie e verifique o .helmignore

   **Se o arquivo de ignore já existir**: verifique se ele contém os padrões essenciais e acrescente apenas os padrões críticos que faltarem
   **Se o arquivo de ignore não existir**: crie com o conjunto completo de padrões para a tecnologia detectada

   **Padrões comuns por tecnologia** (a partir da stack definida no plan.md):
   - **Node.js/JavaScript/TypeScript**: `node_modules/`, `dist/`, `build/`, `*.log`, `.env*`
   - **Python**: `__pycache__/`, `*.pyc`, `.venv/`, `venv/`, `dist/`, `*.egg-info/`
   - **Java**: `target/`, `*.class`, `*.jar`, `.gradle/`, `build/`
   - **C#/.NET**: `bin/`, `obj/`, `*.user`, `*.suo`, `packages/`
   - **Go**: `*.exe`, `*.test`, `vendor/`, `*.out`
   - **Ruby**: `.bundle/`, `log/`, `tmp/`, `*.gem`, `vendor/bundle/`
   - **PHP**: `vendor/`, `*.log`, `*.cache`, `*.env`
   - **Rust**: `target/`, `debug/`, `release/`, `*.rs.bk`, `*.rlib`, `*.prof*`, `.idea/`, `*.log`, `.env*`
   - **Kotlin**: `build/`, `out/`, `.gradle/`, `.idea/`, `*.class`, `*.jar`, `*.iml`, `*.log`, `.env*`
   - **C++**: `build/`, `bin/`, `obj/`, `out/`, `*.o`, `*.so`, `*.a`, `*.exe`, `*.dll`, `.idea/`, `*.log`, `.env*`
   - **C**: `build/`, `bin/`, `obj/`, `out/`, `*.o`, `*.a`, `*.so`, `*.exe`, `*.dll`, `autom4te.cache/`, `config.status`, `config.log`, `.idea/`, `*.log`, `.env*`
   - **Swift**: `.build/`, `DerivedData/`, `*.swiftpm/`, `Packages/`
   - **R**: `.Rproj.user/`, `.Rhistory`, `.RData`, `.Ruserdata`, `*.Rproj`, `packrat/`, `renv/`
   - **Universal**: `.DS_Store`, `Thumbs.db`, `*.tmp`, `*.swp`, `.vscode/`, `.idea/`

   **Padrões específicos por ferramenta**:
   - **Docker**: `node_modules/`, `.git/`, `Dockerfile*`, `.dockerignore`, `*.log*`, `.env*`, `coverage/`
   - **ESLint**: `node_modules/`, `dist/`, `build/`, `coverage/`, `*.min.js`
   - **Prettier**: `node_modules/`, `dist/`, `build/`, `coverage/`, `package-lock.json`, `yarn.lock`, `pnpm-lock.yaml`
   - **Terraform**: `.terraform/`, `*.tfstate*`, `*.tfvars`, `.terraform.lock.hcl`
   - **Kubernetes/k8s**: `*.secret.yaml`, `secrets/`, `.kube/`, `kubeconfig*`, `*.key`, `*.crt`

5. Leia a estrutura de tasks.md e extraia:
   - **Fases das tarefas**: configuração inicial, testes, núcleo, integração, acabamento
   - **Dependências das tarefas**: regras de execução sequencial e paralela
   - **Detalhes das tarefas**: ID, descrição, caminhos de arquivo, marcadores de paralelismo [P]
   - **Fluxo de execução**: ordem e requisitos de dependência

6. Execute a implementação seguindo o plano de tarefas:
   - **Execução fase por fase**: conclua cada fase antes de passar para a seguinte
   - **Respeite as dependências**: execute as tarefas sequenciais em ordem; tarefas paralelas [P] podem ser executadas em conjunto
   - **Siga a abordagem TDD**: execute as tarefas de teste antes das tarefas de implementação correspondentes
   - **Coordenação por arquivo**: tarefas que afetam os mesmos arquivos devem ser executadas em sequência
   - **Pontos de verificação**: valide a conclusão de cada fase antes de prosseguir

7. Regras de execução da implementação:
   - **Configuração primeiro**: inicialize a estrutura do projeto, as dependências e a configuração
   - **Testes antes do código**: quando for necessário escrever testes para contratos, entidades e cenários de integração
   - **Desenvolvimento do núcleo**: implemente modelos, serviços, comandos de CLI e endpoints
   - **Trabalho de integração**: conexões com banco de dados, middleware, logging, serviços externos
   - **Acabamento e validação**: testes de unidade, otimização de desempenho, documentação

8. Acompanhamento de progresso e tratamento de erros:
   - Informe o progresso após cada tarefa concluída
   - Interrompa a execução se alguma tarefa não paralela falhar
   - Para tarefas paralelas [P], continue com as tarefas que deram certo e informe as que falharam
   - Forneça mensagens de erro claras, com contexto para depuração
   - Sugira próximos passos caso a implementação não possa prosseguir
   - **IMPORTANTE**: para tarefas concluídas, marque a tarefa como [X] no arquivo de tarefas.

9. Validação da conclusão:
   - Verifique se todas as tarefas obrigatórias foram concluídas
   - Verifique se as funcionalidades implementadas correspondem à especificação original
   - Valide se os testes passam e se a cobertura atende aos requisitos
   - Confirme se a implementação segue o plano técnico

Observação: este comando pressupõe que exista um detalhamento completo de tarefas em tasks.md. Se as tarefas estiverem incompletas ou ausentes, sugira executar `/speckit.tasks` primeiro para regenerar a lista de tarefas.

## Ganchos obrigatórios após a execução

**Você DEVE concluir esta seção antes de relatar a conclusão ao usuário.**

Verifique se `.specify/extensions.yml` existe na raiz do projeto.
- Se não existir, ou se nenhum gancho estiver registrado sob `ganchos.after_implement`, vá para o Relatório de conclusão.
- Se existir, leia o arquivo e procure entradas sob a chave `ganchos.after_implement`.
- Se o YAML não puder ser interpretado ou estiver inválido, ignore a verificação de ganchos em silêncio e continue para o Relatório de conclusão.
- Descarte ganchos cujo campo `enabled` seja explicitamente `false`. Trate ganchos sem o campo `enabled` como habilitados por padrão.
- Para cada gancho restante, **não** tente interpretar nem avaliar as expressões de `condition`:
  - Se o gancho não tiver o campo `condition`, ou se ele for nulo ou vazio, trate o gancho como executável
  - Se o gancho definir um `condition` não vazio, ignore o gancho e deixe a avaliação da condição para a implementação do HookExecutor
- Para cada gancho executável, emita a saída abaixo conforme o sinalizador `optional`:
  - **Gancho obrigatório** (`optional: false`), **você DEVE emitir `EXECUTE_COMMAND:` para cada gancho obrigatório**:
    ```
    ## Ganchos de extensão

    **Gancho automático**: {extension}
    Executando: `/{command}`
    EXECUTE_COMMAND: {command}
    ```
    Depois de emitir o bloco acima, você DEVE realmente invocar o gancho e aguardar a sua conclusão antes de continuar. Execute-o do mesmo modo que você executaria o comando nesta sessão de agente (a invocação pode ser diferente do identificador literal `{command}` mostrado acima, por exemplo, um agente em modo skills o executa como `/skill:speckit-...` ou `$speckit-...`). Emitir o bloco sozinho não executa o gancho.
  - **Gancho opcional** (`optional: true`):
    ```
    ## Ganchos de extensão

    **Gancho opcional**: {extension}
    Comando: `/{command}`
    Descrição: {description}

    Prompt: {prompt}
    Para executar: `/{command}`
    ```

## Relatório de conclusão

Relate o status final com um resumo do trabalho concluído.

## Concluído quando

- [ ] Todas as tarefas de tasks.md estiverem concluídas e marcadas com `[X]`
- [ ] A implementação estiver validada em relação à especificação, ao plano e à cobertura de testes
- [ ] Os ganchos de extensão tiverem sido despachados ou ignorados conforme as regras da seção "Ganchos obrigatórios após a execução" acima
- [ ] A conclusão tiver sido relatada ao usuário com um resumo do trabalho concluído
