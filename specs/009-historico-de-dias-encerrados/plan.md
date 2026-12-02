# Plano de Implementação: Histórico de dias encerrados

**Identificador da funcionalidade**: `009-historico-de-dias-encerrados` | **Ramo de trabalho**: `docs/hu-009-historico-de-dias-encerrados` | **Data**: 2026-12-01 | **Spec**: [spec.md](./spec.md)
**Entrada**: Especificação da funcionalidade em `/specs/009-historico-de-dias-encerrados/spec.md`

## Resumo

Esta funcionalidade entrega o histórico completo de dias encerrados. O servidor estende o `GET /api/v1/dias/encerrados` da HU-002 com o filtro opcional por período (`dataInicial` e `dataFinal`, comparados com a data de início do dia), a data de hoje do restaurante, o indicador de histórico vazio, os totais do período e a diferença do fechamento de cada dia com a situação `SOBRA`, `FALTA` ou `EXATO`. Tudo é lido em uma transação somente de leitura, do mesmo instante, e os totais são a soma dos itens. A tela de histórico da HU-002 ganha o filtro `De` e `Até`, `Limpar filtro`, os atalhos `Últimos 7 dias`, `Este mês` e `Tudo`, o cartão de totais, as colunas da HU-009, a identificação da diferença, os estados de carregamento, vazio e falha, e a ação `Ver detalhes`, entregue com a HU-010.

## Contexto Técnico

- **Linguagem e versão**: Java 25 no back-end, JavaScript com React 19 no front-end.
- **Dependências principais**: Spring Boot 4.1 com `JdbcTemplate` e SQL explícito, sem Spring Data JPA. React com Vite.
- **Armazenamento**: PostgreSQL. Nenhuma tabela, coluna ou migration nova.
- **Testes**: JUnit 5 com Mockito para serviço e validação, Testcontainers com PostgreSQL real para a consulta e a ponta a ponta de API, Vitest para funções e componentes, Playwright para tela em computador e em largura de celular.
- **Plataforma alvo**: aplicação web responsiva, no balcão, em computador, tablet e celular.
- **Tipo de projeto**: aplicação web com back-end e front-end separados, nos repositórios `bendito-delivary-api` e `bendito-delivary-app`.
- **Metas de desempenho**: a lista de um ano (cerca de 365 dias) aparece sem espera perceptível. Sem meta numérica. A soma por dia usa o índice de `lancamento` por `dia_id` da V7.
- **Restrições**: rota somente leitura; lista, totais, indicador e data de hoje do mesmo instante; datas recebidas como texto e validadas pelo serviço; valores decimais exatos como texto com duas casas; datas e horas na tela por troca de texto, sem fuso do dispositivo; a diferença depende dos valores da HU-008; o estorno depende da HU-007; o detalhe depende da HU-010; a sessão depende da HU-013.
- **Escala e âmbito**: um único caixa, um único restaurante e um único perfil de administrador.

## Verificação da Constituição

*Portão: precisa passar antes da pesquisa da Fase 0 e ser reconferido depois do desenho da Fase 1.*

Conferido contra `.specify/memory/constitution.md`.

