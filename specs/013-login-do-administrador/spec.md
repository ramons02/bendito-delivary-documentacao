# Especificação da Funcionalidade: Login do administrador

**Identificador da funcionalidade**: `013-login-do-administrador`
**Ramo de trabalho**: `docs/hu-013-login-do-administrador`
**Criada em**: 2026-12-01
**Status**: Pronta para implementação
**Entrada**: História de usuário HU-013, descrição em linguagem natural
**Fonte**: `docs/HUs/HU-013-login-do-administrador.md`

## Visão geral

O caixa guarda dados financeiros e só pode ser usado por quem tem acesso. Esta funcionalidade entrega a entrada do administrador com usuário e senha, a sessão que continua ativa ao fechar e reabrir o sistema por até 8 horas, a saída pelo botão `Sair` e o bloqueio de 30 segundos depois de 5 tentativas erradas seguidas. Existe um único perfil, o de administrador, sem cadastro de usuários nem níveis de permissão.

Além da tela de login, esta funcionalidade fecha a dependência que as specs 001 a 011 deixaram registrada: toda leitura e toda escrita do caixa passam a exigir sessão de administrador válida, e sem ela o servidor recusa com `401` e nada é lido nem gravado. A tela do sistema também não aparece sem sessão confirmada pelo servidor, nem pelo botão voltar do navegador depois de sair.

A página inicial e os três acessos a ela são da HU-012. Esta especificação começa quando o visitante escolhe entrar, na página inicial, e termina com o administrador nas vendas do dia ou de volta à página inicial.

## Clarifications

### Session 2026-12-01

Decisões tomadas sem o responsável, no modo automático, pela opção recomendada. Os pontos que o protótipo validado já responde seguem o protótipo e não estão aqui. Os demais foram confirmados pelo responsável em 02/12/2026 e estão marcados como decididos, com a alternativa descartada registrada. O Artigo VI da constituição deixa a forma de autenticação para decisão do responsável antes do código de produção: as decisões abaixo eram a recomendação e foram confirmadas por ele em 02/12/2026, e a constituição não muda.

