# Plano de Implementação: Configuração do sistema

**Identificador da funcionalidade**: `024-configuracao-do-sistema` | **Ramo de trabalho**: `docs/hu-024-spec-configuracao-do-sistema` | **Data**: 2026-12-04 | **Spec**: [spec.md](./spec.md)
**Entrada**: Especificação da funcionalidade em `/specs/024-configuracao-do-sistema/spec.md`

## Resumo

As contas do administrador saem das variáveis de ambiente e passam para a tabela `conta_admin`, semeada pelas variáveis só quando o banco não tem conta. A sessão da spec 013 passa a ser ligada à conta (`sessao_admin.conta_id`) e só vale com a conta ativa. Dois módulos novos na API: `conta` (contas iniciais, Minha conta e Contas) e `marca` (identidade da marca, com leitura aberta e escrita com sessão). No app, a tela `Configuração`, aberta pelo topo, com as seções `Minha conta`, `Contas` e `Identidade da marca`, e a identidade aplicada por um contexto do React em todos os lugares onde a marca aparece hoje. O protótipo ganha a mesma tela. A entrega vai em seis pedidos de merge, cada um com os testes do código que leva.

## Contexto Técnico

- **Linguagem e versão**: Java 25 com Spring Boot 4.1 no back-end; JavaScript com React 19 e Vite no front-end e no protótipo.
- **Dependências principais**: `JdbcTemplate`, Flyway, `BCryptPasswordEncoder` (já usado pela spec 013). Nenhuma dependência nova.
- **Armazenamento**: PostgreSQL. Migrations `V15__cria_conta_admin_e_liga_sessao.sql` e `V16__cria_marca.sql`. A imagem da logo fica em `BYTEA` na linha única de `marca`.
- **Testes**: JUnit 5 com Mockito (unitários), Testcontainers com PostgreSQL real (ponta a ponta de API), Vitest e Playwright em computador e em largura de celular.
- **Plataforma alvo**: aplicação web responsiva, no balcão, em computador, tablet e celular.
- **Tipo de projeto**: aplicação web, com mudança no `bendito-delivary-api`, no `bendito-delivary-app`, no `bendito-delivary-infra` (texto das variáveis) e no `bendito-delivary-documentacao` (protótipo e notas das specs vizinhas).
- **Metas de desempenho**: a leitura da marca é uma linha; a lista de contas tem no máximo 50 linhas. A imagem da logo, de até 1 MB, é pedida por endereço com versão e guardada pelo navegador. Sem meta numérica além do prazo de 10 segundos da tela de espera (spec 012).
- **Restrições**: nenhuma senha, resumo ou imagem em log; contas nunca apagadas (Artigo XII); a leitura da marca é a única rota de dados aberta (Artigo VI); a cor só troca os dois tons da cor de ação (Artigo III).
- **Escala e âmbito**: um restaurante, até 50 contas, uma identidade.

## Verificação da Constituição

*Portão: precisa passar antes da pesquisa da Fase 0 e ser reconferido depois do desenho da Fase 1.*

Conferido contra `.specify/memory/constitution.md` na versão 1.5.0, que está no pedido de merge da emenda (ainda não mesclado). Este plano depende dessa emenda: sem ela, as contas no banco contrariam o Artigo VI 1.4.0, e a leitura aberta da marca contraria a regra "toda rota exige sessão".

- [x] Sem rastro de IA em commits, pedidos de merge, ramos, tags, comentários e documentos (Artigos IV e X)
- [x] Trabalho em ramo próprio a partir de `dev`, entregue por pedido de merge mesclado só pelo responsável (Artigo X)
- [x] Back-end na arquitetura `core/` mais `business/`, com módulos `conta` e `marca` próprios, `JdbcTemplate`, validação em classes de validação, `GlobalExceptionHandler` sem mudança e nenhum `DELETE` físico (Artigos VI e XII)
- [x] Plano de testes: unitários, ponta a ponta de API com PostgreSQL real, Vitest e Playwright em computador e celular, no mesmo pedido de merge do código que cobrem (Artigo XI)
- [x] Escopo: configuração do sistema, contas e parametrização da marca entraram no Artigo II pela emenda 1.5.0; níveis de permissão, recuperação de senha e cor livre seguem fora
- [x] Autenticação: contas no banco, variáveis só para as contas iniciais, resumo BCrypt, ao menos uma conta ativa, sessão no servidor, bloqueio global, leitura da marca como única rota de dados aberta (Artigo VI, 1.5.0)
- [x] Identidade visual: os valores do Artigo III são o padrão; tema claro, fontes e formato dos componentes não mudam; seis cores com contraste conferido (Artigo III, 1.5.0)
- [x] Regra financeira: nenhuma. Trocar a identidade não altera pedidos, vendas nem dias (Artigo VIII sem mudança)
- [x] Artefatos alinhados: constituição (emenda 1.5.0), HU-024 e protótipo, alinhado pela tarefa do pedido de merge de documentação, com teste Playwright (Artigos VII, IX e XI)
- [x] Impacto de versão: proposta de MINOR, funcionalidade nova compatível. A decisão é do responsável (Artigo X)

