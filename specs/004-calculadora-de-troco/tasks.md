# Tarefas: Calculadora de troco

**Entrada**: Documentos de desenho em `/specs/004-calculadora-de-troco/`
**Pré-requisitos**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/)
**Dependência de história**: a HU-003 entrega o módulo `lancamento`, a rota `POST /api/v1/dias/{diaId}/lancamentos`, as validações de campo, a constante `MensagensLancamento` e o formulário `FormVenda`. Esta história começa com esses itens existentes.

**Testes**: Obrigatórios pelo Artigo XI da constituição. Toda história traz testes unitários, de regressão, ponta a ponta de API, Playwright de tela em computador e em largura de celular e Vitest no front-end, no mesmo pedido de merge.

**Organização**: as tarefas são agrupadas por história de usuário para permitir implementação e teste independentes.

## Formato: `[ID] [P?] [Story] Descrição`

- **[P]**: pode rodar em paralelo, em arquivos diferentes e sem dependência de tarefa incompleta.
- **[Story]**: história de usuário à qual a tarefa pertence, por exemplo US1, US2, US3, US4.
- Cada tarefa cita o caminho de arquivo exato.

## Convenções de caminho

O back-end e o front-end vivem em repositórios próprios, conforme o Artigo XIII da constituição:

- Back-end: `bendito-delivary-api/`, no pacote `br.com.beneditofogao`, com o padrão `core/` mais `business/` do Artigo XII.
- Front-end: `bendito-delivary-app/`.

Nenhum módulo novo: a regra entra em `business/lancamento`.

---

## Fase 1: Preparação (infraestrutura compartilhada)

**Meta**: estender o modelo, o banco e o contrato de erro com o valor recebido e o troco, sem alterar o `core/`.

