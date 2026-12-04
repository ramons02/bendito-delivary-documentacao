# Plano de Implementação: Login do administrador

**Identificador da funcionalidade**: `013-login-do-administrador` | **Ramo de trabalho**: `docs/hu-013-login-do-administrador` | **Data**: 2026-12-01 | **Spec**: [spec.md](./spec.md)
**Entrada**: Especificação da funcionalidade em `/specs/013-login-do-administrador/spec.md`

## Resumo

Esta funcionalidade entrega a entrada do administrador, a sessão de 8 horas que sobrevive a reabrir o navegador, a saída e o bloqueio de 30 segundos depois de 5 tentativas erradas seguidas, e protege todas as rotas do caixa. O servidor guarda a sessão na tabela `sessao_admin`, criada pela migration `V11`, e a identifica por um código aleatório num cookie `HttpOnly` que a tela não lê. A credencial vem de variáveis de ambiente, com a senha só como resumo BCrypt. As rotas abertas são `POST`, `GET` e `DELETE` em `/api/v1/sessao`; todas as demais de `/api/` passam pelo `SessaoFiltro`, que responde `401` sem sessão. A tela confirma a sessão antes de mostrar qualquer dado do caixa, trata o `401` num único ponto (`http.js`) e vai à página inicial no fim das 8 horas.

## Contexto Técnico

- **Linguagem e versão**: Java 25 no back-end, JavaScript com React 19 no front-end.
- **Dependências principais**: Spring Boot 4.1 com `JdbcTemplate` e SQL explícito, sem Spring Data JPA. `spring-security-crypto` só para o BCrypt, sem o Spring Security completo (ver research). React com Vite.
- **Armazenamento**: PostgreSQL. Migration `V11__cria_sessao_e_controle_login.sql` com `sessao_admin` e `controle_login`. Nenhuma tabela de usuários.
- **Testes**: JUnit 5 com Mockito para validação, serviço, filtro, gerador de código e configuração; Testcontainers com PostgreSQL real para as rotas de sessão, a proteção de todas as rotas, o vencimento e o bloqueio, inclusive concorrente; Vitest para o cliente HTTP, o serviço de sessão, a tela de login e a `App`; Playwright em computador e em largura de celular contra a API real.
- **Plataforma alvo**: aplicação web responsiva, usada no balcão em computador, tablet e celular.
- **Tipo de projeto**: aplicação web com back-end e front-end separados, nos repositórios `bendito-delivary-api` e `bendito-delivary-app`, e as variáveis em `bendito-delivary-infra`.
- **Metas de desempenho**: a entrada leva o tempo de uma comparação BCrypt de custo 12, algumas centenas de milissegundos; a conferência da sessão em cada pedido é uma busca por índice único. Sem meta numérica.
- **Restrições**: senha nunca em texto aberto em repositório, log ou resposta; sessão guardada só como resumo; 8 horas desde a entrada, sem renovar; bloqueio global sob trava de linha; `401` antes de qualquer outra verificação; sem exclusão física; tela sem dado de sessão no armazenamento do navegador.
- **Escala e âmbito**: um único caixa, um único restaurante e um único perfil de administrador (uma ou mais contas desde 04/12/2026, FR-029), com uma sessão por aparelho.

## Verificação da Constituição

*Portão: precisa passar antes da pesquisa da Fase 0 e ser reconferido depois do desenho da Fase 1.*

Conferido contra `.specify/memory/constitution.md`.

