# Contrato: publicação automática da produção

Vale para os fluxos do GitHub Actions do `bendito-delivary-api` e do `bendito-delivary-app` que publicam a produção a cada envio para a `main` (FR-014 a FR-021). Decisão do responsável de 11/12/2026: promover para a `main` publica a API e o banco na VPS e a tela no Vercel, sem aprovação manual. A homologação não muda: a `dev` continua indo para o Render e para o `bendito-fogao-homolog`, como hoje.

## Ordem da promoção

1. Promover a `dev` para a `main` no `bendito-delivary-api`.
2. Esperar o fluxo `Publicar a produção` da API terminar verde.
3. Promover a `dev` para a `main` no `bendito-delivary-app`.

A constituição não tem regra de API retrocompatível (Clarifications), por isso a ordem é obrigatória. O fluxo do app confere que a API da produção responde antes de publicar, mas não sabe qual versão dela está no ar.

## Environment `producao`

Criado pelo responsável em cada um dos dois repositórios, com:

- **Ramos permitidos**: só `main` (regra de ramo do environment).
- **Aprovação**: nenhuma. Sem revisores obrigatórios e sem tempo de espera: a promoção para a `main` é a aprovação.
- **Segredos**: só os da tabela abaixo, cadastrados pelo responsável. O agente escreve só os nomes nos fluxos e nunca vê nem grava os valores.

| Repositório | Segredo | Conteúdo |
|---|---|---|
| `bendito-delivary-api` | `VPS_CHAVE_PUBLICACAO` | Chave privada SSH exclusiva da publicação do Bendito Fogão, sem senha, cuja pública está no `authorized_keys` da conta `deploy` com `command=` fixo e `restrict` |
| `bendito-delivary-api` | `VPS_HOST` | Endereço da VPS para o SSH |
| `bendito-delivary-api` | `VPS_KNOWN_HOSTS` | Linha do `known_hosts` com a chave do servidor da VPS, para o SSH conferir o servidor sem aceitar chave desconhecida |
| `bendito-delivary-app` | `VERCEL_TOKEN` | Token da conta do Vercel |
| `bendito-delivary-app` | `VERCEL_ORG_ID` | Identificador da conta do Vercel |
| `bendito-delivary-app` | `VERCEL_PROJECT_ID` | Identificador do projeto `bendito-fogao` |

`VERCEL_ORG_ID` e `VERCEL_PROJECT_ID` não são segredos em sentido estrito, mas ficam no environment para o fluxo não depender de `.vercel/project.json`, que não é versionado.

## Fluxo da API: `.github/workflows/publicar-producao.yml`

- **Disparo**: envio para a `main`.
- **Concorrência**: grupo `publicar-producao`, sem cancelar a execução em andamento; um segundo envio espera o primeiro terminar.
- **Permissões**: `contents: read` e `packages: write`.

| Job | Depende de | Environment | Passos |
|---|---|---|---|
| `testes` | nenhum | nenhum | Chama `testes-api.yml` por `workflow_call` (`mvn --batch-mode verify`) |
| `imagem` | `testes` | nenhum | Entra no `ghcr.io` com o `GITHUB_TOKEN`; `docker/metadata-action` com a marca `sha-<commit>` e o rótulo `org.opencontainers.image.revision`; `docker/build-push-action` com o `Dockerfile` atual para `ghcr.io/ramons02/bendito-delivary-api`; devolve a saída `imagem` = `ghcr.io/ramons02/bendito-delivary-api@sha256:<resumo>` e a escreve no resumo da execução |
| `publicacao` | `imagem` | `producao` | Grava `VPS_CHAVE_PUBLICACAO` num arquivo `600` na pasta temporária do executor e `VPS_KNOWN_HOSTS` num `known_hosts` próprio; roda `ssh -i <arquivo> -o IdentitiesOnly=yes -o StrictHostKeyChecking=yes -o UserKnownHostsFile=<arquivo> deploy@$VPS_HOST "publicar <imagem>"`; o código de saída do `ssh` é o do `publicar.sh`, e qualquer código diferente de `0` deixa o job vermelho; apaga a chave e o `known_hosts` num passo final que roda sempre (`if: always()`) |

O `testes-api.yml` ganha o disparo `workflow_call` e perde o disparo de envio para a `main`, que passa a ser deste fluxo, para os testes não rodarem duas vezes. Os pedidos de merge continuam disparando o `testes-api.yml` como hoje.

