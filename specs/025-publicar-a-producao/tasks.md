# Tarefas: Publicar a produção

**Entrada**: Documentos de desenho em `/specs/025-publicar-a-producao/`
**Pré-requisitos**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)
**Dependência de história**: as HU-001 a HU-024 implementadas e publicadas na homologação, e a emenda 1.6.0 da constituição mesclada. A HU-024 entrega as contas no banco, as contas iniciais por variável e a leitura aberta da marca (`GET /api/v1/marca`), usada como conferência; a HU-016, a reimpressão do pedido usada na janela.

**Testes**: Obrigatórios pelo Artigo XI da constituição, no mesmo pedido de merge do que cobrem. Nenhuma tela muda, então não há teste Playwright novo.

**Organização**: seis pedidos de merge do agente e os passos do responsável. Cada tarefa traz quem a faz: **[Agente]** escreve arquivos nos repositórios, sem acessar a VPS, o Render, o Vercel nem os bancos; **[Responsável]** faz os passos de administrador da VPS (pela esteira do `Infra_vps`), de DNS, do cofre de senhas, do Vercel, as mesclas, as aprovações e a janela de domingo.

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

- [ ] T001 [Responsável] Confirmar ou trocar os itens A confirmar que mudam arquivos: o endereço interno da API (`bendito-api.optisw.com` ou `<IP>.sslip.io`), o registro público da imagem e o acesso direto à API (spec, Clarifications), e informar ao agente o endereço escolhido antes dos pedidos 1 e 3
- [ ] T002 [Responsável] Decidir se a produção do Bendito Fogão entra pela emenda da constituição do `Infra_vps` e abrir lá, pela esteira dele, a emenda e a spec da hospedagem, com os pontos de conflito do item 17 da [pesquisa](./research.md); nada é editado no `Infra_vps` por esta spec

**Checkpoint**: endereço definido; esteira do `Infra_vps` aberta.

---

# Pedido de merge 1: repasse por ambiente e publicação da tela (`bendito-delivary-app`)

Executa, pelos testes, os cenários 1 e 4 do guia rápido. Depende de T001.

## Fase 2: História 5 e História 1 na tela (Prioridade: P1 e P2)

- [ ] T003 [P] [US5] [Agente] Criar `vercel.producao.json` igual ao `vercel.json` em tudo, menos o `destination` do repasse, que passa a ser `https://<endereço do T001>/api/:path*`, conforme o [contrato de repasse](./contracts/repasse-por-ambiente.md), em `bendito-delivary-app/vercel.producao.json`
- [ ] T004 [US5] [Agente] Criar o roteiro `publicar-tela.js` com a função pura exportada `planoPublicacao({ ambiente, ramo, arvoreLimpa })` (tabela de ambientes e as quatro recusas na ordem do contrato, com as mensagens fixas do FR-007) e a execução: leitura do ramo, da árvore e do commit pelo `git`, `vercel link --yes --project <projeto>` (conferir a opção na versão instalada; sem ela, usar `VERCEL_ORG_ID` e `VERCEL_PROJECT_ID`, item 3 da pesquisa), `vercel deploy --prod --local-config <configuracao>` e as linhas `Ambiente:`, `Projeto:` e `Commit:`; recusa com código 2 sem chamar o Vercel; a execução só roda quando o arquivo é chamado direto (`import.meta.url` igual ao arquivo de `process.argv[1]`), para o teste importar a função sem publicar, em `bendito-delivary-app/scripts/publicar-tela.js`
- [ ] T005 [P] [Agente] Acrescentar `.vercel/` ao `bendito-delivary-app/.gitignore`
- [ ] T006 [P] [US5] [Agente] Teste `vercelAmbientes.test.js` (lendo os dois arquivos com `node:fs`): os dois arquivos têm as mesmas chaves e valores menos o destino; uma única regra com origem `/api/:path*`; destinos por `https://` terminados em `/api/:path*`; o da homologação em `onrender.com`; o da produção fora de `onrender.com` e igual ao endereço do T001, em `bendito-delivary-app/tests/unit/vercelAmbientes.test.js`, dependente de T003
- [ ] T007 [US5] [Agente] Teste `publicarTela.test.js` (importa só a função pura, sem executar o roteiro): `producao` na `main` com árvore limpa devolve `bendito-fogao-caixa` e `vercel.producao.json`; `homologacao` na `dev` devolve `bendito-fogao-homolog` e `vercel.json`; as quatro recusas com as mensagens exatas, e a ordem conferida com mais de uma falha ao mesmo tempo (ambiente desconhecido com árvore suja recusa pelo ambiente; produção na `dev` com árvore suja recusa pelo ramo), em `bendito-delivary-app/tests/unit/publicarTela.test.js`, dependente de T004
- [ ] T008 [Agente] Acrescentar a seção `Publicação` ao README do app: os dois ambientes, os dois arquivos, `node scripts/publicar-tela.js <homologacao|producao>` e a regra de que o destino de cada ambiente não muda na promoção, em `bendito-delivary-app/README.md`
- [ ] T009 [Agente] Conferência final do pedido 1: `npm run lint`, `npm run format:check`, `npm test` e `npm run build` verdes, e busca do Artigo IV nos arquivos alterados, em `bendito-delivary-app/`, dependente de T003 a T008