Observação sobre a base: o ramo parte da `dev` com as specs 001 a 023 e a emenda 1.5.0 mesclada por cima. A implementação vem depois das HU-001 a HU-023. Desta história dependem de fato a spec 013 (sessão, bloqueio, filtro, `AbstractIntegrationTest`, simulação da sessão no Playwright), a spec 012 (`TelaEspera`, `PaginaInicialPage`, prazo de 10 segundos), a spec 016 (`CupomPedido`), a spec 021 (`mensagemPedido`, `formatarTelefone`) e a spec 023 (`textoCardapio`).

Observação sobre o código real lido na `dev` (API `510a927`, app `1e48c76`):

| Peça | Hoje | Depois |
|---|---|---|
| `CredencialAdministrador` (`business/sessao`) | Lê `ADMIN_USUARIO`, `ADMIN_SENHA_HASH` e `ADMIN_CONTAS_EXTRAS` na criação do bean e impede a subida se algo estiver fora da regra | Sai. A leitura e a validação vão para `ContasIniciais` (`business/conta`), chamada só pelo `SemeadorContasIniciais` quando `conta_admin` está vazia |
| `SessaoService.entrar` | Procura a conta em `CredencialAdministrador.buscar`; usa o resumo da principal quando o usuário não existe | Procura em `IContaRepository.buscarPorUsuario`; conta inexistente ou desativada confere contra um resumo fictício gerado na subida; a contagem passa para `ControleTentativas` |
| `SessaoService.confirmar` e `SessaoFiltro` | Sessão válida por `token_resumo`, sem conta | Sessão válida só com `conta_id` de conta ativa; o filtro guarda a `SessaoAtiva` no atributo `SessaoFiltro.ATRIBUTO_SESSAO` do pedido |
| `sessao_admin.usuario` (V14) | Usuário de quem entrou, nulo nas antigas | Continua gravado na entrada, como registro histórico; a resposta usa o usuário atual da conta |
| `SessaoFiltro.liberado` | `OPTIONS` e as três rotas de `/api/v1/sessao` | Mais `GET /api/v1/marca` e `GET /api/v1/marca/logo` (segundo pedido da API) |
| `Cabecalho.jsx` | Logo e `Bendito Fogão` fixos, quatro abas, `Administrador`, `Sair` | Logo e nome da identidade, botão `Configuração` depois de `Histórico` |
| `TEXTOS_CUPOM`, `TOPO`, `APRESENTACAO`, `RODAPE`, `CONTATOS`, `TEXTOS_LOGIN`, `LEMA` de `whatsapp.js`, `TEXTOS_CARDAPIO_PARA_ENVIAR` | Nome, lema e contatos fixos | Os textos com a marca passam a vir de `useMarca()` ou do parâmetro `marca`; as constantes antigas ficam só como padrão em `MARCA_PADRAO` |
| `estilos.css`, `styles/login.css`, `styles/paginaInicial.css` | `#f58a1f` e `#d86c0c` escritos em quatro gradientes, fora das variáveis | Os quatro gradientes passam a usar `var(--laranja)` e `var(--laranja-escuro)`, que a cor escolhida troca |

Observação sobre os testes existentes que esta história quebra ou exige conferir:

