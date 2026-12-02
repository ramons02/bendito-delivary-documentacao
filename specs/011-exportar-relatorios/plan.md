# Plano de Implementação: Exportar relatórios

**Identificador da funcionalidade**: `011-exportar-relatorios` | **Ramo de trabalho**: `docs/hu-011-exportar-relatorios` | **Data**: 2026-12-01 | **Spec**: [spec.md](./spec.md)
**Entrada**: Especificação da funcionalidade em `/specs/011-exportar-relatorios/spec.md`

## Resumo

Esta funcionalidade entrega a exportação em CSV e a impressão dos relatórios do caixa. O servidor monta dois arquivos, somente leitura: a lista dos dias encerrados de um período, com a linha de total, em `GET /api/v1/dias/encerrados/exportacao`, e o detalhe de um dia encerrado, com o resumo, os itens vendidos e as movimentações, em `GET /api/v1/dias/{diaId}/exportacao`. O formato é o do protótipo validado: UTF-8 com marca de ordem de bytes, ponto e vírgula, vírgula decimal e cabeçalhos acentuados, com as estornadas identificadas e com a data e a hora do estorno, e com o texto livre protegido contra leitura como fórmula. A tela do histórico (HU-009) e a do detalhe (HU-010) ganham `Exportar CSV`, que baixa o arquivo e trata a falha, e `Imprimir`, que abre a impressão do navegador em fundo claro, sem botões e sem navegação.

## Contexto Técnico

- **Linguagem e versão**: Java 25 no back-end, JavaScript com React 19 no front-end.
- **Dependências principais**: Spring Boot 4.1 com `JdbcTemplate` e SQL explícito, sem Spring Data JPA. React com Vite. Nenhuma biblioteca de CSV: o formato é simples e fica em `CsvFormatador`.
- **Armazenamento**: PostgreSQL. Nenhuma tabela, coluna, índice ou migration nova.
- **Testes**: JUnit 5 com Mockito para formatador, mapper e serviço, Testcontainers com PostgreSQL real para as rotas, Vitest para o serviço de download, o botão e a impressão, Playwright em computador e em largura de celular.
- **Plataforma alvo**: aplicação web responsiva, usada no balcão em computador, tablet e celular.
- **Tipo de projeto**: aplicação web com back-end e front-end separados, nos repositórios `bendito-delivary-api` e `bendito-delivary-app`.
- **Metas de desempenho**: o arquivo de todo o histórico de um restaurante, algumas centenas de dias, sai numa única consulta. Sem meta numérica.
- **Restrições**: somente leitura; linhas e total do mesmo instante; formato fixo do protótipo; respostas de erro em JSON, nunca arquivo parcial; impressão só no navegador; proteção das rotas pela HU-013.
- **Escala e âmbito**: um único caixa, um único restaurante e um único perfil de administrador.

## Verificação da Constituição

*Portão: precisa passar antes da pesquisa da Fase 0 e ser reconferido depois do desenho da Fase 1.*

Conferido contra `.specify/memory/constitution.md`.

- [x] Sem rastro de IA em commits, pedidos de merge, ramos, tags, comentários e documentos (Artigos IV e X)
- [x] Trabalho em ramo próprio a partir de `dev`, entregue por pedido de merge mesclado só pelo responsável (Artigo X)
- [x] Back-end Java 25 com Spring Boot 4.1 na arquitetura `core/` mais `business/`, com SOLID e sem JPA (Artigos VI e XII)
- [x] Plano de testes: unitários, regressão, ponta a ponta de API com PostgreSQL real e Playwright em computador e em largura de celular, com Vitest no front-end (Artigo XI)
- [x] Regras financeiras respeitadas: os totais seguem o Artigo VIII, estornadas fora dos totais e visíveis com a data e a hora do estorno nas exportações (Artigo VIII)
- [x] Texto da interface e do arquivo sem emoji, sem travessão, sem código de história e com acentuação correta, inclusive `1 dia` no singular (Artigos III, IV e VII)
- [x] Artefatos alinhados: a exportação e a impressão já estão no escopo do Artigo II e no protótipo. O protótipo foi alinhado ao singular, à proteção contra fórmula e ao formato do estorno por decisão do responsável em 01/12/2026; a divergência que resta está registrada abaixo (Artigo IX)
- [x] Sem escrita: as rotas só leem (Artigo XII)
- [x] Impacto de versão avaliado: proposta de MINOR, rotas novas e aditivas. A decisão é do responsável (Artigo X)

Observação sobre a base: o ramo parte da `dev`, com as specs 001 a 006. As specs 007 a 010 já estão na `dev` e os nomes delas foram alinhados. Esta história não cria migration (a V8 é da HU-007 e a V9 da HU-008). A implementação desta história vem depois da HU-007 à HU-010 implementadas, na ordem da numeração.