**Checkpoint**: repasse por ambiente pronto; publicação da tela só pelo roteiro.

---

# Pedido de merge 2: imagem da API publicada da main (`bendito-delivary-api`)

Executa o cenário 5 depois da promoção (imagem disponível pelo resumo).

## Fase 3: História 5 na API (Prioridade: P2)

- [ ] T010 [US5] [Agente] Criar o fluxo `publicar-imagem.yml`: disparo no envio para a `main`; Java 25 e `mvn --batch-mode verify`; com os testes verdes, login no registro com o `GITHUB_TOKEN` (permissão `packages: write`), `docker/metadata-action` com a marca `sha-<commit>` e o rótulo `org.opencontainers.image.revision`, `docker/build-push-action` com o `Dockerfile` atual para `ghcr.io/ramons02/bendito-delivary-api`, e o resumo `sha256` escrito no resumo da execução, em `bendito-delivary-api/.github/workflows/publicar-imagem.yml`
- [ ] T011 [Agente] Acrescentar a seção `Imagem da produção` ao README da API: onde a imagem é publicada, como achar o resumo de uma execução e que a publicação na VPS é do responsável, em `bendito-delivary-api/README.md`

**Checkpoint**: cada envio para a `main` gera uma imagem com resumo e commit.

---

# Pedido de merge 3: produção na VPS, cópia e troca (`bendito-delivary-infra`)

Executa, pelos testes, os cenários 3 e 5 a 13. Depende de T001.

## Fase 4: Preparação dos testes da infra

- [ ] T012 [Agente] Criar o apoio dos testes: `apoio/falsos.sh` com `docker`, `curl`, `rclone`, `age`, `pg_dump`, `pg_restore`, `psql`, `systemd-cat` e `git` falsos, que registram as chamadas num arquivo e devolvem respostas configuráveis por variável; e `rodar-testes.sh`, que roda todos os `testar-*.sh` e termina com falha se algum falhar, em `bendito-delivary-infra/producao/testes/apoio/falsos.sh` e `bendito-delivary-infra/producao/testes/rodar-testes.sh`
- [ ] T013 [Agente] Criar a esteira `testes-infra.yml`: em pedido de merge para `dev` e `main` e no envio para a `main`, roda `shellcheck` em `producao/*.sh` e `producao/testes/**/*.sh` e depois `producao/testes/rodar-testes.sh`, com o Docker do executor para o `testar-conferencia.sh`, em `bendito-delivary-infra/.github/workflows/testes-infra.yml`, dependente de T012

