# Contrato: produção do Bendito Fogão na VPS

Vale para os arquivos de `bendito-delivary-infra/producao/`. Os roteiros são escritos pelo agente e rodados pelo responsável, menos o `publicar.sh`, chamado pelo fluxo de publicação da API a cada envio para a `main` ([contrato da publicação automática](./publicacao-automatica.md)). O `copia-seguranca.sh` é chamado pelo `baixar-copia.sh` do responsável e, no modo `--local`, pelo `publicar.sh`; não há agendamento nem armazenamento externo pago (emenda 1.7.0). Nenhum roteiro mostra valor secreto. Os passos de administrador, as mudanças no proxy de entrada, no usuário de publicação, nas redes compartilhadas e no firewall seguem a esteira do `Infra_vps`.

## Pastas na VPS

| Caminho | Conteúdo | Dono e permissão |
|---|---|---|
| `/opt/bendito/prod/compose.yaml` | Composição `bendito-prod` | `root`, `644` |
| `/opt/bendito/prod/.env` | Variáveis da API e do banco, com os segredos | `deploy`, `600` |
| `/opt/bendito/prod/conferencias.env` | Endereços de conferência, sem segredo | `root`, `644` |
| `/opt/bendito/prod/imagem.env` | `IMAGEM_ATUAL` e `IMAGEM_ANTERIOR`, por resumo | `deploy`, `644` |
| `/opt/bendito/bin/` | Os roteiros abaixo | `root`, `755` |
| `/opt/bendito/copia/chave-publica.age.txt` | Chave pública `age` da produção | `root`, `644` |
| `/opt/bendito/copias-locais/` | As 3 cópias locais mais recentes de antes da publicação, sem cifra | `deploy`, `700` na pasta e `600` nos arquivos |
| `/opt/bendito/prod/.trava` | Trava do `publicar.sh` (`flock`), para duas publicações não correrem juntas | `deploy`, `644` |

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
| `CORS_ORIGENS` | `https://bendito-fogao.vercel.app` | não |
| `TZ` | `America/Sao_Paulo` | não |
| `SESSAO_COOKIE_SEGURO` | `true` | não |
| `ADMIN_USUARIO`, `ADMIN_SENHA_HASH` | só antes da troca, para a produção vazia | o resumo, sim |

`VITE_API_URL` não se aplica: a tela usa o repasse. `SERVER_PORT` fica no padrão 8080.

## Roteiros

Códigos de saída comuns: `0` sucesso; `1` falha de execução; `2` argumento ou pré-condição inválida; `3` outro sistema fora do ar antes, nada feito; `4` uma conferência falhou (da API, na publicação, ou dos dados, na restauração), e cada roteiro abaixo diz o que desfaz ou em que estado deixa a produção; `5` outro sistema fora do ar depois e a mudança foi desfeita; `6` só no `publicar.sh`: a cópia de antes da publicação falhou e nada foi trocado.

A conferência do outro sistema chama cada endereço de `CONFERIR_OUTRO_SISTEMA` (lista separada por espaço, em `conferencias.env`) e exige resposta `2xx` ou `3xx` em até 10 segundos. A conferência da API chama `CONFERIR_API` (`https://<IP>.sslip.io/api/v1/marca`) e exige `200`, tentando a cada 5 segundos por até 120 segundos.

### `instalar.sh`

Rodado pelo responsável como administrador, da cópia da `main` do `bendito-delivary-infra`. Copia a composição, os roteiros, `conferencias.env.example` (como `conferencias.env`, só se ainda não existir) e a chave pública para os caminhos acima e cria `/opt/bendito/copias-locais/`, com os donos e permissões da tabela. Nunca sobrescreve `.env`, `conferencias.env` nem `imagem.env`, e nunca apaga as cópias locais. Mostra `Instalado. Arquivos preservados: <lista>.`. Conferido por `testar-instalar.sh`.

### `gravar-env.sh`