Observação sobre os nomes das specs irmãs: `registradoEm`, `estornadoEm`, `estornado_em`, `ILancamentoRepository.listarPorDia` e `IdRotaFormato` seguem a spec 007, já mesclada na `dev`. Os campos e as colunas do fechamento (`trocoInicial`, `valorEsperado`, `valorContado`, `diferenca`; `troco_inicial`, `valor_esperado`, `valor_contado`, `diferenca`, V9) seguem a spec 008; a leitura do fechamento é o `IDetalheDiaRepository.buscarFechamento` da spec 010; o filtro do período é o `IHistoricoValidation` da spec 009, com `dataInicial` e `dataFinal`; as telas são a `HistoricoPage.jsx` (HU-009) e a `DetalheFechamento.jsx` (HU-010). A leitura dos itens vendidos é a `IItensVendidosService.listarPorDia(Long diaId)` da spec 018, que devolve a `RelacaoItensVendidos` (`itens`, `quantidadeTotal`, `valorTotal`) e participa da transação do `exportarDetalhe`.

Observação sobre a leitura: a lista sai de uma única instrução no `ExportacaoDiaRepositoryImpl`, que junta o dia encerrado, o fechamento e as somas condicionadas dos lançamentos com `estornado_em IS NULL`, as mesmas condições do `ResumoDiaRepositoryImpl` da HU-006. O detalhe reaproveita a busca sem bloqueio da HU-002, o `IResumoDiaRepository` da HU-006, o `ILancamentoRepository.listarPorDia` da HU-007, o `IDetalheDiaRepository.buscarFechamento` da HU-010 (colunas da HU-008) e o `IItensVendidosService.listarPorDia` da HU-018. Tudo na transação somente de leitura `REPEATABLE_READ` aberta em `exportarLista` e em `exportarDetalhe`, os métodos de entrada chamados pelo controlador, nunca em método interno. A igualdade com o histórico e com o resumo é provada por `ExportacaoCoerenciaIT`.

Observação sobre o `diaId` e o roteamento: o `diaId` chega como `String` e é conferido pelo `IdRotaFormato` da HU-007, a regra do resumo da HU-006 (dígitos ASCII `[0-9]+`, `017` igual a `17`). `GET /api/v1/dias/encerrados/exportacao` é caminho literal e tem precedência sobre `/api/v1/dias/{diaId}/exportacao` no Spring; o teste confere que ele nunca responde `Dia não encontrado.`.

Observação sobre as mensagens: nenhuma mensagem fixa nova. A lista usa as recusas de data do `HistoricoValidation` da HU-009 (`[dataInicial] Informe a data inicial no formato AAAA-MM-DD.` e `[dataFinal] Informe a data final no formato AAAA-MM-DD.`, 400, `FieldValidationException`) e o detalhe usa a `DIA_NAO_ENCERRADO` da HU-010 (`Este dia ainda não foi encerrado.`, 422, `BusinessException`), como esta spec previa ao ceder às mensagens das specs irmãs. O `core/` não muda.

Observação sobre o protótipo: `Historico.jsx`, `Detalhe.jsx` e `utils.js` (`csvHistorico`, `csvDetalhe`, `baixarCsv`, `imprimir`) já trazem os dois CSV com as mesmas colunas, nomes de arquivo, marca de ordem de bytes, separador e modos de impressão, e o `estilos.css` traz a folha `@media print`. Os testes `fechamento-e-historico.spec.js` (bloco `Exportação e impressão`) já cobrem o protótipo. O protótipo escrevia `Total do período (1 dias)` com um único dia, não protegia texto que começa com `=` e escrevia o estorno como `dd/mm/aaaa, hh:mm`; o protótipo foi alinhado por decisão do responsável em 01/12/2026 e escreve `(1 dia)`, protege o texto livre com apóstrofo e escreve o estorno como `dd/mm/aaaa às hh:mm`, o texto da listagem da spec 007, com teste Playwright. Divergência que resta: o protótipo monta o CSV na tela, decisão de arquitetura da produção. O `Sem conferência` na situação do CSV (decidido pelo responsável em 02/12/2026) não tem par no protótipo, que não tem dia encerrado sem conferência nem na tela nem no CSV; por isso o protótipo não muda e o caso é coberto pelos testes do `ExportacaoCsvMapper` (T010 e T023).

Observação sobre as specs vizinhas: esta história não muda comportamento das specs 001 a 006 nem quebra testes delas. Ela só acrescenta botões às telas da HU-009 e da HU-010: os testes Vitest e Playwright dessas telas que contam os botões ou conferem a ordem dos elementos são ajustados na T022 e na T034, quando existirem.

