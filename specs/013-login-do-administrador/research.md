# Pesquisa e Decisões: Login do administrador

Fase 0 do plano. Cada decisão resolve uma incógnita do contexto técnico. As tomadas no modo automático foram confirmadas pelo responsável em 02/12/2026 e estão também nas Clarifications da spec. O Artigo VI deixa a forma de autenticação para o responsável: estas decisões eram a recomendação, foram confirmadas por ele em 02/12/2026 e não emendam a constituição.

## Forma da sessão

- **Decisão**: sessão guardada no servidor, na tabela `sessao_admin`, identificada por um código aleatório de 32 bytes gerado com `SecureRandom` e codificado em Base64 para URL, sem preenchimento. O código viaja só no cookie `bf_sessao`, com `HttpOnly`, `Secure`, `SameSite=Strict`, `Path=/api` e `Max-Age` igual aos segundos que faltam para a sessão vencer. O servidor guarda só o resumo SHA-256 do código, em hexadecimal (`token_resumo`), e procura a sessão por ele. Decidido (confirmado pelo responsável em 02/12/2026).
- **Justificativa**: o código da página não lê o cookie, então um texto malicioso exibido na tela não consegue levar a sessão. `Sair` encerra a sessão no servidor na hora, o que um token assinado não permite. O `Max-Age` faz o cookie sobreviver a fechar o navegador, como a HU pede. Guardar só o resumo impede que uma cópia do banco sirva para entrar.
- **Alternativas consideradas**: token assinado (JWT) no armazenamento do navegador, legível pelo código da página e válido até vencer mesmo depois de `Sair`. Sessão HTTP em memória do servidor, perdida a cada reinício e sem sobreviver a mais de uma instância. Spring Security completo, descartado em "Biblioteca" abaixo.

## Biblioteca

- **Decisão**: só o `spring-security-crypto`, com versão gerida pelo Spring Boot, para o `BCryptPasswordEncoder`. A conferência da sessão é um filtro próprio (`SessaoFiltro`, um `OncePerRequestFilter`) registrado na `SegurancaConfig`. Decidido (confirmado pelo responsável em 02/12/2026).
- **Justificativa**: um único perfil, uma credencial e três rotas abertas não pedem o Spring Security inteiro, que traria a cadeia de filtros, a proteção contra falsificação de pedido por formulário e os cabeçalhos próprios dele, cada um com configuração e testes. O BCrypt é o resumo de senha recomendado e o `spring-security-crypto` não traz nada além dele.
- **Alternativas consideradas**: `spring-boot-starter-security`, mais completo e mais pesado de configurar para este caso. Resumo SHA-256 da senha, rápido demais para resistir a tentativas em massa.

## Onde fica a credencial

- **Decisão**: variáveis de ambiente `ADMIN_USUARIO` (não secreta) e `ADMIN_SENHA_HASH` (secreta, o resumo BCrypt da senha, começando por `$2a$`, `$2b$` ou `$2y$` e com 60 caracteres). A `CredencialAdministrador` lê as duas na subida e impede a API de iniciar quando faltam ou quando o resumo não tem esse formato. O usuário é guardado aparado e em minúsculas. O resumo é gerado fora do repositório, pelo responsável, com o comando do guia rápido. Decidido (confirmado pelo responsável em 02/12/2026).
- **Justificativa**: o Artigo XIII proíbe valor secreto em texto aberto em qualquer repositório, e o repositório de infra já prevê as variáveis de autenticação. Sem tabela de usuários, não há cadastro, como a HU pede.
- **Alternativas consideradas**: tabela de usuários preenchida por migration, que gravaria o resumo da senha no repositório. Senha em texto na variável, comparada direto, que deixaria a senha legível em qualquer painel de configuração.

## Limites de tamanho e o BCrypt

- **Decisão**: o usuário aparado com mais de 60 caracteres ou a senha com mais de 72 bytes em UTF-8 são tratados como credencial incorreta, contam como tentativa e não chamam o `matches` do BCrypt com o texto longo: o serviço compara um texto fixo de tamanho válido com o resumo configurado, para gastar o mesmo tempo.
- **Justificativa**: o `BCryptPasswordEncoder` recusa senha com mais de 72 bytes com exceção, que viraria `500`. A comparação fixa mantém o tempo igual e não revela o motivo.
- **Alternativas consideradas**: cortar a senha em 72 bytes, que aceitaria uma senha diferente da cadastrada.

