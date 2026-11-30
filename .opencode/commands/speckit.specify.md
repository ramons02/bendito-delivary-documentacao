---
description: Cria ou atualiza a especificação da funcionalidade a partir de uma descrição em linguagem natural.
handoffs:
  - label: Construir plano técnico
    agent: speckit.plan
    prompt: Crie um plano para a especificação. Estou construindo com...
  - label: Esclarecer requisitos da especificação
    agent: speckit.clarify
    prompt: Esclareça os requisitos da especificação
    send: true
---

## Entrada do usuário

```text
$ARGUMENTS
```

Você **DEVE** considerar a entrada do usuário antes de prosseguir (se ela não estiver vazia).

## Verificações antes da execução

**Verificar ganchos de extensão (antes da especificação)**:
- Verifique se `.specify/extensions.yml` existe na raiz do projeto.
- Se existir, leia o arquivo e procure entradas sob a chave `ganchos.before_specify`
- Se o YAML não puder ser analisado ou for inválido, ignore a verificação de ganchos em silêncio e continue normalmente
- Descarte os ganchos em que `enabled` estiver explicitamente como `false`. Ganchos sem o campo `enabled` são tratados como habilitados por padrão.
- Para cada gancho restante, **não** tente interpretar nem avaliar as expressões de `condition` do gancho:
  - Se o gancho não tiver o campo `condition`, ou se ele estiver nulo ou vazio, trate o gancho como executável
  - Se o gancho definir um `condition` não vazio, ignore o gancho e deixe a avaliação da condição para a implementação do HookExecutor
