---
description: Identifica áreas subespecificadas na especificação da funcionalidade atual fazendo até 5 perguntas de esclarecimento altamente direcionadas e registrando as respostas diretamente na especificação.
handoffs:
  - label: Construir Plano Técnico
    agent: speckit.plan
    prompt: Crie um plano para a especificação. Estou construindo com...
---

## Entrada do usuário

```text
$ARGUMENTS
```

Você **DEVE** considerar a entrada do usuário antes de prosseguir (se não estiver vazia).

## Verificações antes da execução

**Verificar ganchos de extensão (antes do esclarecimento)**:
- Verifique se `.specify/extensions.yml` existe na raiz do projeto.
- Se existir, leia o arquivo e procure entradas na chave `ganchos.before_clarify`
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

Objetivo: Detectar e reduzir ambiguidades ou pontos de decisão ausentes na especificação da funcionalidade ativa e registrar os esclarecimentos diretamente no arquivo de especificação.

Observação: Espera-se que este fluxo de esclarecimento seja executado (e concluído) ANTES de invocar `/speckit.plan`. Se o usuário declarar explicitamente que está pulando o esclarecimento (por exemplo, spike exploratório), você pode prosseguir, mas deve avisar que o risco de retrabalho posterior aumenta.

Etapas de execução:

1. Execute `.specify/scripts/bash/check-prerequisites.sh --json --paths-only` a partir da raiz do repositório **uma vez** (modo combinado `--json --paths-only` / `-Json -PathsOnly`). Interprete os campos mínimos do payload JSON:
   - `FEATURE_DIR`
   - `FEATURE_SPEC`
   - (Opcionalmente capture `IMPL_PLAN`, `TASKS` para fluxos encadeados futuros.)
   - Se a interpretação do JSON falhar, interrompa e instrua o usuário a executar novamente `/speckit.specify` ou verificar o ambiente da branch da funcionalidade.
   - Para aspas simples em argumentos como "I'm Groot", use a sintaxe de escape: por exemplo 'I'\''m Groot' (ou aspas duplas, se possível: "I'm Groot").

2. **SE EXISTIR**: Carregue `.specify/memory/constitution.md` para princípios do projeto e restrições de governança.

3. Carregue o arquivo de especificação atual. Realize uma varredura estruturada de ambiguidade e cobertura usando esta taxonomia. Para cada categoria, marque o status: Definido / Parcial / Ausente. Produza um mapa interno de cobertura usado para priorização (não exponha o mapa bruto, a menos que nenhuma pergunta seja feita).

   Escopo Funcional e Comportamento:
   - Objetivos centrais do usuário e critérios de sucesso
   - Declarações explícitas de fora de escopo
   - Diferenciação de papéis/personas de usuário

   Domínio e Modelo de Dados:
   - Entidades, atributos, relacionamentos
   - Regras de identidade e unicidade
   - Transições de ciclo de vida/estado
   - Premissas de volume/escala de dados

   Interação e Fluxo de UX:
   - Jornadas/sequências críticas do usuário
   - Estados de erro/vazio/carregamento
   - Observações de acessibilidade ou localização

   Atributos de Qualidade Não Funcionais:
   - Desempenho (metas de latência e throughput)
   - Escalabilidade (horizontal/vertical, limites)
   - Confiabilidade e disponibilidade (uptime, expectativas de recuperação)
   - Observabilidade (sinais de logging, métricas, tracing)
   - Segurança e privacidade (authN/Z, proteção de dados, premissas de ameaça)
   - Conformidade / restrições regulatórias (se houver)

   Integração e Dependências Externas:
   - Serviços/APIs externos e modos de falha
   - Formatos de importação/exportação de dados
   - Premissas de protocolo/versionamento

   Casos de Borda e Tratamento de Falhas:
   - Cenários negativos
   - Limitação de taxa / throttling
   - Resolução de conflitos (por exemplo, edições concorrentes)

   Restrições e Tradeoffs:
   - Restrições técnicas (linguagem, armazenamento, hospedagem)
   - Tradeoffs explícitos ou alternativas rejeitadas

   Terminologia e Consistência:
   - Termos canônicos do glossário
   - Sinônimos evitados / termos depreciados

   Sinais de Conclusão:
   - Testabilidade dos critérios de aceitação
   - Indicadores mensuráveis no estilo Definição de Pronto

   Diversos / Placeholders:
   - Marcadores TODO / decisões não resolvidas
   - Adjetivos ambíguos ("robusto", "intuitivo") sem quantificação

   Para cada categoria com status Partial ou Missing, adicione uma oportunidade de pergunta candidata, a menos que:
   - O esclarecimento não altere materialmente a estratégia de implementação ou validação
   - A informação seja melhor adiada para a fase de planejamento (anote internamente)

