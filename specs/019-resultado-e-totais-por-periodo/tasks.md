# Tarefas: Resultado do dia e totais por período

**Entrada**: Documentos de desenho em `/specs/019-resultado-e-totais-por-periodo/`
**Pré-requisitos**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/)
**Dependência de história**: as HU-006, HU-007, HU-008, HU-009, HU-011, HU-013, HU-014 e HU-015 implementadas. A HU-006 entrega o resumo do dia, a HU-007 o estorno, a HU-008 o encerramento e os auxiliares `FechamentoTesteApoio` e `fecharCaixa`, a HU-009 o histórico e o `TotaisPeriodo`, a HU-011 o CSV da lista, a HU-013 a sessão dos testes, a HU-014 o cardápio e a HU-015 o pedido com a venda ligada. A HU-017 não é necessária.

**Testes**: Obrigatórios pelo Artigo XI da constituição, no mesmo pedido de merge do código que cobrem. Esta história é, quase toda, teste de aceite.

**Organização**: as tarefas são agrupadas por história de usuário.

## Formato: `[ID] [P?] [Story] Descrição`

- **[P]**: pode rodar em paralelo, em arquivos diferentes e sem dependência de tarefa incompleta.
- **[Story]**: história de usuário à qual a tarefa pertence: US1 a US3.

## Convenções de caminho

- Back-end: `bendito-delivary-api/`, pacote `br.com.beneditofogao`.
- Front-end: `bendito-delivary-app/`.
- Nenhuma classe de produção nova no back-end, nenhuma migration (a V17 reservada fica sem uso), nenhum texto de tela novo.

---

## Fase 1: História 1, resultado do dia no painel (Prioridade: P1), back-end

**Meta**: provar pela API que o resultado do dia é entradas menos despesas, que a sangria não o muda, que o negativo é sinalizado e que estorno e pedido cancelado ficam de fora.

**Teste independente**: cenários 1, 2 e 3 do guia rápido.

- [ ] T001 [US1] Criar o teste de aceite de ponta a ponta de API, estendendo o `AbstractIntegrationTest` da HU-013, com auxiliares privados para criar o item do cardápio de R$ 28,00 (rota da HU-014), lançar venda e saída (rotas das HU-003 e HU-005), registrar pedido (rota da HU-015, guardando o `lancamentoId`), estornar (rota da HU-007) e ler o resumo (`GET /api/v1/dias/{diaId}/resumo`), e os casos dos cenários 1, 2 e 3 do guia rápido: resultado `"70.00"` depois da venda e do motoboy; sangria de R$ 20,00 sem mudar `despesas` nem `resultado` e com `sangrias` `"20.00"`; venda de R$ 40,00 estornada e venda do pedido estornada (pedido cancelado) voltando o resultado a `"70.00"`; encerramento com contado R$ 50,00 pelo `FechamentoTesteApoio`; `dinheiroEmGaveta` `"50.00"` antes do encerramento; no dia seguinte, `resultado` `"0.00"` com `resultadoNegativo` `false` antes de qualquer lançamento, e, depois da venda de R$ 50,00 em PIX e da Compra de Insumos de R$ 130,00 por Conta/PIX, `resultado` `"-80.00"` com `resultadoNegativo` `true` e `dinheiroEmGaveta` `"0.00"`; `resultadoNegativo` `false` em todos os resultados positivos; nenhuma chave da resposta com custo ou lucro por item. Valores comparados como `BigDecimal`, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/ResultadoTotaisAceiteIT.java`

---

## Fase 2: História 2, totais do período no histórico (Prioridade: P1), back-end

**Meta**: provar pela API que os totais do período somam só os dias encerrados do período, com a sangria fora do resultado e as estornadas fora de tudo.

**Teste independente**: passos 1, 2 e 6 do cenário 4 do guia rápido.

- [ ] T002 [US2] Acrescentar ao teste de aceite a massa completa do modelo de dados (dia A inserido direto no banco com data de início `hoje - 10`, uma venda de R$ 500,00 em PIX, encerrado e conferido exato; dias B e C da Fase 1) e os casos: `GET /api/v1/dias/encerrados` com `dataInicial` e `dataFinal` iguais a `hoje` devolve `totais` com `quantidadeDias` `2`, `"150.00"`, `"160.00"`, `"20.00"` e `"-10.00"`, sem o dia A nos itens e com `totalLancamentos` `5` no item do dia B (a venda estornada e a do pedido cancelado contam); o período do dia A devolve `1` dia e resultado `"500.00"`; sem filtro, `3` dias e resultado `"490.00"`; e, com um dia em andamento com lançamentos, nenhum desses totais muda; e nenhuma chave da resposta do histórico tem custo ou lucro por item. O `hoje` é lido do campo `hoje` da resposta, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/ResultadoTotaisAceiteIT.java`, dependente de T001

---

## Fase 3: História 3, total do período no CSV (Prioridade: P2), back-end

**Meta**: provar que a linha de total do CSV bate com os totais do histórico.

**Teste independente**: passos 3, 4 e 5 do cenário 4 do guia rápido.

