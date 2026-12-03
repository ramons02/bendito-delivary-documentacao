# Tarefas: Fechar o caixa do dia com conferência cega

**Entrada**: Documentos de desenho em `/specs/008-fechar-caixa-do-dia/`
**Pré-requisitos**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/)
**Dependência de história**: as HU-001 a HU-007 implementadas. A HU-002 entrega a transição, a trava do dia, a guarda, o `DiaController`, a `DiaValidation`, as mensagens fixas de dia e a rota de encerramento que esta história estende. A HU-003 entrega o formato do valor e a conversão da vírgula. A HU-006 entrega o `IResumoDiaRepository` e o painel. A HU-007 entrega a exclusão dos estornados e a listagem com a quantidade de movimentações.

**Testes**: Obrigatórios pelo Artigo XI da constituição. Toda história traz testes unitários, de regressão, ponta a ponta de API, Playwright de tela em computador e em largura de celular e Vitest no front-end, no mesmo pedido de merge do código que cobrem.

**Organização**: as tarefas são agrupadas por história de usuário. As três histórias entram juntas em um único pedido de merge por repositório de código.

## Formato: `[ID] [P?] [Story] Descrição`

- **[P]**: pode rodar em paralelo, em arquivos diferentes e sem dependência de tarefa incompleta.
- **[Story]**: história de usuário à qual a tarefa pertence: US1, US2 ou US3.
- Cada tarefa cita o caminho de arquivo exato.

## Convenções de caminho

- Back-end: `bendito-delivary-api/`, no pacote `br.com.beneditofogao`, módulo `business/dia`. Testes unitários terminam em `Test` (JUnit e Mockito, sem Spring); ponta a ponta e regressão terminam em `IT` (PostgreSQL real).
- Front-end: `bendito-delivary-app/`.

Nenhum módulo novo e nenhuma alteração no `core/`.

---

## Fase 1: Preparação (infraestrutura compartilhada)

**Meta**: criar a migration, os DTOs, as mensagens, o cálculo, a validação, a extensão do modelo, do repositório, do serviço e do controlador no back-end, o auxiliar de teste, e o serviço de API e as constantes no front-end.

