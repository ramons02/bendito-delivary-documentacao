# Contrato de API: Histórico de dias encerrados

Contrato da interface entre o front-end e o back-end para listar os dias encerrados de um período com os totais. O caminho completo depende do prefixo da API, mostrado aqui como `/api`. A rota é a da HU-002, estendida sem tirar nenhum campo.

A rota exige sessão de administrador. Sem sessão válida, responde `401`. A autenticação é entregue pela HU-013 e fica registrada como dependência externa.

## Listar dias encerrados de um período

`GET /api/v1/dias/encerrados?dataInicial=AAAA-MM-DD&dataFinal=AAAA-MM-DD`

Os dois parâmetros são opcionais, recebidos como texto e interpretados pelo serviço. Sem nenhum, a rota devolve todos os dias encerrados, como na HU-002. Um dia entra quando a data de início dele está entre `dataInicial` e `dataFinal`, as duas incluídas. Só `dataInicial` deixa o período aberto no fim, e só `dataFinal`, aberto no começo. Parâmetro enviado vazio (`dataInicial=`) vale como não informado. Data inicial posterior à final não é erro: a lista vem vazia e os totais zerados. Parâmetros desconhecidos são ignorados.

A lista, `historicoVazio` e `hoje` são lidos na mesma transação somente de leitura com isolamento `REPEATABLE_READ`, então vêm do mesmo instante. Os totais são a soma dos itens devolvidos.

### Resposta de sucesso

Código `200`. Exemplo com `dataInicial=2026-11-29&dataFinal=2026-11-30`:

```json
{
  "hoje": "2026-12-01",
  "historicoVazio": false,
  "totais": {
    "quantidadeDias": 2,
    "totalEntradas": "1452.50",
    "totalDespesas": "215.50",
    "totalSangrias": "50.00",
    "resultado": "1237.00"
  },
  "itens": [
    {
      "id": 17,
      "dataInicio": "2026-11-30",
      "horaInicio": "08:15:00",
      "encerradoEm": "2026-11-30T23:48:12-03:00",
      "totalLancamentos": 12,
      "totalEntradas": "842.50",
      "totalDespesas": "120.00",
      "totalSangrias": "50.00",
      "resultado": "722.50",
      "diferenca": "5.00",
      "situacao": "SOBRA"
    },
    {
      "id": 16,
      "dataInicio": "2026-11-29",
      "horaInicio": "08:02:00",
      "encerradoEm": "2026-11-29T22:10:05-03:00",
      "totalLancamentos": 9,
      "totalEntradas": "610.00",
      "totalDespesas": "95.50",
      "totalSangrias": "0.00",
      "resultado": "514.50",
      "diferenca": "-3.00",
      "situacao": "FALTA"
    }
  ]
}
```

| Campo | Tipo | Descrição |
|---|---|---|
| `hoje` | data `AAAA-MM-DD` | Data de hoje no fuso do restaurante, base dos atalhos |
| `historicoVazio` | booleano | Verdadeiro quando não existe nenhum dia encerrado, independentemente do filtro |
| `totais.quantidadeDias` | inteiro | Quantidade de itens |
| `totais.totalEntradas` | texto decimal | Soma de `totalEntradas` dos itens |
| `totais.totalDespesas` | texto decimal | Soma de `totalDespesas` dos itens |
| `totais.totalSangrias` | texto decimal | Soma de `totalSangrias` dos itens |
| `totais.resultado` | texto decimal | Soma de `resultado` dos itens. Pode ser negativo |
| `itens[].id` | número inteiro (`Long`) | Identificador do dia encerrado |
| `itens[].dataInicio` | data `AAAA-MM-DD` | Data de início do dia |
| `itens[].horaInicio` | hora `HH:MM:SS` | Hora de início do dia |
| `itens[].encerradoEm` | data e hora com fuso | Momento do encerramento, no fuso do restaurante |
| `itens[].totalLancamentos` | inteiro | Lançamentos do dia, inclusive os estornados |
| `itens[].totalEntradas` | texto decimal | Soma das vendas |
| `itens[].totalDespesas` | texto decimal | Soma das saídas que não são sangria |
| `itens[].totalSangrias` | texto decimal | Soma das sangrias |
| `itens[].resultado` | texto decimal | `totalEntradas` menos `totalDespesas`. Pode ser negativo |
| `itens[].diferenca` | texto decimal ou nulo | Valor contado menos valor esperado do fechamento (HU-008). Nulo quando o dia não tem valor contado |
| `itens[].situacao` | texto ou nulo | `SOBRA`, `FALTA` ou `EXATO`, pelo sinal de `diferenca`. Nulo quando `diferenca` é nulo |

Os itens vêm do `encerradoEm` mais recente para o mais antigo, com o maior `id` primeiro no empate. Os valores são texto decimal com duas casas, com o sinal de menos nos negativos, e nunca arredondados. Os totais de cada dia excluem os lançamentos estornados (coluna `estornado_em` da HU-007) e são iguais aos do resumo do dia da HU-006: `totalEntradas`, `totalDespesas`, `totalSangrias` e `resultado` daqui correspondem a `totalEntradas`, `despesas`, `sangrias` e `resultado` de lá.

Histórico sem nenhum dia encerrado:

```json
{
  "hoje": "2026-12-01",
  "historicoVazio": true,
  "totais": { "quantidadeDias": 0, "totalEntradas": "0.00", "totalDespesas": "0.00", "totalSangrias": "0.00", "resultado": "0.00" },
  "itens": []
}
```

### Respostas de erro

