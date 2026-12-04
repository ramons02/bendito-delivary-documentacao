# HU-013 Login do administrador

## Contexto
O caixa tem dados financeiros e só deve ser usado por quem tem acesso. Nesta versão existe um único perfil, o de administrador.

## História
Como administrador, quero entrar com usuário e senha, para acessar o caixa com segurança e sair quando terminar.

## Regras de negócio
* Existe um único perfil, o de administrador. Não há cadastro de usuários pela tela nem níveis de permissão.
* Pode haver mais de uma conta de administrador, cada uma com o seu usuário e a sua senha, definidas na configuração do ambiente, todas com o mesmo acesso.
* O acesso exige usuário e senha.
* A mensagem de erro não revela se foi o usuário ou a senha que falhou.
* A senha pode ser mostrada ou ocultada durante a digitação.
* A sessão permanece ativa ao fechar e reabrir o sistema, até que o administrador escolha Sair ou até que passem 8 horas.
* Depois de 5 tentativas erradas seguidas, o login fica bloqueado por 30 segundos, com a contagem do tempo restante na tela.
* Esses valores de sessão e bloqueio valem para o protótipo e para a aplicação final, como confirma o Artigo VI da constituição.

## Critérios de aceite
* Dado que estou na tela de login, quando informo usuário e senha corretos e confirmo, então entro no sistema, nas vendas do dia.
* Dado que informei usuário ou senha incorretos, quando confirmo, então vejo "Usuário ou senha incorretos." e não entro.
* Dado que deixei usuário ou senha em branco, quando confirmo, então vejo uma mensagem pedindo o preenchimento.
* Dado que estou no sistema, quando escolho Sair, então a sessão termina e volto para a página inicial.
* Dado que saí do sistema, quando reabro o sistema ou uso o botão voltar do navegador, então não entro nas vendas do dia e preciso fazer o login de novo.
* Dado que errei o acesso 5 vezes seguidas, quando tento entrar de novo, então vejo que o login está bloqueado e por quantos segundos.
* Dado que a sessão passou de 8 horas, quando uso o sistema, então sou levado à página inicial e preciso entrar de novo, sem perder o dia em andamento.
* Dado que estou na tela de login, quando escolho voltar, então retorno à página inicial.

## Fora do escopo desta história
Recuperação de senha, troca de senha, múltiplos usuários e perfis de permissão.

## Nota de mudança
Nota da spec 024 (04/12/2026): as contas do administrador passaram a ficar no banco. As da configuração do ambiente só criam as contas iniciais quando o banco ainda não tem nenhuma conta, e a troca de usuário e de senha e a manutenção das outras contas são feitas na tela `Configuração`, sem níveis de permissão (HU-024, `specs/024-configuracao-do-sistema/`). As regras acima ficam como registro do que foi entregue.
