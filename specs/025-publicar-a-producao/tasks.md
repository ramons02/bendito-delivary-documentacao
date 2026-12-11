# Tarefas: Publicar a produção

**Entrada**: Documentos de desenho em `/specs/025-publicar-a-producao/`
**Pré-requisitos**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)
**Dependência de história**: as HU-001 a HU-024 implementadas e publicadas na homologação, e a emenda 1.6.0 da constituição mesclada. A HU-024 entrega as contas no banco, as contas iniciais por variável e a leitura aberta da marca (`GET /api/v1/marca`), usada como conferência; a tela Contas, usada na janela para criar as contas do cliente; e as rotas do cardápio, usadas pelo `levar-cardapio.sh`.

**Testes**: Obrigatórios pelo Artigo XI da constituição, no mesmo pedido de merge do que cobrem. Nenhuma tela muda, então não há teste Playwright novo.

**Organização**: seis pedidos de merge do agente e os passos do responsável. Cada tarefa traz quem a faz: **[Agente]** escreve arquivos nos repositórios, sem acessar a VPS, o Render, o Vercel nem os bancos; **[Responsável]** faz os passos de administrador da VPS (pela esteira do `Infra_vps`), do cofre de senhas, do Vercel, do environment `producao` e dos segredos do GitHub, as mesclas, as promoções para a `main` (que publicam a produção sozinhas) e a janela de domingo.

## Formato: `[ID] [P?] [Story] [Quem] Descrição`

- **[P]**: pode rodar em paralelo, em arquivos diferentes e sem dependência de tarefa incompleta.
- **[Story]**: história de usuário: US1 (produção no ar), US2 (convivência com o FisioClinic), US3 (cópia de segurança), US4 (troca de domingo), US5 (publicação de versões).

## Convenções de caminho

- Front-end: `bendito-delivary-app/`.
- API: `bendito-delivary-api/`.
- Infra: `bendito-delivary-infra/`; os roteiros ficam em `bendito-delivary-infra/producao/` e os testes em `bendito-delivary-infra/producao/testes/`.
- Documentação: `bendito-delivary-documentacao/`.

---

## Fase 1: Decisões (Responsável)

- [X] T001 [Responsável] Confirmar ou trocar os itens A confirmar que mudam arquivos: informar o IP público da VPS para o endereço interno da API (`<IP>.sslip.io`, já decidido) e confirmar o acesso direto à API (spec, Clarifications), e informar ao agente o endereço escolhido antes dos pedidos 1 e 3
- [X] T002 [Responsável] Fazer, pela esteira do `Infra_vps`, a emenda única da constituição de lá já decidida em 11/12/2026 (VPS com vários sistemas isolados, cada um com projeto Docker, rede, banco e chave de publicação próprios; o `Infra_vps` cuida só do comum: Caddy, firewall, usuário `deploy` e a máquina; as regras do Bendito Fogão ficam no `bendito-delivary-infra`) e a spec da hospedagem, com os pontos do item 17 da [pesquisa](./research.md); nada é editado no `Infra_vps` por esta spec

**Checkpoint**: endereço definido; emenda do `Infra_vps` em andamento na esteira de lá.

---

# Pedido de merge 1: repasse por ambiente e publicação da tela (`bendito-delivary-app`)

Executa, pelos testes, os cenários 1, 4 e 14 do guia rápido. Depende de T001.

## Fase 2: História 5 e História 1 na tela (Prioridade: P1 e P2)

