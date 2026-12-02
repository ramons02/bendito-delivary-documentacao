# Modelo de Dados: Registrar venda

Fase 1 do plano. Descreve as entidades necessárias para registrar uma venda, sem detalhes de implementação de banco. O dia de caixa é descrito na HU-001 e na HU-002. A saída é descrita na HU-005.

## Lançamento do tipo venda

A venda é um lançamento. A tabela de lançamentos nasce na HU-001, com `id`, `diaId`, `tipo`, `valor` e `registradoEm`. Esta história acrescenta os campos específicos da venda. `LancamentoModel`, em `business/lancamento`, estende `BaseModel` do `core/`, que traz `id` (Long) e `dataHoraCriacao`.

| Campo | Descrição | Regra |
|---|---|---|
| `id` | Identificador do lançamento | `Long`, `BIGSERIAL`, único, gerado na gravação. Vem do `BaseModel` |
| `diaId` | Dia ao qual a venda pertence | `Long`, obrigatório, aponta para um dia existente e em andamento no momento da gravação |
| `tipo` | Natureza do lançamento | `VENDA` nesta história. `SAIDA` entra pela HU-005 |
| `valor` | Valor da venda | Obrigatório, decimal com duas casas, maior que zero e no máximo 99999.99 |
| `canal` | Canal de venda | Obrigatório quando o tipo é `VENDA`. Um dos cinco códigos fixos |
| `formaPagamento` | Forma de pagamento | Obrigatória quando o tipo é `VENDA`. Um dos seis códigos fixos |
| `descricao` | Descrição ou identificação do pedido | Opcional, no máximo 80 caracteres, sem espaços nas pontas. Vazia vale como ausente |
| `origem` | De onde veio o lançamento | `MANUAL` nesta história. A HU-015 acrescenta `PEDIDO`. Padrão `MANUAL` |
| `registradoEm` | Data e hora do registro | Obrigatório, gravado pelo servidor no fuso do restaurante, nunca recebido da tela |
| `criadoEm` | Data e hora de criação da linha | É o `data_hora_criacao` do `BaseModel`, gravado pelo servidor |
| `ativo` | Indicador de linha ativa | Sempre verdadeiro. Não há exclusão lógica, e nenhum lançamento é removido |

Códigos de canal:

| Código | Nome mostrado |
|---|---|
| `WHATSAPP_BALCAO` | WhatsApp/Balcão |
| `TELEFONE` | Telefone |
| `IFOOD` | iFood |
| `APP_PROPRIO` | App Próprio |
| `RAPPI_OUTROS` | Rappi/Outros |

Códigos de forma de pagamento:

| Código | Nome mostrado | Entra em |
|---|---|---|
| `DINHEIRO` | Dinheiro | Dinheiro em gaveta |
| `PIX` | PIX | Recebimentos digitais |
| `CARTAO_CREDITO` | Cartão de Crédito | Recebimentos digitais |
| `CARTAO_DEBITO` | Cartão de Débito | Recebimentos digitais |
| `VOUCHER_VR` | Voucher/VR | Recebimentos digitais |
| `PAGO_ONLINE_APP` | Pago Online no App | Recebimentos digitais |

Regras de integridade:

- Todo lançamento do tipo `VENDA` tem `canal` e `formaPagamento` preenchidos, garantido por restrição no banco. Os lançamentos do tipo `SAIDA` não usam esses campos.
- O valor é maior que zero e não passa de 99999.99, garantido por restrição no banco, além da validação da aplicação.
- `canal` e `formaPagamento` só aceitam os códigos da lista, garantido por restrição no banco.
- Uma venda só é gravada em dia com estado `EM_ANDAMENTO`. O estado do dia é verificado na mesma transação da gravação, com a linha do dia bloqueada.
- `registradoEm`, `valor`, `canal`, `formaPagamento` e `origem` não mudam depois da gravação por esta história. O estorno é da HU-007 e não altera esses campos.
- Não existe exclusão física de venda. Corrigir um erro é estornar, na HU-007.
- Esta história não guarda valor recebido nem troco. A HU-004 acrescenta `valorRecebido` e `troco` ao lançamento do tipo venda em dinheiro, pela migration V5, sem mudar os campos daqui.

## Relação com os totais do dia

Os totais são calculados a partir das vendas gravadas, conforme o Artigo VIII, e pertencem à HU-006.

- Dinheiro em gaveta: soma das vendas com `formaPagamento` igual a `DINHEIRO`, menos as saídas cuja origem é a gaveta.
- Recebimentos digitais: soma das vendas com forma de pagamento `PIX`, `CARTAO_CREDITO`, `CARTAO_DEBITO`, `VOUCHER_VR` ou `PAGO_ONLINE_APP`.
- Total de entradas: soma de todas as vendas.

Esta história garante que cada venda guarda a forma de pagamento sem ambiguidade, e que `DINHEIRO` e as demais formas formam dois grupos disjuntos que cobrem todas as vendas.

## Campos derivados expostos pelo contrato

- `estornado`: indicador de que a venda foi estornada, derivado da coluna `estornado_em` (nula quando não estornado). A coluna e o estorno são entregues pela HU-007, especificada em `specs/007-listar-e-estornar-movimentacoes` (migration V8), e esta história depende dela para esse campo. Não aparece na resposta desta história; a HU-007 o acrescenta, com `estornadoEm`, ao `LancamentoDTO`, e a resposta de registro passa a trazê-lo como `false`. Antes da HU-007 nenhuma venda está estornada.
- `valor`: devolvido como texto decimal com duas casas, como `"32.50"`, igual ao tratamento dos valores financeiros do contrato da HU-002.

## Relação entre as entidades

```text
Dia de caixa (1) ---- (0..N) Lançamento (tipo VENDA)
```

Uma venda pertence a um único dia. Um dia tem zero ou muitas vendas.

## Estados

A venda não tem estados nesta história. Ela é gravada de uma vez, completa e sem alteração. O estado de estornada chega com a HU-007, que entrega a coluna `estornado_em`.
