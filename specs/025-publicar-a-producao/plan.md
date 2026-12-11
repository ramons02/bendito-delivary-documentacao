# Plano de Implementação: Publicar a produção

**Identificador da funcionalidade**: `025-publicar-a-producao` | **Ramo de trabalho**: `docs/hu-025-publicar-a-producao-spec` | **Data**: 2026-12-11 | **Spec**: [spec.md](./spec.md)
**Entrada**: Especificação da funcionalidade em `/specs/025-publicar-a-producao/spec.md`

## Resumo

A produção sai da `main` com a tela no Vercel (`bendito-fogao-caixa`) e a API e o banco numa composição Docker própria (`bendito-prod`) na VPS Contabo, atrás do Caddy que o `Infra_vps` administra, num endereço interno com HTTPS (`<IP>.sslip.io`, decidido pelo responsável, fora do domínio do FisioClinic). Cada ambiente tem a sua configuração de repasse no app (`vercel.json` e `vercel.producao.json`), publicada por um roteiro que confere ramo e projeto, e a promoção da `dev` para a `main` leva as duas sem conflito. A imagem da API é construída pelo GitHub Actions na `main` e publicada na VPS pelo resumo, a pedido do responsável, com volta automática. O banco tem cópia diária cifrada no R2, com 7 guardadas e restauração testada. A troca de domingo copia a homologação só de leitura, recria o banco da produção, restaura, confere contagens e totais por dia e troca os atalhos do balcão, com plano de volta até o primeiro lançamento real. O agente escreve os arquivos em quatro repositórios, em seis pedidos de merge; o responsável faz os passos de administrador, de contas e a janela.

## Contexto Técnico

- **Linguagem e versão**: Bash (roteiros da VPS e testes), SQL do PostgreSQL 17 (conferência), YAML (Docker Compose, GitHub Actions, unidades do systemd em INI), JavaScript em Node 20 (roteiro de publicação da tela) e JSON (configuração do Vercel).
- **Dependências principais**: Docker Engine com Compose v2 e Caddy, já na VPS (`Infra_vps`, spec 005); `age` e `rclone` com Cloudflare R2; `pg_dump` e `pg_restore` 17; linha de comando do Vercel; `docker/build-push-action` e `docker/metadata-action` no GitHub Actions; `shellcheck`. Nenhuma dependência nova na API nem na tela.
- **Armazenamento**: PostgreSQL 17 no volume `bendito_prod_banco`; cópias cifradas em `bendito/prod/` no R2.
- **Testes**: Vitest no app (`vercelAmbientes.test.js` e `publicarTela.test.js`); testes em Bash dos roteiros da infra, com comandos falsos, e um com PostgreSQL 17 real em contêiner, numa esteira nova do GitHub Actions; a suíte existente da API roda antes de cada imagem publicada.
- **Plataforma alvo**: Vercel (tela), VPS Contabo com Ubuntu 24.04 (API e banco), Render (homologação, sem mudança).
- **Tipo de projeto**: operação e configuração, com mudança no `bendito-delivary-app`, no `bendito-delivary-api`, no `bendito-delivary-infra` e no `bendito-delivary-documentacao` (rastreabilidade).
- **Metas de desempenho**: publicação da API conferida em até 120 segundos; janela de domingo com duração de no máximo o ensaio mais 30 minutos (SC-006).
- **Restrições**: nenhum segredo em repositório nem em saída de roteiro (Artigo XIII); nada gravado na homologação; nenhum acesso do agente à VPS, ao Render, ao Vercel ou aos bancos; o que é comum na VPS muda pela esteira do `Infra_vps` (Artigo XIII, emenda 1.6.0).
- **Escala e âmbito**: um restaurante, um banco pequeno (cópia de poucos megabytes), dois ambientes.

## Verificação da Constituição

*Portão: precisa passar antes da pesquisa da Fase 0 e ser reconferido depois do desenho da Fase 1.*

Conferido contra `.specify/memory/constitution.md` na versão 1.6.0, mesclada na `dev` pelo pedido de merge #105 antes deste ramo.

