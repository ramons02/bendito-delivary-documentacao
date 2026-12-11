# Pesquisa: Publicar a produção

Fase 0 do plano. Cada item traz a decisão, o motivo e as alternativas descartadas. Os itens marcados "A confirmar" estão também nas Clarifications da spec. Nada aqui foi conferido na VPS, no Render, no Vercel nem nos bancos: a leitura foi dos repositórios `bendito-delivary-app`, `bendito-delivary-api` e `bendito-delivary-infra` na `dev` e do `Infra_vps` na `main` (README, `CLAUDE.md`, constituição v3.7 e spec 009).

## 1. Endereço interno da API na VPS

- **Decisão**: `<IP>.sslip.io`, montado com o IP público da VPS escrito com hífens (por exemplo, `203-0-113-10.sslip.io`), com um bloco próprio no `Caddyfile` do `Infra_vps`. O bloco repassa tudo para `bendito-api:8080` pela rede `bendito_borda`, e o Caddy emite para esse nome um certificado próprio pelo desafio HTTP, já que a porta 80 chega a ele. Decidido pelo responsável em 11/12/2026, que não quer o Bendito Fogão em nenhum nome do domínio do FisioClinic.
- **Motivo**: FR-003. Nenhum registro DNS nem conta nova: o serviço sslip.io responde o próprio IP contido no nome. O nome fica fora do curinga `*.optisw.com` das clínicas, então não disputa espaço com elas nem entra na lista de nomes que o FisioClinic recusa.
- **Cuidados**: o endereço mostra o IP da VPS e muda se o IP mudar; nesse caso trocam o `vercel.producao.json`, o bloco do Caddy, o `CONFERIR_API` do `conferencias.env` e os segredos `VPS_HOST` e `VPS_KNOWN_HOSTS` do environment `producao` da API; `CORS_ORIGENS` não muda (a origem é a da tela). O endereço depende do serviço gratuito sslip.io; se ele falhar, a troca é para um nome no DuckDNS, também fora do domínio do FisioClinic, com os mesmos arquivos.
- **Alternativas descartadas**: `bendito-api.optisw.com` (recusado pelo responsável: não quer o Bendito Fogão no domínio do FisioClinic) e um nome no DuckDNS (exige conta e atualização do registro; fica como reserva).

## 2. Repasse por ambiente no Vercel

- **Decisão**: dois arquivos no `bendito-delivary-app`, os dois na `dev` e na `main`: `vercel.json` (homologação, destino `https://bendito-fogao-homolog-api.onrender.com/api/:path*`, como hoje) e `vercel.producao.json` (produção, destino `https://<IP>.sslip.io/api/:path*`). A publicação usa `vercel deploy --prod --local-config <arquivo>` no projeto do ambiente. Um teste Vitest (`vercelAmbientes.test.js`) confere que os dois são iguais em tudo menos no destino, que o da homologação aponta para o Render e o da produção para a VPS, os dois por `https`.
- **Motivo**: FR-006 e FR-008. A promoção da `dev` para a `main` leva os dois arquivos iguais, sem conflito, e nenhum ambiente troca de destino. O repasse do `vercel.json` não aceita variável de ambiente no destino.
- **Alternativas descartadas**: um `vercel.json` diferente em cada ramo (conflita a cada promoção e a `main` receberia o destino da `dev`); variável de ambiente no destino (o Vercel não substitui variáveis no `vercel.json`); função intermediária no Vercel que lê o destino de uma variável (código novo que roda no Vercel e muda o caminho de toda chamada); `VITE_API_URL` com a tela chamando a API direto (quebra o mesmo domínio e o cookie `SameSite=Strict`, Artigo VI).

## 3. Roteiro de publicação da tela

