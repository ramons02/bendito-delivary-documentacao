# Especificação da Funcionalidade: Resultado do dia e totais por período

**Identificador da funcionalidade**: `019-resultado-e-totais-por-periodo`
**Ramo de trabalho**: `docs/hu-019-resultado-e-totais-por-periodo`
**Criada em**: 2026-12-01
**Status**: Pronta para implementação
**Entrada**: História de usuário HU-019, descrição em linguagem natural
**Fonte**: `docs/HUs/HU-019-resultado-e-totais-por-periodo.md`

## Visão geral

O cliente quer saber o que entrou, o que foi gasto e se sobrou lucro, no dia e num período. A sangria é dinheiro retirado da gaveta, não gasto, então ela não reduz o resultado. As fórmulas estão no Artigo VIII da constituição: despesas são as saídas que não são sangria, o resultado é o total de entradas menos as despesas, sem o custo de cada item, e as movimentações estornadas, inclusive a venda de um pedido cancelado, não entram em nenhum total.

Esta história não traz cálculo novo, rota nova, tabela nova nem tela nova. O comportamento que ela pede já é entregue por outras especificações, donas de cada parte:

| Parte da HU-019 | Dona | Onde |
|---|---|---|
| Resultado do dia no painel, sangria fora do resultado e destaque do resultado negativo | HU-006 | `specs/006-painel-resumo-do-dia`, FR-002, FR-006, FR-008 e FR-022, campos `resultado` e `resultadoNegativo` do resumo |
| Filtro por período, recusa de data inválida e totais do período (dias, entradas, despesas, sangrias e resultado) | HU-009 | `specs/009-historico-de-dias-encerrados`, FR-006, FR-010, FR-011 e FR-013, `HistoricoValidation` e `TotaisPeriodo` |
| Linha com o total do período no CSV da lista | HU-011 | `specs/011-exportar-relatorios`, FR-003 |
| Exclusão das estornadas dos totais | HU-007 | `specs/007-listar-e-estornar-movimentacoes` |
| Cancelamento do pedido como estorno da venda ligada | HU-017 | Spec irmã, em especificação no mesmo lote |

**Fronteira com a HU-009**: a HU-009 é dona do filtro (`De`, `Até`, atalhos, `Limpar filtro`), da validação das datas com as mensagens fixas `[dataInicial] Informe a data inicial no formato AAAA-MM-DD.` e `[dataFinal] Informe a data final no formato AAAA-MM-DD.`, da leitura do histórico e do cartão de totais, com os textos `Totais do período escolhido` e `Totais de todo o histórico`. Esta história não acrescenta parâmetro, mensagem, campo nem texto a essa tela. Ela acrescenta só a cor dos valores do cartão de totais, que o protótipo validado já mostra e a spec 009 não define (FR-006 abaixo), e o teste de aceite que percorre os critérios da HU-019 de ponta a ponta. A HU-011 exporta o mesmo período, com as mesmas datas, e esta história só confere que a linha de total bate com o cartão.

O que esta história entrega, então, é a prova, num único percurso, de que os cinco critérios de aceite da HU-019 valem juntos, com as regras de sangria, de estorno e de pedido cancelado, e o ajuste de cor do cartão de totais do histórico.

## Clarifications

### Session 2026-12-01

Decisões tomadas no modo automático, pela opção recomendada. As que estavam em aberto foram confirmadas pelo responsável em 02/12/2026 e estão marcadas como decididas, com a alternativa descartada registrada.