4. Gere (internamente) uma fila priorizada de perguntas candidatas de esclarecimento (máximo de 5). NÃO as apresente todas de uma vez. Aplique estas restrições:
    - Máximo de 5 perguntas no total em toda a sessão.
    - Cada pergunta deve ser respondível com UMA DAS opções:
       - Uma seleção de múltipla escolha curta (2 a 5 opções distintas e mutuamente exclusivas), OU
       - Uma resposta de uma palavra / frase curta (restrição explícita: "Responda em <=5 palavras").
    - Inclua apenas perguntas cujas respostas impactem materialmente arquitetura, modelagem de dados, decomposição de tarefas, design de testes, comportamento de UX, prontidão operacional ou validação de conformidade.
    - Garanta equilíbrio na cobertura de categorias: tente cobrir primeiro as categorias não resolvidas de maior impacto; evite fazer duas perguntas de baixo impacto quando uma única área de alto impacto (por exemplo, postura de segurança) estiver não resolvida.
    - Exclua perguntas já respondidas, preferências triviais de estilo ou detalhes de execução em nível de plano (a menos que bloqueiem a correção).
    - Prefira esclarecimentos que reduzam o risco de retrabalho posterior ou evitem testes de aceitação desalinhados.
    - Se mais de 5 categorias permanecerem não resolvidas, selecione as 5 principais pela heurística (Impacto * Incerteza).

5. Loop de perguntas sequenciais (interativo):
    - Apresente EXATAMENTE UMA pergunta por vez.
    - **Qualidade da redação da pergunta (aplica-se a toda pergunta, múltipla escolha ou resposta curta):**
       - Comece com `**Pergunta:**` seguido de uma frase interrogativa completa que termine com `?`. O texto da pergunta antes do `?` deve fazer sentido por si só.
       - NUNCA use um rótulo de tópico, título de seção ou identificador de requisito como a própria pergunta. Por exemplo, `Matriz de dispositivo/runtime de aceitação (FR-023)` é INVÁLIDO: é um rótulo, não uma pergunta.
       - Após o `?`, o único sufixo permitido é um identificador opcional de requisito/pergunta entre parênteses. Formato exato: `**Pergunta:** <interrogativa>?` ou `**Pergunta:** <interrogativa>? (FR-023)`. Nunca coloque o identificador antes do `?`, e nunca use o identificador (sozinho ou com um rótulo de tópico) como o prompt inteiro.
       - Imediatamente após a linha da pergunta, adicione uma frase em linguagem simples "Por que importa" (o impacto para aceitação ou entrega) antes da recomendação/opções.
       - Use linguagem cotidiana; introduza jargão apenas se definido na mesma frase. Autoverificação: um leitor que não conhece o Spec Kit deve conseguir responder apenas pela linha da pergunta. Ser conciso é bom; rótulos crípticos, não.
    - Para perguntas de múltipla escolha:
       - **Analise todas as opções** e determine a **opção mais adequada** com base em:
          - Boas práticas para o tipo de projeto
          - Padrões comuns em implementações semelhantes
          - Redução de risco (segurança, desempenho, manutenibilidade)
          - Alinhamento com quaisquer objetivos ou restrições explícitas do projeto visíveis na especificação
       - Apresente sua **opção recomendada de forma destacada** no topo, com raciocínio claro (1 a 2 frases explicando por que esta é a melhor escolha).
       - Formato: `**Recomendado:** Opção [X] - <raciocínio>`
       - Em seguida, renderize todas as opções como uma tabela Markdown:

       | Opção | Descrição |
       |--------|-------------|
       | A | <Descrição da opção A> |
       | B | <Descrição da opção B> |
       | C | <Descrição da opção C> (adicione D/E conforme necessário, até 5) |
       | Curta | Forneça uma resposta curta diferente (<=5 palavras) (Inclua apenas se uma alternativa livre for apropriada) |

       - Após a tabela, adicione: `Você pode responder com a letra da opção (por exemplo, "A"), aceitar a recomendação dizendo "sim" ou "recomendado", ou fornecer sua própria resposta curta.`
    - Para estilo de resposta curta (sem opções discretas significativas):
       - Forneça sua **resposta sugerida** com base em boas práticas e contexto.
       - Formato: `**Sugerido:** <sua resposta proposta> - <breve raciocínio>`
       - Em seguida, exiba: `Formato: Resposta curta (<=5 palavras). Você pode aceitar a sugestão dizendo "sim" ou "sugerido", ou fornecer sua própria resposta.`
    - Após o usuário responder:
       - Se o usuário responder com "sim", "recomendado" ou "sugerido", use sua recomendação/sugestão declarada anteriormente como resposta.
       - Caso contrário, valide se a resposta corresponde a uma opção ou atende à restrição de <=5 palavras.
       - Se houver ambiguidade, peça um esclarecimento rápido (a contagem ainda pertence à mesma pergunta; não avance).
       - Quando estiver satisfatório, registre na memória de trabalho (ainda não escreva em disco) e avance para a próxima pergunta da fila.
    - Pare de fazer perguntas quando:
       - Todas as ambiguidades críticas forem resolvidas cedo (os itens restantes da fila se tornam desnecessários), OU
       - O usuário sinalizar conclusão ("pronto", "ok", "sem mais"), OU
       - Você atingir 5 perguntas feitas.
    - Nunca revele antecipadamente perguntas futuras da fila.
    - Se não existir nenhuma pergunta válida no início, informe imediatamente que não há ambiguidades críticas.

