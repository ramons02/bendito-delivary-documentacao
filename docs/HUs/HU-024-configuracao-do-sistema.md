# HU-024 Configuração do sistema

## Contexto
Hoje as contas do administrador vêm das variáveis de ambiente do servidor. Para trocar uma senha, criar a conta de um funcionário ou tirar o acesso de alguém, o responsável depende de mexer no painel da hospedagem. A logo, o nome, o lema, os telefones e o Instagram da marca estão fixos no sistema, e qualquer troca pede uma nova versão.

## História
Como administrador logado, quero uma tela de configuração do sistema para manter as contas de acesso e a identidade da marca, sem depender de mexer no servidor.

## Regras de negócio

### Acesso à configuração
* A configuração abre por um botão no topo do sistema e só existe com sessão.
* Todas as contas têm o mesmo perfil de administrador e o mesmo acesso à configuração.

### Minha conta
* Trocar o próprio usuário exige a senha atual. O usuário novo segue as mesmas regras do login (sem diferença entre maiúsculas e minúsculas, sem espaços nas pontas) e não pode repetir o de outra conta, ativa ou desativada.
* Trocar a própria senha exige a senha atual, a senha nova e a confirmação. A senha nova tem ao menos 8 caracteres, é diferente da atual e a confirmação precisa ser igual.
* Depois de trocar a própria senha ou o próprio usuário, as outras sessões dessa conta são encerradas e a sessão em uso continua.
* Senha atual errada recebe a mensagem genérica de senha incorreta e conta como tentativa errada do bloqueio do login.

### Outras contas
* A lista mostra cada conta com o usuário, a situação (ativa ou desativada) e o último acesso. Nenhuma senha aparece.
* Criar conta pede o usuário e a senha inicial, com as mesmas regras acima. A conta nasce ativa.
* Redefinir a senha de outra conta pede a senha nova e a confirmação, e encerra as sessões abertas dessa conta.
* Desativar outra conta encerra as sessões dela na hora, e ela não entra mais até ser reativada. A conta continua na lista.
* Ninguém desativa a própria conta pela lista. Sempre existe ao menos uma conta ativa.
* Contas não são apagadas, só desativadas, para manter o registro de quem entrou.

### Contas iniciais
* As variáveis de ambiente do servidor só criam as contas iniciais quando o banco ainda não tem nenhuma conta. Depois disso, mudar as variáveis não altera as contas.

### Identidade da marca
* É possível trocar a logo (imagem PNG, JPEG ou WebP, com prévia antes de salvar), o nome da marca, o lema, até dois telefones de WhatsApp e o Instagram.
* A cor principal é escolhida numa lista de cores prontas, todas com contraste legível sobre o fundo creme e com o texto. O tema claro, as fontes e o formato dos botões e cartões não mudam.
* Os valores atuais da marca são o padrão. Restaurar o padrão volta a logo, o nome, o lema, os contatos e a cor de uma vez, depois de confirmar.
* A identidade salva aparece em todo lugar onde a marca aparece hoje: página inicial, login, topo do sistema, cupom do pedido, comanda, mensagens do WhatsApp e cardápio para enviar.
* A página inicial e o login mostram a identidade da marca antes da entrada. Alterar a identidade exige sessão.
* Trocar a identidade não altera pedidos, cupons nem dias já registrados nos dados; só muda o que é mostrado e impresso dali em diante.

## Critérios de aceite
* Dado que estou logado, quando toco em Configuração no topo, então vejo as seções Minha conta, Contas e Identidade da marca.
* Dado que informo a senha atual certa e uma senha nova válida confirmada, quando salvo, então a senha é trocada, continuo logado e as minhas outras sessões são encerradas.
* Dado que informo a senha atual errada, quando salvo, então vejo que a senha está incorreta e nada muda.
* Dado que troco o meu usuário para um que já existe, quando salvo, então vejo que o usuário já está em uso.
* Dado que crio a conta de um funcionário, quando ele entra com o usuário e a senha criados, então acessa o sistema.
* Dado que desativo a conta de um funcionário logado, quando ele faz a próxima ação, então a sessão dele termina e ele não consegue entrar de novo.
* Dado que estou na lista de contas, quando olho a minha própria conta, então não existe a opção de desativá-la.
* Dado que envio uma logo nova e troco o nome, o lema e a cor, quando salvo e abro a página inicial sem sessão, então vejo a logo, o nome, o lema e a cor novos.
* Dado que troquei os telefones, quando imprimo um cupom, então ele mostra os telefones novos.
* Dado que restauro o padrão e confirmo, quando a tela recarrega, então a marca volta à logo, ao nome, ao lema, aos contatos e à cor originais.
* Dado que o banco já tem contas, quando o servidor sobe com outras variáveis de ambiente, então as contas não mudam.

## Fora do escopo desta história
Níveis de permissão diferentes entre contas, recuperação de senha por e-mail ou WhatsApp, apagar contas, cor livre fora da lista pronta, troca de fontes e do tema claro, e outras configurações de operação, como canais de venda e formas de pagamento.
