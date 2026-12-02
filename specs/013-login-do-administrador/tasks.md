# Tarefas: Login do administrador

**Entrada**: Documentos de desenho em `/specs/013-login-do-administrador/`
**Pré-requisitos**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/)
**Dependência de história**: as HU-001 a HU-011 implementadas, porque esta história protege as rotas delas e ajusta os testes delas. A HU-012 entrega a página inicial, escrita em paralelo: o nome do componente dela (`PaginaInicial.jsx`, provisório) segue a spec da HU-012 quando for mesclada.

**Testes**: Obrigatórios pelo Artigo XI da constituição, no mesmo pedido de merge do código que cobrem.

**Organização**: as tarefas são agrupadas por história de usuário.

## Formato: `[ID] [P?] [Story] Descrição`

- **[P]**: pode rodar em paralelo, em arquivos diferentes e sem dependência de tarefa incompleta.
- **[Story]**: história de usuário à qual a tarefa pertence: US1, US2 ou US3.
- **[ajuste spec 0NN]**: tarefa que roda e ajusta os testes de uma spec anterior que a proteção das rotas quebra, listados na tabela do plano.

## Convenções de caminho

- Back-end: `bendito-delivary-api/`, pacote `br.com.beneditofogao`, padrão `core/` mais `business/` do Artigo XII. O módulo novo é `business/sessao`.
- Front-end: `bendito-delivary-app/`.
- Infra: `bendito-delivary-infra/`.

## Entrega

- **Primeiro pedido de merge**: Fases 1, 2, 3 e 4 (Preparação, História 1, História 2 e os ajustes das specs 001 a 011). As Histórias 1 e 2 entram juntas porque a tela passa a exigir sessão (T029) no mesmo pedido em que a API passa a exigi-la (T040), e os testes das specs anteriores precisam dos dois ajustes ao mesmo tempo. Executa os cenários 1 a 16 do guia rápido.
- **Segundo pedido de merge**: Fase 5 (História 3) e Fase 6. Executa os cenários 17 a 21.

---

## Fase 1: Preparação (infraestrutura compartilhada)

**Meta**: dependência, migration, mensagens, configuração, código da sessão, cliente HTTP da tela e base dos testes, sem rota nova.