- [X] T001 Criar a migration `V9__adiciona_conferencia_de_fechamento_em_dia.sql`, logo depois da V8 da HU-007, que acrescenta a `dia` as colunas `troco_inicial`, `valor_esperado`, `valor_contado` e `diferenca`, todas `NUMERIC(14,2)` e nulas, com a restrição `CHECK` de que o dia `EM_ANDAMENTO` tem as quatro nulas, a restrição de que `troco_inicial` e `valor_contado`, quando preenchidos, ficam entre `0` e `999999.99`, e a restrição de que `diferenca` é igual a `valor_contado - valor_esperado` quando os dois estão preenchidos, sem obrigar os campos no estado `ENCERRADO` (dias encerrados antes desta migration), em `bendito-delivary-api/src/main/resources/db/migration/V9__adiciona_conferencia_de_fechamento_em_dia.sql`
- [X] T002 [P] Criar `FechamentoEntradaDTO` com `diaId`, `valorContado`, `trocoInicial` e `valorEsperado`, todos como `String`, `ConferenciaDTO` com `diaId` (`Long`), `trocoInicial`, `valorEsperado`, `valorContado`, `diferenca` (texto decimal com duas casas) e `situacao` (texto), e o registro `ValoresFechamento` com os valores já interpretados como `BigDecimal` (`valorEsperado` nulo na conferência), em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/FechamentoEntradaDTO.java`, `ConferenciaDTO.java` e `ValoresFechamento.java`
- [X] T003 [P] Criar `FechamentoMensagens` com as oito mensagens fixas do contrato como constantes únicas: `[valorContado] Informe o valor contado na gaveta.`, `[valorContado] Use no máximo duas casas decimais.`, `[valorContado] O valor contado deve ser de no máximo R$ 999.999,99.`, `[trocoInicial] Informe um valor válido ou deixe em branco.`, `[trocoInicial] Use no máximo duas casas decimais.`, `[trocoInicial] O troco que estava na gaveta deve ser de no máximo R$ 999.999,99.`, `[valorEsperado] Confira o caixa antes de confirmar o fechamento.` e `Os lançamentos do dia mudaram depois da conferência. Confira o caixa de novo.`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/FechamentoMensagens.java`
- [X] T004 [P] Criar `FechamentoCalculo`, classe pura sem Spring nem banco, com o valor esperado (dinheiro em gaveta mais troco), a diferença (contado menos esperado) e a situação (`SOBRA` se a diferença é maior que zero, `FALTA` se é menor, `EXATO` se é zero, comparando com `compareTo` e não com `equals`, para `0.00` e `0` serem iguais), com decimais exatos e sem arredondamento, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/FechamentoCalculo.java`
- [X] T005 Criar `IFechamentoValidation` e `FechamentoValidation`, que aparam os espaços das pontas, tratam `trocoInicial` ausente, nulo, vazio ou só com espaços como `0.00`, e validam na ordem `valorContado`, `trocoInicial` e, só quando pedido pelo encerramento, `valorEsperado`; dentro de cada valor: formato da HU-003 (sinal de menos opcional, dígitos, ponto com dígitos opcionais, sem notação científica nem sinal de mais), casas decimais, não negativo e teto `999999.99` (o `valorEsperado` só formato e casas, com uma única mensagem), lançando `FieldValidationException` com a primeira mensagem de `FechamentoMensagens` que falhar, e devolvem `ValoresFechamento`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/IFechamentoValidation.java` e `FechamentoValidation.java`, dependente de T002 e T003
- [X] T006 Estender `DiaModel` com `trocoInicial`, `valorEsperado`, `valorContado` e `diferenca` (`BigDecimal`, nulos no dia em andamento), `DiaDTO` com os mesmos campos como texto decimal com duas casas e `situacao`, e `DiaMapper` para ler e escrever as quatro colunas e derivar `situacao` por `FechamentoCalculo`, preenchendo os cinco campos só no `diaEncerrado` da resposta do encerramento e deixando-os fora quando nulos; a listagem `GET /api/v1/dias/encerrados` da HU-002 não muda nesta história, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/DiaModel.java`, `DiaDTO.java` e `DiaMapper.java`, dependente de T004
- [X] T007 Estender `IDiaRepository.encerrar` e `DiaRepositoryImpl` para gravar `troco_inicial`, `valor_esperado`, `valor_contado` e `diferenca` no mesmo `UPDATE` que marca o dia como encerrado e grava `encerrado_em` (HU-002), com SQL explícito em `JdbcTemplate`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/IDiaRepository.java` e `DiaRepositoryImpl.java`, dependente de T006
- [X] T008 Estender `IDiaService` e `DiaService` com `conferirCaixa(FechamentoEntradaDTO)` e trocar `encerrarDia(diaId)` por `encerrarDia(FechamentoEntradaDTO)`. `conferirCaixa` abre transação somente de leitura com `REPEATABLE_READ` no próprio método e, na ordem: confere o `diaId` presente (`DiaValidation`, HU-002), valida os valores (`FechamentoValidation`, sem `valorEsperado`), interpreta o `diaId` e lê o dia sem trava (`buscarPorId`), aplica as regras de dia da HU-002 (existência; dia com estado `ENCERRADO` recusado com `DIA_JA_ENCERRADO`, sem a leitura travada do dia em andamento; dia sem movimentações), lê `vendasEmDinheiro` e `saidasDaGaveta` pelo `IResumoDiaRepository` da HU-006, calcula por `FechamentoCalculo` e devolve o `ConferenciaDTO`, sem gravar nada. `encerrarDia` mantém a transação e a trava da HU-002 (`SELECT ... FOR UPDATE`) no método de entrada e acrescenta, na ordem do contrato: os valores com `valorEsperado` logo depois do `diaId`, e, depois das regras de dia, a leitura do dinheiro em gaveta na mesma transação, o recálculo do esperado e a recusa com `BusinessException` e a mensagem de conferência desatualizada se for diferente do recebido (comparando com `compareTo`), e só então o encerramento com os quatro valores e a criação do novo dia (HU-002), em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/IDiaService.java` e `DiaService.java`, dependente de T004, T005 e T007
- [X] T009 Acrescentar ao `DiaController` o `POST /api/v1/dias/atual/conferir`, que recebe `FechamentoEntradaDTO` e responde `200` com o `ConferenciaDTO` direto, e passar o `POST /api/v1/dias/atual/encerrar` a receber `FechamentoEntradaDTO` e chamar `encerrarDia(entrada)`, sem outra rota de escrita do dia, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/dia/DiaController.java`, dependente de T008
- [X] T010 [P] Criar o auxiliar de teste `FechamentoTesteApoio`, que encerra um dia pela API real chamando a conferência com um valor contado válido e o encerramento com o `valorEsperado` devolvido, para os testes desta história e das vizinhas, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/FechamentoTesteApoio.java`, dependente de T009
- [X] T011 [P] Implementar no front-end `diaService.conferirCaixa(diaId, { valorContado, trocoInicial })` e trocar `diaService.encerrarDia(diaId)` por `encerrarDia(diaId, { valorContado, trocoInicial, valorEsperado })`, com o `diaId` como texto decimal, os valores convertidos de vírgula para ponto pela mesma conversão da HU-003, o troco em branco não enviado e o status e a mensagem da falha preservados, em `bendito-delivary-app/src/services/diaService.js`
- [X] T012 [P] Criar as constantes da tela de fechamento com os textos fixos da spec: `Fechar o caixa do dia`, `Não há lançamentos para fechar.`, `Conte o dinheiro que está na gaveta e informe o total. O valor esperado só aparece depois da sua contagem.`, `Dinheiro contado na gaveta`, `Troco que já estava na gaveta antes das vendas (opcional)`, `Cancelar`, `Conferir`, `Sobra de caixa`, `Falta de caixa`, `Caixa batendo certinho`, `Esperado em gaveta`, `Contado em gaveta`, `Ao confirmar o fechamento, o dia vai para o histórico e não poderá ser alterado. Um novo dia começa vazio.`, `Recontar`, `Confirmar fechamento`, `Não foi possível conferir o caixa. Tente de novo.` e `Não foi possível fechar o caixa. Tente de novo.`, as mensagens de validação da tela (as do servidor sem o prefixo do campo) e a mensagem de conferência desatualizada, em `bendito-delivary-app/src/constants/fechamento.js`

**Checkpoint**: o back-end confere e encerra com os valores, e o front-end tem o serviço de API e as constantes. Nenhuma tela nova ainda.

---

## Fase 2: História 1, conferir às cegas e encerrar o caixa (Prioridade: P1)

**Meta**: a conferência cega mostra o esperado e a diferença depois do contado, e o encerramento grava os valores mostrados.

**Teste independente**: com um dia que tenha vendas em dinheiro e saídas da gaveta, abrir o fechamento, conferir que o esperado não aparece, informar o contado e o troco, conferir o resultado contra a conta feita à mão, confirmar e conferir o dia encerrado com os valores e o novo dia vazio.

### Testes da História 1 (obrigatórios)

> **Nota**: escrever estes testes primeiro e conferir que falham antes da implementação.

- [X] T013 [P] [US1] Teste unitário de `FechamentoCalculo`: esperado com e sem troco, diferença positiva, negativa e zero, situação `SOBRA`, `FALTA` e `EXATO`, um centavo para cada lado, `0.00` igual a `0`, esperado negativo (dinheiro em gaveta negativo) e centavos sem perda de precisão, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/FechamentoCalculoTest.java`
- [X] T014 [P] [US1] Teste unitário de `FechamentoValidation`: cada uma das sete mensagens de campo, com texto igual ao de `FechamentoMensagens`; contado ausente, vazio, `abc`, `1e2`, `+5`, `-5`, `10.555`, `-5.555` (mensagem de casas), `1000000.00` e `999999.99` (aceito) e `0` (aceito); troco ausente, nulo, vazio e só com espaços valendo `0.00`, e `-1`, `abc`, `1.555` e `1000000`; espaços nas pontas aceitos; `valorEsperado` ausente, inválido e com três casas só quando pedido, e negativo aceito; a ordem contado, troco, esperado, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/FechamentoValidationTest.java`
- [X] T015 [P] [US1] Teste unitário de `DiaService.conferirCaixa` e `DiaService.encerrarDia(entrada)` com repositórios e validações simulados: a ordem das oito verificações do contrato (campo inválido com `diaId` inexistente responde o erro de campo, sem acessar o repositório), a conferência sem nenhuma chamada de escrita, o encerramento chamando `encerrar` com os quatro valores, a recusa por conferência desatualizada sem chamar `encerrar` nem criar dia, e o esperado igual com escala diferente (`75.0` e `75.00`) aceito, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/DiaServiceFechamentoTest.java`
- [X] T016 [P] [US1] Teste de ponta a ponta de API do `POST /api/v1/dias/atual/conferir` com o dia do exemplo da HU-006: `200` com `valorEsperado` `"75.00"`, `diferenca` `"5.00"` e `SOBRA` para contado `80.00` e troco `20.00`, `FALTA` e `EXATO`, troco ausente, nulo, `""` e `"  "` como `"0.00"`, contado `0`; `400` com cada mensagem fixa e sem `valorEsperado` na resposta quando falta o contado; `400` de campo antes do `404` de dia inexistente; `404` `Dia não encontrado.` para `diaId` inexistente e `abc`; `422` de dia já encerrado e de dia sem movimentações com as mensagens da HU-002; `valorEsperado` no corpo ignorado; e que nada mudou no dia depois de várias conferências, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/FechamentoConferirIT.java`
- [X] T017 [P] [US1] Teste de ponta a ponta de API do `POST /api/v1/dias/atual/encerrar` com o corpo estendido: `200` com `diaEncerrado` trazendo os quatro valores e `situacao`, as quatro colunas gravadas no dia encerrado e nulas no novo dia, `400` sem `valorEsperado` e sem `valorContado` (o corpo só com `diaId` da HU-002), `400` de campo antes do `404`, `422` de dia sem movimentações sem gravar nada, a restrição `CHECK` recusando valores de conferência num dia em andamento por SQL direto, `GET /api/v1/dias/encerrados` da HU-002 continuando a listar o dia, e os quatro valores do dia encerrado iguais depois de uma nova conferência, de um novo encerramento com o `diaId` antigo e de uma tentativa de lançamento nele, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/FechamentoEncerrarIT.java`
- [X] T018 [P] [US1] Teste de regressão de concorrência: venda em dinheiro registrada entre a conferência e a confirmação gera `422` com a mensagem de conferência desatualizada, o dia continua em andamento e nada é gravado; venda por PIX no mesmo ponto não impede o encerramento; venda em dinheiro disparada em paralelo com a confirmação ou entra antes e a confirmação é recusada como desatualizada, ou é recusada como dia encerrado, nunca gravando uma diferença diferente da enviada; duas confirmações simultâneas dão um `200`, uma recusa de dia já encerrado e um único dia encerrado, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/FechamentoConcorrenciaIT.java`
- [X] T019 [P] [US1] Teste de ponta a ponta de API com estorno (HU-007, dono único aqui): venda em dinheiro estornada fora do esperado, esperado negativo `"-45.00"` com contado `0` dando `SOBRA` de `"45.00"`, estorno de dinheiro entre a conferência e a confirmação gerando conferência desatualizada, e dia só com estornos conferido com esperado igual ao troco e encerrado, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/FechamentoEstornoIT.java`
- [X] T020 [P] [US1] Teste Vitest de `diaService.conferirCaixa` e `diaService.encerrarDia`: corpo enviado com o `diaId` como texto, `80,00` e `1.234,50` convertidos para `80.00` e `1234.50`, troco em branco não enviado, `valorEsperado` só no encerramento, e o repasse do status e da mensagem em `400`, `404`, `422`, `500` e falha de rede, em `bendito-delivary-app/tests/unit/diaServiceFechamento.test.js`
- [X] T021 [P] [US1] Teste Vitest da janela `FechamentoCaixa` no fluxo principal: `role="dialog"` com nome `Fechar o caixa do dia`, foco no valor contado, nenhum valor esperado na contagem, validação da tela com cada mensagem abaixo do campo e o texto digitado mantido, sem pedido ao servidor; resultado com `Sobra de caixa` e `Falta de caixa` com o valor absoluto da diferença e `Caixa batendo certinho` sem valor, `Esperado em gaveta` e `Contado em gaveta` com os valores do servidor, inclusive `-R$ 45,00` (comparando o texto de moeda com o espaço não separável U+00A0 normalizado); `400` do servidor no campo indicado e o de `valorEsperado` voltando à contagem; `Conferir` e `Confirmar fechamento` desabilitados durante o pedido e reabilitados na falha; falha de rede e `500` com `Não foi possível conferir o caixa. Tente de novo.` na contagem e `Não foi possível fechar o caixa. Tente de novo.` no resultado, em `role="alert"`, sem mover o foco; conferência desatualizada voltando à contagem com os valores e a mensagem; as recusas de dia avisando a página para fechar a janela e recarregar o dia, e o atributo `aria-modal`, em `bendito-delivary-app/tests/unit/FechamentoCaixa.test.jsx`
- [X] T022 [P] [US1] Teste Playwright em computador do fluxo dos cenários 1, 2, 4 e 10 do guia rápido: abrir o fechamento, contagem sem esperado, sobra, falta e exato, troco em branco, contado zero, confirmar, novo dia vazio com o painel do novo dia, e a parte de estorno e de esperado negativo (HU-007, dono único aqui), em `bendito-delivary-app/tests/e2e/fechar-caixa-desktop.spec.js`
- [X] T023 [P] [US1] Teste Playwright em largura de celular dos mesmos fluxos de T022, com o teclado numérico nos dois campos (`inputMode="decimal"`), em `bendito-delivary-app/tests/e2e/fechar-caixa-mobile.spec.js`
- [X] T024 [P] [US1] Teste Playwright em computador das recusas dos cenários 3, 7, 8 e 9 do guia rápido: validação dos valores, conferência desatualizada por venda em outra aba, aba desatualizada (janela fecha e a tela vai ao novo dia, inclusive com a listagem respondendo `estado` `ENCERRADO`), falha da recarga do dia atual com `Tentar de novo`, confirmação de estorno aberta fechada ao abrir o fechamento, falha de rede na conferência e na confirmação por interceptação de rota (`page.route`), confirmação gravada com a resposta perdida e clique duplo gerando um único pedido, em `bendito-delivary-app/tests/e2e/fechar-caixa-recusas-desktop.spec.js`
- [X] T025 [P] [US1] Teste Playwright em largura de celular dos mesmos fluxos de T024, em `bendito-delivary-app/tests/e2e/fechar-caixa-recusas-mobile.spec.js`

