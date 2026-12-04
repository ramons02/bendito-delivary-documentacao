# Contrato de API: Sessão do administrador

Contrato da interface entre o front-end e o back-end para entrar, confirmar a sessão e sair, e da proteção de todas as rotas do caixa. As três rotas de `/api/v1/sessao` são as únicas abertas. O formato de erro é o do `GlobalExceptionHandler` atual, sem mudança no `core/`.

## Cookie da sessão

Nome `bf_sessao`. Valor: código aleatório de 32 bytes em Base64 para URL, sem preenchimento (43 caracteres). Atributos: `Path=/api`, `HttpOnly`, `SameSite=Strict`, `Secure` (salvo `SESSAO_COOKIE_SEGURO=false`), `Max-Age` igual a `segundosRestantes`. A tela envia todo pedido com `credentials: 'include'` e nunca lê o cookie.

## Entrar

`POST /api/v1/sessao`

```json
{ "usuario": "admin", "senha": "a senha do ambiente" }
```

Ordem das verificações, cada uma só roda se a anterior passou:

1. Campos: `usuario` aparado vazio (ou ausente) é recusado com `400` `CREDENCIAIS_OBRIGATORIAS` no campo `usuario`; depois, `senha` vazia (ou ausente) com o mesmo código no campo `senha`. Não conta tentativa.
2. Bloqueio: com `controle_login.bloqueado_ate` depois de agora, `429` `LOGIN_BLOQUEADO`, sem conferir a senha, sem contar tentativa e sem estender o bloqueio.
3. Credencial: usuário aparado, em minúsculas, igual ao configurado, e senha conferida pelo BCrypt, sempre chamado uma vez. Usuário com mais de 60 caracteres ou senha com mais de 72 bytes valem como errados. Errada: `401` `CREDENCIAIS_INVALIDAS`, ou `429` `LOGIN_BLOQUEADO` quando é a quinta seguida.
4. Sucesso: encerra a sessão do cookie recebido, se houver uma ativa, abre a nova e zera a contagem.

Corpo ausente: tratado como usuário e senha ausentes (`400` `CREDENCIAIS_OBRIGATORIAS` no campo `usuario`). Corpo que não é JSON legível, ou de tipo não suportado: `400` com `CORPO_INVALIDO` (`Não foi possível ler o pedido de entrada.`), sem prefixo de campo. Nos dois casos, nunca `2xx`, sem contar tentativa e sem abrir sessão.

### Resposta de sucesso

Código `200`, com `Set-Cookie: bf_sessao=...; Max-Age=28800; Path=/api; Secure; HttpOnly; SameSite=Strict`.

```json
{ "usuario": "admin", "segundosRestantes": 28800 }
```

| Campo | Tipo | Descrição |
|---|---|---|
| `usuario` | texto | O usuário da conta que entrou, em minúsculas (FR-030) |
| `segundosRestantes` | inteiro | Segundos até a sessão vencer, arredondados para baixo |

## Confirmar a sessão

`GET /api/v1/sessao`

Com o cookie de uma sessão válida: `200` com o mesmo corpo da entrada, com `segundosRestantes` do momento da consulta. Não prolonga a sessão e não devolve `Set-Cookie`. Sem cookie, com código desconhecido, com sessão encerrada ou vencida: `401` `NAO_AUTENTICADO`.

## Sair

`DELETE /api/v1/sessao`

Grava `encerrada_em` na sessão do cookie, se ela existir e estiver ativa. Responde `204` sempre, inclusive sem cookie ou com sessão já vencida, com `Set-Cookie: bf_sessao=; Max-Age=0; Path=/api; Secure; HttpOnly; SameSite=Strict`.

## Proteção das demais rotas

Toda rota cujo caminho começa com `/api/`, salvo as três acima e o método `OPTIONS`, exige sessão válida. Isso inclui todas as rotas das specs 001 a 011 (`/api/v1/dias/...`), as rotas do cardápio (`/api/itens-cardapio` quando esta spec foi escrita, `/api/v1/itens-cardapio` desde a HU-014) e as que vierem das HU-014 em diante. Sem sessão válida, o `SessaoFiltro` responde `401` `NAO_AUTENTICADO` antes do controlador e antes de qualquer outra verificação das specs de origem (corpo, formato de id, existência do dia), sem ler nem gravar nada.

Toda resposta de caminho `/api/` leva `Cache-Control: no-store`.

## Respostas de erro

| Código | Código de erro | Rota | Situação |
|---|---|---|---|
| `400` | `CREDENCIAIS_OBRIGATORIAS` | entrar | Usuário aparado ou senha vazio |
| `400` | `CORPO_INVALIDO` | entrar | Corpo que não é JSON legível ou de tipo não suportado |
| `401` | `CREDENCIAIS_INVALIDAS` | entrar | Usuário ou senha não confere |
| `429` | `LOGIN_BLOQUEADO` | entrar | Bloqueio em andamento, ou quinta tentativa errada seguida |
| `401` | `NAO_AUTENTICADO` | confirmar e todas as rotas protegidas | Sem sessão válida |
| `500` | `ERRO_INTERNO` | todas | Falha inesperada |

Os códigos da coluna `Código de erro` são os nomes usados nesta especificação e nos testes. O corpo não os leva, como nas specs 001 a 011. A tela reconhece cada situação pelo código HTTP e pela rota. As mensagens fixas ficam como constantes únicas em `MensagensSessao`:

| Código de erro | Mensagem fixa | Formato |
|---|---|---|
| `CREDENCIAIS_OBRIGATORIAS` | Informe o usuário e a senha. | `FieldValidationException`, `ErrorResponse`, devolvida como `[usuario] Informe o usuário e a senha.` ou `[senha] Informe o usuário e a senha.` em `message` |
| `CREDENCIAIS_INVALIDAS` | Usuário ou senha incorretos. | `ApiResponse.erro`, montado pelo `SessaoController` |
| `LOGIN_BLOQUEADO` | Muitas tentativas erradas. Tente de novo em instantes. | `ApiResponse.erro`, montado pelo `SessaoController`, com o cabeçalho `Retry-After` |
| `NAO_AUTENTICADO` | Faça o login para continuar. | `ApiResponse.erro`, escrito pelo `SessaoFiltro` e pelo `SessaoController` |

Exemplo, para `NAO_AUTENTICADO`:

```json
{
  "sucesso": false,
  "mensagem": "Faça o login para continuar.",
  "dados": null,
  "erros": ["Faça o login para continuar."]
}
```

Exemplo, para `LOGIN_BLOQUEADO`, com o cabeçalho `Retry-After: 30`:

```json
{
  "sucesso": false,
  "mensagem": "Muitas tentativas erradas. Tente de novo em instantes.",
  "dados": null,
  "erros": ["Muitas tentativas erradas. Tente de novo em instantes."]
}
```

`Retry-After`: segundos inteiros até o fim do bloqueio, arredondados para cima, no mínimo 1.

## CORS

As origens de `CORS_ORIGENS` recebem `Access-Control-Allow-Credentials: true`, e `Retry-After` vai em `Access-Control-Expose-Headers`. O pedido `OPTIONS` de pré-verificação nunca recebe `401`.

## Dependências

- HU-012: a página inicial, para onde a tela vai sem sessão, depois de `Sair` e no vencimento, e a tela de espera com o prazo de 10 segundos da confirmação ao abrir.
- HU-001 a HU-011: as rotas protegidas e o `Clock` injetado no fuso do restaurante.
- HU-014 em diante: rotas novas nascem protegidas pela regra acima.
