# Plano de Implementação: Resultado do dia e totais por período

**Identificador da funcionalidade**: `019-resultado-e-totais-por-periodo` | **Ramo de trabalho**: `docs/hu-019-resultado-e-totais-por-periodo` | **Data**: 2026-12-01 | **Spec**: [spec.md](./spec.md)
**Entrada**: Especificação da funcionalidade em `/specs/019-resultado-e-totais-por-periodo/spec.md`

## Resumo

Esta história não cria cálculo, rota, tabela, migration, texto de tela nem mensagem. O resultado do dia e o destaque do negativo são da HU-006, os totais do período e o filtro da HU-009, a linha de total do CSV da HU-011, o estorno da HU-007. Esta entrega traz três coisas: (1) um teste de aceite de ponta a ponta de API que percorre os critérios da HU-019 com sangria, despesa por Conta/PIX, venda estornada e venda de pedido estornada (pedido cancelado), conferindo resumo do dia, histórico filtrado e CSV da lista; (2) a cor dos valores do cartão `TotaisPeriodo` da HU-009, como no protótipo validado, com teste Vitest; (3) o teste de tela em computador e em largura de celular do mesmo percurso, do painel ao CSV. A migration V17, reservada no lote para esta história, fica sem uso.

## Contexto Técnico

- **Linguagem e versão**: Java 25 no back-end, JavaScript com React 19 no front-end.
- **Dependências principais**: Spring Boot 4.1 com `JdbcTemplate`; React com Vite. Nenhuma dependência nova.
- **Armazenamento**: PostgreSQL. Nenhuma tabela, coluna ou migration nova; a V17 reservada não é usada.
- **Testes**: Testcontainers com PostgreSQL real para o teste de aceite de API, Vitest para o cartão de totais, Playwright em computador e em largura de celular para o percurso.
- **Plataforma alvo**: aplicação web responsiva, no balcão, em computador, tablet e celular.
- **Tipo de projeto**: aplicação web com `bendito-delivary-api` e `bendito-delivary-app`.
- **Metas de desempenho**: nenhuma nova; as leituras são as das HU-006, HU-009 e HU-011.
- **Restrições**: não duplicar cálculo nem validação; a cor vem do sinal do texto decimal recebido; nada muda no protótipo validado.
- **Escala e âmbito**: um caixa, um restaurante, um administrador.

## Verificação da Constituição

*Portão: precisa passar antes da pesquisa da Fase 0 e ser reconferido depois do desenho da Fase 1.*

Conferido contra `.specify/memory/constitution.md`.

- [x] Sem rastro de IA em commits, pedidos de merge, ramos, tags, comentários e documentos (Artigos IV e X)
- [x] Trabalho em ramo próprio a partir de `dev`, entregue por pedido de merge mesclado só pelo responsável (Artigo X)
- [x] Back-end sem classe nova de produção, sem mudar o `core/` e sem JPA (Artigos VI e XII)
- [x] Plano de testes: ponta a ponta de API com PostgreSQL real, Vitest e Playwright em computador e em largura de celular, no mesmo pedido de merge do código que cobrem (Artigo XI)
- [x] Regras financeiras do Artigo VIII: despesas são as saídas que não são sangria; sangria fora do resultado; resultado é entradas menos despesas, sem custo por item; estornadas e pedidos cancelados fora de todo total; período pela data de início do dia
- [x] Texto da interface sem emoji, sem travessão, sem código de história e com acentuação correta; nenhum texto novo (Artigos III, IV e VII)
- [x] Artefatos alinhados: a regra já está na constituição, na HU-019 e no protótipo validado; nada muda no protótipo (Artigo IX)
- [x] Sem exclusão física e sem migration (Artigo XII)
- [x] Impacto de versão: proposta de PATCH, só apresentação do cartão de totais e testes. A decisão é do responsável (Artigo X)

Observação sobre a base: o ramo parte da `dev`, com as specs 001 a 015. A implementação vem depois das HU-006, HU-007, HU-008, HU-009, HU-011, HU-013, HU-014 e HU-015 implementadas. A HU-017 (tela de cancelamento) não é necessária: pelo Artigo VIII, estornar a venda do pedido pela rota da HU-007 já é cancelar o pedido.

Observação sobre os nomes das specs vizinhas: o resumo é o `GET /api/v1/dias/{diaId}/resumo` da spec 006, com `totalEntradas`, `despesas`, `sangrias`, `resultado` e `resultadoNegativo`; o histórico é o `GET /api/v1/dias/encerrados` da spec 009, com `totais.quantidadeDias`, `totais.totalEntradas`, `totais.totalDespesas`, `totais.totalSangrias` e `totais.resultado`, e o componente `TotaisPeriodo` (T023 da spec 009) em `src/components/TotaisPeriodo.jsx`; o CSV é o `GET /api/v1/dias/encerrados/exportacao` da spec 011, com a linha `Total do período (N dias)`; o estorno é o `POST /api/v1/dias/{diaId}/lancamentos/{lancamentoId}/estorno` da spec 007; o pedido é o `POST /api/v1/dias/{diaId}/pedidos` da spec 015, que devolve a venda ligada; o encerramento nos testes usa o `FechamentoTesteApoio` (T010 da spec 008) na API e o `fecharCaixa(page, { contado, troco })` (T030 da spec 008) na tela; a sessão é a do `AbstractIntegrationTest` e do `tests/e2e/apoio/sessao.setup.js` da spec 013. Todas essas specs já estão mescladas. Da HU-017, spec irmã em especificação no mesmo lote, esta história não usa nenhum nome técnico.