- Q: Como a sessão é mantida entre o navegador e o servidor? → A: Sessão guardada no servidor, identificada por um código aleatório entregue ao navegador num cookie que o código da página não lê, válido só para o endereço da API, enviado só em conexão segura e nunca a partir de outro site. Sair encerra a sessão no servidor na hora. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: um token assinado guardado no armazenamento do navegador, que qualquer código da página consegue ler e que continua valendo até expirar mesmo depois de `Sair`.
- Q: Onde fica a credencial do administrador? → A: Em variáveis de ambiente da API, o usuário em texto e a senha só como resumo criptográfico de mão única, cadastradas no repositório de infra como nomes e, para a senha, como valor secreto nunca gravado em repositório (Artigo XIII). Não há tabela de usuários. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: tabela de usuários preenchida por migration, que gravaria o resumo da senha no repositório da API.
- Q: O bloqueio de 5 tentativas vale por aparelho ou para o sistema inteiro? → A: Para o sistema inteiro, contado no servidor, porque existe um único administrador. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: por aparelho ou por endereço de origem, como o protótipo faz por navegador, que deixaria um atacante trocar de aparelho para tentar de novo. Risco aceito: alguém de fora pode manter o login bloqueado errando a senha seguidamente; o efeito dura 30 segundos depois da última sequência.
- Q: As 8 horas contam da entrada ou da última ação? → A: Da entrada, sem renovar com o uso, como o protótipo e a HU ("até que passem 8 horas"). Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: 8 horas sem uso, que deixaria uma sessão ativa por dias num computador do balcão.
- Q: O administrador pode estar com a sessão ativa em dois aparelhos ao mesmo tempo? → A: Sim, cada entrada abre uma sessão própria, e `Sair` encerra só a do aparelho em que foi escolhido. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: uma entrada nova derrubar a sessão anterior, o que tiraria do sistema o computador do balcão quando o dono entra pelo celular.
- Q: O que acontece quando `Sair` não consegue falar com o servidor? → A: A tela continua no sistema, mostra `Não foi possível sair. Tente de novo.` e o botão volta a ficar disponível, porque a sessão ainda vale no servidor e reabrir o sistema entraria de novo. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: ir para a página inicial mesmo assim, o que daria a impressão de sessão encerrada sem que ela tivesse terminado.
- Q: Sessões encerradas ou vencidas são apagadas? → A: Não. Ficam guardadas com o momento do encerramento, sem exclusão física, pelo Artigo XII. A limpeza das sessões antigas é decisão do responsável. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: apagar a sessão ao sair, que é exclusão física sem decisão do responsável.
- Q: Como aparece a contagem do bloqueio quando falta 1 segundo? → A: `Muitas tentativas erradas. O login está bloqueado por 1 segundo.`, no singular, e `por N segundos` nos demais, pelo Artigo IV e pela decisão do responsável de 01/12/2026 sobre singular e plural. Decidido (confirmado pelo responsável em 01/12/2026): o protótipo, que escrevia `1 segundos`, foi corrigido para `1 segundo`, com teste Playwright no bloco do login.
- Q: O servidor registra as tentativas de acesso? → A: Sim, no log da aplicação: cada tentativa recusada por credencial, cada início de bloqueio, cada entrada e cada saída, com data e hora e sem o usuário nem a senha digitados. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: nenhum registro, que deixaria o responsável sem como saber se alguém está tentando adivinhar a senha.
- Q: A página inicial avisa que a sessão venceu? → A: Não. A tela vai para a página inicial validada da HU-012 sem elemento novo, como o protótipo. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: um aviso de sessão vencida na página inicial, que acrescentaria um elemento a uma tela já validada pelo cliente.
- Q: A proteção usa o conjunto completo de segurança do framework do servidor? → A: Não. Só o componente de resumo de senha dele e um filtro próprio que confere a sessão, porque há um único perfil e três rotas abertas. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: o conjunto completo, com mais configuração e testes do que este caso pede.
- Q: A tela de login e o sistema têm endereço próprio no navegador? → A: Não. Como no protótipo, a página inicial, o login e o sistema são estados da mesma página, e toda abertura ou volta ao endereço passa pela confirmação da sessão. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: um endereço por tela, que exigiria proteger cada endereço e tratar o login aberto direto pelo endereço com sessão ativa.
- Q: O cookie de sessão exige que a tela e a API fiquem no mesmo site? → A: Sim. A tela e a API ficam em endereços do mesmo domínio, como `app.dominio` e `api.dominio`, para o navegador enviar o cookie. A escolha da hospedagem é do responsável (Artigo VI) e precisa respeitar isso. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: liberar o cookie para qualquer site, que abriria a sessão a pedidos vindos de páginas de terceiros.

### Session 2026-12-02

- Q: Como fica a senha de demonstração do protótipo, que estava em texto aberto no `Login.jsx`? → A: A credencial de demonstração do protótipo não é segredo: o protótipo valida o login no navegador e não guarda dados reais (Artigo VII). Ela fica fixa em `prototipo/src/credencialDemonstracao.js`, sem cadastro no GitHub nem na Vercel; as variáveis `VITE_PROTOTIPO_USUARIO` e `VITE_PROTOTIPO_SENHA` são opcionais e só trocam o valor localmente. Os testes Playwright usam a mesma credencial e rodam todos na esteira. A produção nunca usa essa senha. Decidido (confirmado pelo responsável em 02/12/2026) (revê a decisão anterior do mesmo dia, que exigia a variável). Alternativas descartadas: senha só em variável de ambiente, com cadastro de segredo no GitHub e na Vercel; manter a senha dentro do `Login.jsx`.
- Q: Quem cadastra a credencial dos testes de tela da aplicação? → A: O responsável cadastra os segredos `E2E_ADMIN_USUARIO` e `E2E_ADMIN_SENHA` no GitHub, no repositório `bendito-delivary-app`, quando a implementação desta história começar; o passo de preparação do Playwright (T013) os usa. É um lembrete, não uma escolha.

### Session 2026-12-04