- [ ] T001 Acrescentar `org.springframework.security:spring-security-crypto`, com a versão gerida pelo Spring Boot, em `bendito-delivary-api/pom.xml`
- [ ] T002 Criar a migration `V11__cria_sessao_e_controle_login.sql` com as tabelas `sessao_admin` e `controle_login` do modelo de dados (restrições, índice único de `token_resumo`, `CHECK (id = 1)`) e a linha `(1, 0, NULL)`, em `bendito-delivary-api/src/main/resources/db/migration/V11__cria_sessao_e_controle_login.sql`
- [ ] T003 [P] Criar `MensagensSessao` com `CREDENCIAIS_OBRIGATORIAS` (`Informe o usuário e a senha.`), `CREDENCIAIS_INVALIDAS` (`Usuário ou senha incorretos.`), `LOGIN_BLOQUEADO` (`Muitas tentativas erradas. Tente de novo em instantes.`) e `NAO_AUTENTICADO` (`Faça o login para continuar.`), e os textos do log (`Entrada do administrador.`, `Saída do administrador.`, `Tentativa de acesso recusada.`, `Login bloqueado por S segundos.`), em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/sessao/MensagensSessao.java`
- [ ] T004 [P] Criar `SessaoPropriedades` (`SESSAO_HORAS` 8, `LOGIN_MAX_TENTATIVAS` 5, `LOGIN_BLOQUEIO_SEGUNDOS` 30, `SESSAO_COOKIE_SEGURO` true, com os limites do modelo de dados) e `CredencialAdministrador` (`ADMIN_USUARIO` aparado e em minúsculas, de 1 a 60 caracteres, e `ADMIN_SENHA_HASH` no formato BCrypt), que impedem a subida com valor ausente ou fora da regra, com mensagem que diz a variável sem mostrar o valor, e o `BCryptPasswordEncoder` como bean, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/sessao/SessaoPropriedades.java`, `CredencialAdministrador.java` e `bendito-delivary-api/src/main/java/br/com/beneditofogao/config/SegurancaConfig.java`, dependente de T001
- [ ] T005 [P] Criar `GeradorToken` com `novoCodigo()` (32 bytes de `SecureRandom` em Base64 para URL sem preenchimento) e `resumo(codigo)` (SHA-256 em hexadecimal minúsculo), em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/sessao/GeradorToken.java`
- [ ] T006 Criar `SessaoModel` (colunas de `sessao_admin`), `EntradaRequest` (`usuario` e `senha` como texto), `SessaoDTO` (`usuario`, `segundosRestantes`) e `ResultadoEntrada` (sessão aberta com o código, bloqueio com os segundos, ou credencial recusada), em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/sessao/SessaoModel.java`, `EntradaRequest.java`, `SessaoDTO.java` e `ResultadoEntrada.java`, dependente de T002
- [ ] T007 Criar `ISessaoRepository` e `SessaoRepositoryImpl` com `inserir(SessaoModel)`, `buscarValidaPorResumo(resumo, agora)` (`encerrada_em IS NULL AND expira_em > agora`) e `encerrar(resumo, agora)` (só a sessão ativa, sem apagar), com `JdbcTemplate`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/sessao/ISessaoRepository.java` e `SessaoRepositoryImpl.java`, dependente de T006
- [ ] T008 Criar `IControleLoginRepository` e `ControleLoginRepositoryImpl` com `travar()` (`SELECT falhas_seguidas, bloqueado_ate FROM controle_login WHERE id = 1 FOR UPDATE`) e `atualizar(falhas, bloqueadoAte)`, com `JdbcTemplate`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/sessao/IControleLoginRepository.java` e `ControleLoginRepositoryImpl.java`, dependente de T002
- [ ] T009 Alterar o `AbstractIntegrationTest`: acrescentar às propriedades `ADMIN_USUARIO=admin` e `ADMIN_SENHA_HASH` com o resumo BCrypt da senha de teste, guardada como constante `SENHA_TESTE` só no código de teste; criar antes de cada teste uma sessão válida direto em `sessao_admin` pelo `GeradorToken` e o `Clock`; fazer o `restTemplate` enviar o cookie `bf_sessao` dessa sessão em todo pedido, por um interceptador; criar `restTemplateSemSessao()` sem o cookie e `comCookie(codigo)` para um cookie escolhido; e restaurar `controle_login` para `(0, NULL)` depois de cada teste, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/core/AbstractIntegrationTest.java`, dependente de T002, T004 e T005
- [ ] T010 [P] Criar as constantes da tela `Acesso ao caixa`, `Usuário`, `Senha`, `Entrar`, `Voltar para o início`, `Mostrar senha`, `Ocultar senha`, `Sair`, `Informe o usuário e a senha.`, `Usuário ou senha incorretos.`, `Não foi possível entrar. Verifique a conexão e tente de novo.`, `Não foi possível sair. Tente de novo.` e a função `textoBloqueio(n)`, que devolve `Muitas tentativas erradas. O login está bloqueado por 1 segundo.` com n igual a 1 e `por N segundos.` nos demais, em `bendito-delivary-app/src/constants/sessao.js`
- [ ] T011 [P] Criar `http.js` com `requisicao(caminho, opcoes)`: endereço base de `VITE_API_URL`, `credentials: 'include'` em todo pedido, JSON no corpo quando houver, e `registrarAvisoSessaoPerdida(funcao)`, chamada ao receber `401` de qualquer caminho que não seja `/api/v1/sessao`; devolve a resposta para o serviço chamador tratar o status, em `bendito-delivary-app/src/services/http.js`
- [ ] T012 Criar `sessaoService` com `entrar(usuario, senha)`, `confirmar()` e `sair()` sobre `http.js`, devolvendo `{ usuario, segundosRestantes }` no sucesso, `{ bloqueado: segundos }` com `429` (lendo `Retry-After`), `{ recusado: 'credencial' }` com `401` da entrada, `{ recusado: 'campos' }` com `400`, `null` de `confirmar` com `401`, e rejeitando em falha de rede ou outro status, em `bendito-delivary-app/src/services/sessaoService.js`, dependente de T011
- [ ] T013 [P] Criar o passo de preparação do Playwright, que entra por `POST /api/v1/sessao` com `E2E_ADMIN_USUARIO` e `E2E_ADMIN_SENHA` e grava o estado do navegador em `tests/e2e/.sessao/estado.json` (ignorado pelo git), e configurar os projetos de computador e de celular para depender dele e usar esse estado, salvo os arquivos `login-*.spec.js`, `sessao-protecao-*.spec.js` e `login-bloqueio-*.spec.js`, que começam sem estado; documentar as duas variáveis e o segredo da esteira, em `bendito-delivary-app/tests/e2e/apoio/sessao.setup.js`, `bendito-delivary-app/playwright.config.js`, `bendito-delivary-app/.gitignore` e `bendito-delivary-app/tests/e2e/README.md`
- [ ] T014 [P] Registrar `ADMIN_USUARIO`, `ADMIN_SENHA_HASH` (secreta), `SESSAO_HORAS`, `LOGIN_MAX_TENTATIVAS`, `LOGIN_BLOQUEIO_SEGUNDOS` e `SESSAO_COOKIE_SEGURO`, com o comando de geração do resumo, nos modelos dos dois ambientes sem valor real, e tirar a autenticação de "Ainda não definidas", em `bendito-delivary-infra/variaveis.md`, `bendito-delivary-infra/env/homologacao.env.example` e `bendito-delivary-infra/env/producao.env.example`

### Testes da Preparação

- [ ] T015 [P] Teste unitário de `GeradorToken`: código de 43 caracteres no alfabeto Base64 para URL, dois códigos seguidos diferentes, resumo de 64 caracteres hexadecimais, resumo igual para o mesmo código e diferente do código, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/sessao/GeradorTokenTest.java`, dependente de T005
- [ ] T016 [P] Teste unitário de `CredencialAdministrador` e `SessaoPropriedades`: usuário aparado e em minúsculas, recusa de usuário ausente, vazio ou com 61 caracteres, de resumo ausente, `abc` ou com prefixo `$1$`, aceitação dos prefixos `$2a$`, `$2b$` e `$2y$`, padrões 8, 5, 30 e `true`, recusa de `SESSAO_HORAS=0` e de valores acima dos limites, e mensagem de erro sem o valor recebido (cenário 15), em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/sessao/CredencialAdministradorTest.java`, dependente de T004
- [ ] T017 [P] Teste Vitest de `http.js`: `credentials: 'include'` e endereço base em todo pedido, aviso de sessão perdida chamado em `401` de `/api/v1/dias/atual` e não chamado em `401` de `/api/v1/sessao`, nem em `400`, `422` e `429`, em `bendito-delivary-app/tests/unit/http.test.js`, dependente de T011
- [ ] T018 [P] Teste Vitest de `sessaoService`: corpo e método de cada rota, os retornos de `200`, `400`, `401`, `429` com `Retry-After` e `204`, e a rejeição em falha de rede e em `500`, em `bendito-delivary-app/tests/unit/sessaoService.test.js`, dependente de T012

**Checkpoint**: base pronta, sem rota de sessão nem proteção.

---

## Fase 2: Fundamental

Sem tarefa própria: a Preparação já cobre o que bloqueia as histórias. As Histórias 1 e 2 começam juntas depois do checkpoint.

---

## Fase 3: História 1, entrar no caixa e sair (Prioridade: P1, MVP)

**Meta**: entrar, confirmar a sessão, sair, mostrar e ocultar a senha, voltar ao início, e a tela que só mostra o sistema com sessão confirmada.

**Teste independente**: cenários 1 a 10 e 16 do guia rápido.

### Testes da História 1 (obrigatórios)

- [ ] T019 [P] [US1] Teste unitário de `SessaoValidation`: usuário ausente, vazio e só de espaços recusados com `FieldValidationException` no campo `usuario`; senha ausente e vazia no campo `senha`; usuário conferido antes da senha; senha só de espaços aceita como preenchida, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/sessao/SessaoValidationTest.java`
- [ ] T020 [P] [US1] Teste unitário de `SessaoService` sem o bloqueio, com repositório, codificador, `GeradorToken` e `Clock` simulados: entrada correta com usuário `  ADMIN ` abre sessão com `expira_em` 8 horas depois e devolve `segundosRestantes` 28800; senha com maiúscula trocada recusada; usuário errado e senha errada devolvem a mesma recusa e chamam `matches` exatamente uma vez cada; usuário de 61 caracteres e senha de 73 bytes recusados sem chamar `matches` com o texto longo e com uma chamada de comparação fixa; entrada com cookie de sessão ativa encerra a anterior; `confirmar` devolve vazio para sessão vencida, encerrada ou desconhecida; `sair` encerra só a sessão do código e aceita código ausente; mensagens do log sem usuário, senha ou código (cenário 16), em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/sessao/SessaoServiceTest.java`
- [ ] T021 [P] [US1] Teste de ponta a ponta de API das rotas de sessão, pelo `restTemplateSemSessao()`: cenários 1 (corpo, atributos do `Set-Cookie`, linha em `sessao_admin` com resumo diferente do cookie), 2 (401 igual para usuário e senha errados, sem `Set-Cookie`, limites de tamanho sem `500`), 3 (os três `400` com o prefixo do campo, corpo vazio e corpo ilegível sem `2xx` e sem sessão), 7 na API (`204`, cookie apagado, `encerrada_em` preenchida, `GET /api/v1/sessao` com o código antigo em `401`), 9 e 10 (duas sessões, `Sair` de uma mantém a outra, nova entrada com cookie ativo encerra a anterior), e `DELETE` sem cookie em `204`; no máximo 4 credenciais erradas por método de teste, para o teste continuar válido com o bloqueio da História 3, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/sessao/SessaoControllerIT.java`
- [ ] T022 [P] [US1] Teste Vitest da `LoginPage`: textos e foco do FR-002, campos em branco e usuário só de espaços sem chamar o serviço, `Usuário ou senha incorretos.` com papel `alert`, mensagem some ao editar, olho com `aria-pressed` e senha mantida, `Voltar para o início` sem chamar o serviço, botão indisponível durante o envio e duplo clique com uma única chamada, falha de rede com `Não foi possível entrar. Verifique a conexão e tente de novo.` e botão de volta, em `bendito-delivary-app/tests/unit/LoginPage.test.jsx`
- [ ] T023 [P] [US1] Teste Vitest da `App` com `sessaoService` simulado: estado `confirmando` sem página inicial nem sistema, `200` leva às vendas do dia, `401` e falha de rede levam à página inicial, entrada leva às vendas do dia, abrir com sessão ativa nunca mostra a página inicial nem o login, `Sair` com `204` leva à página inicial, `Sair` com falha mantém o sistema com `Não foi possível sair. Tente de novo.` e `Sair` disponível, em `bendito-delivary-app/tests/unit/AppSessao.test.jsx`
- [ ] T024 [P] [US1] Teste Playwright em computador, contra a API real e sem estado inicial, dos cenários 1, 2, 3, 4, 5, 6, 7 (passos 1 a 3), 8, 9 e 10 do guia rápido, incluindo `document.cookie` sem `bf_sessao` e armazenamento do navegador sem sessão, em `bendito-delivary-app/tests/e2e/login-desktop.spec.js`
- [ ] T025 [P] [US1] Teste Playwright em largura de celular dos mesmos cenários de T024, em `bendito-delivary-app/tests/e2e/login-mobile.spec.js`

