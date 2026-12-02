# Contrato de API: Calculadora de troco

Extensão do contrato [api-registrar-venda.md](../../003-registrar-venda/contracts/api-registrar-venda.md) da HU-003, compatível quanto aos campos e à rota, com duas mudanças de comportamento: `valorRecebido` passa a ser obrigatório em `DINHEIRO` e passa a ser recusado nas demais formas. A rota, o método, a autenticação, o formato de sucesso e o formato de erro são os mesmos. Aqui constam só o campo novo, os campos novos da resposta, as recusas novas e a ordem de verificação atualizada. O caminho completo depende do prefixo da API, mostrado aqui como `/api`.

## Registrar uma venda em dinheiro

`POST /api/v1/dias/{diaId}/lancamentos`

Sem mudança de rota. O servidor valida os campos, trava o dia, confere que é o dia em andamento, calcula o troco e grava, tudo na mesma transação, como na HU-003.

### Corpo da requisição

```json
{
  "tipo": "VENDA",
  "valor": "32.50",
  "canal": "WHATSAPP_BALCAO",
  "formaPagamento": "DINHEIRO",
  "valorRecebido": "50.00",
  "descricao": "Marmita grande"
}
```

| Campo | Tipo | Obrigatório | Regra |
|---|---|---|---|
| `valorRecebido` | texto decimal | sim quando `formaPagamento` é `DINHEIRO`, e proibido nas outras formas | Mesmo formato do `valor`: sinal de menos opcional, dígitos, e ponto com dígitos opcionais, com os espaços das pontas removidos, sem notação científica nem sinal de mais. No máximo duas casas decimais, no máximo `99999.99` e não menor que `valor` |

Campo nulo, ausente, vazio ou só com espaços vale como ausente, como a `descricao` da HU-003. Os demais campos seguem a HU-003. A tela não envia o troco, que o servidor calcula. Campos desconhecidos, inclusive `troco`, são ignorados, exceto `categoria` e `origemRecurso`, que a HU-005 passa a recusar na venda.

Compatibilidade: quem envia venda sem `valorRecebido` continua aceito nas formas de pagamento que não são dinheiro. Para `DINHEIRO`, o campo passa a ser exigido, e uma venda em dinheiro sem ele deixa de ser aceita. A outra mudança de comportamento em relação à HU-003 é a recusa de `valorRecebido` nas demais formas, que na HU-003 seria ignorado como campo desconhecido.

### Resposta de sucesso

Código `201`. O corpo é a venda gravada, direto, com os campos da HU-003 mais `valorRecebido` e `troco`.

```json
{
  "id": 4821,
  "diaId": 17,
  "tipo": "VENDA",
  "valor": "32.50",
  "canal": "WHATSAPP_BALCAO",
  "formaPagamento": "DINHEIRO",
  "valorRecebido": "50.00",
  "troco": "17.50",
  "descricao": "Marmita grande",
  "origem": "MANUAL",
  "registradoEm": "2026-12-01T12:35:09-03:00"
}
```

| Campo | Tipo | Descrição |
|---|---|---|
| `valorRecebido` | texto decimal ou nulo | Valor entregue pelo cliente, com duas casas. Nulo quando a forma de pagamento não é `DINHEIRO` |
| `troco` | texto decimal ou nulo | `valorRecebido - valor`, calculado pelo servidor, com duas casas. `"0.00"` quando não há troco. Nulo quando a forma de pagamento não é `DINHEIRO` |

Em venda que não é dinheiro, a resposta traz os dois campos como `null`. A HU-005 acrescenta `categoria` e `origemRecurso`, também `null` na venda, sem alterar estes.

### Respostas de erro

Os códigos e os formatos da HU-003 permanecem. A única recusa nova é `CAMPO_INVALIDO` (`400`) para o campo `valorRecebido`, no formato `ErrorResponse` com `[campo] mensagem`, lançada como `FieldValidationException`.

### Ordem das verificações