- **Decisão**: `scripts/publicar-tela.js <homologacao|producao>` no app, em Node, rodado pelo responsável para a homologação e como reserva manual da produção (a publicação normal da produção é o fluxo do item 21). A função pura `planoPublicacao({ ambiente, ramo, arvoreLimpa })` devolve `{ projeto, configuracao }` ou lança o erro com a mensagem fixa do FR-007, na ordem: ambiente, ramo, árvore. Depois o roteiro liga a pasta ao projeto (`vercel link --yes --project <projeto>`), publica (`vercel deploy --prod --local-config <configuracao>`) e mostra `Ambiente: <ambiente>`, `Projeto: <projeto>` e `Commit: <commit>`. O teste `publicarTela.test.js` cobre a função pura. A tarefa confere a opção `--project` na versão instalada da linha de comando do Vercel e, se ela não existir, usa as variáveis `VERCEL_ORG_ID` e `VERCEL_PROJECT_ID` lidas do `.vercel/project.json` de cada projeto.
- **Motivo**: FR-007 e o caso de borda da publicação no projeto errado. A pasta `.vercel/` guarda a ligação local ao projeto e entra no `.gitignore` do app, que hoje não a lista.
- **Alternativas descartadas**: comandos soltos no README (nada impede publicar a produção da `dev`); ligar o Vercel ao GitHub pela integração do Vercel (a homologação não tem essa ligação, README da infra, e a integração publicaria sem a conferência da API do item 22).

## 4. Imagem da API

- **Decisão**: novo fluxo `.github/workflows/publicar-producao.yml` no `bendito-delivary-api`, disparado no envio para a `main`, que roda `mvn --batch-mode verify` (chamando `testes-api.yml` por `workflow_call`) e, verde, constrói o `Dockerfile` atual e publica `ghcr.io/ramons02/bendito-delivary-api` com a marca do commit (`sha-<commit>`) e o rótulo `org.opencontainers.image.revision`, e escreve o resumo `sha256` no resumo da execução. O mesmo fluxo segue para a publicação na VPS (item 5). O pacote fica público, como o repositório: **decidido pelo responsável em 11/12/2026**. O pacote nasce privado na primeira publicação; o responsável troca a visibilidade e repete o job de publicação.
- **Motivo**: FR-014 e FR-020. A VPS baixa a imagem pelo resumo, sem senha; o commit sai do rótulo.
- **Alternativas descartadas**: construir na VPS (roda construção na máquina da produção do FisioClinic, contra o §2 do `Infra_vps`); pacote privado (exige uma credencial de leitura na VPS).

## 5. Publicação na VPS

- **Decisão**: automática, a cada envio para a `main` do `bendito-delivary-api`, por decisão do responsável de 11/12/2026. O job `publicacao` do fluxo do item 4, no environment `producao`, entra por SSH na VPS com a conta `deploy` e uma chave exclusiva da publicação do Bendito Fogão, com `command=` fixo e `restrict` no `authorized_keys`, e pede `publicar <imagem>@sha256:<resumo>`. O `publicar.sh` (em `/opt/bendito/bin/`) lê o pedido de `SSH_ORIGINAL_COMMAND`, confere o outro sistema, baixa a imagem, faz a cópia local de antes (item 23), troca a imagem, confere `CONFERIR_API` em até 120 segundos e volta sozinho à anterior se falhar; o código de saída volta pelo `ssh` e deixa o job vermelho. Segredos no environment `producao`: a chave privada (`VPS_CHAVE_PUBLICACAO`), o endereço (`VPS_HOST`) e o `known_hosts` da VPS (`VPS_KNOWN_HOSTS`), cadastrados pelo responsável; o agente escreve só os nomes. O environment aceita só a `main` e não exige aprovação: a promoção para a `main` é a aprovação. Se o `publicar.sh` é chamado direto ou por um alvo novo do `deploy-gate` é decisão da esteira do `Infra_vps`. Passos e códigos no [contrato da VPS](./contracts/producao-na-vps.md) e no [contrato da publicação automática](./contracts/publicacao-automatica.md).
- **Motivo**: FR-012, FR-015, FR-019 e FR-020. O responsável quer a produção atualizada ao promover, sem passo manual. A chave com `command=` fixo e `restrict` limita quem a tiver a pedir uma publicação por resumo: não abre terminal, não repassa porta e não roda outro comando. O `known_hosts` fixo impede o fluxo de falar com outro servidor. Os três repositórios são públicos, então o environment e os seus segredos estão no plano gratuito do GitHub.
- **Cuidados**: a chave privada passa a existir também no GitHub, fora do cofre; quem tiver acesso de administrador ao repositório pode usá-la num fluxo próprio, mas só para pedir uma publicação por resumo. A regra de ramo do environment limita o uso à `main`. A chave é exclusiva do Bendito Fogão e é trocada pelo responsável se vazar.
- **Alternativas descartadas**: publicação pedida pelo responsável da máquina dele (era a decisão anterior; trocada pela decisão de 11/12/2026); environment com aprovação manual (o responsável quer automático, e a promoção já é a decisão dele); a VPS buscar sozinha a imagem nova de tempos em tempos (precisa de um serviço a mais na VPS e não devolve o resultado ao GitHub).

