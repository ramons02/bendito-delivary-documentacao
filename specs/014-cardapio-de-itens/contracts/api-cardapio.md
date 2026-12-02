# Contrato de API: Cardápio de itens

Contrato entre o front-end e o back-end para o cardápio. Todas as rotas exigem sessão de administrador; sem sessão válida, respondem `401`. A autenticação é entregue pela HU-013.

Este contrato substitui o do módulo existente: o caminho `/api/itens-cardapio` e a rota `PATCH /api/itens-cardapio/{id}/toggle-status` deixam de existir. Não há rota de exclusão: `DELETE` em qualquer caminho do recurso é recusado com resposta de erro (nunca `2xx`), sem efeito.

## Representação do item

```json
{
  "id": 7,
  "nome": "Marmita grande",
  "preco": "28.00",
  "ativo": true
}
```

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | número (`Long`) | Identificador, gerado no cadastro |
| `nome` | texto | Nome sem espaços nas pontas, até 60 caracteres |
| `preco` | texto decimal | Preço com duas casas, com ponto |
| `ativo` | booleano | `true` para ativo, `false` para inativo |

## Relação de itens

`GET /api/v1/itens-cardapio`
`GET /api/v1/itens-cardapio?inativos=true`

Sem parâmetro ou com `inativos=false`: só os itens ativos, usada pela montagem de pedidos (HU-015). Com `inativos=true`: todos os itens, usada pela aba Cardápio e, filtrada na tela, pelo texto do cardápio (HU-023). Código `200`, corpo com a lista direta, em ordem de `id`. Cardápio vazio: `[]`. O parâmetro é lido como texto; outro valor responde `400` com `[inativos] Informe true ou false.`.

## Consulta de um item

`GET /api/v1/itens-cardapio/{id}`

Código `200` com o item, ativo ou inativo. Item inexistente ou `id` fora do formato: `404` com `Item do cardápio não encontrado.`.

## Cadastro

`POST /api/v1/itens-cardapio`

```json
{ "nome": "Marmita grande", "preco": "28.00" }
```

| Campo | Tipo | Obrigatório | Regra |
|---|---|---|---|
| `nome` | texto | sim | Espaços das pontas removidos; vazio vale como ausente; até 60 caracteres; único sem diferenciar maiúsculas de minúsculas |
| `preco` | texto decimal | sim | Espaços das pontas removidos; sinal de menos opcional, dígitos, ponto e dígitos opcionais; sem notação científica nem sinal de mais; até duas casas; maior que `0.00`; até `99999.99` |

Campos desconhecidos são ignorados, inclusive `id` e `ativo`: o item novo nasce ativo. Código `201` com o item gravado.

## Alteração

`PUT /api/v1/itens-cardapio/{id}`

Mesmo corpo e mesmas regras do cadastro. Grava só `nome` e `preco`; a situação não muda. O próprio item não conta como nome repetido. Código `200` com o item gravado.

## Inativar e reativar

`PATCH /api/v1/itens-cardapio/{id}/inativar`
`PATCH /api/v1/itens-cardapio/{id}/reativar`

Sem corpo. Deixam o item com `ativo` igual a `false` ou `true`, mesmo que ele já esteja assim. Código `200` com o item.

## Ordem das verificações

0. Sessão: sem sessão válida, `401` antes de qualquer outra verificação (HU-013).
1. Campos do corpo, no cadastro e na alteração: `nome` (vazio, tamanho), depois `preco` (formato, casas decimais, maior que zero, teto).
2. `id` e existência do item, na consulta, na alteração, na inativação e na reativação.
3. Nome repetido, no cadastro e na alteração.
4. Gravação.

Um corpo inválido responde `400` mesmo que o `id` não exista. O servidor informa só a primeira recusa.

## Respostas de erro