## Fase 5: Histórias 1 e 2 na VPS (Prioridade: P1)

- [ ] T014 [US1] [US2] [Agente] Criar a composição `bendito-prod` conforme o [contrato da VPS](./contracts/producao-na-vps.md): `bendito-api` (imagem `${IMAGEM_ATUAL}` de `imagem.env`, `env_file: .env`, redes `bendito_borda` externa e `bendito_interna`, `mem_limit: 1g`, `cpus: 1.0`) e `bendito-banco` (`postgres:17` por resumo, `env_file: .env`, volume `bendito_prod_banco`, só `bendito_interna` com `internal: true`, `mem_limit: 512m`, `cpus: 0.5`), `restart: unless-stopped`, sem `ports:`; e a forma única de chamar a composição (`-p bendito-prod --env-file imagem.env`), usada por todos os roteiros, em `bendito-delivary-infra/producao/compose.yaml`
- [ ] T015 [P] [US2] [Agente] Criar `conferencias.env.example` com `CONFERIR_API=https://<endereço do T001>/api/v1/marca` e `CONFERIR_OUTRO_SISTEMA` com o endereço público de exemplo do FisioClinic e o comentário de que o responsável confere a lista, em `bendito-delivary-infra/producao/conferencias.env.example`
- [ ] T016 [US1] [US2] [Agente] Teste `testar-compose.sh`: nenhum `ports:` nem `network_mode`; banco só em `bendito_interna`, que é `internal`; API nas duas redes; limites de memória e processador nos dois serviços; imagens por resumo ou variável; nenhuma variável secreta escrita na composição; `docker compose config` sem erro quando o `docker` real existe, em `bendito-delivary-infra/producao/testes/testar-compose.sh`, dependente de T012 e T014
- [ ] T017 [US1] [Agente] Criar `gravar-env.sh` conforme o contrato: valores não secretos do modelo, `DB_PASSWORD` duas vezes e `ADMIN_SENHA_HASH` sem eco, recusa do resumo fora do formato com `O resumo precisa ser BCrypt, com 60 caracteres.`, `.env` com `600`, saída só com os nomes; `--remover-contas-iniciais` retira `ADMIN_USUARIO` e `ADMIN_SENHA_HASH` e mostra `Contas iniciais retiradas do .env.`, em `bendito-delivary-infra/producao/gravar-env.sh`
- [ ] T018 [US1] [Agente] Teste `testar-gravar-env.sh`: `.env` com `600` e as variáveis do contrato, `DB_PASSWORD` igual a `POSTGRES_PASSWORD`, recusa do resumo inválido e da senha repetida diferente, nenhum valor secreto na saída, `--remover-contas-iniciais` sem tocar as outras linhas, em `bendito-delivary-infra/producao/testes/testar-gravar-env.sh`, dependente de T012 e T017
- [ ] T019 [US2] [Agente] Criar `instalar.sh` conforme o contrato: copia para `/opt/bendito/` (raiz configurável por variável para o teste) com donos e permissões da tabela, cria `conferencias.env` só se não existir, nunca sobrescreve `.env`, `conferencias.env`, `imagem.env` nem a configuração do `rclone`, e mostra `Instalado. Arquivos preservados: <lista>.`, em `bendito-delivary-infra/producao/instalar.sh`
- [ ] T020 [US2] [Agente] Teste `testar-instalar.sh`: instalação numa raiz temporária, permissões conferidas, segunda instalação com `.env`, `conferencias.env` e `imagem.env` alterados que continuam iguais, em `bendito-delivary-infra/producao/testes/testar-instalar.sh`, dependente de T012 e T019
- [ ] T021 [US2] [US5] [Agente] Criar `publicar.sh` conforme o contrato: pedido lido do argumento ou de `SSH_ORIGINAL_COMMAND` (só `publicar <imagem>`), formato da imagem, conferência do outro sistema antes, rótulo do commit, `IMAGEM_ANTERIOR` e `IMAGEM_ATUAL`, subida da `bendito-api`, conferência da API a cada 5 segundos por até 120, conferência do outro sistema depois, volta à anterior (ou parada na primeira publicação) e as mensagens e códigos 0 a 5, em `bendito-delivary-infra/producao/publicar.sh`
- [ ] T022 [US2] [US5] [Agente] Teste `testar-publicar.sh`: publicação com sucesso e a linha `Publicado:` com o commit; recusa de `:latest` (código 2); pedido por `SSH_ORIGINAL_COMMAND` aceito e outro texto nele recusado (código 2); outro sistema fora antes, sem chamar o `docker` (código 3); API sem resposta, volta à anterior (código 4); outro sistema fora depois, volta à anterior (código 5); primeira publicação sem anterior, API parada, em `bendito-delivary-infra/producao/testes/testar-publicar.sh`, dependente de T012 e T021

