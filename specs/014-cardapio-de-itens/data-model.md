# Modelo de dados: Cardápio de itens

## Tabela `item_cardapio` (V1, existente)

| Coluna | Tipo | Regra |
|---|---|---|
| `id` | `BIGSERIAL` | Chave primária |
| `nome` | `VARCHAR(60)` | Obrigatório. Único sem diferenciar maiúsculas de minúsculas, pelo índice `unique_item_cardapio_nome` sobre `lower(nome)` |
| `preco` | `NUMERIC(10, 2)` | Obrigatório, `CHECK (preco > 0)` |
| `data_hora_criacao` | `TIMESTAMP` | Momento do cadastro |
| `ativo` | `BOOLEAN` | `true` no cadastro. Nunca há `DELETE` |

## Migration V12 (nova)

`V12__restringe_item_cardapio.sql`:

```sql
ALTER TABLE item_cardapio
    ADD CONSTRAINT item_cardapio_preco_teto CHECK (preco <= 99999.99),
    ADD CONSTRAINT item_cardapio_nome_aparado CHECK (nome = btrim(nome) AND nome <> '');
```

Nenhuma coluna nova. O índice único e o `CHECK (preco > 0)` da V1 continuam.

## Classes do módulo `business/cardapio`

| Classe | Situação | Conteúdo |
|---|---|---|
| `ItemCardapioModel` | sem mudança | `id`, `nome`, `preco` (`BigDecimal`), `ativo`, `dataHoraCriacao` |
| `ItemCardapioEntrada` | nova | `record` com `nome` e `preco`, ambos `String`, como chegam no corpo |
| `ItemCardapioDTO` | alterada | `id` (`Long`), `nome`, `preco` (`String` com duas casas, como `28.00`), `ativo` |
| `ItemCardapioMapper` | alterada | `toDto` formata o preço com `setScale(2).toPlainString()`; `paraModel(entrada)` converte a entrada já validada |
| `MensagensCardapio` | nova | as mensagens fixas da tabela abaixo |
| `ItemCardapioNaoEncontradoException` | nova | estende `EntidadeNaoEncontradaException`, `getMessage()` devolve `Item do cardápio não encontrado.` |
| `IItemCardapioValidation` e `ItemCardapioValidation` | alteradas | validam `ItemCardapioEntrada` e lançam `FieldValidationException` |
| `IItemCardapioRepository` e `ItemCardapioRepositoryImpl` | alteradas | ganham `existeNomeIgual(nome, idIgnorado)` e `definirAtivo(id, ativo)`; `atualizar` continua gravando só `nome` e `preco`; a HU-015 acrescenta `listarPorIdsParaPedido(ids)`, com `FOR SHARE` |
| `IItemCardapioService` e `ItemCardapioService` | alteradas | `listar(inativos)`, `buscar(id)`, `criar(entrada)`, `atualizar(id, entrada)`, `inativar(id)` e `reativar(id)`, com `id` e `inativos` em `String` |
| `ItemCardapioController` | alterada | deixa de herdar do `GenericController`, rotas em `/api/v1/itens-cardapio` |

## Regras de validação

Normalização no serviço, antes da validação: `strip()` nas pontas do nome e do preço; texto vazio vira ausente.

| Ordem | Campo | Regra | Mensagem fixa (`MensagensCardapio`) |
|---|---|---|---|
| 1 | `nome` | Ausente ou vazio | `[nome] Informe o nome do item.` |
| 2 | `nome` | Mais de 60 caracteres, contados em pontos de código (`codePointCount`), como a coluna `VARCHAR(60)` conta | `[nome] O nome do item deve ter no máximo 60 caracteres.` |
| 3 | `preco` | Ausente ou fora do formato `-?[0-9]+(\.[0-9]*)?` | `[preco] Informe um preço válido, em reais.` |
| 4 | `preco` | Mais de duas casas decimais | `[preco] Use no máximo duas casas decimais.` |
| 5 | `preco` | Menor ou igual a zero | `[preco] Informe um preço maior que zero.` |
| 6 | `preco` | Acima de `99999.99` | `[preco] O preço deve ser de no máximo R$ 99.999,99.` |
| 7 | item | Na alteração, `id` fora do formato do `IdRotaFormato` ou item inexistente | `Item do cardápio não encontrado.` |
| 8 | `nome` | Igual, sem diferenciar maiúsculas de minúsculas, ao de outro item | `[nome] Já existe um item com esse nome.` |

São sete mensagens de campo e uma de item não encontrado. As mensagens de campo saem pelo `GlobalExceptionHandler` como `[campo] mensagem`; a constante guarda a mensagem sem o prefixo e o campo à parte, e o teste confere o texto devolvido. A recusa do parâmetro `inativos`, `[inativos] Informe true ou false.`, também fica em `MensagensCardapio`, e é a nona mensagem.

## Situação do item

```text
ativo   --inativar--> inativo
inativo --inativar--> inativo
inativo --reativar--> ativo
ativo   --reativar--> ativo
```

Inativar um item inativo e reativar um item ativo não mudam nada e respondem `200`. Não existe transição para exclusão.

## Relação com outras histórias

- HU-015: o pedido grava nome e preço de cada item no registro. A edição e a inativação de um item não tocam nenhuma tabela de pedido.
- HU-023: usa a lista de todos os itens que a aba já leu (`GET /api/v1/itens-cardapio?inativos=true`) e filtra os ativos na tela.