- [ ] T003 [US3] Acrescentar ao teste de aceite a exportação `GET /api/v1/dias/encerrados/exportacao` com os três períodos da T002, conferindo a última linha exatamente igual a `Total do período (2 dias);;;;150,00;160,00;20,00;-10,00;;;;`, `Total do período (1 dia);;;;500,00;0,00;0,00;500,00;;;;` e `Total do período (3 dias);;;;650,00;160,00;20,00;490,00;;;;`, e as quatro somas iguais aos `totais` do histórico das mesmas datas; depois rodar a suíte completa da API e confirmar que os testes das specs 006, 009 e 011 passam sem alteração, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/dia/ResultadoTotaisAceiteIT.java`, dependente de T002

**Checkpoint**: fim do primeiro pedido de merge (API).

---

## Fase 4: História 2, cor do cartão de totais (Prioridade: P1), front-end

**Meta**: o cartão de totais do histórico mostra as cores do protótipo validado, com o resultado do período pelo sinal.

**Teste independente**: cenário 5 do guia rápido.

- [ ] T004 [P] [US2] Teste Vitest do `TotaisPeriodo`: resultado `"-10.00"` mostrado como `-R$ 10,00` com a classe de valor negativo; `"0.00"` e `"490.00"` com a classe de valor positivo; `Entradas` com a positiva, `Despesas` com a negativa, `Dias` e `Sangrias` sem classe de cor; a mesma regra com os títulos `Totais de todo o histórico` e `Totais do período escolhido`; nenhum texto novo e nenhum texto de atenção no cartão (espaço não separável do `Intl.NumberFormat` normalizado), em `bendito-delivary-app/tests/unit/TotaisPeriodoCores.test.jsx`
- [ ] T005 [US2] Aplicar as classes de cor no `TotaisPeriodo` da HU-009, sem mudar propriedades nem textos: positiva em `Entradas`, negativa em `Despesas`, nenhuma em `Dias` e `Sangrias`, e em `Resultado` a negativa quando o texto decimal recebido começa com `-` e a positiva nos demais, com as mesmas classes que o painel da HU-006 usa no resultado do dia; depois rodar `HistoricoLista.test.jsx` e `HistoricoFiltro.test.jsx` da spec 009 e confirmar que passam sem alteração, em `bendito-delivary-app/src/components/TotaisPeriodo.jsx`, dependente de T004

---

## Fase 5: Percurso de aceite na tela (Histórias 1, 2 e 3)

**Meta**: os cinco critérios da HU-019, do painel ao CSV, num único percurso pela API real.

**Teste independente**: cenários 6 e 7 do guia rápido.

- [ ] T006 [P] Teste Playwright em computador do cenário 6 do guia rápido, com a sessão de `tests/e2e/apoio/sessao.setup.js`, o auxiliar `fecharCaixa(page, { contado, troco })` da HU-008, o cartão lido antes e depois do encerramento e comparado por valor decimal, e o arquivo do `Exportar CSV` lido pelo evento de download, em `bendito-delivary-app/tests/e2e/resultado-totais-desktop.spec.js`, dependente de T005
- [ ] T007 [P] Teste Playwright em largura de celular do cenário 7 do guia rápido, com o `Exportar CSV`, sem rolagem horizontal da página, em `bendito-delivary-app/tests/e2e/resultado-totais-mobile.spec.js`, dependente de T005
- [ ] T008 Rodar a suíte completa do app e os cenários 5 a 7 do guia rápido, e conferir por busca que nenhum texto de tela foi acrescentado e que não há emoji, travessão nem código de história (Artigo IV), em `bendito-delivary-app/`, dependente de T006 e T007

**Checkpoint**: fim do segundo pedido de merge (app).

---

## Dependências e ordem

- Fase 1: T001.
- Fase 2: T002 depois de T001 (mesmo arquivo).
- Fase 3: T003 depois de T002 (mesmo arquivo). Fim do primeiro pedido.
- Fase 4: T004, depois T005. Pode começar em paralelo com as Fases 1 a 3, em outro repositório.
- Fase 5: T006 e T007 em paralelo, depois de T005; T008 por último no segundo pedido.

## Entrega incremental

| Pedido de merge | Repositório | Tarefas | Cenários do guia rápido |
|---|---|---|---|
| 1 | `bendito-delivary-api` | T001 a T003 | 1 a 4 |
| 2 | `bendito-delivary-app` | T004 a T008 | 5 a 7 |

Cada pedido leva os testes do código que entrega. O primeiro só tem teste e funciona sozinho. O segundo não depende do primeiro: usa rotas que já existem pelas HU-006, HU-007, HU-008, HU-009, HU-011 e HU-015.

## Exemplo de paralelismo

```text
API e app em paralelo: T001 e T004.
Percurso: T006 e T007 juntos.
```

## Estratégia de implementação

1. Primeiro o teste de aceite de API (MVP desta história): ele prova as regras da HU-019 sem nenhuma mudança de código de produção.
2. Depois a cor do cartão, com o teste antes do código.
3. Por fim o percurso de tela, que fecha os cinco critérios de aceite como o responsável os vê.