- Q: Pode haver mais de um administrador? → A: Sim. O responsável pediu em 04/12/2026 duas contas na homologação. Continua um único perfil, sem cadastro pela tela: a conta principal vem de `ADMIN_USUARIO` e `ADMIN_SENHA_HASH`, e as outras, até dez, de `ADMIN_CONTAS_EXTRAS` (secreta), no formato `usuario:resumo` separadas por `;`. Todas têm o mesmo acesso, o bloqueio de tentativas continua valendo para o sistema inteiro e a sessão guarda qual conta entrou. Decidido pelo responsável em 04/12/2026, com emenda 1.4.0 da constituição.

## Cenários de Uso e Testes (obrigatório)

### História 1: Entrar no caixa e sair (Prioridade: P1)

Como administrador, quero entrar com usuário e senha e sair quando terminar, para usar o caixa com segurança.

**Por que esta prioridade**: sem a entrada não há acesso ao caixa depois que as rotas forem protegidas. É a parte da HU que o operador usa todo dia.

**Teste independente**: com a credencial de teste configurada, abrir o login, conferir as recusas de campo em branco e de credencial errada, mostrar e ocultar a senha, entrar, ver as vendas do dia, fechar e reabrir o navegador ainda dentro do sistema, escolher `Sair` e conferir que voltar pelo navegador não mostra o sistema.

**Critérios de aceite**:

1. **Dado** que estou na tela de login, **quando** informo usuário e senha corretos e confirmo, **então** entro no sistema, nas vendas do dia.
2. **Dado** que informei usuário ou senha incorretos, **quando** confirmo, **então** vejo `Usuário ou senha incorretos.` e não entro.
3. **Dado** que deixei usuário ou senha em branco, **quando** confirmo, **então** vejo `Informe o usuário e a senha.` e nenhuma tentativa é contada.
4. **Dado** que estou digitando a senha, **quando** escolho `Mostrar senha`, **então** vejo o texto da senha, e **quando** escolho `Ocultar senha`, ele volta a ficar oculto.
5. **Dado** que estou na tela de login, **quando** escolho `Voltar para o início`, **então** retorno à página inicial.
6. **Dado** que estou no sistema, **quando** fecho e reabro o navegador antes de 8 horas da entrada, **então** abro direto nas vendas do dia.
7. **Dado** que estou no sistema, **quando** escolho `Sair`, **então** a sessão termina e volto para a página inicial.
8. **Dado** que saí do sistema, **quando** reabro o sistema ou uso o botão voltar do navegador, **então** não vejo as vendas do dia nem nenhum dado do caixa e preciso fazer o login de novo.
9. **Dado** que o servidor não respondeu ao `Entrar`, **quando** olho a tela, **então** vejo `Não foi possível entrar. Verifique a conexão e tente de novo.` e posso tentar de novo.
10. **Dado** que o servidor não respondeu ao `Sair`, **quando** olho a tela, **então** continuo no sistema e vejo `Não foi possível sair. Tente de novo.`.

**Entrega**: esta história entra no primeiro pedido de merge, junto da Preparação e da História 2, porque a tela que exige sessão e a proteção das rotas precisam chegar juntas com o ajuste dos testes das specs 001 a 011.

---

### História 2: Proteger o caixa e encerrar a sessão em 8 horas (Prioridade: P1)

Como administrador, quero que nenhum dado do caixa seja lido nem alterado sem sessão ativa, e que a sessão termine sozinha em 8 horas, para que um computador esquecido aberto não fique com o caixa exposto.

**Por que esta prioridade**: é o que torna o login uma proteção de fato. As specs 001 a 011 deixaram a resposta `401` de cada rota para esta história.

**Teste independente**: sem sessão, chamar cada rota do caixa e conferir a recusa `401` sem nada lido nem gravado; com sessão, conferir que as mesmas rotas funcionam; avançar o relógio além de 8 horas da entrada e conferir que a próxima ação leva à página inicial e que o dia em andamento continua com os mesmos lançamentos depois de entrar de novo.

**Critérios de aceite**:

1. **Dado** que não tenho sessão ativa, **quando** qualquer leitura ou escrita do caixa é pedida ao servidor, **então** ela é recusada com `Faça o login para continuar.` e nada é lido nem gravado.
2. **Dado** que a sessão passou de 8 horas, **quando** uso o sistema, **então** sou levado à página inicial e preciso entrar de novo, sem perder o dia em andamento.
3. **Dado** que a sessão passou de 8 horas com a tela parada, **quando** chega o fim das 8 horas, **então** a tela vai sozinha para a página inicial, sem esperar uma ação.
4. **Dado** que a sessão venceu enquanto eu preenchia uma venda, **quando** confirmo, **então** a venda não é registrada e sou levado à página inicial; depois de entrar de novo, o dia em andamento tem os mesmos lançamentos de antes.
5. **Dado** que abro o sistema com sessão ativa, **quando** a tela carrega, **então** vou direto às vendas do dia, sem passar pela página inicial (critério da HU-012, que usa a confirmação de sessão desta história).

**Entrega**: esta história entra no primeiro pedido de merge, com a História 1 e com o ajuste de todos os testes das specs 001 a 011 que passam a precisar de sessão.

---

### História 3: Bloquear o login depois de 5 tentativas erradas (Prioridade: P2)

Como administrador, quero que o login seja bloqueado por 30 segundos depois de 5 tentativas erradas seguidas, para dificultar que alguém adivinhe a senha.

**Por que esta prioridade**: protege a senha contra tentativas repetidas. O login funciona sem ele, por isso vem depois da proteção das rotas.

**Teste independente**: errar 4 vezes e conferir que o botão continua disponível; errar a quinta e conferir a mensagem de bloqueio com a contagem, o botão indisponível e a recusa da senha correta durante o bloqueio; esperar os 30 segundos e conferir que a contagem recomeça do zero.

**Critérios de aceite**:

1. **Dado** que errei o acesso 4 vezes seguidas, **quando** olho a tela, **então** vejo `Usuário ou senha incorretos.` e o botão `Entrar` continua disponível.
2. **Dado** que errei o acesso 5 vezes seguidas, **quando** a quinta resposta chega, **então** vejo `Muitas tentativas erradas. O login está bloqueado por 30 segundos.`, o botão `Entrar` fica indisponível e a contagem diminui a cada segundo.
3. **Dado** que o login está bloqueado, **quando** tento entrar de novo, mesmo com a senha correta, **então** não entro e vejo que o login está bloqueado e por quantos segundos.
4. **Dado** que o bloqueio terminou, **quando** olho a tela, **então** o botão `Entrar` volta a ficar disponível e a mensagem de bloqueio some.
5. **Dado** que o bloqueio terminou, **quando** erro de novo, **então** vejo `Usuário ou senha incorretos.` e a contagem de tentativas recomeça em 1.
6. **Dado** que errei algumas vezes e depois entrei com a senha correta, **quando** volto a errar mais tarde, **então** a contagem recomeça em 1.
7. **Dado** que falta 1 segundo para o fim do bloqueio, **quando** olho a mensagem, **então** ela diz `por 1 segundo`, no singular.

**Entrega**: esta história entra no segundo pedido de merge.

---

### Casos de Borda