- Q: Esta história cria uma rota, uma tela ou uma migration para "resultado por período"? → A: Não. Os totais do período já vêm do `GET /api/v1/dias/encerrados` da HU-009, o resultado do dia do `GET /api/v1/dias/{diaId}/resumo` da HU-006 e a linha de total do CSV do `GET /api/v1/dias/encerrados/exportacao` da HU-011. **Decidido (confirmado pelo responsável em 02/12/2026).** Alternativa descartada: uma rota própria de apuração por período, que duplicaria a leitura e as mensagens de data da HU-009 e abriria a chance de dois totais diferentes para o mesmo período.
- Q: O resultado do período negativo, no histórico, ganha o mesmo destaque do painel, com texto de atenção? → A: Não. No histórico, o resultado do período aparece com a cor de valor negativo quando é negativo e a cor de valor positivo quando é zero ou positivo, sempre com o sinal de menos no texto, como o protótipo validado (`Historico.jsx`). O texto de atenção fica só no painel, que é o que a HU-019 pede. **Decidido (confirmado pelo responsável em 02/12/2026).** Alternativa descartada: um texto `Atenção: o resultado do período está negativo.` no cartão de totais, que acrescentaria elemento à tela validada.
- Q: As cores das outras células do cartão de totais (entradas, despesas, sangrias) seguem o protótipo? → A: Sim. `Entradas` na cor de valor positivo, `Despesas` na cor de valor negativo e `Sangrias` sem cor, como o protótipo validado. A cor nunca é a única informação: o rótulo e o sinal continuam no texto. **Decidido pelo protótipo validado.**
- Q: Como o pedido cancelado fica de fora dos totais, se o cancelamento é da HU-017, ainda não mesclada? → A: Pelo Artigo VIII, cancelar o pedido é estornar a venda ligada, e estornar a venda pela listagem de movimentações também cancela o pedido. O teste de aceite desta história usa o estorno da venda do pedido pela rota da HU-007, que já existe, e não depende da tela de cancelamento da HU-017. **Decidido pela constituição.**
- Q: A cor do cartão de totais muda com o título (`Totais de todo o histórico` ou `Totais do período escolhido`) ou na impressão da lista? → A: Não muda. A regra do FR-006 vale com os dois títulos, e a impressão da HU-011 mostra o cartão como está na tela, com o fundo claro que ela define. Enquanto o histórico carrega ou falha, o cartão não aparece (HU-009), então não há cor a mostrar. **Decidido (confirmado pelo responsável em 02/12/2026).** Alternativa descartada: tirar as cores na impressão, que mudaria a regra de impressão da HU-011.
- Q: A linha de resultado de cada dia na tabela do histórico também ganha cor? → A: Não. O protótipo validado não colore a coluna `Resultado do dia`, e o valor negativo já sai como `-R$ 50,00`. **Decidido pelo protótipo validado.**

## Cenários de Uso e Testes (obrigatório)

### História 1: Ver o resultado do dia no painel (Prioridade: P1)

Como responsável pelo caixa, quero ver no painel o resultado do dia, que é o que entrou menos o que foi gasto, sem que a sangria o reduza, e ver em destaque quando ele fica negativo.

**Por que esta prioridade**: é a resposta direta à pergunta "sobrou lucro hoje?".

**Teste independente**: lançar uma venda e uma despesa, conferir o resultado; lançar uma sangria, conferir que o resultado não muda; lançar uma despesa maior que as entradas, conferir o resultado negativo com o destaque; estornar uma venda e a venda de um pedido, conferir que saem do resultado.

**Critérios de aceite**:

1. **Dado** que registrei vendas e despesas no dia, **quando** olho o painel, **então** o resultado do dia é o total de entradas menos as despesas.
2. **Dado** que registrei uma sangria, **quando** olho o painel, **então** o resultado não muda, a sangria aparece em `Sangrias` e as despesas não mudam.
3. **Dado** que as despesas passam das entradas, **quando** olho o painel, **então** o resultado negativo aparece em destaque, com `Atenção: o resultado do dia está negativo.`.
4. **Dado** que estornei uma venda ou a venda de um pedido (pedido cancelado), **quando** olho o painel, **então** o valor dela não entra nas entradas nem no resultado.

**Entrega**: o teste de aceite de API vai no primeiro pedido de merge; o de tela, no segundo.

---

### História 2: Ver os totais de um período no histórico (Prioridade: P1)

Como responsável pelo caixa, quero filtrar um período no histórico e ver os totais só dele, com a quantidade de dias, as entradas, as despesas, as sangrias e o resultado, e ver logo se o resultado do período ficou negativo.

**Por que esta prioridade**: é a resposta à pergunta "quanto sobrou na semana ou no mês?".

**Teste independente**: com dias encerrados dentro e fora de um período, filtrar o período e conferir os totais contra a soma feita à mão dos dias de dentro, com a sangria fora do resultado e as estornadas fora de tudo; com despesas maiores que as entradas no período, conferir o resultado do período com o sinal de menos e a cor de valor negativo.

**Critérios de aceite**:

1. **Dado** que estou no histórico, **quando** filtro um período, **então** vejo os totais de dias, entradas, despesas, sangrias e resultado só dos dias encerrados cuja data de início está no período.
2. **Dado** que um dia do período teve sangria, **quando** olho os totais do período, **então** a sangria está em `Sangrias` e o resultado do período é a soma das entradas menos a soma das despesas.
3. **Dado** que um dia do período teve uma venda estornada ou um pedido cancelado, **quando** olho os totais do período, **então** esse valor não entra nas entradas nem no resultado.
4. **Dado** que as despesas do período passam das entradas, **quando** olho os totais, **então** o resultado aparece como `-R$ X` na cor de valor negativo.
5. **Dado** que o resultado do período é zero ou positivo, **quando** olho os totais, **então** ele aparece na cor de valor positivo.
6. **Dado** que há um dia em andamento, **quando** olho os totais de qualquer período, **então** ele não entra.

