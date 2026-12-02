# Modelo de Dados: Fechar o caixa do dia com conferência cega

Fase 1 do plano. Descreve o que esta história acrescenta ao dia de caixa da HU-001 e da HU-002 e a conferência, que não é armazenada.

## Dia de caixa (campos novos)

A migration `V9__adiciona_conferencia_de_fechamento_em_dia.sql` acrescenta quatro colunas à tabela `dia`, todas `NUMERIC(14,2)` e nulas no dia em andamento.

| Campo | Coluna | Descrição | Regra |
|---|---|---|---|
| `trocoInicial` | `troco_inicial` | Troco que já estava na gaveta antes das vendas | Gravado no encerramento. Zero quando não foi informado. Entre `0.00` e `999999.99` |
| `valorEsperado` | `valor_esperado` | Valor esperado em gaveta no fechamento | Gravado no encerramento: dinheiro em gaveta do dia mais `trocoInicial`. Pode ser negativo |
| `valorContado` | `valor_contado` | Valor contado na gaveta | Gravado no encerramento. Entre `0.00` e `999999.99` |
| `diferenca` | `diferenca` | Quebra de caixa | Gravada no encerramento: `valorContado` menos `valorEsperado`. Positiva é sobra, negativa é falta, zero é exato |

A situação (`SOBRA`, `FALTA` ou `EXATO`) é derivada do sinal de `diferenca` e não é gravada.

Regras de integridade:

- Um dia com `estado` igual a `EM_ANDAMENTO` tem os quatro campos nulos, garantido por restrição `CHECK` no banco.
- Um dia encerrado por esta história tem os quatro campos preenchidos, gravados na mesma transação que o encerra (HU-002).
- Um dia encerrado antes da V9, que só existe se a HU-002 chegar a um ambiente antes desta história, fica com os quatro campos nulos ("Decidido (confirmado pelo responsável em 01/12/2026)" na spec). Por isso a restrição não obriga os campos no estado `ENCERRADO`.
- `diferenca` é sempre igual a `valor_contado - valor_esperado`, garantido por restrição `CHECK` quando os dois estão preenchidos.
- Os quatro campos nunca mudam depois do encerramento (HU-002).

## Conferência (não armazenada)

A conferência é o cálculo feito pelo servidor para um valor contado e um troco informados. É devolvida pela rota de conferência e recalculada no encerramento.

| Campo | Descrição | Regra |
|---|---|---|
| `diaId` | Dia conferido | `Long`, o dia em andamento exibido na tela |
| `trocoInicial` | Troco considerado | O troco informado, ou `0.00` quando não foi informado |
| `valorEsperado` | Esperado em gaveta | `dinheiroEmGaveta` do dia mais `trocoInicial` |
| `valorContado` | Contado em gaveta | O valor informado |
| `diferenca` | Quebra | `valorContado - valorEsperado` |
| `situacao` | Sobra, falta ou exato | `SOBRA` se `diferenca > 0`, `FALTA` se `diferenca < 0`, `EXATO` se `diferenca = 0` |

O `dinheiroEmGaveta` é `vendasEmDinheiro - saidasDaGaveta`, lido pela consulta do resumo da HU-006 (`IResumoDiaRepository`), que não lê valor recebido nem troco da venda e, depois da HU-007, exclui as movimentações estornadas.

Exemplo: no dia do exemplo da HU-006, com `dinheiroEmGaveta` `55.00`, troco informado `20.00` e contado `80.00`, o esperado é `75.00`, a diferença é `5.00` e a situação é `SOBRA`. Com contado `70.00`, a diferença é `-5.00` e a situação é `FALTA`. Com contado `75.00`, a diferença é `0.00` e a situação é `EXATO`.

## Entrada da conferência e do encerramento

| Campo | Tipo | Conferência | Encerramento | Regra |
|---|---|---|---|---|
| `diaId` | texto decimal | obrigatório | obrigatório | Regra da HU-002 |
| `valorContado` | texto decimal | obrigatório | obrigatório | Formato da HU-003, até duas casas, não negativo, no máximo `999999.99` |
| `trocoInicial` | texto decimal | opcional | opcional | Ausente, nulo ou só espaços vale `0.00`. Se informado: formato da HU-003, até duas casas, não negativo, no máximo `999999.99` |
| `valorEsperado` | texto decimal | ignorado | obrigatório | O esperado mostrado na conferência. Formato da HU-003 com até duas casas; pode ser negativo |

Normalização: o servidor apara os espaços das pontas de cada valor antes de validar, trata o troco vazio ou só com espaços como ausente e só então interpreta os valores como decimais. A tela converte a vírgula em ponto antes de enviar, com a mesma conversão da HU-003.

## Estados do dia

```text
(EM_ANDAMENTO, sem conferência) --conferir (só leitura)--> (EM_ANDAMENTO, sem conferência)
(EM_ANDAMENTO, sem conferência) --encerrar com os valores (HU-002 + esta)--> (ENCERRADO, com os quatro valores)
                                                                             + novo (EM_ANDAMENTO) vazio
```

Cancelar e recontar não chegam ao servidor. Não existe caminho de volta de `ENCERRADO`.
