---
description: Gere um checklist personalizado para a funcionalidade atual com base nos requisitos do usuário.
---

## Propósito do checklist: testes de unidade para a redação

**CONCEITO CRÍTICO**: checklists são **TESTES DE UNIDADE PARA A ESCRITA DE REQUISITOS**: eles validam a qualidade, a clareza e a completude dos requisitos em um dado domínio.

**NÃO servem para verificação/teste**:

- Erro: NÃO "Verifique se o botão clica corretamente"
- Erro: NÃO "Teste se o tratamento de erros funciona"
- Erro: NÃO "Confirme que a API retorna 200"
- Erro: NÃO verificar se o código/implementação corresponde à especificação

**SERVEM para validar a qualidade dos requisitos**:

- OK: "Os requisitos de hierarquia visual estão definidos para todos os tipos de card?" (completude)
- OK: "'exibição proeminente' está quantificada com tamanho/posicionamento específicos?" (clareza)
- OK: "Os requisitos de estado de hover são consistentes em todos os elementos interativos?" (consistência)
- OK: "Os requisitos de acessibilidade estão definidos para navegação por teclado?" (cobertura)
- OK: "A especificação define o que acontece quando a imagem do logo falha ao carregar?" (casos de borda)

**Metáfora**: se a sua especificação é código escrito em inglês, o checklist é a suíte de testes de unidade dela. Você está testando se os requisitos estão bem escritos, completos, sem ambiguidade e prontos para implementação, e NÃO se a implementação funciona.

**Propriedade e ciclo de vida das caixas de seleção**:

- Checklists personalizados gerados por este comando são artefatos de revisão de qualidade de requisitos de propriedade do revisor.
- `[x]` significa que o revisor determinou que o critério de qualidade dos requisitos está satisfeito.
- `[x]` NÃO significa que o trabalho de implementação está concluído.
- Este comando gera ou acrescenta itens de checklist; ele NÃO DEVE marcar os itens gerados como `[x]`.
- Um agente pode ajudar a avaliar itens apenas quando o revisor pedir explicitamente.
- `checklists/requirements.md` é um checklist separado, embutido, de qualidade da especificação, mantido por `/speckit.specify` e `/speckit.clarify`; não trate essa exceção como aplicável aos checklists personalizados gerados aqui.

## Entrada do usuário

```text
$ARGUMENTS
```

Você **DEVE** considerar a entrada do usuário antes de prosseguir (se não estiver vazia).

## Verificações antes da execução

**Verifique ganchos de extensão (antes da geração do checklist)**:
- Verifique se `.specify/extensions.yml` existe na raiz do projeto.
- Se existir, leia o arquivo e procure entradas sob a chave `ganchos.before_checklist`
- Se o YAML não puder ser analisado ou for inválido, ignore a verificação de ganchos em silêncio e continue normalmente
- Descarte ganchos em que `enabled` seja explicitamente `false`. Trate ganchos sem o campo `enabled` como habilitados por padrão.
- Para cada gancho restante, **não** tente interpretar nem avaliar expressões de `condition` do gancho:
  - Se o gancho não tiver o campo `condition`, ou ele estiver nulo/vazio, trate o gancho como executável
  - Se o gancho definir um `condition` não vazio, ignore o gancho e deixe a avaliação da condição para a implementação do HookExecutor