- [X] T003 [P] [US5] [Agente] Criar `vercel.producao.json` igual ao `vercel.json` em tudo, menos o `destination` do repasse, que passa a ser `https://<endereço do T001>/api/:path*`, conforme o [contrato de repasse](./contracts/repasse-por-ambiente.md), em `bendito-delivary-app/vercel.producao.json`
- [X] T004 [US5] [Agente] Criar o roteiro `publicar-tela.js` com a função pura exportada `planoPublicacao({ ambiente, ramo, arvoreLimpa })` (tabela de ambientes e as quatro recusas na ordem do contrato, com as mensagens fixas do FR-007) e a execução: leitura do ramo, da árvore e do commit pelo `git`, `vercel link --yes --project <projeto>` (conferir a opção na versão instalada; sem ela, usar `VERCEL_ORG_ID` e `VERCEL_PROJECT_ID`, item 3 da pesquisa), `vercel deploy --prod --local-config <configuracao>` e as linhas `Ambiente:`, `Projeto:` e `Commit:`; recusa com código 2 sem chamar o Vercel; a execução só roda quando o arquivo é chamado direto (`import.meta.url` igual ao arquivo de `process.argv[1]`), para o teste importar a função sem publicar, em `bendito-delivary-app/scripts/publicar-tela.js`
- [X] T005 [P] [Agente] Acrescentar `.vercel/` ao `bendito-delivary-app/.gitignore`
- [X] T006 [P] [US5] [Agente] Teste `vercelAmbientes.test.js` (lendo os dois arquivos com `node:fs`): os dois arquivos têm as mesmas chaves e valores menos o destino; uma única regra com origem `/api/:path*`; destinos por `https://` terminados em `/api/:path*`; o da homologação em `onrender.com`; o da produção fora de `onrender.com` e igual ao endereço do T001, em `bendito-delivary-app/tests/unit/vercelAmbientes.test.js`, dependente de T003
- [X] T007 [US5] [Agente] Teste `publicarTela.test.js` (importa só a função pura, sem executar o roteiro): `producao` na `main` com árvore limpa devolve `bendito-fogao` e `vercel.producao.json`; `homologacao` na `dev` devolve `bendito-fogao-homolog` e `vercel.json`; as quatro recusas com as mensagens exatas, e a ordem conferida com mais de uma falha ao mesmo tempo (ambiente desconhecido com árvore suja recusa pelo ambiente; produção na `dev` com árvore suja recusa pelo ramo), em `bendito-delivary-app/tests/unit/publicarTela.test.js`, dependente de T004
- [X] T008 [P] [US5] [Agente] Criar `endereco-conferencia.js` com a função pura exportada `enderecoConferencia(configuracao)`, que pega o destino da única regra de repasse e troca o fim `/api/:path*` por `/api/v1/marca` (recusa destino fora desse formato), e a execução que lê `vercel.producao.json` e escreve o endereço, só quando chamado direto, conforme o [contrato da publicação automática](./contracts/publicacao-automatica.md), em `bendito-delivary-app/scripts/endereco-conferencia.js`
- [X] T009 [US5] [Agente] Acrescentar o disparo `workflow_call` ao fluxo de testes e retirar dele o disparo de envio para a `main`, que passa a ser do fluxo de publicação, mantendo os pedidos de merge como hoje, em `bendito-delivary-app/.github/workflows/testes-app.yml`
- [X] T010 [US5] [Agente] Criar o fluxo `publicar-producao.yml` conforme o contrato: disparo no envio para a `main`, concorrência `publicar-producao` sem cancelamento, job `testes` chamando `testes-app.yml`, job `publicacao` com `environment: producao` que monta `CONFERIR_API` com `node scripts/endereco-conferencia.js`, espera `200` por até 60 segundos (senão `A API da produção não respondeu. Nada foi publicado.` e vermelho), instala a linha de comando do Vercel em versão fixada, roda `vercel deploy --prod --local-config vercel.producao.json --token "$VERCEL_TOKEN" --yes` com `VERCEL_ORG_ID` e `VERCEL_PROJECT_ID` do environment e escreve `Ambiente:`, `Projeto:` e `Commit:` no resumo da execução, sem mostrar segredo, em `bendito-delivary-app/.github/workflows/publicar-producao.yml`, dependente de T008 e T009
- [X] T011 [US5] [Agente] Teste `publicarProducao.test.js`: `enderecoConferencia` com o `vercel.producao.json` real devolve `https://<endereço do T001>/api/v1/marca` e recusa destino fora do formato; o texto do fluxo tem disparo só no envio para a `main`, concorrência sem cancelamento, `environment: producao` no job que publica, dependência do job de testes, os três segredos só por `secrets.VERCEL_TOKEN`, `secrets.VERCEL_ORG_ID` e `secrets.VERCEL_PROJECT_ID`, nenhum `echo` de segredo, `--prod` e `--local-config vercel.producao.json`, em `bendito-delivary-app/tests/unit/publicarProducao.test.js`, dependente de T008 e T010
- [X] T012 [Agente] Acrescentar a seção `Publicação` ao README do app: os dois ambientes, os dois arquivos, a publicação automática da produção a cada envio para a `main` (depois da API, com a conferência `CONFERIR_API`), os segredos do environment `producao` só pelos nomes, `node scripts/publicar-tela.js <homologacao|producao>` para a homologação e como reserva da produção, e a regra de que o destino de cada ambiente não muda na promoção, em `bendito-delivary-app/README.md`
- [X] T013 [Agente] Conferência final do pedido 1: `npm run lint`, `npm run format:check`, `npm test` e `npm run build` verdes, e busca de segredos e do Artigo IV nos arquivos alterados, em `bendito-delivary-app/`, dependente de T003 a T012

**Checkpoint**: repasse por ambiente pronto; a tela da produção publicada sozinha a cada envio para a `main`, depois de a API responder; o roteiro manual fica para a homologação e como reserva.

---

# Pedido de merge 2: imagem e publicação da API na VPS (`bendito-delivary-api`)

Executa, pelos testes, a forma do fluxo; a publicação real é o cenário 5 e o 15, depois da promoção.

## Fase 3: História 5 na API (Prioridade: P2)

