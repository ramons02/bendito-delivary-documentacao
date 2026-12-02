# Modelo de Dados: Novo dia após o fechamento

Fase 1 do plano. Descreve as entidades necessárias para a transição do dia, sem detalhes de implementação de banco. Os campos financeiros do fechamento, como troco inicial, valor esperado, valor contado e quebra, pertencem à HU-008.

## Dia de caixa

Representa o período operacional do caixa. Existe no máximo um dia em andamento por vez. Depois do encerramento, o dia permanece armazenado, em estado encerrado, e não muda mais.

| Campo | Descrição | Regra |
|---|---|---|
| `id` | Identificador do dia | `Long` (`BIGSERIAL`), único, gerado na criação; no JSON é número, por exemplo `17`. Chega do cliente como texto decimal e é interpretado pelo serviço |
| `dataInicio` | Data em que o dia começou | Obrigatória, registrada uma única vez na criação |
| `horaInicio` | Horário em que o dia começou | Obrigatório, registrado uma única vez na criação |
| `estado` | Situação do dia | `EM_ANDAMENTO` ou `ENCERRADO` |
| `encerradoEm` | Momento em que o dia foi encerrado | Obrigatório quando o estado é `ENCERRADO`; nulo quando o estado é `EM_ANDAMENTO` |
| `criadoEm` | Momento técnico do registro | Obrigatório; é o `data_hora_criacao` do `BaseModel` |
| `ativo` | Campo do `BaseModel` | Sempre verdadeiro; nenhum dia é removido, então a exclusão lógica não é usada |

O `DiaModel` estende o `BaseModel` do `core/` (`id` `Long` e `dataHoraCriacao`).

Regras de integridade:

- Só pode existir um dia com `estado` igual a `EM_ANDAMENTO`. A garantia é feita no banco por uma restrição de unicidade parcial.
- Um dia com `estado` igual a `ENCERRADO` precisa ter `encerradoEm` preenchido. Um dia em andamento precisa ter `encerradoEm` nulo.
- `dataInicio`, `horaInicio` e `criadoEm` não mudam depois da criação, nem no encerramento.
- O novo dia é criado na mesma transação que encerra o dia anterior. Fechar e abrir são uma operação só.
- O novo dia recebe `dataInicio` e `horaInicio` iguais ao momento local do restaurante em que o fechamento foi concluído.
- O dia encerrado não é editável e não aceita lançamentos.
- O dia sem nenhuma movimentação registrada não pode ser fechado, conforme a constituição e a HU-008. A movimentação estornada conta como registrada, porque continua visível na listagem.
- O fechamento informa o `id` do dia exibido, como texto decimal. Ordem das verificações: campo informado (`DIA_ID_OBRIGATORIO`), existência do dia (`DIA_NAO_ENCONTRADO`, `404`, mensagem fixa `Dia não encontrado.`, inclusive para formato inválido), se é o dia em andamento (`DIA_JA_ENCERRADO`) e dia sem movimentações (`DIA_SEM_MOVIMENTACOES`). A HU-008 acrescenta os campos da conferência logo depois do `diaId` e grava no dia encerrado o troco, o esperado, o contado e a diferença (`specs/008-fechar-caixa-do-dia/data-model.md`).

## Lançamento

Representa uma venda ou uma saída que pertence a um dia de caixa. Os atributos de cada tipo são definidos na HU-003 e na HU-005. Esta história trata apenas da regra de que um lançamento não pode ser associado a um dia encerrado.

| Campo | Descrição | Regra |
|---|---|---|
| `id` | Identificador do lançamento | `Long` (`BIGSERIAL`), único; no JSON é número |
| `diaId` | Dia ao qual o lançamento pertence | `Long`, obrigatório, aponta para um dia existente e em andamento no momento da gravação. Dia inexistente ou id inválido é `404` `DIA_NAO_ENCONTRADO` |
| `tipo` | Natureza do lançamento | `VENDA` ou `SAIDA` |
| `valor` | Valor do lançamento | Obrigatório, tratado pelas histórias de venda e de saída |
| `registradoEm` | Data e hora do registro | Obrigatório; é o `data_hora_criacao` do `BaseModel` |
| `ativo` | Campo do `BaseModel` | Sempre verdadeiro; nenhum lançamento é removido |
| `estornadoEm` | Momento do estorno | Nulo quando não estornado. Coluna entregue pela HU-007, especificada em `specs/007-listar-e-estornar-movimentacoes` (migration V8); dependência explícita desta história |

O `LancamentoModel` estende o `BaseModel` do `core/` e vive em `business/lancamento`, no padrão do módulo `cardapio`. A migration V2 cria as tabelas `dia` e `lancamento` (HU-001), a V3 adiciona `encerrado_em` (esta história) e a V4 traz os campos de venda (HU-003).

Regras de integridade:

- Todo lançamento pertence a exatamente um dia.
- Nenhum lançamento novo pode ser gravado em um dia com estado `ENCERRADO`.
- Nenhum lançamento de um dia `ENCERRADO` pode ser estornado ou cancelado, porque isso mudaria os valores do fechamento.
- A gravação valida o estado do dia na mesma transação, para não deixar uma janela entre a validação e a inserção.
- Os lançamentos existentes de um dia encerrado permanecem associados a ele e não mudam.

## Histórico

O histórico não é uma entidade armazenada à parte. É a leitura dos dias com estado `ENCERRADO`, com seus valores e a quantidade de lançamentos, disponível imediatamente depois do fechamento. As movimentações de cada dia são consultadas no detalhe da HU-010.

Regras:

- A lista do histórico é ordenada pelo momento do encerramento, do mais recente para o mais antigo.
- Os valores apresentados são os do dia encerrado, iguais aos do momento do fechamento, e a lista não traz as movimentações, que são do detalhe da HU-010.
- Cada item do histórico traz a quantidade de lançamentos e os valores de total de entradas, total de despesas, total de sangrias e resultado, calculados pelas regras do Artigo VIII.
- A quantidade de lançamentos conta todos, inclusive os estornados. Os totais excluem os lançamentos estornados quando a coluna `estornado_em` da HU-007 existir; antes disso nenhum lançamento está estornado.
- Um dia encerrado não pode ser reaberto, alterado, estornado, cancelado nem excluído.
- A listagem completa, com filtros de período, e a consulta detalhada pertencem à HU-009 e à HU-010.

## Campos derivados expostos pelo contrato

- `totalLancamentos`: quantidade de lançamentos do novo dia, calculada a partir dos lançamentos existentes e devolvida no contrato do dia atual. No novo dia, o valor é zero.
- `iniciadoEmDataAnterior`: continua sendo calculado pela HU-001, comparando `dataInicio` com a data local de hoje no fuso do restaurante. Um novo dia criado perto da meia-noite pode passar a ter esse indicador verdadeiro depois da meia-noite, sem bloquear lançamentos.

## Relação entre as entidades

```text
Dia de caixa (1) ---- (0..N) Lançamento
```

Um dia tem zero ou muitos lançamentos. Cada lançamento pertence a um único dia. Um dia em andamento pode existir sem lançamento, mas não pode ser encerrado nessa condição.

## Estados do dia

```text
(EM_ANDAMENTO) --fechamento (HU-002)--> (ENCERRADO)
                                         |
                                         +--> novo (EM_ANDAMENTO) criado na mesma transação
```

O dia encerrado permanece em `ENCERRADO` para sempre e alimenta o histórico. O novo dia nasce `EM_ANDAMENTO`, vazio e com os totais zerados. Não existe caminho de volta de `ENCERRADO` para `EM_ANDAMENTO`.
