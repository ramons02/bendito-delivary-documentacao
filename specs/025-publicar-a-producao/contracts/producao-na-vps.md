# Contrato: produção do Bendito Fogão na VPS

Vale para os arquivos de `bendito-delivary-infra/producao/`. Os roteiros são escritos pelo agente e rodados pelo responsável. Nenhum roteiro mostra valor secreto. Os passos de administrador, as mudanças no proxy de entrada, no usuário de publicação, nas redes compartilhadas e no firewall seguem a esteira do `Infra_vps`.

## Pastas na VPS

| Caminho | Conteúdo | Dono e permissão |
|---|---|---|
| `/opt/bendito/prod/compose.yaml` | Composição `bendito-prod` | `root`, `644` |
| `/opt/bendito/prod/.env` | Variáveis da API e do banco, com os segredos | `deploy`, `600` |
| `/opt/bendito/prod/conferencias.env` | Endereços de conferência, sem segredo | `root`, `644` |
| `/opt/bendito/prod/imagem.env` | `IMAGEM_ATUAL` e `IMAGEM_ANTERIOR`, por resumo | `deploy`, `644` |
| `/opt/bendito/bin/` | Os roteiros abaixo | `root`, `755` |
| `/opt/bendito/copia/` | `chave-publica.age.txt` e a configuração do `rclone` com a credencial do R2 | `root`, `600` na configuração |

## Composição `bendito-prod`

| Serviço | Imagem | Redes | Volume | Limites | Portas |
|---|---|---|---|---|---|
| `bendito-api` | `${IMAGEM_ATUAL}` (`ghcr.io/ramons02/bendito-delivary-api@sha256:...`) | `bendito_borda`, `bendito_interna` | nenhum | `mem_limit: 1g`, `cpus: 1.0` | nenhuma |
| `bendito-banco` | `postgres:17` por resumo, com `env_file: .env` (a imagem usa só as `POSTGRES_*`) | `bendito_interna` | `bendito_prod_banco` | `mem_limit: 512m`, `cpus: 0.5` | nenhuma |

- `bendito_interna`: criada pela composição com `internal: true`.
- `bendito_borda`: externa à composição, criada pelo responsável e ligada só ao Caddy e à `bendito-api`.
- A `bendito-api` também lê `env_file: .env`.
- Todo roteiro chama a composição como `docker compose -p bendito-prod --env-file /opt/bendito/prod/imagem.env -f /opt/bendito/prod/compose.yaml`, para `IMAGEM_ATUAL` vir do `imagem.env` e o `.env` com segredos não ser lido para interpolação.
- `restart: unless-stopped` nos dois serviços. Nenhum `ports:`, nenhum `network_mode: host`, nenhum volume de outra composição.
- Conferido por `testar-compose.sh`.

## Variáveis do `.env`

Os nomes são os de `variaveis.md`. Valores da produção:

| Variável | Valor | Secreta |
|---|---|---|
| `DB_URL` | `jdbc:postgresql://bendito-banco:5432/bendito_fogao` | não |
| `DB_USER`, `POSTGRES_USER` | `bendito` | não |
| `DB_PASSWORD`, `POSTGRES_PASSWORD` | o mesmo valor, gerado pelo responsável | sim |
| `POSTGRES_DB` | `bendito_fogao` | não |
| `CORS_ORIGENS` | `https://bendito-fogao-caixa.vercel.app` | não |
| `TZ` | `America/Sao_Paulo` | não |
| `SESSAO_COOKIE_SEGURO` | `true` | não |
| `ADMIN_USUARIO`, `ADMIN_SENHA_HASH` | só antes da troca, para a produção vazia | o resumo, sim |

`VITE_API_URL` não se aplica: a tela usa o repasse. `SERVER_PORT` fica no padrão 8080.

## Roteiros

Códigos de saída comuns: `0` sucesso; `1` falha de execução; `2` argumento ou pré-condição inválida; `3` outro sistema fora do ar antes, nada feito; `4` uma conferência falhou (da API, na publicação, ou dos dados, na restauração), e cada roteiro abaixo diz o que desfaz ou em que estado deixa a produção; `5` outro sistema fora do ar depois e a mudança foi desfeita.

A conferência do outro sistema chama cada endereço de `CONFERIR_OUTRO_SISTEMA` (lista separada por espaço, em `conferencias.env`) e exige resposta `2xx` ou `3xx` em até 10 segundos. A conferência da API chama `CONFERIR_API` (`https://bendito-api.optisw.com/api/v1/marca`) e exige `200`, tentando a cada 5 segundos por até 120 segundos.

### `instalar.sh`

Rodado pelo responsável como administrador, da cópia da `main` do `bendito-delivary-infra`. Copia a composição, os roteiros, `conferencias.env.example` (como `conferencias.env`, só se ainda não existir), a chave pública e as unidades do agendamento para os caminhos acima, com os donos e permissões da tabela. Nunca sobrescreve `.env`, `conferencias.env`, `imagem.env` nem a configuração do `rclone`. Mostra `Instalado. Arquivos preservados: <lista>.`. Conferido por `testar-instalar.sh`.

### `gravar-env.sh`

Uso: `gravar-env.sh` ou `gravar-env.sh --remover-contas-iniciais`. Pede sem eco `DB_PASSWORD` (duas vezes) e `ADMIN_SENHA_HASH`, recusa resumo que não tenha 60 caracteres e o prefixo `$2a$`, `$2b$` ou `$2y$` (`O resumo precisa ser BCrypt, com 60 caracteres.`), grava o `.env` com `600` e mostra só os nomes gravados. Com `--remover-contas-iniciais`, retira `ADMIN_USUARIO` e `ADMIN_SENHA_HASH` e mostra `Contas iniciais retiradas do .env.`. Conferido por `testar-gravar-env.sh`.