- [X] T014 [US5] [Agente] Criar o fluxo `publicar-producao.yml` conforme o [contrato da publicação automática](./contracts/publicacao-automatica.md): disparo no envio para a `main`, concorrência `publicar-producao` sem cancelamento, permissões `contents: read` e `packages: write`; job `testes` chamando `testes-api.yml`; job `imagem` com login no registro pelo `GITHUB_TOKEN`, `docker/metadata-action` com a marca `sha-<commit>` e o rótulo `org.opencontainers.image.revision`, `docker/build-push-action` com o `Dockerfile` atual para `ghcr.io/ramons02/bendito-delivary-api` e a saída `imagem` pelo resumo `sha256`, escrita no resumo da execução; job `publicacao` com `environment: producao`, que grava `VPS_CHAVE_PUBLICACAO` e `VPS_KNOWN_HOSTS` em arquivos `600` na pasta temporária, roda `ssh` com `IdentitiesOnly=yes` e `StrictHostKeyChecking=yes` para `deploy@$VPS_HOST` com `publicar <imagem>`, termina vermelho com qualquer código diferente de `0` e apaga os arquivos num passo final que roda sempre, sem mostrar segredo, em `bendito-delivary-api/.github/workflows/publicar-producao.yml`
- [X] T015 [US5] [Agente] Acrescentar ao fluxo de testes o disparo `workflow_call` e um passo que roda `.github/testes/testar-publicar-producao.sh`, e retirar dele o disparo de envio para a `main`, que passa a ser do fluxo de publicação, mantendo os pedidos de merge como hoje, em `bendito-delivary-api/.github/workflows/testes-api.yml`
- [X] T016 [US5] [Agente] Teste `testar-publicar-producao.sh`, em Bash, lendo o texto do fluxo: disparo só no envio para a `main`; concorrência sem cancelamento; `publicacao` dependente de `imagem`, que depende de `testes`; `environment: producao` só no job que entra na VPS; os três segredos só por `secrets.VPS_CHAVE_PUBLICACAO`, `secrets.VPS_HOST` e `secrets.VPS_KNOWN_HOSTS`; `StrictHostKeyChecking=yes`; imagem passada pelo resumo `@sha256:`; nenhum `echo` de segredo; passo de limpeza com `if: always()`, em `bendito-delivary-api/.github/testes/testar-publicar-producao.sh`, dependente de T014
- [X] T017 [Agente] Acrescentar a seção `Imagem e publicação da produção` ao README da API: o fluxo e os seus três jobs, o pacote público, os segredos do environment `producao` só pelos nomes, o que cada código do `publicar.sh` deixa na VPS, as migrations aplicadas na subida com os dados preservados, a cópia de antes da publicação e a ordem da promoção (API antes do app), em `bendito-delivary-api/README.md`
- [X] T018 [Agente] Conferência final do pedido 2: `mvn --batch-mode verify` e `testar-publicar-producao.sh` verdes, e busca de segredos e do Artigo IV nos arquivos alterados, em `bendito-delivary-api/`, dependente de T014 a T017

**Checkpoint**: cada envio para a `main` gera uma imagem com resumo e commit e a publica na VPS, com volta automática e fluxo vermelho na falha.

---

# Pedido de merge 3: produção na VPS, cópia e troca (`bendito-delivary-infra`)

Executa, pelos testes, os cenários 3, 5 a 13 e 15. Depende de T001.

## Fase 4: Preparação dos testes da infra

- [X] T019 [Agente] Criar o apoio dos testes: `apoio/falsos.sh` com `docker`, `curl`, `ssh`, `tar`, `age`, `pg_dump`, `pg_restore`, `psql`, `systemd-cat` e `git` falsos, que registram as chamadas num arquivo e devolvem respostas configuráveis por variável; e `rodar-testes.sh`, que roda todos os `testar-*.sh` e termina com falha se algum falhar, em `bendito-delivary-infra/producao/testes/apoio/falsos.sh` e `bendito-delivary-infra/producao/testes/rodar-testes.sh`
- [X] T020 [Agente] Criar a esteira `testes-infra.yml`: em pedido de merge para `dev` e `main` e no envio para a `main`, roda `shellcheck` em `producao/*.sh` e `producao/testes/**/*.sh` e depois `producao/testes/rodar-testes.sh`, com o Docker do executor para o `testar-conferencia.sh`, em `bendito-delivary-infra/.github/workflows/testes-infra.yml`, dependente de T019

## Fase 5: Histórias 1 e 2 na VPS (Prioridade: P1)

