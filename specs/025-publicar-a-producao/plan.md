# Plano de Implementação: Publicar a produção

**Identificador da funcionalidade**: `025-publicar-a-producao` | **Ramo de trabalho**: `docs/hu-025-publicar-a-producao-spec` | **Data**: 2026-12-11 | **Spec**: [spec.md](./spec.md)
**Entrada**: Especificação da funcionalidade em `/specs/025-publicar-a-producao/spec.md`

## Resumo

A produção sai da `main` com a tela no Vercel (`bendito-fogao`) e a API e o banco numa composição Docker própria (`bendito-prod`) na VPS Contabo, atrás do Caddy que o `Infra_vps` administra, num endereço interno com HTTPS (`<IP>.sslip.io`, decidido pelo responsável, fora do domínio do FisioClinic). Cada ambiente tem a sua configuração de repasse no app (`vercel.json` e `vercel.producao.json`), e a promoção da `dev` para a `main` leva as duas sem conflito. Por decisão do responsável de 11/12/2026, promover para a `main` publica a produção sozinha: o fluxo do GitHub Actions da API roda os testes, publica a imagem no `ghcr.io` e chama por SSH o `publicar.sh` da VPS, que copia o banco, troca a imagem (o Flyway aplica as migrations novas sobre os dados) e volta sozinho à anterior se a API não responder, deixando o fluxo vermelho; o fluxo do app roda os testes e, com a API da produção respondendo, publica a tela no `bendito-fogao`. A promoção é feita primeiro na API e depois no app. Os segredos ficam no environment `producao` de cada repositório, sem aprovação manual. A homologação segue como hoje, e o roteiro `publicar-tela.js` publica a homologação e serve de reserva da produção. Sem serviço pago (emenda 1.7.0), a cópia de segurança é feita por roteiro quando o responsável ou o cliente pedir, cifrada na VPS e baixada para a máquina do responsável, com restauração testada antes da troca e depois de mudança de infraestrutura; o cliente guarda o CSV do histórico todo mês; e cada publicação deixa uma cópia local na VPS como ponto de volta. A troca de domingo copia a homologação só de leitura, recria o banco da produção, restaura, confere contagens e totais por dia e troca os atalhos do balcão, com plano de volta até o primeiro lançamento real. O agente escreve os arquivos em quatro repositórios, em seis pedidos de merge; o responsável faz os passos de administrador, de contas, dos segredos do GitHub, as promoções e a janela do domingo 27/12/2026, com reserva em 03/01/2027.

## Contexto Técnico

- **Linguagem e versão**: Bash (roteiros da VPS e testes), SQL do PostgreSQL 17 (conferência), YAML (Docker Compose e GitHub Actions), JavaScript em Node 20 (roteiro de publicação da tela) e JSON (configuração do Vercel).
- **Dependências principais**: Docker Engine com Compose v2 e Caddy, já na VPS (`Infra_vps`, spec 005); `age`; `pg_dump` e `pg_restore` 17; linha de comando do Vercel (também no GitHub Actions do app); `docker/build-push-action` e `docker/metadata-action` no GitHub Actions; o cliente `ssh` do executor do GitHub Actions; environments do GitHub (repositórios públicos, plano gratuito); `shellcheck`. Nenhuma dependência nova na API nem na tela.
- **Armazenamento**: PostgreSQL 17 no volume `bendito_prod_banco`; cópias locais de antes da publicação em `/opt/bendito/copias-locais/` (3 guardadas); cópias de segurança cifradas na máquina do responsável, sem armazenamento externo pago.
- **Testes**: Vitest no app (`vercelAmbientes.test.js`, `publicarTela.test.js` e `publicarProducao.test.js`); teste em Bash da forma do fluxo de publicação na API (`testar-publicar-producao.sh`); testes em Bash dos roteiros da infra, com comandos falsos, e um com PostgreSQL 17 real em contêiner, numa esteira nova do GitHub Actions; a suíte existente da API roda antes de cada imagem publicada.
- **Plataforma alvo**: Vercel (tela), VPS Contabo com Ubuntu 24.04 (API e banco), Render (homologação, sem mudança).
- **Tipo de projeto**: operação e configuração, com mudança no `bendito-delivary-app`, no `bendito-delivary-api`, no `bendito-delivary-infra` e no `bendito-delivary-documentacao` (rastreabilidade).
- **Metas de desempenho**: publicação da API conferida em até 120 segundos; API e tela no ar em até 20 minutos depois do envio para a `main` de cada repositório (SC-010); roteiro do cardápio na janela de domingo com duração de no máximo o ensaio mais 10 minutos (SC-006).
- **Restrições**: nenhum segredo em repositório, em saída de roteiro nem no registro dos fluxos (Artigo XIII); segredos do GitHub só pelo responsável; nada gravado na homologação; nenhum acesso do agente à VPS, ao Render, ao Vercel ou aos bancos; o que é comum na VPS muda pela esteira do `Infra_vps` (Artigo XIII, emenda 1.6.0).
- **Escala e âmbito**: um restaurante, um banco pequeno (cópia de poucos megabytes), dois ambientes.