**Entrega**: o teste de aceite de API vai no primeiro pedido de merge; a cor e os testes de tela, no segundo.

---

### História 3: Exportar a lista com o total do período (Prioridade: P2)

Como responsável pelo caixa, quero que o CSV da lista do histórico tenha uma linha com o total do período, igual ao que vejo na tela, para mandar ao contador.

**Por que esta prioridade**: o arquivo e a linha de total já são da HU-011; aqui só se confere que batem com o cartão de totais.

**Teste independente**: filtrar um período, exportar o CSV e conferir a linha `Total do período (N dias)` contra o cartão de totais.

**Critérios de aceite**:

1. **Dado** que exporto a lista do histórico, **quando** abro o arquivo, **então** há uma linha com o total do período, com entradas, despesas, sangrias e resultado iguais aos do cartão de totais do mesmo período.
2. **Dado** que o resultado do período é negativo, **quando** abro o arquivo, **então** a linha de total traz o resultado com o sinal de menos, como `-10,00`.

**Entrega**: o teste de aceite de API vai no primeiro pedido de merge; o de tela, no segundo.

---

### Casos de Borda

Cada caso diz onde é provado: nesta história (tarefa) ou na spec dona (cenário do guia rápido dela).

- Dia só com sangrias: resultado `R$ 0,00`, despesas `R$ 0,00`, sem destaque de resultado; o dinheiro em gaveta fica negativo, com o destaque da HU-006 (cenário 3 do guia rápido da spec 006).
- Resultado do dia exatamente zero: `resultadoNegativo` falso e sem destaque (T001 e cenário 2 do guia rápido). Resultado do período exatamente zero: cor de valor positivo (T004).
- Despesa paga por Conta/PIX: entra nas despesas e no resultado, não mexe no dinheiro em gaveta (T001, dia C).
- Venda de pedido estornada (pedido cancelado): fora das entradas, do resultado e da linha de total do CSV; o lançamento continua contado em `Lançamentos` do histórico (T001 e T002).
- Período sem dias encerrados: totais zerados com a mensagem da HU-009 (cenário 9 do guia rápido da spec 009); a exportação fica indisponível (cenário 3 do guia rápido da spec 011).
- Data inicial posterior à final: comportamento da HU-009, sem dias e totais zerados (cenário 9 do guia rápido da spec 009).
- Data inválida pedida direto ao servidor: recusa da HU-009, com a mensagem fixa da data; esta história não cria mensagem nova (cenário 11 do guia rápido da spec 009).
- Dia encerrado depois da meia-noite: entra no período pela data de início (Artigo VIII; cenário 10 do guia rápido da spec 009).
- Valores negativos: `-R$ 80,00` na tela e `-10,00` na linha de total do CSV (T003, T004 e T006).
- Cartão de totais com `Totais de todo o histórico`, ou na impressão da lista: mesmas cores do FR-006 (T004). Durante o carregamento ou a falha do histórico, o cartão não aparece (HU-009).
- Nenhum valor de custo de item: nenhuma resposta do resumo nem do histórico tem campo de custo ou de lucro por item (T001 e T002).

## Requisitos (obrigatório)

### Requisitos Funcionais