- [x] Sem rastro de IA em commits, pedidos de merge, ramos, tags, comentários e documentos (Artigos IV e X)
- [x] Trabalho em ramo próprio a partir de `dev`, entregue por pedido de merge; promoção para a `main` pelo responsável (Artigo X)
- [x] Hospedagem como decidida: tela no Vercel, API e banco na VPS isolados, mesmo domínio por repasse, HTTPS até a VPS, banco fechado, cópia diária cifrada fora da VPS com restauração testada, segredos próprios, passos de administrador e publicação pelo responsável (Artigo VI, 1.6.0)
- [x] Plano de testes: Vitest no app e testes dos roteiros na infra, no mesmo pedido de merge do que cobrem; sem tela nova, sem Playwright novo (Artigo XI)
- [x] Arquitetura Java sem mudança: a API não muda; as migrations seguem só pela API, e a restauração copia o esquema sem alteração manual (Artigo XII)
- [x] Repositórios: arquivos de implantação da produção no `bendito-delivary-infra`; o que é comum à VPS, pela esteira do `Infra_vps`; constituição só aqui (Artigo XIII, 1.6.0)
- [x] Escopo e regra financeira: nenhuma regra nova; os totais da conferência usam as definições do Artigo VIII sem mudá-las
- [x] Artefatos alinhados: constituição (emenda 1.6.0), HU-025 sem mudança e protótipo sem mudança, porque nenhuma tela muda (Artigos VII e IX)
- [x] Impacto de versão: sem mudança de comportamento do software; a primeira publicação na produção é a ocasião de propor a tag `v0.1.0` da `main`, a pedido do responsável (Artigo X)

Observação sobre o código real lido na `dev` (app, API e infra em 11/12/2026):

| Peça | Hoje | Depois |
|---|---|---|
| `bendito-delivary-app/vercel.json` | Repasse de `/api/:path*` para o Render; usado pela publicação manual da homologação | Sem mudança; passa a ser só da homologação |
| `bendito-delivary-app/vercel.producao.json` | Não existe | Igual ao `vercel.json`, com destino na VPS |
| `bendito-delivary-app/.gitignore` | Sem `.vercel/` | Com `.vercel/` |
| `bendito-delivary-app/vite.config.js` | Inclui `tests/unit/**/*.test.{js,jsx}` no Vitest, ambiente `jsdom` | Sem mudança; os dois testes novos rodam no ambiente padrão e leem os arquivos com `node:fs` |
| `bendito-delivary-api/Dockerfile` | Imagem em dois estágios, usada pelo Render | Sem mudança; usada também pelo fluxo de imagem |
| `bendito-delivary-api/.github/workflows/testes-api.yml` | `mvn verify` em pedido de merge e envio para a `main` | Sem mudança |
| `bendito-delivary-infra/README.md` | "Produção ainda não tem hospedagem definida" | Tabela da produção |
| `bendito-delivary-infra/env/producao.env.example` | Endereços de exemplo (`app.exemplo.com.br`) | Valores da produção sem segredo |
| `bendito-delivary-infra/balcao/*.bat` | `ENDERECO` da homologação | `ENDERECO` da produção, no pedido 4, mesclado na janela |
| API, rota de conferência | `GET /api/v1/marca` aberta (spec 024); sem rota de saúde | Usada como conferência de que a API está no ar; nenhuma rota nova |

Nenhum teste existente quebra: o `vercel.json` não muda, a API não muda e a infra não tinha testes.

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
├── tests/unit/vercelAmbientes.test.js   # novo (pedido 1)
├── tests/unit/publicarTela.test.js      # novo (pedido 1)
├── .gitignore                           # + .vercel/ (pedido 1)
└── README.md                            # seção Publicação (pedido 1)

bendito-delivary-api/
├── .github/workflows/publicar-imagem.yml   # novo (pedido 2)
└── README.md                               # seção Imagem da produção (pedido 2)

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
│   ├── restaurar-teste.sh
│   ├── copiar-homologacao.sh
│   ├── restaurar-producao.sh
│   ├── chave-publica.age.txt            # só a pública, entregue pelo responsável
│   ├── systemd/bendito-copia-seguranca.service
│   ├── systemd/bendito-copia-seguranca.timer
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
│       ├── testar-copiar-homologacao.sh
│       └── testar-restaurar-producao.sh
├── env/producao.env.example             # valores da produção sem segredo (pedido 3)
├── variaveis.md                         # hospedagem da produção (pedido 3)
├── README.md                            # tabela da produção (pedido 3)
└── balcao/caixa-bendito-fogao.bat, balcao/configurar-impressao.bat, balcao/impressora-balcao.md   # endereço da produção (pedido 4)