## 6. Composição na VPS

- **Decisão**: projeto Compose `bendito-prod` em `/opt/bendito/prod/compose.yaml` com dois serviços: `bendito-api` (imagem por resumo, `env_file: .env`, `mem_limit: 1g`, `cpus: 1.0`, redes `bendito_borda` e `bendito_interna`) e `bendito-banco` (`postgres:17` por resumo, volume `bendito_prod_banco`, `mem_limit: 512m`, `cpus: 0.5`, só a rede `bendito_interna`, criada com `internal: true`). Nenhum serviço tem `ports:`. A rede `bendito_borda` é criada pelo responsável fora da composição e ligada só ao Caddy e à API. Os limites são valores iniciais, conferidos na montagem contra a folga medida pelo `Infra_vps`.
- **Motivo**: FR-005, FR-010 e FR-011. A rede interna não tem saída e o proxy não a alcança. PostgreSQL 17 é a versão do Render, para a cópia restaurar sem conversão.
- **Alternativas descartadas**: usar o banco do FisioClinic com outro esquema (sem isolamento); publicar a porta do banco só no `127.0.0.1` (abre caminho a qualquer processo da máquina, sem ganho).

## 7. Segredos e arquivo de ambiente

- **Decisão**: `/opt/bendito/prod/.env`, permissão `600`, dono `deploy`, gravado pelo responsável com `gravar-env.sh`, que pede cada valor secreto sem eco (`DB_PASSWORD`, igual a `POSTGRES_PASSWORD`, e `ADMIN_SENHA_HASH`), recusa resumo fora do formato BCrypt da spec 024 e nunca mostra valor. As variáveis não secretas vêm de `env/producao.env.example`. Os valores ficam no cofre do responsável, numa pasta própria do Bendito Fogão. `ADMIN_USUARIO` e `ADMIN_SENHA_HASH` servem só à produção vazia, antes da troca, e saem do `.env` depois dela (`gravar-env.sh --remover-contas-iniciais`).
- **Motivo**: FR-009. O agente não recebe nem mostra segredo.
- **Alternativas descartadas**: editar o `.env` à mão (o valor fica no histórico do terminal e na tela).

## 8. Cópia de segurança

- **Decisão**: sem serviço pago e sem agendamento (decisão do responsável de 11/12/2026, emenda 1.7.0). Dois roteiros:
  - `copia-seguranca.sh`, na VPS, rodado como `deploy`: numa pasta temporária em `/dev/shm`, roda `pg_dump --format=custom` dentro do contêiner do banco direto para `age -R chave-publica.age.txt` (a pública, versionada; a privada fica só no cofre) e, no mesmo momento, a conferência (item 10), também cifrada; junta os dois arquivos cifrados (`bendito-prod-AAAAMMDD-HHMMSS.dump.age` e `bendito-prod-AAAAMMDD-HHMMSS.conferencia.age`) num `tar` escrito na saída padrão e apaga a pasta temporária em qualquer saída. Nada sem cifra toca o disco, e nada da cópia fica na VPS. Escreve no diário do sistema `Cópia feita: <nome> (<bytes> bytes).` ou `Cópia falhou: <etapa>.`, com `<etapa>` igual a `pg_dump`, `conferencia` ou `age`.
  - `baixar-copia.sh <pasta>`, na máquina do responsável: chama `ssh <conta de administrador>@<VPS> sudo -u deploy /opt/bendito/bin/copia-seguranca.sh`, com a conta e o endereço lidos de variáveis da máquina dele (nunca do repositório), e extrai o `tar` na pasta, com `600`. Confere que vieram os dois arquivos e não estão vazios, mostra `Cópia baixada: <nome> (<bytes> bytes).` e recusa pasta que já tenha uma cópia com o mesmo nome.
  - A cópia é feita quando o responsável ou o cliente pedir e, no mínimo, no ensaio da troca, logo depois da troca e antes de cada mudança de infraestrutura na VPS (FR-023). Quantas guardar e onde, fora da VPS, é decisão do responsável.