| Código | Código de erro | Formato | Mensagem fixa |
|---|---|---|---|
| `400` | `CAMPO_INVALIDO` | `ErrorResponse` | `[nome] Informe o nome do item.` |
| `400` | `CAMPO_INVALIDO` | `ErrorResponse` | `[nome] O nome do item deve ter no máximo 60 caracteres.` |
| `400` | `CAMPO_INVALIDO` | `ErrorResponse` | `[preco] Informe um preço válido, em reais.` |
| `400` | `CAMPO_INVALIDO` | `ErrorResponse` | `[preco] Use no máximo duas casas decimais.` |
| `400` | `CAMPO_INVALIDO` | `ErrorResponse` | `[preco] Informe um preço maior que zero.` |
| `400` | `CAMPO_INVALIDO` | `ErrorResponse` | `[preco] O preço deve ser de no máximo R$ 99.999,99.` |
| `400` | `NOME_REPETIDO` | `ErrorResponse` | `[nome] Já existe um item com esse nome.` |
| `400` | `PARAMETRO_INVALIDO` | `ErrorResponse` | `[inativos] Informe true ou false.` |
| `401` | `NAO_AUTENTICADO` | da HU-013 | da HU-013 |
| `404` | `ITEM_NAO_ENCONTRADO` | `ApiResponse` | `Item do cardápio não encontrado.` |
| `500` | `ERRO_INTERNO` | `ApiResponse` | `Erro interno. Tente novamente em instantes.` |

Os códigos de erro são os nomes usados nesta especificação e nos testes; o corpo não os leva. O `ErrorResponse` traz o texto em `message`:

```json
{ "message": "[nome] Já existe um item com esse nome.", "severity": "WARNING", "timestamp": "2026-12-01T10:15:00", "status": 400 }
```

O `ApiResponse` traz o texto em `mensagem`:

```json
{ "sucesso": false, "mensagem": "Item do cardápio não encontrado.", "dados": null, "erros": ["Item do cardápio não encontrado."] }
```

A mensagem de nome repetido é a mesma quando vem da conferência prévia e quando vem do índice único, na corrida entre duas gravações.

O `id` do caminho é texto: só dígitos ASCII `[0-9]+` dentro do alcance de `Long`, com zeros à esquerda aceitos (`007` é o item `7`), pela regra do `IdRotaFormato` da HU-007. `+7`, `-1`, `7a`, espaços, dígitos de outro alfabeto e números fora do alcance respondem `404` com a mensagem fixa.

## Garantias

- Nenhuma rota exclui item. Nenhuma rota altera pedido.
- A alteração não muda `ativo`; inativar e reativar não mudam `nome` nem `preco`.
- Toda recusa deixa o item e a tabela como estavam.

## Contrato do front-end

- `cardapioService.listar({ incluirInativos })` chama a relação, com `inativos=true` quando pedido, e devolve a lista.
- `cardapioService.criar({ nome, preco })` e `cardapioService.atualizar(id, { nome, preco })` convertem o preço digitado com vírgula para texto com ponto, como o `lancamentoService` da HU-003, e devolvem o item gravado.
- `cardapioService.inativar(id)` e `cardapioService.reativar(id)` devolvem o item.
- Em falha, as funções rejeitam com o status e a mensagem do corpo (`message` no `ErrorResponse`, `mensagem` no `ApiResponse`), ou com a falha de rede.
- Enquanto uma gravação está em andamento, o botão que a disparou fica desabilitado. No sucesso: o cadastro limpa o formulário e põe o foco em `Nome do item`; a edição fecha e devolve o foco ao `Editar` do item; inativar e reativar deixam o foco no botão de situação do mesmo item, na nova posição da lista.
- A tela trata: `400` com `[campo]` mostra a mensagem, sem o prefixo, junto do campo; `404` mostra `Item do cardápio não encontrado.`, fecha a edição e lê a lista de novo; qualquer outra falha mostra `Não foi possível salvar o item. Tente de novo.` (cadastro e edição) ou `Não foi possível alterar a situação do item.` (inativar e reativar).