## Tempo igual para usuário errado e senha errada

- **Decisão**: o serviço sempre chama o `matches` do BCrypt uma vez por tentativa fora do bloqueio, mesmo quando o usuário não confere, e só depois combina os dois resultados.
- **Justificativa**: se o serviço só conferisse a senha quando o usuário confere, a resposta rápida revelaria o usuário errado, contra a regra da HU de não revelar qual falhou.
- **Alternativas consideradas**: atraso fixo artificial, que não iguala o tempo real do BCrypt.

## Bloqueio de tentativas

- **Decisão**: uma linha única na tabela `controle_login` (`id` 1) com `falhas_seguidas` e `bloqueado_ate`, lida com `SELECT ... FOR UPDATE` na transação de `SessaoService.entrar`, aberta nesse método de entrada. Ordem: conferir os campos (sem tocar no controle), travar o controle, recusar se `bloqueado_ate` for depois de agora, conferir a credencial, e então gravar `falhas_seguidas + 1` ou, na quinta, `falhas_seguidas = 0` e `bloqueado_ate = agora + 30 segundos`. No acerto, `falhas_seguidas = 0`. Ao fim do bloqueio, a contagem já está em zero. Global, para o sistema inteiro. Decidido (confirmado pelo responsável em 02/12/2026).
- **Justificativa**: a trava da linha faz duas abas errando ao mesmo tempo contarem cada tentativa uma vez. Guardar no banco mantém o bloqueio depois de um reinício da API e com mais de uma instância. Zerar a contagem ao bloquear faz a primeira tentativa depois do bloqueio contar 1, como o protótipo.
- **Alternativas consideradas**: contador em memória, perdido no reinício. Bloqueio por endereço de origem, que um atacante contorna trocando de rede. Bloqueio por usuário digitado, que revelaria qual usuário existe.

## Resposta do bloqueio

- **Decisão**: `429` com o cabeçalho `Retry-After` em segundos inteiros, arredondados para cima e no mínimo 1, e o corpo `ApiResponse.erro("Muitas tentativas erradas. Tente de novo em instantes.")`. A tela monta a contagem com o número do cabeçalho e diminui a cada segundo por um temporizador, sem usar o relógio do aparelho como referência. O CORS expõe `Retry-After` para a tela poder lê-lo.
- **Justificativa**: `429` com `Retry-After` é o padrão para limite de tentativas. O `ApiResponse` não tem campo para o número e o `core/` não muda por causa de um módulo.
- **Alternativas consideradas**: o número dentro do texto da mensagem, que obrigaria a tela a ler o texto. `401` também no bloqueio, que a tela não distinguiria da credencial errada.

## Vencimento da sessão

- **Decisão**: `expira_em = iniciada_em + 8 horas`, sem renovar com o uso. O filtro aceita a sessão quando `encerrada_em` é nulo e `expira_em` é depois de agora, pelo `Clock` injetado no fuso do restaurante, o mesmo das specs 001 e 002. As respostas de entrar e de confirmar levam `segundosRestantes`, e a tela agenda a ida à página inicial por esse número. Decidido (confirmado pelo responsável em 02/12/2026).
- **Justificativa**: a HU fala em "até que passem 8 horas", como o protótipo. Contar pelo número do servidor evita o relógio do aparelho, como as specs anteriores fazem.
- **Alternativas consideradas**: 8 horas sem uso, que deixaria a sessão aberta por dias num balcão movimentado.

## Proteção das rotas

- **Decisão**: o `SessaoFiltro` vale para todo caminho que começa com `/api/`. Ficam abertos: `OPTIONS` em qualquer caminho, para a pré-verificação do navegador, e `POST`, `GET` e `DELETE` em `/api/v1/sessao`. Sem sessão válida, o filtro responde `401` com `ApiResponse.erro("Faça o login para continuar.")` em JSON, antes do controlador, então nada é lido nem gravado. Com sessão, o pedido segue. O filtro põe `Cache-Control: no-store` em toda resposta de `/api/`.
- **Justificativa**: proteger por padrão faz as rotas novas, como as do cardápio (HU-014) e dos pedidos (HU-015), nascerem protegidas sem tarefa própria. O `401` antes do controlador é o que as specs 001 a 011 registraram (`NAO_AUTENTICADO`). O `no-store` impede o botão voltar de mostrar dados guardados pelo navegador.
- **Alternativas consideradas**: anotar rota por rota, que deixaria uma rota nova aberta por esquecimento. Pôr o filtro no `core/`, como a tarefa T046 da spec 001 sugeria: o filtro depende do serviço de sessão do `business/`, e o `core/` não pode depender do `business/`; por isso ele fica no módulo `sessao`, e a T046 é executada por referência com esse caminho.