## Verificação da Constituição

*Portão: precisa passar antes da pesquisa da Fase 0 e ser reconferido depois do desenho da Fase 1.*

Conferido contra `.specify/memory/constitution.md` na versão 1.7.0, emendada na mesma entrega desta atualização sobre a 1.6.0 (pedido de merge #105).

- [x] Sem rastro de IA em commits, pedidos de merge, ramos, tags, comentários e documentos (Artigos IV e X)
- [x] Trabalho em ramo próprio a partir de `dev`, entregue por pedido de merge; promoção para a `main` pelo responsável (Artigo X)
- [x] Hospedagem como decidida: tela no Vercel, API e banco na VPS isolados, mesmo domínio por repasse, HTTPS até a VPS, banco fechado, cópia de segurança manual sob demanda, cifrada e fora da VPS, com restauração testada antes da troca e depois de mudança de infraestrutura, e o CSV do cliente, segredos próprios, passos de administrador pelo responsável e publicação decidida por ele: a promoção para a `main`, que só ele faz (Artigo X), é o ato de publicar, e o fluxo só executa (Artigo VI, emenda 1.7.0)
- [x] Plano de testes: Vitest no app, teste da forma do fluxo na API e testes dos roteiros na infra, no mesmo pedido de merge do que cobrem; sem tela nova, sem Playwright novo (Artigo XI)
- [x] Arquitetura Java sem mudança: a API não muda; as migrations seguem só pela API e rodam na subida de cada imagem publicada, e a restauração copia o esquema sem alteração manual (Artigo XII)
- [x] Repositórios: arquivos de implantação da produção no `bendito-delivary-infra`; o que é comum à VPS, pela esteira do `Infra_vps`; constituição só aqui (Artigo XIII, 1.6.0)
- [x] Escopo e regra financeira: nenhuma regra nova; os totais da conferência usam as definições do Artigo VIII sem mudá-las
- [x] Artefatos alinhados: constituição (emenda 1.7.0 nesta entrega, sobre a 1.6.0), HU-025 atualizada na mesma entrega (cópia de segurança, data da troca e publicação automática) e protótipo sem mudança, porque nenhuma tela muda (Artigos VII e IX)
- [x] Impacto de versão: sem mudança de comportamento do software; a primeira publicação na produção é a ocasião de propor a tag `v0.1.0` da `main`, a pedido do responsável (Artigo X)

Observação sobre o código real lido na `dev` (app, API e infra em 11/12/2026):

| Peça | Hoje | Depois |
|---|---|---|
| `bendito-delivary-app/vercel.json` | Repasse de `/api/:path*` para o Render; usado pela publicação manual da homologação | Sem mudança; passa a ser só da homologação |
| `bendito-delivary-app/vercel.producao.json` | Não existe | Igual ao `vercel.json`, com destino na VPS |
| `bendito-delivary-app/.gitignore` | Sem `.vercel/` | Com `.vercel/` |
| `bendito-delivary-app/vite.config.js` | Inclui `tests/unit/**/*.test.{js,jsx}` no Vitest, ambiente `jsdom` | Sem mudança; os dois testes novos rodam no ambiente padrão e leem os arquivos com `node:fs` |
| `bendito-delivary-api/Dockerfile` | Imagem em dois estágios, usada pelo Render | Sem mudança; usada também pelo fluxo de imagem |
| `bendito-delivary-api/.github/workflows/testes-api.yml` | `mvn verify` em pedido de merge e envio para a `main` | Ganha `workflow_call` e o passo do `testar-publicar-producao.sh`; perde o envio para a `main`, que passa ao fluxo de publicação |
| `bendito-delivary-api/.github/workflows/publicar-producao.yml` | Não existe | Testes, imagem no `ghcr.io` e publicação na VPS por SSH, no envio para a `main` |
| `bendito-delivary-app/.github/workflows/testes-app.yml` | Análise, formatação, Vitest, construção e Playwright em pedido de merge e envio para a `main` | Ganha `workflow_call`; perde o envio para a `main`, que passa ao fluxo de publicação |
| `bendito-delivary-app/.github/workflows/publicar-producao.yml` | Não existe | Testes, conferência da API e `vercel deploy --prod` no `bendito-fogao`, no envio para a `main` |
| `bendito-delivary-infra/README.md` | "Produção ainda não tem hospedagem definida" | Tabela da produção |
| `bendito-delivary-infra/env/producao.env.example` | Endereços de exemplo (`app.exemplo.com.br`) | Valores da produção sem segredo |
| `bendito-delivary-infra/balcao/*.bat` | `ENDERECO` da homologação | `ENDERECO` da produção, no pedido 4, mesclado na janela |
| API, rota de conferência | `GET /api/v1/marca` aberta (spec 024); sem rota de saúde | Usada como conferência de que a API está no ar; nenhuma rota nova |

Nenhum teste existente quebra: o `vercel.json` não muda, a API não muda, a infra não tinha testes, e os fluxos de testes continuam rodando em todo pedido de merge e, pela chamada dos fluxos de publicação, em todo envio para a `main`.

## Estrutura do Projeto

### Documentação desta funcionalidade

```text
specs/025-publicar-a-producao/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── repasse-por-ambiente.md
│   ├── producao-na-vps.md
│   ├── publicacao-automatica.md
│   └── roteiro-da-troca.md
├── checklists/
│   └── requirements.md
└── tasks.md
```

### Código-fonte de destino

```text
bendito-delivary-app/
├── vercel.producao.json                 # novo (pedido 1)
├── scripts/publicar-tela.js            # novo (pedido 1)
├── scripts/endereco-conferencia.js      # novo (pedido 1)
├── .github/workflows/publicar-producao.yml   # novo (pedido 1)
├── .github/workflows/testes-app.yml     # + workflow_call (pedido 1)
├── tests/unit/publicarProducao.test.js  # novo (pedido 1)
├── tests/unit/vercelAmbientes.test.js   # novo (pedido 1)
├── tests/unit/publicarTela.test.js      # novo (pedido 1)
├── .gitignore                           # + .vercel/ (pedido 1)
└── README.md                            # seção Publicação (pedido 1)

bendito-delivary-api/
├── .github/workflows/publicar-producao.yml # novo (pedido 2)
├── .github/workflows/testes-api.yml        # + workflow_call e teste do fluxo (pedido 2)
├── .github/testes/testar-publicar-producao.sh # novo (pedido 2)
└── README.md                               # seção Imagem e publicação da produção (pedido 2)

bendito-delivary-infra/
├── .github/workflows/testes-infra.yml   # novo (pedido 3)
├── producao/                            # novo (pedido 3)
│   ├── compose.yaml
│   ├── conferencias.env.example
│   ├── instalar.sh
│   ├── gravar-env.sh
│   ├── publicar.sh
│   ├── conferir-contagens.sql
│   ├── copia-seguranca.sh
│   ├── baixar-copia.sh                  # roda na máquina do responsável
│   ├── restaurar-teste.sh
│   ├── levar-cardapio.sh                # roda na máquina do responsável; único passo de dados da troca (revisão de 11/12/2026)
│   ├── copiar-homologacao.sh            # fora da troca desde 11/12/2026, guardado
│   ├── restaurar-producao.sh            # fora da troca; só o --esvaziar segue útil
│   ├── chave-publica.age.txt            # só a pública, entregue pelo responsável
│   ├── README.md
│   ├── roteiro-da-troca.md
│   └── testes/
│       ├── apoio/falsos.sh
│       ├── rodar-testes.sh
│       ├── testar-compose.sh
│       ├── testar-gravar-env.sh
│       ├── testar-instalar.sh
│       ├── testar-publicar.sh
│       ├── testar-conferencia.sh
│       ├── testar-copia-seguranca.sh
│       ├── testar-restaurar-teste.sh
│       ├── testar-levar-cardapio.sh
│       ├── testar-copiar-homologacao.sh
│       └── testar-restaurar-producao.sh
├── env/producao.env.example             # valores da produção sem segredo (pedido 3)
├── variaveis.md                         # hospedagem da produção (pedido 3)
├── README.md                            # tabela da produção (pedido 3)
└── balcao/caixa-bendito-fogao.bat, balcao/configurar-impressao.bat, balcao/impressora-balcao.md   # endereço da produção (pedido 4)

bendito-delivary-documentacao/
└── docs/RASTREABILIDADE.md              # entrada da HU-025 (pedido 5)
```

**Decisão de estrutura**: tudo o que é só do Bendito Fogão na VPS nasce em `bendito-delivary-infra/producao/` e é copiado para `/opt/bendito/` pelo `instalar.sh` (Artigo XIII). O que é comum à máquina (bloco do Caddy, rede `bendito_borda`, chave pública da publicação no `authorized_keys` do `deploy`, SSH alcançável pelo GitHub Actions) fica fora destes repositórios, na esteira do `Infra_vps`.

## Entrega

Pedidos de merge do agente, todos para a `dev` do repositório, mesclados pelo responsável na ordem abaixo:

| Pedido | Repositório | Tarefas | Cenários que executa |
|---|---|---|---|
| 1 | `bendito-delivary-app` | T003 a T013 | 1, 4 e 14 (testes); publicação real na promoção |
| 2 | `bendito-delivary-api` | T014 a T018 | 5, 14 e 15 (forma do fluxo); publicação real na promoção |
| 3 | `bendito-delivary-infra` | T019 a T046 e T052 | 3, 5 a 13 e 15 (testes dos roteiros) |
| 4 | `bendito-delivary-infra` | T047 | 11 (mesclado na janela) |
| 7 | `bendito-delivary-infra` | T070 a T072 | 10 e 11 (`levar-cardapio.sh` e os testes dele; roteiro da troca revisto) |
| 5 | `bendito-delivary-documentacao` | T068 | nenhum (rastreabilidade) |
| 6 | `bendito-delivary-infra` | T069 | nenhum (registro da janela) |

Os pedidos 1 e 3 dependem do endereço do T001 (destino do repasse e conferências). T052 (chave pública `age`) entra no pedido 3 se a chave chegar antes de ele ser aberto; senão, num pedido próprio da infra antes do T056.

Passos do responsável, na ordem (Fases 1 e 9 do `tasks.md`): decisões (T001 e T002); chave SSH da publicação (T048) e esteira do `Infra_vps` (T049); Vercel (T050); cofre (T051); environment `producao` e segredos do GitHub (T053 a T055); mescla e promoção da infra (T056); montagem na VPS (T057); promoção da API, que publica sozinha (T058); promoção do app, que publica sozinho (T059); conferências (T060 a T062); ensaio (T063); confirmação de 27/12/2026 e CSV do cliente (T064); janela (T065) e depois (T066 e T067).

## Riscos

| Risco | Mitigação |
|---|---|
| Mudança no Caddy derruba o FisioClinic por segundos | Feita pela esteira do `Infra_vps`, em janela combinada, com o FisioClinic conferido antes e depois (FR-012) |
| Memória da VPS | Limites por serviço; medição na montagem contra a folga medida pelo `Infra_vps` (cenário 6) |
| Publicação da tela da produção com a configuração da homologação | `publicar-tela.js` escolhe o arquivo pelo ambiente e confere o ramo (FR-007) |
| Venda feita na homologação depois da troca | Atalhos e favoritos trocados na janela; conferência pela tela da homologação no fim do primeiro dia (FR-036) |
| Cardápio diferente nos dois ambientes depois do roteiro | Conferência ao fim do roteiro, com as diferenças listadas; o roteiro é idempotente e pode ser rodado de novo (FR-030 e FR-031) |
| Senha do responsável exposta pelo roteiro | Pedida sem eco, passada ao `curl` por arquivo temporário em `/dev/shm`, nunca na linha de comando nem na saída; pasta apagada em qualquer saída (FR-029) |
| Termos do plano Hobby do Vercel | Risco aceito pelo responsável (Clarifications) |
| Expiração do banco do Render em 03/01/2027 | Troca em 27/12/2026; a reserva de 03/01/2027 é o próprio dia da expiração e começa antes do horário mostrado no painel do Render. Depois de expirado, o banco fica inacessível e é apagado 14 dias depois: o cardápio levado no ensaio fica na produção, e o histórico antigo fica só no CSV dos fechamentos baixado pelo cliente (FR-026) |
| Chave da publicação guardada no GitHub | Chave exclusiva do Bendito Fogão, com `command=` fixo e `restrict`: só pede publicação por resumo; environment só para a `main`; troca pelo responsável se vazar (FR-019) |
| Versão nova que aplica migration e não responde | Volta automática da imagem; cópia local feita antes da publicação como ponto de restauração; restauração por decisão do responsável (FR-016 e FR-017) |
| App promovido antes da API | Ordem obrigatória API e depois app; o fluxo do app não publica sem a API respondendo (FR-018) |
| Promoção para a `main` durante a janela da troca | Portão P1 proíbe promoções do ensaio até o fim da janela |
| Chave privada da cópia perdida | Guardada no cofre do responsável; o teste de restauração antes da troca e depois de cada mudança de infraestrutura a exige e prova que ela existe (FR-025) |
| Perda da VPS com a última cópia de segurança antiga | Cópia depois da troca e antes de cada mudança de infraestrutura (FR-023); o cliente pede uma cópia quando quiser; CSV mensal do cliente como último recurso (FR-024) |

## Fronteiras com outras histórias

- **Spec 013 e spec 024**: a sessão, o cookie, as contas iniciais e a leitura aberta da marca são usados como estão. As variáveis `ADMIN_*` só servem à produção vazia e saem na janela (spec 024: com contas no banco, são ignoradas).
- **Spec 016**: a impressão do cupom é conferida no primeiro pedido real do dia, porque a produção começa sem pedidos (revisão de 11/12/2026).
- **Spec 014 e spec 013**: as rotas do cardápio (`contracts/api-cardapio.md` da 014) e da sessão (`contracts/api-sessao.md` da 013) são usadas como estão pelo `levar-cardapio.sh`; as contas do cliente são criadas pela tela Contas da spec 024.
- **Impressão pelo celular, monitoramento com alertas, domínio próprio, plano pago e a homologação fora do Render**: fora do escopo (HU-025).

## Rastreamento de Complexidade

| Escolha | Por que é preciso | Alternativa mais simples descartada |
|---|---|---|
| Fluxo de publicação em cada repositório, com environment | Decisão do responsável: publicar ao promover, sem passo manual | Publicação pedida à mão pelo responsável, a decisão anterior |
| Dois arquivos de configuração do Vercel | O destino do repasse não aceita variável e a `main` recebe tudo da `dev` | Um arquivo por ramo, que conflita a cada promoção |
| Roteiros com teste em Bash na infra | Artigo XI: toda construção entra com teste, e os roteiros mexem no banco da produção | Comandos soltos num documento, sem prova |
| Restauração na produção por roteiro, com banco recriado | Tira a conta de teste e garante a conferência antes de subir a API | Restaurar por cima, que deixa sobras |
