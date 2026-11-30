---
description: Cria ou atualiza a constituição do projeto a partir de princípios fornecidos de forma interativa ou direta.
handoffs:
  - label: Construir especificação
    agent: speckit.specify
    prompt: Implemente a especificação da funcionalidade com base na constituição atualizada. Quero construir...
---

## Entrada do usuário

```text
$ARGUMENTS
```

Você **DEVE** considerar a entrada do usuário antes de prosseguir (se ela não estiver vazia).

## Proteção de escopo

O trabalho deste comando se limita a atualizar a própria constituição do projeto. Templates e
comandos dependentes leem a constituição em tempo de execução e não são modificados aqui.

- Classifique cada parte da entrada do usuário como conteúdo da constituição ou como uma intenção
  separada, que não é de governança.
- Se a entrada incluir pedidos de implementação de funcionalidade, geração de código, refatoração,
  build ou implantação, você **NÃO DEVE** executá-los. Extraia-os como intenções adiadas.
- Você **NÃO DEVE** criar, modificar ou excluir arquivos de código da aplicação, rotas de
  funcionalidade, componentes, testes, arquivos de implantação ou outros artefatos sem relação com
  o fluxo de trabalho da constituição.
- Se não estiver claro se uma instrução é conteúdo da constituição, peça esclarecimento antes de
  fazer mudanças.
- Depois de concluir a atualização da constituição, inclua uma seção `Próximas ações` para cada
  intenção adiada. Liste a intenção original e sugira o comando de acompanhamento adequado do Spec
  Kit, como `/speckit.specify`, sem invocá-lo.
- Se não houver intenções fora da governança, omita a seção `Próximas ações`.

## Verificações antes da execução

**Verificar ganchos de extensão (antes da atualização da constituição)**:
- Verifique se `.specify/extensions.yml` existe na raiz do projeto.
- Se existir, leia o arquivo e procure entradas sob a chave `ganchos.before_constitution`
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

Você está atualizando a constituição do projeto em `.specify/memory/constitution.md`. O esqueleto
ativo da constituição é resolvido no momento do comando a partir de `constitution-template`, pela
pilha de resolução de presets e templates do Spec Kit.

Siga este fluxo de execução:

1. Execute `.specify/scripts/bash/resolve-template.sh constitution-template --json` a partir da raiz do repositório e analise `TEMPLATE_CONTENT` como o template ativo.
   - O resolvedor compartilhado aplica as sobreposições do projeto, compondo as camadas de preset e as
     camadas de extensão antes do fallback para o template principal. Ele DEVE ter sucesso antes de continuar.
   - Se falhar, pare e informe o erro de resolução; não continue usando só uma camada de template
     contribuinte.
   - Se `.specify/memory/constitution.md` existir, carregue-o como fonte dos valores e emendas atuais
     específicos do projeto. Preserve as informações que continuam aplicáveis ao aplicar o esqueleto
     recém-resolvido.
   - Se não existir, use o template resolvido como documento inicial.
   - Não grave de volta em nenhuma camada de template versionada.
   - Identifique todos os tokens de placeholder no formato `[ALL_CAPS_IDENTIFIER]`.
   **IMPORTANTE**: o usuário pode exigir menos ou mais princípios do que os usados no template. Se um número for especificado, respeite-o, seguindo o template geral. Você atualizará o documento de acordo.

2. Colete ou derive os valores para os placeholders:
   - Se a entrada do usuário (a conversa) fornecer um valor, use-o.
   - Caso contrário, infira a partir do contexto existente do repositório (README, docs, versões anteriores da constituição, se estiverem incorporadas).
   - Para as datas de governança: `RATIFICATION_DATE` é a data original de adoção (se desconhecida, pergunte ou marque TODO), `LAST_AMENDED_DATE` é a data de hoje se houver mudanças; caso contrário, mantenha a anterior.
   - `CONSTITUTION_VERSION` deve ser incrementada segundo as regras de versionamento semântico:
     - MAJOR: remoções ou redefinições de governança ou de princípios incompatíveis com versões anteriores.
     - MINOR: novo princípio ou nova seção adicionada, ou orientação materialmente ampliada.
     - PATCH: esclarecimentos, ajustes de redação, correções de digitação, refinamentos não semânticos.
   - Se o tipo de incremento de versão for ambíguo, proponha o raciocínio antes de finalizar.

