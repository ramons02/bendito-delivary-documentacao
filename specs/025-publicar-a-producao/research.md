# Pesquisa: Publicar a produção

Fase 0 do plano. Cada item traz a decisão, o motivo e as alternativas descartadas. Os itens marcados "A confirmar" estão também nas Clarifications da spec. Nada aqui foi conferido na VPS, no Render, no Vercel nem nos bancos: a leitura foi dos repositórios `bendito-delivary-app`, `bendito-delivary-api` e `bendito-delivary-infra` na `dev` e do `Infra_vps` na `main` (README, `CLAUDE.md`, constituição v3.7 e spec 009).

## 1. Endereço interno da API na VPS

- **Decisão**: `<IP>.sslip.io`, montado com o IP público da VPS escrito com hífens (por exemplo, `203-0-113-10.sslip.io`), com um bloco próprio no `Caddyfile` do `Infra_vps`. O bloco repassa tudo para `bendito-api:8080` pela rede `bendito_borda`, e o Caddy emite para esse nome um certificado próprio pelo desafio HTTP, já que a porta 80 chega a ele. Decidido pelo responsável em 11/12/2026, que não quer o Bendito Fogão em nenhum nome do domínio do FisioClinic.
- **Motivo**: FR-003. Nenhum registro DNS nem conta nova: o serviço sslip.io responde o próprio IP contido no nome. O nome fica fora do curinga `*.optisw.com` das clínicas, então não disputa espaço com elas nem entra na lista de nomes que o FisioClinic recusa.
- **Cuidados**: o endereço mostra o IP da VPS e muda se o IP mudar; nesse caso trocam o `vercel.producao.json`, o bloco do Caddy e `CORS_ORIGENS` não muda (a origem é a da tela). O endereço depende do serviço gratuito sslip.io; se ele falhar, a troca é para um nome no DuckDNS, também fora do domínio do FisioClinic, com os mesmos arquivos.
- **Alternativas descartadas**: `bendito-api.optisw.com` (recusado pelo responsável: não quer o Bendito Fogão no domínio do FisioClinic) e um nome no DuckDNS (exige conta e atualização do registro; fica como reserva).

## 2. Repasse por ambiente no Vercel

- **Decisão**: dois arquivos no `bendito-delivary-app`, os dois na `dev` e na `main`: `vercel.json` (homologação, destino `https://bendito-fogao-homolog-api.onrender.com/api/:path*`, como hoje) e `vercel.producao.json` (produção, destino `https://<IP>.sslip.io/api/:path*`). A publicação usa `vercel deploy --prod --local-config <arquivo>` no projeto do ambiente. Um teste Vitest (`vercelAmbientes.test.js`) confere que os dois são iguais em tudo menos no destino, que o da homologação aponta para o Render e o da produção para a VPS, os dois por `https`.
- **Motivo**: FR-006 e FR-008. A promoção da `dev` para a `main` leva os dois arquivos iguais, sem conflito, e nenhum ambiente troca de destino. O repasse do `vercel.json` não aceita variável de ambiente no destino.
- **Alternativas descartadas**: um `vercel.json` diferente em cada ramo (conflita a cada promoção e a `main` receberia o destino da `dev`); variável de ambiente no destino (o Vercel não substitui variáveis no `vercel.json`); função intermediária no Vercel que lê o destino de uma variável (código novo que roda no Vercel e muda o caminho de toda chamada); `VITE_API_URL` com a tela chamando a API direto (quebra o mesmo domínio e o cookie `SameSite=Strict`, Artigo VI).

## 3. Roteiro de publicação da tela

