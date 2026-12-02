# Modelo de Dados: Página inicial

Fase 1 do plano. Esta história não cria tabela, coluna, índice nem migration, e não grava nada. A V10, reservada no lote, não é usada. Os únicos dados são o resultado da conferência da sessão (HU-013) e o estado de tela do `App`.

## Resultado da conferência da sessão

Vindo de `conferirSessao()` (HU-013, nome provisório) e normalizado por `conferirSessaoComPrazo`:

| Entrada | Resultado normalizado |
|---|---|
| resolve `{ ativa: true }` | `{ ativa: true }` |
| resolve `{ ativa: false }` | `{ ativa: false }` |
| resolve qualquer outro valor | `{ ativa: false }` |
| rejeita (falha de rede ou resposta de erro) | `{ ativa: false }` |
| sem resposta em `PRAZO_CONFERENCIA_SESSAO_MS` (10000) | `{ ativa: false }` |

`conferirSessaoComPrazo` nunca rejeita. Uma resposta que chegue depois do prazo é descartada.

## Estado de tela do `App` (`telaDeEntrada`)

| Valor | Tela | Quem define |
|---|---|---|
| `espera` | Tela de espera | valor inicial (esta história) |
| `inicio` | Página inicial | `decidirTelaDeEntrada({ ativa: false })`, `aoVoltar` do login (esta história), `Sair` e sessão expirada (HU-013) |
| `login` | Tela de login | os três acessos (esta história) |
| `sistema` | Vendas do dia e abas | `decidirTelaDeEntrada({ ativa: true })` (esta história), login aceito (HU-013) |

`decidirTelaDeEntrada(resultado)` devolve `sistema` só quando `resultado.ativa === true`, e `inicio` em qualquer outro caso.

Transições:

- `espera` para `inicio` ou `sistema`, uma única vez, pela primeira decisão.
- `inicio` para `login`, pelos acessos. Enquanto a tela já é `login`, novas chamadas não têm efeito.
- `login` para `inicio`, pelo `aoVoltar`.
