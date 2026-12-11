# HU-025 Publicar a produção

## Contexto
O sistema está no ar só na homologação: a tela no Vercel (`bendito-fogao-homolog.vercel.app`) e a API e o banco no plano gratuito do Render, publicados da `dev`. O cliente já usa a homologação no dia a dia e cadastrou nela o cardápio e as vendas reais. O banco gratuito do Render expira em 03/01/2027. A produção, publicada da `main`, ainda não tem hospedagem, e a constituição deixa essa escolha ao responsável do projeto antes da publicação.

O responsável decidiu, em 11/12/2026:
* A produção fica na VPS da Contabo que ele já mantém, a mesma onde roda a produção de outro sistema (FisioClinic), com a API e o banco do Bendito Fogão isolados dele.
* A tela da produção fica no Vercel, no projeto `bendito-fogao`, com o endereço `https://bendito-fogao.vercel.app`.
* A homologação continua no Vercel e no Render, publicada da `dev`.
* A troca dos dados da homologação para a produção acontece num domingo, fora do horário de vendas: no domingo 27/12/2026, com reserva no domingo 03/01/2027. Até a troca, a homologação continua sendo o ambiente do cliente.
* Promover a `dev` para a `main` publica a produção sozinha, sem passo manual.
* A cópia de segurança não usa serviço pago: é feita por roteiro quando pedida, e o cliente guarda a planilha CSV do histórico.

## História
Como responsável pelo Bendito Fogão, quero a produção publicada no endereço `bendito-fogao.vercel.app`, com a API e o banco na minha VPS, e os dados que o cliente já cadastrou levados para lá, para que o cliente use um ambiente estável, com cópia de segurança, separado da homologação.

## Regras de negócio

### Endereço e acesso
* O cliente acessa a produção só por `https://bendito-fogao.vercel.app`. A tela repassa as chamadas da API para a VPS, e o navegador fala sempre com o mesmo endereço, como já acontece na homologação (cookie de sessão `SameSite=Strict`).
* A API da produção tem na VPS um endereço próprio com HTTPS, usado só pela tela. Nenhuma chamada da tela para a API viaja sem criptografia.
* O banco da produção não fica exposto na internet. Só a API da produção o enxerga.

### Separação dos ambientes
* A produção publica da `main` e a homologação da `dev`. Cada ambiente aponta para a sua própria API e o seu próprio banco, e promover a `dev` para a `main` não faz a produção apontar para a homologação, nem o contrário.
* As contas, a marca e os dados de um ambiente não aparecem no outro.

### Convivência com o outro sistema da VPS
* A produção do Bendito Fogão roda isolada da produção do FisioClinic na mesma máquina, sem acesso ao banco, à rede ou aos arquivos dele, e com limite próprio de memória e processador.
* Subir, atualizar ou parar o Bendito Fogão não interrompe o FisioClinic. Antes e depois de cada mudança na VPS, o FisioClinic é conferido no ar.
* O trabalho na VPS segue o fluxo já usado nela pelo responsável (esteira do repositório `Infra_vps`). Os passos que exigem administrador da máquina são feitos pelo responsável.

### Segredos
* Senhas e chaves da produção (banco, resumo da senha das contas iniciais) ficam só na VPS e com o responsável, nunca em repositório, e são diferentes das da homologação.

### Cópia de segurança
* O banco da produção tem cópia de segurança feita por um roteiro sempre que o responsável ou o cliente pedir, cifrada e guardada fora da VPS, sem serviço pago de armazenamento.
* A restauração de uma cópia feita por esse roteiro é testada ao menos uma vez antes da troca, num banco à parte, e de novo depois de cada mudança de infraestrutura.
* O cliente baixa todo mês a planilha CSV do histórico e a guarda como cópia própria.

### Publicação de versões
* Uma versão nova só chega à produção depois de passar pela homologação e ser promovida da `dev` para a `main` por pedido do responsável.
* Cada publicação na produção é conferida pela leitura aberta da marca e pelo commit no ar, sem gravar dados de teste.
* A promoção para a `main` publica a produção sozinha. Se a versão nova não responder, a anterior volta sozinha e o responsável é avisado pela falha da publicação.

### Troca dos dados (domingo)
* A troca é combinada com o cliente com antecedência e feita fora do horário de vendas. Durante a troca ninguém usa a homologação.
* Os dados da homologação (contas, marca, cardápio, pedidos, vendas e dias) são copiados por inteiro para a produção, que antes estava vazia. A cópia só lê a homologação, sem alterar nada nela.
* Depois da cópia, os totais conferidos na produção são iguais aos da homologação: quantidade de contas, itens do cardápio, pedidos e lançamentos, e o total de cada dia.
* As contas e as senhas continuam as mesmas: o cliente entra na produção com os mesmos usuários e senhas que usava.
* Os atalhos do computador do balcão passam a abrir `bendito-fogao.vercel.app`.
* Se a conferência falhar, a troca é desfeita: o cliente continua na homologação, sem perda de dados, e uma nova data é marcada.

### Depois da troca
* A produção é o único ambiente com dados reais. O que acontece com os dados da homologação depois da troca é decidido pelo responsável.

## Critérios de aceite
* Dado que abro `https://bendito-fogao.vercel.app`, quando a página carrega, então vejo a página inicial com a marca e o cadeado de conexão segura.
* Dado que entro na produção com usuário e senha válidos, quando faço o login, então a sessão abre e as chamadas da API vão para a VPS, não para o Render.
* Dado que tento acessar o banco da produção pela internet, quando a conexão é tentada, então ela é recusada.
* Dado que o Bendito Fogão é publicado ou atualizado na VPS, quando a publicação termina, então o FisioClinic continua respondendo normalmente.
* Dado que peço uma cópia de segurança, quando o roteiro termina, então existe uma cópia nova e cifrada do banco da produção fora da VPS.
* Dado que restauro uma cópia de segurança num banco à parte, quando confiro os dados, então eles são iguais aos da produção no momento da cópia.
* Dado que a troca foi feita no domingo, quando comparo a produção com a homologação, então as contas, o cardápio, os pedidos, os lançamentos e os totais de cada dia são iguais.
* Dado que o cliente usa o atalho do balcão depois da troca, quando ele abre o sistema, então entra na produção e imprime o cupom como antes.
* Dado que a `dev` é promovida para a `main`, quando a produção é publicada, então ela continua usando a API e o banco da VPS.

## Fora do escopo desta história
Domínio próprio comprado para o sistema, plano pago do Vercel, mudanças de tela ou de regra de negócio, impressão pelo celular na impressora do balcão (história à parte), monitoramento com alertas e a migração da homologação para fora do Render.