- API, spec 013, quebram e são reescritos no primeiro pedido da API:
  - `CredencialAdministradorTest.java` e `CredencialAdministradorContasExtrasTest.java`: a classe sai. Os casos de usuário e resumo (vazio, 61 caracteres, prefixos `$2a$`, `$2b$` e `$2y$`, texto sem o resumo, dez extras, repetido, formato `usuario:resumo`) vão para `ContasIniciaisTest.java`, chamando `ContasIniciais.ler()`; os casos de `SessaoPropriedades` (`parametrosTemOsPadroesDaHistoria`, `parametrosAceitamOsLimitesEOCookieSemSecure`, `sessaoHorasZeroOuAcimaDoLimiteImpedeASubida`, `tentativasEBloqueioForaDosLimitesImpedemASubida`) vão para `SessaoPropriedadesTest.java`, sem mudar o que conferem (T013).
  - `SessaoServiceTest.java` e `SessaoServiceBloqueioTest.java`: o construtor do `SessaoService` troca `CredencialAdministrador` por `IContaRepository`, `ControleTentativas` e o resumo fictício. A preparação passa a simular o repositório de contas; os casos de vários administradores (`yure`) usam contas simuladas, e a conta desativada ganha caso próprio (T016).
  - `SessaoFiltroTest.java`: o filtro passa a chamar `sessaoAtiva` em vez de `confirmar` e a guardar o atributo; os casos `sessaoValidaChamaACadeia` e `codigoDesconhecidoOuSessaoVencidaRecebe401` mudam a simulação (T017). Os casos das rotas abertas da marca entram no segundo pedido da API (T046).
  - `SessaoVariosAdministradoresIT.java`: dependia de `ADMIN_CONTAS_EXTRAS` num contexto próprio, mas o contêiner é único e já tem contas quando ele sobe, então a variável é ignorada (FR-003). Passa a criar a segunda conta direto no banco pelo `criarConta` da base (T018).
  - `RotasProtegidasIT.java`: ganha as rotas de `/api/v1/contas` e `/api/v1/minha-conta` no primeiro pedido (T033) e as rotas de escrita de `/api/v1/marca` no segundo, com a leitura e a logo fora da lista e um teste próprio de que respondem sem sessão (T046).
  - `AbstractIntegrationTest.java`: `criarSessao` passa a gravar `conta_id` da conta `admin`, criada pela semeadura na primeira subida do contêiner; ganha `criarConta(usuario, senha)` e `criarSessaoDaConta(contaId)`. Sem isso, todas as sessões de teste de todas as specs seriam inválidas (T012).
- API, spec 013, conferidos sem mudança e executados no primeiro pedido: `SessaoControllerIT.java`, `LoginBloqueioIT.java`, `LoginBloqueioConcorrenciaIT.java`, `SessaoExpiracaoIT.java`, `GeradorTokenTest.java` e `SessaoValidationTest.java` (T020). Os testes de integração das specs 001 a 023 herdam a base e não mudam.
- App, primeiro pedido: nenhum teste existente quebra; o botão `Configuração` entra no topo sem mudar as abas, e nenhum teste conta os botões de `Seções` (conferido por busca em `tests/`).
- App, segundo pedido:
  - `App.entrada.test.jsx`, `AppSessao.test.jsx` e `AppSessaoProtecao.test.jsx`: a `App` passa a ler a identidade na abertura. Os três ganham a simulação de `marcaService.ler` resolvendo com a marca padrão, sem mudar o que conferem; no `AppSessaoProtecao.test.jsx`, que simula o `fetch`, a simulação do serviço evita que a leitura da marca conte como pedido do caixa (T056).
  - `CupomPedido.test.jsx`: a lista de linhas do cupom ganha as duas linhas `WhatsApp 62 99400-7655` e `WhatsApp 62 99323-9352` antes do lema (T056).
  - Conferidos sem mudança, porque o contexto e os parâmetros novos têm a marca padrão como valor inicial: `PaginaInicialPage.test.jsx`, `LoginPage.test.jsx`, `TelaEspera.test.jsx`, `whatsapp.test.js`, `textoCardapio.test.js`, `CardapioParaEnviar.test.jsx`, `JanelaPedido.test.jsx` e `JanelaPedidoLeitura.test.jsx` (T056).
  - Playwright: todos os arquivos passam por `prepararApi` em `tests/e2e/apoio.js`, que ganha `atenderMarca` antes da conferência da sessão, respondendo a marca padrão; nenhum arquivo de teste de tela existente muda (T053).
- Protótipo: `inicio-e-login.spec.js` (login pelas contas guardadas, com a conta de demonstração como inicial), `pedidos.spec.js` (bloco `Cupom e comanda da cozinha`, linha dos WhatsApp) e `redacao.spec.js` (tela `Configuração`) são conferidos e ajustados na tarefa do protótipo (T066).