## CORS e cookie

- **Decisão**: o `CorsConfig` passa a liberar credenciais (`allowCredentials(true)`) para as origens de `CORS_ORIGENS`, que nunca pode ser `*`, e a expor `Retry-After`. A tela envia todo pedido com `credentials: 'include'`. A tela e a API ficam no mesmo site (mesmo domínio registrável), condição para o cookie `SameSite=Strict` seguir nos pedidos. Decidido (confirmado pelo responsável em 02/12/2026); a hospedagem escolhida precisa respeitar essa condição (Artigo VI).
- **Justificativa**: sem `allowCredentials`, o navegador não envia o cookie para outra origem nem deixa a tela ler a resposta. O `SameSite=Strict` impede que uma página de outro site use a sessão.
- **Alternativas consideradas**: `SameSite=None`, que permitiria hospedar tela e API em domínios diferentes, mas abriria a sessão a pedidos de terceiros e exigiria proteção extra contra falsificação de pedido.

## Ambiente local sem conexão segura

- **Decisão**: a variável `SESSAO_COOKIE_SEGURO`, padrão `true`, tira o `Secure` do cookie só quando vale `false`, para o desenvolvimento local em `http`. Homologação e produção usam o padrão.
- **Justificativa**: os navegadores aceitam cookie `Secure` em `http://localhost`, mas não em outros endereços locais usados em testes de celular na rede.
- **Alternativas consideradas**: exigir `https` local, que complica o ambiente de quem desenvolve.

## Encerramento e guarda das sessões

- **Decisão**: `Sair` grava `encerrada_em` na sessão do cookie, se ela existir e estiver ativa, e devolve `204` com o cookie apagado (`Max-Age=0`) em qualquer caso. Entrar com um cookie de sessão ativa encerra essa sessão antes de abrir a nova. Nenhuma linha é apagada (Artigo XII). A limpeza das sessões antigas fica com o responsável. Decidido (confirmado pelo responsável em 02/12/2026).
- **Justificativa**: a saída idempotente permite sair com a sessão vencida. Encerrar a sessão anterior do mesmo navegador evita deixar uma sessão válida sem cookie que a use.
- **Alternativas consideradas**: apagar a linha ao sair, que é exclusão física sem decisão do responsável.

## Tela: confirmação de sessão e navegação

- **Decisão**: a `App.jsx` começa no estado `confirmando`, com a tela de espera da HU-012 e sem tela do sistema nem página inicial, chama `sessaoService.confirmar()` (com o prazo de 10 segundos da HU-012) e vai para `sistema` com `200` ou para `inicio` com `401`, falha ou prazo vencido. Ela também chama de novo ao receber o evento `pageshow` com `persisted` verdadeiro (página restaurada da memória do navegador). O módulo `http.js` concentra os pedidos: envia `credentials: 'include'` e, ao receber `401` de qualquer rota que não seja `/api/v1/sessao`, chama o aviso de sessão perdida registrado pela `App.jsx`, que limpa os dados do caixa da memória e vai para `inicio`. A navegação entre página inicial, login e sistema é por estado, como no protótipo, sem rota de URL própria. Decidido (confirmado pelo responsável em 02/12/2026).
- **Justificativa**: confirmar antes de mostrar é o que impede o botão voltar de exibir o sistema depois de `Sair` (FR-011). Um único ponto de tratamento de `401` faz todas as telas das specs 001 a 011 obedecerem sem mudar cada uma.
- **Alternativas consideradas**: guardar no navegador um indicador de sessão, como o protótipo, que o botão voltar e a memória do navegador não atualizam. Tratar o `401` em cada serviço, que repetiria o código em cada spec.