- [x] Sem rastro de IA em commits, pedidos de merge, ramos, tags, comentários e documentos (Artigos IV e X)
- [x] Trabalho em ramo próprio a partir de `dev`, entregue por pedido de merge mesclado só pelo responsável (Artigo X)
- [x] Back-end Java 25 com Spring Boot 4.1 na arquitetura `core/` mais `business/`, com SOLID e sem JPA; o `core/` não muda (Artigos VI e XII)
- [x] Forma de autenticação: o Artigo VI a deixa para o responsável antes do código de produção. Esta spec traz a recomendação (sessão no servidor com cookie HttpOnly, senha guardada só como resumo BCrypt em variável de ambiente, bloqueio global depois de 5 erros e sessão de 8 horas sem renovar), confirmada pelo responsável em 02/12/2026, e não emenda a constituição. Na entrega, a esteira do app roda os testes de tela contra uma API simulada e não usa os segredos `E2E_ADMIN_USUARIO` e `E2E_ADMIN_SENHA` (T013); a prova contra a API real é a T066
- [x] Plano de testes: unitários, regressão, ponta a ponta de API com PostgreSQL real e Playwright em computador e em largura de celular, com Vitest no front-end (Artigo XI)
- [x] Regras do Artigo VIII: 8 horas, 5 tentativas e 30 segundos, configuráveis com esses padrões; um único perfil, sem cadastro
- [x] Segredos: a senha só como resumo, em variável secreta, nunca em repositório; o repositório de infra recebe os nomes e os modelos sem valor real (Artigo XIII)
- [x] Exclusão lógica: sessões encerradas ficam guardadas (Artigo XII)
- [x] Texto da interface sem emoji, sem travessão, sem código de história e com `1 segundo` no singular (Artigos III, IV e VII)
- [x] Artefatos alinhados: o login e a sessão já estão no Artigo II, no Artigo VII e no protótipo. As divergências do protótipo estão registradas abaixo e não o alteram (Artigo IX)
- [x] Impacto de versão avaliado: proposta de MINOR, rotas novas; a proteção muda o comportamento das rotas existentes para quem chamava sem sessão, o que só os testes faziam. A decisão é do responsável (Artigo X)

Observação sobre a base: o ramo parte da `dev` com as specs 001 a 011 mescladas. Esta história usa a migration `V11`. A HU-012 não cria migration e não existe `V10`; o Flyway aceita a lacuna.

Observação sobre o filtro e a T046 da spec 001: a spec 001 previu a proteção em `core/security/` (T046). O filtro depende do `ISessaoService` do `business/sessao`, e o `core/` não pode depender do `business/` nem mudar por causa de um módulo (Artigo XII). Por isso o `SessaoFiltro` fica em `business/sessao` e é registrado na `SegurancaConfig`, em `config/`, ao lado do `CorsConfig`. A T039 desta spec executa a T046 da spec 001 por referência, e a spec 001 passou a citá-la. Na entrega, o `CorsConfig` deixou de ser `WebMvcConfigurer` e passou a registrar um `CorsFilter` que roda antes do `SessaoFiltro`, para o `401` escrito pelo filtro sair com `Access-Control-Allow-Origin`; segue com `allowCredentials(true)` e expõe `Content-Disposition` e `Retry-After`.

Observação sobre o formato de erro: o `401` do filtro, o `401` da credencial e o `429` do bloqueio saem no formato `ApiResponse.erro`, montados pelo filtro e pelo controlador sem exceção nova, porque o `GlobalExceptionHandler` não tem tratador para eles e o `core/` não muda. O `400` dos campos usa a `FieldValidationException` existente, com o prefixo do campo, como as specs anteriores.

Observação sobre a ordem das verificações: o `401` sem sessão vem antes de todas as verificações das specs de origem (corpo, formato de id, existência do dia, estado do dia). As tabelas de erro das specs 001 a 011 já listam o `401` primeiro e dizem que ele é testado aqui; nenhuma delas fica contraditória. Na rota de entrar, a ordem é campos, bloqueio, credencial.