- [x] Sem rastro de IA em commits, pedidos de merge, ramos, tags, comentários e documentos (Artigos IV e X)
- [x] Trabalho em ramo próprio a partir de `dev`, entregue por pedido de merge mesclado só pelo responsável (Artigo X)
- [x] Back-end Java 25 com Spring Boot 4.1 na arquitetura `core/` mais `business/` da skill `java-arquitetura`, com SOLID e sem JPA (Artigos VI e XII)
- [x] Plano de testes: unitários, regressão, ponta a ponta de API com PostgreSQL real e Playwright de tela em computador e em largura de celular, com Vitest no front-end (Artigo XI)
- [x] Regras financeiras respeitadas: entradas, despesas, sangrias e resultado do Artigo VIII, estornadas fora dos totais, histórico e filtro pela data de início do dia, quebra como contado menos esperado (Artigo VIII)
- [x] Texto da interface sem emoji, sem travessão e sem código de história, com leitura adequada ao celular e sem rolagem horizontal da página (Artigos III, IV e VII)
- [x] Artefatos alinhados: constituição, história, protótipo e código. O protótipo ganhou a coluna `Lançamentos` por decisão do responsável em 01/12/2026; as divergências que restam, todas por ser simulado, estão registradas abaixo (Artigo IX)
- [x] Sem exclusão física e sem escrita: a rota só lê (Artigo XII)
- [x] Impacto de versão avaliado e entrada prevista no `CHANGELOG.md` (Artigo X): proposta de MINOR, porque os parâmetros e campos são aditivos e nenhum contrato existente perde campo. A decisão da versão é do responsável

Observação sobre a base: o ramo parte da `dev`, com as especificações 001 a 006. As specs 007 e 008 já estão na `dev` (`specs/007-listar-e-estornar-movimentacoes` e `specs/008-fechar-caixa-do-dia`); a 010 e a 011 foram escritas em paralelo. A implementação desta história depende da HU-001 a HU-006 e da HU-008 implementadas. Ela não depende da HU-007 para funcionar, só para o teste de estorno. Esta história não cria migration; a V8 é da HU-007 e a V9 da HU-008; se precisar de uma no futuro, usa o próximo número livre.

Observação sobre a HU-008: a diferença lê a coluna `diferenca` que a HU-008 grava no dia encerrado (V9, junto de `troco_inicial`, `valor_esperado` e `valor_contado`), igual a `valor_contado - valor_esperado` pela restrição dela; a consulta (T004) lê essa coluna, sem subtrair. O dia sem valor contado, só possível em dados anteriores à HU-008, devolve `diferenca` nulo.

Observação sobre a HU-007: a spec 007 (já mesclada na `dev`) cria a coluna `estornado_em` pela migration V8 e acrescenta `estornado_em IS NULL` às somas do histórico em `DiaRepositoryImpl.listarEncerradosComResumo`, que esta história estende. Quem for mesclado depois mantém a condição da outra. O teste de estorno do histórico filtrado (T014) é `[condicionado HU-007]`.

Observação sobre a HU-010: o componente de detalhe, a leitura dele e o fechamento com a volta ao mesmo ponto são da HU-010. As tarefas T038 a T040 têm dono único nesta spec, marcadas `[condicionado HU-010]`, e são executadas no pedido de merge da HU-010, que as cita por referência. O nome do componente de detalhe usado em T040 é o da spec 010.

Observação sobre a HU-011 e a HU-019: os botões `Exportar CSV` e `Imprimir` do histórico são da HU-011, que lê o mesmo filtro da `HistoricoPage`. Os totais do período no histórico, citados também pela HU-019, são entregues aqui, e a HU-019 os referencia.

Observação sobre a interpretação dos parâmetros: o controlador recebe `dataInicial` e `dataFinal` como `String`, nunca `LocalDate`, para um valor inválido não virar erro de conversão e `500`. A `HistoricoValidation` os interpreta dentro da transação do `HistoricoService.listar` e lança `FieldValidationException` com a mensagem fixa. O `core/` não muda.

Observação sobre o instante único: `HistoricoService.listar` é o ponto de entrada chamado pelo controlador, anotado com transação somente de leitura e isolamento `REPEATABLE_READ`. A validação, a lista e o indicador `historicoVazio` rodam dentro dela, com propagation padrão. `hoje` vem do `Clock` com o fuso do restaurante, o mesmo que a HU-002 usa para criar o dia.