## Fase 6: História 3 e História 4 na VPS (Prioridade: P1)

- [ ] T023 [US3] [US4] [Agente] Criar a conferência só de leitura com a saída do [modelo de dados](./data-model.md): sete linhas `tabela`, `migration`, `ultimo_lancamento` e uma linha `dia` por dia com lançamentos, vendas, despesas, sangrias e estornados pelas regras do Artigo VIII, em `bendito-delivary-infra/producao/conferir-contagens.sql`
- [ ] T024 [US3] [US4] [Agente] Teste `testar-conferencia.sh`: sobe `postgres:17` em contêiner, cria as colunas usadas das tabelas e o histórico do Flyway, carrega uma massa com dois dias (um encerrado e um em andamento), venda estornada, despesa, sangria e um dia sem lançamento, roda a conferência e compara com a saída esperada escrita no teste; segundo banco com um valor trocado dá `diff` diferente, em `bendito-delivary-infra/producao/testes/testar-conferencia.sh`, dependente de T012 e T023
- [ ] T025 [US3] [Agente] Criar `copia-seguranca.sh` conforme o contrato: `pg_dump --format=custom` no contêiner do banco, cifra por `age -R`, envio por `rclone` com o nome `bendito-prod-AAAAMMDD-HHMMSS.dump.age` em `bendito/prod/`, conferência logo depois, cifrada e enviada como `bendito-prod-AAAAMMDD-HHMMSS.conferencia.age`, sem arquivo sem cifra em disco, limpeza além das 7 cópias mais recentes, com as conferências delas, só depois dos dois envios, e as linhas do diário `Cópia enviada:` e `Cópia falhou: <etapa>.`, em `bendito-delivary-infra/producao/copia-seguranca.sh`
- [ ] T026 [P] [US3] [Agente] Criar as unidades do agendamento: serviço que roda `copia-seguranca.sh` uma vez e temporizador `OnCalendar=*-*-* 03:00:00 America/Sao_Paulo` com `Persistent=true`, em `bendito-delivary-infra/producao/systemd/bendito-copia-seguranca.service` e `bendito-delivary-infra/producao/systemd/bendito-copia-seguranca.timer`
- [ ] T027 [US3] [Agente] Teste `testar-copia-seguranca.sh`: nomes da cópia e da conferência, cifra antes do envio, oito cópias viram sete apagando a mais antiga e a conferência dela, falha em `pg_dump`, na conferência, em `age` ou no envio não apaga nada e escreve a etapa, nenhum dado do banco no diário, em `bendito-delivary-infra/producao/testes/testar-copia-seguranca.sh`, dependente de T012 e T025
- [ ] T028 [US3] [US4] [Agente] Criar `restaurar-teste.sh` conforme o contrato: cópia mais recente ou a pedida, com a conferência dela, chave privada sem eco em `/dev/shm`, contêiner `bendito-restauro-teste` numa rede `internal`, restauração, conferência comparada com a guardada junto da cópia, modo `--arquivo-local <cópia.dump> <conferência esperada>` sem chave, mensagens `Restauração conferida: igual.` e `Restauração diferente da origem.`, tempo total e limpeza em qualquer saída, em `bendito-delivary-infra/producao/restaurar-teste.sh`
- [ ] T029 [US3] [US4] [Agente] Teste `testar-restaurar-teste.sh`: conferência igual (código 0) e diferente (código 4 com o `diff`), contêiner e chave removidos também na falha, `--arquivo-local` sem pedir chave, nenhum comando sobre o contêiner `bendito-banco`, em `bendito-delivary-infra/producao/testes/testar-restaurar-teste.sh`, dependente de T012 e T028
- [ ] T030 [US4] [Agente] Criar `copiar-homologacao.sh` conforme o contrato: endereço pedido sem eco e nunca mostrado, `PGOPTIONS='-c default_transaction_read_only=on'`, `pg_dump --format=custom --no-owner --no-acl`, conferência com a mesma opção, arquivos com `600`, recusa de pasta com cópia (`A pasta já tem uma cópia. Use outra pasta.`) e o modo `--so-conferencia`, em `bendito-delivary-infra/producao/copiar-homologacao.sh`
- [ ] T031 [US4] [Agente] Teste `testar-copiar-homologacao.sh`: `pg_dump` e `psql` chamados com a opção só de leitura, endereço fora da saída e do registro dos falsos, permissões `600`, recusa da pasta com cópia (código 2), `--so-conferencia` sem chamar o `pg_dump`, em `bendito-delivary-infra/producao/testes/testar-copiar-homologacao.sh`, dependente de T012 e T030
- [ ] T032 [US4] [Agente] Criar `restaurar-producao.sh` conforme o contrato: conferência do outro sistema, API parada, banco recriado vazio, `--esvaziar` parando ali, `pg_restore --no-owner --no-acl --role=bendito`, conferência comparada com a da homologação (código 4 e API parada se diferente), subida da API e conferências finais, com as mensagens fixas, em `bendito-delivary-infra/producao/restaurar-producao.sh`
- [ ] T033 [US4] [Agente] Teste `testar-restaurar-producao.sh`: ordem das chamadas (parar, recriar, restaurar, conferir, subir); `--esvaziar`; conferência diferente deixa a API parada (código 4); outro sistema fora antes não chama nada (código 3), em `bendito-delivary-infra/producao/testes/testar-restaurar-producao.sh`, dependente de T012 e T032
- [ ] T034 [US4] [Agente] Escrever o roteiro da troca a partir do [contrato](./contracts/roteiro-da-troca.md): portões, passos da janela, volta, ponto sem volta, depois da janela e a seção de registro da janela (campos do modelo de dados), em `bendito-delivary-infra/producao/roteiro-da-troca.md`