Uso: `gravar-env.sh` ou `gravar-env.sh --remover-contas-iniciais`. Pede sem eco `DB_PASSWORD` (duas vezes) e `ADMIN_SENHA_HASH`, recusa resumo que não tenha 60 caracteres e o prefixo `$2a$`, `$2b$` ou `$2y$` (`O resumo precisa ser BCrypt, com 60 caracteres.`), grava o `.env` com `600` e mostra só os nomes gravados. Com `--remover-contas-iniciais`, retira `ADMIN_USUARIO` e `ADMIN_SENHA_HASH` e mostra `Contas iniciais retiradas do .env.`. Conferido por `testar-gravar-env.sh`.

### `publicar.sh`

Uso: `publicar.sh ghcr.io/ramons02/bendito-delivary-api@sha256:<64 hex>`. Chamado pelo job `publicacao` do fluxo da API, que entra pela chave exclusiva da conta `deploy`, cujo `command=` fixo com `restrict` aponta para ele; o pedido chega por `SSH_ORIGINAL_COMMAND`, que só pode ser `publicar <imagem>`. Qualquer outro texto em `SSH_ORIGINAL_COMMAND` é recusado como argumento inválido. O código de saída volta ao fluxo pelo `ssh`: diferente de `0`, o fluxo fica vermelho. Uma segunda chamada espera a primeira terminar (trava `flock`). Passos:

1. Recusa outro formato com `Informe a imagem pelo resumo sha256.` (código 2).
2. Confere o outro sistema; fora do ar, `O outro sistema não respondeu. Nada foi feito.` (código 3).
3. Baixa a imagem e lê o commit do rótulo `org.opencontainers.image.revision`; se a imagem não baixar, sai com código 1 sem cópia e sem troca.
4. Faz a cópia local de antes da publicação com `copia-seguranca.sh --local`; se falhar, `A cópia antes da publicação falhou. Nada foi trocado.` (código 6).
5. Grava `IMAGEM_ANTERIOR` com a atual e `IMAGEM_ATUAL` com a nova; sobe a `bendito-api`. Na subida, o Flyway da imagem nova aplica as migrations que ainda não estão no banco, sobre os dados existentes. O banco não é recriado nem esvaziado.
6. Confere a API; sem resposta, volta à anterior e mostra `A versão nova não respondeu. A anterior voltou.` (código 4). A volta troca só a imagem: uma migration já aplicada continua aplicada, e desfazer dados só pela restauração da cópia local do passo 4, por decisão do responsável.
7. Confere o outro sistema; fora do ar, volta à anterior e mostra `O outro sistema parou de responder. A anterior voltou.` (código 5).
8. Mostra `Publicado: <resumo> (commit <commit>).`.

Na primeira publicação, sem `IMAGEM_ANTERIOR`, a volta para a API e mostra a mesma mensagem. Conferido por `testar-publicar.sh`.

### `copia-seguranca.sh`

Roda na VPS, como `deploy`. Dois modos:

- **Cópia de segurança** (sem argumento), chamada pelo `baixar-copia.sh` por SSH: numa pasta temporária em `/dev/shm`, roda `pg_dump --format=custom` dentro de `bendito-banco` direto para `age -R /opt/bendito/copia/chave-publica.age.txt`, gravando `bendito-prod-AAAAMMDD-HHMMSS.dump.age`; logo depois roda `conferir-contagens.sql` e cifra a saída do mesmo modo como `bendito-prod-AAAAMMDD-HHMMSS.conferencia.age`; escreve na saída padrão um `tar` com os dois arquivos cifrados e apaga a pasta temporária em qualquer saída. Nenhum arquivo sem cifra toca o disco e nada da cópia fica na VPS. Escreve no diário `Cópia feita: <nome> (<bytes> bytes).` ou `Cópia falhou: <etapa>.`, com `<etapa>` igual a `pg_dump`, `conferencia` ou `age`, e sai com código 1 na falha, sem escrever `tar` incompleto.
- **Cópia local** (`--local`), chamada pelo `publicar.sh`: grava `pg_dump --format=custom` em `/opt/bendito/copias-locais/bendito-prod-AAAAMMDD-HHMMSS.dump` com `600`, por um arquivo temporário renomeado só no fim, e depois apaga as cópias locais além das 3 mais recentes. Falha: apaga o temporário, não apaga nenhuma cópia antiga e sai com código 1.