Observação sobre as specs vizinhas: a resposta da rota da HU-002 passa a ter `hoje`, `historicoVazio` e `totais`, e os itens ganham `diferenca` e `situacao`. Sem parâmetros, os itens trazem os mesmos campos e valores, então os testes de back-end que leem `itens` continuam valendo: `DiaHistoricoIT.java` (HU-002, T037) e `ResumoDiaHistoricoCoerenciaIT.java` (HU-006, T013). O `DiaHistoricoIT` só precisa trocar a chamada do repositório se a chamar direto, o que T026 confere. A listagem que a HU-002 tinha no `DiaService` sai em T007, porque a rota passa a chamar o `HistoricoService`, e o `DiaServiceTest` da HU-002 é ajustado em T026 se a cobria. A tela da HU-002 muda: a linha deixa de mostrar as sangrias e o momento completo do encerramento, passa a mostrar `Fechamento` em `hh:mm`, e a página passa a ter carregamento e falha. Quebram e são ajustados em T026: `HistoricoPage.test.jsx` (HU-002, T038 dela), `historico-desktop.spec.js` e `historico-mobile.spec.js` (HU-002, T039 e T040 dela), e o `diaService.test.js` se conferir a chamada sem argumento. A passagem do contrato da HU-002 que remete os filtros à HU-009 recebe uma nota apontando para este contrato.

Observação sobre o protótipo: o `Historico.jsx` já tem a lista, o filtro, os atalhos, os totais e as mensagens, e os testes `fechamento-e-historico.spec.js` os cobrem. A linha ganhou a coluna `Lançamentos`, depois de `Fechamento`, que a HU-002 exige (o protótipo foi alinhado por decisão do responsável em 01/12/2026, com teste Playwright). Divergências registradas: os atalhos e as horas usam o relógio e o fuso do navegador, por ser simulado; não há `Sem conferência`, carregamento nem falha, por usar dados locais com conferência; o detalhe é um modal, como esta spec define. O texto de moeda do `Intl.NumberFormat` traz espaço não separável, então os testes de tela normalizam o NBSP.

Observação sobre a entrega: o primeiro pedido de merge leva a Preparação e as Histórias 1 e 2 com os testes delas e o ajuste dos testes da HU-002 (T001 a T031, com T026; T014 só se a HU-007 já estiver mesclada); executa os cenários 1 a 14 do guia rápido e o 15 se a HU-007 já estiver mesclada. O segundo pedido leva a História 3 (T032 a T037) e executa os cenários 16 e 17. O cenário 18 e as tarefas T038 a T040 vão no pedido de merge da HU-010.

## Estrutura do Projeto

### Documentação desta funcionalidade

```text
specs/009-historico-de-dias-encerrados/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── api-historico.md
├── checklists/
│   └── requirements.md
├── spec.md
└── tasks.md
```

### Código-fonte de destino