Observação sobre a entrega: são três pedidos de merge, cada um com os testes do código que leva. O primeiro leva a Preparação e a História 1 (cenários 1 a 6 do guia rápido). O segundo leva a História 2 (cenários 7 a 11). O cenário 12 e as tarefas do bloco de itens vendidos (T027 e T032) são executados no pedido de merge da API da HU-018, que as executa por referência na T013 da spec 018. O terceiro leva a História 3 (cenários 13 a 15).

## Estrutura do Projeto

### Documentação desta funcionalidade

```text
specs/011-exportar-relatorios/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── api-exportacao.md
├── checklists/
│   └── requirements.md
├── spec.md
└── tasks.md
```

### Código-fonte de destino

```text
bendito-delivary-api/
├── src/main/java/br/com/beneditofogao/business/dia/
│   ├── ArquivoCsv.java
│   ├── CsvFormatador.java
│   ├── LinhaExportacaoLista.java
│   ├── IExportacaoDiaRepository.java
│   ├── ExportacaoDiaRepositoryImpl.java
│   ├── ExportacaoCsvMapper.java
│   ├── IExportacaoDiaService.java
│   ├── ExportacaoDiaService.java
│   └── DiaController.java (alterado: as duas rotas de exportação)
└── src/test/java/br/com/beneditofogao/business/dia/
    ├── CsvFormatadorTest.java
    ├── ExportacaoPeriodoTest.java
    ├── ExportacaoCsvMapperTest.java
    ├── ExportacaoDiaServiceTest.java
    ├── ExportacaoListaIT.java
    ├── ExportacaoCoerenciaIT.java
    ├── ExportacaoDetalheIT.java
    └── ExportacaoItensVendidosIT.java (condicionado à HU-018)

bendito-delivary-app/
├── src/
│   ├── constants/
│   │   └── exportacao.js
│   ├── components/
│   │   ├── BotaoExportarCsv.jsx
│   │   └── DetalheFechamento.jsx (alterado, da HU-010)
│   ├── services/
│   │   └── exportacaoService.js
│   ├── utils/
│   │   └── impressao.js
│   ├── styles/
│   │   └── impressao.css
│   └── pages/
│       └── HistoricoPage.jsx (alterado, da HU-009)
└── tests/
    ├── unit/
    │   ├── exportacaoService.test.js
    │   ├── BotaoExportarCsv.test.jsx
    │   └── impressao.test.js
    └── e2e/
        ├── exportacao-lista-desktop.spec.js
        ├── exportacao-lista-mobile.spec.js
        ├── exportacao-detalhe-desktop.spec.js
        ├── exportacao-detalhe-mobile.spec.js
        ├── impressao-desktop.spec.js
        └── impressao-mobile.spec.js
```

**Decisão de estrutura**: a exportação entra no módulo `dia` do `business/`, onde vivem o recurso do dia, a interpretação do `diaId` e o resumo, sem módulo novo. O formatador é uma classe do módulo, sem estado, e não vai para o `core/`, que não muda por causa de um módulo.

**Controlador**: o `DiaController` ganha dois `GET` que devolvem `ResponseEntity<byte[]>` com `Content-Type` e `Content-Disposition`. Nenhuma rota de escrita nos dois caminhos.

**Ordem no serviço**: na lista, validar o período, ler as linhas, somar o total, montar e formatar. No detalhe, interpretar o `diaId`, ler o dia, recusar o dia em andamento, ler totais, fechamento, itens vendidos e movimentações, montar e formatar.

## Fronteiras com outras histórias

| História | O que entrega | O que fica de fora desta |
|---|---|---|
| HU-011 (esta) | Os dois CSV, os botões `Exportar CSV` e `Imprimir` e a folha de impressão | Os dados exportados |
| HU-002 | Dia encerrado, momento do encerramento, `diaId`, `Dia não encontrado.` | A exportação |
| HU-006 | Consulta das somas do dia e regra de formato do `diaId` | A exportação |
| HU-007 | `registradoEm`, `estornadoEm`, a listagem e a exclusão dos estornados | A exportação |
| HU-008 | Troco, esperado, contado e diferença gravados no fechamento | A exportação |
| HU-009 | Tela do histórico, filtro, atalhos e totais do período | Os botões, que esta acrescenta |
| HU-010 | Tela do detalhe | Os botões, que esta acrescenta |
| HU-018 | Relação de itens vendidos | O bloco dela no CSV, condicionado e entregue no pedido dela |
| HU-013 | Login e sessão | A proteção das rotas |

## Rastreamento de Complexidade

Sem violações que precisem de justificativa.
