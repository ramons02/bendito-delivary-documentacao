# Guia de Validação Rápida: Login do administrador

Guia para provar, de ponta a ponta, que só o administrador entra, que a sessão dura o que deve e que nenhuma rota do caixa responde sem sessão. O contrato está em [contracts/api-sessao.md](./contracts/api-sessao.md) e as tabelas em [data-model.md](./data-model.md).

## Pré-requisitos

- Back-end `bendito-delivary-api` com PostgreSQL, as migrations das HU-001 a HU-011 e a `V11` aplicadas. Front-end `bendito-delivary-app` instalado.
- Credencial configurada na API: `ADMIN_USUARIO=admin` e `ADMIN_SENHA_HASH` com o resumo BCrypt da senha de teste, gerado fora do repositório, por exemplo com `htpasswd -bnBC 12 "" 'senha-de-teste' | tr -d ':\n'`. A senha nunca é escrita em arquivo do repositório.
- Para a tela: `E2E_ADMIN_USUARIO` e `E2E_ADMIN_SENHA`, com a mesma credencial, valem só para quem roda este guia à mão contra a API real. A esteira do app não usa esses segredos: roda os testes de tela contra a API simulada (`tests/e2e/apoio.js` e `tests/e2e/apoio/sessao.js`).
- Um dia em andamento com ao menos uma venda, criado pelas rotas das HU-001 e HU-003 com sessão.
- Os testes de API usam a credencial de teste própria do `AbstractIntegrationTest`, válida só no banco descartável.
- Cada pedido de merge executa só os cenários que entrega: primeiro pedido, cenários 1 a 16; segundo, 17 a 21.

## Cenário 1: entrar com a credencial correta

1. Abra o sistema sem sessão, escolha `Entrar` na página inicial e confira o título `Acesso ao caixa`, os campos `Usuário` e `Senha`, o foco em `Usuário`, e os botões `Entrar` e `Voltar para o início`.
2. Informe `admin` e a senha correta e escolha `Entrar`.
3. Confira as vendas do dia na tela, em menos de 15 segundos desde a página inicial (SC-003). Na API, confira `200`, o corpo `{ "usuario": "admin", "segundosRestantes": 28800 }` (até 1 segundo a menos) e o `Set-Cookie` `bf_sessao` com `Path=/api`, `HttpOnly`, `Secure`, `SameSite=Strict` e `Max-Age=28800`.
4. Confira uma linha nova em `sessao_admin` com `token_resumo` de 64 caracteres diferente do valor do cookie, `expira_em` 8 horas depois de `iniciada_em` e `encerrada_em` nulo, e `controle_login.falhas_seguidas` igual a 0.
5. Confira que o cookie não aparece em `document.cookie` e que nada de sessão foi gravado no `localStorage` nem no `sessionStorage`.

Resultado esperado: entra nas vendas do dia, com a sessão guardada só como resumo no servidor.

## Cenário 2: credencial errada

1. Tente `admin` com uma senha errada e confira `Usuário ou senha incorretos.` na tela, anunciado a leitor de tela, e que não entrou.
2. Tente `outro` com a senha correta e confira a mesma mensagem.
3. Na API, confira `401` com `ApiResponse` `Usuário ou senha incorretos.` nos dois casos, sem `Set-Cookie`, e `falhas_seguidas` subindo de um em um.
4. Confira no teste unitário do serviço que a senha é conferida pelo BCrypt exatamente uma vez nos dois casos, o que iguala o tempo de resposta.
5. Tente um usuário de 61 caracteres e uma senha de 73 bytes e confira `401` com a mesma mensagem, sem `500`.

Resultado esperado: a recusa não revela qual dos dois falhou.

## Cenário 3: campos em branco

1. Na tela, escolha `Entrar` com os dois campos vazios, depois só com o usuário, depois com usuário só de espaços e a senha, e confira `Informe o usuário e a senha.` nos três, sem pedido à API.
2. Na API, envie `usuario` vazio e confira `400` com `[usuario] Informe o usuário e a senha.` em `message`; envie `usuario` ausente e `senha` vazia e confira `[usuario] ...`; envie `usuario` válido e `senha` ausente e confira `[senha] Informe o usuário e a senha.`.
3. Confira `falhas_seguidas` sem mudança.
4. Envie corpo vazio e corpo que não é JSON e confira resposta de erro, nunca `2xx`, sem sessão aberta e sem tentativa contada.