Observação sobre a tela: a `App.jsx` decide entre `confirmando`, `inicio`, `login` e `sistema` por estado, como o protótipo, sem rota de URL; o botão voltar do navegador sai do sistema para a entrada anterior do histórico, e qualquer volta ao endereço do sistema passa pela confirmação. A página inicial é a `PaginaInicialPage` da HU-012 (`src/pages/PaginaInicialPage.jsx`), e a tela de espera do estado `confirmando` é a `TelaEspera` dela. Divisão do `App`: esta história cria o estado `tela` e é dona das transições de login aceito, `Sair`, sessão perdida e vencimento (T029 e T041); a spec 012 é dona da tela de espera, do prazo de 10 segundos da confirmação ao abrir, da decisão da primeira tela, da página inicial com os três acessos e do `aoVoltar` da `LoginPage` (T013 dela). As tarefas da spec 012 entram no primeiro pedido de merge desta, porque as duas histórias dependem uma da outra. O cabeçalho do sistema, com as abas (`Vendas do dia`, `Pedidos`, `Cardápio`, `Histórico`, valores `caixa`, `pedidos`, `cardapio` e `historico` do estado `aba` da `App.jsx`) e o `Sair`, é o `Cabecalho.jsx` do protótipo, nome também usado pelas specs 014 e 015. A tela de login é a `LoginPage.jsx`, no visual do `Login.jsx` do protótipo.

Observação sobre o protótipo: `Login.jsx` e `App.jsx` já trazem o formulário, os textos, o olho, a recusa de campo vazio, a mensagem única, o bloqueio com contagem, a sessão de 8 horas e o `Sair`, com testes em `prototipo/tests/e2e/inicio-e-login.spec.js`. Divergências, registradas e sem alteração do protótipo validado: (1) a credencial é fixa e validada no navegador, e a senha de demonstração estava escrita no `Login.jsx`; o Artigo VII permite credencial fixa no protótipo, mas o Artigo XIII proíbe segredo em texto aberto, e o responsável decidiu em 02/12/2026 que a credencial do protótipo é de demonstração e não é segredo: ela fica em `prototipo/src/credencialDemonstracao.js`, sem cadastro no GitHub nem na Vercel, com `VITE_PROTOTIPO_SENHA` e `VITE_PROTOTIPO_USUARIO` opcionais só para trocar o valor localmente (a produção nunca usa essa senha); (2) a sessão e o bloqueio ficam no `localStorage`, por navegador, e a produção os guarda no servidor, globais; (3) o vencimento é conferido a cada 30 segundos, e a produção agenda pelo tempo restante. A contagem do bloqueio, que escrevia `1 segundos`, está decidida (confirmado pelo responsável em 01/12/2026): o protótipo foi corrigido para `1 segundo`, com teste Playwright no bloco do login. O protótipo continua com o próprio login.

Observação sobre as specs vizinhas: a proteção das rotas quebra todo teste de API e de tela das specs 001 a 011 que chama o caixa sem sessão. O ajuste é feito por base, sem mudar o que cada teste verifica: no back-end, o `AbstractIntegrationTest` envia o cookie de uma sessão criada direto na tabela (T009); no front-end, o `http.js` envia o cookie (T011) e o Playwright usa o estado de sessão gravado pelo passo de preparação (T013). Os testes unitários de back-end (`*Test.java`) e os testes Vitest de componente, que simulam os serviços, não chamam a rede e não quebram. Quebram os testes de serviço do Vitest que conferem os argumentos exatos do `fetch`, porque passam a ver `credentials: 'include'`. A tabela abaixo lista, por spec de origem, os arquivos que a tarefa de ajuste roda e corrige.