- [x] T001 Criar a migration `V5__adiciona_recebimento_em_dinheiro_em_lancamento.sql` que acrescenta `valor_recebido` e `troco` anuláveis à tabela `lancamento`, preenche as vendas em dinheiro já gravadas com `valor_recebido` igual a `valor` e `troco` zero e só então cria as restrições: venda em dinheiro com os dois preenchidos, `valor_recebido` maior ou igual a `valor` e `troco` igual à diferença, demais vendas e saídas com os dois nulos, e `valor_recebido` de no máximo 99999.99, em `bendito-delivary-api/src/main/resources/db/migration/V5__adiciona_recebimento_em_dinheiro_em_lancamento.sql`
- [x] T002 [P] Acrescentar `valorRecebido` e `troco` ao `LancamentoModel`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/lancamento/LancamentoModel.java`
- [x] T003 [P] Acrescentar `valorRecebido` à entrada e `valorRecebido` e `troco` à resposta do `LancamentoDTO`, como texto decimal, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/lancamento/LancamentoDTO.java`
- [x] T004 Ajustar o `LancamentoMapper` para os campos novos, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/lancamento/LancamentoMapper.java`, dependente de T002 e T003
- [x] T005 [P] Acrescentar à constante `MensagensLancamento` as seis mensagens fixas de `valorRecebido` do contrato, sem o prefixo entre colchetes, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/lancamento/MensagensLancamento.java`
- [x] T006 Ajustar `LancamentoRepositoryImpl` para gravar e ler `valor_recebido` e `troco` com SQL explícito, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/lancamento/LancamentoRepositoryImpl.java`, dependente de T001 e T002
- [x] T007 [P] Acrescentar as notas dos atalhos (10, 20, 50, 100 e 200) às constantes do front-end, em `bendito-delivary-app/src/constants/venda.js`
- [x] T008 [P] Criar a função pura `calcularTroco(valor, valorRecebido)` em centavos inteiros, que devolve o troco, o quanto falta ou a ausência de cálculo, em `bendito-delivary-app/src/utils/troco.js`

**Checkpoint**: o modelo, o banco e as constantes estão prontos. A rota ainda não usa os campos novos.

**Atenção ao pedido de merge**: a V5 (T001) cria a restrição que recusa venda em dinheiro sem `valor_recebido`, e a rota da HU-003 só passa a gravá-lo na T036. Por isso as tarefas de back-end da Preparação (T001 a T006) não podem ir sozinhas: entram no mesmo pedido de merge das Histórias 3 e 4. Os pedidos das Histórias 1 e 2 levam só as tarefas de front-end (T007 e T008 e as das próprias histórias). A T044, da Fase 6, também não pode ficar para depois: ela entra nesse mesmo pedido das Histórias 3 e 4, porque a exigência nova de `valorRecebido` quebraria os testes da HU-003 que registram dinheiro sem ele.

---

## Fase 2: História 1, ver o troco na hora ao receber em dinheiro (Prioridade: P1)

**Meta**: a calculadora aparece só em Dinheiro e mostra o troco em destaque enquanto o operador digita.

**Teste independente**: no formulário de venda, escolher Dinheiro, informar o valor da venda e o valor recebido, e conferir que o troco aparece sem confirmar nada.

### Testes da História 1 (obrigatórios)

> **Nota: escrever estes testes primeiro e conferir que falham antes da implementação.**

- [x] T009 [P] [US1] Teste Vitest de `calcularTroco`, cobrindo troco positivo, zero, insuficiente, valor ou recebido vazio ou inválido, recebido com mais de duas casas, que não calcula nem arredonda em silêncio, centavos como 100,00 menos 32,50 e vírgula ou ponto, em `bendito-delivary-app/tests/unit/troco.test.js`
- [x] T010 [P] [US1] Teste Vitest de `BlocoTroco`, conferindo o troco em destaque, `Sem troco para devolver.`, o quanto falta, a orientação quando falta valor e o aviso para leitor de tela, em `bendito-delivary-app/tests/unit/BlocoTroco.test.jsx`
- [x] T011 [P] [US1] Teste Vitest do `FormVenda`, conferindo que a calculadora só aparece em Dinheiro, que trocar a forma descarta o valor recebido e que o recebido é limpo depois de uma venda registrada, em `bendito-delivary-app/tests/unit/FormVendaTroco.test.jsx`
- [x] T012 [P] [US1] Teste Playwright em computador do troco na hora e da calculadora só em Dinheiro, em `bendito-delivary-app/tests/e2e/troco-desktop.spec.js`
- [x] T013 [P] [US1] Teste Playwright em largura de celular do troco na hora e da calculadora só em Dinheiro, em `bendito-delivary-app/tests/e2e/troco-mobile.spec.js`

### Implementação da História 1

- [x] T014 [US1] Criar o componente `BlocoTroco` com o campo de valor recebido, o resultado em destaque, a mensagem de troco zero, o quanto falta e a orientação, com região de aviso para leitor de tela, alvos de toque grandes e teclado numérico no campo, e que recebe por propriedade a mensagem de erro do campo para mostrá-la junto dele, em `bendito-delivary-app/src/components/BlocoTroco.jsx`, dependente de T007 e T008
- [x] T015 [US1] Ligar o `BlocoTroco` ao `FormVenda`, exibindo só quando a forma é Dinheiro e descartando o valor recebido ao trocar a forma e limpando-o junto do formulário depois de uma venda registrada, para a calculadora não carregar o recebido de uma venda para outra já nas entregas das Histórias 1 e 2, em `bendito-delivary-app/src/components/FormVenda.jsx`, dependente de T014

**Checkpoint**: a História 1 funciona de forma independente, só na tela.

---

## Fase 3: História 2, usar atalhos de valor exato e de notas (Prioridade: P2)

**Meta**: os atalhos preenchem o valor recebido e recalculam o troco.

**Teste independente**: com Dinheiro e o valor da venda informados, tocar em cada atalho e conferir o recebido e o troco.

### Testes da História 2 (obrigatórios)

- [x] T016 [P] [US2] Teste Vitest dos atalhos do `BlocoTroco`, conferindo valor exato só com o valor da venda válido, as cinco notas, o preenchimento e o recálculo, e o troco insuficiente de nota menor que a venda, em `bendito-delivary-app/tests/unit/BlocoTrocoAtalhos.test.jsx`
- [x] T017 [P] [US2] Teste Playwright em computador dos atalhos, em `bendito-delivary-app/tests/e2e/troco-atalhos-desktop.spec.js`
- [x] T018 [P] [US2] Teste Playwright em largura de celular dos atalhos, em `bendito-delivary-app/tests/e2e/troco-atalhos-mobile.spec.js`

### Implementação da História 2

- [x] T019 [US2] Implementar os atalhos de valor exato e de notas no `BlocoTroco`, em `bendito-delivary-app/src/components/BlocoTroco.jsx`, dependente de T014

**Checkpoint**: as Histórias 1 e 2 funcionam de forma independente.

---

## Fase 4: História 3, recusar valor recebido insuficiente ou inválido (Prioridade: P2)

**Meta**: a venda em dinheiro só é registrada com valor recebido válido e não menor que o da venda, na tela e no servidor.

**Teste independente**: tentar confirmar sem recebido, com recebido menor, inválido, com casas a mais e acima do limite, e conferir a recusa com o campo indicado e nada gravado. Enviar recebido com PIX.

### Testes da História 3 (obrigatórios)

- [x] T020 [P] [US3] Teste unitário de `LancamentoValidation` para `valorRecebido`, cobrindo cada mensagem fixa do contrato, a ordem `tipo`, `valor`, `canal`, `formaPagamento`, `valorRecebido`, `descricao`, o campo ausente, nulo, vazio e só com espaços (recusado em dinheiro e aceito como ausente nas outras formas), `valorRecebido` com espaços nas pontas aceito em dinheiro, os valores `0`, `-5.00`, `abc`, `1e3`, `+5`, `50.555`, `100000.00`, `99999.99`, recebido igual e um centavo abaixo do valor, e recebido informado em forma diferente de dinheiro, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/LancamentoTrocoValidationTest.java`
- [x] T021 [P] [US3] Teste que confere que as mensagens de `valorRecebido` da constante `MensagensLancamento`, com o prefixo `[campo]` acrescentado, coincidem texto a texto com o contrato, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/MensagensLancamentoTrocoTest.java`
- [x] T022 [P] [US3] Teste de ponta a ponta de API das recusas de `valorRecebido`, conferindo `400`, o formato `ErrorResponse` com `[valorRecebido] mensagem` e que nada é gravado, e que corpo inválido com dia inexistente responde `400`, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/LancamentoTrocoRecusasIT.java`
- [x] T023 [P] [US3] Teste de ponta a ponta de API da compatibilidade, conferindo que as vendas fora de dinheiro sem `valorRecebido` continuam aceitas e que `troco` enviado no corpo é ignorado, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/LancamentoTrocoControllerIT.java`
- [x] T024 [P] [US3] Teste Vitest do `FormVenda`, conferindo que o recebido ausente, menor, com formato inválido, com mais de duas casas ou acima de R$ 99.999,99 aparece, com a mensagem do contrato, junto dos demais campos, que a API não é chamada com formulário inválido, que um `400` da API com `[valorRecebido]` mostra a mensagem junto do campo do `BlocoTroco`, que o recebido permanece depois de uma recusa e depois de uma recusa por dia encerrado, em `bendito-delivary-app/tests/unit/FormVendaTrocoValidacao.test.jsx`
- [x] T025 [P] [US3] Teste Playwright em computador do recebido insuficiente e da aba aberta antes do fechamento com recebido preenchido, em `bendito-delivary-app/tests/e2e/troco-validacao-desktop.spec.js`
- [x] T026 [P] [US3] Teste Playwright em largura de celular do recebido insuficiente e da aba aberta antes do fechamento com recebido preenchido, em `bendito-delivary-app/tests/e2e/troco-validacao-mobile.spec.js`

### Implementação da História 3

- [x] T027 [US3] Implementar as regras de `valorRecebido` em `LancamentoValidation`, lançando `FieldValidationException`, com presença ou proibição conforme a forma, removendo os espaços das pontas do valor recebido antes de conferi-lo, formato, casas decimais, teto e menor que o valor, depois de `formaPagamento` e antes de `descricao`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/lancamento/LancamentoValidation.java`, dependente de T003 e T005
- [x] T028 [US3] Validar o valor recebido no `FormVenda` antes de enviar, com as mesmas mensagens do contrato, e tratar o `400` com `[valorRecebido]` mostrando a mensagem junto do campo e mantendo o digitado, em `bendito-delivary-app/src/components/FormVenda.jsx` e `bendito-delivary-app/src/services/lancamentoService.js`, dependente de T015