- **Decisão**: `scripts/publicar-tela.js <homologacao|producao>` no app, em Node, rodado pelo responsável. A função pura `planoPublicacao({ ambiente, ramo, arvoreLimpa })` devolve `{ projeto, configuracao }` ou lança o erro com a mensagem fixa do FR-007, na ordem: ambiente, ramo, árvore. Depois o roteiro liga a pasta ao projeto (`vercel link --yes --project <projeto>`), publica (`vercel deploy --prod --local-config <configuracao>`) e mostra `Ambiente: <ambiente>`, `Projeto: <projeto>` e `Commit: <commit>`. O teste `publicarTela.test.js` cobre a função pura. A tarefa confere a opção `--project` na versão instalada da linha de comando do Vercel e, se ela não existir, usa as variáveis `VERCEL_ORG_ID` e `VERCEL_PROJECT_ID` lidas do `.vercel/project.json` de cada projeto.
- **Motivo**: FR-007 e o caso de borda da publicação no projeto errado. A pasta `.vercel/` guarda a ligação local ao projeto e entra no `.gitignore` do app, que hoje não a lista.
- **Alternativas descartadas**: comandos soltos no README (nada impede publicar a produção da `dev`); ligar o Vercel ao GitHub (a homologação ainda não tem essa ligação, README da infra, e a publicação da produção precisa ficar no pedido do responsável).

## 4. Imagem da API

- **Decisão**: novo fluxo `.github/workflows/publicar-imagem.yml` no `bendito-delivary-api`, disparado no envio para a `main`, que roda `mvn --batch-mode verify` e, verde, constrói o `Dockerfile` atual e publica `ghcr.io/ramons02/bendito-delivary-api` com a marca do commit (`sha-<commit>`) e o rótulo `org.opencontainers.image.revision`, e escreve o resumo `sha256` no resumo da execução. O pacote fica público, como o repositório; o responsável troca a visibilidade na primeira publicação. **A confirmar.**
- **Motivo**: FR-014 e FR-016. A VPS baixa a imagem pelo resumo, sem senha; o commit sai do rótulo.
- **Alternativas descartadas**: construir na VPS (roda construção na máquina da produção do FisioClinic, contra o §2 do `Infra_vps`); pacote privado (exige uma credencial de leitura na VPS).

## 5. Publicação na VPS

- **Decisão**: `publicar.sh <imagem>@sha256:<64 hex>`, em `/opt/bendito/bin/`, rodado pela conta `deploy` com uma chave SSH exclusiva da produção do Bendito Fogão, com `command=` fixo e `restrict` no `authorized_keys`; a imagem chega por `SSH_ORIGINAL_COMMAND` (`publicar <imagem>`). Se o `publicar.sh` é chamado direto ou por um alvo novo do `deploy-gate` é decisão da esteira do `Infra_vps` (item 17). Passos e códigos de saída no [contrato da VPS](./contracts/producao-na-vps.md).
- **Motivo**: FR-012, FR-015 e FR-016. A publicação é sempre pedida pelo responsável, da máquina dele, depois da promoção. A chave privada não vai para nenhuma esteira de CI, então não há segredo de publicação no GitHub.
- **Alternativas descartadas**: publicar pelo GitHub Actions por SSH (exige a chave privada como segredo do GitHub e a aprovação manual por ambiente protegido, que o plano gratuito não dá a repositório privado e que aqui não acrescenta nada à decisão do responsável).

## 6. Composição na VPS

- **Decisão**: projeto Compose `bendito-prod` em `/opt/bendito/prod/compose.yaml` com dois serviços: `bendito-api` (imagem por resumo, `env_file: .env`, `mem_limit: 1g`, `cpus: 1.0`, redes `bendito_borda` e `bendito_interna`) e `bendito-banco` (`postgres:17` por resumo, volume `bendito_prod_banco`, `mem_limit: 512m`, `cpus: 0.5`, só a rede `bendito_interna`, criada com `internal: true`). Nenhum serviço tem `ports:`. A rede `bendito_borda` é criada pelo responsável fora da composição e ligada só ao Caddy e à API. Os limites são valores iniciais, conferidos na montagem contra a folga medida pelo `Infra_vps`.
- **Motivo**: FR-005, FR-010 e FR-011. A rede interna não tem saída e o proxy não a alcança. PostgreSQL 17 é a versão do Render, para a cópia restaurar sem conversão.
- **Alternativas descartadas**: usar o banco do FisioClinic com outro esquema (sem isolamento); publicar a porta do banco só no `127.0.0.1` (abre caminho a qualquer processo da máquina, sem ganho).

