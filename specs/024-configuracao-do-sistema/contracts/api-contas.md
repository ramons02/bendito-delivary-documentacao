# Contrato de API: Contas do administrador

Contrato entre o front-end e o back-end para Minha conta e Contas, e mudanças na sessão da spec 013. Todas as rotas deste contrato exigem sessão válida: sem ela, o `SessaoFiltro` responde `401` `NAO_AUTENTICADO` (`Faça o login para continuar.`) antes de qualquer outra verificação (spec 013). O formato de erro é o do `GlobalExceptionHandler` atual, sem mudança no `core/`.

## Rotas

| Método e caminho | Ação | Sucesso |
|---|---|---|
| `GET /api/v1/contas` | Lista todas as contas | `200`, lista de `ContaDTO` |
| `POST /api/v1/contas` | Cria uma conta | `201`, `ContaDTO` |
| `PUT /api/v1/contas/{id}/senha` | Redefine a senha de outra conta | `204` |
| `POST /api/v1/contas/{id}/desativacao` | Desativa outra conta | `200`, `ContaDTO` |
| `POST /api/v1/contas/{id}/reativacao` | Reativa uma conta | `200`, `ContaDTO` |
| `PUT /api/v1/minha-conta/senha` | Troca a própria senha | `204` |
| `PUT /api/v1/minha-conta/usuario` | Troca o próprio usuário | `200`, `{ "usuario": "..." }` |

Outros métodos nesses caminhos são recusados com resposta de erro (nunca `2xx`), sem efeito.

## Objetos

`ContaDTO`, em ordem alfabética do usuário (`Collator` do português, empate pelo `id`):

```json
[
  { "id": 1, "usuario": "admin", "ativa": true, "ultimoAcesso": "2026-12-04T09:12:00-03:00", "propria": true },
  { "id": 2, "usuario": "yure", "ativa": false, "ultimoAcesso": null, "propria": false }
]
```

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | número | Identificador da conta |
| `usuario` | texto | Aparado e em minúsculas |
| `ativa` | booleano | Situação |
| `ultimoAcesso` | data e hora com fuso, ou `null` | Início da sessão mais recente da conta, no fuso do restaurante |
| `propria` | booleano | `true` só na conta da sessão |

Nenhum campo de senha ou resumo sai em resposta alguma.

Corpos de entrada (texto; campo ausente ou `null` vale como vazio):

```json
{ "usuario": "ana", "senha": "senha-inicial-1", "confirmacao": "senha-inicial-1" }
{ "senha": "senha-nova-123", "confirmacao": "senha-nova-123" }
{ "senhaAtual": "...", "senhaNova": "senha-nova-123", "confirmacao": "senha-nova-123" }
{ "senhaAtual": "...", "usuario": "ana.souza" }
```

## Regras de campo

| Campo | Normalização | Recusas, na ordem |
|---|---|---|
| `usuario` | aparado e em minúsculas, depois da conferência do vazio | vazio `USUARIO_OBRIGATORIO`; mais de 60 pontos de código `USUARIO_LONGO` |
| `senha`, `senhaNova` | nenhuma | vazia `SENHA_OBRIGATORIA`; menos de 8 pontos de código `SENHA_CURTA`; mais de 72 bytes em UTF-8 `SENHA_LONGA` |
| `confirmacao` | nenhuma | diferente de `senha` ou `senhaNova` `CONFIRMACAO_DIFERENTE` |
| `senhaAtual` | nenhuma | vazia `SENHA_ATUAL_OBRIGATORIA` |

## Ordem das verificações

Cada verificação só roda se a anterior passou. A transação abre no ponto de entrada do serviço. "Trava" é o `SELECT id, ativo FROM conta_admin ORDER BY id FOR UPDATE`; "autor" é a conta da `SessaoAtiva` guardada pelo filtro.

**Criar** (`POST /api/v1/contas`): 1. sessão; 2. corpo legível; 3. campos `usuario`, `senha`, `confirmacao`; 4. trava e autor ativo (`401` `NAO_AUTENTICADO` se desativado); 5. usuário de outra conta `USUARIO_EM_USO`; 6. 50 contas `LIMITE_DE_CONTAS`; 7. insere ativa com o resumo BCrypt, registra o log e responde `201`. Duas criações simultâneas com o mesmo usuário: a segunda recebe `USUARIO_EM_USO` (pela trava ou pelo índice único).

**Redefinir senha** (`PUT /api/v1/contas/{id}/senha`): 1. sessão; 2. `id` só com dígitos ASCII dentro do alcance de `Long` (senão `404` `CONTA_NAO_ENCONTRADA`); 3. corpo legível; 4. campos `senha`, `confirmacao`; 5. trava e autor ativo; 6. conta existe (`404`); 7. conta do autor `REDEFINIR_PROPRIA`; 8. grava o resumo novo, encerra todas as sessões abertas da conta, registra o log e responde `204`. Vale para conta ativa ou desativada.

**Desativar** (`POST .../desativacao`) e **Reativar** (`POST .../reativacao`): 1. sessão; 2. formato do `id` (`404`); 3. trava e autor ativo; 4. conta existe (`404`); 5. só em Desativar: conta do autor `DESATIVAR_PROPRIA`; 6. grava a situação (desativar também encerra todas as sessões abertas da conta na mesma transação), registra o log e responde `200` com a conta. Já no estado pedido: `200` sem mudança e sem log. Sem corpo; corpo enviado é ignorado.