- Usuário com espaços nas pontas ou em maiúsculas (`  ADMIN `): aceito como o mesmo usuário, como no protótipo. A senha diferencia maiúsculas de minúsculas e não tem espaços aparados.
- Usuário só com espaços: tratado como em branco, `Informe o usuário e a senha.`, sem contar tentativa.
- Usuário errado e senha certa, ou usuário certo e senha errada: a mesma mensagem `Usuário ou senha incorretos.`, e o servidor leva o mesmo tempo nas duas, para não revelar qual falhou.
- Usuário com mais de 60 caracteres, depois de aparado, ou senha com mais de 72 bytes (72 letras sem acento): tratados como credencial incorreta, com a mesma mensagem, e contam como tentativa.
- Duplo clique em `Entrar`: um único pedido ao servidor, o botão fica indisponível até a resposta.
- Duas abas errando ao mesmo tempo: o servidor conta cada tentativa uma vez, e a quinta, em qualquer aba, inicia o bloqueio.
- Recarregar a tela de login durante o bloqueio: a tela não mostra o bloqueio até a próxima tentativa, que é recusada com a contagem do tempo que ainda falta, sem reiniciar os 30 segundos.
- Tentativa durante o bloqueio: não conta como erro e não estende o bloqueio.
- Abrir o sistema em outra aba com sessão ativa: a tela vai direto às vendas do dia, sem passar pela página inicial nem pelo login.
- Entrar numa aba que ficou no login enquanto outra aba do mesmo navegador já entrou: a entrada é aceita, a sessão anterior desse navegador é encerrada e a nova vale para as duas abas.
- Sessão ativa em dois aparelhos: `Sair` num deles não tira o outro do sistema.
- Sessão vencida no meio de um pedido em andamento: o pedido é recusado com `401`, nada é gravado e a tela vai à página inicial. O que estava digitado e não foi enviado se perde.
- Sessão vencida com a tela parada: a tela vai à página inicial no fim das 8 horas, pela contagem do tempo restante informado pelo servidor na entrada, sem depender do relógio do aparelho.
- `Sair` com a sessão já vencida: a saída é aceita e a tela vai à página inicial.
- `Sair` sem conexão: a tela fica no sistema com `Não foi possível sair. Tente de novo.`.
- Botão voltar do navegador depois de `Sair` ou depois do vencimento: a tela confirma a sessão com o servidor antes de mostrar qualquer dado, inclusive quando o navegador restaura a página da memória, e vai à página inicial.
- Dados do caixa guardados pelo navegador: as respostas do servidor com dados do caixa não ficam em cache, para o botão voltar não mostrar valores antigos.
- Servidor fora do ar ao abrir o sistema: a página inicial aparece, sem dado financeiro, e o login mostra a mensagem de falha de conexão ao tentar entrar.
- Credencial do administrador não configurada no servidor: o servidor não inicia, em vez de aceitar qualquer senha ou nenhuma.
- Pedido de pré-verificação do navegador (CORS) sem sessão: respondido normalmente, sem `401`, para o navegador poder fazer o pedido real.
- Login enquanto o dia em andamento começou em data anterior: a entrada leva às vendas do dia, que mostram o aviso da HU-001 normalmente.

## Requisitos (obrigatório)

### Requisitos Funcionais

- **FR-001**: O sistema MUST ter um único perfil, o de administrador, com um único usuário e uma única senha, configurados no servidor. MUST NOT existir cadastro de usuários, troca nem recuperação de senha, nem níveis de permissão.
  - Nota da spec 024 (04/12/2026): as contas passam a ficar no banco, e a tela `Configuração` permite trocar o próprio usuário e a própria senha e criar, redefinir a senha, desativar e reativar as outras contas, ainda sem níveis de permissão. O texto acima fica como registro do que foi entregue (spec 024, FR-001 e FR-009 a FR-024).