## 7. Segredos e arquivo de ambiente

- **Decisão**: `/opt/bendito/prod/.env`, permissão `600`, dono `deploy`, gravado pelo responsável com `gravar-env.sh`, que pede cada valor secreto sem eco (`DB_PASSWORD`, igual a `POSTGRES_PASSWORD`, e `ADMIN_SENHA_HASH`), recusa resumo fora do formato BCrypt da spec 024 e nunca mostra valor. As variáveis não secretas vêm de `env/producao.env.example`. Os valores ficam no cofre do responsável, numa pasta própria do Bendito Fogão. `ADMIN_USUARIO` e `ADMIN_SENHA_HASH` servem só à produção vazia, antes da troca, e saem do `.env` depois dela (`gravar-env.sh --remover-contas-iniciais`).
- **Motivo**: FR-009. O agente não recebe nem mostra segredo.
- **Alternativas descartadas**: editar o `.env` à mão (o valor fica no histórico do terminal e na tela).

## 8. Cópia de segurança

- **Decisão**: `copia-seguranca.sh`, chamado pelo agendamento `bendito-copia-seguranca.timer` todo dia às 03:00 (`America/Sao_Paulo`): `pg_dump --format=custom` dentro do contêiner do banco, cifrado com `age -r` pela chave pública `chave-publica.age.txt` (versionada; a privada fica só no cofre), enviado com `rclone` ao R2 como `bendito/prod/bendito-prod-AAAAMMDD-HHMMSS.dump.age`, com uma credencial do R2 só para esse local. Logo depois do `pg_dump`, a conferência (item 10) é tirada, cifrada e enviada como `bendito-prod-AAAAMMDD-HHMMSS.conferencia.age`; às 03:00 não há uso, então ela retrata o banco da cópia. Depois do envio com sucesso dos dois arquivos, apaga as cópias além das 7 mais recentes, com as conferências delas. Cada execução escreve no diário do sistema `Cópia enviada: <arquivo> (<bytes> bytes).` ou `Cópia falhou: <etapa>.`. **A confirmar**: 7 cópias.
- **Motivo**: FR-018 a FR-020 e Artigo VI (emenda 1.6.0). A credencial e a chave próprias seguem a separação de segredos por sistema que o `Infra_vps` usa por ambiente.
- **Alternativas descartadas**: usar o `pi-backup.sh` do `Infra_vps` com outro prefixo (mistura os dois sistemas no mesmo roteiro e na mesma credencial; pode ser revisto pela esteira de lá).

## 9. Restauração de teste

- **Decisão**: `restaurar-teste.sh [arquivo]` baixa a cópia mais recente (ou a pedida) e a conferência dela, pede a chave privada sem eco, guarda-a só em `/dev/shm` durante o teste e a apaga ao fim, decifra, sobe um `postgres:17` descartável numa rede própria sem saída, restaura, roda a conferência (item 10) e compara com a conferência guardada junto da cópia (item 8). Termina removendo o contêiner e os arquivos. Pode ser feito a qualquer hora, porque não compara com a produção de agora.
- **Motivo**: FR-021 e os critérios da História 3.
- **Alternativas descartadas**: restaurar num segundo banco dentro do contêiner da produção (toca o banco em uso); deixar a chave privada na VPS (quem tomar a máquina leria as cópias); comparar com a produção na hora do teste (a produção muda depois das 03:00 com as vendas do dia).

## 10. Conferência