**Checkpoint**: nenhuma venda em dinheiro entra com recebido ausente ou menor que o valor.

---

## Fase 5: História 4, guardar o recebido e o troco com a venda (Prioridade: P3)

**Meta**: o servidor calcula o troco e grava recebido e troco com a venda em dinheiro, sem tocar nos totais.

**Teste independente**: registrar uma venda em dinheiro com troco e conferir recebido e troco na resposta e no banco.

### Testes da História 4 (obrigatórios)

- [x] T029 [P] [US4] Teste unitário de `LancamentoService.registrarVenda` cobrindo o cálculo do troco em decimal exato (100,00 menos 32,50 igual a 67,50), `valorRecebido` com espaços nas pontas aparado antes do cálculo, troco zero, recebido e troco nulos fora de dinheiro, e nenhuma gravação quando a validação ou a guarda recusa, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/LancamentoTrocoServiceTest.java`
- [x] T030 [P] [US4] Teste de ponta a ponta de API da gravação, conferindo `201` com `valorRecebido` e `troco` em dinheiro, nulos nas cinco outras formas, e persistência depois de reiniciar a aplicação, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/LancamentoTrocoGravacaoIT.java`
- [x] T031 [P] [US4] Teste de ponta a ponta de API das restrições do banco, tentando inserir direto venda em dinheiro sem recebido, com recebido menor, com troco errado, venda fora de dinheiro com recebido ou troco, e recebido acima do limite, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/LancamentoTrocoRestricoesBancoIT.java`
- [x] T032 [P] [US4] Teste de ponta a ponta de API de que o dinheiro em gaveta soma só o valor da venda e nunca o recebido nem o troco, e de que dinheiro e as demais formas continuam grupos disjuntos, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/LancamentoTrocoTotaisIT.java`
- [x] T033 [P] [US4] Teste de regressão da migration V5 sobre vendas em dinheiro anteriores, conferindo recebido igual ao valor, troco zero e totais inalterados, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/LancamentoTrocoRegressaoIT.java`
- [x] T034 [P] [US4] Teste Vitest de `lancamentoService.registrarVenda`, conferindo que `valorRecebido` vai como texto com ponto só em dinheiro e que o troco nunca é enviado, em `bendito-delivary-app/tests/unit/lancamentoServiceTroco.test.js`
- [x] T035 [P] [US4] Teste Playwright em computador e em largura de celular de duas vendas em dinheiro seguidas, conferindo que o recebido da anterior não é carregado, em `bendito-delivary-app/tests/e2e/troco-sequencia-desktop.spec.js` e `bendito-delivary-app/tests/e2e/troco-sequencia-mobile.spec.js`

### Implementação da História 4

- [x] T036 [US4] Calcular o troco em `BigDecimal`, aparando o `valorRecebido` antes de interpretá-lo como decimal, porque o contrato aceita espaços nas pontas, e gravar `valorRecebido` e `troco` em `LancamentoService.registrarVenda`, depois de validar e travar o dia, na mesma transação, e deixar os dois nulos fora de dinheiro, de modo que a resposta do `LancamentoController`, que não muda, já traga `valorRecebido` e `troco` pelo DTO, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/lancamento/LancamentoService.java`, dependente de T004, T006 e T027
- [x] T037 [US4] Enviar `valorRecebido`, convertido para texto com ponto, só quando a forma é Dinheiro, em `bendito-delivary-app/src/services/lancamentoService.js` e `bendito-delivary-app/src/components/FormVenda.jsx`, dependente de T028