- **FR-002**: A tela de login MUST mostrar os campos `Usuário` e `Senha`, o botão `Entrar` e o botão `Voltar para o início`, com o título `Acesso ao caixa`, como no protótipo. O foco inicial fica no campo `Usuário`.
- **FR-003**: IF o usuário, depois de aparar os espaços das pontas, ou a senha estiver vazio, THEN a tela MUST mostrar `Informe o usuário e a senha.` sem enviar o pedido. O servidor MUST recusar o mesmo caso, se pedido direto, com `[usuario] Informe o usuário e a senha.` ou `[senha] Informe o usuário e a senha.`, conferindo primeiro o usuário, e MUST NOT contar a tentativa.
- **FR-004**: O usuário MUST ser comparado sem os espaços das pontas e sem diferenciar maiúsculas de minúsculas. A senha MUST ser comparada exatamente como digitada.
- **FR-005**: IF o usuário ou a senha não conferir, THEN o servidor MUST recusar com `Usuário ou senha incorretos.`, a mesma mensagem nos dois casos, e MUST conferir a senha mesmo quando o usuário não confere, para o tempo de resposta não revelar qual falhou. A tela MUST mostrar essa mensagem e MUST NOT entrar.
- **FR-006**: Com usuário e senha corretos e fora do bloqueio, o servidor MUST abrir uma sessão nova de 8 horas a partir daquele momento, MUST zerar a contagem de tentativas erradas e MUST informar o usuário e os segundos que faltam para a sessão vencer. A tela MUST ir para as vendas do dia.
- **FR-007**: O campo `Senha` MUST começar oculto e ter um botão que alterna entre `Mostrar senha` e `Ocultar senha`, com o estado anunciado a leitor de tela, sem apagar o que foi digitado.
- **FR-008**: `Voltar para o início` MUST levar à página inicial da HU-012 sem enviar nada ao servidor.
- **FR-009**: A sessão MUST continuar ativa ao fechar e reabrir o navegador até `Sair` ou até 8 horas depois da entrada, o que vier primeiro. O uso do sistema MUST NOT prolongar a sessão.
- **FR-010**: Toda leitura e toda escrita do caixa, incluindo as rotas das specs 001 a 011 e as do cardápio, MUST exigir sessão de administrador válida. IF não houver sessão, ou ela estiver vencida ou encerrada, THEN o servidor MUST recusar com `401` e `Faça o login para continuar.` antes de qualquer outra verificação, sem ler nem gravar nada. As únicas rotas abertas são entrar, confirmar a sessão e sair, além da pré-verificação do navegador.
- **FR-011**: Ao abrir o sistema, ao voltar pelo histórico do navegador e quando o navegador restaura a página da memória, a tela MUST confirmar a sessão com o servidor antes de mostrar qualquer dado do caixa. Com sessão, vai às vendas do dia; sem sessão, à página inicial. Enquanto a confirmação não chega, nenhuma tela do sistema nem dado do caixa aparece.
- **FR-012**: IF qualquer pedido da tela do sistema receber `401`, THEN a tela MUST ir para a página inicial e descartar os dados do caixa que tinha na memória. O dia em andamento e os lançamentos já gravados MUST NOT ser alterados.
- **FR-013**: A tela MUST ir para a página inicial quando terminar o tempo restante da sessão informado pelo servidor, mesmo sem nenhuma ação do operador.
- **FR-014**: `Sair` MUST encerrar a sessão do aparelho no servidor e levar à página inicial. A saída MUST ser aceita também com a sessão já vencida ou ausente. IF o servidor não responder, THEN a tela MUST continuar no sistema, mostrar `Não foi possível sair. Tente de novo.` e deixar `Sair` disponível de novo.
- **FR-015**: Cada entrada MUST abrir uma sessão própria. `Sair` MUST encerrar só a sessão do aparelho em que foi escolhido.
- **FR-016**: O identificador da sessão MUST ser imprevisível, MUST NOT ficar legível pelo código da página, MUST viajar só em conexão segura no ambiente publicado e MUST NOT ser enviado por pedidos que partam de outro site. O servidor MUST guardar só um resumo do identificador, nunca o identificador em si.
- **FR-017**: A senha do administrador MUST ficar no servidor só como resumo criptográfico de mão única, vindo de configuração secreta do ambiente, e MUST NOT ser gravada em texto aberto em nenhum repositório, registro de log ou resposta. IF o usuário ou o resumo da senha não estiver configurado, ou o resumo for inválido, THEN o servidor MUST NOT iniciar.
  - Nota da spec 024 (04/12/2026): o resumo da senha de cada conta fica no banco. As variáveis do ambiente só criam as contas iniciais quando o banco não tem nenhuma conta; com contas no banco, elas são ignoradas e o servidor sobe sem elas (spec 024, FR-002 e FR-003).