- **Decisão**: `conferir-contagens.sql`, só de leitura, com saída em texto ordenado, uma linha por item: `tabela;<nome>;<quantidade>` para `conta_admin`, `marca`, `item_cardapio`, `pedido`, `item_pedido`, `lancamento` e `dia`; `migration;<maior versão aplicada com sucesso>`; e, por dia em ordem de `id`, `dia;<id>;<data_inicio>;<estado>;<lançamentos>;<vendas>;<despesas>;<sangrias>;<estornados>`, com vendas, despesas (saídas que não são sangria) e sangrias somadas só dos lançamentos com `estornado_em` nulo, em duas casas decimais com ponto. A comparação é `diff` dos dois arquivos, sem diferença nenhuma. O teste `testar-conferencia.sh` sobe um `postgres:17` com as tabelas mínimas e uma massa conhecida e confere a saída esperada.
- **Motivo**: FR-027 e Artigo VIII (despesas e sangrias). Os nomes de coluna vêm das migrations V1 a V16 da API na `dev`.
- **Alternativas descartadas**: comparar só a quantidade de linhas (não pega valor trocado); comparar o arquivo da cópia byte a byte (muda a cada execução).

## 11. Cópia só de leitura da homologação

- **Decisão**: `copiar-homologacao.sh <pasta de saída>`, rodado na máquina do responsável com `pg_dump` 17: pede o endereço externo do banco do Render sem eco, exporta `PGOPTIONS='-c default_transaction_read_only=on'`, roda `pg_dump --format=custom --no-owner --no-acl` e a conferência com a mesma opção, e grava `homologacao.dump` e `homologacao-conferencia.txt`. A transação só de leitura faz o banco recusar qualquer escrita por engano.
- **Motivo**: FR-025 e a regra de não gravar na homologação, que tem dados reais do cliente.
- **Alternativas descartadas**: cópia pelo painel do Render (o plano gratuito não oferece cópia baixável garantida); conexão pela rede interna do Render (exige um serviço lá dentro).

## 12. Restauração na produção

- **Decisão**: `restaurar-producao.sh <arquivo.dump>`, rodado pelo responsável na VPS: confere o FisioClinic, para a API, recria o banco vazio (`DROP DATABASE` e `CREATE DATABASE` com o dono `DB_USER`), restaura com `pg_restore --no-owner --no-acl --role=<DB_USER>`, roda a conferência, sobe a API, espera a leitura da marca e confere o FisioClinic de novo. A tabela de histórico do Flyway vai na cópia, e a API, da mesma versão, só confere as migrations.
- **Motivo**: FR-024, FR-026 e FR-027. Recriar o banco tira a conta inicial de teste e qualquer dado anterior.
- **Alternativas descartadas**: restaurar com a API no ar (a API gravaria sessões no meio); restaurar por cima sem recriar (sobram linhas de teste).

## 13. Ensaio

- **Decisão**: antes da janela, o responsável roda `copiar-homologacao.sh` e restaura o arquivo num banco descartável na VPS com `restaurar-teste.sh --arquivo-local <arquivo.dump>`, que aceita a cópia não cifrada da homologação, compara com `homologacao-conferencia.txt` e mede o tempo total. O contêiner e os arquivos saem ao fim.
- **Motivo**: FR-023 e SC-006.

## 14. Atalhos do balcão

- **Decisão**: os dois `.bat` de `balcao/` trocam `ENDERECO` para `https://bendito-fogao-caixa.vercel.app` num pedido de merge da infra aberto antes da janela e mesclado pelo responsável na janela. Os atalhos usam o perfil próprio do Chrome (`BenditoFogaoCaixa`), que guarda a impressora padrão e a impressão direta; como o endereço muda, a primeira abertura usa `configurar-impressao.bat` para confirmar a impressora. A conferência é a reimpressão de um pedido existente (spec 016), que não grava nada.
- **Motivo**: FR-029.

## 15. Plano de volta

- **Decisão**: até o primeiro lançamento real na produção, voltar é: atalhos de volta ao endereço da homologação (a versão anterior dos `.bat`), homologação descongelada (nada foi gravado nela), banco da produção esvaziado com `restaurar-producao.sh --esvaziar` e nova data. Depois do primeiro lançamento, as correções seguem na produção, porque voltar perderia as vendas novas.
- **Motivo**: FR-030.

## 16. Homologação depois da troca

- **Decisão**: congelada por 7 dias de produção estável; depois, o responsável apaga os dados reais e ela volta a ser ambiente de teste. **A confirmar.**
- **Motivo**: FR-032. Dados reais sem cópia de segurança num ambiente de teste são risco; o banco do Render expira em 03/01/2027.
- **Alternativas descartadas**: manter congelada até a expiração.