## Fase 7: Documentação da infra (FR-033)

- [ ] T035 [Agente] Escrever o guia da produção: arquitetura (Vercel, endereço interno, Caddy, composição), montagem pela esteira do `Infra_vps` com o que é de cada repositório, `instalar.sh`, `gravar-env.sh`, configuração do `rclone`, ativação do temporizador, publicação com `publicar.sh` e com `publicar-tela.js`, conferência semanal das cópias e restauração de teste mensal, em `bendito-delivary-infra/producao/README.md`
- [ ] T036 [P] [Agente] Atualizar o modelo da produção com os valores do contrato sem segredo (`DB_URL` no `bendito-banco`, `CORS_ORIGENS=https://bendito-fogao-caixa.vercel.app`, `VITE_API_URL` comentada como sem uso com o repasse, contas iniciais marcadas como só antes da troca), em `bendito-delivary-infra/env/producao.env.example`
- [ ] T037 [P] [Agente] Atualizar `variaveis.md`: trocar "Ainda não definidas: Hospedagem" pela hospedagem da produção, as variáveis do `conferencias.env` e do `imagem.env`, e a nota de que `VITE_API_URL` fica vazia nos dois ambientes por causa do repasse, em `bendito-delivary-infra/variaveis.md`
- [ ] T038 [P] [Agente] Atualizar o README da infra: tabela da produção (tela no Vercel `bendito-fogao-caixa`, API e banco na VPS, cópia no R2), retirar "Produção ainda não tem hospedagem definida" e "A configuração de implantação entra quando a hospedagem for decidida", e apontar `producao/`, em `bendito-delivary-infra/README.md`
- [ ] T039 [Agente] Conferência final do pedido 3: `shellcheck` e `producao/testes/rodar-testes.sh` verdes, busca de segredos (senha, resumo BCrypt, chave privada `age`, credencial do R2) e do Artigo IV nos arquivos alterados, em `bendito-delivary-infra/`, dependente de T012 a T038