- Para cada gancho executável, produza a saída a seguir de acordo com a marcação `optional`:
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

    Aguarde o resultado do comando do gancho antes de prosseguir para o Roteiro.
    ```
    Depois de emitir o bloco acima, você DEVE de fato invocar o gancho e aguardar a conclusão dele antes de continuar. Execute-o da mesma forma que você executaria o comando nesta sessão de agente (a invocação pode ser diferente do id literal `{command}` mostrado acima, por exemplo, um agente em modo skills o executa como `/skill:speckit-...` ou `$speckit-...`). Emitir o bloco sozinho não executa o gancho.
- Se nenhum gancho estiver registrado ou se `.specify/extensions.yml` não existir, ignore em silêncio

## Roteiro

O texto que o usuário digitou depois de `/speckit.specify` na mensagem que disparou o comando **é** a descrição da funcionalidade. Considere que você sempre o tem disponível nesta conversa, mesmo que `$ARGUMENTS` apareça literalmente abaixo. Não peça ao usuário para repeti-lo, a menos que o comando tenha sido enviado vazio.

Dada essa descrição da funcionalidade, faça o seguinte:

1. **Gere um nome curto e conciso** (de 2 a 4 palavras) para a funcionalidade:
   - Analise a descrição da funcionalidade e extraia as palavras-chave mais significativas
   - Crie um nome curto de 2 a 4 palavras que capture a essência da funcionalidade
   - Use o formato ação mais substantivo quando possível (por exemplo, "adicionar-autenticacao", "corrigir-defeito")
   - Preserve termos técnicos e siglas (OAuth2, API, JWT etc.)
   - Mantenha o nome conciso, mas descritivo o suficiente para entender a funcionalidade rapidamente
   - Exemplos:
     - "Quero adicionar autenticação de usuário" vira "autenticacao-de-usuario"
     - "Implementar a integração OAuth2 na API" vira "integracao-oauth2-na-api"
     - "Criar um painel de análise" vira "painel-de-analise"
     - "Corrigir o defeito de tempo limite no processamento de pagamentos" vira "corrigir-tempo-limite-pagamento"

2. **Criação de branch** (opcional, via gancho):

   Se um gancho `before_specify` tiver sido executado com sucesso nas Verificações antes da execução acima, ele terá criado ou trocado para uma branch git e produzido um JSON contendo `BRANCH_NAME` e `FEATURE_NUM`. Anote esses valores como referência, mas o nome da branch **não** determina o nome do diretório da especificação.

   Se o usuário forneceu explicitamente `GIT_BRANCH_NAME`, repasse esse valor ao gancho, para que o script da branch use o valor exato como nome da branch (ignorando toda a geração de prefixo e sufixo).

3. **Crie o diretório da funcionalidade da especificação**:

   As especificações ficam no diretório padrão `specs/`, a menos que o usuário forneça explicitamente `SPECIFY_FEATURE_DIRECTORY`.

   **Ordem de resolução de `SPECIFY_FEATURE_DIRECTORY`**:
   1. Se o usuário forneceu explicitamente `SPECIFY_FEATURE_DIRECTORY` (por exemplo, via variável de ambiente, argumento ou configuração), use-o como está
   2. Caso contrário, gere-o automaticamente dentro de `specs/`:
      - Verifique em `.specify/init-options.json` o campo `feature_numbering` (preferencial) ou `branch_numbering` (obsoleto, apenas para migração; será removido em uma versão futura)
      - Se for `"timestamp"`: o prefixo é `YYYYMMDD-HHMMSS` (carimbo de data e hora atual)
      - Se for `"sequential"` ou estiver ausente: o prefixo é `NNN` (o próximo número de 3 dígitos disponível após varredura dos diretórios existentes em `specs/`)
      - Monte o nome do diretório: `<prefix>-<short-name>` (por exemplo, `003-user-auth` ou `20260319-143022-user-auth`)
      - Defina `SPECIFY_FEATURE_DIRECTORY` como `specs/<directory-name>`
      - Se `branch_numbering` tiver sido usado (e `feature_numbering` estiver ausente), emita um aviso de uma linha: "`branch_numbering` em init-options.json está obsoleto. Renomeie para `feature_numbering`."

   **Crie o diretório e o arquivo da especificação**:
   - `mkdir -p SPECIFY_FEATURE_DIRECTORY`
   - Resolva o `spec-template` ativo pela pilha de resolução de presets e templates do Spec Kit (equivalente a `specify preset resolve spec-template`)
   - Copie o arquivo `spec-template` resolvido para `SPECIFY_FEATURE_DIRECTORY/spec.md` como ponto de partida
   - Defina `SPEC_FILE` como `SPECIFY_FEATURE_DIRECTORY/spec.md`
   - Grave o caminho resolvido em `.specify/feature.json`:
     ```json
     {
       "feature_directory": "<resolved feature dir>"
     }
     ```
     Escreva o valor real do caminho resolvido (por exemplo, `specs/003-user-auth`), e não a string literal `SPECIFY_FEATURE_DIRECTORY`.
     Isso permite que os comandos seguintes (`/speckit.plan`, `/speckit.tasks` etc.) localizem o diretório da funcionalidade sem depender das convenções de nome de branch git.

   **IMPORTANTE**:
   - Você deve criar apenas uma funcionalidade por invocação de `/speckit.specify`
   - O nome do diretório da especificação e o nome da branch git são independentes: podem ser iguais, mas essa é uma escolha do usuário
   - O diretório e o arquivo da especificação são sempre criados por este comando, nunca pelo gancho

4. Carregue o arquivo `spec-template` ativo resolvido para entender as seções obrigatórias.

5. **SE EXISTIR**: carregue `.specify/memory/constitution.md` para conhecer os princípios do projeto e as restrições de governança.

6. Siga este fluxo de execução:
    1. Analise a descrição do usuário a partir dos argumentos
       Se estiver vazia: ERRO "Nenhuma descrição de funcionalidade fornecida"
    2. Extraia os conceitos-chave da descrição
       Identifique: atores, ações, dados, restrições
    3. Para os pontos não claros:
       - Faça suposições fundamentadas com base no contexto e nos padrões do setor
       - Marque com [NEEDS CLARIFICATION: pergunta específica] apenas se:
         - A escolha impactar significativamente o escopo da funcionalidade ou a experiência do usuário
         - Existirem várias interpretações razoáveis com implicações diferentes
         - Não existir nenhum padrão razoável
       - **LIMITE: no máximo 3 marcadores [NEEDS CLARIFICATION] no total**
       - Priorize os esclarecimentos por impacto: escopo > segurança e privacidade > experiência do usuário > detalhes técnicos
    4. Preencha a seção de Cenários de Uso e Testes
       Se não houver um fluxo de usuário claro: ERRO "Não é possível determinar os cenários de uso"
    5. Gere os Requisitos Funcionais
       Cada requisito deve ser testável
       Use padrões razoáveis para os detalhes não especificados (documente as suposições na seção de Suposições)
    6. Defina os Critérios de Sucesso
       Crie resultados mensuráveis e independentes de tecnologia
       Inclua tanto métricas quantitativas (tempo, desempenho, volume) quanto medidas qualitativas (satisfação do usuário, conclusão da tarefa)
       Cada critério deve ser verificável sem detalhes de implementação
    7. Identifique as Entidades-Chave (se houver dados envolvidos)
    8. Retorne: SUCESSO (especificação pronta para o planejamento)

7. Escreva a especificação em SPEC_FILE usando a estrutura do template, substituindo os placeholders por detalhes concretos derivados da descrição da funcionalidade (argumentos), preservando a ordem das seções e os títulos.

8. **Validação da qualidade da especificação**: depois de escrever a especificação inicial, valide-a conforme os critérios de qualidade:

   a. **Crie o checklist de qualidade da especificação**: gere um arquivo de checklist em `SPECIFY_FEATURE_DIRECTORY/checklists/requirements.md` usando a estrutura do template de checklist com estes itens de validação:

      ```markdown
      # Checklist de qualidade da especificação: [FEATURE NAME]

      **Propósito**: validar a completude e a qualidade da especificação antes de seguir para o planejamento
      **Criado em**: [DATE]
      **Funcionalidade**: [Link para spec.md]

      ## Qualidade do conteúdo

      - [ ] Nenhum detalhe de implementação (linguagens, frameworks, APIs)
      - [ ] Foco no valor para o usuário e nas necessidades do negócio
      - [ ] Escrito para as partes interessadas não técnicas
      - [ ] Todas as seções obrigatórias preenchidas

      ## Completude dos requisitos

      - [ ] Nenhum marcador [NEEDS CLARIFICATION] remanescente
      - [ ] Requisitos testáveis e sem ambiguidade
      - [ ] Critérios de sucesso mensuráveis
      - [ ] Critérios de sucesso independentes de tecnologia (sem detalhes de implementação)
      - [ ] Todos os cenários de aceite definidos
      - [ ] Casos de borda identificados
      - [ ] Escopo claramente delimitado
      - [ ] Dependências e suposições identificadas

      ## Prontidão da funcionalidade

      - [ ] Todos os requisitos funcionais têm critérios de aceite claros
      - [ ] Os cenários de uso cobrem os fluxos principais
      - [ ] A funcionalidade atende aos resultados mensuráveis definidos nos Critérios de Sucesso
      - [ ] Nenhum detalhe de implementação vaza para a especificação

      ## Observações

      - Itens marcados como incompletos exigem atualizações na especificação antes de `/speckit.clarify` ou `/speckit.plan`
      ```

   b. **Execute a verificação de validação**: revise a especificação em relação a cada item do checklist:
      - Para cada item, determine se ele atende ou falha
      - Documente os problemas específicos encontrados (cite as seções relevantes da especificação)

   c. **Trate os resultados da validação**:

      - **Se todos os itens atenderem**: marque o checklist como concluído e siga para a seção de Ganchos obrigatórios após a execução

      - **Se houver itens que falham (exceto [NEEDS CLARIFICATION])**:
        1. Liste os itens que falham e os problemas específicos
        2. Atualize a especificação para tratar cada problema
        3. Execute a validação de novo até que todos os itens atendam (no máximo 3 iterações)
        4. Se ainda houver falhas depois de 3 iterações, documente os problemas remanescentes nas observações do checklist e avise o usuário

      - **Se ainda restarem marcadores [NEEDS CLARIFICATION]**:
        1. Extraia todos os marcadores [NEEDS CLARIFICATION: ...] da especificação
        2. **VERIFICAÇÃO DE LIMITE**: se houver mais de 3 marcadores, mantenha apenas os 3 mais críticos (por impacto de escopo, segurança e UX) e faça suposições fundamentadas para os demais
        3. Para cada esclarecimento necessário (no máximo 3), apresente as opções ao usuário neste formato:

           ```markdown
           ## Pergunta [N]: [Topic]

           **Contexto**: [Cite a seção relevante da especificação]

           **O que precisamos saber**: [Pergunta específica do marcador NEEDS CLARIFICATION]

           **Respostas sugeridas**:

           | Opção | Resposta | Implicações |
           |--------|--------|--------------|
           | A      | [Primeira resposta sugerida] | [O que isso significa para a funcionalidade] |
           | B      | [Segunda resposta sugerida] | [O que isso significa para a funcionalidade] |
           | C      | [Terceira resposta sugerida] | [O que isso significa para a funcionalidade] |
           | Personalizada | Forneça sua própria resposta | [Explique como fornecer a entrada personalizada] |

           **Sua escolha**: _[Aguarde a resposta do usuário]_
           ```

        4. **CRÍTICO - Formatação de tabelas**: garanta que as tabelas markdown estejam formatadas corretamente:
           - Use espaçamento consistente com os pipes alinhados
           - Cada célula deve ter espaços em volta do conteúdo: `| Conteúdo |`, e não `|Conteúdo|`
           - O separador do cabeçalho deve ter pelo menos 3 hífens: `|--------|`
           - Teste se a tabela é renderizada corretamente na pré-visualização markdown
        5. Numere as perguntas em sequência (P1, P2, P3, no máximo 3 no total)
        6. Apresente todas as perguntas juntas antes de aguardar as respostas
        7. Aguarde o usuário responder com as escolhas dele para todas as perguntas (por exemplo, "P1: A, P2: Personalizada - [detalhes], P3: B")
        8. Atualize a especificação substituindo cada marcador [NEEDS CLARIFICATION] pela resposta escolhida ou fornecida pelo usuário
        9. Execute a validação de novo depois de todos os esclarecimentos resolvidos

   d. **Atualize o checklist**: depois de cada iteração de validação, atualize o arquivo de checklist com o status atual de atende ou falha

## Ganchos obrigatórios após a execução

**Você DEVE concluir esta seção antes de relatar a conclusão ao usuário.**

Verifique se `.specify/extensions.yml` existe na raiz do projeto.
- Se não existir, ou se nenhum gancho estiver registrado sob `ganchos.after_specify`, siga para o Relatório de conclusão.
- Se existir, leia o arquivo e procure entradas sob a chave `ganchos.after_specify`.
- Se o YAML não puder ser analisado ou for inválido, ignore a verificação de ganchos em silêncio e siga para o Relatório de conclusão.
- Descarte os ganchos em que `enabled` estiver explicitamente como `false`. Ganchos sem o campo `enabled` são tratados como habilitados por padrão.
- Para cada gancho restante, **não** tente interpretar nem avaliar as expressões de `condition` do gancho:
  - Se o gancho não tiver o campo `condition`, ou se ele estiver nulo ou vazio, trate o gancho como executável
  - Se o gancho definir um `condition` não vazio, ignore o gancho e deixe a avaliação da condição para a implementação do HookExecutor
- Para cada gancho executável, produza a saída a seguir de acordo com a marcação `optional`:
  - **Gancho obrigatório** (`optional: false`): **você DEVE emitir `EXECUTE_COMMAND:` para cada gancho obrigatório**:
    ```
    ## Ganchos de extensão

    **Gancho automático**: {extension}
    Executando: `/{command}`
    EXECUTE_COMMAND: {command}
    ```
    Depois de emitir o bloco acima, você DEVE de fato invocar o gancho e aguardar a conclusão dele antes de continuar. Execute-o da mesma forma que você executaria o comando nesta sessão de agente (a invocação pode ser diferente do id literal `{command}` mostrado acima, por exemplo, um agente em modo skills o executa como `/skill:speckit-...` ou `$speckit-...`). Emitir o bloco sozinho não executa o gancho.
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

Relate a conclusão ao usuário com:
- `SPECIFY_FEATURE_DIRECTORY`: o caminho do diretório da funcionalidade
- `SPEC_FILE`: o caminho do arquivo da especificação
- Resumo dos resultados do checklist
- Prontidão para a próxima fase (`/speckit.clarify` ou `/speckit.plan`)

**NOTA:** a criação de branch é tratada pelo gancho `before_specify` (extensão git). A criação do diretório e do arquivo da especificação é sempre tratada por este comando principal.

## Diretrizes rápidas

- Foque no **QUÊ** os usuários precisam e no **PORQUÊ**.
- Evite o **COMO** implementar (sem stack tecnológica, APIs, estrutura de código).
- Escrito para as partes interessadas do negócio, não para desenvolvedores.
- NÃO crie nenhum checklist embutido na especificação. Isso será um comando separado.

### Requisitos de seções

- **Seções obrigatórias**: devem ser preenchidas para toda funcionalidade
- **Seções opcionais**: inclua apenas quando forem relevantes para a funcionalidade
- Quando uma seção não se aplicar, remova-a por completo (não a deixe como "N/A")

### Diretrizes de geração

Ao criar esta especificação a partir de um pedido do usuário:

1. **Faça suposições fundamentadas**: use o contexto, os padrões do setor e os padrões comuns para preencher as lacunas
2. **Documente as suposições**: registre os padrões razoáveis na seção de Suposições
3. **Limite os esclarecimentos**: no máximo 3 marcadores [NEEDS CLARIFICATION], use-os apenas para decisões críticas que:
   - Impactem significativamente o escopo da funcionalidade ou a experiência do usuário
   - Tenham várias interpretações razoáveis com implicações diferentes
   - Não tenham nenhum padrão razoável
4. **Priorize os esclarecimentos**: escopo > segurança e privacidade > experiência do usuário > detalhes técnicos
5. **Pense como um testador**: todo requisito vago deve falhar no item de checklist "testável e sem ambiguidade"
6. **Áreas comuns que precisam de esclarecimento** (apenas se não existir um padrão razoável):
   - Escopo e limites da funcionalidade (incluir ou excluir casos de uso específicos)
   - Tipos de usuário e permissões (se houver várias interpretações conflitantes possíveis)
   - Requisitos de segurança e conformidade (quando forem significativos do ponto de vista legal ou financeiro)

**Exemplos de padrões razoáveis** (não pergunte sobre estes):

- Retenção de dados: práticas padrão do setor para o domínio
- Metas de desempenho: expectativas padrão de aplicativos web e móveis, a menos que especificado
- Tratamento de erros: mensagens amigáveis para o usuário com fallbacks adequados
- Método de autenticação: sessão padrão ou OAuth2 para aplicativos web
- Padrões de integração: use padrões adequados ao projeto (REST e GraphQL para serviços web, chamadas de função para bibliotecas, argumentos de linha de comando para ferramentas etc.)

### Diretrizes de critérios de sucesso

Os critérios de sucesso devem ser:

1. **Mensuráveis**: inclua métricas específicas (tempo, porcentagem, contagem, taxa)
2. **Independentes de tecnologia**: sem menção a frameworks, linguagens, bancos de dados ou ferramentas
3. **Focados no usuário**: descreva os resultados na perspectiva do usuário e do negócio, não nas entranhas do sistema
4. **Verificáveis**: podem ser testados e validados sem conhecer os detalhes de implementação

**Bons exemplos**:

- "Os usuários conseguem concluir o checkout em menos de 3 minutos"
- "O sistema suporta 10.000 usuários simultâneos"
- "95% das buscas retornam resultados em menos de 1 segundo"
- "A taxa de conclusão de tarefas melhora em 40%"

**Exemplos incorretos** (focados na implementação):

- "O tempo de resposta da API é inferior a 200 ms" (técnico demais, use "Os usuários veem os resultados na hora")
- "O banco de dados suporta 1000 TPS" (detalhe de implementação, use uma métrica voltada ao usuário)
- "Os componentes React renderizam com eficiência" (específico de framework)
- "A taxa de acerto do cache Redis fica acima de 80%" (específico de tecnologia)

## Concluído quando

- [ ] Especificação escrita em `SPEC_FILE` e validada conforme o checklist de qualidade
- [ ] Ganchos de extensão despachados ou ignorados segundo as regras da seção de Ganchos obrigatórios após a execução acima
- [ ] Conclusão relatada ao usuário com o diretório da funcionalidade, o caminho do arquivo da especificação e os resultados do checklist