**Trocar a própria senha** (`PUT /api/v1/minha-conta/senha`): 1. sessão; 2. corpo legível; 3. campos `senhaAtual`, `senhaNova`, `confirmacao`; 4. trava e autor ativo; 5. trava de `controle_login` e bloqueio (`429` `LOGIN_BLOQUEADO`); 6. senha atual conferida pelo BCrypt (errada: conta a tentativa, `400` `SENHA_ATUAL_INCORRETA` ou, na quinta seguida, `429` `LOGIN_BLOQUEADO`); 7. zera a contagem; 8. `senhaNova` igual a `senhaAtual` `SENHA_NOVA_IGUAL_A_ATUAL`; 9. grava o resumo novo, encerra as outras sessões abertas da conta, mantém a da sessão em uso, registra o log e responde `204`.

**Trocar o próprio usuário** (`PUT /api/v1/minha-conta/usuario`): 1. sessão; 2. corpo legível; 3. campos `usuario`, `senhaAtual`; 4. trava e autor ativo; 5. bloqueio (`429`); 6. senha atual (como acima); 7. zera a contagem; 8. igual ao usuário atual `USUARIO_IGUAL_AO_ATUAL`; 9. usuário de outra conta `USUARIO_EM_USO`; 10. grava, encerra as outras sessões abertas da conta, mantém a da sessão em uso, registra o log e responde `200` com o usuário novo.

Em Minha conta, do bloqueio em diante (passo 5 das duas operações), o `MinhaContaService` não lança exceção: devolve `ResultadoMinhaConta` (`Feita`, `Bloqueada` ou `Recusada` com campo e mensagem), para a transação gravar a contagem e a zeragem mesmo quando a resposta é recusa. O `MinhaContaController` monta a resposta.

## Mudanças na sessão da spec 013

- `POST /api/v1/sessao`: confere usuário e senha nas contas do banco. Conta inexistente ou desativada: senha conferida contra o resumo fictício, `401` `CREDENCIAIS_INVALIDAS`, tentativa contada. Sem mudança de corpo nem de mensagens.
- `GET /api/v1/sessao` e toda rota protegida: sessão válida só com conta ativa. O `usuario` devolvido é o atual da conta.
- `SessaoFiltro` guarda a `SessaoAtiva` no atributo `SessaoFiltro.ATRIBUTO_SESSAO` do pedido.

## Respostas de erro

| Código | Código de erro | Formato | Mensagem fixa (`MensagensConta`, salvo indicação) |
|---|---|---|---|
| `400` | `USUARIO_OBRIGATORIO` | `[usuario] ...` | Informe o usuário. |
| `400` | `USUARIO_LONGO` | `[usuario] ...` | O usuário pode ter no máximo 60 caracteres. |
| `400` | `USUARIO_EM_USO` | `[usuario] ...` | Este usuário já está em uso. |
| `400` | `USUARIO_IGUAL_AO_ATUAL` | `[usuario] ...` | Informe um usuário diferente do atual. |
| `400` | `SENHA_OBRIGATORIA` | `[senha] ...` ou `[senhaNova] ...` | Informe a senha. |
| `400` | `SENHA_CURTA` | `[senha] ...` ou `[senhaNova] ...` | A senha precisa ter ao menos 8 caracteres. |
| `400` | `SENHA_LONGA` | `[senha] ...` ou `[senhaNova] ...` | A senha é longa demais. |
| `400` | `CONFIRMACAO_DIFERENTE` | `[confirmacao] ...` | A confirmação precisa ser igual à senha. |
| `400` | `SENHA_ATUAL_OBRIGATORIA` | `[senhaAtual] ...` | Informe a senha atual. |
| `400` | `SENHA_ATUAL_INCORRETA` | `[senhaAtual] ...` | Senha atual incorreta. |
| `400` | `SENHA_NOVA_IGUAL_A_ATUAL` | `[senhaNova] ...` | A senha nova precisa ser diferente da atual. |
| `400` | `CORPO_INVALIDO` | `ErrorResponse` sem prefixo | Não foi possível ler o pedido. |
| `422` | `DESATIVAR_PROPRIA` | `ErrorResponse` | Você não pode desativar a sua própria conta. |
| `422` | `REDEFINIR_PROPRIA` | `ErrorResponse` | Para trocar a sua senha, use Minha conta. |
| `422` | `LIMITE_DE_CONTAS` | `ErrorResponse` | O limite de 50 contas foi atingido. |
| `404` | `CONTA_NAO_ENCONTRADA` | `ApiResponse.erro` | Conta não encontrada. |
| `401` | `NAO_AUTENTICADO` | `ApiResponse.erro` | Faça o login para continuar. (`MensagensSessao`) |
| `429` | `LOGIN_BLOQUEADO` | `ApiResponse.erro` com `Retry-After` | Muitas tentativas erradas. Tente de novo em instantes. (`MensagensSessao`) |

`MensagensConta` tem 16 constantes de recusa (as 16 primeiras linhas da tabela) e as 7 de log do item 14 da pesquisa que tratam de contas. Os `400` de campo saem por `FieldValidationException` (`ErrorResponse` com `[campo] mensagem` em `message`); os `422`, por `RuleValidationException`; o `404`, por `ContaNaoEncontradaException`; o `CORPO_INVALIDO` e o `401` do autor desativado (`AutorDesativadoException`), por tratadores no próprio controlador, como o `SessaoController` faz; o `429` e a `SENHA_ATUAL_INCORRETA`, montados pelo `MinhaContaController` a partir do `ResultadoMinhaConta`.

Exemplo de recusa de campo:

```json
{ "message": "[senhaAtual] Senha atual incorreta.", "severity": "WARNING", "status": 400 }
```

## Cabeçalhos

Todas as respostas levam `Cache-Control: no-store` (filtro da spec 013). O `429` leva `Retry-After` com os segundos inteiros que faltam, arredondados para cima, no mínimo 1, já exposto pelo CORS da spec 013.