- **Motivo**: FR-022 e FR-023 e Artigo VI (emenda 1.7.0). A cópia sai da VPS já cifrada pelo próprio canal SSH do responsável, sem conta de armazenamento nem credencial nova na VPS.
- **Cópia do cliente**: o cliente baixa todo mês, pela tela, o CSV do histórico (HU-011), e também antes da troca (FR-024). É uma cópia dos fechamentos, não do banco inteiro.
- **Alternativas descartadas**: cópia diária automática no Cloudflare R2 (a decisão anterior; exige conta e credencial de armazenamento que o responsável não quer manter); cópia diária só na VPS (não protege contra a perda da máquina); usar o `pi-backup.sh` do `Infra_vps` (mistura os dois sistemas no mesmo roteiro, e o `Infra_vps` cuida só do que é comum).

## 9. Restauração de teste

- **Decisão**: `restaurar-teste.sh <cópia.dump.age> <cópia.conferencia.age>`, rodado pelo responsável na máquina dele (com Docker) sobre uma cópia baixada pelo `baixar-copia.sh`: pede a chave privada sem eco, guarda-a só numa pasta temporária em memória durante o teste e a apaga ao fim, decifra, sobe um `postgres:17` descartável numa rede própria sem saída, restaura, roda a conferência (item 10) e compara com a conferência que veio junto da cópia. Termina removendo o contêiner e os arquivos decifrados. O modo `--arquivo-local <cópia.dump> <conferência esperada>`, sem chave, serve ao ensaio na VPS (item 13). Feito uma vez antes da troca de 27/12/2026 e de novo depois de cada mudança de infraestrutura na VPS.
- **Motivo**: FR-025 e os critérios da História 3. A chave privada nunca vai à VPS.
- **Alternativas descartadas**: restaurar num segundo banco dentro do contêiner da produção (toca o banco em uso); deixar a chave privada na VPS (quem tomar a máquina leria as cópias); comparar com a produção na hora do teste (a produção muda depois da cópia com as vendas do dia); teste mensal fixo (a decisão anterior; sem cópia agendada, o teste acompanha as mudanças de infraestrutura, que são o que pode quebrar a restauração).

## 10. Conferência

- **Decisão**: `conferir-contagens.sql`, só de leitura, com saída em texto ordenado, uma linha por item: `tabela;<nome>;<quantidade>` para `conta_admin`, `marca`, `item_cardapio`, `pedido`, `item_pedido`, `lancamento` e `dia`; `migration;<maior versão aplicada com sucesso>`; e, por dia em ordem de `id`, `dia;<id>;<data_inicio>;<estado>;<lançamentos>;<vendas>;<despesas>;<sangrias>;<estornados>`, com vendas, despesas (saídas que não são sangria) e sangrias somadas só dos lançamentos com `estornado_em` nulo, em duas casas decimais com ponto. A comparação é `diff` dos dois arquivos, sem diferença nenhuma. O teste `testar-conferencia.sh` sobe um `postgres:17` com as tabelas mínimas e uma massa conhecida e confere a saída esperada.
- **Motivo**: FR-031 e Artigo VIII (despesas e sangrias). Os nomes de coluna vêm das migrations V1 a V16 da API na `dev`.
- **Alternativas descartadas**: comparar só a quantidade de linhas (não pega valor trocado); comparar o arquivo da cópia byte a byte (muda a cada execução).

