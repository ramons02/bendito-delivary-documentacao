# Modelo de Dados: Registrar saída

Fase 1 do plano. Descreve os campos que esta história acrescenta ao lançamento do tipo saída, sem detalhes de implementação de banco. O dia de caixa é descrito na HU-001 e na HU-002, a venda na HU-003 e o valor recebido e o troco na HU-004.

## Lançamento do tipo saída

A saída é um lançamento. A tabela de lançamentos nasce na HU-001, com `id`, `diaId`, `tipo`, `valor` e `registradoEm`, recebe os campos da venda na HU-003 e o valor recebido e o troco na HU-004. Esta história acrescenta dois campos ao `LancamentoModel`, em `business/lancamento`, que estende `BaseModel` do `core/`, que traz `id` (Long) e `dataHoraCriacao`.

| Campo | Descrição | Regra |
|---|---|---|
| `categoria` | Categoria da saída | Obrigatória quando o tipo é `SAIDA`, nula quando é `VENDA`. Um dos cinco códigos fixos |
| `origemRecurso` | De onde saiu o dinheiro | Obrigatória quando o tipo é `SAIDA`, nula quando é `VENDA`. `GAVETA` ou `CONTA_PIX`. Sempre `GAVETA` quando a categoria é `SANGRIA` |

Os campos já definidos continuam valendo para a saída:

| Campo | Regra na saída |
|---|---|
| `id` | `Long`, `BIGSERIAL`, gerado na gravação. Vem do `BaseModel` |
| `diaId` | `Long`, obrigatório, aponta para um dia existente e em andamento no momento da gravação |
| `tipo` | `SAIDA` |
| `valor` | Obrigatório, decimal com duas casas, maior que zero e no máximo 99999.99 |
| `descricao` | Opcional, no máximo 80 caracteres, sem espaços nas pontas. Vazia vale como ausente |
| `origem` | Origem do lançamento, `MANUAL` nesta história. Não é a origem do recurso |
| `registradoEm` | Data e hora do registro, gravado pelo servidor no fuso do restaurante, nunca recebido da tela |
| `criadoEm` | É o `data_hora_criacao` do `BaseModel`, gravado pelo servidor |
| `ativo` | Sempre verdadeiro. Não há exclusão lógica, e nenhum lançamento é removido |
| `canal`, `formaPagamento`, `valorRecebido`, `troco` | Sempre nulos na saída. São da venda |

Códigos de categoria:

| Código | Nome mostrado | Conta como |
|---|---|---|
| `PAGAMENTO_MOTOBOY` | Pagamento de Motoboy | Despesa |
| `COMPRA_INSUMOS` | Compra de Insumos | Despesa |
| `COMPRA_EMERGENCIAL` | Compra Emergencial | Despesa |
| `OUTRAS_DESPESAS` | Outras Despesas | Despesa |
| `SANGRIA` | Sangria | Sangria, que não é despesa |

Códigos de origem do recurso:

| Código | Nome mostrado | Efeito no dinheiro em gaveta |
|---|---|---|
| `GAVETA` | Dinheiro da gaveta | Reduz |
| `CONTA_PIX` | Conta/PIX | Não mexe |

Regras de integridade:

- Todo lançamento do tipo `SAIDA` tem `categoria` e `origemRecurso` preenchidos, garantido por restrição no banco. Os lançamentos do tipo `VENDA` não usam esses campos e os têm nulos, garantido por restrição no banco.
- Todo lançamento do tipo `SAIDA` tem `canal`, `formaPagamento`, `valorRecebido` e `troco` nulos. A restrição de `canal` e `formaPagamento` entra na migration desta história, e a de `valorRecebido` e `troco` é da migration da HU-004.
- `categoria` e `origemRecurso` só aceitam os códigos das listas, garantido por restrição no banco.
- Toda saída com `categoria` igual a `SANGRIA` tem `origemRecurso` igual a `GAVETA`, garantido por restrição no banco, além da validação da aplicação.
- O valor é maior que zero e não passa de 99999.99, garantido pela restrição que a HU-003 criou e que vale para os dois tipos.
- Uma saída só é gravada em dia com estado `EM_ANDAMENTO`. O estado do dia é verificado na mesma transação da gravação, com a linha do dia bloqueada.
- `registradoEm`, `valor`, `categoria`, `origemRecurso` e `origem` não mudam depois da gravação por esta história. O estorno é da HU-007 e não altera esses campos.
- Não existe exclusão física de saída. Corrigir um erro é estornar, na HU-007.
- Não há limite de saldo: a saída com `origemRecurso` igual a `GAVETA` é gravada mesmo que o dinheiro em gaveta fique negativo.
- Dados já gravados: nenhum lançamento do tipo `SAIDA` existe antes desta entrega, então a migration não completa dados.

## Relação com os totais do dia

Os totais são calculados a partir dos lançamentos gravados, conforme o Artigo VIII, e pertencem à HU-006. Esta história garante os dados de que eles dependem. Depois da HU-007, as fórmulas abaixo deixam de somar as saídas estornadas.

- Despesas: soma de `valor` das saídas cuja `categoria` não é `SANGRIA`.
- Total de sangrias: soma de `valor` das saídas cuja `categoria` é `SANGRIA`.
- Dinheiro em gaveta: soma das vendas com `formaPagamento` igual a `DINHEIRO`, menos as saídas cuja `origemRecurso` é `GAVETA`. As sangrias entram nesta subtração, porque a sangria sempre sai da gaveta.
- Resultado: total de entradas menos as despesas. A sangria não entra no resultado.

Exemplo: dia com R$ 200,00 de venda em dinheiro, uma saída de R$ 60,00 de Pagamento de Motoboy por Conta/PIX, uma de R$ 30,00 de Compra de Insumos pela gaveta e uma sangria de R$ 100,00. Despesas somam R$ 90,00, sangrias somam R$ 100,00, o resultado é R$ 200,00 menos R$ 90,00, que dá R$ 110,00, e o dinheiro em gaveta é R$ 200,00 menos R$ 30,00 menos R$ 100,00, que dá R$ 70,00.

Esta história garante que cada saída tem exatamente uma categoria e uma origem do recurso sem ambiguidade, que despesa e sangria formam dois grupos disjuntos que cobrem todas as saídas, e que a sangria sempre reduz o dinheiro em gaveta.

## Campos derivados expostos pelo contrato

- `estornado`: indicador de que a saída foi estornada, derivado da coluna `estornado_em` (nula quando não estornada). A coluna e o estorno são entregues pela HU-007, especificada em `specs/007-listar-e-estornar-movimentacoes` (migration V8). Não aparece na resposta desta história; a HU-007 o acrescenta, com `estornadoEm`, ao `LancamentoDTO`, e a resposta de registro passa a trazê-lo como `false`.
- `valor`: devolvido como texto decimal com duas casas, como `"60.00"`, igual ao tratamento dos valores financeiros do contrato da HU-003.

## Relação entre as entidades

```text
Dia de caixa (1) ---- (0..N) Lançamento (tipo SAIDA) ---- categoria, origemRecurso
```

Uma saída pertence a um único dia. Um dia tem zero ou muitas saídas.

## Estados

A saída não tem estados nesta história. Ela é gravada de uma vez, completa e sem alteração. O estado de estornada chega com a HU-007, que entrega a coluna `estornado_em`.