3. Redija o conteúdo atualizado da constituição usando o template resolvido como estrutura obrigatória:
   - Substitua cada placeholder por texto concreto (nenhum token entre colchetes deve sobrar, exceto slots do template que o projeto tenha decidido não definir ainda; justifique explicitamente qualquer um que ficar).
   - Preserve a hierarquia de títulos. Os comentários podem ser removidos depois de substituídos, a menos que ainda acrescentem orientação esclarecedora.
   - Garanta que cada seção de Princípio tenha: uma linha de nome sucinta, um parágrafo (ou lista de itens) que capture as regras não negociáveis, e a justificativa explícita quando ela não for óbvia.
   - Garanta que a seção de Governança liste o procedimento de emenda, a política de versionamento e as expectativas de revisão de conformidade.

4. Produza um Relatório de impacto de sincronização (prependa como comentário HTML no topo do arquivo da constituição depois da atualização):
   - Mudança de versão: antiga para nova
   - Lista dos princípios modificados (título antigo para o novo título, se renomeado)
   - Seções adicionadas
   - Seções removidas
   - TODOs de acompanhamento, se algum placeholder foi adiado de propósito.

5. Validação antes da saída final:
   - Nenhum token entre colchetes sem explicação remanescente.
   - A linha de versão corresponde ao relatório.
   - Datas no formato ISO AAAA-MM-DD.
   - Os princípios são declarativos, testáveis e livres de linguagem vaga ("deveria" deve ser substituído por DEVE ou DEVERIA com justificativa, quando apropriado).

6. Grave a constituição concluída de volta em `.specify/memory/constitution.md` (sobrescrevendo).

7. Produza um resumo final para o usuário com:
   - A nova versão e a justificativa do incremento.
   - Quaisquer placeholders TODO ou itens adiados que exijam acompanhamento manual.
   - Sugestão de mensagem de commit (por exemplo, `docs: amend constitution to vX.Y.Z (principle additions + governance update)`).
   - Uma seção `Próximas ações` para quaisquer intenções adiadas que não sejam de governança.

Requisitos de formatação e estilo:

- Use títulos Markdown exatamente como no template (não rebaixe nem eleve os níveis).
- Quebre as linhas longas de justificativa para manter a legibilidade (idealmente menos de 100 caracteres), mas não force quebras artificiais.
- Mantenha uma única linha em branco entre as seções.
- Evite espaços em branco no fim das linhas.

Se o usuário fornecer atualizações parciais (por exemplo, a revisão de apenas um princípio), ainda assim execute as etapas de validação e de decisão de versão.

Se faltar alguma informação crítica (por exemplo, a data de ratificação realmente desconhecida), insira `TODO(<FIELD_NAME>): explicação` e inclua no Relatório de impacto de sincronização, em itens adiados.

Grave somente `.specify/memory/constitution.md`; não crie nem modifique arquivos de origem dos templates.

## Verificações após a execução

**Verificar ganchos de extensão (depois da atualização da constituição)**:
Verifique se `.specify/extensions.yml` existe na raiz do projeto.
- Se existir, leia o arquivo e procure entradas sob a chave `ganchos.after_constitution`
- Se o YAML não puder ser analisado ou for inválido, ignore a verificação de ganchos em silêncio e continue normalmente
- Descarte os ganchos em que `enabled` estiver explicitamente como `false`. Ganchos sem o campo `enabled` são tratados como habilitados por padrão.
- Para cada gancho restante, **não** tente interpretar nem avaliar as expressões de `condition` do gancho:
  - Se o gancho não tiver o campo `condition`, ou se ele estiver nulo ou vazio, trate o gancho como executável
  - Se o gancho definir um `condition` não vazio, ignore o gancho e deixe a avaliação da condição para a implementação do HookExecutor
- Para cada gancho executável, produza a saída a seguir de acordo com a marcação `optional`:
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
    Depois de emitir o bloco acima, você DEVE de fato invocar o gancho e aguardar a conclusão dele antes de continuar. Execute-o da mesma forma que você executaria o comando nesta sessão de agente (a invocação pode ser diferente do id literal `{command}` mostrado acima, por exemplo, um agente em modo skills o executa como `/skill:speckit-...` ou `$speckit-...`). Emitir o bloco sozinho não executa o gancho.
- Se nenhum gancho estiver registrado ou se `.specify/extensions.yml` não existir, ignore em silêncio