| Spec | Tarefa | Testes de API (`IT`) | Vitest de serviço | Playwright |
|---|---|---|---|---|
| 001 | T042 | `DiaApiIT.java`, `DiaApiDiaAnteriorIT.java`, `DiaDuplicidadeIT.java`, `DiaPersistenciaIT.java` | `diaService.test.js` | `dia-sem-abertura.spec.js`, `dia-sem-abertura-celular.spec.js`, `dia-persistencia.spec.js`, `dia-persistencia-celular.spec.js`, `dia-aviso-dia-anterior.spec.js`, `dia-aviso-dia-anterior-celular.spec.js`, `dia-topo-hoje.spec.js`, `dia-topo-data-anterior.spec.js`, `dia-topo-celular.spec.js` e os trazidos do protótipo pela T004 da spec 001 |
| 002 | T043 | `DiaControllerIT.java`, `DiaAbaDesatualizadaRegressaoIT.java`, `DiaEncerramentoConcorrenteIT.java`, `DiaHistoricoIT.java`, `DiaImutabilidadeIT.java`, `DiaLancamentoGuardIT.java`, `DiaNaoEncontradoIT.java`, `DiaTransicaoRegressaoIT.java` | `diaService.test.js` (mesmo arquivo da 001) | `dia-encerrado-desktop.spec.js`, `dia-encerrado-mobile.spec.js`, `fechamento-desktop.spec.js`, `fechamento-mobile.spec.js`, `historico-desktop.spec.js`, `historico-mobile.spec.js` |
| 003 | T044 | `LancamentoClassificacaoIT.java`, `LancamentoControllerIT.java`, `LancamentoCorridaFechamentoIT.java`, `LancamentoDiaAnteriorIT.java`, `LancamentoDiaEncerradoRegressaoIT.java`, `LancamentoPersistenciaIT.java`, `LancamentoRecusasIT.java`, `LancamentoRestricoesBancoIT.java`, `LancamentoSemEscritaIT.java` | `lancamentoService.test.js` | `venda-desktop.spec.js`, `venda-mobile.spec.js`, `venda-sequencia-desktop.spec.js`, `venda-sequencia-mobile.spec.js`, `venda-validacao-desktop.spec.js`, `venda-validacao-mobile.spec.js` |
| 004 | T045 | `LancamentoTrocoControllerIT.java`, `LancamentoTrocoGravacaoIT.java`, `LancamentoTrocoRecusasIT.java`, `LancamentoTrocoRegressaoIT.java`, `LancamentoTrocoRestricoesBancoIT.java`, `LancamentoTrocoTotaisIT.java` | `lancamentoServiceTroco.test.js` | `troco-desktop.spec.js`, `troco-mobile.spec.js`, `troco-atalhos-desktop.spec.js`, `troco-atalhos-mobile.spec.js`, `troco-sequencia-desktop.spec.js`, `troco-sequencia-mobile.spec.js`, `troco-validacao-desktop.spec.js`, `troco-validacao-mobile.spec.js` |
| 005 | T046 | `LancamentoCamposCruzadosIT.java`, `LancamentoSaidaControllerIT.java`, `LancamentoSaidaCorridaFechamentoIT.java`, `LancamentoSaidaDiaAnteriorIT.java`, `LancamentoSaidaDiaEncerradoRegressaoIT.java`, `LancamentoSaidaPersistenciaIT.java`, `LancamentoSaidaRecusasIT.java`, `LancamentoSaidaRestricoesBancoIT.java`, `LancamentoSaidaSangriaIT.java`, `LancamentoSaidaSemEscritaIT.java`, `LancamentoSaidaTotaisIT.java` | `lancamentoServiceSaida.test.js` | `saida-desktop.spec.js`, `saida-mobile.spec.js`, `saida-sangria-desktop.spec.js`, `saida-sangria-mobile.spec.js`, `saida-sequencia-desktop.spec.js`, `saida-sequencia-mobile.spec.js`, `saida-validacao-desktop.spec.js`, `saida-validacao-mobile.spec.js` |
| 006 | T047 | `ResumoDiaConcorrenciaIT.java`, `ResumoDiaControllerIT.java`, `ResumoDiaEstornoIT.java`, `ResumoDiaHistoricoCoerenciaIT.java`, `ResumoDiaSomenteLeituraIT.java`, `ResumoDiaTotaisIT.java` (o `ResumoDiaRepositoryIT.java` não chama rota e só é conferido) | `resumoDiaService.test.js` | `painel-desktop.spec.js`, `painel-mobile.spec.js`, `painel-atencao-desktop.spec.js`, `painel-atencao-mobile.spec.js`, `painel-atualizacao-desktop.spec.js`, `painel-atualizacao-mobile.spec.js`, `painel-formas-desktop.spec.js`, `painel-formas-mobile.spec.js` |
| 007 | T048 | `LancamentoEstornoConcorrenciaIT.java`, `LancamentoEstornoIT.java`, `LancamentoListagemIT.java` | `lancamentoServiceEstornar.test.js`, `lancamentoServiceListar.test.js` | `estorno-desktop.spec.js`, `estorno-mobile.spec.js`, `movimentacoes-desktop.spec.js`, `movimentacoes-mobile.spec.js` |
| 008 | T049 | `FechamentoConcorrenciaIT.java`, `FechamentoConferirIT.java`, `FechamentoEncerrarIT.java`, `FechamentoEstornoIT.java` e o auxiliar `FechamentoTesteApoio.java` | `diaServiceFechamento.test.js` | `fechar-caixa-desktop.spec.js`, `fechar-caixa-mobile.spec.js`, `fechar-caixa-recontar-desktop.spec.js`, `fechar-caixa-recontar-mobile.spec.js`, `fechar-caixa-recusas-desktop.spec.js`, `fechar-caixa-recusas-mobile.spec.js`, `fechar-caixa-sem-lancamentos-desktop.spec.js`, `fechar-caixa-sem-lancamentos-mobile.spec.js` |
| 009 | T050 | `HistoricoCoerenciaIT.java`, `HistoricoConcorrenciaIT.java`, `HistoricoControllerIT.java`, `HistoricoEstornoIT.java`, `HistoricoSomenteLeituraIT.java` (o `HistoricoRepositoryIT.java` não chama rota e só é conferido) | `diaServiceHistorico.test.js` | `historico-lista-desktop.spec.js`, `historico-lista-mobile.spec.js`, `historico-filtro-desktop.spec.js`, `historico-filtro-mobile.spec.js`, `historico-atalhos-desktop.spec.js`, `historico-atalhos-mobile.spec.js`, `historico-detalhe-desktop.spec.js`, `historico-detalhe-mobile.spec.js` |
| 010 | T051 | `DetalheDiaCoerenciaIT.java`, `DetalheDiaControllerIT.java`, `DetalheDiaMovimentacoesIT.java`, `DetalheDiaPedidosIT.java`, `DetalheDiaSomenteLeituraIT.java` | `detalheDiaService.test.js` | `detalhe-fechamento-desktop.spec.js`, `detalhe-fechamento-mobile.spec.js`, `detalhe-movimentacoes-desktop.spec.js`, `detalhe-movimentacoes-mobile.spec.js`, `detalhe-pedidos-desktop.spec.js`, `detalhe-pedidos-mobile.spec.js` |
| 011 | T052 | `ExportacaoListaIT.java`, `ExportacaoCoerenciaIT.java`, `ExportacaoDetalheIT.java` (o `ExportacaoItensVendidosIT.java`, condicionado à HU-018, nasce com sessão pela base) | `exportacaoService.test.js` | `exportacao-lista-desktop.spec.js`, `exportacao-lista-mobile.spec.js`, `exportacao-detalhe-desktop.spec.js`, `exportacao-detalhe-mobile.spec.js`, `impressao-desktop.spec.js`, `impressao-mobile.spec.js` |
| Cardápio atual | T053 | `ItemCardapioControllerIT.java` | não há | não há |

