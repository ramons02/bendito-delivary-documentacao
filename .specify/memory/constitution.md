# Constituição do Projeto Bendito Fogão

<!--
Relatório de impacto da sincronização
Mudança de versão: 1.6.0 para 1.7.0 (MINOR)
Emenda 1.7.0: decisões do responsável de 11/12/2026, depois da emenda 1.6.0. A cópia de segurança
  da produção deixa de ser automática e diária fora da VPS, porque o responsável não quer serviço
  pago de armazenamento: passa a ser manual, por roteiro, sempre que o responsável ou o cliente
  pedir, cifrada e guardada fora da VPS, com a restauração testada antes de a produção receber dados
  reais e depois de cada mudança de infraestrutura. O cliente guarda a exportação CSV do histórico
  como cópia própria. E a publicação na produção passa a ser automática a cada promoção para a main:
  a promoção, feita só pelo responsável (Artigo X), é o ato de publicar. A tela da produção passa
  ao projeto bendito-fogao do Vercel (https://bendito-fogao.vercel.app); o bendito-fogao-caixa sai
  do plano. Classificação MINOR, e não
  MAJOR, porque nenhum artigo é retirado nem redefinido por inteiro: dois itens da hospedagem do
  Artigo VI mudam de forma material, e o restante do artigo segue igual. Artigos alterados: VI
  (cópia de segurança, publicação na produção e projeto da tela). Artefatos dependentes: HU-025 (seção Cópia de
  segurança e o critério de aceite da cópia diária), spec 025 (cópia sob demanda, publicação
  automática), ambos atualizados na mesma entrega. Modelos do SpecKit sem mudança necessária.

Histórico da versão 1.6.0
Mudança de versão: 1.5.0 para 1.6.0 (MINOR)
Emenda 1.6.0: a hospedagem foi decidida pelo responsável em 11/12/2026. A homologação continua no
  Vercel e no Render, publicada da dev. A produção, publicada da main, fica com a tela no Vercel, no
  projeto bendito-fogao-caixa, e com a API e o banco na VPS Contabo do responsável, isolados do outro
  sistema que roda nela. A tela repassa /api para a API do seu ambiente, mantendo o mesmo domínio, e o
  salto até a VPS também usa HTTPS. O banco não fica exposto na internet, tem cópia de segurança diária
  cifrada fora da VPS com restauração testada, e os segredos da produção são diferentes dos da
  homologação. Monitoramento com alertas e domínio próprio ficam fora desta versão. Artigos alterados:
  VI (hospedagem e requisitos não funcionais de produção) e XIII (papel do repositório de infra e a
  VPS administrada por outro repositório). Artefatos dependentes: HU-025, já na dev, sem mudança
  necessária; spec 025, na entrega seguinte; README e variáveis do bendito-delivary-infra, atualizados
  pela implementação da spec 025. Modelos do SpecKit sem mudança necessária.

Histórico da versão 1.5.0
Mudança de versão: 1.4.0 para 1.5.0 (MINOR)
Emenda 1.5.0: entra no escopo a configuração do sistema, pedida pelo responsável em 04/12/2026. As
  contas do administrador passam a ficar no banco: as variáveis de ambiente só criam as contas iniciais
  quando o banco ainda não tem nenhuma. Dentro do sistema, o administrador troca o próprio usuário e a
  própria senha e cria, desativa, reativa e redefine a senha das outras contas, todas com o mesmo
  perfil, ainda sem níveis de permissão. A leitura da identidade da marca passa a ser a única rota de
  dados aberta sem sessão, porque a página inicial e o login a mostram. A parametrização permite trocar a logo, o nome da marca, o
  lema, os contatos e a cor principal; os valores atuais da marca são o padrão. Artigos alterados: II
  (escopo), III (identidade visual), VI (autenticação), VII (protótipo) e VIII (acesso). Artefatos
  dependentes: HU-024 e spec 024, na entrega seguinte. Spec 013 e HU-013 continuam válidas como estão
  até a spec 024 ser implementada, quando ganham nota apontando a mudança da origem das contas. Modelos
  do SpecKit sem mudança necessária.

Histórico da versão 1.4.0
Mudança de versão: 1.3.1 para 1.4.0 (MINOR)
Emenda 1.4.0: o Artigo VI deixa de prever um único administrador e passa a aceitar mais de uma conta
  de administrador, todas com o mesmo perfil e definidas por variável de ambiente, a pedido do
  responsável em 04/12/2026 para a homologação. Continua sem cadastro de usuários e sem níveis de
  permissão (Artigo VIII sem mudança). Artefatos dependentes conferidos: HU-013, spec 013 (spec, plan,
  data-model, research, contrato e tarefas) e variáveis da infra, ajustados na mesma entrega. Planos
  antigos das specs 001 a 006 citam o administrador único como contexto histórico e ficam como estão.
  Modelos do SpecKit sem mudança necessária.

Histórico da versão 1.3.1
Mudança de versão: 1.3.0 para 1.3.1 (PATCH)
Emenda 1.3.1: o Artigo VIII deixa de dizer que a sessão de oito horas e o bloqueio de 30 segundos após
  cinco tentativas "serão confirmados na fase do back-end", porque o Artigo VI já os confirmou na emenda
  1.3.0. Só correção de texto, sem regra nova. Artefatos dependentes conferidos: HU-013, que repetia a
  mesma frase e foi ajustada na mesma entrega. Spec 013 e protótipo sem mudança necessária. Modelos do
  SpecKit sem mudança necessária.

Histórico da versão 1.3.0
Mudança de versão: 1.2.0 para 1.3.0 (MINOR)
Emenda 1.3.0: o Artigo VI passa a registrar a forma de autenticação decidida pelo responsável em
  02/12/2026 na spec 013 (sessão no servidor com cookie protegido, credencial única do administrador em
  variável de ambiente guardada como resumo BCrypt, bloqueio após cinco tentativas erradas, sessão de oito
  horas, tela e API no mesmo domínio). A hospedagem continua a decidir. O Artigo VII passa a dizer que a
  credencial do protótipo é de demonstração e não é segredo, decisão do responsável em 02/12/2026, sem
  contradizer a regra de segredos do Artigo XIII. Artefatos dependentes conferidos: spec 013 (spec, plan,
  research), que já descreve as duas decisões, e README do protótipo. Modelos do SpecKit sem mudança
  necessária.

Histórico da versão 1.2.0
Mudança de versão: 1.1.0 para 1.2.0 (MINOR)
Emenda 1.2.0: acrescenta ao Artigo VIII as regras do pagamento em dinheiro (valor recebido, troco e
  efeito na gaveta), que a HU-004 e a HU-015 já aplicavam. Motivo: regra geral de negócio precisa estar
  na constituição (Artigo IX). Artefatos dependentes conferidos: HU-004, HU-015, HU-016, spec 003 e
  spec 004, que já descrevem o mesmo comportamento. Modelos do SpecKit sem mudança necessária.

Histórico da versão 1.1.0
Mudança de versão: 1.0.0 para 1.1.0 (MINOR)
Emenda 1.1.0: adiciona o Artigo XIII Repositórios, com o papel de cada um dos quatro repositórios.
  Nenhum artigo existente foi alterado. Modelos do SpecKit sem mudança necessária.

Histórico da versão 1.0.0 (sem versão anterior, vinda do CONSTITUICAO.md sem numeração)
Princípios modificados:
  Artigo VI Tecnologia: passa a fixar Java 25 e Spring Boot 4.1 e a citar a skill java-arquitetura
  Artigo X Versionamento: reescrito como Versionamento e entrega (ramos dev e main, merge só pelo
    responsável, nenhum rastro de IA, tags semânticas e CHANGELOG)
Seções adicionadas: Artigo XI Testes, Artigo XII Arquitetura e qualidade do código Java, Governança
Seções removidas: nenhuma
Modelos:
  .specify/templates/plan-template.md atualizado (gates da verificação de conformidade)
  .specify/templates/tasks-template.md atualizado (testes obrigatórios, sem "opcional")
  .specify/templates/spec-template.md sem mudança necessária
  .specify/templates/checklist-template.md sem mudança necessária
Pendências: CHANGELOG.md e a primeira tag v0.1.0 ainda não existem
-->

Sistema de controle de caixa para a marmitaria delivery Bendito Fogão. Este documento reúne as regras que valem para todo o trabalho: histórias de usuário, protótipo e, mais adiante, o código de produção.

## Princípios fundamentais

### Artigo I. Propósito

Uma aplicação web leve e direta para o controle financeiro operacional diário de um restaurante delivery. Acompanha entradas, saídas, troco e o fechamento do caixa ao final do dia, sem a complexidade de um ERP.

### Artigo II. Escopo

Dentro do escopo:

* Vendas do dia sem abertura de caixa: o dia está sempre em andamento e já aceita lançamentos, porque a operação é manual e corrida.
* Fechamento do caixa do dia, ao final, com conferência cega e cálculo de quebra de caixa.
* Controle de entradas: vendas do dia, canal de venda, forma de pagamento e calculadora de troco.
* Cardápio de itens com nome e preço, mantido pelo próprio responsável.
* Emissão de pedidos: montar o pedido com os itens do cardápio e o nome do cliente, registrar a venda no caixa e imprimir o cupom do pedido e a comanda da cozinha. Os pedidos entram sempre pelo atendente, vindos do WhatsApp, do telefone ou do balcão. Os canais de venda são WhatsApp/Balcão, Telefone, iFood, App Próprio e Rappi/Outros.
* WhatsApp sem custo: telefone opcional no pedido, mensagens prontas por etapa abertas por link `wa.me`, comanda e cardápio em texto para copiar. O envio é sempre feito pelo atendente, no aplicativo do WhatsApp.
* Controle de saídas: pagamento de motoboys, compras emergenciais e sangrias, com a origem do recurso.
* Painel de resumo do dia em tempo real, com entradas, despesas, sangrias e resultado.
* Relação dos itens vendidos no dia e resultado por período no histórico.
* Listagem cronológica das movimentações, com estorno em caso de erro.
* Página inicial de apresentação e login com um único perfil, o de administrador.
* Configuração do sistema, dentro do sistema e só com sessão: as contas do administrador (trocar o próprio usuário e a própria senha, criar, desativar, reativar e redefinir a senha de outras contas) e a parametrização da marca (logo, nome, lema, contatos e cor principal). Entrou no escopo em 04/12/2026, por decisão do responsável.
* Histórico de dias encerrados, consulta detalhada e exportação em CSV ou impressão.

Fora do escopo desta versão:

* Estoque, fichas técnicas e baixa de ingredientes.
* Mesas e telas de cozinha. O pedido impresso não substitui um sistema de produção da cozinha.
* Documentos fiscais (NFC-e, SAT, NF-e).
* Integração automática com plataformas externas, como importação de pedidos do iFood, e qualquer API paga do WhatsApp (WhatsApp Business API, serviços não oficiais). Os links `wa.me` não são integração e não têm custo.
* Contas a pagar de longo prazo e folha de pagamento.

A emissão de pedidos e o cardápio entraram no escopo em 30/11/2026, por decisão do responsável do projeto, depois de um pedido do cliente. No mesmo dia entrou o uso do WhatsApp sem custo, nos limites descritos acima. Estoque, custo por item, lucro por item, pedido feito pelo próprio cliente, entrega com endereço e taxa, desconto e pagamento dividido seguem fora até nova decisão.

Qualquer pedido fora desta lista é um achado a ser levado ao responsável pelo projeto. Não vira funcionalidade sem a decisão dele.

### Artigo III. Identidade visual

O protótipo segue a identidade da logo da marca, que está em `prototipo/public/logo.jpeg`.

* Tema claro em todas as telas: fundo creme com degradê suave, cartões brancos arredondados e botões em formato de pílula, no estilo de uma página de delivery. Não se copia a marca nem a paleta de nenhuma outra empresa.
* Laranja de chama como cor de ação principal, vermelho da faixa para chamadas e para o botão de fechar caixa, dourado para destaques, marrom escuro da logo para texto e rodapé.
* A logo aparece com cantos arredondados e sombra suave, no topo e nas telas de apresentação e de login.
* Fonte manuscrita grossa para o nome da marca e para títulos de seção de destaque, fonte sem serifa legível para o restante.
* Tom de comunicação caseiro e direto. Lema da marca: "Feito no dia, feito com amor!".
* A logo, o nome da marca, o lema, os contatos e a cor principal podem ser trocados na configuração do sistema. Os valores deste artigo são o padrão, usados enquanto nada for trocado e quando a configuração for restaurada. A cor escolhida precisa manter contraste legível com o texto e com o fundo creme; o tema claro, as fontes e o formato dos componentes não mudam.

### Artigo IV. Regras de redação

Valem para documentos, textos do protótipo, mensagens de commit e qualquer entrega.

* Sem emojis, em nenhum lugar.
* Sem travessões. Não usar o travessão longo nem o curto, nem hífen solto como separador de frase. Reescrever a frase com vírgula, ponto ou dois pontos.
* Sem assinatura, créditos ou menção ao Claude ou a qualquer ferramenta de IA em documentos, protótipo e commits.
* O protótipo não cita histórias de usuário. Nenhum código de HU aparece em tela, rótulo, texto de ajuda ou nome visível. A rastreabilidade fica nos documentos, não na interface.
* Português do Brasil, com acentuação correta.

### Artigo V. Histórias de usuário

* Cada história de usuário é um arquivo próprio em `docs/HUs/`, nomeado `HU-NNN-nome-curto.md`.
* As histórias podem ser escritas em lote, mas cada uma é validada separadamente pelo responsável do projeto antes de virar implementação. O estado de validação de cada uma fica em `docs/RASTREABILIDADE.md`.
* Formato: contexto, a história no padrão "Como, quero, para", regras de negócio, critérios de aceite em Dado, Quando, Então e fora do escopo da história.
* A história descreve comportamento, não tecnologia.

### Artigo VI. Tecnologia

A aplicação final usa:

* Back-end em Java 25 com Spring Boot 4.1.
* Front-end em React.
* Banco de dados PostgreSQL.

A arquitetura do back-end segue a skill `java-arquitetura`, o padrão modular `core/` mais `business/`, descrito no Artigo XII. A autenticação foi decidida pelo responsável em 02/12/2026 e está detalhada na spec 013:

* Um único perfil, o de administrador, com uma ou mais contas, todas com o mesmo acesso. As contas ficam no banco. As variáveis de ambiente (a conta principal e, se houver, até dez contas adicionais) só criam as contas iniciais quando o banco ainda não tem nenhuma conta; depois disso, as contas se mantêm pela configuração do sistema. A senha de cada conta é guardada só como resumo BCrypt, nunca em texto aberto. Sempre existe ao menos uma conta ativa. Decisões do responsável em 04/12/2026.
* Sessão guardada no servidor e identificada por um cookie `HttpOnly`, `Secure` e `SameSite=Strict`. O banco guarda só o resumo do código da sessão. A sessão vale oito horas a partir da entrada e não se renova com o uso.
* Toda rota da API exige sessão, exceto as da própria sessão e a leitura da identidade da marca (logo, nome, lema, contatos e cor principal), que a página inicial e o login mostram antes da entrada. A falta de sessão é recusada antes de qualquer outra verificação. Alterar a identidade da marca exige sessão.
* Depois de cinco tentativas erradas seguidas, o login fica bloqueado por 30 segundos para o sistema todo.
* A tela e a API ficam no mesmo domínio.

A hospedagem foi decidida pelo responsável em 11/12/2026:

* Homologação, publicada da `dev`: a tela no Vercel e a API e o banco no Render.
* Produção, publicada da `main`: a tela no Vercel, no projeto `bendito-fogao` (`https://bendito-fogao.vercel.app`), e a API e o banco PostgreSQL na VPS Contabo mantida pelo responsável. Na VPS, a produção do Bendito Fogão fica isolada do outro sistema que roda nela: sem acesso ao banco, à rede nem aos arquivos dele, e com limite próprio de memória e processador.
* A tela de cada ambiente repassa as chamadas `/api` para a API do mesmo ambiente, e o navegador fala só com o endereço da tela, o que mantém a condição de mesmo domínio acima. O salto da tela até a API da VPS também usa HTTPS. Promover a `dev` para a `main` não muda a API para a qual cada ambiente aponta.
* O banco da produção não fica exposto na internet: só a API da produção o alcança.
* O banco da produção tem cópia de segurança manual, feita por roteiro sempre que o responsável ou o cliente pedir, cifrada e guardada fora da VPS, sem serviço pago de armazenamento. A restauração de uma cópia feita por esse roteiro é testada num banco à parte antes de a produção receber dados reais e depois de cada mudança de infraestrutura. O cliente guarda a exportação CSV do histórico como cópia própria.
* Senhas e chaves da produção são diferentes das da homologação e ficam só no servidor e com o responsável, nunca em repositório (Artigo XIII).
* Os passos que exigem administrador da VPS, as contas dos provedores (Vercel, cofre de senhas e segredos do GitHub) e as cópias de segurança são feitos pelo responsável. A publicação na produção é automática a cada promoção para a `main`: a promoção, que só o responsável faz (Artigo X), é o ato de publicar, e a esteira só executa, com volta automática à versão anterior se a nova não responder.

Acessibilidade e desempenho seguem as regras de tela dos Artigos III e VII. Monitoramento com alertas, domínio próprio e plano pago de hospedagem ficam fora desta versão, até nova decisão do responsável. As histórias de usuário descrevem comportamento e não dependem dessas escolhas.

### Artigo VII. Protótipo

* Navegável, em React com Vite, e representa o front-end da aplicação final.
* Estado com `useState` e `useReducer` do próprio React. Sem bibliotecas de estado global.
* Como o protótipo ainda não tem back-end Java nem banco, os dados ficam no `localStorage` do navegador para sobreviver ao fechamento da aba. Isso vale só para o protótipo e será trocado por chamadas à API Java com PostgreSQL.
* Aplicação de página única com apresentação, login e o sistema, que tem quatro abas: vendas do dia, pedidos, cardápio e histórico, e a configuração do sistema, aberta pelo topo. Responsiva, pensada para uso rápido no balcão em computador, tablet e celular. O conteúdo usa a largura disponível, sem faixas vazias nas laterais em monitores largos. Alvos de toque grandes e campos de valor com teclado numérico.
* No protótipo, a credencial do administrador é fixa, de demonstração, e validada no próprio navegador. Ela não é segredo, porque o protótipo não guarda dados reais, e por isso pode ficar no repositório (decisão do responsável em 02/12/2026). Ela nunca é usada na aplicação final, onde a autenticação é feita no back-end, como descreve o Artigo VI.
* O cardápio e os pedidos do protótipo também ficam no armazenamento do navegador, inclusive o telefone opcional do cliente. O cardápio vem com itens de exemplo, com preços fictícios, para o responsável ajustar.
* O protótipo traz alguns dias encerrados de exemplo, para que o histórico possa ser explorado desde a primeira abertura.

### Artigo VIII. Regras de negócio financeiras

* Dinheiro em gaveta é a soma das vendas em dinheiro, menos as saídas cuja origem é a gaveta.
* No fechamento, o valor esperado em gaveta é o dinheiro em gaveta mais o troco que já estava na gaveta antes das vendas, informado de forma opcional na hora do fechamento. Se não for informado, vale zero.
* Na venda paga em dinheiro, o valor recebido do cliente não pode ser menor que o valor da venda. O troco é o valor recebido menos o valor da venda, é guardado com a venda e não entra em nenhum total. No dinheiro em gaveta entra só o valor da venda.
* Recebimentos digitais somam as vendas em PIX, cartão de crédito, cartão de débito, voucher e pago online.
* Total de entradas é a soma de todas as vendas.
* Despesas são todas as saídas que não são sangria: pagamento de motoboy, compra de insumos, compra emergencial e outras despesas.
* Sangria é retirada de dinheiro da gaveta. Ela não é despesa e não entra no cálculo do resultado, mas continua reduzindo o dinheiro em gaveta.
* Resultado é o total de entradas menos as despesas. É o que o sistema chama de lucro do dia e do período, sem considerar o custo de cada item.
* Total de sangrias é a soma das sangrias.
* Um pedido é montado com itens ativos do cardápio e exige o nome do cliente e ao menos um item. O total é a soma de preço por quantidade de cada item.
* O preço de cada item é gravado no pedido no momento do registro. Mudar o preço do cardápio depois não altera pedidos já emitidos.
* Ao registrar o pedido, o sistema lança automaticamente no dia uma venda com o valor total, o canal e a forma de pagamento escolhidos, e a descrição com o número do pedido e o nome do cliente.
* O número do pedido é sequencial dentro do dia e recomeça em 1 a cada novo dia.
* Cancelar um pedido é estornar a venda ligada a ele, e vale o mesmo comportamento do estorno. Estornar a venda pela listagem de movimentações também cancela o pedido.
* Item do cardápio não é excluído. Ele é inativado, deixa de aparecer na montagem de pedidos e continua nos pedidos antigos.
* A relação de itens vendidos de um dia soma, por item, a quantidade e o valor dos pedidos não cancelados. Vendas lançadas sem pedido não têm itens.
* O telefone do pedido é opcional. Quando informado, deve ter DDD e 10 ou 11 números, e é guardado só com dígitos. O link do WhatsApp usa o código do Brasil (55) antes do número.
* As mensagens do WhatsApp são texto montado a partir do pedido, sem preço de item além do que o cupom já mostra, e sem alterar o pedido nem o caixa. Pedido cancelado não oferece mensagem.
* O texto do cardápio lista só itens ativos, com nome e preço.
* A comanda da cozinha mostra o número do pedido, a hora, o cliente, o canal, os itens e a observação, sem preços nem forma de pagamento.
* Movimentação estornada não entra em nenhum total, mas permanece visível na listagem e no histórico, marcada como estornada, para fins de auditoria.
* A quebra de caixa é o valor contado menos o valor esperado em gaveta. Positiva é sobra, negativa é falta, zero é batimento exato.
* A conferência no fechamento é cega: o valor esperado só aparece depois que o valor contado é informado.
* Sangria sempre sai da gaveta.
* Não há abertura de caixa. Há sempre um dia em andamento. Ao encerrar o caixa do dia, ele vai para o histórico e um novo dia começa vazio.
* Dia encerrado não pode ser alterado.
* O dia em andamento vale até o fechamento, mesmo que passe da meia-noite. Se ele começou em uma data anterior à de hoje, o sistema avisa para fechar o caixa. O histórico e o filtro por período usam a data de início do dia.
* Não é possível fechar o caixa de um dia sem movimentações.
* Se o dinheiro em gaveta ficar negativo, o painel destaca o problema e pede para conferir os lançamentos. O lançamento não é bloqueado.
* O estorno registra a data e a hora em que foi feito, e isso aparece na listagem, no detalhe e nas exportações.
* A sessão do administrador expira em 8 horas e, depois de 5 tentativas de acesso erradas, o login fica bloqueado por 30 segundos. Esses valores valem para o protótipo e para a aplicação final, como confirma o Artigo VI.
* O acesso ao sistema exige login. Existe um único perfil, o de administrador. As contas são mantidas pelos próprios administradores na configuração do sistema, todas com o mesmo acesso, sem níveis de permissão nesta versão.

### Artigo IX. Alinhamento dos artefatos

Toda mudança combinada deve aparecer, de forma coerente, na constituição, quando for regra geral, na história de usuário correspondente e no protótipo. Se um deles muda, os outros são revistos na mesma entrega.

### Artigo X. Versionamento e entrega

#### Ramos

* `main` é a produção.
* `dev` é a homologação.
* Todo trabalho nasce em um ramo próprio, criado a partir de `dev`, com nome curto em português ou inglês técnico, como `feature/telefone-do-pedido` ou `fix/total-do-pedido`.
* Nenhuma alteração entra em `dev` nem em `main` por commit direto. Toda mudança chega por pull request ou merge request.
* O responsável do projeto é quem faz o merge, sempre. Quem desenvolve abre o pedido, não o aprova nem o mescla.
* O caminho é `ramo de trabalho`, depois `dev` para homologar, depois `main` para publicar em produção, também por pedido de merge e feito pelo responsável.

#### Commits e pedidos de merge

* Mensagens curtas, em português, no imperativo ou no passado, sem emoji, sem travessão.
* Nenhum rastro de inteligência artificial em commits, descrições de pedido de merge, nomes de ramo, tags, comentários de código ou documentos. Isso inclui linhas de coautoria, textos como "gerado por" e menções a ferramentas ou assistentes.
* Cada pedido de merge descreve o que mudou e por quê, e lista os testes que o cobrem.
* Um pedido de merge só está pronto quando o código, os testes do Artigo XI e a documentação afetada estão no mesmo pedido e a esteira de testes passa.
* Commit e push só quando o responsável pedir.

#### Versões e tags

* O software é versionado no padrão semântico `vMAJOR.MINOR.PATCH`. Começa em `v0.1.0`.
* PATCH para correção, MINOR para funcionalidade nova compatível, MAJOR para mudança que quebra compatibilidade.
* A tag é criada sobre `main`, depois do merge de produção, e marca o que foi publicado. Cada tag tem uma entrada em `CHANGELOG.md`, escrita em português, com o que entrou, o que foi corrigido e o que mudou.
* A cada entrega que o responsável decidir publicar, propõe-se a próxima versão. A tag só é criada a pedido dele.

### Artigo XI. Testes

Toda construção ou alteração, seja funcionalidade nova, ajuste ou correção, entra com testes no mesmo pedido de merge. Sem os testes, o pedido não está pronto.

* **Unitários.** No back-end, JUnit 5 com Mockito, sem banco e sem Spring, para validação e serviços, como a skill `java-arquitetura` define. No front-end, testes de funções e componentes com Vitest.
* **Regressão.** Toda correção de defeito traz um teste que falha antes da correção e passa depois. Esse teste fica na suíte de regressão e roda a cada mudança, para o defeito não voltar.
* **Ponta a ponta de API.** A API é exercitada de fora, com banco PostgreSQL real, cobrindo o fluxo completo de cada módulo, do pedido HTTP até o banco. É o teste de integração entre as partes do sistema, em Java com Testcontainers, ou com um PostgreSQL local real quando o Docker não estiver disponível.
* **Tela com Playwright.** Cada fluxo de usuário afetado pela mudança tem um teste de tela em Playwright, em computador e em largura de celular.
* Os testes ficam no repositório, junto do código, e rodam em esteira a cada pedido de merge. Verificações feitas à mão ou em arquivos fora do repositório não substituem a suíte.
* Mudança que não altera comportamento, como texto de documento, dispensa teste novo, mas não pode quebrar os existentes.

Disposição transitória: as verificações automáticas do protótipo atual foram feitas fora do repositório. A primeira tarefa sob este artigo é trazê-las para dentro dele como testes Playwright, antes de seguir com funcionalidades novas.

### Artigo XII. Arquitetura e qualidade do código Java

* O back-end segue a skill `java-arquitetura`: pacotes `core/` com as abstrações genéricas e `business/` com um módulo por entidade, cada módulo com Controller, DTO, Model, Mapper, Repository, Service e Validation, e as interfaces `I{Modulo}`.
* O `core/` é copiado do modelo da skill e não é reescrito por módulo. Um módulo novo só escreve o que é específico do seu domínio.
* Acesso a dados com `JdbcTemplate` e SQL explícito, sem Spring Data JPA, a menos que o responsável decida trocar.
* Exclusão lógica por padrão. Não há `DELETE` físico sem decisão do responsável.
* Validação centralizada em classes de validação, e erros tratados em um único ponto, no `GlobalExceptionHandler`.
* Princípios SOLID como regra de revisão:
  * Responsabilidade única: cada classe tem um motivo para mudar. Controller recebe e responde, Service orquestra e aplica regra, Repository acessa dados, Validation valida.
  * Aberto e fechado: comportamento novo entra por extensão das classes genéricas, sem alterar o `core/` por causa de um módulo.
  * Substituição de Liskov: as implementações respeitam o contrato das interfaces e das classes base que estendem.
  * Segregação de interfaces: interfaces pequenas e específicas, sem métodos que o cliente não usa.
  * Inversão de dependência: classes dependem de interfaces, injetadas por construtor, e nunca de implementações concretas criadas com `new`.
* Migrations do banco versionadas e revisadas no pedido de merge, e nenhuma alteração manual de esquema em homologação ou produção.
* No front-end, as regras de interface do protótipo continuam valendo: tema do Artigo III, redação do Artigo IV e a responsividade do Artigo VII.

### Artigo XIII. Repositórios

O projeto é dividido em quatro repositórios, todos na conta `ramons02` do GitHub.

| Repositório | Papel |
|---|---|
| `bendito-delivary-documentacao` | Documentação: constituição, histórias de usuário, rastreabilidade, escopo e, por enquanto, o protótipo navegável. |
| `bendito-delivary-api` | Back-end em Java 25 com Spring Boot 4.1, na arquitetura do Artigo XII. |
| `bendito-delivary-app` | Front-end em React. |
| `bendito-delivary-infra` | Variáveis de ambiente e configuração de cada ambiente, inclusive os arquivos de implantação da produção na VPS (composição dos serviços, cópia de segurança e roteiros). |

* A constituição vive só no repositório de documentação. Os outros três a citam e não mantêm cópia, para não existirem duas versões da mesma regra.
* Todos os repositórios seguem o Artigo X: ramos `main` e `dev`, trabalho em ramo próprio e pull request mesclado só pelo responsável. Um repositório recém-criado e vazio recebe seu primeiro envio direto na `main`, apenas para existir um ramo base, e a partir daí tudo segue por pull request.
* O protótipo permanece no repositório de documentação até o front-end de produção existir no repositório do app.
* O repositório de infra guarda os nomes das variáveis de ambiente e um modelo de cada ambiente, `dev` para a homologação e `main` para a produção. Valores secretos, como senhas e chaves, não são gravados em texto aberto em nenhum repositório.
* As histórias de usuário e a rastreabilidade ficam no repositório de documentação e valem para os demais.
* A VPS da produção é compartilhada com outro sistema e administrada pelo repositório de infraestrutura dele, `Infra_vps`, fora desta conta e com constituição própria. O que é só do Bendito Fogão na VPS nasce do `bendito-delivary-infra`. O que é comum à máquina (proxy de entrada, usuário de publicação, rede e firewall) muda só pelo fluxo daquele repositório e pelas mãos do responsável.

## Governança

* Esta constituição prevalece sobre qualquer outro documento do projeto. O arquivo `escopo do projeto` é a origem do cliente e cede onde divergir daqui.
* Emendas entram por pedido de merge em ramo próprio, com o motivo da mudança e a atualização dos artefatos dependentes, como manda o Artigo IX. Só o responsável do projeto aprova e mescla.
* A constituição tem versão própria, no padrão semântico. MAJOR para remoção ou redefinição incompatível de um artigo, MINOR para artigo novo ou orientação materialmente ampliada, PATCH para esclarecimento e correção de texto. Essa versão é independente das tags do software, descritas no Artigo X.
* Todo pedido de merge confere a conformidade com os Artigos IV, X, XI, XII e XIII. Complexidade fora do padrão precisa de justificativa escrita no próprio pedido.
* Orientação para o dia a dia: `docs/RASTREABILIDADE.md` liga cada história ao protótipo, e a skill `java-arquitetura` guia o back-end.

**Versão**: 1.7.0 | **Ratificada**: 2026-11-30 | **Última emenda**: 2026-12-11