bendito-delivary-documentacao/
└── docs/RASTREABILIDADE.md              # entrada da HU-025 (pedido 5)
```

**Decisão de estrutura**: tudo o que é só do Bendito Fogão na VPS nasce em `bendito-delivary-infra/producao/` e é copiado para `/opt/bendito/` pelo `instalar.sh` (Artigo XIII). O que é comum à máquina (bloco do Caddy, rede `bendito_borda`, chave no `authorized_keys` do `deploy`, nome reservado) fica fora destes repositórios, na esteira do `Infra_vps`.

## Entrega

Pedidos de merge do agente, todos para a `dev` do repositório, mesclados pelo responsável na ordem abaixo:

| Pedido | Repositório | Tarefas | Cenários que executa |
|---|---|---|---|
| 1 | `bendito-delivary-app` | T003 a T009 | 1 e 4 (testes); publicação real depois da promoção |
| 2 | `bendito-delivary-api` | T010 e T011 | 5 (imagem publicada da `main`) |
| 3 | `bendito-delivary-infra` | T012 a T039 e T045 | 3, 5 a 13 (testes dos roteiros) |
| 4 | `bendito-delivary-infra` | T040 | 11 (mesclado na janela) |
| 5 | `bendito-delivary-documentacao` | T056 | nenhum (rastreabilidade) |
| 6 | `bendito-delivary-infra` | T057 | nenhum (registro da janela) |

O pedido 3 depende do endereço do T001 (conferências) e o 1 também (destino do repasse). T045 (chave pública) entra no pedido 3 se a chave chegar antes de ele ser aberto; senão, num pedido próprio da infra antes do T046.

Passos do responsável, na ordem (Fases 1 e 9 do `tasks.md`): decisões (T001 e T002), esteira do `Infra_vps` (T042), DNS (T041), Vercel (T043), cofre e chaves (T044), mesclas e promoção (T046), montagem na VPS (T047), publicação da tela (T048), conferências (T049 e T050), ensaio (T051), data (T052), janela (T053) e depois (T054 e T055).

## Riscos

| Risco | Mitigação |
|---|---|
| Mudança no Caddy derruba o FisioClinic por segundos | Feita pela esteira do `Infra_vps`, em janela combinada, com o FisioClinic conferido antes e depois (FR-012) |
| Memória da VPS | Limites por serviço; medição na montagem contra a folga medida pelo `Infra_vps` (cenário 6) |
| Publicação da tela da produção com a configuração da homologação | `publicar-tela.js` escolhe o arquivo pelo ambiente e confere o ramo (FR-007) |
| Venda feita na homologação depois da troca | Atalhos e favoritos trocados na janela; conferência no fim do primeiro dia (FR-032) |
| Termos do plano Hobby do Vercel | Risco aceito pelo responsável (Clarifications) |
| Expiração do banco do Render em 03/01/2027 | Troca marcada antes, com data de reserva (FR-022) |
| Chave privada da cópia perdida | Guardada no cofre do responsável; o teste de restauração mensal a exige e prova que ela existe (FR-021) |

## Fronteiras com outras histórias

- **Spec 013 e spec 024**: a sessão, o cookie, as contas iniciais e a leitura aberta da marca são usados como estão. As variáveis `ADMIN_*` só servem à produção vazia e saem na janela (spec 024: com contas no banco, são ignoradas).
- **Spec 016**: a reimpressão de um pedido existente confere a impressão sem gravar.
- **Impressão pelo celular, monitoramento com alertas, domínio próprio, plano pago e a homologação fora do Render**: fora do escopo (HU-025).

## Rastreamento de Complexidade

| Escolha | Por que é preciso | Alternativa mais simples descartada |
|---|---|---|
| Dois arquivos de configuração do Vercel | O destino do repasse não aceita variável e a `main` recebe tudo da `dev` | Um arquivo por ramo, que conflita a cada promoção |
| Roteiros com teste em Bash na infra | Artigo XI: toda construção entra com teste, e os roteiros mexem no banco da produção | Comandos soltos num documento, sem prova |
| Restauração na produção por roteiro, com banco recriado | Tira a conta de teste e garante a conferência antes de subir a API | Restaurar por cima, que deixa sobras |