O `CorsConfigIT` atual continua passando, porque a pré-verificação não exige sessão, e é estendido em T035. O `GlobalExceptionHandlerTest` não muda.

Observação sobre as rotas protegidas: o `RotasProtegidasIT` (T033) percorre esta tabela, que reúne as rotas dos contratos das specs 001 a 011 e a do cardápio atual. Rota nova de outra spec já nasce protegida pelo filtro; a spec dela acrescenta a linha nesta tabela de teste quando for implementada.

| Método | Caminho | Spec de origem |
|---|---|---|
| `GET` | `/api/v1/dias/atual` | 001 |
| `POST` | `/api/v1/dias/atual/encerrar` | 002 e 008 |
| `GET` | `/api/v1/dias/encerrados` | 002 e 009 |
| `POST` | `/api/v1/dias/{diaId}/lancamentos` | 003, 004 e 005 |
| `GET` | `/api/v1/dias/atual/resumo` e `/api/v1/dias/{diaId}/resumo` | 006 |
| `GET` | `/api/v1/dias/{diaId}/lancamentos` | 007 |
| `POST` | `/api/v1/dias/{diaId}/lancamentos/{lancamentoId}/estorno` | 007 |
| `POST` | `/api/v1/dias/atual/conferir` | 008 |
| `GET` | `/api/v1/dias/atual/detalhe` e `/api/v1/dias/{diaId}/detalhe` | 010 |
| `GET` | `/api/v1/dias/encerrados/exportacao` e `/api/v1/dias/{diaId}/exportacao` | 011 |
| `GET`, `POST` | `/api/itens-cardapio` | cardápio atual |
| `GET`, `PUT` | `/api/itens-cardapio/{id}` | cardápio atual |
| `PATCH` | `/api/itens-cardapio/{id}/toggle-status` | cardápio atual |