**Checkpoint**: roteiros da VPS com testes, guia e roteiro da troca prontos.

---

# Pedido de merge 4: atalhos do balcão (`bendito-delivary-infra`)

Aberto antes da janela e mesclado pelo responsável no passo 8 da janela (cenário 11).

## Fase 8: História 4 no balcão (Prioridade: P1)

- [ ] T040 [US4] [Agente] Trocar `ENDERECO` para `https://bendito-fogao-caixa.vercel.app` nos dois atalhos e citar a troca no guia da impressora, abrindo o pedido com o aviso de mesclar só na janela, em `bendito-delivary-infra/balcao/caixa-bendito-fogao.bat`, `bendito-delivary-infra/balcao/configurar-impressao.bat` e `bendito-delivary-infra/balcao/impressora-balcao.md`

---

## Fase 9: Montagem, conferências e janela (Responsável, com a tarefa T045 do agente)

- [ ] T041 [Responsável] Criar na Hostinger o registro A do endereço do T001 apontando para a VPS, dependente de T001
- [ ] T042 [Responsável] Pela esteira do `Infra_vps`: bloco do endereço do T001 no `Caddyfile` antes do curinga, com o redirecionamento de `http` para `https` e o repasse para `bendito-api:8080`; rede `bendito_borda` ligada ao Caddy; chave SSH exclusiva do Bendito Fogão no `authorized_keys` do `deploy`, com `command=` fixo e `restrict`; nome `bendito-api` na lista de nomes que o FisioClinic recusa como clínica; FisioClinic conferido antes e depois, dependente de T002 e T041
- [ ] T043 [P] [Responsável] Criar o projeto `bendito-fogao-caixa` no Vercel, na mesma conta do `bendito-fogao-homolog`, sem ligação ao GitHub, dependente de T001
- [ ] T044 [P] [Responsável] No cofre, numa pasta do Bendito Fogão: senha do banco da produção, senha da conta inicial e o resumo dela, o par de chaves `age` da produção (entregar ao agente só a pública) e a credencial do R2 limitada a `bendito/prod/`, todos diferentes dos da homologação
- [ ] T045 [Agente] Acrescentar a chave pública `age` entregue no T044 (nunca a privada), no pedido 3 ou num pedido próprio, em `bendito-delivary-infra/producao/chave-publica.age.txt`, dependente de T044
- [ ] T046 [Responsável] Mesclar os pedidos 1 a 3 na `dev`, promover a `dev` para a `main` no app, na API e na infra, deixar o pacote `ghcr.io/ramons02/bendito-delivary-api` público e anotar o resumo da imagem da `main`, dependente de T009, T011, T039 e T045
- [ ] T047 [Responsável] Na VPS: `instalar.sh` da `main` da infra, conferir `conferencias.env`, `gravar-env.sh`, configuração do `rclone`, subir o `bendito-banco` e rodar `publicar.sh` com o resumo do T046 (cenário 5), dependente de T042 e T046
- [ ] T048 [Responsável] Publicar a tela da produção com `node scripts/publicar-tela.js producao` na `main` do app (cenário 1), dependente de T043 e T047
- [ ] T049 [Responsável] Executar os cenários 2, 3, 4 e 6 do guia rápido, dependente de T048
- [ ] T050 [Responsável] Ativar o temporizador da cópia e executar os cenários 7, 8 e 9 do guia rápido, dependente de T047
- [ ] T051 [Responsável] Executar o ensaio da troca, cenário 10, e anotar o tempo, dependente de T049 e T050
- [ ] T052 [Responsável] Combinar com o cliente o domingo da troca e uma data de reserva, fora do horário de vendas e antes de 03/01/2027, e conferir os portões P1 a P7 do roteiro, dependente de T040 e T051
- [ ] T053 [Responsável] Fazer a janela, cenário 11, pelos passos 1 a 11 do roteiro (com a mescla do pedido 4 no passo 8), ou a volta, dependente de T052
- [ ] T054 [Responsável] Depois da janela, cenário 12: conferência da homologação no fim do primeiro dia, apagar as cópias da homologação, conferência semanal das cópias, restauração de teste mensal e, depois de 7 dias estáveis, decidir o destino da homologação, dependente de T053
- [ ] T055 [Responsável] Executar o cenário 13 (busca de segredos nos quatro repositórios e documentação da infra), dependente de T053

