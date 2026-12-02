# Modelo de Dados: Listar e estornar movimentações

Fase 1 do plano. Descreve o que esta história acrescenta ao lançamento e a listagem de um dia, sem detalhes de implementação de banco. O dia de caixa é descrito na HU-001 e na HU-002, a venda na HU-003, o valor recebido e o troco na HU-004 e a saída na HU-005.

## Lançamento: campo novo

A tabela `lancamento` nasce na HU-001 e recebe campos nas HU-003, HU-004 e HU-005. Esta história acrescenta uma coluna, pela migration `V8__adiciona_estornado_em_ao_lancamento`, e o campo correspondente ao `LancamentoModel`, em `business/lancamento`.

| Campo | Descrição | Regra |
|---|---|---|
| `estornadoEm` (coluna `estornado_em`) | Data e hora do estorno | Data e hora com fuso, nula enquanto o lançamento não foi estornado. Gravada uma única vez, pelo servidor, com o relógio e o fuso do restaurante, e nunca recebida da tela. Depois de gravada, não muda |

Campo derivado exposto pelo contrato:

| Campo | Descrição | Regra |
|---|---|---|
| `estornado` | Indicador de movimentação estornada | Verdadeiro quando `estornadoEm` não é nulo |

A migration não altera dados: todos os lançamentos existentes ficam com `estornado_em` nulo, ou seja, não estornados. Ela não cria índice novo, porque a listagem lê pelo `dia_id`, indexado pela V7 da HU-006.

## Regras de integridade

- O estorno só grava `estornado_em`. `tipo`, `valor`, `canal`, `formaPagamento`, `valorRecebido`, `troco`, `categoria`, `origemRecurso`, `descricao`, `origem`, `registradoEm` e `ativo` não mudam.
- Nenhum lançamento é excluído, nem física nem logicamente. O `ativo` continua sempre verdadeiro.
- Um lançamento é estornado no máximo uma vez. A gravação só acontece se `estornado_em` ainda for nulo.
- Só se estorna lançamento de dia com estado `EM_ANDAMENTO`, conferido na mesma transação da gravação, com a linha do dia travada pela guarda da HU-002.
- O estorno não pode ser desfeito e não tem motivo (Clarifications da spec).
- Lançamento estornado não entra em nenhum total: as somas do resumo (HU-006) e do histórico (HU-002) passam a filtrar `estornado_em IS NULL`.
- Lançamento estornado continua contando em `totalLancamentos` (HU-001 e HU-002) e na regra de que o dia sem movimentações não pode ser encerrado (HU-002).
- `estornadoEm` pode ter data posterior à `dataInicio` do dia, quando o dia passa da meia-noite.

## Listagem do dia

Não é armazenada. É a leitura das movimentações de um dia, junto do estado do dia, no mesmo instante.

| Campo | Descrição | Regra |
|---|---|---|
| `diaId` | Dia listado | `Long`, o do dia consultado |
| `estado` | Situação do dia | `EM_ANDAMENTO` ou `ENCERRADO`, lido do dia na mesma transação |
| `itens` | Movimentações do dia | Todas, inclusive as estornadas, da mais recente para a mais antiga por `registradoEm`, e por `id` decrescente no mesmo instante. Cada item é um lançamento no formato do `LancamentoDTO`, com `estornado` e `estornadoEm`. Lista vazia quando não há movimentações |

## Como a tela mostra cada item

| Situação | Texto da linha |
|---|---|
| Horário | `hh:mm`, recortado do texto de `registradoEm` |
| Tipo | `Venda` para `VENDA`, `Saída` para `SAIDA` |
| Venda | `<canal> · <forma de pagamento>`, pelos nomes mostrados da HU-003 |
| Saída | `<categoria> · <origem do recurso>`, pelos nomes mostrados da HU-005 |
| Descrição | O texto da descrição, quando não é nulo |
| Valor | `R$ 32,50` na venda e `Saiu R$ 60,00` na saída |
| Dinheiro com troco | `Recebido R$ 100,00, troco R$ 20,00`, só quando `formaPagamento` é `DINHEIRO` e `troco` é maior que zero |
| Estornada | Etiqueta `Estornada`, linha em destaque próprio e `Estornada em dd/mm/aaaa às hh:mm`, recortados do texto de `estornadoEm` |
| Ação | `Estornar` só quando `estornado` é falso e `estado` é `EM_ANDAMENTO` |

## Exemplo

Dia em andamento com, nesta ordem de registro: venda de R$ 32,50 em dinheiro recebida com R$ 50,00 às 11:02, venda de R$ 40,00 em PIX às 11:40, saída de R$ 30,00 de Pagamento de Motoboy pela gaveta às 12:10 e sangria de R$ 15,00 às 12:30. A venda em PIX foi estornada às 12:41.

A listagem traz, de cima para baixo: a sangria das 12:30, a saída das 12:10, a venda em PIX das 11:40 marcada `Estornada em 01/12/2026 às 12:41`, e a venda em dinheiro das 11:02 com `Recebido R$ 50,00, troco R$ 17,50`. O painel soma só as três não estornadas: dinheiro em gaveta R$ 32,50 menos R$ 45,00, que dá -R$ 12,50, total de entradas R$ 32,50, despesas R$ 30,00, sangrias R$ 15,00 e resultado R$ 2,50.

## Relação entre as entidades

```text
Dia de caixa (1) ---- (0..N) Lançamento ---- estornado_em (0..1 estorno)
                                       \---- listados na Listagem do dia (calculada)
```

## Estados do lançamento

```text
VÁLIDO (estornado_em nulo) --estorno no dia em andamento--> ESTORNADO (estornado_em preenchido)
```

Não há transição de volta. Lançamento de dia encerrado não muda de estado.