### Implementação da História 1

- [X] T026 [US1] Criar `BotaoFecharCaixa` com o botão `Fechar o caixa do dia` no estilo de perigo do protótipo, que chama `onFechar`, e uma referência para devolver o foco, em `bendito-delivary-app/src/components/BotaoFecharCaixa.jsx`, dependente de T012
- [X] T027 [US1] Criar a janela `FechamentoCaixa` (`role="dialog"`, `aria-modal`, nome `Fechar o caixa do dia`) com a etapa de contagem (texto, dois campos de valor com `inputMode="decimal"`, foco no contado, validação da tela com as mensagens das constantes, `Cancelar` e `Conferir`) e a etapa de resultado (situação, valor absoluto da diferença fora do exato, `Esperado em gaveta`, `Contado em gaveta`, o texto de confirmação e os botões `Recontar`, `Cancelar` e `Confirmar fechamento`), chamando `conferirCaixa` e `encerrarDia` com os valores da última conferência, com os botões desabilitados durante o pedido, os avisos de falha em `role="alert"`, a conferência desatualizada e o `400` de `valorEsperado` voltando à contagem com os valores, o `400` de campo no campo indicado, e avisando a página (`onEncerrado` e `onDiaTrocado` com a mensagem) no sucesso e nas recusas de dia, em `bendito-delivary-app/src/components/FechamentoCaixa.jsx`, dependente de T011 e T012
- [X] T028 [US1] Integrar à `DiaPage` o `BotaoFecharCaixa` junto do painel da HU-006 e a janela: abrir ao escolher o botão; no sucesso, fechar a janela e seguir a HU-002 (descartar o estado do dia encerrado e recarregar o dia atual com `GET /api/v1/dias/atual`, com o painel pedindo o resumo do novo dia), substituindo a confirmação simples das tarefas T023 a T026 da HU-002; nas recusas de dia, fechar a janela, mostrar a mensagem e recarregar o dia atual uma vez, sem laço, reaproveitando a recarga da HU-002, e, se a recarga falhar, mostrar o aviso com `Tentar de novo` da HU-006; ao abrir a janela, fechar a confirmação de estorno da HU-007 aberta, sem estornar, e manter as demais ações da tela inacessíveis enquanto a janela está aberta; com a listagem ou o resumo respondendo `estado` `ENCERRADO`, não mudar o botão e deixar a troca de dia para a recusa da conferência, em `bendito-delivary-app/src/pages/DiaPage.jsx`, dependente de T026 e T027
- [X] T029 [US1] Ajustar os testes de back-end das specs vizinhas que encerram um dia para usar `FechamentoTesteApoio` ou mandar o corpo completo, sem mudar o que verificam: HU-002 T013 (`DiaServiceTest`, nova assinatura), T014 (`DiaValidationTest`, ordem com os campos), T015 (`DiaControllerIT`), T015B (`DiaNaoEncontradoIT`, `diaId` inexistente e não numérico com campos válidos), T016 (`DiaTransicaoRegressaoIT`), T017 (`DiaEncerramentoConcorrenteIT`), T017B (`DiaAbaDesatualizadaRegressaoIT`), T028 (`DiaLancamentoGuardIT`), T029 (`DiaImutabilidadeIT`) e T037 (`DiaHistoricoIT`); HU-006 T013 (`ResumoDiaHistoricoCoerenciaIT`) e T014 (`ResumoDiaConcorrenciaIT`); e os testes das HU-003, HU-004, HU-005 e HU-007 que encerram um dia, achados pela busca por `/dias/atual/encerrar` e por `encerrarDia(` em `bendito-delivary-api/src/test/`, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/`, dependente de T010
- [X] T030 [US1] Criar o auxiliar de tela `fecharCaixa(page, { contado, troco })`, que abre a janela, confere e confirma, e ajustar os testes de front-end das specs vizinhas que encerram um dia, sem mudar o que verificam: HU-002 T019 (`diaService.test.js`, nova assinatura), T020 (`DiaPage.test.jsx`), T021 e T022 (`fechamento-desktop.spec.js` e `fechamento-mobile.spec.js`), T031 e T032 (`dia-encerrado-desktop.spec.js` e `dia-encerrado-mobile.spec.js`) e T039 e T040 (`historico-desktop.spec.js` e `historico-mobile.spec.js`); HU-006 T024 e T025 (`painel-atualizacao-desktop.spec.js` e `painel-atualizacao-mobile.spec.js`); e os testes de tela das HU-003, HU-004, HU-005 e HU-007 que encerram um dia, achados pela busca por `Fechar o caixa do dia`, `/dias/atual/encerrar` e `encerrarDia(` em `bendito-delivary-app/tests/`, em `bendito-delivary-app/tests/e2e/apoio/fechamento.js` e nesses testes, dependente de T028

**Checkpoint**: a conferência cega e o encerramento com os valores funcionam, e os testes das specs vizinhas passam com o corpo novo.

---

## Fase 3: História 2, recontar ou cancelar antes da confirmação (Prioridade: P2)

**Meta**: o responsável volta à contagem ou desiste sem gravar nada.

**Teste independente**: conferir, recontar com outro valor e ver o novo resultado; cancelar na contagem e no resultado e conferir que nada foi gravado.

### Testes da História 2 (obrigatórios)

- [X] T031 [P] [US2] Teste Vitest de recontar e cancelar: `Recontar` volta à contagem com os dois valores digitados e o foco no contado, sem pedido ao servidor; a nova conferência mostra a nova diferença; `Cancelar` na contagem e no resultado fecha a janela sem pedido ao servidor, com o foco de volta no botão `Fechar o caixa do dia`; reabrir começa com os campos vazios, em `bendito-delivary-app/tests/unit/FechamentoCaixaRecontar.test.jsx`
- [X] T032 [P] [US2] Teste Playwright em computador do cenário 5 do guia rápido, conferindo pela API que o dia continua em andamento e sem valores de conferência depois de recontar e de cancelar, em `bendito-delivary-app/tests/e2e/fechar-caixa-recontar-desktop.spec.js`
- [X] T033 [P] [US2] Teste Playwright em largura de celular do cenário 5 do guia rápido, em `bendito-delivary-app/tests/e2e/fechar-caixa-recontar-mobile.spec.js`

### Implementação da História 2

- [X] T034 [US2] Implementar na janela `Recontar` (volta à contagem com os valores e o foco no contado) e `Cancelar` nas duas etapas (chama `onCancelar`, sem pedido), em `bendito-delivary-app/src/components/FechamentoCaixa.jsx`, dependente de T027
- [X] T035 [US2] Na `DiaPage`, fechar a janela no cancelamento, desmontando-a para reabrir com os campos vazios, e devolver o foco ao botão `Fechar o caixa do dia`, em `bendito-delivary-app/src/pages/DiaPage.jsx`, dependente de T028 e T034

**Checkpoint**: as Histórias 1 e 2 funcionam. Recontar e cancelar nunca gravam.

---

## Fase 4: História 3, não fechar um dia sem lançamentos (Prioridade: P2)

**Meta**: o botão fica indisponível com a mensagem enquanto o dia não tem movimentação e fica disponível na primeira.

**Teste independente**: abrir um dia sem lançamentos, conferir o botão indisponível e a mensagem, registrar uma venda e conferir o botão disponível.

### Testes da História 3 (obrigatórios)

> **Nota**: a recusa de dia sem movimentações no servidor já é testada em T016 e T017.

- [X] T036 [P] [US3] Teste Vitest do estado do botão: indisponível com `Não há lançamentos para fechar.` quando `totalLancamentos` é zero, disponível quando é maior que zero, disponível depois de uma venda ou saída registrada com sucesso, disponível quando a listagem da HU-007 traz movimentações, inclusive só estornadas, e indisponível de novo depois da troca para um novo dia vazio, em `bendito-delivary-app/tests/unit/BotaoFecharCaixa.test.jsx`
- [X] T037 [P] [US3] Teste Playwright em computador do cenário 6 do guia rápido, com o passo da aba de pedidos só quando a HU-015 existir, em `bendito-delivary-app/tests/e2e/fechar-caixa-sem-lancamentos-desktop.spec.js`
- [X] T038 [P] [US3] Teste Playwright em largura de celular do cenário 6 do guia rápido, em `bendito-delivary-app/tests/e2e/fechar-caixa-sem-lancamentos-mobile.spec.js`

### Implementação da História 3

- [X] T039 [US3] Acrescentar ao `BotaoFecharCaixa` a propriedade `temLancamentos`: sem ela verdadeira, o botão fica desabilitado e mostra `Não há lançamentos para fechar.`, ligado ao botão por `aria-describedby`, em `bendito-delivary-app/src/components/BotaoFecharCaixa.jsx`, dependente de T026
- [X] T040 [US3] Na `DiaPage`, manter `temLancamentos` do dia exibido: verdadeiro quando `totalLancamentos` do dia atual é maior que zero, quando uma venda ou saída é registrada com sucesso e quando a listagem da HU-007 (`GET /api/v1/dias/{diaId}/lancamentos`) traz ao menos um item em `itens`; recalculado do zero na troca do dia exibido, em `bendito-delivary-app/src/pages/DiaPage.jsx`, dependente de T035 e T039

**Checkpoint**: as três histórias funcionam juntas e entram no mesmo pedido de merge.

---

## Fase 5: Acabamento e pontos transversais

> **Nota**: T041 a T046 entram no mesmo pedido de merge de cada repositório de código, sobre o que ele entrega. T047 é do repositório de documentação e não pertence a nenhum dos pedidos de código.

- [X] T041 [P] Registrar a funcionalidade no `CHANGELOG.md` do back-end, com a rota de conferência e o corpo estendido do encerramento, em `bendito-delivary-api/CHANGELOG.md`
- [X] T042 [P] Registrar a funcionalidade no `CHANGELOG.md` do front-end, em `bendito-delivary-app/CHANGELOG.md`
- [X] T043 Rodar a suíte completa dos dois repositórios: unitários, regressão, ponta a ponta de API, Vitest e Playwright nas duas larguras
- [X] T044 Executar os cenários 1 a 10 do [quickstart.md](./quickstart.md) e registrar o resultado
- [X] T045 [P] Conferir que nenhum texto de interface tem emoji, travessão ou código de história, conforme os Artigos III, IV e VII
- [X] T046 [P] Conferir pela busca por `/dias/atual/encerrar`, `encerrarDia(` e `Fechar o caixa do dia` nos testes dos dois repositórios que nenhum teste vizinho ficou sem o ajuste de T029 e T030
- [X] T047 [P] Conferir que o teste Playwright do protótipo `prototipo/tests/e2e/fechamento-e-historico.spec.js` continua passando sem mudança, já que o protótipo não muda nesta história, no repositório de documentação

---

## Dependências e ordem de execução

### Dependências de fase

- **Preparação (Fase 1)**: depende das HU-001 a HU-007 implementadas.
- **História 1 (Fase 2)**: depende da Preparação. Os testes de back-end (T013 a T019) dependem de T001 a T010.
- **História 2 (Fase 3)**: depende da janela da História 1 (T027 e T028).
- **História 3 (Fase 4)**: depende do botão da História 1 (T026) e da `DiaPage` da História 2 (T035).
- **Acabamento (Fase 5)**: depende das três histórias.

### Dependências externas

- HU-002: transição, trava, guarda, `DiaValidation`, mensagens de dia e a rota de encerramento. As tarefas de tela T023 a T026 dela são substituídas por T028 desta. Os testes dela listados em T029 e T030 são ajustados aqui.
- HU-003: formato do valor e conversão da vírgula, reaproveitados em T005 e T011.
- HU-006: `IResumoDiaRepository`, lido em T008, e o painel, junto do qual o botão fica.
- HU-007: exclusão dos estornados da consulta e listagem com a quantidade de movimentações. Os testes de estorno desta história (T019 e a parte de estorno de T022 e T023) têm dono único aqui e rodam no pedido de merge desta história.
- HU-015: o passo da aba de pedidos de T037 e T038 só roda quando ela existir.
- HU-013: autenticação. A resposta `401` é testada nela.

### Dentro de cada história

- Os testes são escritos antes e falham antes da implementação.
- DTOs, mensagens e cálculo antes da validação; validação e repositório antes do serviço; serviço antes da rota.
- O serviço de API do front-end antes da tela.
- As tarefas que editam o mesmo arquivo (`FechamentoCaixa.jsx`, `BotaoFecharCaixa.jsx` e `DiaPage.jsx`) seguem a ordem dos números.

### Oportunidades de paralelismo

- T002, T003 e T004 rodam em paralelo; T010, T011 e T012 também.
- Os testes `[P]` de cada história rodam em paralelo.
- Back-end e front-end avançam em paralelo depois da Preparação.

---

## Estratégia de implementação

1. Concluir a Preparação.
2. Concluir a História 1, com os ajustes dos testes vizinhos (T029 e T030).
3. Concluir as Histórias 2 e 3.
4. Abrir um único pedido de merge por repositório de código, com o código e os testes juntos, executando todos os cenários do guia rápido (T044).

---

## Notas

- `[P]` indica arquivos diferentes e sem dependência de tarefa incompleta.
- Commitar por tarefa ou por grupo lógico, com o código e os testes dele no mesmo commit.
- A conferência nunca grava. O encerramento grava os valores mostrados ou nada.
- O esperado vem sempre do servidor. A tela nunca o calcula.