---

# Pedido de merge 5: rastreabilidade (`bendito-delivary-documentacao`)

## Fase 10: Alinhamento (Artigos V e IX)

- [ ] T056 [P] [Agente] Acrescentar a entrada da HU-025 (sem tela; arquivos de publicação no app, na API e na infra; spec `specs/025-publicar-a-producao/`; validação `Em validação`), em `bendito-delivary-documentacao/docs/RASTREABILIDADE.md`

---

# Pedido de merge 6: registro da janela (`bendito-delivary-infra`)

- [ ] T057 [Agente] Registrar a janela com os dados entregues pelo responsável (data, horas, tempo, resultado e, se desfeita, motivo e data de reserva), sem dado do cliente, na seção de registro de `bendito-delivary-infra/producao/roteiro-da-troca.md`, dependente de T053

---

## Dependências e ordem de execução

- Fase 1 primeiro: o T001 dá o endereço usado nos pedidos 1 e 3; o T002 abre a esteira do `Infra_vps`, que o T042 precisa.
- Pedidos 1, 2 e 3 podem ser escritos em paralelo, depois do T001. Dentro do pedido 3: T012 e T013 antes dos testes; cada teste depois do roteiro que testa.
- Pedido 4 pode ser aberto a qualquer momento, mas só é mesclado na janela (T053).
- Montagem: T041, T042, T043 e T044 em paralelo (T042 depois de T041); T045 depois de T044; T046 depois dos pedidos 1 a 3 e do T045; T047, T048, T049 e T050 em ordem; T051 depois de T049 e T050; T052, T053, T054 e T055 em ordem.
- Pedido 5 pode entrar a qualquer momento. Pedido 6 depois da janela.

## Exemplos de paralelismo

- Pedido 1: T003 e T005; T006 junto do T004.
- Pedido 3: T014 e T015; T025 e T026; T036, T037 e T038.
- Responsável: T043 e T044 enquanto o T042 corre na esteira do `Infra_vps`.

## Estratégia de implementação

- Mínimo entregável: pedidos 1 a 3 mesclados e promovidos, produção vazia no ar e conferida (cenários 1 a 9). Até aqui nenhum dado real mudou de lugar.
- Em seguida o ensaio e a janela (cenários 10 e 11), com a volta pronta.
- Total: 57 tarefas, 41 do agente (7 no pedido 1, 2 no pedido 2, 29 no pedido 3 contando o T045, 1 no pedido 4, 1 no pedido 5 e 1 no pedido 6) e 16 do responsável.