- Para cada gancho executável, emita a saída a seguir conforme o sinalizador `optional`:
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

    Aguarde o resultado do comando do gancho antes de prosseguir para os passos de execução.
    ```
    Depois de emitir o bloco acima, você DEVE de fato invocar o gancho e aguardar que ele termine antes de continuar. Execute-o do mesmo modo que você executaria o comando por conta própria neste agente/sessão (a invocação pode diferir do id literal `{command}` mostrado acima, por exemplo, um agente em modo skills o executa como `/skill:speckit-...` ou `$speckit-...`). Emitir o bloco sozinho não executa o gancho.
- Se nenhum gancho estiver registrado ou `.specify/extensions.yml` não existir, ignore em silêncio

## Passos de execução

1. **Preparação**: execute `.specify/scripts/bash/check-prerequisites.sh --json --template checklist-template` a partir da raiz do repositório e analise o JSON para obter FEATURE_DIR, a lista AVAILABLE_DOCS e TEMPLATE_CONTENT.
   - Todos os caminhos de arquivo devem ser absolutos.
   - Para aspas simples nos argumentos, como "I'm Groot", use a sintaxe de escape: por exemplo 'I'\''m Groot' (ou aspas duplas se possível: "I'm Groot").

2. **SE EXISTIR**: carregue `.specify/memory/constitution.md` para obter os princípios do projeto e as restrições de governança.

3. **Esclarecer a intenção (dinâmico)**: derive até TRÊS perguntas de esclarecimento contextuais iniciais (sem catálogo pré-definido). Elas DEVEM:
   - Ser geradas a partir da formulação do usuário mais os sinais extraídos de especificação/plano/tarefas
   - Perguntar apenas sobre informações que mudam materialmente o conteúdo do checklist
   - Ser puladas individualmente se já estiverem sem ambiguidade em `$ARGUMENTS`
   - Preferir precisão em vez de amplitude

   Algoritmo de geração:
   1. Extraia sinais: palavras-chave do domínio da funcionalidade (por exemplo, auth, latência, UX, API), indicadores de risco ("crítico", "deve", "conformidade"), pistas de partes interessadas ("QA", "revisão", "time de segurança") e entregáveis explícitos ("a11y", "rollback", "contratos").
   2. Agrupe os sinais em áreas de foco candidatas (no máximo 4), classificadas por relevância.
   3. Identifique a audiência provável e o momento de uso (autor, revisor, QA, release) se não forem explícitos.
   4. Detecte dimensões faltantes: amplitude do escopo, profundidade/rigor, ênfase em risco, fronteiras de exclusão, critérios de aceite mensuráveis.
   5. Formule perguntas escolhidas entre estes arquétipos:
      - Refinamento de escopo (por exemplo, "Isto deve incluir pontos de integração com X e Y ou ficar limitado à correção do módulo local?")
      - Priorização de risco (por exemplo, "Quais destas áreas de risco em potencial devem receber verificações de bloqueio obrigatórias?")
      - Calibração de profundidade (por exemplo, "Esta é uma lista leve de sanidade pré-commit ou um portão formal de release?")
      - Enquadramento de audiência (por exemplo, "Isto será usado apenas pelo autor ou por colegas durante a revisão do PR?")
      - Exclusão de fronteira (por exemplo, "Devemos excluir explicitamente itens de ajuste de performance nesta rodada?")
      - Lacuna de classe de cenário (por exemplo, "Nenhum fluxo de recuperação detectado; caminhos de rollback / falha parcial estão no escopo?")

   Regras de formatação das perguntas:
   - Se apresentar opções, gere uma tabela compacta com as colunas: Option | Candidate | Why It Matters
   - Limite a no máximo as opções de A até E; omita a tabela se uma resposta livre for mais clara
   - Nunca peça ao usuário que repita o que ele já disse
   - Evite categorias especulativas (sem alucinação). Se estiver em dúvida, pergunte explicitamente: "Confirme se X pertence ao escopo."

   Padrões quando a interação for impossível:
   - Profundidade: Padrão
   - Audiência: Revisor (PR) se for relacionado a código; Autor caso contrário
   - Foco: os 2 agrupamentos de maior relevância

   Emita as perguntas (rotuladas Q1/Q2/Q3). Após as respostas: se 2 ou mais classes de cenário (Alternate / Exception / Recovery / Non-Functional) continuarem pouco claras, você PODE fazer até DUAS perguntas direcionadas adicionais (Q4/Q5), cada uma com uma justificativa de uma linha (por exemplo, "Risco de caminho de recuperação não resolvido"). Não ultrapasse cinco perguntas no total. Pule a escalada se o usuário recusar explicitamente mais perguntas.

4. **Entender o pedido do usuário**: combine `$ARGUMENTS` mais as respostas de esclarecimento:
   - Derive o tema do checklist (por exemplo, segurança, revisão, deploy, ux)
   - Consolide os itens obrigatórios explícitos mencionados pelo usuário
   - Mapeie as seleções de foco para o arcabouço de categorias
   - Infira qualquer contexto faltante a partir de especificação/plano/tarefas (NÃO alucine)

5. **Carregar o contexto da funcionalidade**: leia de FEATURE_DIR:
   - spec.md: requisitos e escopo da funcionalidade
   - plan.md (se existir): detalhes técnicos, dependências
   - tasks.md (se existir): tarefas de implementação

   **Estratégia de carregamento de contexto**:
   - Carregue apenas as porções necessárias e relevantes para as áreas de foco ativas (evite despejar o arquivo inteiro)
   - Prefira resumir seções longas em itens concisos de cenário/requisito
   - Use divulgação progressiva: adicione busca complementar apenas se detectar lacunas
   - Se os documentos-fonte forem grandes, gere itens de resumo intermediários em vez de embutir texto bruto

6. **Gerar o checklist**: use TEMPLATE_CONTENT como template estrutural e crie os "Testes de Unidade para Requisitos":
   - Crie o diretório `FEATURE_DIR/checklists/` se ele não existir
   - Gere um nome de arquivo de checklist único:
     - Use um nome curto e descritivo com base no domínio (por exemplo, `ux.md`, `api.md`, `security.md`)
     - Formato: `[domain].md`
   - Comportamento de manipulação do arquivo:
     - Se o arquivo NÃO existir: crie um novo arquivo e numere os itens começando em CHK001
     - Se o arquivo existir: acrescente novos itens ao arquivo existente, continuando a partir do último ID CHK (por exemplo, se o último item é CHK015, comece os novos itens em CHK016)
   - Nunca exclua nem substitua o conteúdo existente do checklist; sempre preserve e acrescente
   - Deixe todo item recém-gerado desmarcado (`[ ]`); o estado da caixa de seleção pertence ao revisor

   **PRINCÍPIO CENTRAL: teste os requisitos, não a implementação**:
   Todo item de checklist DEVE avaliar os PRÓPRIOS REQUISITOS quanto a:
   - **Completude**: todos os requisitos necessários estão presentes?
   - **Clareza**: os requisitos são sem ambiguidade e específicos?
   - **Consistência**: os requisitos estão alinhados entre si?
   - **Mensurabilidade**: os requisitos podem ser verificados objetivamente?
   - **Cobertura**: todos os cenários/casos de borda estão contemplados?

   **Estrutura de categorias**: agrupe os itens pelas dimensões de qualidade dos requisitos:
   - **Completude dos Requisitos** (todos os requisitos necessários estão documentados?)
   - **Clareza dos Requisitos** (os requisitos são específicos e sem ambiguidade?)
   - **Consistência dos Requisitos** (os requisitos se alinham sem conflitos?)
   - **Qualidade dos Critérios de Aceite** (os critérios de sucesso são mensuráveis?)
   - **Cobertura de Cenários** (todos os fluxos/casos estão contemplados?)
   - **Cobertura de Casos de Borda** (as condições de contorno estão definidas?)
   - **Requisitos Não Funcionais** (Performance, Segurança, Acessibilidade etc. estão especificados?)
   - **Dependências e Premissas** (estão documentadas e validadas?)
   - **Ambiguidades e Conflitos** (o que precisa de esclarecimento?)

   **COMO ESCREVER ITENS DE CHECKLIST: "Testes de Unidade para o Inglês"**:

   Erro: **INCORRETO** (testando a implementação):
   - "Verifique se a landing page exibe 3 cards de episódio"
   - "Teste se os estados de hover funcionam no desktop"
   - "Confirme que clicar no logo navega para a home"

   OK: **CORRETO** (testando a qualidade dos requisitos):
   - "O número exato e o layout dos episódios em destaque estão especificados?" [Completeness]
   - "'exibição proeminente' está quantificada com tamanho/posicionamento específicos?" [Clarity]
   - "Os requisitos de estado de hover são consistentes em todos os elementos interativos?" [Consistency]
   - "Os requisitos de navegação por teclado estão definidos para toda UI interativa?" [Coverage]
   - "O comportamento de fallback está especificado quando a imagem do logo falha ao carregar?" [Edge Cases]
   - "Os estados de carregamento estão definidos para dados assíncronos de episódio?" [Completeness]
   - "A especificação define a hierarquia visual para elementos de UI concorrentes?" [Clarity]

   **ESTRUTURA DO ITEM**:
   Cada item deve seguir este padrão:
   - Formato de pergunta sobre a qualidade do requisito
   - Foco no que está ESCRITO (ou não escrito) na especificação/plano
   - Inclua a dimensão de qualidade entre colchetes [Completeness/Clarity/Consistency/etc.]
   - Referencie a seção da especificação `[Spec §X.Y]` ao verificar requisitos existentes
   - Use o marcador `[Gap]` ao verificar requisitos ausentes

   **EXEMPLOS POR DIMENSÃO DE QUALIDADE**:

   Completude:
   - "Os requisitos de tratamento de erro estão definidos para todos os modos de falha da API? [Gap]"
   - "Os requisitos de acessibilidade estão especificados para todos os elementos interativos? [Completeness]"
   - "Os requisitos de breakpoint mobile estão definidos para layouts responsivos? [Gap]"

   Clareza:
   - "'carregamento rápido' está quantificado com limites de tempo específicos? [Clarity, Spec §NFR-2]"
   - "Os critérios de seleção de 'episódios relacionados' estão explicitamente definidos? [Clarity, Spec §FR-5]"
   - "'proeminente' está definido com propriedades visuais mensuráveis? [Ambiguity, Spec §FR-4]"

   Consistência:
   - "Os requisitos de navegação estão alinhados em todas as páginas? [Consistency, Spec §FR-10]"
   - "Os requisitos do componente de card são consistentes entre a landing page e a página de detalhe? [Consistency]"

   Cobertura:
   - "Os requisitos estão definidos para cenários de estado zero (sem episódios)? [Coverage, Edge Case]"
   - "Os cenários de interação concorrente de usuários são contemplados? [Coverage, Gap]"
   - "Os requisitos estão especificados para falhas de carregamento parcial de dados? [Coverage, Exception Flow]"

   Mensurabilidade:
   - "Os requisitos de hierarquia visual são mensuráveis/testáveis? [Acceptance Criteria, Spec §FR-1]"
   - "'peso visual equilibrado' pode ser verificado objetivamente? [Measurability, Spec §FR-2]"

   **Classificação e Cobertura de Cenários** (foco na qualidade dos requisitos):
   - Verifique se existem requisitos para: cenários Primário, Alternativo, Exceção/Erro, Recuperação, Não Funcional
   - Para cada classe de cenário, pergunte: "Os requisitos de [tipo de cenário] estão completos, claros e consistentes?"
   - Se a classe de cenário estiver ausente: "Os requisitos de [tipo de cenário] foram excluídos intencionalmente ou estão ausentes? [Gap]"
   - Inclua resiliência/rollback quando houver mutação de estado: "Os requisitos de rollback estão definidos para falhas de migração? [Gap]"

   **Requisitos de Rastreabilidade**:
   - MÍNIMO: 80% ou mais dos itens DEVEM incluir pelo menos uma referência de rastreabilidade
   - Cada item deve referenciar: a seção da especificação `[Spec §X.Y]`, ou usar marcadores: `[Gap]`, `[Ambiguity]`, `[Conflict]`, `[Assumption]`
   - Se não houver sistema de IDs: "Um esquema de IDs para requisitos e critérios de aceite está estabelecido? [Traceability]"

   **Levantar e Resolver Problemas** (problemas de qualidade dos requisitos):
   Faça perguntas sobre os próprios requisitos:
   - Ambiguidades: "O termo 'rápido' está quantificado com métricas específicas? [Ambiguity, Spec §NFR-1]"
   - Conflitos: "Os requisitos de navegação conflitam entre §FR-10 e §FR-10a? [Conflict]"
   - Premissas: "A premissa de 'API de podcast sempre disponível' está validada? [Assumption]"
   - Dependências: "Os requisitos da API externa de podcast estão documentados? [Dependency, Gap]"
   - Definições ausentes: "'hierarquia visual' está definida com critérios mensuráveis? [Gap]"

   **Consolidação de Conteúdo**:
   - Limite flexível: se os itens candidatos brutos passarem de 40, priorize por risco/impacto
   - Mescle quase-duplicatas que verificam o mesmo aspecto do requisito
   - Se houver mais de 5 casos de borda de baixo impacto, crie um único item: "Os casos de borda X, Y, Z estão contemplados nos requisitos? [Coverage]"

   **PROIBIDO DE FORMA ABSOLUTA**: estes transformam o checklist em teste de implementação, não de requisitos:
   - Erro: qualquer item começando com "Verifique", "Teste", "Confirme", "Cheque" mais comportamento de implementação
   - Erro: referências a execução de código, ações do usuário, comportamento do sistema
   - Erro: "Exibe corretamente", "funciona adequadamente", "funciona como esperado"
   - Erro: "Clique", "navegue", "renderize", "carregue", "execute"
   - Erro: casos de teste, planos de teste, procedimentos de QA
   - Erro: detalhes de implementação (frameworks, APIs, algoritmos)

   **PADRÕES OBRIGATÓRIOS**: estes testam a qualidade dos requisitos:
   - OK: "Os [tipos de requisito] estão definidos/especificados/documentados para [cenário]?"
   - OK: "[termo vago] está quantificado/esclarecido com critérios específicos?"
   - OK: "Os requisitos são consistentes entre [seção A] e [seção B]?"
   - OK: "[requisito] pode ser medido/verificado objetivamente?"
   - OK: "Os [casos de borda/cenários] estão contemplados nos requisitos?"
   - OK: "A especificação define [aspecto ausente]?"

7. **Referência de Estrutura**: gere o checklist seguindo o template canônico em `.specify/templates/checklist-template.md` para título, seção de metadados, cabeçalhos de categoria, nota de propriedade, seção de notas e formatação de IDs. Se o template não estiver disponível, use: título H1, linhas de metadados de propósito/criação, uma nota de propriedade explicando que `[x]` significa aprovação do revisor quanto à qualidade dos requisitos, seções de categoria `##` contendo linhas `- [ ] CHK### <requirement item>` com IDs incrementados globalmente a partir de CHK001, e notas de que `/speckit.implement` lê o estado do checklist mas não modifica os marcadores.