Observação posterior: a HU-014 trocou o caminho do cardápio para `/api/v1/itens-cardapio` e o `toggle-status` por `PATCH /{id}/inativar` e `/{id}/reativar`; essas rotas nascem protegidas e entraram no `RotasProtegidasIT` pela spec 014. O caminho antigo responde `404` com sessão.

Observação sobre os testes de tela e o bloqueio global: o bloqueio vale para o sistema inteiro, então os testes Playwright do bloqueio rodam num projeto próprio, em série e depois de todos os outros (T058), para não bloquear a entrada do passo de preparação. Nos testes de API, o `AbstractIntegrationTest` restaura `controle_login` depois de cada teste e cria a sessão direto na tabela, sem passar pela entrada.

Observação sobre a entrega: são dois pedidos de merge, cada um com os testes do código que leva. O primeiro leva a Preparação, a História 1, a História 2 e os ajustes das specs 001 a 011, juntas porque a tela e a API passam a exigir sessão no mesmo pedido em que os testes antigos são ajustados (cenários 1 a 16 do guia rápido). O segundo leva a História 3 e o polimento (cenários 17 a 21).

## Estrutura do Projeto

### Documentação desta funcionalidade

```text
specs/013-login-do-administrador/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── api-sessao.md
├── checklists/
│   └── requirements.md
├── spec.md
└── tasks.md
```

### Código-fonte de destino