Conferido por `testar-copia-seguranca.sh`.

### `baixar-copia.sh`

Roda na máquina do responsável. Uso: `baixar-copia.sh <pasta>`. Lê a conta de administrador e o endereço da VPS da variável `BENDITO_VPS_SSH` da máquina dele (nunca do repositório), chama `ssh "$BENDITO_VPS_SSH" sudo -u deploy /opt/bendito/bin/copia-seguranca.sh` e extrai o `tar` na pasta com `600`. Confere que vieram os dois arquivos (`.dump.age` e `.conferencia.age`), não vazios; senão apaga o que veio e mostra `A cópia não chegou inteira. Nada foi guardado.` (código 1). Recusa pasta que já tenha arquivos com o mesmo nome base com `A pasta já tem essa cópia. Use outra pasta.` (código 2). Com sucesso, mostra `Cópia baixada: <nome> (<bytes> bytes).`. Conferido por `testar-copia-seguranca.sh`.

### `restaurar-teste.sh`

Uso: `restaurar-teste.sh <cópia.dump.age> <cópia.conferencia.age>`, na máquina do responsável, ou `restaurar-teste.sh --arquivo-local <cópia.dump> <conferência esperada>`, sem cifra, no ensaio na VPS. Com cópia cifrada, pede a chave privada sem eco, guarda-a numa pasta temporária em memória (`/dev/shm`) e a apaga ao fim, e decifra as duas; sobe `bendito-restauro-teste` (`postgres:17`) numa rede própria `internal`, restaura, roda `conferir-contagens.sql` e compara com a conferência que veio junto da cópia (ou, com `--arquivo-local`, com a conferência esperada, sem pedir chave). Não toca o `bendito-banco`. Mostra `Restauração conferida: igual.` (código 0) ou `Restauração diferente da origem.` com o `diff` (código 4), e o tempo total. Remove o contêiner e os arquivos decifrados em qualquer saída. Conferido por `testar-restaurar-teste.sh`.

### `conferir-contagens.sql`

Só leitura. Saída descrita no [modelo de dados](../data-model.md). Conferido por `testar-conferencia.sh`, com PostgreSQL 17 real.

### `copiar-homologacao.sh` (fora da troca desde 11/12/2026)

Guardado no repositório, com os testes; a troca leva só o cardápio, pelo `levar-cardapio.sh` (contrato da troca).

Rodado na máquina do responsável, com `pg_dump` 17. Uso: `copiar-homologacao.sh <pasta de saída>` ou `copiar-homologacao.sh --so-conferencia <pasta de saída>`, que grava só a conferência, sem a cópia. Pede sem eco o endereço externo do banco da homologação, exporta `PGOPTIONS='-c default_transaction_read_only=on'`, roda `pg_dump --format=custom --no-owner --no-acl` e a conferência com a mesma opção, e grava `homologacao.dump` e `homologacao-conferencia.txt` com `600`. Não mostra o endereço. Recusa pasta que já tenha esses arquivos com `A pasta já tem uma cópia. Use outra pasta.` (código 2). Conferido por `testar-copiar-homologacao.sh`.

### `restaurar-producao.sh` (só o `--esvaziar` segue em uso)

Uso: `restaurar-producao.sh <homologacao.dump> <homologacao-conferencia.txt>` ou `restaurar-producao.sh --esvaziar`. Passos:

1. Confere o outro sistema (código 3 se fora do ar).
2. Para a `bendito-api`.
3. Recria o banco vazio (`DROP DATABASE` e `CREATE DATABASE bendito_fogao OWNER bendito`).
4. Com `--esvaziar`, para aqui, deixa a API parada e mostra `Banco da produção esvaziado. API parada.`.
5. Restaura com `pg_restore --no-owner --no-acl --role=bendito`.
6. Roda a conferência e compara com o arquivo da homologação; diferente, mostra `Conferência diferente da homologação.` com o `diff`, deixa a API parada e sai com código 4.
7. Sobe a `bendito-api`, confere a API e o outro sistema e mostra `Produção restaurada e conferida.`.

Conferido por `testar-restaurar-producao.sh`.