**Checkpoint**: as quatro histórias funcionam de forma independente.

---

## Fase 6: Acabamento e pontos transversais

**Meta**: fechar a entrega com a suíte completa, a documentação de versão e a validação do guia rápido.

- [x] T038 [P] Registrar a funcionalidade no `CHANGELOG.md` do back-end, em `bendito-delivary-api/CHANGELOG.md`
- [x] T039 [P] Registrar a funcionalidade no `CHANGELOG.md` do front-end, em `bendito-delivary-app/CHANGELOG.md`
- [x] T040 Rodar a suíte completa dos dois repositórios: unitários, regressão, ponta a ponta de API, Vitest e Playwright nas duas larguras
- [x] T041 Executar os cenários do [quickstart.md](./quickstart.md) e registrar o resultado
- [x] T042 [P] Conferir que nenhum texto de interface tem emoji, travessão ou código de história, conforme os Artigos III, IV e VII
- [x] T043 [P] Ao especificar a HU-015, partir da regra de `LancamentoService` e do `BlocoTroco` desta história para o pedido em dinheiro, e ao especificar a HU-007 e a HU-016, partir de `valorRecebido` e `troco` do contrato
- [x] T044 Atualizar o que a HU-003 escreveu e que registra venda em `DINHEIRO` sem `valorRecebido`, que passa a ser recusada: os testes e fixtures de back-end e de front-end (como a classificação das seis formas de pagamento) e o `quickstart.md` da HU-003. Passa a enviar `valorRecebido` em toda venda em dinheiro, nos testes da HU-003 que registram `DINHEIRO` (os de ponta a ponta de API e de regressão, o de serviço, o de validação, o de restrições do banco, os Vitest do formulário e do serviço e os Playwright de venda) e nos cenários 1 e 3 do guia rápido e em qualquer outro cenário dele que registre venda em dinheiro. Entra no mesmo pedido de merge das Histórias 3 e 4, dependente de T036 no back-end (que já traz T027 e a gravação, sem a qual a restrição da V5 recusa o teste) e de T037 no front-end (que já traz T028 e o envio de `valorRecebido`), em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/`, `bendito-delivary-app/tests/` e `specs/003-registrar-venda/quickstart.md`

---

## Dependências e ordem de execução

### Dependências de fase

- **Preparação (Fase 1)**: depende da HU-003 implementada. As tarefas de front-end dela (T007 e T008) bastam para as Histórias 1 e 2. As de back-end (T001 a T006) só são exigidas pelas Histórias 3 e 4.
- **História 1 (Fase 2)**: depende de T007 e T008.
- **História 2 (Fase 3)**: depende da História 1.
- **História 3 (Fase 4)**: depende da Preparação inteira e da História 1.
- **História 4 (Fase 5)**: depende da Preparação e da História 3, e as duas entram juntas no pedido de merge, junto da T044.
- **Acabamento (Fase 6)**: depende de todas as histórias escolhidas para a entrega. A exceção é a T044, que depende de T036 e T037 e viaja com as Histórias 3 e 4.

### Dependências externas

- HU-003 entrega a rota, as validações, `MensagensLancamento`, o `FormVenda` e o serviço de API do front-end que esta história estende.
- HU-006 entrega os totais usados na conferência do dinheiro em gaveta. Até lá, `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/lancamento/LancamentoTrocoTotaisIT.java` confere pela leitura direta dos lançamentos do dia.
- HU-007 e HU-016 leem `valorRecebido` e `troco`. Esta história não os exibe na listagem nem no cupom.
- HU-013 entrega a autenticação do administrador. A resposta `401` é testada nela.
- HU-015 reaproveita a regra do serviço e o `BlocoTroco` para o pedido em dinheiro.

### Dentro de cada história

- Os testes são escritos antes e falham antes da implementação.
- A migration e o modelo antes do repositório, do serviço e do controlador.
- A validação antes do cálculo e da gravação.
- O envio de `valorRecebido` pela tela só é ligado depois que o servidor o aceita e o calcula (T027 e T036).

### Oportunidades de paralelismo

- As tarefas de teste marcadas com `[P]` de uma mesma história rodam em paralelo.
- As tarefas de back-end e de front-end de uma mesma história rodam em paralelo quando não compartilham arquivo.
- As Histórias 2 e 3 podem ser tocadas em paralelo depois que a História 1 estiver pronta.

---

## Estratégia de implementação

### Primeiro a História 1

1. Concluir as tarefas de front-end da Preparação (T007 e T008).
2. Concluir a História 1 e validar na tela.
3. Seguir para as Histórias 2 e 3, depois para a História 4.

### Entrega incremental

1. T007 e T008 mais História 1: o operador vê o troco. Entrega mínima de tela, sem back-end.
2. História 2: atalhos na tela.
3. Histórias 3 e 4 juntas, com a T044: recusa de recebido insuficiente, troco calculado e gravado pelo servidor, a tela enviando o valor recebido e os testes da HU-003 ajustados.
4. Cada história pode ir para o pedido de merge sem quebrar as anteriores, desde que as tarefas de back-end da Preparação (T001 a T006) fiquem com as Histórias 3 e 4. As Histórias 3 e 4 só vão juntas no mesmo pedido de merge: o servidor passa a exigir `valorRecebido` na História 3, e a tela só o envia na História 4, então a História 3 sozinha recusaria toda venda em dinheiro.

---

## Notas

- `[P]` indica arquivos diferentes e sem dependência de tarefa incompleta.
- O rótulo `[Story]` liga a tarefa à história de usuário, para rastreabilidade.
- Conferir que os testes falham antes de implementar.
- Commitar por tarefa ou por grupo lógico, com o código e os testes dele no mesmo commit.
- O troco é sempre calculado pelo servidor em decimal exato. A tela só mostra a prévia.
- O valor recebido e o troco nunca entram em total. Só o valor da venda conta.