8. **Relatar**: emita o caminho completo do arquivo de checklist, a contagem de itens e resuma se a execução criou um novo arquivo ou acrescentou a um existente. Resuma:
   - Áreas de foco selecionadas
   - Nível de profundidade
   - Ator/momento
   - Quaisquer itens obrigatórios explícitos do usuário incorporados

**Importante**: cada invocação do comando `/speckit.checklist` usa um nome de arquivo de checklist curto e descritivo e ou cria um novo arquivo, ou acrescenta a um existente. Isso permite:

- Múltiplos checklists de tipos diferentes (por exemplo, `ux.md`, `test.md`, `security.md`)
- Nomes de arquivo simples e memoráveis que indicam o propósito do checklist
- Identificação e navegação fáceis na pasta `checklists/`

Para evitar desorganização, use tipos descritivos e limpe os checklists obsoletos quando terminar.

## Exemplos de tipos de checklist e itens de amostra

**Qualidade dos Requisitos de UX:** `ux.md`

Itens de amostra (testando os requisitos, e NÃO a implementação):

- "Os requisitos de hierarquia visual estão definidos com critérios mensuráveis? [Clarity, Spec §FR-1]"
- "O número e o posicionamento dos elementos de UI estão explicitamente especificados? [Completeness, Spec §FR-1]"
- "Os requisitos de estado de interação (hover, focus, active) estão definidos de forma consistente? [Consistency]"
- "Os requisitos de acessibilidade estão especificados para todos os elementos interativos? [Coverage, Gap]"
- "O comportamento de fallback está definido quando as imagens falham ao carregar? [Edge Case, Gap]"
- "'exibição proeminente' pode ser medida objetivamente? [Measurability, Spec §FR-4]"