- [X] T021 [US1] [US2] [Agente] Criar a composição `bendito-prod` conforme o [contrato da VPS](./contracts/producao-na-vps.md): `bendito-api` (imagem `${IMAGEM_ATUAL}` de `imagem.env`, `env_file: .env`, redes `bendito_borda` externa e `bendito_interna`, `mem_limit: 1g`, `cpus: 1.0`) e `bendito-banco` (`postgres:17` por resumo, `env_file: .env`, volume `bendito_prod_banco`, só `bendito_interna` com `internal: true`, `mem_limit: 512m`, `cpus: 0.5`), `restart: unless-stopped`, sem `ports:`; e a forma única de chamar a composição (`-p bendito-prod --env-file imagem.env`), usada por todos os roteiros, em `bendito-delivary-infra/producao/compose.yaml`
- [X] T022 [P] [US2] [Agente] Criar `conferencias.env.example` com `CONFERIR_API=https://<endereço do T001>/api/v1/marca` e `CONFERIR_OUTRO_SISTEMA` com o endereço público de exemplo do FisioClinic e o comentário de que o responsável confere a lista, em `bendito-delivary-infra/producao/conferencias.env.example`
- [X] T023 [US1] [US2] [Agente] Teste `testar-compose.sh`: nenhum `ports:` nem `network_mode`; banco só em `bendito_interna`, que é `internal`; API nas duas redes; limites de memória e processador nos dois serviços; imagens por resumo ou variável; nenhuma variável secreta escrita na composição; `docker compose config` sem erro quando o `docker` real existe, em `bendito-delivary-infra/producao/testes/testar-compose.sh`, dependente de T019 e T021
- [X] T024 [US1] [Agente] Criar `gravar-env.sh` conforme o contrato: valores não secretos do modelo, `DB_PASSWORD` duas vezes e `ADMIN_SENHA_HASH` sem eco, recusa do resumo fora do formato com `O resumo precisa ser BCrypt, com 60 caracteres.`, `.env` com `600`, saída só com os nomes; `--remover-contas-iniciais` retira `ADMIN_USUARIO` e `ADMIN_SENHA_HASH` e mostra `Contas iniciais retiradas do .env.`, em `bendito-delivary-infra/producao/gravar-env.sh`
- [X] T025 [US1] [Agente] Teste `testar-gravar-env.sh`: `.env` com `600` e as variáveis do contrato, `DB_PASSWORD` igual a `POSTGRES_PASSWORD`, recusa do resumo inválido e da senha repetida diferente, nenhum valor secreto na saída, `--remover-contas-iniciais` sem tocar as outras linhas, em `bendito-delivary-infra/producao/testes/testar-gravar-env.sh`, dependente de T019 e T024
- [X] T026 [US2] [Agente] Criar `instalar.sh` conforme o contrato: copia para `/opt/bendito/` (raiz configurável por variável para o teste) com donos e permissões da tabela, cria `conferencias.env` só se não existir e a pasta `copias-locais/` com `700`, nunca sobrescreve `.env`, `conferencias.env` nem `imagem.env`, nunca apaga cópias locais, e mostra `Instalado. Arquivos preservados: <lista>.`, em `bendito-delivary-infra/producao/instalar.sh`
- [X] T027 [US2] [Agente] Teste `testar-instalar.sh`: instalação numa raiz temporária, permissões conferidas, segunda instalação com `.env`, `conferencias.env` e `imagem.env` alterados e uma cópia local que continuam iguais, em `bendito-delivary-infra/producao/testes/testar-instalar.sh`, dependente de T019 e T026
- [X] T028 [US2] [US5] [Agente] Criar `publicar.sh` conforme o [contrato da VPS](./contracts/producao-na-vps.md): pedido lido do argumento ou de `SSH_ORIGINAL_COMMAND` (só `publicar <imagem>`, enviado pelo fluxo da API), formato da imagem, conferência do outro sistema antes, download da imagem e rótulo do commit, cópia de antes da publicação por `copia-seguranca.sh --antes-de-publicar` (falha: código 6, nada trocado), `IMAGEM_ANTERIOR` e `IMAGEM_ATUAL`, subida da `bendito-api` (o Flyway aplica as migrations novas sobre os dados existentes), conferência da API a cada 5 segundos por até 120, conferência do outro sistema depois, volta à anterior (ou parada na primeira publicação), trava para duas publicações não correrem juntas e as mensagens e códigos 0 a 6, em `bendito-delivary-infra/producao/publicar.sh`
- [X] T029 [US2] [US5] [Agente] Teste `testar-publicar.sh`: publicação com sucesso e a linha `Publicado:` com o commit; recusa de `:latest` (código 2); pedido por `SSH_ORIGINAL_COMMAND` aceito e outro texto nele recusado (código 2); outro sistema fora antes, sem chamar o `docker` (código 3); imagem que não baixa, sem cópia e sem troca (código 1); cópia de antes da publicação chamada antes da troca da imagem e, com falha, nada trocado (código 6); API sem resposta, volta à anterior (código 4); outro sistema fora depois, volta à anterior (código 5); primeira publicação sem anterior, API parada; nenhum comando que recrie ou esvazie o banco, em `bendito-delivary-infra/producao/testes/testar-publicar.sh`, dependente de T019 e T028

## Fase 6: História 3 e História 4 na VPS (Prioridade: P1)