## 17. Constituição do Infra_vps

- **Decisão**: a produção do Bendito Fogão na VPS exige emenda na constituição do `Infra_vps` (v3.7) e uma spec lá, feitas pela esteira de lá. **A confirmar.** Nada é editado no `Infra_vps` por esta spec.
- **Pontos de conflito encontrados**:

| Seção do Infra_vps | O que diz | Conflito com o Bendito Fogão |
|---|---|---|
| §1 | Vale para o Projeto Integrador e todos os ambientes | Outro sistema na mesma VPS não está no escopo |
| §2 | Plataforma única, CI do GitLab.com, só software gratuito | Código e imagem vêm do GitHub; tela no Vercel |
| §3 | Quatro repositórios no GitLab.com; o `infra` guarda toda a configuração dos ambientes | A configuração do Bendito fica no `bendito-delivary-infra`, no GitHub |
| §4.1 | Dois ambientes, homologação e produção | Um terceiro ambiente na máquina |
| §4.2 | Nomes reservados `app`, `www`, `homol`, `grafana`; API sem subdomínio próprio | API do Bendito em endereço próprio fora do `optisw.com` (`<IP>.sslip.io`), com bloco novo no Caddy |
| §5 | Todo dado de negócio com `tenant_id` | O Bendito Fogão não é multi-inquilino |
| §6.1 | Uma chave de publicação por ambiente, só do pipeline do GitLab.com | Chave nova, usada pelo responsável |
| §6.2 | Pastas do cofre Contas, VPS, Homologação e Produção | Pasta nova do Bendito Fogão |
| §6.5 | JWT em cookie `SameSite=Lax` com CSRF | Sessão no servidor com cookie `SameSite=Strict` (Artigo VI do Bendito) |
| §6.6 | Monitoramento e avisos da produção | Monitoramento do Bendito fora do escopo desta HU |
| §8 e §9 | Testes e cobertura no GitLab.com; Conventional Commits; `develop` e `main` | Testes no GitHub Actions; commits em frase; `dev` e `main` |

- **Alternativas descartadas**: hospedar sem emenda.

## 18. Plano Hobby do Vercel

- **Decisão**: risco aceito pelo responsável nesta versão. **A confirmar.**
- **Motivo**: os termos do Hobby são para uso pessoal; o plano pago está fora do escopo da HU.

## 19. Acesso direto ao endereço interno da API

- **Decisão**: aberto, com todas as regras da API (sessão, bloqueio, `CORS_ORIGENS` só com a tela da produção). **A confirmar.**
- **Alternativas descartadas**: filtro por endereço de origem (o Vercel não tem saída fixa no plano gratuito); segredo acrescentado pelo repasse (o `vercel.json` não acrescenta cabeçalho ao pedido repassado).

## 20. Testes (Artigo XI)

- **Decisão**: no app, `vercelAmbientes.test.js` e `publicarTela.test.js` (Vitest, no ambiente padrão do app, lendo os arquivos com `node:fs`), em `tests/unit/`. Na infra, um teste em Bash por roteiro em `producao/testes/`, com `docker`, `curl`, `rclone`, `age`, `pg_dump` e `pg_restore` falsos que registram as chamadas: `testar-compose.sh`, `testar-gravar-env.sh`, `testar-instalar.sh`, `testar-publicar.sh`, `testar-copia-seguranca.sh`, `testar-restaurar-teste.sh`, `testar-copiar-homologacao.sh`, `testar-restaurar-producao.sh`; e `testar-conferencia.sh` com PostgreSQL 17 real em contêiner. Uma esteira nova, `.github/workflows/testes-infra.yml`, roda o `shellcheck` e todos eles a cada pedido de merge. Na API, o fluxo novo não muda comportamento e roda a suíte existente antes de publicar. Nenhuma tela muda, então não há teste Playwright novo.
- **Motivo**: Artigo XI: toda construção entra com testes no mesmo pedido de merge.