Observação sobre a fronteira com a HU-009: a HU-009 é dona do filtro, da `HistoricoValidation` (com `IHistoricoValidation`, que a HU-011 também injeta), das mensagens `[dataInicial] Informe a data inicial no formato AAAA-MM-DD.` e `[dataFinal] Informe a data final no formato AAAA-MM-DD.`, da leitura e dos textos do cartão. Esta história não chama a validação, não cria parâmetro e não testa de novo as recusas de data, que já estão no `HistoricoControllerIT` e no `HistoricoValidationTest` da spec 009. Ela só acrescenta ao `TotaisPeriodo` a classe de cor de cada valor, sem mudar as propriedades que a `HistoricoPage` passa nem os textos.

Observação sobre o cartão de totais: a cor segue o protótipo validado (`Historico.jsx`, classes `positivo` e `negativo` da `.resumo-grade` em `estilos.css`): `Entradas` positiva, `Despesas` negativa, `Sangrias` e `Dias` sem cor, `Resultado` negativa quando o texto decimal começa com `-` e positiva nos demais. O servidor não devolve `-0.00`, porque o `BigDecimal` não tem zero negativo, então `"0.00"` sai positivo. As classes de cor do app seguem as que o painel da HU-006 já usa para o resultado do dia; se o app tiver outro nome para elas, vale o nome do app, com a mesma regra.

Observação sobre as specs vizinhas: (1) nenhum teste das specs 001 a 015 quebra: nenhuma rota, resposta ou texto muda, e o `TotaisPeriodo` ganha só classes; os testes Vitest da spec 009 que tocam o cartão (`HistoricoLista.test.jsx` e `HistoricoFiltro.test.jsx`) conferem texto e continuam valendo, o que a T005 confirma rodando-os; (2) nenhum texto de spec vizinha fica errado: a spec 009 já diz que a HU-019 referencia os totais sem nova regra, e a spec 002 cita a "apuração por período da HU-019", que é a leitura da HU-009; (3) nenhuma tarefa condicionada de outra spec cabe a esta história.

Observação sobre a massa de teste: no teste de API, o dia de fora do período é inserido direto no banco com data de início anterior, como a spec 009 faz para datas passadas, e os dias de dentro são criados e encerrados pelas rotas reais. No teste de tela, o banco não é limpo entre arquivos, então o percurso lê o cartão de totais do período de hoje antes de encerrar o dia e confere que, depois, cada total cresceu exatamente pelos valores do dia encerrado, comparando por valor decimal e não por texto. O CSV é comparado com o cartão do mesmo filtro.

Observação sobre a entrega: dois pedidos de merge, cada um com os testes do código que leva. O primeiro, na `bendito-delivary-api`, leva só o teste de aceite (T001 a T003) e executa os cenários 1 a 4 do guia rápido. O segundo, na `bendito-delivary-app`, leva a cor do cartão, o Vitest e os testes de tela (T004 a T008) e executa os cenários 5 a 7.

## Estrutura do Projeto

### Documentação desta funcionalidade

```text
specs/019-resultado-e-totais-por-periodo/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── aceite-resultado-e-totais.md
├── checklists/
│   └── requirements.md
├── spec.md
└── tasks.md
```

### Código-fonte de destino

```text
bendito-delivary-api/
└── src/test/java/br/com/beneditofogao/business/dia/
    └── ResultadoTotaisAceiteIT.java

bendito-delivary-app/
├── src/components/
│   └── TotaisPeriodo.jsx (da spec 009, ganha as classes de cor)
└── tests/
    ├── unit/
    │   └── TotaisPeriodoCores.test.jsx
    └── e2e/
        ├── resultado-totais-desktop.spec.js
        └── resultado-totais-mobile.spec.js
```

**Decisão de estrutura**: o teste de aceite fica no pacote `business/dia`, junto dos testes de coerência das specs 006, 009 e 011, porque percorre as rotas do dia. Nenhuma classe de produção nova no back-end.

## Fronteiras com outras histórias

| História | O que entrega | O que fica de fora desta |
|---|---|---|
| HU-019 (esta) | Teste de aceite de API e de tela dos critérios da HU-019; cor do cartão de totais | Qualquer cálculo, rota, mensagem ou texto |
| HU-006 | Resultado do dia, `resultadoNegativo`, destaque e notas do painel | Nada muda |
| HU-007 | Estorno e exclusão das estornadas | Nada muda |
| HU-009 | Filtro, validação das datas, leitura do histórico, `TotaisPeriodo` | Só a cor dos valores do cartão |
| HU-011 | CSV da lista com `Total do período (N dias)` | Nada muda |
| HU-015 | Pedido com venda ligada | Nada muda |
| HU-017 | Tela de cancelamento do pedido | Não é usada; o cancelamento no teste é o estorno da venda |

## Rastreamento de Complexidade

Sem violações.