**Qualidade dos Requisitos de API:** `api.md`

Itens de amostra:

- "Os formatos de resposta de erro estão especificados para todos os cenários de falha? [Completeness]"
- "Os requisitos de limitação de taxa estão quantificados com limites específicos? [Clarity]"
- "Os requisitos de autenticação são consistentes em todos os endpoints? [Consistency]"
- "Os requisitos de retry/timeout estão definidos para dependências externas? [Coverage, Gap]"
- "A estratégia de versionamento está documentada nos requisitos? [Gap]"

**Qualidade dos Requisitos de Performance:** `performance.md`

Itens de amostra:

- "Os requisitos de performance estão quantificados com métricas específicas? [Clarity]"
- "As metas de performance estão definidas para todas as jornadas críticas do usuário? [Coverage]"
- "Os requisitos de performance sob diferentes condições de carga estão especificados? [Completeness]"
- "Os requisitos de performance podem ser medidos objetivamente? [Measurability]"
- "Os requisitos de degradação estão definidos para cenários de alta carga? [Edge Case, Gap]"

**Qualidade dos Requisitos de Segurança:** `security.md`

Itens de amostra:

- "Os requisitos de autenticação estão especificados para todos os recursos protegidos? [Coverage]"
- "Os requisitos de proteção de dados estão definidos para informações sensíveis? [Completeness]"
- "O modelo de ameaças está documentado e os requisitos estão alinhados a ele? [Traceability]"
- "Os requisitos de segurança são consistentes com as obrigações de conformidade? [Consistency]"
- "Os requisitos de resposta a falha/violação de segurança estão definidos? [Gap, Exception Flow]"