- [X] T030 [US3] [US4] [Agente] Criar a conferência só de leitura com a saída do [modelo de dados](./data-model.md): sete linhas `tabela`, `migration`, `ultimo_lancamento` e uma linha `dia` por dia com lançamentos, vendas, despesas, sangrias e estornados pelas regras do Artigo VIII, em `bendito-delivary-infra/producao/conferir-contagens.sql`
- [X] T031 [US3] [US4] [Agente] Teste `testar-conferencia.sh`: sobe `postgres:17` em contêiner, cria as colunas usadas das tabelas e o histórico do Flyway, carrega uma massa com dois dias (um encerrado e um em andamento), venda estornada, despesa, sangria e um dia sem lançamento, roda a conferência e compara com a saída esperada escrita no teste; segundo banco com um valor trocado dá `diff` diferente, em `bendito-delivary-infra/producao/testes/testar-conferencia.sh`, dependente de T019 e T030
- [X] T032 [US3] [US5] [Agente] Criar `copia-seguranca.sh` conforme o contrato: modo de cópia de segurança (sem argumento) com `pg_dump --format=custom` no contêiner do banco direto para `age -R`, conferência no mesmo momento também cifrada, os dois arquivos `bendito-prod-AAAAMMDD-HHMMSS.dump.age` e `.conferencia.age` numa pasta temporária em `/dev/shm`, `tar` na saída padrão, pasta temporária apagada em qualquer saída, nada sem cifra em disco e nada da cópia deixado na VPS, linhas do diário `Cópia feita:` e `Cópia falhou: <etapa>.`; e modo `--local`, com `pg_dump` em `/opt/bendito/copias-locais/` por arquivo temporário renomeado no fim, `600`, e limpeza além das 3 mais recentes só depois do sucesso, em `bendito-delivary-infra/producao/copia-seguranca.sh`
- [X] T033 [P] [US3] [Agente] Criar `baixar-copia.sh` conforme o contrato, para a máquina do responsável: conta e endereço da VPS lidos de `BENDITO_VPS_SSH` (nunca gravados), `ssh ... sudo -u deploy /opt/bendito/bin/copia-seguranca.sh`, `tar` extraído na pasta pedida com `600`, conferência dos dois arquivos não vazios (senão apaga o que veio, `A cópia não chegou inteira. Nada foi guardado.`, código 1), recusa de pasta com a mesma cópia (`A pasta já tem essa cópia. Use outra pasta.`, código 2) e `Cópia baixada: <nome> (<bytes> bytes).`, em `bendito-delivary-infra/producao/baixar-copia.sh`
- [X] T034 [US3] [Agente] Teste `testar-copia-seguranca.sh`: no `copia-seguranca.sh`, nomes da cópia e da conferência, `age` chamado antes de qualquer gravação, `tar` com os dois arquivos cifrados, pasta temporária vazia ao fim também na falha, falha em `pg_dump`, na conferência ou em `age` escreve a etapa e não escreve `tar`, nenhum dado do banco no diário, `--local` com quatro cópias que viram três e falha que não apaga nenhuma; no `baixar-copia.sh`, `ssh` chamado com `sudo -u deploy` e o endereço só da variável, arquivos com `600`, `tar` incompleto apagado (código 1) e pasta com a mesma cópia recusada (código 2), em `bendito-delivary-infra/producao/testes/testar-copia-seguranca.sh`, dependente de T019, T032 e T033
- [X] T035 [US3] [US4] [Agente] Criar `restaurar-teste.sh` conforme o contrato: cópia cifrada e conferência dela passadas como arquivos locais, chave privada sem eco em pasta temporária em `/dev/shm`, contêiner `bendito-restauro-teste` numa rede `internal`, restauração, conferência comparada com a que veio junto da cópia, modo `--arquivo-local <cópia.dump> <conferência esperada>` sem chave, mensagens `Restauração conferida: igual.` e `Restauração diferente da origem.`, tempo total e limpeza do contêiner, da chave e dos arquivos decifrados em qualquer saída, em `bendito-delivary-infra/producao/restaurar-teste.sh`
- [X] T036 [US3] [US4] [Agente] Teste `testar-restaurar-teste.sh`: conferência igual (código 0) e diferente (código 4 com o `diff`), contêiner, chave e arquivos decifrados removidos também na falha, `--arquivo-local` sem pedir chave, nenhum comando sobre o contêiner `bendito-banco`, em `bendito-delivary-infra/producao/testes/testar-restaurar-teste.sh`, dependente de T019 e T035
- [X] T037 [US4] [Agente] Criar `copiar-homologacao.sh` conforme o contrato: endereço pedido sem eco e nunca mostrado, `PGOPTIONS='-c default_transaction_read_only=on'`, `pg_dump --format=custom --no-owner --no-acl`, conferência com a mesma opção, arquivos com `600`, recusa de pasta com cópia (`A pasta já tem uma cópia. Use outra pasta.`) e o modo `--so-conferencia`, em `bendito-delivary-infra/producao/copiar-homologacao.sh`
- [X] T038 [US4] [Agente] Teste `testar-copiar-homologacao.sh`: `pg_dump` e `psql` chamados com a opção só de leitura, endereço fora da saída e do registro dos falsos, permissões `600`, recusa da pasta com cópia (código 2), `--so-conferencia` sem chamar o `pg_dump`, em `bendito-delivary-infra/producao/testes/testar-copiar-homologacao.sh`, dependente de T019 e T037
- [X] T039 [US4] [Agente] Criar `restaurar-producao.sh` conforme o contrato: conferência do outro sistema, API parada, banco recriado vazio, `--esvaziar` parando ali, `pg_restore --no-owner --no-acl --role=bendito`, conferência comparada com a da homologação (código 4 e API parada se diferente), subida da API e conferências finais, com as mensagens fixas, em `bendito-delivary-infra/producao/restaurar-producao.sh`
- [X] T040 [US4] [Agente] Teste `testar-restaurar-producao.sh`: ordem das chamadas (parar, recriar, restaurar, conferir, subir); `--esvaziar`; conferência diferente deixa a API parada (código 4); outro sistema fora antes não chama nada (código 3), em `bendito-delivary-infra/producao/testes/testar-restaurar-producao.sh`, dependente de T019 e T039
- [X] T041 [US4] [Agente] Escrever o roteiro da troca a partir do [contrato](./contracts/roteiro-da-troca.md): portões, passos da janela, volta, ponto sem volta, depois da janela e a seção de registro da janela (campos do modelo de dados), em `bendito-delivary-infra/producao/roteiro-da-troca.md`