```text
bendito-delivary-api/
├── pom.xml (alterado: spring-security-crypto)
├── src/main/resources/db/migration/V11__cria_sessao_e_controle_login.sql
├── src/main/java/br/com/beneditofogao/config/
│   ├── CorsConfig.java (alterado: passou de `WebMvcConfigurer` a um `CorsFilter` que roda antes do `SessaoFiltro`, com credenciais e expondo `Content-Disposition` e `Retry-After`)
│   └── SegurancaConfig.java
├── src/main/java/br/com/beneditofogao/business/sessao/
│   ├── MensagensSessao.java
│   ├── SessaoPropriedades.java
│   ├── CredencialAdministrador.java
│   ├── GeradorToken.java
│   ├── SessaoModel.java
│   ├── EntradaRequest.java
│   ├── SessaoDTO.java
│   ├── ResultadoEntrada.java
│   ├── ISessaoRepository.java
│   ├── SessaoRepositoryImpl.java
│   ├── IControleLoginRepository.java
│   ├── ControleLoginRepositoryImpl.java
│   ├── ISessaoValidation.java
│   ├── SessaoValidation.java
│   ├── ISessaoService.java
│   ├── SessaoService.java
│   ├── SessaoController.java
│   └── SessaoFiltro.java
└── src/test/java/br/com/beneditofogao/
    ├── core/AbstractIntegrationTest.java (alterado: sessão de teste)
    ├── config/CorsConfigIT.java (alterado)
    └── business/sessao/
        ├── GeradorTokenTest.java
        ├── CredencialAdministradorTest.java
        ├── SessaoValidationTest.java
        ├── SessaoServiceTest.java
        ├── SessaoServiceBloqueioTest.java
        ├── SessaoFiltroTest.java
        ├── SessaoControllerIT.java
        ├── RotasProtegidasIT.java
        ├── SessaoExpiracaoIT.java
        ├── LoginBloqueioIT.java
        └── LoginBloqueioConcorrenciaIT.java

bendito-delivary-app/
├── playwright.config.js (alterado: preparação de sessão e projeto do bloqueio)
├── src/
│   ├── App.jsx (alterado: confirmação de sessão, saída, vencimento)
│   ├── constants/sessao.js
│   ├── services/
│   │   ├── http.js
│   │   ├── sessaoService.js
│   │   └── diaService.js, lancamentoService.js, resumoDiaService.js, detalheDiaService.js, exportacaoService.js (alterados: passam a usar http.js)
│   ├── components/Cabecalho.jsx (alterado: Sair)
│   └── pages/LoginPage.jsx
└── tests/
    ├── unit/
    │   ├── http.test.js
    │   ├── sessaoService.test.js
    │   ├── LoginPage.test.jsx
    │   ├── LoginPageBloqueio.test.jsx
    │   ├── AppSessao.test.jsx
    │   └── AppSessaoProtecao.test.jsx
    └── e2e/
        ├── apoio.js (API simulada)
        ├── apoio/sessao.js
        ├── login-desktop.spec.js
        ├── login-mobile.spec.js
        ├── sessao-protecao-desktop.spec.js
        ├── sessao-protecao-mobile.spec.js
        ├── login-bloqueio-desktop.spec.js
        └── login-bloqueio-mobile.spec.js

bendito-delivary-infra/
├── variaveis.md (alterado)
└── env/homologacao.env.example e env/producao.env.example (alterados)
```

**Decisão de estrutura**: módulo novo `business/sessao`, com as classes no padrão da skill `java-arquitetura` (interfaces `I`, implementações `Impl`, `Validation`, `Service`, `Controller`). A sessão não usa o `GenericController`, porque não tem listagem nem alternância de estado. O filtro e o registro dele ficam fora do `core/`, como explicado acima.

**Ordem no serviço de entrada**: validar os campos; travar o controle de tentativas (História 3); recusar se bloqueado; conferir a credencial com uma chamada do BCrypt; atualizar o controle; encerrar a sessão do cookie recebido; inserir a nova sessão; registrar no log. Tudo na transação aberta em `entrar`, o método chamado pelo controlador.

## Fronteiras com outras histórias

| História | O que entrega | O que fica de fora desta |
|---|---|---|
| HU-013 (esta) | Entrada, sessão, saída, bloqueio, proteção de todas as rotas, tratamento do `401` na tela | Os dados do caixa |
| HU-012 | Página inicial, tela de espera, decisão da primeira tela e os três acessos ao login, no primeiro pedido de merge desta | A confirmação de sessão, que esta entrega e a HU-012 usa |
| HU-001 a HU-011 | As rotas e telas do caixa, com o `401` registrado como dependência | A proteção e o teste do `401`, entregues aqui |
| HU-014 em diante | Rotas do cardápio e dos pedidos | Nascem protegidas pelo filtro, sem tarefa aqui |

## Rastreamento de Complexidade

| Item fora do padrão | Por que é necessário | Alternativa mais simples descartada porque |
|---|---|---|
| Filtro de pedido fora do `GenericController` e do `core/` | A proteção vale para todas as rotas, antes de qualquer controlador | Conferir a sessão em cada controlador deixaria uma rota nova aberta por esquecimento |
| Dependência `spring-security-crypto` | Resumo de senha resistente a tentativas em massa | SHA-256 da senha é rápido demais para guardar senha |