## Contraexemplos: o que NÃO fazer

**INCORRETO: estes testam a implementação, não os requisitos:**

```markdown
- [ ] CHK001 - Verifica se a página inicial exibe 3 cartões de episódio [Spec §FR-001]
- [ ] CHK002 - Testa se os estados de hover funcionam no computador [Spec §FR-003]
- [ ] CHK003 - Confirma que clicar na logo leva à página inicial [Spec §FR-010]
- [ ] CHK004 - Verifica se a seção de episódios relacionados mostra de 3 a 5 itens [Spec §FR-005]
```

**CORRETO: estes testam a qualidade dos requisitos:**

```markdown
- [ ] CHK001 - A quantidade e o layout dos episódios em destaque estão especificados de forma explícita? [Completeness, Spec §FR-001]
- [ ] CHK002 - Os requisitos de estado de hover estão definidos de forma consistente para todos os elementos interativos? [Consistency, Spec §FR-003]
- [ ] CHK003 - Os requisitos de navegação estão claros para todos os elementos clicáveis da marca? [Clarity, Spec §FR-010]
- [ ] CHK004 - O critério de seleção dos episódios relacionados está documentado? [Gap, Spec §FR-005]
- [ ] CHK005 - Os requisitos de estado de carregamento estão definidos para dados de episódios assíncronos? [Gap]
- [ ] CHK006 - Os requisitos de "hierarquia visual" podem ser medidos de forma objetiva? [Measurability, Spec §FR-001]
```