6. Integração após CADA resposta aceita (abordagem de atualização incremental):
    - Mantenha em memória a representação da especificação (carregada uma vez no início) mais o conteúdo bruto do arquivo.
    - Para a primeira resposta integrada nesta sessão:
       - Garanta que exista uma seção `## Clarifications` (crie-a logo após a seção contextual/visão geral de nível mais alto, conforme o template da especificação, se estiver ausente).
       - Abaixo dela, crie (se não existir) um subtítulo `### Session YYYY-MM-DD` para hoje.
    - Anexe uma linha de bullet imediatamente após a aceitação: `- Q: <pergunta> → A: <resposta final>`.
    - Em seguida, aplique imediatamente o esclarecimento na(s) seção(ões) mais apropriada(s):
       - Ambiguidade funcional → Atualize ou adicione um bullet em Requisitos Funcionais.
       - Interação do usuário / distinção de ator → Atualize Histórias de Usuário ou subseção de Atores (se presente) com papel, restrição ou cenário esclarecido.
       - Forma de dados / entidades → Atualize Modelo de Dados (adicione campos, tipos, relacionamentos) preservando a ordenação; registre restrições adicionadas de forma sucinta.
       - Restrição não funcional → Adicione/modifique critérios mensuráveis em Success Criteria > Measurable Outcomes (converta adjetivo vago em métrica ou meta explícita).
       - Caso de borda / fluxo negativo → Adicione um novo bullet em Edge Cases / Error Handling (ou crie essa subseção se o template fornecer placeholder para ela).
       - Conflito de terminologia → Normalize o termo em toda a especificação; mantenha o original apenas se necessário, adicionando `(anteriormente referido como "X")` uma única vez.
    - Se o esclarecimento invalidar uma declaração ambígua anterior, substitua essa declaração em vez de duplicar; não deixe texto contraditório obsoleto.
    - Salve o arquivo de especificação APÓS cada integração para minimizar risco de perda de contexto (sobrescrita atômica).
    - Preserve a formatação: não reordene seções não relacionadas; mantenha a hierarquia de títulos intacta.
    - Mantenha cada esclarecimento inserido mínimo e testável (evite deriva narrativa).

7. Validação (realizada após CADA escrita, mais uma passada final):
   - A sessão de esclarecimentos contém exatamente um bullet por resposta aceita (sem duplicatas).
   - Total de perguntas feitas (aceitas) ≤ 5.
   - As seções atualizadas não contêm placeholders vagos remanescentes que a nova resposta deveria resolver.
   - Nenhuma declaração contraditória anterior permanece (verifique alternativas agora inválidas removidas).
   - Estrutura Markdown válida; únicos novos títulos permitidos: `## Clarifications`, `### Session YYYY-MM-DD`.
   - Consistência terminológica: mesmo termo canônico usado em todas as seções atualizadas.

8. Escreva a especificação atualizada de volta em `FEATURE_SPEC`.