## 11. Cardápio levado pela API (revisão de 11/12/2026)

- **Decisão**: a produção começa do zero e leva da homologação só o cardápio, pelo roteiro `levar-cardapio.sh`, rodado pelo responsável na máquina dele, com `bash`, `curl` e `python3`. O roteiro pede, sem eco, o usuário e a senha de cada ambiente; abre a sessão com `POST /api/v1/sessao` (corpo `{usuario, senha}` gravado num arquivo temporário em `/dev/shm`, com `600`, passado ao `curl` por `--data @arquivo`, nunca na linha de comando); guarda o cookie `bf_sessao` num arquivo na mesma pasta; lê `GET /api/v1/itens-cardapio?inativos=true` nos dois ambientes (a resposta é a lista de itens com `id`, `nome`, `preco` em texto com duas casas e `ativo`); compara pelo nome em minúsculas, como o índice único `lower(nome)`; na produção, cria com `POST /api/v1/itens-cardapio` (`{nome, preco}`), ajusta o preço com `PUT /api/v1/itens-cardapio/{id}` e acerta a situação com `PATCH .../{id}/inativar` ou `.../{id}/reativar`; lê de novo os dois e confere; encerra as duas sessões com `DELETE /api/v1/sessao`; apaga a pasta temporária em qualquer saída. Os endereços padrão são as telas, que repassam `/api` para cada API: `https://bendito-fogao-homolog.vercel.app` e `https://bendito-fogao.vercel.app`, sobrescrevíveis por `BENDITO_HOMOLOGACAO` e `BENDITO_PRODUCAO`.
- **Motivo**: FR-029 a FR-031 e a decisão do responsável de 11/12/2026: o banco da homologação no Render não aceita conexão de fora, e ele pediu para não mudar nada lá. Pela API, as regras do cardápio (nome único, preço positivo e com teto) valem também para o que é levado, e nada além da sessão do login é gravado na homologação.
- **Idempotência**: rodado de novo, só grava as diferenças. Item que existe só na produção não é tocado e aparece como diferença na conferência.
- **Saídas**: `Cardápio conferido: N itens iguais.` (código 0); `A entrada na homologação foi recusada.` ou `A entrada na produção foi recusada.` (código 3, nada gravado, inclusive com o login bloqueado); `Uso: levar-cardapio.sh` com argumento a mais (código 2); `O cardápio ficou diferente:` seguido das linhas que diferem (código 4); erro de rede ou resposta inesperada (código 1).
- **Alternativas descartadas**: cópia completa do banco da homologação por `copiar-homologacao.sh` e restauração na produção (era a decisão anterior; exigiria abrir o acesso externo do banco no Render, o que o responsável recusou, e levaria contas e histórico que ele decidiu não levar); cadastro manual pela tela (trabalho repetido para o cliente e sujeito a erro de digitação); copiar a tabela `item_cardapio` por SQL (mesmo bloqueio de acesso ao banco).

## 12. Fora da troca: cópia completa e restauração na produção

- **Decisão**: `copiar-homologacao.sh` e `restaurar-producao.sh` ficam no repositório, com os testes, mas saem da troca. O `restaurar-producao.sh --esvaziar` continua sendo a forma de esvaziar a produção por decisão do responsável.
- **Motivo**: a revisão de 11/12/2026 tirou da troca as contas e o histórico.

## 13. Ensaio

- **Decisão**: antes da janela, o responsável roda o `levar-cardapio.sh` com a produção ainda sem uso do cliente, vê `Cardápio conferido` e anota o tempo. O cardápio levado fica na produção; no domingo, o roteiro roda de novo e leva só o que mudou.
- **Motivo**: FR-027 e SC-006.

## 14. Atalhos do balcão