## Fase 7: Documentação da infra (FR-037)

- [X] T042 [Agente] Escrever o guia da produção: arquitetura (Vercel, endereço interno, Caddy, composição), montagem pela esteira do `Infra_vps` com o que é de cada repositório, `instalar.sh`, `gravar-env.sh`, publicação automática pelos fluxos da API e do app, com a ordem da promoção e o que cada código do `publicar.sh` deixa na VPS, e a publicação manual de reserva com `publicar-tela.js`, cópia de segurança sob demanda com `baixar-copia.sh` (quando o responsável ou o cliente pedir, depois da troca e antes de mudança de infraestrutura), restauração de teste antes da troca e depois de cada mudança de infraestrutura, cópias locais de antes da publicação e o CSV mensal do cliente, em `bendito-delivary-infra/producao/README.md`
- [X] T043 [P] [Agente] Atualizar o modelo da produção com os valores do contrato sem segredo (`DB_URL` no `bendito-banco`, `CORS_ORIGENS=https://bendito-fogao.vercel.app`, `VITE_API_URL` comentada como sem uso com o repasse, contas iniciais marcadas como só antes da troca), em `bendito-delivary-infra/env/producao.env.example`
- [X] T044 [P] [Agente] Atualizar `variaveis.md`: trocar "Ainda não definidas: Hospedagem" pela hospedagem da produção, as variáveis do `conferencias.env` e do `imagem.env`, e a nota de que `VITE_API_URL` fica vazia nos dois ambientes por causa do repasse, em `bendito-delivary-infra/variaveis.md`
- [X] T045 [P] [Agente] Atualizar o README da infra: tabela da produção (tela no Vercel `bendito-fogao`, API e banco na VPS, cópia de segurança manual sob demanda, sem serviço pago), retirar "Produção ainda não tem hospedagem definida" e "A configuração de implantação entra quando a hospedagem for decidida", e apontar `producao/`, em `bendito-delivary-infra/README.md`
- [X] T046 [Agente] Conferência final do pedido 3: `shellcheck` e `producao/testes/rodar-testes.sh` verdes, busca de segredos (senha, resumo BCrypt, chave privada `age`, chave privada SSH, endereço de administrador da VPS) e do Artigo IV nos arquivos alterados, em `bendito-delivary-infra/`, dependente de T019 a T045

**Checkpoint**: roteiros da VPS com testes, guia e roteiro da troca prontos.

---

# Pedido de merge 4: atalhos do balcão (`bendito-delivary-infra`)

Aberto antes da janela e mesclado pelo responsável no passo 8 da janela (cenário 11).

## Fase 8: História 4 no balcão (Prioridade: P1)

- [X] T047 [US4] [Agente] Trocar `ENDERECO` para `https://bendito-fogao.vercel.app` nos dois atalhos e citar a troca no guia da impressora, abrindo o pedido com o aviso de mesclar só na janela, em `bendito-delivary-infra/balcao/caixa-bendito-fogao.bat`, `bendito-delivary-infra/balcao/configurar-impressao.bat` e `bendito-delivary-infra/balcao/impressora-balcao.md`

---

## Fase 9: Montagem, publicação, conferências e janela (Responsável, com a tarefa T052 do agente)