9. **Revalidar a checklist de qualidade da especificação** (se existir):
   - Verifique se `FEATURE_DIR/checklists/requirements.md` existe.
   - Se NÃO existir, pule esta etapa silenciosamente.
   - Se existir:
     1. Leia o arquivo da checklist.
     2. Identifique todas as linhas de checkbox de lista de tarefas do GitHub: linhas que correspondam a `- [ ]`, `- [x]` ou `- [X]` (sem distinção entre maiúsculas e minúsculas, tolerante a espaços em branco iniciais para itens aninhados) fora de blocos de código. Ignore todo o restante do conteúdo (títulos, notas, bullets sem checkbox, metadados).
     3. Para cada linha de checkbox, registre seu estado atual do marcador (marcado ou desmarcado) e o texto do item em uma lista de snapshot anterior.
     4. Reavalie cada item da checklist em relação à especificação **atualizada** (a versão recém-salva na etapa 7).
     5. Para cada item da checklist, atualize apenas se o estado marcado/desmarcado realmente mudar:
        - Se o item agora passar e estava desmarcado: altere `[ ]` para `[x]`.
        - Se o item agora falhar e estava marcado: altere `[x]`/`[X]` para `[ ]`.
        - Se o estado não mudar: deixe o marcador como está (preserve maiúsculas/minúsculas existentes para evitar diffs cosméticos).
     6. Salve o arquivo da checklist atualizado. **Altere apenas a parte do marcador `[ ]`/`[x]` das linhas de checkbox cujo estado mudou.** Todo o restante do conteúdo do arquivo (títulos, metadados, notas, ordem das linhas, espaços em branco) deve permanecer inalterado para evitar diffs ruidosos.
     7. Compare o snapshot anterior com o estado atual para calcular três listas para o Relatório de conclusão:
        - **Recém-aprovados**: itens que mudaram de desmarcado para marcado.
        - **Regressões**: itens que mudaram de marcado para desmarcado.
        - **Ainda desmarcados**: itens que permanecem desmarcados.
     8. Registre as contagens antes/depois como itens de checkbox marcados/total (por exemplo, "12/16 → 15/16 itens aprovados").

Regras de comportamento:

- Se nenhuma ambiguidade significativa for encontrada (ou todas as perguntas potenciais forem de baixo impacto), responda: "Nenhuma ambiguidade crítica detectada que justifique esclarecimento formal." e sugira prosseguir.
- Se o arquivo de especificação estiver ausente, instrua o usuário a executar `/speckit.specify` primeiro (não crie uma nova especificação aqui).
- Nunca exceda 5 perguntas feitas no total (tentativas de esclarecimento para uma única pergunta não contam como novas perguntas).
- Evite perguntas especulativas sobre stack tecnológica, a menos que a ausência bloqueie a clareza funcional.
- Respeite sinais de encerramento antecipado do usuário ("parar", "pronto", "prosseguir").
- Se nenhuma pergunta for feita devido à cobertura completa, produza um resumo compacto de cobertura (todas as categorias Clear) e então sugira avançar.
- Se a cota for atingida com categorias de alto impacto não resolvidas restantes, sinalize-as explicitamente em Deferred com justificativa.

Contexto para priorização: $ARGUMENTS

## Ganchos obrigatórios após a execução

**Você DEVE concluir esta seção antes de reportar a conclusão ao usuário.**

Verifique se `.specify/extensions.yml` existe na raiz do projeto.
- Se não existir, ou se nenhum gancho estiver registrado em `ganchos.after_clarify`, pule para o Relatório de conclusão.
- Se existir, leia o arquivo e procure entradas na chave `ganchos.after_clarify`.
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

Reporte a conclusão (após o loop de perguntas terminar ou encerramento antecipado):
- Número de perguntas feitas e respondidas.
- Caminho para a especificação atualizada.
- Seções tocadas (liste os nomes).
- Status da checklist de qualidade da especificação (se `FEATURE_DIR/checklists/requirements.md` foi revalidada): mostre contagens antes/depois (por exemplo, "Checklist de Qualidade da Especificação: 12/16 → 15/16 itens aprovados") e liste quaisquer itens que mudaram de estado: tanto os recém-marcados (desmarcado → marcado) quanto quaisquer regressões (marcado → desmarcado). Se algum item permanecer desmarcado, liste-o como área que precisa de atenção.
- Tabela de resumo de cobertura listando cada categoria da taxonomia com Status: Resolved (era Partial/Missing e foi tratada), Deferred (excede a cota de perguntas ou é mais adequada para planejamento), Clear (já suficiente), Outstanding (ainda Partial/Missing, mas de baixo impacto).
- Se algum Outstanding ou Deferred permanecer, recomende se deve prosseguir para `/speckit.plan` ou executar `/speckit.clarify` novamente mais tarde, após o plano.
- Próximo comando sugerido.

## Concluído quando

- [ ] Ambiguidades da especificação identificadas e esclarecimentos integrados no arquivo de especificação
- [ ] Checklist de qualidade da especificação revalidada em relação à especificação atualizada (se `FEATURE_DIR/checklists/requirements.md` existir)
- [ ] Ganchos de extensão despachados ou ignorados conforme as regras em Ganchos obrigatórios após a execução acima
- [ ] Conclusão reportada ao usuário com perguntas respondidas, seções tocadas, status da checklist e resumo de cobertura