Observação sobre o protótipo: o protótipo validado não tem a tela de configuração, e a marca está fixa em `Inicio.jsx`, `Login.jsx`, `Cabecalho.jsx`, `CupomPedido.jsx` e `utils.js`. A tela é desenhada nesta spec (contrato de tela) e entra no protótipo pelo pedido de merge de documentação (T065 a T067), com as contas e a identidade em `localStorage`, a conta de demonstração de `credencialDemonstracao.js` como conta inicial e a senha guardada como digitada, porque é de demonstração (Artigo VII). Diverge da produção, por desenho: sem encerramento de sessões em outros aparelhos e sem resumo da senha.

Observação sobre a entrega: seis pedidos de merge, cada um com os testes do código que leva, mesclados nesta ordem.

| Pedido | Repositório | Tarefas | Cenários do guia rápido |
|---|---|---|---|
| 1. Contas no banco, Minha conta e Contas | `bendito-delivary-api` | T001 a T033 | 1 a 10, pela API |
| 2. Tela Configuração com Minha conta e Contas | `bendito-delivary-app` | T034 a T044 | 3 a 9, pela tela |
| 3. Identidade da marca | `bendito-delivary-api` | T045 a T051 | 11, 13, 14 e 15, pela API |
| 4. Identidade aplicada e seção da marca | `bendito-delivary-app` | T052 a T062 | 11 a 15, pela tela |
| 5. Texto das variáveis | `bendito-delivary-infra` | T063 | 2 |
| 6. Protótipo e notas das specs vizinhas | `bendito-delivary-documentacao` | T064 a T068 | 16 |

O pedido 2 chama rotas que só existem depois do pedido 1 e por isso é mesclado depois dele; os testes do pedido 2 usam a API simulada e rodam sozinhos. O pedido 3 é mesclado depois do pedido 1, porque usa a `SessaoAtiva` e o filtro dele. O pedido 4 é mesclado depois dos pedidos 2 (acrescenta a seção à `ConfiguracaoPage`) e 3 (chama as rotas da marca). O pedido 5 só muda texto e pode entrar junto do pedido 1. O pedido 6 não depende de nenhum outro.

## Estrutura do Projeto

### Documentação desta funcionalidade

```text
specs/024-configuracao-do-sistema/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── api-contas.md
│   ├── api-marca.md
│   └── tela-configuracao.md
├── checklists/
│   └── requirements.md
├── spec.md
└── tasks.md
```

### Código-fonte de destino

