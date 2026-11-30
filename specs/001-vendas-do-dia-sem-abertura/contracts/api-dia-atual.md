# Contrato de API: Dia em andamento (dia atual)

Contrato da interface entre o front-end e o back-end para a leitura do dia em andamento. O caminho completo depende do prefixo da API, mostrado aqui como `/api`.

## Ler o dia atual

`GET /api/v1/dias/atual`

Comportamento: devolve o dia em andamento. Se ainda não existir um dia em andamento, cria um no momento da chamada, com a data e o horário locais do restaurante, e devolve o dia criado. A chamada é idempotente: chamadas repetidas devolvem o mesmo dia, sem criar outro.

Requer autenticação de administrador. Sem sessão válida, responde `401`. A autenticação é entregue pela HU-013 (login do administrador); até lá, a proteção da rota fica registrada como dependência externa desta história.

### Resposta de sucesso

Código `200`.

```json
{
  "id": 17,
  "dataInicio": "2026-11-30",
  "horaInicio": "08:15:00",
  "estado": "EM_ANDAMENTO",
  "iniciadoEmDataAnterior": false,
  "totalLancamentos": 0
}
```

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | número inteiro | Identificador do dia (`Long`, gerado pelo banco), enviado como número no JSON |
| `dataInicio` | data no formato `AAAA-MM-DD` | Data em que o dia foi criado |
| `horaInicio` | hora no formato `HH:MM:SS` | Horário em que o dia foi criado |
| `estado` | texto | `EM_ANDAMENTO` nesta história |
| `iniciadoEmDataAnterior` | booleano | Verdadeiro quando `dataInicio` é anterior à data de hoje |
| `totalLancamentos` | inteiro | Quantidade de lançamentos do dia, calculada a partir dos lançamentos existentes e não armazenada, usada para o estado vazio |

### Respostas de erro

| Código | Situação |
|---|---|
| `401` | Sem sessão de administrador válida |
| `500` | Falha inesperada ao ler ou criar o dia |

Esta rota não recebe o id do dia, por isso não tem `404`. Nas rotas das outras histórias que recebem o id do dia (caminho de rota ou corpo), o id viaja como texto decimal e é interpretado pelo serviço. Dia inexistente ou id de formato inválido responde `404` com o código `DIA_NAO_ENCONTRADO` e a mensagem fixa "Dia não encontrado.", lançada como `EntidadeNaoEncontradaException` a partir de uma constante única no back-end, para um valor inválido não cair no erro genérico `500`.

## Contrato do front-end

O serviço de API do front-end expõe uma função única de leitura do dia atual, que devolve o mesmo objeto da resposta acima. A tela do dia usa essa função no carregamento e trata `iniciadoEmDataAnterior` para exibir o aviso, sem nunca bloquear os formulários de venda e de saída por causa do aviso.

O título do topo é montado a partir de `dataInicio` e `horaInicio`. Quando `dataInicio` é a data de hoje, a tela indica vendas de hoje. Quando é anterior, mostra a data real de início junto do aviso.