```text
bendito-delivary-api/
├── src/main/java/br/com/beneditofogao/business/dia/
│   ├── HistoricoDTO.java
│   ├── HistoricoItemDTO.java
│   ├── TotaisPeriodoDTO.java
│   ├── PeriodoFiltro.java
│   ├── IHistoricoValidation.java
│   ├── HistoricoValidation.java
│   ├── IHistoricoService.java
│   ├── HistoricoService.java
│   ├── HistoricoMapper.java
│   ├── IDiaRepository.java (alterado: filtro e historicoVazio)
│   ├── DiaService.java e IDiaService.java (alterados: sai a listagem da HU-002)
│   ├── DiaRepositoryImpl.java (alterado: filtro, diferença e existência)
│   └── DiaController.java (alterado: parâmetros do GET encerrados)
└── src/test/java/br/com/beneditofogao/business/dia/
    ├── HistoricoValidationTest.java
    ├── HistoricoServiceTest.java
    ├── HistoricoRepositoryIT.java
    ├── HistoricoControllerIT.java
    ├── HistoricoEstornoIT.java (condicionado à HU-007)
    ├── HistoricoCoerenciaIT.java
    ├── HistoricoConcorrenciaIT.java
    ├── HistoricoSomenteLeituraIT.java
    ├── DiaServiceTest.java (da HU-002, ajustado se cobria a listagem)
    └── DiaHistoricoIT.java (da HU-002, conferido)

bendito-delivary-app/
├── src/
│   ├── constants/
│   │   └── historico.js
│   ├── utils/
│   │   └── periodo.js
│   ├── components/
│   │   ├── FiltroPeriodo.jsx
│   │   ├── TotaisPeriodo.jsx
│   │   ├── TabelaHistorico.jsx
│   │   └── EtiquetaDiferenca.jsx
│   ├── pages/
│   │   └── HistoricoPage.jsx (alterado)
│   └── services/
│       └── diaService.js (alterado: listarEncerrados com filtro)
└── tests/
    ├── unit/
    │   ├── diaServiceHistorico.test.js
    │   ├── periodo.test.js
    │   ├── EtiquetaDiferenca.test.jsx
    │   ├── HistoricoLista.test.jsx
    │   ├── HistoricoFiltro.test.jsx
    │   ├── HistoricoAtalhos.test.jsx
    │   └── HistoricoDetalhe.test.jsx (condicionado à HU-010)
    └── e2e/
        ├── historico-lista-desktop.spec.js
        ├── historico-lista-mobile.spec.js
        ├── historico-filtro-desktop.spec.js
        ├── historico-filtro-mobile.spec.js
        ├── historico-atalhos-desktop.spec.js
        ├── historico-atalhos-mobile.spec.js
        ├── historico-detalhe-desktop.spec.js (condicionado à HU-010)
        └── historico-detalhe-mobile.spec.js (condicionado à HU-010)
```

**Decisão de estrutura**: o histórico fica no módulo `dia` do `business/`, onde já estão a rota e a consulta da HU-002. O serviço próprio (`HistoricoService`) separa a leitura do histórico da transição do dia do `DiaService`, para cada classe ter um motivo para mudar. A consulta continua no `DiaRepositoryImpl`, que já a tem. No front-end, a `HistoricoPage` da HU-002 orquestra o filtro, os pedidos e o estado, e os componentes mostram o filtro, os totais e a tabela.

**Controlador sem escrita**: o `DiaController` continua sem herdar os endpoints genéricos de escrita do `GenericController`. Só a assinatura do `GET /api/v1/dias/encerrados` muda.

**Ordem no serviço**: dentro da transação, validar `dataInicial`, validar `dataFinal`, ler a lista filtrada, ler `historicoVazio`, somar os totais, derivar `situacao`, ler `hoje` e montar o DTO pelo mapper.

## Fronteiras com outras histórias

| História | O que entrega | O que fica de fora desta |
|---|---|---|
| HU-009 (esta) | Filtro por período, atalhos, totais do período, colunas da lista, diferença identificada, estados da tela e botão `Ver detalhes` | O detalhe, a exportação e a impressão |
| HU-002 | Rota e consulta dos dias encerrados com totais por dia, tela mínima | Filtro, totais do período, diferença |
| HU-006 | Resumo de um dia e índice por `dia_id` | A lista |
| HU-007 | Coluna `estornado_em` e exclusão dos estornados das somas | A lista |
| HU-008 | Valor esperado, valor contado e a diferença gravados no fechamento | A leitura deles no histórico |
| HU-010 | Componente e leitura do detalhe, fechar e voltar ao mesmo ponto | O botão e a preservação do estado da lista |
| HU-011 | CSV da lista e do detalhe, impressão | O filtro que ela reaproveita |
| HU-013 | Login e sessão | A proteção da rota, registrada como dependência |
| HU-019 | Regras do resultado e dos totais por período | A exibição no histórico, entregue aqui |

## Rastreamento de Complexidade

Sem violações que precisem de justificativa. A rota é a da HU-002, estendida, e nenhuma migration nova é criada.