### Implementação da História 1

- [ ] T026 [US1] Criar `ISessaoValidation` e `SessaoValidation` com a conferência de campos do contrato, aparando só o usuário, lançando `FieldValidationException` com `MensagensSessao.CREDENCIAIS_OBRIGATORIAS`, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/sessao/ISessaoValidation.java` e `SessaoValidation.java`, dependente de T003
- [ ] T027 [US1] Criar `ISessaoService` e `SessaoService` com `entrar(request, codigoAtual)`, em transação aberta nesse método de entrada (validar campos, conferir a credencial chamando `matches` uma vez, limites de tamanho do contrato, encerrar a sessão do `codigoAtual`, inserir a nova pelo `Clock`, registrar no log), `confirmar(codigo)` e `sair(codigo)`, sem o controle de tentativas, que entra em T061, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/sessao/ISessaoService.java` e `SessaoService.java`, dependente de T004, T005, T007 e T026
- [ ] T028 [US1] Criar `SessaoController` com `POST`, `GET` e `DELETE` em `/api/v1/sessao`: lê o cookie `bf_sessao`, monta o `Set-Cookie` com `ResponseCookie` (atributos do contrato e `Secure` por `SessaoPropriedades`), devolve `200` com `SessaoDTO`, `401` com `ApiResponse.erro` de `CREDENCIAIS_INVALIDAS` na entrada e de `NAO_AUTENTICADO` na confirmação, e `204` com o cookie apagado na saída, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/sessao/SessaoController.java`, dependente de T027
- [ ] T029 [US1] Alterar a `App` para o estado `tela` com `confirmando`, `inicio`, `login` e `sistema`: chama `sessaoService.confirmar()` ao abrir, mostra a página inicial da HU-012 (`PaginaInicial.jsx`, nome provisório) e entra no login pelos acessos dela, vai às vendas do dia na entrada e ao abrir com sessão ativa, e trata `Sair` como em T023, em `bendito-delivary-app/src/App.jsx`, dependente de T012
- [ ] T030 [US1] Criar a `LoginPage` no visual do protótipo (`Login.jsx`): lado com a logo e o lema, painel com `Voltar para o início`, título, campos com ícones, olho da senha, mensagem com papel `alert`, botão `Entrar` e nota, com o comportamento do FR-002 ao FR-008 e do FR-021 ao FR-024, usando as constantes de T010, com `{ recusado: 'campos' }` mostrando `Informe o usuário e a senha.` e `{ recusado: 'credencial' }` mostrando `Usuário ou senha incorretos.`, em `bendito-delivary-app/src/pages/LoginPage.jsx`, dependente de T010 e T012
- [ ] T031 [US1] Ligar o botão `Sair` do cabeçalho do sistema à saída da `App`, indisponível durante o pedido, com a mensagem de falha abaixo do cabeçalho com papel `alert`, em `bendito-delivary-app/src/components/Cabecalho.jsx` (nome do protótipo; segue o nome da spec 001 se for outro), dependente de T029

**Checkpoint**: entrar e sair funcionam; as rotas do caixa ainda não exigem sessão.

---

## Fase 4: História 2, proteger o caixa e encerrar a sessão em 8 horas (Prioridade: P1)

**Meta**: todas as rotas do caixa exigem sessão, a tela trata o `401` e o vencimento, e os testes das specs 001 a 011 passam com sessão.

**Teste independente**: cenários 7 (passos 2 a 4), 11, 12, 13, 14 e 15 do guia rápido.

### Testes da História 2 (obrigatórios)

- [ ] T032 [P] [US2] Teste unitário do `SessaoFiltro`, com `ISessaoService` simulado: `OPTIONS` passa sem consultar a sessão; `POST`, `GET` e `DELETE` em `/api/v1/sessao` passam; caminho fora de `/api/` passa; caminho de `/api/` sem cookie, com código desconhecido ou com sessão vencida recebe `401` com o corpo `ApiResponse` de `NAO_AUTENTICADO` em JSON UTF-8 e não chama a cadeia; com sessão válida chama a cadeia; `Cache-Control: no-store` em todas as respostas de `/api/`, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/sessao/SessaoFiltroTest.java`
- [ ] T033 [P] [US2] Teste de ponta a ponta de API do cenário 11, parametrizado com todas as rotas da tabela do plano: sem cookie, com sessão encerrada, com sessão vencida e com código inventado, cada uma recebe `401` com `Faça o login para continuar.`; uma rota de escrita com corpo inválido recebe `401`, não `400`; contagem de linhas de `dia`, `lancamento` e `item_cardapio` igual antes e depois; com sessão, cada rota não recebe `401`, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/sessao/RotasProtegidasIT.java`
- [ ] T034 [P] [US2] Teste de ponta a ponta de API do cenário 12 na API: sessão com `expira_em` posto no passado recebe `401` em `POST /api/v1/dias/{diaId}/lancamentos` sem gravar; nova sessão lê o mesmo dia com o mesmo `id` e os mesmos lançamentos; `GET /api/v1/sessao` com sessão vencida em `401`; `Cache-Control: no-store` em `200`, em `401` e na entrada (cenário 14, passo 3), em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/sessao/SessaoExpiracaoIT.java`
- [ ] T035 [P] [US2] Estender o teste do CORS com o cenário 14: pré-verificação sem cookie para uma rota protegida liberada sem `401` e com `Access-Control-Allow-Credentials: true`, origem não autorizada sem liberação, e `Retry-After` em `Access-Control-Expose-Headers`, mantendo os dois testes atuais, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/config/CorsConfigIT.java`
- [ ] T036 [P] [US2] Teste Vitest da `App` com relógio simulado: `401` de um serviço do caixa leva à página inicial e limpa os dados do caixa da memória; temporizador leva à página inicial no fim de `segundosRestantes` e não antes, mesmo com o relógio do aparelho mudado; evento `pageshow` com `persisted` verdadeiro confirma a sessão de novo e vai à página inicial com `401`; temporizador e aviso desligados depois de `Sair`, em `bendito-delivary-app/tests/unit/AppSessaoProtecao.test.jsx`
- [ ] T037 [P] [US2] Teste Playwright em computador, contra a API real e sem estado inicial, dos cenários 7 (passos 2 e 3, com o botão voltar e com a página restaurada da memória), 12 (a resposta `401` do servidor simulada por interceptação na rota de lançamento, porque a sessão real só vence em horas; a tela vai à página inicial e descarta os dados; a recusa real sem gravação e o dia preservado são provados em T034) e 13 (relógio do navegador simulado), em `bendito-delivary-app/tests/e2e/sessao-protecao-desktop.spec.js`
- [ ] T038 [P] [US2] Teste Playwright em largura de celular dos mesmos cenários de T037, em `bendito-delivary-app/tests/e2e/sessao-protecao-mobile.spec.js`

### Implementação da História 2

- [ ] T039 [US2] Criar o `SessaoFiltro` (`OncePerRequestFilter`) com as regras do contrato, lendo o cookie `bf_sessao`, consultando `ISessaoService.confirmar` e escrevendo o `401` em JSON com o `ObjectMapper` e `ApiResponse.erro(MensagensSessao.NAO_AUTENTICADO)`, mais `Cache-Control: no-store` nas respostas de `/api/`, e registrá-lo na `SegurancaConfig` para `/api/*` antes dos controladores; esta tarefa executa por referência a T046 da spec 001, com o filtro no módulo `sessao` em vez de `core/security/` (ver plano), em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/sessao/SessaoFiltro.java` e `bendito-delivary-api/src/main/java/br/com/beneditofogao/config/SegurancaConfig.java`, dependente de T027
- [ ] T040 [US2] Alterar o `CorsConfig` para `allowCredentials(true)` e `exposedHeaders("Retry-After")`, mantendo as origens de `CORS_ORIGENS` e os métodos atuais, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/config/CorsConfig.java`, dependente de T039
- [ ] T041 [US2] Alterar a `App` para registrar o aviso de sessão perdida do `http.js` (página inicial e dados do caixa descartados), agendar a ida à página inicial por `segundosRestantes` e confirmar a sessão de novo no `pageshow` restaurado, desligando os dois ao sair, em `bendito-delivary-app/src/App.jsx`, dependente de T011 e T029
- [ ] T042 [US2] [ajuste spec 001] Passar o `diaService` a usar o `http.js` e rodar e ajustar os testes da spec 001 da tabela do plano (API pela base de T009, Vitest de serviço pelo `http.js`, Playwright pelo estado de T013, incluindo os testes trazidos do protótipo pela T004 da spec 001), sem mudar o que verificam, em `bendito-delivary-app/src/services/diaService.js` e nos arquivos de teste (API: `DiaApiIT.java`, `DiaApiDiaAnteriorIT.java`, `DiaDuplicidadeIT.java`, `DiaPersistenciaIT.java`; Vitest: `diaService.test.js`; Playwright: `dia-sem-abertura.spec.js`, `dia-sem-abertura-celular.spec.js`, `dia-persistencia.spec.js`, `dia-persistencia-celular.spec.js`, `dia-aviso-dia-anterior.spec.js`, `dia-aviso-dia-anterior-celular.spec.js`, `dia-topo-hoje.spec.js`, `dia-topo-data-anterior.spec.js`, `dia-topo-celular.spec.js`), dependente de T009, T013, T039 e T041
- [ ] T043 [P] [US2] [ajuste spec 002] Rodar e ajustar os testes da spec 002 da tabela do plano, sem mudar o que verificam, nos arquivos de teste (API: `DiaControllerIT.java`, `DiaAbaDesatualizadaRegressaoIT.java`, `DiaEncerramentoConcorrenteIT.java`, `DiaHistoricoIT.java`, `DiaImutabilidadeIT.java`, `DiaLancamentoGuardIT.java`, `DiaNaoEncontradoIT.java`, `DiaTransicaoRegressaoIT.java`; Vitest: `diaService.test.js`; Playwright: `dia-encerrado-desktop.spec.js`, `dia-encerrado-mobile.spec.js`, `fechamento-desktop.spec.js`, `fechamento-mobile.spec.js`, `historico-desktop.spec.js`, `historico-mobile.spec.js`), dependente de T042
- [ ] T044 [P] [US2] [ajuste spec 003] Passar o `lancamentoService` a usar o `http.js` e rodar e ajustar os testes da spec 003 da tabela do plano, em `bendito-delivary-app/src/services/lancamentoService.js` e nos arquivos de teste (API: `LancamentoClassificacaoIT.java`, `LancamentoControllerIT.java`, `LancamentoCorridaFechamentoIT.java`, `LancamentoDiaAnteriorIT.java`, `LancamentoDiaEncerradoRegressaoIT.java`, `LancamentoPersistenciaIT.java`, `LancamentoRecusasIT.java`, `LancamentoRestricoesBancoIT.java`, `LancamentoSemEscritaIT.java`; Vitest: `lancamentoService.test.js`; Playwright: `venda-desktop.spec.js`, `venda-mobile.spec.js`, `venda-sequencia-desktop.spec.js`, `venda-sequencia-mobile.spec.js`, `venda-validacao-desktop.spec.js`, `venda-validacao-mobile.spec.js`), dependente de T009, T013, T039 e T041
- [ ] T045 [US2] [ajuste spec 004] Rodar e ajustar os testes da spec 004 da tabela do plano, nos arquivos de teste (API: `LancamentoTrocoControllerIT.java`, `LancamentoTrocoGravacaoIT.java`, `LancamentoTrocoRecusasIT.java`, `LancamentoTrocoRegressaoIT.java`, `LancamentoTrocoRestricoesBancoIT.java`, `LancamentoTrocoTotaisIT.java`; Vitest: `lancamentoServiceTroco.test.js`; Playwright: `troco-desktop.spec.js`, `troco-mobile.spec.js`, `troco-atalhos-desktop.spec.js`, `troco-atalhos-mobile.spec.js`, `troco-sequencia-desktop.spec.js`, `troco-sequencia-mobile.spec.js`, `troco-validacao-desktop.spec.js`, `troco-validacao-mobile.spec.js`), dependente de T044
- [ ] T046 [US2] [ajuste spec 005] Rodar e ajustar os testes da spec 005 da tabela do plano, nos arquivos de teste (API: `LancamentoCamposCruzadosIT.java`, `LancamentoSaidaControllerIT.java`, `LancamentoSaidaCorridaFechamentoIT.java`, `LancamentoSaidaDiaAnteriorIT.java`, `LancamentoSaidaDiaEncerradoRegressaoIT.java`, `LancamentoSaidaPersistenciaIT.java`, `LancamentoSaidaRecusasIT.java`, `LancamentoSaidaRestricoesBancoIT.java`, `LancamentoSaidaSangriaIT.java`, `LancamentoSaidaSemEscritaIT.java`, `LancamentoSaidaTotaisIT.java`; Vitest: `lancamentoServiceSaida.test.js`; Playwright: `saida-desktop.spec.js`, `saida-mobile.spec.js`, `saida-sangria-desktop.spec.js`, `saida-sangria-mobile.spec.js`, `saida-sequencia-desktop.spec.js`, `saida-sequencia-mobile.spec.js`, `saida-validacao-desktop.spec.js`, `saida-validacao-mobile.spec.js`), dependente de T044
- [ ] T047 [P] [US2] [ajuste spec 006] Passar o `resumoDiaService` a usar o `http.js` e rodar e ajustar os testes da spec 006 da tabela do plano, em `bendito-delivary-app/src/services/resumoDiaService.js` e nos arquivos de teste (API: `ResumoDiaConcorrenciaIT.java`, `ResumoDiaControllerIT.java`, `ResumoDiaEstornoIT.java`, `ResumoDiaHistoricoCoerenciaIT.java`, `ResumoDiaSomenteLeituraIT.java`, `ResumoDiaTotaisIT.java`, `ResumoDiaRepositoryIT.java`; Vitest: `resumoDiaService.test.js`; Playwright: `painel-desktop.spec.js`, `painel-mobile.spec.js`, `painel-atencao-desktop.spec.js`, `painel-atencao-mobile.spec.js`, `painel-atualizacao-desktop.spec.js`, `painel-atualizacao-mobile.spec.js`, `painel-formas-desktop.spec.js`, `painel-formas-mobile.spec.js`), dependente de T009, T013, T039 e T041
- [ ] T048 [US2] [ajuste spec 007] Rodar e ajustar os testes da spec 007 da tabela do plano, nos arquivos de teste (API: `LancamentoEstornoConcorrenciaIT.java`, `LancamentoEstornoIT.java`, `LancamentoListagemIT.java`; Vitest: `lancamentoServiceEstornar.test.js`, `lancamentoServiceListar.test.js`; Playwright: `estorno-desktop.spec.js`, `estorno-mobile.spec.js`, `movimentacoes-desktop.spec.js`, `movimentacoes-mobile.spec.js`), dependente de T044
- [ ] T049 [US2] [ajuste spec 008] Rodar e ajustar os testes da spec 008 da tabela do plano, incluindo o auxiliar `FechamentoTesteApoio`, que passa a usar o `restTemplate` com sessão da base, nos arquivos de teste (API: `FechamentoConcorrenciaIT.java`, `FechamentoConferirIT.java`, `FechamentoEncerrarIT.java`, `FechamentoEstornoIT.java`, `FechamentoTesteApoio.java`; Vitest: `diaServiceFechamento.test.js`; Playwright: `fechar-caixa-desktop.spec.js`, `fechar-caixa-mobile.spec.js`, `fechar-caixa-recontar-desktop.spec.js`, `fechar-caixa-recontar-mobile.spec.js`, `fechar-caixa-recusas-desktop.spec.js`, `fechar-caixa-recusas-mobile.spec.js`, `fechar-caixa-sem-lancamentos-desktop.spec.js`, `fechar-caixa-sem-lancamentos-mobile.spec.js`), dependente de T042
- [ ] T050 [US2] [ajuste spec 009] Rodar e ajustar os testes da spec 009 da tabela do plano, nos arquivos de teste (API: `HistoricoCoerenciaIT.java`, `HistoricoConcorrenciaIT.java`, `HistoricoControllerIT.java`, `HistoricoEstornoIT.java`, `HistoricoSomenteLeituraIT.java`, `HistoricoRepositoryIT.java`; Vitest: `diaServiceHistorico.test.js`; Playwright: `historico-lista-desktop.spec.js`, `historico-lista-mobile.spec.js`, `historico-filtro-desktop.spec.js`, `historico-filtro-mobile.spec.js`, `historico-atalhos-desktop.spec.js`, `historico-atalhos-mobile.spec.js`, `historico-detalhe-desktop.spec.js`, `historico-detalhe-mobile.spec.js`), dependente de T042
- [ ] T051 [P] [US2] [ajuste spec 010] Passar o `detalheDiaService` a usar o `http.js` e rodar e ajustar os testes da spec 010 da tabela do plano, em `bendito-delivary-app/src/services/detalheDiaService.js` e nos arquivos de teste (API: `DetalheDiaCoerenciaIT.java`, `DetalheDiaControllerIT.java`, `DetalheDiaMovimentacoesIT.java`, `DetalheDiaPedidosIT.java`, `DetalheDiaSomenteLeituraIT.java`; Vitest: `detalheDiaService.test.js`; Playwright: `detalhe-fechamento-desktop.spec.js`, `detalhe-fechamento-mobile.spec.js`, `detalhe-movimentacoes-desktop.spec.js`, `detalhe-movimentacoes-mobile.spec.js`, `detalhe-pedidos-desktop.spec.js`, `detalhe-pedidos-mobile.spec.js`), dependente de T009, T013, T039 e T041
- [ ] T052 [P] [US2] [ajuste spec 011] Passar o `exportacaoService` a usar o `http.js`, para o download levar o cookie, e rodar e ajustar os testes da spec 011 da tabela do plano, em `bendito-delivary-app/src/services/exportacaoService.js` e nos arquivos de teste (API: `ExportacaoListaIT.java`, `ExportacaoCoerenciaIT.java`, `ExportacaoDetalheIT.java`, `ExportacaoItensVendidosIT.java`; Vitest: `exportacaoService.test.js`; Playwright: `exportacao-lista-desktop.spec.js`, `exportacao-lista-mobile.spec.js`, `exportacao-detalhe-desktop.spec.js`, `exportacao-detalhe-mobile.spec.js`, `impressao-desktop.spec.js`, `impressao-mobile.spec.js`), dependente de T009, T013, T039 e T041
- [ ] T053 [P] [US2] Rodar e ajustar o `ItemCardapioControllerIT` atual pela base de T009, sem mudar o que verifica, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/cardapio/ItemCardapioControllerIT.java`, dependente de T009 e T039

**Checkpoint**: primeiro pedido de merge completo, com toda a suíte das specs 001 a 011 passando com sessão.

---

## Fase 5: História 3, bloquear o login depois de 5 tentativas erradas (Prioridade: P2)

**Meta**: contagem global no servidor, bloqueio de 30 segundos e contagem na tela.

**Teste independente**: cenários 17 a 21 do guia rápido.

### Testes da História 3 (obrigatórios)

- [ ] T054 [P] [US3] Teste unitário do bloqueio no `SessaoService`, com `IControleLoginRepository` e `Clock` simulados: 4 erros gravam 1 a 4 e devolvem recusa de credencial; a quinta grava `0` e `bloqueado_ate` 30 segundos à frente e devolve bloqueio de 30; tentativa durante o bloqueio não chama `matches`, não grava nada e devolve os segundos que faltam arredondados para cima, no mínimo 1; acerto grava `0`; depois do bloqueio o primeiro erro grava 1; campo em branco não trava nem grava o controle; log do início do bloqueio, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/sessao/SessaoServiceBloqueioTest.java`
- [ ] T055 [P] [US3] Teste de ponta a ponta de API dos cenários 17 a 20: 4 erros em `401`; a quinta em `429` com `Retry-After: 30` e o corpo do contrato; senha correta durante o bloqueio em `429` com o tempo que falta, sem sessão nova e sem mudar `controle_login`; `bloqueado_ate` posto no passado libera e o próximo erro grava 1; acerto zera a contagem, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/sessao/LoginBloqueioIT.java`
- [ ] T056 [P] [US3] Teste de ponta a ponta de API do cenário 21: 10 tentativas erradas simultâneas a partir de `falhas_seguidas` 0 resultam em exatamente 4 `401` e 6 `429`, um único com `Retry-After: 30` vindo da quinta, e `controle_login` final com `0` e um único `bloqueado_ate`, em `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/sessao/LoginBloqueioConcorrenciaIT.java`
- [ ] T057 [P] [US3] Teste Vitest da `LoginPage` com o bloqueio e relógio simulado: `{ bloqueado: 30 }` mostra `Muitas tentativas erradas. O login está bloqueado por 30 segundos.` com papel `alert` e `Entrar` indisponível; a contagem diminui a cada segundo; com 1 mostra `por 1 segundo.`; em 0 a mensagem some e o botão volta; editar os campos não apaga a mensagem de bloqueio; nova resposta de bloqueio retoma a contagem pelo número recebido, em `bendito-delivary-app/tests/unit/LoginPageBloqueio.test.jsx`
- [ ] T058 [US3] Criar um projeto do Playwright para os arquivos `login-bloqueio-*.spec.js`, em série e depois de todos os outros projetos, porque o bloqueio é global e impediria a entrada dos demais testes; o último teste do projeto espera o fim do bloqueio, em `bendito-delivary-app/playwright.config.js`, dependente de T013
- [ ] T059 [P] [US3] Teste Playwright em computador, contra a API real, dos cenários 17, 18 (com o recarregamento e a senha correta durante o bloqueio, e o singular no último segundo) e 19, em `bendito-delivary-app/tests/e2e/login-bloqueio-desktop.spec.js`, dependente de T058
- [ ] T060 [P] [US3] Teste Playwright em largura de celular dos mesmos cenários de T059, em `bendito-delivary-app/tests/e2e/login-bloqueio-mobile.spec.js`, dependente de T058

### Implementação da História 3

- [ ] T061 [US3] Estender `SessaoService.entrar` com o controle de tentativas na ordem do contrato: validar campos, `travar()` o controle na mesma transação, recusar com bloqueio quando `bloqueado_ate` é futuro, conferir a credencial e atualizar `falhas_seguidas` e `bloqueado_ate` pela tabela do modelo de dados, com os limites de `SessaoPropriedades`, e ajustar o `SessaoServiceTest` (T020) para o `IControleLoginRepository` simulado sem bloqueio, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/sessao/SessaoService.java` e `bendito-delivary-api/src/test/java/br/com/beneditofogao/business/sessao/SessaoServiceTest.java`, dependente de T008 e T027
- [ ] T062 [US3] Alterar o `SessaoController` para devolver `429` com `ApiResponse.erro(MensagensSessao.LOGIN_BLOQUEADO)` e o cabeçalho `Retry-After` quando `ResultadoEntrada` for bloqueio, em `bendito-delivary-api/src/main/java/br/com/beneditofogao/business/sessao/SessaoController.java`, dependente de T061
- [ ] T063 [US3] Alterar a `LoginPage` para mostrar a contagem do FR-020 com `textoBloqueio`, por um temporizador de um segundo iniciado pelo número recebido, com `Entrar` indisponível até zero, em `bendito-delivary-app/src/pages/LoginPage.jsx`, dependente de T030 e T062

**Checkpoint**: segundo pedido de merge com a História 3 e seus testes.

---

## Fase 6: Polimento

- [ ] T064 [P] Conferir o Artigo IV por busca nos arquivos novos e alterados dos três repositórios (emoji, travessão, hífen solto como separador, código de HU em tela, menção a IA) e conferir que nenhuma senha ou resumo de senha real aparece em arquivo versionado, em `bendito-delivary-api/`, `bendito-delivary-app/` e `bendito-delivary-infra/`, e conferir que o protótipo não mudou e que `prototipo/tests/e2e/inicio-e-login.spec.js` continua passando
- [ ] T065 [P] Acrescentar a entrada da versão em `bendito-delivary-api/CHANGELOG.md` e em `bendito-delivary-app/CHANGELOG.md` (criando este, se não existir), com a proposta de MINOR, decidida pelo responsável
- [ ] T066 Rodar o guia rápido `specs/013-login-do-administrador/quickstart.md` inteiro em homologação, com a credencial do ambiente, e conferir o cenário 15 subindo a API sem as variáveis, dependente de todas as anteriores

---

## Dependências e ordem

- T001 antes de T004. T002 antes de T006, T007, T008 e T009. T005 antes de T009. T011 antes de T012.
- História 1: T026 depois de T003; T027 depois de T004, T005, T007 e T026; T028 depois de T027; T029 depois de T012; T030 depois de T010 e T012; T031 depois de T029. Os testes T019 a T025 nascem junto do código e precisam dele para passar.
- História 2: T039 depois de T027; T040 depois de T039; T041 depois de T011 e T029; T042, T044, T047, T051 e T052 depois de T009, T013, T039 e T041; T043, T049 e T050 depois de T042; T045, T046 e T048 depois de T044; T053 depois de T009 e T039.
- História 3: T061 depois de T008 e T027; T062 depois de T061; T063 depois de T030 e T062; T058 depois de T013; T059 e T060 depois de T058.
- Polimento: T064 e T065 a qualquer momento depois das histórias; T066 por último.

## Paralelismo

- Preparação: T003, T004, T005, T010, T011, T013 e T014 em arquivos diferentes.
- História 1: T019 a T025 entre si.
- História 2: T032 a T038 entre si; T043, T047, T051, T052 e T053 entre si.
- História 3: T054, T055, T056 e T057 entre si; T059 e T060 entre si.

## Estratégia de implementação

- Antes de começar, o responsável confirma a forma de autenticação (Artigo VI) e os "A confirmar" das Clarifications.
- MVP: Preparação e Histórias 1 e 2, no primeiro pedido de merge, porque a proteção sem os ajustes quebraria a suíte das specs 001 a 011 e o login sem a proteção não protege nada.
- Incremento: História 3 no segundo pedido de merge.