**Diferenças principais:**

- Incorreto: testa se o sistema funciona corretamente
- Correto: testa se os requisitos estão escritos corretamente
- Incorreto: verificação de comportamento
- Correto: validação da qualidade dos requisitos
- Incorreto: "Isto faz X?"
- Correto: "X está claramente especificado?"

## Verificações após a execução

**Verifique ganchos de extensão (após a geração do checklist)**:
Verifique se `.specify/extensions.yml` existe na raiz do projeto.
- Se existir, leia o arquivo e procure entradas sob a chave `ganchos.after_checklist`
- Se o YAML não puder ser analisado ou for inválido, ignore a verificação de ganchos em silêncio e continue normalmente
- Descarte ganchos em que `enabled` seja explicitamente `false`. Trate ganchos sem o campo `enabled` como habilitados por padrão.
- Para cada gancho restante, **não** tente interpretar nem avaliar expressões de `condition` do gancho:
  - Se o gancho não tiver o campo `condition`, ou ele estiver nulo/vazio, trate o gancho como executável
  - Se o gancho definir um `condition` não vazio, ignore o gancho e deixe a avaliação da condição para a implementação do HookExecutor
- Para cada gancho executável, emita a saída a seguir conforme o sinalizador `optional`:
  - **Gancho opcional** (`optional: true`):
    ```
    ## Extension Ganchos

    **Gancho opcional**: {extension}
    Comando: `/{command}`
    Descrição: {description}

    Prompt: {prompt}
    Para executar: `/{command}`
    ```
  - **Gancho obrigatório** (`optional: false`):
    ```
    ## Extension Ganchos

    **Gancho automático**: {extension}
    Executando: `/{command}`
    EXECUTE_COMMAND: {command}
    ```
    Depois de emitir o bloco acima, você DEVE de fato invocar o gancho e aguardar que ele termine antes de continuar. Execute-o do mesmo modo que você executaria o comando por conta própria neste agente/sessão (a invocação pode diferir do id literal `{command}` mostrado acima, por exemplo, um agente em modo skills o executa como `/skill:speckit-...` ou `$speckit-...`). Emitir o bloco sozinho não executa o gancho.
- Se nenhum gancho estiver registrado ou `.specify/extensions.yml` não existir, ignore em silêncio
