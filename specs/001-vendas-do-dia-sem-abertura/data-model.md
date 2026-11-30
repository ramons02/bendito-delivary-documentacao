# Modelo de Dados: Vendas do dia sem abertura de caixa

Fase 1 do plano. Descreve as entidades necessárias para esta funcionalidade, sem detalhes de implementação de banco. Os campos de venda e de saída são detalhados pelas histórias próprias, HU-003 e HU-005.

## Dia de caixa (dia em andamento)

Representa o período operacional do caixa. Enquanto está aberto, é chamado de dia em andamento. Existe no máximo um dia em andamento por vez.

| Campo | Descrição | Regra |
|---|---|---|
| `id` | Identificador do dia | Único, gerado na criação |
| `dataInicio` | Data em que o dia foi criado | Obrigatória, registrada uma única vez na criação |
| `horaInicio` | Horário em que o dia foi criado | Obrigatório, registrado uma única vez na criação |
| `estado` | Situação do dia | Valores possíveis: `EM_ANDAMENTO` e `ENCERRADO`. Nesta história só se cria e se lê o `EM_ANDAMENTO` |
| `criadoEm` | Momento técnico do registro | Obrigatório |

Regras de integridade:

- Só pode existir um dia com `estado` igual a `EM_ANDAMENTO`. O encerramento, que leva o dia para `ENCERRADO`, pertence às histórias HU-002 e HU-008.
- `dataInicio` e `horaInicio` não mudam depois da criação.
- O dia em andamento é criado no primeiro acesso quando ainda não existir um dia em andamento.

## Lançamento

Representa uma venda ou uma saída que pertence a um dia de caixa. Esta história garante que o dia receba e preserve os lançamentos. A criação detalhada de cada tipo pertence a outras histórias.

| Campo | Descrição | Regra |
|---|---|---|
| `id` | Identificador do lançamento | Único |
| `diaId` | Dia ao qual o lançamento pertence | Obrigatório, aponta para um dia existente |
| `tipo` | Natureza do lançamento | `VENDA` ou `SAIDA`. Os demais atributos de cada tipo são definidos em HU-003 e HU-005 |
| `valor` | Valor do lançamento | Obrigatório, tratado pelas histórias de venda e de saída |
| `registradoEm` | Data e hora do registro | Obrigatório |

Regras de integridade:

- Todo lançamento pertence a exatamente um dia.
- Os lançamentos de um dia permanecem associados a ele depois de fechar e reabrir o sistema.
- O dia em andamento pode existir sem nenhum lançamento.

## Campos derivados expostos pelo contrato

- `totalLancamentos`: quantidade de lançamentos do dia, calculada a partir dos lançamentos existentes e devolvida no contrato do dia atual. Não é armazenada nem editável.

## Relação entre as entidades

```text
Dia de caixa (1) ---- (0..N) Lançamento
```

Um dia tem zero ou muitos lançamentos. Cada lançamento pertence a um único dia. Nesta história não há cálculo de totais nem listagem detalhada, que são tratados em HU-006 e HU-007; aqui só se garante o estado vazio e a associação.

## Estados do dia

```text
(inexistente) --primeiro acesso--> EM_ANDAMENTO --fechamento (HU-002/HU-008)--> ENCERRADO
```

Esta história cobre apenas a criação e a permanência em `EM_ANDAMENTO`. A transição para `ENCERRADO` fica fora do escopo.