```text
bendito-delivary-api/
├── src/main/resources/db/migration/
│   ├── V15__cria_conta_admin_e_liga_sessao.sql (novo)
│   └── V16__cria_marca.sql (novo)
├── src/main/resources/application.yml (alterado: comentário das variáveis das contas)
├── src/main/java/br/com/beneditofogao/
│   ├── config/SegurancaConfig.java (sem mudança de código; o filtro continua registrado aqui)
│   └── business/
│       ├── sessao/
│       │   ├── CredencialAdministrador.java (removido)
│       │   ├── ControleTentativas.java (novo)
│       │   ├── SessaoAtiva.java (novo)
│       │   ├── SessaoService.java, ISessaoService.java (alterados)
│       │   ├── SessaoRepositoryImpl.java, ISessaoRepository.java, SessaoModel.java (alterados)
│       │   └── SessaoFiltro.java (alterado)
│       ├── conta/ (novo)
│       │   ├── ContasIniciais.java, SemeadorContasIniciais.java
│       │   ├── ContaModel.java, ContaDTO.java
│       │   ├── NovaContaRequest.java, RedefinicaoSenhaRequest.java, TrocaSenhaRequest.java, TrocaUsuarioRequest.java
│       │   ├── IContaRepository.java, ContaRepositoryImpl.java
│       │   ├── IContaValidation.java, ContaValidation.java
│       │   ├── IContaService.java, ContaService.java
│       │   ├── IMinhaContaService.java, MinhaContaService.java, ResultadoMinhaConta.java
│       │   ├── ContaController.java, MinhaContaController.java
│       │   ├── ContaNaoEncontradaException.java, AutorDesativadoException.java
│       │   └── MensagensConta.java
│       └── marca/ (novo)
│           ├── MarcaModel.java, MarcaDTO.java, MarcaRequest.java, LogoMarca.java
│           ├── MarcaPadrao.java, CoresMarca.java, TipoImagem.java
│           ├── IMarcaRepository.java, MarcaRepositoryImpl.java
│           ├── IMarcaValidation.java, MarcaValidation.java
│           ├── IMarcaService.java, MarcaService.java
│           ├── MarcaController.java
│           └── MensagensMarca.java
└── src/test/java/br/com/beneditofogao/
    ├── core/AbstractIntegrationTest.java (alterado)
    └── business/
        ├── sessao/
        │   ├── CredencialAdministradorTest.java (removido)
        │   ├── CredencialAdministradorContasExtrasTest.java (removido)
        │   ├── SessaoPropriedadesTest.java (novo)
        │   ├── ControleTentativasTest.java (novo)
        │   ├── SessaoContaIT.java (novo)
        │   ├── SessaoServiceTest.java (alterado)
        │   ├── SessaoServiceBloqueioTest.java (alterado)
        │   ├── SessaoFiltroTest.java (alterado)
        │   ├── SessaoVariosAdministradoresIT.java (alterado)
        │   ├── RotasProtegidasIT.java (alterado)
        │   ├── SessaoControllerIT.java (conferido)
        │   ├── LoginBloqueioIT.java (conferido)
        │   ├── LoginBloqueioConcorrenciaIT.java (conferido)
        │   ├── SessaoExpiracaoIT.java (conferido)
        │   ├── GeradorTokenTest.java (conferido)
        │   └── SessaoValidationTest.java (conferido)
        ├── conta/
        │   ├── ContasIniciaisTest.java (novo)
        │   ├── SemeadorContasIniciaisTest.java (novo)
        │   ├── ContasIniciaisIT.java (novo)
        │   ├── ContaValidationTest.java (novo)
        │   ├── ContaServiceTest.java (novo)
        │   ├── MinhaContaServiceTest.java (novo)
        │   ├── ContaControllerIT.java (novo)
        │   ├── MinhaContaControllerIT.java (novo)
        │   └── ContaConcorrenciaIT.java (novo)
        └── marca/
            ├── MarcaValidationTest.java (novo)
            ├── MarcaServiceTest.java (novo)
            └── MarcaControllerIT.java (novo)

bendito-delivary-app/
├── index.html (sem mudança: título e ícone padrão até a leitura)
├── src/
│   ├── App.jsx (alterado: aba de configuração, leitura da marca, contexto, cor e título)
│   ├── contexts/MarcaContexto.jsx (novo)
│   ├── constants/configuracao.js (novo), constants/marca.js (novo)
│   ├── constants/sessao.js, paginaInicial.js, pedido.js, cardapio.js, whatsapp.js (alterados: textos com a marca viram funções do nome ou saem para MARCA_PADRAO)
│   ├── services/api.js (alterado: ErroApi com segundosBloqueio), contaService.js (novo), marcaService.js (novo)
│   ├── utils/validacaoConta.js (novo), validacaoMarca.js (novo), marca.js (novo)
│   ├── utils/whatsapp.js, textoCardapio.js (alterados: parâmetro marca)
│   ├── pages/ConfiguracaoPage.jsx (novo), PaginaInicialPage.jsx, LoginPage.jsx (alterados)
│   ├── components/MinhaConta.jsx, ContasAdministrador.jsx, IdentidadeMarca.jsx (novos)
│   ├── components/Cabecalho.jsx, CupomPedido.jsx, AvisoWhatsApp.jsx, CardapioParaEnviar.jsx (alterados)
│   └── estilos.css, styles/login.css, styles/paginaInicial.css (alterados: gradientes nas variáveis; estilos da configuração)
└── tests/
    ├── unit/
    │   ├── contaService.test.js (novo)
    │   ├── validacaoConta.test.js (novo)
    │   ├── MinhaConta.test.jsx (novo)
    │   ├── ContasAdministrador.test.jsx (novo)
    │   ├── ConfiguracaoPage.test.jsx (novo)
    │   ├── CabecalhoConfiguracao.test.jsx (novo)
    │   ├── marcaService.test.js (novo)
    │   ├── validacaoMarca.test.js (novo)
    │   ├── marca.test.js (novo)
    │   ├── IdentidadeMarca.test.jsx (novo)
    │   ├── AppMarca.test.jsx (novo)
    │   ├── MarcaAplicada.test.jsx (novo)
    │   ├── App.entrada.test.jsx, AppSessao.test.jsx, AppSessaoProtecao.test.jsx (alterados: simulação da marca)
    │   ├── CupomPedido.test.jsx (alterado: linhas dos WhatsApp)
    │   └── PaginaInicialPage.test.jsx, LoginPage.test.jsx, TelaEspera.test.jsx, whatsapp.test.js, textoCardapio.test.js, CardapioParaEnviar.test.jsx, JanelaPedido.test.jsx, JanelaPedidoLeitura.test.jsx (conferidos)
    └── e2e/
        ├── apoio.js (alterado: contas e marca simuladas)
        ├── apoio/contas.js (novo), apoio/marca.js (novo)
        ├── configuracao-minha-conta-desktop.spec.js (novo)
        ├── configuracao-minha-conta-mobile.spec.js (novo)
        ├── configuracao-contas-desktop.spec.js (novo)
        ├── configuracao-contas-mobile.spec.js (novo)
        ├── configuracao-marca-desktop.spec.js (novo)
        ├── configuracao-marca-mobile.spec.js (novo)
        ├── marca-aplicada-desktop.spec.js (novo)
        └── marca-aplicada-mobile.spec.js (novo)

bendito-delivary-infra/
├── variaveis.md (alterado: as variáveis das contas só criam as contas iniciais)
└── env/homologacao.env.example, env/producao.env.example (alterados: comentário)

bendito-delivary-documentacao/
├── prototipo/src/ (alterados: App.jsx, Cabecalho.jsx, Inicio.jsx, Login.jsx, CupomPedido.jsx, utils.js, estilos.css; novos: componentes/Configuracao.jsx, marca.js)
├── prototipo/tests/e2e/configuracao.spec.js (novo), inicio-e-login.spec.js, pedidos.spec.js, redacao.spec.js (conferidos e ajustados)
├── specs/012-pagina-inicial, 013-login-do-administrador, 016-imprimir-e-reimprimir-pedido, 020-comanda-da-cozinha, 021-avisar-cliente-pelo-whatsapp, 023-cardapio-para-enviar (nota da mudança)
├── docs/HUs/HU-013-login-do-administrador.md (nota da mudança)
└── docs/RASTREABILIDADE.md (entrada da HU-024)
```

