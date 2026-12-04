# Modelo de Dados: Login do administrador

Fase 1 do plano. Esta história cria a migration `V11__cria_sessao_e_controle_login.sql`, com duas tabelas. O administrador não é tabela: vem da configuração do ambiente.

## Administrador (configuração, `CredencialAdministrador`)

| Campo | Origem | Regra |
|---|---|---|
| `usuario` | variável `ADMIN_USUARIO` | obrigatório; guardado aparado e em minúsculas; 1 a 60 caracteres |
| `senhaResumo` | variável `ADMIN_SENHA_HASH` (secreta) | obrigatório; resumo BCrypt de 60 caracteres começando por `$2a$`, `$2b$` ou `$2y$` |

Sem um dos dois, ou com o resumo fora do formato, a API não inicia (FR-017). A senha nunca aparece em log, resposta ou repositório.

Contas adicionais (FR-029, desde 04/12/2026): variável `ADMIN_CONTAS_EXTRAS` (secreta, opcional), até dez contas `usuario:resumo` separadas por `;`, com as mesmas regras de usuário e resumo da conta principal. Usuário repetido entre todas as contas impede a subida. `CredencialAdministrador.contas()` devolve a principal primeiro, e `buscar(usuario)` compara com todas sem parar na primeira.

Sessão (FR-030): a migration `V14__adiciona_usuario_em_sessao_admin.sql` acrescenta `usuario VARCHAR(60)` a `sessao_admin`, gravado na entrada. Nulo nas sessões anteriores, que são da conta principal.

## Parâmetros (`SessaoPropriedades`)

| Campo | Variável | Padrão | Regra |
|---|---|---|---|
| `duracaoHoras` | `SESSAO_HORAS` | `8` | inteiro de 1 a 24 |
| `maxTentativas` | `LOGIN_MAX_TENTATIVAS` | `5` | inteiro de 1 a 20 |
| `bloqueioSegundos` | `LOGIN_BLOQUEIO_SEGUNDOS` | `30` | inteiro de 1 a 3600 |
| `cookieSeguro` | `SESSAO_COOKIE_SEGURO` | `true` | `false` só no desenvolvimento local em `http` |

Valor fora da regra impede a API de iniciar. Os textos da tela citam os padrões; a tela mostra o número de segundos que o servidor devolve.

## Sessão (tabela `sessao_admin`, `SessaoModel`)

| Coluna | Tipo | Regra |
|---|---|---|
| `id` | `BIGSERIAL` | chave |
| `token_resumo` | `CHAR(64)` | `NOT NULL`, único; SHA-256 em hexadecimal minúsculo do código do cookie |
| `iniciada_em` | `TIMESTAMPTZ` | `NOT NULL`; momento da entrada, pelo `Clock` |
| `expira_em` | `TIMESTAMPTZ` | `NOT NULL`; `iniciada_em` mais `duracaoHoras`; `CHECK (expira_em > iniciada_em)` |
| `encerrada_em` | `TIMESTAMPTZ` | nulo enquanto ativa; momento do `Sair` ou da nova entrada no mesmo navegador |
| `data_hora_criacao` | `TIMESTAMP` | `NOT NULL DEFAULT now()`, do `BaseModel` |
| `ativo` | `BOOLEAN` | `NOT NULL DEFAULT true`, do `BaseModel`; não é usado para a validade |

Sessão válida: `encerrada_em IS NULL AND expira_em > agora`. Estados:

```text
ativa --(Sair ou nova entrada com o mesmo cookie)--> encerrada (encerrada_em preenchida)
ativa --(passa expira_em)--> vencida (nada é gravado; a consulta deixa de aceitá-la)
```

Nenhuma linha é apagada (Artigo XII). Índice único em `token_resumo`, que atende a busca do filtro.

## Controle de tentativas (tabela `controle_login`)

| Coluna | Tipo | Regra |
|---|---|---|
| `id` | `SMALLINT` | chave; `CHECK (id = 1)`, linha única inserida pela migration |
| `falhas_seguidas` | `INTEGER` | `NOT NULL DEFAULT 0`, `CHECK (falhas_seguidas >= 0)` |
| `bloqueado_ate` | `TIMESTAMPTZ` | nulo sem bloqueio; momento em que o bloqueio termina |
| `data_hora_criacao` | `TIMESTAMP` | `NOT NULL DEFAULT now()` |
| `ativo` | `BOOLEAN` | `NOT NULL DEFAULT true` |

A migration insere `(1, 0, NULL)`. A linha só é alterada por `SessaoService.entrar`, sob `SELECT ... FOR UPDATE`.

Transições, na ordem de `entrar` (campos já conferidos):

| Situação | Efeito | Resposta |
|---|---|---|
| `bloqueado_ate > agora` | nada muda | `429`, `Retry-After` com os segundos que faltam |
| credencial correta | `falhas_seguidas = 0` | `200`, nova sessão |
| credencial errada e `falhas_seguidas + 1 < maxTentativas` | `falhas_seguidas + 1` | `401` |
| credencial errada e `falhas_seguidas + 1 >= maxTentativas` | `falhas_seguidas = 0`, `bloqueado_ate = agora + bloqueioSegundos` | `429`, `Retry-After` igual a `bloqueioSegundos` |

`bloqueado_ate` no passado vale como sem bloqueio e não precisa ser limpo.

## Objetos de transporte

- `EntradaRequest`: `usuario` e `senha`, os dois como texto. Ausente ou `null` vale como vazio.
- `SessaoDTO`: `usuario` (o configurado, em minúsculas) e `segundosRestantes` (inteiro, segundos até `expira_em`, arredondado para baixo).
- `ResultadoEntrada`: `sessao` (`SessaoDTO`) e `codigo` (o código do cookie, que só sai no `Set-Cookie`), ou o bloqueio com `segundosRestantesBloqueio`, ou a recusa de credencial. Usado entre serviço e controlador.

## Tela

- `App.jsx`: estado `tela` com `confirmando`, `inicio`, `login` e `sistema` (os valores e as transições da abertura estão no modelo de dados da spec 012), e `segundosRestantes` da sessão para o temporizador do vencimento.
- `LoginPage.jsx`: `usuario`, `senha`, `mostrarSenha`, `erro`, `enviando` e `segundosBloqueio`.
- Nenhum dado de sessão no `localStorage` ou no `sessionStorage`: só o cookie, que a tela não lê.