- **Decisão**: os dois `.bat` de `balcao/` trocam `ENDERECO` para `https://bendito-fogao.vercel.app` num pedido de merge da infra aberto antes da janela e mesclado pelo responsável na janela. Os atalhos usam o perfil próprio do Chrome (`BenditoFogaoCaixa`), que guarda a impressora padrão e a impressão direta; como o endereço muda, a primeira abertura usa `configurar-impressao.bat` para confirmar a impressora. A conferência é a impressão do primeiro pedido real do dia, porque a produção começa sem pedidos.
- **Motivo**: FR-033.

## 15. Plano de volta

- **Decisão**: até o primeiro lançamento real na produção, voltar é: atalhos de volta ao endereço da homologação (a versão anterior dos `.bat`), homologação descongelada (nada foi gravado nela além da sessão do responsável), roteiro corrigido e rodado de novo, ou nova data. O cardápio já levado pode ficar na produção. Depois do primeiro lançamento, as correções seguem na produção, porque voltar perderia as vendas novas.
- **Motivo**: FR-034.

## 16. Homologação depois da troca

- **Decisão**: congelada por 7 dias de produção estável; depois, o responsável apaga os dados reais e ela volta a ser ambiente de teste. **A confirmar.**
- **Motivo**: FR-036. A conferência do primeiro dia é feita pela tela da homologação. Dados reais sem cópia de segurança num ambiente de teste são risco; o banco do Render expira em 03/01/2027.
- **Alternativas descartadas**: manter congelada até a expiração.

## 17. Constituição do Infra_vps

- **Decisão**: **decidido pelo responsável em 11/12/2026**. A constituição do `Infra_vps` é emendada uma única vez, pelo responsável, pela esteira de lá. A VPS passa a hospedar o FisioClinic e outros sistemas, cada um isolado, com projeto Docker, rede, banco e chave de publicação próprios. O `Infra_vps` cuida só do que é comum: Caddy, firewall, usuário `deploy` e a máquina. As regras de cada sistema ficam no repositório dele; as do Bendito Fogão, no `bendito-delivary-infra`. Nada é editado no `Infra_vps` por esta spec.
- **Pontos que a emenda cobre** (a constituição do `Infra_vps` v3.7 foi escrita para um único sistema):

| Seção do Infra_vps | O que diz | O que a emenda precisa prever para o Bendito Fogão |
|---|---|---|
| §1 | Vale para o Projeto Integrador e todos os ambientes | Outros sistemas na mesma VPS, cada um com as suas regras no próprio repositório |
| §2 | Plataforma única, CI do GitLab.com, só software gratuito | Código, imagem e esteira do Bendito no GitHub; tela no Vercel |
| §3 | Quatro repositórios no GitLab.com; o `infra` guarda toda a configuração dos ambientes | A configuração do Bendito fica no `bendito-delivary-infra`, no GitHub; o `Infra_vps` guarda só o comum |
| §4.1 | Dois ambientes, homologação e produção | Ambientes de outros sistemas na mesma máquina, isolados |
| §4.2 | Nomes reservados `app`, `www`, `homol`, `grafana`; API sem subdomínio próprio | API do Bendito em endereço próprio fora do `optisw.com` (`<IP>.sslip.io`), com bloco novo no Caddy |
| §5 | Todo dado de negócio com `tenant_id` | Regra só do FisioClinic; o Bendito Fogão não é multi-inquilino |
| §6.1 | Uma chave de publicação por ambiente, só do pipeline do GitLab.com | Chave de publicação própria de cada sistema: a do Bendito Fogão é usada pelo GitHub Actions do `bendito-delivary-api`, no environment `producao`, com `command=` fixo e `restrict` no `authorized_keys` do `deploy` |
| §6.1 (acesso) | SSH pensado para o pipeline do GitLab.com | O SSH da VPS precisa aceitar os executores do GitHub Actions, que não têm endereço de saída fixo; se o firewall restringe o SSH por origem, a emenda trata isso |
| §6.2 | Pastas do cofre Contas, VPS, Homologação e Produção | Pasta própria do Bendito Fogão |
| §6.5 | JWT em cookie `SameSite=Lax` com CSRF | Regra só do FisioClinic; o Bendito usa sessão no servidor com cookie `SameSite=Strict` (Artigo VI do Bendito) |
| §6.6 | Monitoramento, avisos e cópia de segurança da produção | Do FisioClinic; o Bendito Fogão tem cópia própria, manual e sob demanda (item 8), e monitoramento fora do escopo desta HU |
| §8 e §9 | Testes e cobertura no GitLab.com; Conventional Commits; `develop` e `main` | Regras de cada sistema no repositório dele: testes no GitHub Actions, commits em frase, `dev` e `main` |

