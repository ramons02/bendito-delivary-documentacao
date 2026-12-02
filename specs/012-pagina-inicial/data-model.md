# Modelo de Dados: Página inicial

Fase 1 do plano. Esta história não cria tabela, coluna, índice nem migration, e não grava nada. Os únicos dados são o resultado da conferência da sessão (HU-013) e o estado de tela do `App`.

## Resultado da conferência da sessão

Vindo de `sessaoService.confirmar()` (HU-013) e normalizado por `conferirSessaoComPrazo`:

| Entrada | Resultado normalizado |
|---|---|
| resolve a sessão `{ usuario, segundosRestantes }`, com `segundosRestantes` numérico | a mesma sessão |
| resolve `null` (sem sessão ou sessão expirada) | `null` |
| resolve qualquer outro valor | `null` |
| rejeita (falha de rede ou resposta de erro) | `null` |
| sem resposta em `PRAZO_CONFERENCIA_SESSAO_MS` (10000) | `null` |

`conferirSessaoComPrazo` nunca rejeita. Uma resposta que chegue depois do prazo é descartada.

## Estado de tela do `App` (`tela`)

O estado `tela` e os nomes dos valores são da spec 013, que cria o estado; esta história define a abertura e a ida e a volta do login.

| Valor | Tela | Quem define |
|---|---|---|
| `confirmando` | Tela de espera | valor inicial (esta história) |
| `inicio` | Página inicial | `decidirTelaDeEntrada(null)`, `aoVoltar` do login (esta história), `Sair` e sessão expirada (HU-013) |
| `login` | Tela de login | os três acessos (esta história) |
| `sistema` | Vendas do dia e abas | `decidirTelaDeEntrada(sessao)` (esta história), login aceito (HU-013) |

`decidirTelaDeEntrada(resultado)` devolve `sistema` só quando o resultado é a sessão, com `segundosRestantes` numérico, e `inicio` em qualquer outro caso. Com `sistema`, o `App` guarda a sessão para o temporizador do vencimento da HU-013.

Transições:

- `confirmando` para `inicio` ou `sistema`, uma única vez, pela primeira decisão.
- `inicio` para `login`, pelos acessos. Enquanto a tela já é `login`, novas chamadas não têm efeito.
- `login` para `inicio`, pelo `aoVoltar`.