### `publicar.sh`

Uso: `publicar.sh ghcr.io/ramons02/bendito-delivary-api@sha256:<64 hex>`. Chamado pela chave exclusiva da conta `deploy`, cujo `command=` fixo aponta para ele, lê o pedido de `SSH_ORIGINAL_COMMAND`, que só pode ser `publicar <imagem>`; o responsável roda `ssh -i <chave do Bendito> deploy@<VPS> publicar <imagem>`. Qualquer outro texto em `SSH_ORIGINAL_COMMAND` é recusado como argumento inválido. Passos:

1. Recusa outro formato com `Informe a imagem pelo resumo sha256.` (código 2).
2. Confere o outro sistema; fora do ar, `O outro sistema não respondeu. Nada foi feito.` (código 3).
3. Baixa a imagem e lê o commit do rótulo `org.opencontainers.image.revision`.
4. Grava `IMAGEM_ANTERIOR` com a atual e `IMAGEM_ATUAL` com a nova; sobe a `bendito-api`.
5. Confere a API; sem resposta, volta à anterior e mostra `A versão nova não respondeu. A anterior voltou.` (código 4).
6. Confere o outro sistema; fora do ar, volta à anterior e mostra `O outro sistema parou de responder. A anterior voltou.` (código 5).
7. Mostra `Publicado: <resumo> (commit <commit>).`.

Na primeira publicação, sem `IMAGEM_ANTERIOR`, a volta para a API e mostra a mesma mensagem. Conferido por `testar-publicar.sh`.

### `copia-seguranca.sh`

Chamado por `bendito-copia-seguranca.service`, disparado por `bendito-copia-seguranca.timer` (`OnCalendar=*-*-* 03:00:00 America/Sao_Paulo`, `Persistent=true`), ou à mão pelo responsável. Passos: `pg_dump --format=custom` dentro de `bendito-banco`, cifrado com `age -R chave-publica.age.txt`, enviado com `rclone` para `r2:<local>/bendito/prod/bendito-prod-AAAAMMDD-HHMMSS.dump.age`; logo depois, roda `conferir-contagens.sql`, cifra a saída do mesmo modo e a envia como `bendito-prod-AAAAMMDD-HHMMSS.conferencia.age`; com os dois envios confirmados, apaga as cópias além das 7 mais recentes, com as conferências delas. Nenhum arquivo sem cifra fica em disco. Escreve no diário `Cópia enviada: <arquivo> (<bytes> bytes).` ou `Cópia falhou: <etapa>.`, com `<etapa>` igual a `pg_dump`, `conferencia`, `age`, `envio` ou `limpeza`. Falha em qualquer etapa antes da `limpeza` não apaga nada. Conferido por `testar-copia-seguranca.sh`.

### `restaurar-teste.sh`

Uso: `restaurar-teste.sh [<arquivo no R2>]` ou `restaurar-teste.sh --arquivo-local <cópia.dump> <conferência esperada>`. Sem argumento, usa a cópia mais recente. Baixa a cópia e a conferência dela, pede a chave privada sem eco, guarda-a em `/dev/shm` e a apaga ao fim, decifra as duas, sobe `bendito-restauro-teste` (`postgres:17`) numa rede própria `internal`, restaura, roda `conferir-contagens.sql` e compara com a conferência guardada junto da cópia (ou, com `--arquivo-local`, com a conferência esperada, sem pedir chave). Não toca o `bendito-banco`. Mostra `Restauração conferida: igual.` (código 0) ou `Restauração diferente da origem.` com o `diff` (código 4), e o tempo total. Remove o contêiner e os arquivos em qualquer saída. Conferido por `testar-restaurar-teste.sh`.

### `conferir-contagens.sql`

Só leitura. Saída descrita no [modelo de dados](../data-model.md). Conferido por `testar-conferencia.sh`, com PostgreSQL 17 real.

### `copiar-homologacao.sh`

Rodado na máquina do responsável, com `pg_dump` 17. Uso: `copiar-homologacao.sh <pasta de saída>` ou `copiar-homologacao.sh --so-conferencia <pasta de saída>`, que grava só a conferência, sem a cópia. Pede sem eco o endereço externo do banco da homologação, exporta `PGOPTIONS='-c default_transaction_read_only=on'`, roda `pg_dump --format=custom --no-owner --no-acl` e a conferência com a mesma opção, e grava `homologacao.dump` e `homologacao-conferencia.txt` com `600`. Não mostra o endereço. Recusa pasta que já tenha esses arquivos com `A pasta já tem uma cópia. Use outra pasta.` (código 2). Conferido por `testar-copiar-homologacao.sh`.

### `restaurar-producao.sh`

Uso: `restaurar-producao.sh <homologacao.dump> <homologacao-conferencia.txt>` ou `restaurar-producao.sh --esvaziar`. Passos:

1. Confere o outro sistema (código 3 se fora do ar).
2. Para a `bendito-api`.
3. Recria o banco vazio (`DROP DATABASE` e `CREATE DATABASE bendito_fogao OWNER bendito`).
4. Com `--esvaziar`, para aqui, deixa a API parada e mostra `Banco da produção esvaziado. API parada.`.
5. Restaura com `pg_restore --no-owner --no-acl --role=bendito`.
6. Roda a conferência e compara com o arquivo da homologação; diferente, mostra `Conferência diferente da homologação.` com o `diff`, deixa a API parada e sai com código 4.
7. Sobe a `bendito-api`, confere a API e o outro sistema e mostra `Produção restaurada e conferida.`.

Conferido por `testar-restaurar-producao.sh`.