- **FR-018**: Depois de 5 tentativas erradas seguidas, contadas no servidor para o sistema inteiro, o login MUST ficar bloqueado por 30 segundos a partir da quinta. A resposta da quinta tentativa já MUST ser a do bloqueio. Durante o bloqueio, toda tentativa MUST ser recusada com `Muitas tentativas erradas. Tente de novo em instantes.` e os segundos que faltam, MUST NOT conferir a senha, MUST NOT contar como erro e MUST NOT estender o bloqueio.
- **FR-019**: A contagem de tentativas erradas MUST recomeçar do zero ao fim do bloqueio e a cada entrada correta. Tentativa com campo em branco MUST NOT contar.
- **FR-020**: Durante o bloqueio, a tela MUST mostrar `Muitas tentativas erradas. O login está bloqueado por N segundos.`, ou `por 1 segundo.` quando N é 1, com N diminuindo a cada segundo a partir dos segundos informados pelo servidor, anunciado a leitor de tela, e o botão `Entrar` MUST ficar indisponível. Ao chegar a zero, a mensagem some e o botão volta a ficar disponível.
- **FR-021**: Enquanto o pedido de entrada está em andamento, o botão `Entrar` MUST ficar indisponível e novos toques MUST ser ignorados. Ao terminar, com sucesso ou falha, volta a ficar disponível, salvo durante o bloqueio do FR-020.
- **FR-022**: IF o pedido de entrada não chegar ao servidor ou receber erro inesperado, THEN a tela MUST mostrar `Não foi possível entrar. Verifique a conexão e tente de novo.` e MUST NOT entrar.
- **FR-023**: Ao editar o usuário ou a senha, a mensagem de recusa de campo ou de credencial MUST sumir, como no protótipo. A mensagem de bloqueio só some ao fim do bloqueio.
- **FR-024**: Com sessão ativa, abrir o sistema MUST levar direto às vendas do dia, sem mostrar a página inicial nem o login. A tela de login só é alcançada pela página inicial.
- **FR-025**: As respostas do servidor com dados do caixa MUST pedir ao navegador que não as guarde em cache.
- **FR-026**: As sessões encerradas ou vencidas MUST ficar guardadas com o momento do encerramento, sem exclusão física.
- **FR-027**: O servidor MUST registrar no log da aplicação cada tentativa recusada por credencial, cada início de bloqueio, cada entrada e cada saída, com data e hora, e MUST NOT registrar o usuário digitado, a senha nem o identificador da sessão.
- **FR-029**: O sistema MUST aceitar, além da conta principal, até dez contas de administrador em `ADMIN_CONTAS_EXTRAS`, todas com o mesmo acesso. Conta fora da regra (sem usuário, usuário acima de 60 caracteres, resumo fora do formato BCrypt) ou usuário repetido entre as contas MUST impedir a subida da API, com mensagem que diz a variável e a posição da conta, sem o valor. A senha MUST continuar conferida uma única vez por tentativa, com o resumo da conta do usuário digitado ou com o da conta principal quando o usuário não existe.
  - Nota da spec 024 (04/12/2026): `ADMIN_CONTAS_EXTRAS` só vale para criar as contas iniciais com o banco vazio. Depois disso, as contas são mantidas pela tela `Configuração`, até 50 no total, contando as desativadas (spec 024, FR-002, FR-003 e FR-017). A entrada confere o usuário e a senha com as contas do banco, e a conta desativada é tratada como credencial errada (spec 024, FR-004).
- **FR-030**: A sessão MUST guardar o usuário da conta que entrou, e a entrada e a confirmação MUST devolver esse usuário. Sessões abertas antes dessa regra são atribuídas à conta principal.
  - Nota da spec 024 (04/12/2026): a sessão fica ligada à conta e só vale com a conta ativa. As sessões abertas antes dessa mudança são encerradas pela migração, e não mais atribuídas à conta principal (spec 024, FR-005 e FR-006).
- **FR-028**: Os valores de 8 horas, 5 tentativas e 30 segundos MUST vir da configuração do servidor, com esses valores como padrão, para a confirmação prevista pela HU na fase do back-end não exigir mudança de código.

### Entidades-Chave

- **Administrador**: o único perfil. Tem usuário e o resumo da senha, vindos da configuração do ambiente. Não é gravado em tabela.
  - Nota da spec 024 (04/12/2026): cada conta do administrador é gravada no banco, com usuário único, resumo da senha e situação ativa ou desativada, e nunca é apagada (spec 024, Entidades-Chave).