- **FR-001**: O resultado do dia MUST ser o total de entradas menos as despesas, e as despesas MUST ser as saídas cuja categoria não é sangria, como o resumo do dia da HU-006 já calcula. Esta história MUST NOT criar outro cálculo do resultado.
- **FR-002**: A sangria MUST NOT alterar o resultado nem as despesas, do dia ou do período. Ela aparece só em `Sangrias` e no dinheiro em gaveta.
- **FR-003**: O resultado negativo do dia MUST aparecer em destaque no painel, com o texto `Atenção: o resultado do dia está negativo.`, pela HU-006.
- **FR-004**: Os totais de um período MUST ser os da HU-009: quantidade de dias, entradas, despesas, sangrias e resultado dos dias encerrados cuja data de início está no período, com as duas datas incluídas, iguais à soma dos dias da lista. O filtro, a validação das datas e as mensagens MUST ser os da HU-009, sem parâmetro nem mensagem nova.
- **FR-005**: Movimentações estornadas, inclusive a venda ligada a um pedido cancelado, MUST NOT entrar em nenhum total do dia, do período ou do CSV.
- **FR-006**: No cartão de totais do histórico, o valor de `Resultado` MUST aparecer na cor de valor negativo quando o resultado do período é negativo e na cor de valor positivo quando é zero ou positivo. `Entradas` MUST aparecer na cor de valor positivo e `Despesas` na cor de valor negativo; `Sangrias` e `Dias` ficam sem cor. A cor MUST vir do sinal do texto decimal recebido do servidor, sem somar nem converter na tela, e MUST NOT ser a única informação: o rótulo e o sinal de menos continuam no texto.
- **FR-007**: O CSV da lista do histórico MUST ter a linha de total do período da HU-011, com entradas, despesas, sangrias e resultado iguais aos totais do período mostrados no histórico para as mesmas datas.
- **FR-008**: Nenhum resultado MUST considerar o custo de cada item. Nenhuma resposta e nenhuma tela desta história MUST mostrar custo ou lucro por item.
- **FR-009**: Esta história MUST NOT criar rota, tabela, coluna, migration, texto de tela nem mensagem de erro. Ela altera só a apresentação do cartão de totais (FR-006).
- **FR-010**: Os critérios de aceite da HU-019 MUST ter teste de aceite de ponta a ponta de API, com PostgreSQL real, e teste de tela em computador e em largura de celular, que percorrem painel, histórico e CSV no mesmo percurso.
- **FR-011**: As rotas usadas por esta história MUST exigir sessão de administrador, como já exigem pela HU-013. Esta história não acrescenta linha ao teste de rotas protegidas, porque não cria rota.

### Entidades-Chave

- **Resumo do dia**: os totais de um dia, inclusive `resultado` e `resultadoNegativo`, da HU-006. Não é armazenado.
- **Totais do período**: quantidade de dias, entradas, despesas, sangrias e resultado dos dias encerrados de um período, da HU-009. Não são armazenados.
- **Linha de total do CSV**: `Total do período (N dias)` com as somas do período, da HU-011. Não é armazenada.

## Critérios de Sucesso (obrigatório)

### Resultados Mensuráveis

- **SC-001**: Em 100% dos dias testados, o resultado do painel é igual ao total de entradas menos as despesas, e lançar uma sangria não muda o resultado.
- **SC-002**: Em 100% dos dias com resultado negativo, o painel mostra o destaque; em 100% dos dias com resultado zero ou positivo, não mostra.
- **SC-003**: Em 100% dos períodos testados, os totais mostrados no histórico são iguais à soma feita à mão dos dias encerrados do período, sem as estornadas e sem os pedidos cancelados, e com a sangria fora do resultado.
- **SC-004**: Em 100% dos períodos testados, a linha de total do CSV é igual ao cartão de totais do histórico para as mesmas datas.
- **SC-005**: O responsável vê o resultado de uma semana em até duas ações a partir do histórico: escolher o período e ler o cartão de totais.

## Assumptions

- As fórmulas e os textos do painel são da HU-006; o filtro, a leitura, os totais do período e os textos do histórico são da HU-009; a linha de total do CSV é da HU-011; o estorno é da HU-007; o cancelamento do pedido é da HU-017. Esta história as referencia e não muda nenhuma regra delas.
- A spec 009 já diz que a HU-019 referencia os totais do período sem nova regra. A spec 002 cita a "apuração por período da HU-019" como fonte das fórmulas: essa apuração é a leitura do histórico da HU-009, e nenhum texto de spec vizinha fica errado com isso.
- A implementação desta história vem depois das HU-006, HU-007, HU-008, HU-009, HU-011, HU-013, HU-014 e HU-015 implementadas. A tela de cancelamento da HU-017 não é necessária.
- O protótipo validado (`Painel.jsx`, `Historico.jsx` e `utils.js`) já tem o resultado do dia, a nota `Retirada de dinheiro, não entra no resultado` das sangrias, o destaque do resultado negativo, os totais do período com as cores e a linha de total do CSV. Nenhuma divergência do protótipo com esta história; nada muda nele.
- Existe um único caixa, um único restaurante e um único perfil, o de administrador.
- Os textos fixos usados nos testes são os das specs donas: `Resultado do dia`, `Atenção: o resultado do dia está negativo.`, `Sangrias`, `Retirada de dinheiro, não entra no resultado`, `Totais do período escolhido`, `Totais de todo o histórico`, `Dias`, `Entradas`, `Despesas`, `Resultado`, `Não há dias encerrados no período escolhido.`, `Exportar CSV` e `Total do período (N dias)`, com `Total do período (1 dia)` no singular.