Os campos são conferidos na ordem `tipo`, `valor`, `canal`, `formaPagamento`, `valorRecebido`, `descricao`. A descrição continua por último. A HU-005 acrescenta `categoria` e `origemRecurso` entre `valorRecebido` e `descricao`, e na saída recusa `valorRecebido` com mensagem própria, `O valor recebido só vale para venda.` Depois dos campos, o servidor confere a existência do dia, depois o estado do dia, e só então calcula o troco e grava. Um corpo inválido responde `400` mesmo que o dia não exista ou já tenha sido encerrado.

O `valorRecebido` só é conferido depois de `valor` e `formaPagamento` serem válidos, porque a regra depende dos dois. Dentro do campo `valorRecebido`, as verificações seguem esta ordem: presença ou proibição conforme a forma de pagamento, formato, casas decimais, teto, menor que o valor da venda.

### Mensagens fixas de `valorRecebido`

| Situação | Mensagem fixa |
|---|---|
| Forma `DINHEIRO` e campo ausente | `[valorRecebido] Informe quanto o cliente entregou, em reais.` |
| Forma diferente de `DINHEIRO` e campo informado | `[valorRecebido] O valor recebido só vale para pagamento em dinheiro.` |
| Formato inválido | `[valorRecebido] Informe um valor recebido válido, em reais.` |
| Mais de duas casas decimais | `[valorRecebido] Use no máximo duas casas decimais.` |
| Acima de 99999.99 | `[valorRecebido] O valor recebido deve ser de no máximo R$ 99.999,99.` |
| Menor que o valor da venda, inclusive zero e negativo | `[valorRecebido] O valor recebido é menor que o valor da venda.` |

As mensagens ficam na constante única `MensagensLancamento`, sem o prefixo entre colchetes, que o `GlobalExceptionHandler` acrescenta. Um teste confere que a constante e este contrato coincidem texto a texto, como na HU-003. A tela identifica o campo pelo texto entre colchetes.

Nenhuma alteração no `core/` é necessária.

## Garantias

- A venda em dinheiro é gravada por inteiro, com valor recebido e troco, ou não é gravada.
- O troco gravado é sempre `valorRecebido - valor`, em decimal exato, calculado pelo servidor.
- Nenhuma venda em dinheiro é gravada com valor recebido menor que o valor.
- Nenhuma venda fora de dinheiro é gravada com valor recebido ou troco.
- O valor recebido e o troco não entram em nenhum total. Só o valor da venda conta.
- A rota continua sem alteração nem exclusão de venda.

## Dependências

- HU-003: entrega a rota, a guarda de dia e as validações que esta história estende.
- HU-007: lê `valorRecebido` e `troco` na listagem das vendas em dinheiro.
- HU-016: lê `valorRecebido` e `troco` no cupom do pedido.
- HU-015: reaproveita por dentro do back-end a mesma regra de valor recebido e troco para o pedido em dinheiro, sem usar esta rota.

## Contrato do front-end

- `lancamentoService.registrarVenda(diaId, dados)` passa a enviar `valorRecebido`, convertido para texto com ponto, somente quando a forma de pagamento é `DINHEIRO`.
- Uma função pura `calcularTroco(valor, valorRecebido)`, em centavos inteiros, devolve o troco, o quanto falta ou a ausência de cálculo. A tela a usa só como prévia. O troco que vale é o do servidor.
- `BlocoTroco` mostra o campo de valor recebido, os atalhos (valor exato, R$ 10, R$ 20, R$ 50, R$ 100 e R$ 200) e o resultado em destaque: o troco a devolver, `Sem troco para devolver.` quando é zero, quanto falta quando é insuficiente, e a orientação de informar os dois valores quando falta algum.
- Ao trocar a forma de pagamento para outra que não `DINHEIRO`, a tela esconde o bloco e descarta o valor recebido.
- Em caso de `400` com `[valorRecebido]`, a tela mostra a mensagem junto do campo e mantém o que foi digitado.
- Em caso de `422` de dia encerrado, valem as regras da HU-003, e o valor recebido digitado continua no formulário.
