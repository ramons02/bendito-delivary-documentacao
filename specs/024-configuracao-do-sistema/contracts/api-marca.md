# Contrato de API: Identidade da marca

A leitura da identidade e a imagem da logo são as únicas rotas de dados abertas sem sessão (Artigo VI, emenda 1.5.0). A escrita exige sessão: sem ela, `401` `NAO_AUTENTICADO` antes de qualquer outra verificação (spec 013).

## Rotas

| Método e caminho | Sessão | Ação | Sucesso |
|---|---|---|---|
| `GET /api/v1/marca` | não | Lê a identidade | `200`, `MarcaDTO` |
| `GET /api/v1/marca/logo` | não | Devolve a imagem da logo própria | `200`, a imagem |
| `PUT /api/v1/marca` | sim | Salva a identidade | `200`, `MarcaDTO` |
| `POST /api/v1/marca/restauracao` | sim | Volta tudo ao padrão | `200`, `MarcaDTO` do padrão |

No `SessaoFiltro`, só `GET` (e a pré-verificação `OPTIONS`) em `/api/v1/marca` e `/api/v1/marca/logo` passam sem sessão. Qualquer outro método nesses caminhos, e `/api/v1/marca/restauracao`, exige sessão. O parâmetro `v` da logo é ignorado pelo servidor; serve só para a tela trocar de endereço a cada logo nova.

## Leitura

```json
{
  "nome": "Bendito Fogão",
  "lema": "Feito no dia, feito com amor!",
  "whatsapp1": "62994007655",
  "whatsapp2": "62993239352",
  "instagram": "benditofogaocaseiro2026",
  "cor": "LARANJA",
  "logoVersao": null
}
```

| Campo | Tipo | Descrição |
|---|---|---|
| `nome` | texto | 1 a 40 caracteres |
| `lema` | texto | 1 a 80 caracteres |
| `whatsapp1`, `whatsapp2` | texto ou `null` | Só dígitos, 10 ou 11 |
| `instagram` | texto ou `null` | Sem `@`, em minúsculas |
| `cor` | texto | `LARANJA`, `TOMATE`, `MOSTARDA`, `ERVA`, `CEU` ou `GOIABA` |
| `logoVersao` | número ou `null` | `null` sem logo própria; com logo própria, o número que muda a cada troca |

## Logo

Com logo própria: `200`, `Content-Type` igual ao tipo gravado (`image/png`, `image/jpeg` ou `image/webp`), o corpo com os bytes e um único `Cache-Control: public, max-age=31536000, immutable`, escrito com `setHeader` sobre a resposta para substituir o `no-store` posto pelo filtro. Sem logo própria: `404` `LOGO_PADRAO` (`A marca usa a logo padrão.`); a tela nunca pede a rota nesse caso, porque usa `/logo.jpeg`.

## Salvar

```json
{
  "nome": "Casa da Ana",
  "lema": "Comida de verdade",
  "whatsapp1": "(91) 98888-7777",
  "whatsapp2": "",
  "instagram": "@casadaana",
  "cor": "erva",
  "logo": "iVBORw0KGgoAAAANSUhEUgAA..."
}
```

Ordem das verificações, cada uma só roda se a anterior passou:

1. Sessão (filtro).
2. Corpo legível. Senão `400` `CORPO_INVALIDO_MARCA`, sem prefixo.
3. Normalização do modelo de dados (aparar, só dígitos, `@` e minúsculas, cor em maiúsculas; vazio vira ausente).
4. `nome`: vazio `NOME_OBRIGATORIO`; mais de 40 pontos de código `NOME_LONGO`.
5. `lema`: vazio `LEMA_OBRIGATORIO`; mais de 80 pontos de código `LEMA_LONGO`.
6. `whatsapp1`, depois `whatsapp2`: presente e fora de 10 ou 11 dígitos `WHATSAPP_INVALIDO`.
7. `instagram`: presente e fora de `^[a-z0-9._]{1,30}$` `INSTAGRAM_INVALIDO`.
8. `cor`: fora dos seis códigos, ou ausente, `COR_INVALIDA`.
9. `logo`, se presente: Base64 inválido ou assinatura que não é PNG, JPEG nem WebP `LOGO_TIPO_INVALIDO`; mais de 1.048.576 bytes depois de decodificar `LOGO_GRANDE`.
10. Grava os campos; com `logo` presente, grava a imagem, o tipo detectado e soma 1 a `logo_versao`; sem `logo`, mantém a imagem. Registra o log e responde `200` com a `MarcaDTO` gravada.

## Restaurar

Sem corpo (corpo enviado é ignorado). Grava os valores de `MarcaPadrao` (os do FR-026), `logo` e `logo_tipo` nulos, registra o log e responde `200` com a `MarcaDTO` do padrão (`logoVersao` nulo). Com a identidade já no padrão, a resposta é a mesma.

## Respostas de erro

| Código | Código de erro | Formato | Mensagem fixa (`MensagensMarca`) |
|---|---|---|---|
| `400` | `NOME_OBRIGATORIO` | `[nome] ...` | Informe o nome da marca. |
| `400` | `NOME_LONGO` | `[nome] ...` | O nome da marca pode ter no máximo 40 caracteres. |
| `400` | `LEMA_OBRIGATORIO` | `[lema] ...` | Informe o lema. |
| `400` | `LEMA_LONGO` | `[lema] ...` | O lema pode ter no máximo 80 caracteres. |
| `400` | `WHATSAPP_INVALIDO` | `[whatsapp1] ...` ou `[whatsapp2] ...` | Informe o WhatsApp com DDD, 10 ou 11 números. |
| `400` | `INSTAGRAM_INVALIDO` | `[instagram] ...` | Use só letras, números, ponto e sublinhado, até 30 caracteres. |
| `400` | `COR_INVALIDA` | `[cor] ...` | Escolha uma cor da lista. |
| `400` | `LOGO_TIPO_INVALIDO` | `[logo] ...` | Envie uma imagem PNG, JPEG ou WebP. |
| `400` | `LOGO_GRANDE` | `[logo] ...` | A imagem pode ter no máximo 1 MB. |
| `400` | `CORPO_INVALIDO_MARCA` | `ErrorResponse` sem prefixo | Não foi possível ler a identidade da marca. |
| `404` | `LOGO_PADRAO` | `ApiResponse.erro` | A marca usa a logo padrão. |
| `401` | `NAO_AUTENTICADO` | `ApiResponse.erro` | Faça o login para continuar. (`MensagensSessao`) |

`MensagensMarca` tem 11 constantes de recusa (as 11 primeiras linhas da tabela) e as 2 de log do item 14 da pesquisa. Os `400` de campo saem por `FieldValidationException`; o `CORPO_INVALIDO_MARCA`, por tratador no `MarcaController`; o `404`, montado pelo `MarcaController`.

## Cabeçalhos

`GET /api/v1/marca`, `PUT` e `POST .../restauracao` levam `Cache-Control: no-store` (filtro da spec 013), para a página inicial nunca mostrar a identidade antiga guardada pelo navegador.