- **Alternativas descartadas**: hospedar sem emenda; uma emenda por sistema novo (a emenda única já vale para os próximos).

## 18. Plano Hobby do Vercel

- **Decisão**: risco aceito pelo responsável nesta versão. **A confirmar.**
- **Motivo**: os termos do Hobby são para uso pessoal; o plano pago está fora do escopo da HU.

## 19. Acesso direto ao endereço interno da API

- **Decisão**: aberto, com todas as regras da API (sessão, bloqueio, `CORS_ORIGENS` só com a tela da produção). **A confirmar.**
- **Alternativas descartadas**: filtro por endereço de origem (o Vercel não tem saída fixa no plano gratuito); segredo acrescentado pelo repasse (o `vercel.json` não acrescenta cabeçalho ao pedido repassado).

## 20. Testes (Artigo XI)

- **Decisão**: no app, `vercelAmbientes.test.js` e `publicarTela.test.js` (Vitest, no ambiente padrão do app, lendo os arquivos com `node:fs`), em `tests/unit/`. Na infra, um teste em Bash por roteiro em `producao/testes/`, com `docker`, `curl`, `ssh`, `age`, `pg_dump` e `pg_restore` falsos que registram as chamadas: `testar-compose.sh`, `testar-gravar-env.sh`, `testar-instalar.sh`, `testar-publicar.sh`, `testar-copia-seguranca.sh` (também o `baixar-copia.sh`), `testar-restaurar-teste.sh`, `testar-copiar-homologacao.sh`, `testar-restaurar-producao.sh`; e `testar-conferencia.sh` com PostgreSQL 17 real em contêiner. Uma esteira nova, `.github/workflows/testes-infra.yml`, roda o `shellcheck` e todos eles a cada pedido de merge. Na API, o fluxo novo roda a suíte existente antes de publicar, e `testar-publicar-producao.sh` confere a forma do fluxo (disparo, environment, segredos só por nome, `StrictHostKeyChecking=yes`, imagem por resumo), rodado pelo `testes-api.yml`. No app, `publicarProducao.test.js` confere a forma do fluxo da tela e a função `enderecoConferencia`. Nenhuma tela muda, então não há teste Playwright novo.
- **Motivo**: Artigo XI: toda construção entra com testes no mesmo pedido de merge.

## 21. Publicação automática da tela

- **Decisão**: novo fluxo `.github/workflows/publicar-producao.yml` no `bendito-delivary-app`, disparado no envio para a `main`: job `testes` chamando `testes-app.yml` por `workflow_call` (análise estática, formatação, Vitest, construção e Playwright) e job `publicacao` no environment `producao`, que confere a API (item 22) e roda `vercel deploy --prod --local-config vercel.producao.json --token "$VERCEL_TOKEN" --yes`, com `VERCEL_ORG_ID` e `VERCEL_PROJECT_ID` do projeto `bendito-fogao` no ambiente do passo. O `testes-app.yml` perde o disparo de envio para a `main`, que passa a este fluxo, para os testes não rodarem duas vezes. Decisão do responsável de 11/12/2026.
- **Motivo**: FR-018 e FR-019. A ligação pela variável de ambiente dispensa o `.vercel/project.json`, que não é versionado.
- **Alternativas descartadas**: a integração do Vercel com o GitHub (publica sem esperar a API); publicar pelo `publicar-tela.js` dentro do fluxo (o roteiro faz `vercel link`, que não é preciso com as variáveis, e confere a árvore, que no executor está sempre limpa).