- **Sessão**: uma entrada do administrador num aparelho. Tem o resumo do identificador, o momento da entrada, o momento em que vence (8 horas depois) e o momento em que foi encerrada por `Sair`, quando houver.
- **Controle de tentativas**: o estado único do bloqueio do login: quantas tentativas erradas seguidas houve e até quando o login fica bloqueado.

## Critérios de Sucesso (obrigatório)

### Resultados Mensuráveis

- **SC-001**: 100% das leituras e escritas do caixa pedidas sem sessão válida são recusadas, sem nenhum dado devolvido nem gravado.
- **SC-002**: Em 100% dos casos testados, a mensagem de credencial recusada é a mesma para usuário errado e para senha errada.
- **SC-003**: O administrador entra no caixa a partir da página inicial em menos de 15 segundos, com a credencial em mãos.
- **SC-004**: Em 100% dos testes, depois de `Sair`, nem reabrir o sistema nem o botão voltar do navegador mostram dado do caixa.
- **SC-005**: Em 100% dos testes, a quinta tentativa errada seguida bloqueia o login por 30 segundos, e a senha correta não entra durante o bloqueio.
- **SC-006**: Nenhum lançamento, dia ou pedido é perdido ou alterado pelo vencimento da sessão, em 100% dos testes.
- **SC-007**: A senha do administrador não aparece em texto aberto em nenhum arquivo dos repositórios do projeto.

## Assumptions

- A página inicial, os três acessos ao login e a regra "sem sessão, a primeira tela é a página inicial" são da HU-012. Esta especificação entrega a confirmação de sessão que a HU-012 usa para decidir a primeira tela; a página inicial e a tela de espera seguem a spec 012 (`PaginaInicialPage` e `TelaEspera`), implementada no primeiro pedido de merge desta.
- As specs 001 a 011 registraram a proteção das rotas e a resposta `401` (`NAO_AUTENTICADO`) como dependência desta história. Esta história a entrega e ajusta os testes delas, conforme o plano.
- As rotas do cardápio da HU-014 e as dos pedidos da HU-015 em diante também ficam protegidas, sem tarefa própria aqui: a proteção vale para todas as rotas do caixa por padrão, e as specs delas só precisam criar os testes com sessão.
- O protótipo (`Login.jsx` e `App.jsx`) já traz o formulário, os textos, o olho da senha, a recusa de campo vazio, a mensagem única de credencial errada, o bloqueio de 5 tentativas por 30 segundos com contagem, a sessão de 8 horas que sobrevive a reabrir e o `Sair` para a página inicial, com testes em `inicio-e-login.spec.js`. Divergências registradas: a credencial é de demonstração e validada no navegador, como o Artigo VII permite para o protótipo, com a credencial de demonstração em `prototipo/src/credencialDemonstracao.js`, que não é segredo (decisão do responsável em 02/12/2026); a sessão e o bloqueio ficam no armazenamento do navegador, por navegador; o vencimento é conferido a cada 30 segundos. A produção segue esta especificação.
- A senha de demonstração do protótipo não é a senha da produção nem da homologação, que são definidas pelo responsável em cada ambiente. Ela fica em `prototipo/src/credencialDemonstracao.js` e não é segredo (decisão do responsável em 02/12/2026).
- Os textos fixos da tela são: `Acesso ao caixa`, `Usuário`, `Senha`, `Entrar`, `Voltar para o início`, `Mostrar senha`, `Ocultar senha`, `Sair`, `Informe o usuário e a senha.`, `Usuário ou senha incorretos.`, `Muitas tentativas erradas. O login está bloqueado por N segundos.` (com `1 segundo` no singular), `Não foi possível entrar. Verifique a conexão e tente de novo.` e `Não foi possível sair. Tente de novo.`. As mensagens do servidor são: `Informe o usuário e a senha.` (devolvida com o prefixo do campo), `Usuário ou senha incorretos.`, `Muitas tentativas erradas. Tente de novo em instantes.` e `Faça o login para continuar.`.
- A hospedagem, ainda não escolhida (Artigo VI), coloca a tela e a API no mesmo site e com conexão segura.
- Recuperação de senha, troca de senha, múltiplos usuários e perfis de permissão estão fora do escopo, conforme a HU.