- [X] T048 [P] [Responsável] Gerar o par de chaves SSH da publicação, exclusivo do Bendito Fogão (ed25519, sem senha), guardar a privada no cofre, na pasta do Bendito Fogão, e nunca entregá-la ao agente
- [X] T049 [Responsável] Pela esteira do `Infra_vps`: bloco do endereço do T001 no `Caddyfile` antes do curinga, com o redirecionamento de `http` para `https` e o repasse para `bendito-api:8080`; rede `bendito_borda` ligada ao Caddy; a chave pública do T048 no `authorized_keys` do `deploy`, com `command=` fixo no `publicar.sh` e `restrict`; SSH da VPS alcançável pelos executores do GitHub Actions; FisioClinic conferido antes e depois, dependente de T002 e T048
- [X] T050 [P] [Responsável] Conferir o projeto `bendito-fogao` do Vercel, já criado na conta do responsável, sem ligação ao GitHub, e anotar o identificador dele para o T055; na primeira publicação (T059), conferir que o endereço é `https://bendito-fogao.vercel.app` e, se o Vercel der outro nome, avisar o agente para trocar `CORS_ORIGENS`, os atalhos do balcão e a documentação, dependente de T001
- [X] T051 [P] [Responsável] No cofre, numa pasta do Bendito Fogão: senha do banco da produção, senha da conta inicial e o resumo dela, o par de chaves `age` da produção (entregar ao agente só a pública), e o token do Vercel para a publicação, todos diferentes dos da homologação
- [X] T052 [Agente] Acrescentar a chave pública `age` entregue no T051 (nunca a privada), no pedido 3 ou num pedido próprio, em `bendito-delivary-infra/producao/chave-publica.age.txt`, dependente de T051
- [X] T053 [P] [Responsável] Criar o environment `producao` no `bendito-delivary-api` e no `bendito-delivary-app`, com só o ramo `main` permitido, sem revisores obrigatórios e sem tempo de espera
- [X] T054 [Responsável] Cadastrar no environment `producao` do `bendito-delivary-api` os segredos `VPS_CHAVE_PUBLICACAO` (a privada do T048), `VPS_HOST` e `VPS_KNOWN_HOSTS` (a linha da chave do servidor, conferida pela impressão digital da VPS), dependente de T048, T049 e T053
- [X] T055 [Responsável] Cadastrar no environment `producao` do `bendito-delivary-app` os segredos `VERCEL_TOKEN`, `VERCEL_ORG_ID` e `VERCEL_PROJECT_ID` (do projeto `bendito-fogao`), dependente de T050 e T053
- [X] T056 [Responsável] Mesclar os pedidos 1 a 3 na `dev` e promover a `dev` para a `main` só na infra (a infra não publica nada sozinha), dependente de T013, T018, T046 e T052
- [X] T057 [Responsável] Na VPS: `instalar.sh` da `main` da infra, conferir `conferencias.env`, `gravar-env.sh` e subir só o `bendito-banco`, deixando a VPS pronta para a primeira publicação, dependente de T049 e T056
- [X] T058 [Responsável] Promover a `dev` para a `main` na API: o fluxo publica sozinho (cenário 5). Se a primeira execução ficar vermelha porque o pacote nasceu privado e a VPS não baixou a imagem, deixar `ghcr.io/ramons02/bendito-delivary-api` público e repetir o job `publicacao`. Conferir `Publicado: <resumo> (commit <commit>).` no registro, dependente de T054 e T057
- [X] T059 [Responsável] Com o fluxo da API verde, promover a `dev` para a `main` no app: o fluxo publica a tela sozinho (cenário 1), dependente de T055 e T058
- [X] T060 [Responsável] Executar os cenários 2, 3, 4 e 6 do guia rápido, dependente de T059
- [X] T061 [Responsável] Fazer uma cópia de segurança com `baixar-copia.sh` e testar a restauração dela na sua máquina, cenários 7 e 8 (o teste de antes da troca), dependente de T057
- [X] T062 [Responsável] Executar o cenário 15 (volta automática provocada, ainda com a produção vazia) e, com as publicações dele, o cenário 9 (só as 3 cópias locais mais recentes e o CSV do cliente), dependente de T060
- [ ] T063 [Responsável] Executar o ensaio da troca, cenário 10: rodar `producao/levar-cardapio.sh` com a produção ainda sem uso do cliente, ver `Cardápio conferido`, rodar de novo para ver a idempotência e anotar o tempo; o cardápio levado fica na produção, dependente de T060, T061 e T071
- [ ] T064 [Responsável] Confirmar com o cliente a troca no domingo 27/12/2026, fora do horário de vendas, e a reserva no domingo 03/01/2027, antes do horário de expiração do banco da homologação mostrado no painel do Render; pedir ao cliente que feche o caixa do dia na homologação e baixe o CSV dos fechamentos (HU-011); combinar a lista de contas do cliente; conferir os portões P1 a P9 do roteiro, dependente de T047, T062 e T063
- [ ] T065 [Responsável] Fazer a janela de 27/12/2026, cenário 11, pelos passos 1 a 8 do roteiro (cardápio pelo `levar-cardapio.sh`, contas do cliente pela tela Contas, `.bat` do pedido 4 copiados para o balcão), ou a volta e a reserva de 03/01/2027, dependente de T064 e T072
- [ ] T066 [Responsável] Depois da janela, cenário 12: conferir pela tela da homologação, no fim do primeiro dia, que não há lançamento depois da troca; cópia de segurança logo depois da troca já feita no passo 7; cópias sob demanda e antes de cada mudança de infraestrutura com o cenário 8 depois dela; CSV do histórico baixado pelo cliente todo mês; depois de 7 dias estáveis, decidir o destino da homologação
- [ ] T067 [Responsável] Executar o cenário 13 (busca de segredos nos quatro repositórios e no registro dos fluxos, e documentação da infra), dependente de T065