Resultado esperado: campo em branco nunca conta tentativa.

## Cenário 4: mostrar e ocultar a senha

1. Digite uma senha e confira o campo oculto e o botão `Mostrar senha` com estado não pressionado.
2. Escolha `Mostrar senha` e confira o texto visível, o botão `Ocultar senha` pressionado e a senha digitada mantida.
3. Escolha `Ocultar senha` e confira o campo oculto de novo.

Resultado esperado: alterna sem apagar o que foi digitado.

## Cenário 5: voltar para o início

1. Na tela de login, escolha `Voltar para o início` e confira a página inicial, sem nenhum pedido à API.

Resultado esperado: retorna à página inicial da HU-012.

## Cenário 6: fechar e reabrir com sessão

1. Entre, feche o navegador, mantendo os cookies, e reabra o endereço do sistema.
2. Confira que nenhuma tela aparece antes da confirmação da sessão e que o sistema abre direto nas vendas do dia.
3. Com a sessão ativa, abra o sistema em outra aba e confira que ela vai direto às vendas do dia, sem página inicial nem login.

Resultado esperado: a sessão sobrevive a reabrir, por até 8 horas.

## Cenário 7: sair e voltar pelo navegador

1. Entre, escolha `Sair` e confira a página inicial, `204` na API, o cookie apagado e `encerrada_em` preenchida.
2. Use o botão voltar do navegador e confira que nenhuma tela do sistema nem valor do caixa aparece, inclusive quando o navegador restaura a página da memória, e que a tela vai à página inicial.
3. Reabra o endereço do sistema e confira a página inicial.
4. Com o código antigo do cookie, chame `GET /api/v1/dias/atual` e confira `401`.

Resultado esperado: depois de sair, nada do caixa aparece sem novo login.

## Cenário 8: falhas de rede

1. Com a API fora do ar, abra o sistema e confira a página inicial, sem dado do caixa.
2. Ainda fora do ar, tente entrar e confira `Não foi possível entrar. Verifique a conexão e tente de novo.` e o botão `Entrar` disponível de novo.
3. Entre com a API no ar, derrube a API e escolha `Sair`: confira que a tela continua no sistema, mostra `Não foi possível sair. Tente de novo.` e deixa `Sair` disponível. Suba a API, escolha `Sair` e confira a página inicial.
4. Dê dois cliques rápidos em `Entrar` e confira um único pedido à API, com o botão indisponível até a resposta.

Resultado esperado: falha de rede nunca entra nem finge que saiu.

## Cenário 9: usuário com espaços e maiúsculas

1. Entre com `  ADMIN ` e a senha correta e confira a entrada.
2. Tente `admin` com a senha correta trocando uma letra para maiúscula e confira a recusa.

Resultado esperado: o usuário não diferencia maiúsculas nem espaços das pontas; a senha diferencia.

## Cenário 10: duas sessões

1. Entre no computador e no celular (dois contextos de navegador).
2. Escolha `Sair` no celular e confira que o computador continua no sistema e que `GET /api/v1/sessao` dele responde `200`.
3. No computador, entre de novo sem sair antes, chamando a rota de entrar com o cookie atual, e confira a sessão anterior desse cookie com `encerrada_em` preenchida.

Resultado esperado: cada aparelho tem a sua sessão.

## Cenário 11: rotas sem sessão

1. Sem cookie, chame cada rota protegida da tabela do plano (todas as rotas das specs 001 a 011 e as do cardápio, hoje em `/api/v1/itens-cardapio` desde a HU-014) com um corpo válido, e confira `401` com `Faça o login para continuar.` em todas.
2. Confira que nenhum dia, lançamento, estorno, fechamento ou item foi criado ou alterado, contando as linhas antes e depois.
3. Repita com o cookie de uma sessão encerrada, com o de uma sessão vencida e com um código inventado.
4. Chame uma rota com corpo inválido sem sessão e confira `401`, não `400`.
5. Com sessão, chame as mesmas rotas e confira que respondem como as specs de origem definem.

Resultado esperado: sem sessão, nada é lido nem gravado.

## Cenário 12: sessão vencida durante o uso

1. Entre e registre uma venda. Ponha `expira_em` da sessão no passado direto no banco (ou avance o relógio do teste).
2. Preencha uma nova venda e confirme. Confira que a venda não foi gravada, que a tela foi à página inicial e que os dados do caixa sumiram da tela.
3. Entre de novo e confira o dia em andamento com a primeira venda e o mesmo identificador de antes.