**Decisão de estrutura**: dois módulos novos na API, um por entidade (Artigo XII). Minha conta fica no módulo `conta`, com serviço e controlador próprios, porque age sobre a conta da sessão e não sobre uma conta escolhida da lista. O controle de tentativas sai do `SessaoService` para `ControleTentativas`, no módulo `sessao`, usado pela entrada e por Minha conta. As dependências entre módulos vão sempre para interfaces de repositório (`IContaRepository`, `ISessaoRepository`, `IControleLoginRepository`) e para `ControleTentativas`, sem serviço chamando serviço de outro módulo, para não haver ciclo entre beans. No app, a identidade é guardada na `App` e distribuída por um contexto do próprio React (`MarcaContexto`), que não é biblioteca de estado global (Artigo VII); as funções puras recebem a marca por parâmetro com a padrão como valor inicial.

## Fronteiras com outras histórias

| História | O que entrega | O que fica de fora desta |
|---|---|---|
| HU-024 (esta) | Contas no banco, contas iniciais, Minha conta, Contas, identidade da marca, botão `Configuração`, encerramento de sessões por conta | Entrar, sair, cookie, prazo da sessão e números do bloqueio |
| HU-013 | Sessão, filtro, bloqueio, tela de login | A origem das contas e as ações sobre elas |
| HU-012 | Página inicial, tela de espera e prazo de 10 segundos | Os valores da marca mostrados |
| HU-016 | Cupom do pedido | Nome, lema e linha dos WhatsApp do cupom |
| HU-020 | Comanda da cozinha | Nada: a comanda continua sem marca |
| HU-021 | Mensagens do WhatsApp e máscara do telefone | Nome e lema das mensagens |
| HU-023 | Cardápio para enviar | Nome e lema do texto |

## Rastreamento de Complexidade

| Desvio | Por que é preciso | Alternativa mais simples descartada |
|---|---|---|
| A imagem da logo fica em `BYTEA` no banco | A hospedagem ainda não tem armazenamento de arquivos (Artigo VI) e a imagem tem até 1 MB | Guardar em disco do servidor, que se perde a cada nova publicação na hospedagem atual |
| A rota da logo devolve `Cache-Control: public, max-age=31536000, immutable`, contrariando o `no-store` que o filtro põe em toda `/api/` | A imagem é pública, não é dado do caixa e muda de endereço a cada troca (`?v=<versão>`) | Pedir a imagem inteira a cada abertura da página inicial |
