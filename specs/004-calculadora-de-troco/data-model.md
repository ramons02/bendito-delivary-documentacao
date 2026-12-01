# Modelo de Dados: Calculadora de troco

Fase 1 do plano. Descreve os campos que esta história acrescenta ao lançamento do tipo venda, sem detalhes de implementação de banco. O dia de caixa é descrito na HU-001 e na HU-002, e a venda na HU-003.

## Campos acrescentados ao lançamento

A tabela `lancamento` nasce na HU-001 e recebe os campos da venda na HU-003. Esta história acrescenta dois campos ao `LancamentoModel`, em `business/lancamento`, que estende `BaseModel` do `core/`.

| Campo | Descrição | Regra |
|---|---|---|
| `valorRecebido` | Quanto o cliente entregou em dinheiro | Decimal com duas casas. Obrigatório quando a forma de pagamento é `DINHEIRO`, nulo nas demais formas e nas saídas. No máximo 99999.99 e não menor que `valor` |
| `troco` | Troco devolvido ao cliente | Decimal com duas casas. Calculado pelo servidor como `valorRecebido - valor`. Preenchido quando a forma é `DINHEIRO`, nulo nas demais. Zero quando o valor recebido é igual ao valor |

Os campos da HU-003 (`id`, `diaId`, `tipo`, `valor`, `canal`, `formaPagamento`, `descricao`, `origem`, `registradoEm`, `criadoEm`, `ativo`) não mudam.

Regras de integridade:

- Toda venda com `formaPagamento` igual a `DINHEIRO` tem `valorRecebido` e `troco` preenchidos, com `valorRecebido` maior ou igual a `valor` e `troco` igual a `valorRecebido - valor`, garantido por restrição no banco, além da validação da aplicação.
- Toda venda com outra forma de pagamento, e toda saída, tem `valorRecebido` e `troco` nulos, garantido por restrição no banco.
- `valorRecebido` não passa de 99999.99, garantido por restrição no banco.
- O troco é sempre calculado no servidor em decimal exato. Nunca é recebido da tela.
- `valorRecebido` e `troco` não mudam depois da gravação por esta história. O estorno é da HU-007 e não altera esses campos.
- Dados já gravados: as vendas em dinheiro da HU-003 anteriores a esta entrega recebem `valorRecebido` igual a `valor` e `troco` igual a zero na migration, para respeitar a restrição sem inventar troco.

## Relação com os totais do dia

O valor recebido e o troco não entram em nenhum total, conforme o Artigo VIII.

- Dinheiro em gaveta: soma de `valor` das vendas em `DINHEIRO`, menos as saídas cuja origem é a gaveta. Nunca soma `valorRecebido` nem `troco`.
- Total de entradas e recebimentos digitais: não mudam.

Exemplo: venda de R$ 32,50 paga com R$ 50,00. Entram R$ 32,50 no dinheiro em gaveta. O troco gravado é R$ 17,50, que já foi devolvido ao cliente.

## Campos derivados expostos pelo contrato

- `valorRecebido` e `troco`: devolvidos como texto decimal com duas casas, como `"50.00"` e `"17.50"`, igual ao tratamento dos valores financeiros da HU-002 e da HU-003. Nulos fora de `DINHEIRO`.

## Relação entre as entidades

```text
Dia de caixa (1) ---- (0..N) Lançamento (tipo VENDA, forma DINHEIRO) ---- valorRecebido, troco
```

## Estados

Não há estados novos. A venda é gravada de uma vez, completa e sem alteração.