| Código | Código de erro | Situação |
|---|---|---|
| `400` | `DATA_INICIAL_INVALIDA` | `dataInicial` informada não é `AAAA-MM-DD` em dígitos ASCII ou não existe no calendário, como `2026-02-30`, `01/12/2026` ou `2026-1-5` |
| `400` | `DATA_FINAL_INVALIDA` | Mesma regra para `dataFinal`, conferida só depois de `dataInicial` |
| `401` | `NAO_AUTENTICADO` | Sem sessão de administrador válida |
| `500` | `ERRO_INTERNO` | Falha inesperada ao ler os dias encerrados |

| Código de erro | Mensagem fixa |
|---|---|
| `DATA_INICIAL_INVALIDA` | Informe a data inicial no formato AAAA-MM-DD. (devolvida como `[dataInicial] Informe a data inicial no formato AAAA-MM-DD.`) |
| `DATA_FINAL_INVALIDA` | Informe a data final no formato AAAA-MM-DD. (devolvida como `[dataFinal] Informe a data final no formato AAAA-MM-DD.`) |

As duas são lançadas como `FieldValidationException`, que responde `400` no formato `ErrorResponse`, com o texto em `message`, como o `DIA_ID_OBRIGATORIO` da HU-002. Os códigos da coluna `Código de erro` são os nomes usados na especificação e nos testes; o corpo não os leva. As mensagens são constantes únicas no back-end, em `HistoricoValidation`. Nenhuma alteração no `core/` é necessária.

## Garantias

- A rota nunca altera dia nem lançamento. `POST`, `PUT`, `PATCH` e `DELETE` sobre `/api/v1/dias/encerrados` são recusados com resposta de erro (nunca `2xx`), sem executar nenhuma ação: desde a correção do tratador global (api #32) a recusa é `405` com o cabeçalho `Allow: GET`, e o teste confere o `405` e que nada mudou.
- O dia em andamento nunca aparece na lista nem nos totais.
- A lista, os totais, `historicoVazio` e `hoje` vêm do mesmo instante.
- Sem parâmetros, a resposta tem todos os campos da HU-002 em `itens`, com os mesmos valores.

## Dependências

- HU-001 e HU-002: dia, estado, encerramento, fuso do restaurante e a rota original.
- HU-003 e HU-005: lançamentos, tipo, valor e categoria.
- HU-006: índice de `lancamento` por `dia_id` (V7) e o resumo usado na coerência dos valores.
- HU-007: coluna `estornado_em` e exclusão dos estornados nos totais.
- HU-008: `valor_esperado`, `valor_contado` e `diferenca` gravados no fechamento (V9, `specs/008-fechar-caixa-do-dia`).
- HU-013: autenticação.

## Contrato do front-end

- `diaService.listarEncerrados({ dataInicial, dataFinal })` chama `GET /api/v1/dias/encerrados`, levando só as datas informadas, e devolve o corpo. Sem argumento, chama sem parâmetros, como na HU-002.
- A `HistoricoPage` pede a lista ao ser exibida, sem filtro, e a cada mudança de `De` ou `Até`, de atalho e de `Limpar filtro`. Cada pedido leva uma numeração crescente, e só a resposta do mais recente é aplicada.
- Enquanto o pedido está em andamento, a tela mostra `Carregando o histórico.` com `role="status"` no lugar dos totais e da lista, sem zeros nem valores de outro período.
- Em `400`, `500` ou falha de rede, mostra `Não foi possível carregar o histórico.` com `role="alert"`, sem mover o foco, sem totais e sem lista, e o botão `Tentar de novo`, que repete o último pedido, com o mesmo filtro, e fica desabilitado enquanto ele está em andamento.
- O topo mostra `Totais de todo o histórico` sem nenhuma data informada e `Totais do período escolhido` com alguma, e os rótulos `Dias`, `Entradas`, `Despesas`, `Sangrias` e `Resultado`.
- A lista, sob o título `Dias encerrados`, tem as colunas `Data` (`dd/mm/aaaa`, de `dataInicio`), `Início` (`hh:mm`, de `horaInicio`), `Fechamento` (`hh:mm`, dos caracteres de hora de `encerradoEm`), `Lançamentos`, `Entradas`, `Despesas`, `Resultado do dia` e `Diferença do caixa`. Datas e horas são montadas por troca de texto, sem criar data no fuso do dispositivo.
- A diferença mostra `Sobra de R$ X` para `SOBRA`, `Falta de R$ X` para `FALTA`, com o valor sem o sinal, `Exato` para `EXATO` e `Sem conferência` para nulo, sempre em texto, sem depender só da cor.
- `historicoVazio` verdadeiro mostra `O histórico ainda está vazio.`. Lista vazia com `historicoVazio` falso mostra `Não há dias encerrados no período escolhido.`.
- Valores em reais, `R$ 55,00`, e negativos como `-R$ 50,00`, só formatando o texto decimal recebido.
- `Limpar filtro` aparece só quando `De` ou `Até` está preenchido e deixa os dois em branco.
- `Últimos 7 dias` preenche `De` com `hoje` menos seis dias e `Até` com `hoje`. `Este mês` preenche `De` com o primeiro e `Até` com o último dia do mês de `hoje`. `Tudo` deixa as datas em branco. Os dois primeiros ficam desabilitados até a primeira resposta com `hoje`.
- `Ver detalhes`, em cada linha, abre o detalhe da HU-010 para o `id` da linha por cima do histórico, sem desmontar a página, a partir do pedido de merge da HU-010.
- A tela de histórico não tem ação de lançar, alterar, estornar, cancelar ou reabrir.