## Registro no log

- **Decisão**: `SessaoService` registra com o `Logger` da classe, no nível `INFO`, `Entrada do administrador.`, `Saída do administrador.`, e no nível `WARN`, `Tentativa de acesso recusada.` e `Login bloqueado por S segundos.`, sem o usuário digitado, a senha ou o código da sessão. Decidido (confirmado pelo responsável em 02/12/2026).
- **Justificativa**: dá ao responsável o sinal de tentativas de adivinhar a senha, sem gravar dado sensível.
- **Alternativas consideradas**: tabela de auditoria de acessos, que cresce sem regra de limpeza.

## Testes que a proteção quebra

- **Decisão**: um único ponto de ajuste por camada. No back-end, o `AbstractIntegrationTest` passa a ter a credencial de teste nas propriedades e a criar, antes de cada teste, uma sessão direto na tabela `sessao_admin`, enviando o cookie em todo pedido do `restTemplate` por um interceptador; ganha também `restTemplateSemSessao()` para os testes de `401`. No front-end, o `http.js` é a única porta de rede, e o Playwright ganha um passo de preparação (`sessao.setup.js`) que entra pela API real com a credencial de teste e grava o estado do navegador para todos os projetos. Mudança na entrega: no lugar desse passo, os testes de tela rodam contra uma API simulada (`tests/e2e/apoio.js` e `tests/e2e/apoio/sessao.js`), com sessão ativa por padrão, porque a esteira do app não sobe API nem banco. Depois, uma tarefa por spec de origem roda e ajusta os testes dela.
- **Justificativa**: as specs 001 a 011 têm dezenas de testes de API e de tela que chamam rotas sem sessão. Corrigir pela base evita mexer em cada arquivo, e a tarefa por spec garante que cada um foi conferido.
- **Alternativas consideradas**: desligar o filtro nos testes, que deixaria a proteção sem prova. Entrar pela rota de login em cada teste de API, que dependeria do bloqueio global e deixaria os testes lentos.

## Credencial de teste

- **Decisão**: os testes de API usam uma senha de teste fixa no código de teste e o resumo BCrypt dela nas propriedades do `AbstractIntegrationTest`. Essa credencial só existe no banco descartável do Testcontainers e nunca é a de homologação ou produção. Os testes Playwright usam `E2E_ADMIN_USUARIO` e `E2E_ADMIN_SENHA`, vindas do ambiente e do segredo da esteira do app (a credencial do protótipo, ao contrário, é de demonstração e não usa segredo). Mudança na entrega: os testes Playwright passaram a rodar contra uma API simulada (`tests/e2e/apoio.js` e `tests/e2e/apoio/sessao.js`), porque a esteira do app não sobe API nem banco, e não usam `E2E_ADMIN_USUARIO` nem `E2E_ADMIN_SENHA`; a credencial `admin` / `senha-de-teste` só existe na simulação. A regra no servidor fica provada pelos testes de integração da API com PostgreSQL real, e a prova contra a API real é a T066 do guia rápido.
- **Justificativa**: o teste de API precisa entrar sem segredo externo para rodar em qualquer máquina. O teste de tela roda contra uma API configurada no ambiente, que pode ser a de homologação.
- **Alternativas consideradas**: senha de teste em variável também na API, que tornaria a suíte da API dependente de configuração local.

## Vários administradores (04/12/2026)

- **Decisão**: a conta principal continua em `ADMIN_USUARIO` e `ADMIN_SENHA_HASH`, e as outras vêm de uma única variável `ADMIN_CONTAS_EXTRAS` no formato `usuario:resumo;usuario:resumo`, até dez contas. A sessão ganha a coluna `usuario` (V14).
- **Motivo**: pedido do responsável para duas contas na homologação, sem cadastro pela tela. O resumo BCrypt não usa `:` nem `;`, então o formato não é ambíguo, e uma única variável é mais simples de cadastrar no Render do que variáveis numeradas. Manter as duas variáveis atuais evita mudar os ambientes que já existem.
- **Alternativas rejeitadas**: tabela de usuários com tela de gestão (é funcionalidade nova, fora da HU-013); variáveis numeradas (`ADMIN_USUARIO_2`...), mais variáveis para cadastrar e conferir; compartilhar a conta principal, que não diz quem entrou.