## 22. Ordem entre os dois repositórios

- **Decisão**: a constituição não tem regra de API retrocompatível (o Artigo X só classifica a versão; o Artigo XII só exige migrations revisadas). Por isso a promoção é feita primeiro na API e, com o fluxo dela verde, depois no app. O fluxo do app só publica se `CONFERIR_API` responder `200`, tentando a cada 5 segundos por até 60 segundos. `CONFERIR_API` é montado por `scripts/endereco-conferencia.js` a partir do destino de `vercel.producao.json`, trocando `/api/:path*` por `/api/v1/marca`, para o endereço interno ter uma única fonte no app.
- **Motivo**: FR-018. Uma tela nova pode chamar uma rota que a API antiga não tem.
- **Limite**: a resposta `200` prova que a API está no ar, não que é a versão nova. Conferir a versão exigiria uma rota nova na API (fora do escopo: a API não muda). A ordem fica como regra de operação, no README do app e da API e no guia rápido (cenário 14).
- **Alternativas descartadas**: o fluxo do app esperar o fluxo da API do mesmo commit (os repositórios têm commits diferentes; não há como ligar um ao outro sem acordo de versão); variável `CONFERIR_API` no environment (segunda fonte do endereço, que pode divergir do `vercel.producao.json`).

## 23. Cópia local antes da publicação

- **Decisão**: o `publicar.sh` sempre faz uma cópia local completa antes de trocar a imagem, com `copia-seguranca.sh --local`, que grava `pg_dump --format=custom` em `/opt/bendito/copias-locais/bendito-prod-AAAAMMDD-HHMMSS.dump` (pasta `700`, arquivos `600`, dono `deploy`) e guarda as 3 mais recentes (**A confirmar**). A cópia vem depois de a imagem nova ser baixada (para uma imagem que não baixa não gerar cópia) e antes da troca. Falha na cópia: nada é trocado, código 6, fluxo vermelho. A cópia local não é cifrada: fica no mesmo disco e com o mesmo acesso que o próprio volume do banco, então a cifra não protege nada a mais e obrigaria a trazer a chave privada à VPS para restaurar.
- **Motivo**: FR-016 e FR-017. A volta automática troca só a imagem: se a versão nova aplicou uma migration e não respondeu, o banco fica com o esquema novo. A cópia local é o ponto de restauração exato da publicação. Não custa nada: poucos megabytes no disco da VPS, segundos de execução, nenhum serviço novo.
- **Limite**: a cópia local não é cópia de segurança, porque não sai da VPS; não substitui a do item 8.
- **Alternativas descartadas**: copiar só quando houver migration nova (exige ler o histórico do Flyway e as migrations da imagem antes de subi-la, código a mais no caminho da publicação para economizar segundos, e um erro nessa comparação deixaria uma publicação sem ponto de volta); enviar a cópia de antes da publicação para fora da VPS (dependia do R2, retirado pela decisão de 11/12/2026); nenhuma cópia (uma migration ruim só se desfaria com a última cópia manual, que pode ter dias).

## 24. Banco atualizado junto com a API

- **Decisão**: o banco não tem passo próprio de publicação. A API já roda o Flyway na subida (`spring.flyway.enabled: true` no `application.yml`), então cada imagem nova aplica as suas migrations sobre os dados existentes no volume `bendito_prod_banco`, que nenhuma publicação recria nem esvazia. A volta à imagem anterior não desfaz migration; desfazer dados só pela restauração da cópia de antes da publicação (item 23), por decisão do responsável.
- **Motivo**: FR-016 e a decisão do responsável de 11/12/2026 ("a imagem do back end e o banco lá da VPS são atualizados"). As migrations já são a única forma de mudar o esquema (Artigo XII).
- **Alternativas descartadas**: um passo do fluxo que roda as migrations antes de subir a API (duplica o que o Flyway já faz na subida e exige acesso ao banco de fora da composição, contra o FR-005).