---

# Pedido de merge 5: rastreabilidade (`bendito-delivary-documentacao`)

## Fase 10: Alinhamento (Artigos V e IX)

- [X] T068 [P] [Agente] Acrescentar a entrada da HU-025 (sem tela; arquivos de publicação no app, na API e na infra; spec `specs/025-publicar-a-producao/`; validação `Em validação`), em `bendito-delivary-documentacao/docs/RASTREABILIDADE.md`

---

# Pedido de merge 7: cardápio levado pela API (`bendito-delivary-infra`), revisão de 11/12/2026

Decisão do responsável: a produção começa do zero e leva da homologação só o cardápio (FR-029 a FR-031).

- [X] T070 [Agente] Escrever `bendito-delivary-infra/producao/testes/testar-levar-cardapio.sh`, com `curl` falso: entrada recusada em cada ambiente (código 3, nada gravado, senha fora da saída e da linha de comando), criação do item que falta, ajuste de preço, inativação e reativação, comparação de nome sem diferenciar maiúsculas, item só na produção intocado e listado (código 4), segunda execução sem gravação, `Cardápio conferido: N itens iguais.`, sessões encerradas e pasta temporária apagada em qualquer saída; ligado ao `rodar-testes.sh`
- [X] T071 [Agente] Escrever `bendito-delivary-infra/producao/levar-cardapio.sh` (FR-029 a FR-031, contrato da troca), até o T070 passar, dependente de T070
- [X] T072 [Agente] Reescrever `bendito-delivary-infra/producao/roteiro-da-troca.md` pelo contrato revisto e marcar no `producao/README.md` e no `vps/estado.md` que a troca leva só o cardápio e que `copiar-homologacao.sh` e `restaurar-producao.sh` saíram dela (o `--esvaziar` segue útil), dependente de T071

---

# Pedido de merge 6: registro da janela (`bendito-delivary-infra`)

- [ ] T069 [Agente] Registrar a janela com os dados entregues pelo responsável (data, horas, tempo, resultado e, se desfeita, motivo e data de reserva), sem dado do cliente, na seção de registro de `bendito-delivary-infra/producao/roteiro-da-troca.md`, dependente de T065

---

## Dependências e ordem de execução

- Fase 1 primeiro: o T001 dá o endereço usado nos pedidos 1 e 3; o T002 abre a esteira do `Infra_vps`, que o T049 precisa.
- Pedidos 1, 2 e 3 podem ser escritos em paralelo, depois do T001. Dentro do pedido 1: T008 e T009 antes do T010; T011 depois do T010. Dentro do pedido 2: T016 depois do T014. Dentro do pedido 3: T019 e T020 antes dos testes; cada teste depois do roteiro que testa.
- Pedido 4 pode ser aberto a qualquer momento, mas só é mesclado na janela (T065).
- Montagem: T048, T050, T051 e T053 em paralelo; T049 depois de T048; T052 depois de T051; T054 depois de T048, T049 e T053; T055 depois de T050 e T053.
- Publicação: T056 (infra na `main`), T057 (VPS pronta), T058 (API na `main`, publica sozinha) e T059 (app na `main`, publica sozinho), nessa ordem: a API sempre antes do app.
- Conferências: T060 depois de T059; T061 depois de T057; T062 depois de T060; T063 depois de T060, T061 e T071; T064, T065, T066 e T067 em ordem; T065 depois de T072.
- Pedido 5 pode entrar a qualquer momento. Pedido 7 antes do ensaio (T063). Pedido 6 depois da janela.

## Exemplos de paralelismo

- Pedido 1: T003, T005 e T008; T006 junto do T004.
- Pedido 3: T021 e T022; T032 e T033; T043, T044 e T045.
- Responsável: T050, T051 e T053 enquanto o T049 corre na esteira do `Infra_vps`.

## Estratégia de implementação

- Mínimo entregável: pedidos 1 a 3 mesclados, VPS montada, API e tela promovidas e publicadas sozinhas, produção vazia no ar e conferida, com a volta automática provada (cenários 1 a 9 e 15). Até aqui nenhum dado real mudou de lugar.
- Em seguida o pedido 7, o ensaio (que já leva o cardápio) e a janela de 27/12/2026 (cenários 10 e 11), com a volta pronta e a reserva de 03/01/2027.
- Daí em diante, cada promoção para a `main` publica a produção sozinha, na ordem API e depois app (cenário 14).
- Total: 72 tarefas, 51 do agente (11 no pedido 1, 5 no pedido 2, 29 no pedido 3 contando o T052, 1 no pedido 4, 1 no pedido 5, 1 no pedido 6 e 3 no pedido 7) e 21 do responsável.