Resultado esperado: o vencimento não perde nem altera o dia.

## Cenário 13: vencimento com a tela parada

1. Entre com o relógio do navegador simulado, avance até o fim de `segundosRestantes` sem nenhuma ação e confira a página inicial.
2. Mude o relógio do aparelho para frente e para trás sem avançar o tempo e confira que a tela não sai antes da hora.

Resultado esperado: a tela sai no fim das 8 horas, pela contagem do servidor.

## Cenário 14: pré-verificação e cache

1. Sem cookie, envie `OPTIONS` com `Origin` autorizada e `Access-Control-Request-Method: POST` para uma rota protegida e confira a liberação, com `Access-Control-Allow-Credentials: true`, sem `401`.
2. Com origem não autorizada, confira que não há liberação.
3. Com sessão, chame `GET /api/v1/dias/atual` e confira `Cache-Control: no-store`; confira o mesmo cabeçalho num `401` e no `POST /api/v1/sessao`.
4. Num `429`, confira `Retry-After` em `Access-Control-Expose-Headers`.

Resultado esperado: o navegador consegue fazer o pedido real e não guarda dados do caixa.

## Cenário 15: configuração ausente

1. Suba a API sem `ADMIN_USUARIO`, depois sem `ADMIN_SENHA_HASH`, depois com um resumo inválido (`abc`), e confira que ela não inicia, com mensagem no log que diz qual variável falta, sem mostrar o valor.
2. Suba com `SESSAO_HORAS=0` e confira que não inicia.

Resultado esperado: sem credencial válida, a API não sobe.

## Cenário 16: registro no log

1. Entre, erre uma vez e saia. Confira no log `Entrada do administrador.`, `Tentativa de acesso recusada.` e `Saída do administrador.`, com data e hora.
2. Confira que o log não traz o usuário digitado, a senha nem o código do cookie.

Resultado esperado: o responsável vê as tentativas sem dado sensível.

## Cenário 17: quatro erros não bloqueiam

1. Erre 4 vezes seguidas e confira `Usuário ou senha incorretos.`, o botão `Entrar` disponível e `falhas_seguidas` igual a 4.

Resultado esperado: o bloqueio só vem na quinta.

## Cenário 18: quinta tentativa bloqueia

1. Erre a quinta vez. Confira `429` com `Retry-After: 30` e o corpo `Muitas tentativas erradas. Tente de novo em instantes.`, `falhas_seguidas` igual a 0 e `bloqueado_ate` 30 segundos à frente, e no log `Login bloqueado por 30 segundos.`.
2. Na tela, confira `Muitas tentativas erradas. O login está bloqueado por 30 segundos.`, anunciado a leitor de tela, o botão `Entrar` indisponível e a contagem diminuindo a cada segundo.
3. Recarregue a tela de login e tente a senha correta: confira `429` com o tempo que falta, sem entrar, e a contagem retomada desse número, sem reiniciar os 30 segundos.
4. Confira que a tentativa durante o bloqueio não mudou `bloqueado_ate` nem `falhas_seguidas`.
5. Na contagem, confira `por 1 segundo.` no singular quando falta 1.

Resultado esperado: durante o bloqueio, nem a senha correta entra.

## Cenário 19: fim do bloqueio

1. Espere o fim da contagem e confira a mensagem de bloqueio sumida e o botão `Entrar` disponível.
2. Erre uma vez e confira `Usuário ou senha incorretos.` e `falhas_seguidas` igual a 1.

Resultado esperado: a contagem recomeça do zero.

## Cenário 20: acerto zera a contagem

1. Erre 3 vezes, entre com a senha correta e saia.
2. Erre 4 vezes e confira que não bloqueou; a quinta bloqueia.

Resultado esperado: o acerto zera as tentativas.

## Cenário 21: tentativas simultâneas

1. Com `falhas_seguidas` em 0, envie 10 tentativas erradas ao mesmo tempo.
2. Confira exatamente 4 respostas `401` e 6 respostas `429`, todas com `Retry-After` entre 1 e 30 (as que chegam logo depois da quinta também arredondam para 30), e um único início de bloqueio no log.

Resultado esperado: cada tentativa conta uma vez, mesmo em paralelo.