O registro da execução mostra só o que o `publicar.sh` escreve (mensagens fixas, resumo e commit) e o resumo da imagem. Nenhum passo imprime segredo; os valores vêm por variável de ambiente do passo, nunca na linha de comando.

### O que o `publicar.sh` faz do outro lado

Descrito no [contrato da VPS](./producao-na-vps.md): confere o outro sistema, baixa a imagem, faz a cópia local de antes da publicação, troca a imagem, sobe a API (o Flyway aplica as migrations novas sobre os dados existentes), confere `CONFERIR_API` em até 120 segundos e volta sozinho à imagem anterior se falhar. Códigos de saída e o que cada um deixa na VPS:

| Código | Mensagem | Estado da produção | Job |
|---|---|---|---|
| `0` | `Publicado: <resumo> (commit <commit>).` | Versão nova no ar | verde |
| `1` | erro de execução (por exemplo, a imagem não baixou) | Versão anterior, nada trocado | vermelho |
| `2` | `Informe a imagem pelo resumo sha256.` | Nada feito | vermelho |
| `3` | `O outro sistema não respondeu. Nada foi feito.` | Nada feito | vermelho |
| `4` | `A versão nova não respondeu. A anterior voltou.` | Versão anterior no ar; migrations novas, se houver, continuam aplicadas | vermelho |
| `5` | `O outro sistema parou de responder. A anterior voltou.` | Versão anterior no ar | vermelho |
| `6` | `A cópia antes da publicação falhou. Nada foi trocado.` | Versão anterior, nada trocado | vermelho |

Uma conexão SSH recusada ou um servidor com chave diferente da do `VPS_KNOWN_HOSTS` deixa o job vermelho antes de qualquer mudança na VPS.

## Fluxo do app: `.github/workflows/publicar-producao.yml`

- **Disparo**: envio para a `main`.
- **Concorrência**: grupo `publicar-producao`, sem cancelar a execução em andamento.
- **Permissões**: `contents: read`.

| Job | Depende de | Environment | Passos |
|---|---|---|---|
| `testes` | nenhum | nenhum | Chama `testes-app.yml` por `workflow_call` (análise estática, formatação, Vitest, construção e Playwright) |
| `publicacao` | `testes` | `producao` | 1. Monta `CONFERIR_API` com `node scripts/endereco-conferencia.js`, que lê o destino de `vercel.producao.json` e troca o fim `/api/:path*` por `/api/v1/marca`. 2. Chama `CONFERIR_API` a cada 5 segundos por até 60 segundos; sem resposta `200`, escreve `A API da produção não respondeu. Nada foi publicado.` e termina vermelho. 3. Instala a linha de comando do Vercel na versão fixada no fluxo. 4. Roda `vercel deploy --prod --local-config vercel.producao.json --token "$VERCEL_TOKEN" --yes`, com `VERCEL_ORG_ID` e `VERCEL_PROJECT_ID` no ambiente do passo. 5. Escreve no resumo da execução `Ambiente: producao`, `Projeto: bendito-fogao` e `Commit: <commit curto>` |

O `testes-app.yml` ganha o disparo `workflow_call` e perde o disparo de envio para a `main`, pelo mesmo motivo da API.

`CONFERIR_API` sai do arquivo versionado, então o endereço interno da API tem uma única fonte no app (`vercel.producao.json`, conferido por `vercelAmbientes.test.js`), sem variável a mais no environment.

## Testes dos fluxos (Artigo XI)

Cada pedido de merge que cria um fluxo traz um teste que lê o arquivo do fluxo como texto e confere: disparo só no envio para a `main`; concorrência no grupo `publicar-producao` sem cancelamento; job `publicacao` com `environment: producao` e dependente da construção ou dos testes; segredos só pelos nomes da tabela acima (`secrets.<nome>`); nenhum segredo em linha de comando nem em `echo`; e, no app, `--local-config vercel.producao.json` com `--prod`.

- **API**: `.github/testes/testar-publicar-producao.sh`, em Bash, rodado por um passo novo do `testes-api.yml` em todo pedido de merge.
- **App**: `tests/unit/publicarProducao.test.js`, em Vitest, que também confere a montagem de `CONFERIR_API` a partir de `vercel.producao.json` pela função pura `enderecoConferencia(configuracao)` exportada de `scripts/endereco-conferencia.js`, usada pelo passo 1 do job `publicacao`.

A prova de ponta a ponta é a execução real, feita pelo responsável: guia rápido, cenários 5, 14 e 15.
