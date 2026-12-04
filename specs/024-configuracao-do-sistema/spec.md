# Especificação da Funcionalidade: Configuração do sistema

**Identificador da funcionalidade**: `024-configuracao-do-sistema`
**Ramo de trabalho**: `docs/hu-024-spec-configuracao-do-sistema`
**Criada em**: 2026-12-04
**Status**: Pronta para implementação
**Entrada**: História de usuário HU-024, descrição em linguagem natural, e decisões do responsável de 04/12/2026 (emenda 1.5.0 da constituição)
**Fonte**: `docs/HUs/HU-024-configuracao-do-sistema.md`

## Visão geral

Hoje as contas do administrador vêm das variáveis de ambiente do servidor (spec 013, FR-017, FR-029 e FR-030), e a logo, o nome, o lema, os telefones, o Instagram e a cor da marca estão fixos no código da tela. Para trocar uma senha, criar a conta de um funcionário ou tirar o acesso de alguém, o responsável depende do painel da hospedagem; para trocar a marca, de uma nova versão.

Esta funcionalidade entrega a tela `Configuração`, aberta por um botão no topo do sistema, com três seções:

1. **Minha conta**: o administrador logado troca o próprio usuário e a própria senha, sempre com a senha atual.
2. **Contas**: a lista de todas as contas, com usuário, situação e último acesso, e as ações de criar, redefinir a senha, desativar e reativar as outras contas.
3. **Identidade da marca**: logo, nome, lema, até dois WhatsApp, Instagram e a cor principal, escolhida numa lista pronta, com a ação de restaurar o padrão.

As contas passam a ficar no banco. As variáveis de ambiente só criam as contas iniciais quando o banco ainda não tem nenhuma conta (Artigo VI, emenda 1.5.0). A identidade da marca também fica no banco, e a leitura dela é a única rota de dados aberta sem sessão, porque a página inicial e o login a mostram antes da entrada (Artigo VI). Os valores atuais da marca, do Artigo III, são o padrão.

| Parte da HU-024 | Dona | Onde |
|---|---|---|
| Entrar, sair, sessão de 8 horas, bloqueio de 5 tentativas por 30 segundos | HU-013 | `specs/013-login-do-administrador`, FR-002 a FR-028; esta spec muda a origem das contas e acrescenta o encerramento de sessões por conta |
| Página inicial e tela de espera | HU-012 | `specs/012-pagina-inicial`; esta spec troca os textos fixos da marca pelos da identidade salva |
| Cupom do pedido | HU-016 | `specs/016-imprimir-e-reimprimir-pedido`; esta spec troca nome e lema e acrescenta a linha dos WhatsApp da marca |
| Mensagens do WhatsApp | HU-021 | `specs/021-avisar-cliente-pelo-whatsapp`, FR-006 e FR-007; esta spec troca nome e lema |
| Cardápio para enviar | HU-023 | `specs/023-cardapio-para-enviar`; esta spec troca nome e lema |
| Contas no banco, Minha conta, Contas, Identidade da marca, botão `Configuração` | HU-024 (esta) | FR-001 a FR-046 |

## Clarifications

### Session 2026-12-04

Decisões já tomadas pelo responsável em 04/12/2026, registradas na emenda 1.5.0 da constituição e na HU-024, e por isso fora das perguntas abaixo: as contas ficam no banco e as variáveis só criam as iniciais; sempre existe ao menos uma conta ativa; só resumo BCrypt; todo administrador logado mantém a própria conta e as outras, sem níveis de permissão; ninguém desativa a própria conta; contas nunca são apagadas; a marca tem logo PNG, JPEG ou WebP com prévia, nome, lema, até dois WhatsApp, Instagram e cor de uma lista pronta com contraste legível; os valores atuais são o padrão e `Restaurar padrão` volta tudo de uma vez depois de confirmar; a leitura da marca é aberta e a escrita exige sessão.

As perguntas abaixo foram resolvidas no modo automático, sem o responsável, pela opção recomendada. Cada uma está marcada **A confirmar**, com a alternativa descartada, para o responsável confirmar ou trocar.

- Q: Qual o tamanho máximo da logo? → A: 1 MB (1.048.576 bytes da imagem), conferido na tela antes da prévia e no servidor. **A confirmar.** Alternativa descartada: 5 MB, que deixaria a página inicial lenta no celular a cada abertura.
- Q: Quais cores entram na lista pronta? → A: Seis cores, cada uma com um tom principal e um tom escuro: `Laranja chama` (padrão, as cores atuais), `Vermelho tomate`, `Amarelo mostarda`, `Verde erva`, `Azul céu` e `Rosa goiaba`. Todas passam em três contas de contraste: o texto escuro dos botões sobre o tom principal e sobre o tom escuro com ao menos 4,5 para 1, e o tom escuro sobre o fundo creme com ao menos 3 para 1. **A confirmar.** Alternativa descartada: só tons próximos do laranja, que não dariam escolha real.
- Q: Existe limite de contas? → A: Sim, 50 contas no total, contando as desativadas, porque contas não são apagadas. **A confirmar.** Alternativa descartada: sem limite, que deixaria a lista crescer sem controle.
- Q: A senha atual errada em Minha conta conta para o bloqueio do login, e o que acontece durante o bloqueio? → A: Conta como tentativa errada, na mesma contagem do login (a HU já decide isso). A quinta seguida bloqueia o login por 30 segundos e responde como o bloqueio. Durante o bloqueio, trocar o usuário ou a senha em Minha conta é recusado com a mensagem do bloqueio, sem conferir a senha; a sessão em uso continua valendo e as outras ações da configuração seguem disponíveis. **A confirmar.** Alternativa descartada: um contador separado para a configuração, que daria a quem já tem uma sessão roubada mais tentativas de descobrir a senha.
- Q: As mudanças de contas e da marca ficam registradas? → A: Só no log da aplicação, com data e hora e os números das contas envolvidas, sem usuário nem senha, como os registros de entrada e saída da spec 013. **A confirmar.** Alternativa descartada: uma tabela de auditoria com tela de consulta, que é outra funcionalidade.
- Q: Como a tela guarda a identidade da marca? → A: Lê a identidade a cada abertura do sistema, junto com a confirmação da sessão, enquanto a tela de espera aparece, e guarda só na memória da página. Depois de salvar ou restaurar, a tela usa a resposta do servidor na hora. Outras abas e aparelhos veem a mudança na próxima abertura. A imagem da logo é pedida por um endereço com o número da versão, que o navegador pode guardar. **A confirmar.** Alternativa descartada: guardar uma cópia da marca no armazenamento do navegador para pintar a tela antes da leitura, que mostraria a marca antiga depois de uma troca feita em outro aparelho.
- Q: O que a tela mostra se a leitura da marca falhar ao abrir? → A: A marca padrão, sem aviso, e segue normalmente. **A confirmar.** Alternativa descartada: um aviso de falha na página inicial, elemento novo numa tela validada.
- Q: A tela de espera e o ícone da aba do navegador mudam com a logo? → A: Não. A tela de espera aparece antes da leitura da marca e mantém a logo padrão, e o ícone da aba também. O título da aba do navegador passa a ser `<nome da marca> Caixa` depois da leitura. **A confirmar.** Alternativa descartada: esperar a marca antes de mostrar a tela de espera, que deixaria a tela em branco.
- Q: Trocar o usuário para o mesmo que já é o meu é aceito? → A: Não. É recusado com `Informe um usuário diferente do atual.`, como a senha nova que precisa ser diferente da atual. **A confirmar.** Alternativa descartada: aceitar sem mudar nada, que encerraria as outras sessões sem motivo.
- Q: Redefinir senha vale para a própria conta pela lista? → A: Não. A própria conta não tem `Redefinir senha` na lista, e o servidor recusa com `Para trocar a sua senha, use Minha conta.`, porque redefinir não pede a senha atual. **A confirmar.** Alternativa descartada: permitir, o que deixaria trocar a própria senha sem a senha atual.
- Q: Desativar pede confirmação? → A: Sim, uma confirmação curta, porque a pessoa sai do sistema na hora. Reativar não pede. **A confirmar.** Alternativa descartada: desativar direto, que tiraria alguém do sistema por um toque errado.
- Q: O que acontece com as sessões abertas quando esta versão for publicada? → A: As sessões abertas antes dela não têm conta ligada e são encerradas pela migração. Todo administrador entra de novo uma vez. **A confirmar.** Alternativa descartada: ligar cada sessão antiga à conta pelo usuário gravado nela, que exigiria as contas existirem antes da migração do banco.
- Q: O último acesso de cada conta vem de onde? → A: Do início da sessão mais recente aberta pela conta. Uma conta sem sessão mostra `Nunca entrou`. As entradas anteriores a esta versão não contam. **A confirmar.** Alternativa descartada: ligar as sessões antigas pelo usuário gravado nelas, que daria um último acesso errado se o usuário mudar.
- Q: A comanda da cozinha passa a mostrar a marca? → A: Não. A HU cita a comanda entre os lugares da marca, mas a comanda não mostra marca hoje (spec 020: sem marca nem lema), e a regra é mostrar a identidade onde a marca já aparece. **A confirmar.** Alternativa descartada: acrescentar a marca à comanda, elemento novo numa tela validada.
- Q: O cupom mostra quais contatos? → A: Os WhatsApp da marca, numa linha cada, logo acima do lema, como pede o critério da HU. O Instagram não entra no cupom. Sem nenhum WhatsApp, a linha não aparece. **A confirmar.** Alternativa descartada: mostrar também o Instagram, que alonga o cupom impresso.
- Q: Nome e lema podem ficar vazios? E os contatos? → A: Nome (até 40 caracteres) e lema (até 80) são obrigatórios. Os dois WhatsApp e o Instagram são opcionais. **A confirmar.** Alternativa descartada: lema opcional, que obrigaria cada texto (cupom, mensagens, cardápio) a ter um formato sem lema.
- Q: Quais caracteres o usuário aceita? → A: Os mesmos das contas das variáveis na spec 013: qualquer caractere, de 1 a 60 depois de aparar as pontas, guardado em minúsculas; espaços no meio são aceitos, como no login. **A confirmar.** Alternativa descartada: só letras, números, ponto, hífen e sublinhado, que recusaria contas iniciais já aceitas pela spec 013.
- Q: Os campos de senha da configuração têm `Mostrar senha`? → A: Não. Ficam sempre ocultos; a confirmação da senha nova cumpre o papel de evitar erro de digitação. **A confirmar.** Alternativa descartada: o botão de mostrar e ocultar em cada um dos oito campos de senha da tela, que a aumenta sem ganho claro.
- Q: As frases que levam o nome da marca mudam a preposição? → A: Não. `Acesse o caixa do <nome>`, `Acesso exclusivo do administrador do <nome>.`, `Cardápio do <nome>` e as mensagens do WhatsApp (`do <nome>` e `no <nome>`) mantêm a preposição de hoje, só trocam o nome. **A confirmar.** Alternativa descartada: reescrever as frases sem preposição, o que mudaria textos validados.

## Cenários de Uso e Testes (obrigatório)

### História 1: Contas no banco a partir das contas iniciais (Prioridade: P1)

Como responsável, quero que as contas fiquem guardadas no sistema e que as variáveis do servidor só criem as primeiras, para não depender do painel da hospedagem depois da instalação.

**Por que esta prioridade**: sem as contas no banco, nenhuma outra parte da configuração existe. É a mudança que todas as outras usam.

**Teste independente**: subir a API com o banco sem contas e conferir que as contas das variáveis foram criadas; entrar com elas; subir de novo com outras variáveis e conferir que as contas não mudaram; subir sem as variáveis com contas no banco e conferir que a API sobe.

**Critérios de aceite**:

1. **Dado** que o banco não tem nenhuma conta, **quando** o servidor sobe com as variáveis das contas, **então** as contas são criadas ativas, com o usuário aparado e em minúsculas e o resumo da senha da variável.
2. **Dado** que o banco já tem contas, **quando** o servidor sobe com outras variáveis de ambiente, **então** as contas não mudam (critério da HU).
3. **Dado** que o banco já tem contas, **quando** o servidor sobe sem as variáveis das contas, **então** ele sobe normalmente.
4. **Dado** que o banco não tem nenhuma conta, **quando** o servidor sobe sem a conta principal ou com uma conta fora da regra, **então** ele não sobe, como na spec 013.
5. **Dado** que uma conta foi criada pelas variáveis, **quando** entro com ela, **então** acesso o sistema como na spec 013.

**Entrega**: primeiro pedido de merge da API, junto das Histórias 2, 3 e 4, porque a entrada passa a ler as contas do banco e os testes da spec 013 que dependiam das variáveis são ajustados no mesmo pedido.

---

### História 2: Minha conta (Prioridade: P1)

Como administrador logado, quero trocar o meu usuário e a minha senha, para não depender do responsável pela hospedagem.

**Por que esta prioridade**: é a ação mais pedida (trocar a senha) e a que protege a conta.

**Teste independente**: abrir `Configuração`, trocar a senha com a senha atual certa e conferir que continuo no sistema e que a outra sessão da mesma conta terminou; tentar com a senha atual errada e conferir a recusa e a contagem do bloqueio; trocar o usuário para um que já existe e conferir a recusa.

**Critérios de aceite**:

1. **Dado** que estou logado, **quando** toco em `Configuração` no topo, **então** vejo as seções `Minha conta`, `Contas` e `Identidade da marca` (critério da HU).
2. **Dado** que informo a senha atual certa e uma senha nova válida confirmada, **quando** salvo, **então** a senha é trocada, continuo logado e as minhas outras sessões são encerradas (critério da HU).
3. **Dado** que informo a senha atual errada, **quando** salvo, **então** vejo `Senha atual incorreta.` e nada muda (critério da HU).
4. **Dado** que troco o meu usuário para um que já existe, ativo ou desativado, **quando** salvo, **então** vejo `Este usuário já está em uso.` (critério da HU).
5. **Dado** que troco o meu usuário com a senha atual certa, **quando** salvo, **então** o usuário é trocado, continuo logado, as minhas outras sessões são encerradas e a próxima entrada usa o usuário novo.
6. **Dado** que errei a senha atual 5 vezes seguidas, somando login e Minha conta, **quando** a quinta resposta chega, **então** vejo a mensagem do bloqueio e o login fica bloqueado por 30 segundos.
7. **Dado** que a senha nova tem menos de 8 caracteres, é igual à atual ou a confirmação é diferente, **quando** salvo, **então** vejo a mensagem do campo e nada muda.

**Entrega**: primeiro pedido de merge da API (rotas e testes) e primeiro pedido de merge do app (tela e testes).

---

### História 3: Manter as outras contas (Prioridade: P1)

Como administrador logado, quero criar a conta de um funcionário, redefinir a senha dele e tirar e devolver o acesso, sem apagar o registro de quem entrou.

**Por que esta prioridade**: é o motivo da HU: dar e tirar acesso sem mexer no servidor.

**Teste independente**: criar uma conta e entrar com ela em outro navegador; desativá-la e conferir que a sessão dela termina na próxima ação e que ela não entra mais; reativá-la e entrar de novo; redefinir a senha e conferir que a sessão aberta dela termina; conferir que a minha própria conta não tem `Desativar` nem `Redefinir senha`.

**Critérios de aceite**:

1. **Dado** que estou na lista de contas, **quando** olho cada conta, **então** vejo o usuário, a situação (`Ativa` ou `Desativada`) e o último acesso, e nenhuma senha.
2. **Dado** que crio a conta de um funcionário, **quando** ele entra com o usuário e a senha criados, **então** acessa o sistema (critério da HU).
3. **Dado** que desativo a conta de um funcionário logado, **quando** ele faz a próxima ação, **então** a sessão dele termina e ele não consegue entrar de novo (critério da HU).
4. **Dado** que estou na lista de contas, **quando** olho a minha própria conta, **então** não existe a opção de desativá-la (critério da HU).
5. **Dado** que redefino a senha de outra conta, **quando** salvo, **então** a senha dela muda e as sessões abertas dela terminam.
6. **Dado** que reativo uma conta desativada, **quando** a pessoa entra com a senha dela, **então** acessa o sistema.
7. **Dado** que desativei uma conta, **quando** olho a lista, **então** ela continua lá, como `Desativada`.

**Entrega**: primeiro pedido de merge da API e primeiro pedido de merge do app.

---

### História 4: Identidade da marca (Prioridade: P2)

Como administrador logado, quero trocar a logo, o nome, o lema, os contatos e a cor da marca, e voltar ao padrão quando quiser, para o sistema acompanhar a marca sem uma nova versão.

**Por que esta prioridade**: não protege acesso, mas é metade da HU e muda tudo o que é mostrado e impresso.

**Teste independente**: enviar uma logo nova, trocar nome, lema e cor, salvar e abrir a página inicial sem sessão; trocar os WhatsApp e imprimir um cupom; restaurar o padrão e conferir os valores originais.

**Critérios de aceite**:

1. **Dado** que envio uma logo nova e troco o nome, o lema e a cor, **quando** salvo e abro a página inicial sem sessão, **então** vejo a logo, o nome, o lema e a cor novos (critério da HU).
2. **Dado** que troquei os telefones, **quando** imprimo um cupom, **então** ele mostra os telefones novos (critério da HU).
3. **Dado** que restauro o padrão e confirmo, **quando** a tela recarrega, **então** a marca volta à logo, ao nome, ao lema, aos contatos e à cor originais (critério da HU).
4. **Dado** que escolho uma imagem, **quando** ela é PNG, JPEG ou WebP de até 1 MB, **então** vejo a prévia antes de salvar; **quando** não é, vejo a mensagem do campo e a logo atual continua.
5. **Dado** que troquei a identidade, **quando** abro um pedido já registrado ou um dia do histórico, **então** os dados gravados não mudaram; o cupom reimpresso sai com a identidade atual.
6. **Dado** que estou no login, sem sessão, **quando** a tela aparece, **então** vejo a logo, o lema e o nome salvos.
7. **Dado** que não tenho sessão, **quando** tento alterar a identidade direto no servidor, **então** sou recusado com `Faça o login para continuar.` e nada muda.

**Entrega**: segundo pedido de merge da API e segundo pedido de merge do app.

---

### Casos de Borda

- Dois administradores desativam um ao outro ao mesmo tempo: o servidor faz uma de cada vez; a segunda encontra o próprio autor já desativado e é recusada com `401` `Faça o login para continuar.`, e sempre sobra ao menos uma conta ativa. Provado no teste de concorrência da API.
- Duas contas criadas ao mesmo tempo com o mesmo usuário: uma é criada e a outra recebe `Este usuário já está em uso.`.
- Conta desativada tenta entrar com a senha certa: recebe `Usuário ou senha incorretos.`, a mesma mensagem da credencial errada, e a tentativa conta para o bloqueio, para não revelar que a conta existe.
- Conta desativada com sessão aberta: a sessão é encerrada na desativação, e o servidor também recusa qualquer sessão de conta desativada, mesmo que alguma tenha ficado aberta.
- Conta desativada pode ter a senha redefinida; ao ser reativada, entra com a senha nova.
- Desativar uma conta já desativada ou reativar uma já ativa (tela desatualizada em outra aba): aceito sem mudar nada, e a lista é relida.
- Ação sobre uma conta inexistente ou com número fora do formato: `Conta não encontrada.`.
- Usuário novo com maiúsculas ou espaços nas pontas (`  Ana `): guardado como `ana`; `ANA` e `ana` são o mesmo usuário.
- Usuário com mais de 60 caracteres depois de aparado: recusado. Senha com mais de 72 bytes (72 letras sem acento): recusada com `A senha é longa demais.`.
- Senha nova com espaços: aceita como digitada, sem aparar, como no login.
- Minha conta com a sessão vencida no meio do preenchimento: o pedido recebe `401` e a tela vai à página inicial (spec 013, FR-012).
- Trocar o próprio usuário enquanto outra aba do mesmo navegador está aberta: a outra aba usa a mesma sessão e continua no sistema.
- Logo com extensão `.png` mas conteúdo de outro tipo: recusada pelo conteúdo, não pelo nome do arquivo.
- Logo de exatamente 1 MB: aceita. Um byte a mais: recusada.
- WhatsApp só no segundo campo: aceito; os lugares que mostram contatos listam só os preenchidos, na ordem dos campos.
- Instagram digitado com `@` na frente: o `@` é retirado antes de validar e guardar.
- Restaurar o padrão com a identidade já no padrão: aceito, sem mudança visível.
- Salvar a identidade sem trocar a logo: a logo atual continua.
- Leitura da marca sem sessão durante o bloqueio do login: responde normalmente; o bloqueio vale só para conferir senhas.
- Cupom impresso antes da troca e reimpresso depois: o reimpresso sai com a identidade nova; nenhum pedido gravado muda.
- Limite de 50 contas atingido: `Criar conta` é recusado com `O limite de 50 contas foi atingido.`.
- Publicação desta versão com sessões abertas: as sessões abertas antes dela são encerradas pela migração e cada administrador entra de novo.

## Requisitos (obrigatório)

### Requisitos Funcionais

**Contas no banco e contas iniciais**

- **FR-001**: As contas do administrador MUST ficar no banco, cada uma com usuário único (aparado, em minúsculas, de 1 a 60 caracteres), resumo BCrypt da senha e situação `Ativa` ou `Desativada`. Todas têm o mesmo acesso, sem níveis de permissão. Contas MUST NOT ser apagadas.
- **FR-002**: Na subida, antes de aceitar pedidos, IF o banco não tem nenhuma conta, THEN o servidor MUST criar ativas a conta principal (`ADMIN_USUARIO` e `ADMIN_SENHA_HASH`) e as adicionais de `ADMIN_CONTAS_EXTRAS`, com as regras de validação da spec 013 (FR-017 e FR-029); com a principal ausente ou qualquer conta fora da regra, o servidor MUST NOT subir, com a mensagem que diz a variável e a posição, sem o valor.
- **FR-003**: IF o banco já tem ao menos uma conta, THEN o servidor MUST ignorar as variáveis das contas, sem validá-las e sem alterar nenhuma conta, e MUST subir mesmo sem elas.
- **FR-004**: A entrada (spec 013) MUST conferir o usuário e a senha com as contas do banco. Conta desativada MUST ser tratada como credencial errada: mesma mensagem `Usuário ou senha incorretos.`, mesma contagem do bloqueio e o BCrypt chamado uma única vez, como na conta inexistente, para o tempo não revelar a situação.
- **FR-005**: A sessão MUST ficar ligada à conta que entrou. A sessão só vale com a conta ativa. A confirmação e a entrada MUST devolver o usuário atual da conta.
- **FR-006**: As sessões abertas antes desta versão, sem conta ligada, MUST ser encerradas pela migração do banco, com o momento do encerramento gravado.

**Acesso à configuração**

- **FR-007**: O topo do sistema MUST ter o botão `Configuração`, depois de `Histórico` e antes de `Sair`, que abre a tela `Configuração` no lugar do conteúdo das abas, com as seções `Minha conta`, `Contas` e `Identidade da marca`, nessa ordem. O botão fica marcado como atual enquanto a tela está aberta. Tocar numa aba volta ao conteúdo dela.
- **FR-008**: Toda leitura e escrita de contas e toda escrita da marca MUST exigir sessão válida, recusada sem ela com `401` `Faça o login para continuar.` antes de qualquer outra verificação (spec 013, FR-010). Um `401` em qualquer pedido da configuração MUST levar a tela à página inicial (spec 013, FR-012).

**Minha conta**

- **FR-009**: A seção `Minha conta` MUST mostrar `Usuário atual: <usuário>` e dois formulários: `Trocar usuário` (`Usuário novo`, `Senha atual`, `Salvar usuário`) e `Trocar senha` (`Senha atual`, `Senha nova`, `Confirmar senha nova`, `Salvar senha`). Os campos de senha ficam sempre ocultos, sem `Mostrar senha`.
- **FR-010**: Trocar o próprio usuário MUST conferir, nesta ordem: usuário novo vazio depois de aparar (`Informe o usuário.`), usuário novo com mais de 60 caracteres depois de aparar (`O usuário pode ter no máximo 60 caracteres.`), senha atual vazia (`Informe a senha atual.`), bloqueio do login (FR-013), senha atual (`Senha atual incorreta.`, FR-012), usuário novo igual ao atual (`Informe um usuário diferente do atual.`) e usuário de outra conta, ativa ou desativada (`Este usuário já está em uso.`). O usuário é comparado e guardado aparado e em minúsculas.
- **FR-011**: Trocar a própria senha MUST conferir, nesta ordem: senha atual vazia (`Informe a senha atual.`), senha nova vazia (`Informe a senha.`), senha nova com menos de 8 caracteres (`A senha precisa ter ao menos 8 caracteres.`), senha nova com mais de 72 bytes (`A senha é longa demais.`), confirmação diferente da senha nova (`A confirmação precisa ser igual à senha.`), bloqueio do login (FR-013), senha atual (`Senha atual incorreta.`, FR-012) e senha nova igual à atual (`A senha nova precisa ser diferente da atual.`). As senhas não são aparadas.
- **FR-012**: Senha atual errada MUST ser recusada com `Senha atual incorreta.` no campo `Senha atual` e MUST contar como tentativa errada na mesma contagem do login (spec 013, FR-018 e FR-019). A quinta seguida MUST iniciar o bloqueio de 30 segundos e responder como o bloqueio. Senha atual certa MUST zerar a contagem, como a entrada certa. A recusa MUST NOT encerrar a sessão em uso.
- **FR-013**: Durante o bloqueio do login, trocar o usuário ou a senha MUST ser recusado com a mensagem do bloqueio e os segundos que faltam, sem conferir a senha atual, sem contar tentativa e sem estender o bloqueio. A tela MUST mostrar `Muitas tentativas erradas. O login está bloqueado por N segundos.` (com `1 segundo` no singular) com os segundos da resposta, sem contagem regressiva, e o botão continua disponível.
- **FR-014**: Depois de trocar o próprio usuário ou a própria senha, o servidor MUST encerrar as outras sessões abertas da conta e MUST manter a sessão em uso. A tela MUST mostrar `Usuário alterado. As outras sessões desta conta foram encerradas.` ou `Senha alterada. As outras sessões desta conta foram encerradas.`, limpar os campos do formulário e, na troca de usuário, mostrar o usuário novo em `Usuário atual`.

**Contas**

- **FR-015**: A seção `Contas` MUST listar todas as contas, ativas e desativadas, em ordem alfabética do usuário, com as colunas `Usuário`, `Situação` (`Ativa` ou `Desativada`), `Último acesso` (`dd/mm/aaaa às hh:mm` no fuso do restaurante, ou `Nunca entrou`) e `Ações`. A conta logada MUST ter a marca `Você` ao lado do usuário. Nenhuma senha nem resumo MUST aparecer na tela nem na resposta.
- **FR-016**: O último acesso MUST ser o início da sessão mais recente aberta pela conta.
- **FR-017**: O formulário `Nova conta` MUST pedir `Usuário`, `Senha inicial` e `Confirmar senha` e o botão `Criar conta`, e MUST conferir, nesta ordem: usuário vazio, usuário com mais de 60 caracteres, senha vazia, senha com menos de 8 caracteres, senha com mais de 72 bytes, confirmação diferente, usuário de outra conta (`Este usuário já está em uso.`) e limite de 50 contas (`O limite de 50 contas foi atingido.`), com as mensagens do FR-010 e do FR-011. A conta MUST nascer ativa e entrar na lista. A tela MUST mostrar `Conta criada.` e limpar os campos.
- **FR-018**: Cada outra conta MUST ter `Redefinir senha` e, conforme a situação, `Desativar` ou `Reativar`. A conta logada MUST NOT ter nenhuma dessas ações na lista.
- **FR-019**: `Redefinir senha` MUST abrir, abaixo da lista, o formulário `Redefinir a senha de <usuário>` com `Senha nova`, `Confirmar senha nova`, `Salvar senha` e `Cancelar`, com as regras de senha do FR-011 (vazia, mínimo, máximo, confirmação), sem senha atual. Ao salvar, o servidor MUST trocar o resumo e encerrar todas as sessões abertas dessa conta, e a tela MUST mostrar `Senha redefinida. As sessões abertas dessa conta foram encerradas.` e fechar o formulário.
- **FR-020**: `Desativar` MUST pedir confirmação com `Desativar a conta <usuário>? Ela sai do sistema na hora e não entra mais até ser reativada.` e os botões `Desativar` e `Cancelar`. Confirmada, o servidor MUST marcar a conta como desativada e encerrar na hora todas as sessões abertas dela; a tela MUST mostrar `Conta desativada.` e reler a lista.
- **FR-021**: `Reativar` MUST marcar a conta como ativa, sem confirmação. A tela MUST mostrar `Conta reativada.` e reler a lista. A conta reativada entra com a senha que tiver no momento.
- **FR-022**: O servidor MUST recusar desativar a própria conta com `Você não pode desativar a sua própria conta.` e redefinir a própria senha pela lista com `Para trocar a sua senha, use Minha conta.`, sem mudar nada. Sempre MUST existir ao menos uma conta ativa: as ações de conta MUST ser feitas uma de cada vez, e a ação cujo autor estiver desativado no momento em que é feita MUST ser recusada com `401` `Faça o login para continuar.`.
- **FR-023**: Desativar uma conta já desativada e reativar uma já ativa MUST ser aceitos sem mudar nada. Ação sobre conta inexistente ou com número que não seja só dígitos dentro do alcance MUST ser recusada com `Conta não encontrada.`.
- **FR-024**: Só um formulário ou confirmação da seção `Contas` MUST ficar aberto por vez: abrir outro fecha o anterior sem salvar. Ao abrir, o foco vai ao primeiro campo do formulário ou ao botão `Cancelar` da confirmação; ao fechar por `Cancelar`, o foco volta ao botão que abriu; depois de uma ação concluída, o foco vai ao aviso de sucesso.

**Identidade da marca**

- **FR-025**: A identidade da marca MUST ter: logo (imagem própria ou a padrão), nome (obrigatório, até 40 caracteres depois de aparar), lema (obrigatório, até 80 caracteres depois de aparar), até dois WhatsApp opcionais (DDD e 10 ou 11 números, guardados só com dígitos, a regra do telefone do pedido do Artigo VIII), Instagram opcional (até 30 letras, números, pontos e sublinhados, sem o `@`, guardado em minúsculas) e cor principal de uma lista pronta.
- **FR-026**: Os valores padrão MUST ser os do Artigo III: logo `logo.jpeg`, nome `Bendito Fogão`, lema `Feito no dia, feito com amor!`, WhatsApp `62994007655` e `62993239352`, Instagram `benditofogaocaseiro2026` e cor `Laranja chama`.
- **FR-027**: A lista de cores MUST ter exatamente seis cores, cada uma com um tom principal e um tom escuro: `Laranja chama` (`#f58a1f` e `#d86c0c`, padrão), `Vermelho tomate` (`#f47a5f` e `#df4a30`), `Amarelo mostarda` (`#f2b232` e `#a17717`), `Verde erva` (`#5cc066` e `#22922e`), `Azul céu` (`#5aaee6` e `#1d84cd`) e `Rosa goiaba` (`#f2839f` e `#e0466c`). Cada cor MUST ter contraste de ao menos 4,5 para 1 do texto escuro dos botões (`#1a0e05`) sobre os dois tons, e de ao menos 3 para 1 do tom escuro sobre o fundo creme (`#fbf3e6`).
- **FR-028**: A cor escolhida MUST trocar só a cor de ação principal (os dois tons do laranja de hoje) em todas as telas. O tema claro, o vermelho, o dourado, o marrom do texto, as fontes e o formato dos botões e cartões MUST NOT mudar.
- **FR-029**: A seção `Identidade da marca` MUST mostrar a logo atual, o botão `Escolher imagem`, os campos `Nome da marca`, `Lema`, `WhatsApp 1 (opcional)`, `WhatsApp 2 (opcional)` e `Instagram (opcional)`, o grupo `Cor principal` com as seis cores (nome e amostra de cada uma, a atual marcada) e os botões `Salvar identidade` e `Restaurar padrão`, preenchidos com a identidade salva.
- **FR-030**: Ao escolher uma imagem, a tela MUST conferir o tipo pelo conteúdo (PNG, JPEG ou WebP: `Envie uma imagem PNG, JPEG ou WebP.`) e o tamanho (até 1 MB: `A imagem pode ter no máximo 1 MB.`). Aceita, MUST mostrar a prévia no lugar da logo atual, ainda sem salvar. Recusada, MUST mostrar a mensagem e manter a logo atual.
- **FR-031**: `Salvar identidade` MUST enviar todos os campos e, se houver, a imagem escolhida. O servidor MUST conferir, nesta ordem: nome, lema, WhatsApp 1, WhatsApp 2, Instagram, cor e logo (tipo pelo conteúdo, depois tamanho), com as mensagens fixas `Informe o nome da marca.`, `O nome da marca pode ter no máximo 40 caracteres.`, `Informe o lema.`, `O lema pode ter no máximo 80 caracteres.`, `Informe o WhatsApp com DDD, 10 ou 11 números.`, `Use só letras, números, ponto e sublinhado, até 30 caracteres.`, `Escolha uma cor da lista.`, `Envie uma imagem PNG, JPEG ou WebP.` e `A imagem pode ter no máximo 1 MB.`. Sem imagem nova, a logo atual MUST continuar. Gravado, a tela MUST mostrar `Identidade salva.` e passar a usar a identidade nova em todas as telas na hora.
- **FR-032**: `Restaurar padrão` MUST pedir confirmação com `Restaurar a identidade padrão? A logo, o nome, o lema, os contatos e a cor voltam aos originais.` e os botões `Restaurar` e `Cancelar`. Confirmada, o servidor MUST voltar todos os campos ao padrão do FR-026 de uma vez, e a tela MUST recarregar o formulário com o padrão, mostrar `Identidade padrão restaurada.` e usar o padrão em todas as telas.
- **FR-033**: A leitura da identidade (nome, lema, WhatsApp, Instagram, cor e a versão da logo) e a imagem da logo MUST ser abertas sem sessão. Toda escrita da identidade MUST exigir sessão (FR-008).
- **FR-034**: A tela MUST ler a identidade a cada abertura do sistema, ao mesmo tempo que a confirmação da sessão e com o mesmo prazo de 10 segundos da spec 012, e só sair da tela de espera quando as duas terminarem. IF a leitura da identidade falhar ou passar do prazo, THEN a tela MUST usar a identidade padrão, sem aviso.
- **FR-035**: A identidade salva MUST aparecer em todo lugar onde a marca aparece hoje: na página inicial (topo, apresentação, `Acesse o caixa do <nome>`, rodapé e contatos), no login (logo, lema e `Acesso exclusivo do administrador do <nome>.`), no topo do sistema (logo e nome), no cupom do pedido (nome e lema), nas mensagens do WhatsApp (nome e lema), no cardápio para enviar (`Cardápio do <nome>` e lema) e no título da aba do navegador (`<nome> Caixa`). O texto alternativo da logo MUST ser `<nome> Marmitaria Delivery`.
- **FR-036**: Os contatos da página inicial MUST listar, na ordem, cada WhatsApp preenchido como `WhatsApp DD NNNNN-NNNN` (11 números) ou `WhatsApp DD NNNN-NNNN` (10 números) e o Instagram como `@<instagram>`. Sem nenhum contato, a lista não aparece.
- **FR-037**: O cupom do pedido MUST mostrar, logo acima do lema, uma linha para cada WhatsApp preenchido, no formato do FR-036. Sem WhatsApp, nenhuma linha aparece. O Instagram não entra no cupom.
- **FR-038**: A tela de espera e o ícone da aba do navegador MUST continuar com a logo padrão. A comanda da cozinha continua sem marca (spec 020).
- **FR-039**: Trocar ou restaurar a identidade MUST NOT alterar pedidos, vendas, cupons nem dias já gravados; só muda o que é mostrado e impresso dali em diante.

**Comportamento comum de tela**

- **FR-040**: Cada formulário da configuração MUST conferir na tela, antes de enviar, as mesmas regras de campo do servidor, com as mesmas mensagens, abaixo do campo, e levar o foco ao primeiro campo recusado. As recusas que só o servidor conhece (`Senha atual incorreta.`, `Este usuário já está em uso.`, `Informe um usuário diferente do atual.`, `A senha nova precisa ser diferente da atual.`) MUST aparecer abaixo do campo do prefixo da resposta.
- **FR-041**: Enquanto um envio está em andamento, o botão dele MUST ficar indisponível e novos toques MUST ser ignorados. Ao terminar, com sucesso ou falha, o botão volta a ficar disponível antes de o foco ser movido.
- **FR-042**: IF um envio não chegar ao servidor ou receber erro inesperado, THEN a tela MUST mostrar `Não foi possível salvar. Verifique a conexão e tente de novo.` no formulário, manter o que foi digitado e não mudar nada na tela.
- **FR-043**: Os avisos de sucesso MUST ser anunciados a leitor de tela e MUST sumir quando qualquer campo da mesma seção for editado, quando outro formulário da seção for aberto ou quando a tela `Configuração` for fechada.
- **FR-044**: IF a leitura da lista de contas falhar, THEN a seção MUST mostrar `Não foi possível carregar as contas.` com `Tentar de novo`; enquanto carrega, `Carregando as contas.`. As seções `Minha conta` e `Identidade da marca` não dependem dessa leitura.
- **FR-045**: O servidor MUST registrar no log da aplicação, com data e hora, cada conta criada a partir das variáveis, criada, desativada, reativada, com senha redefinida, com usuário trocado ou com senha trocada, e cada identidade salva ou restaurada, com os números das contas envolvidas e MUST NOT registrar usuário, senha, resumo nem a imagem.
- **FR-046**: O protótipo MUST ganhar a tela `Configuração` com as três seções, as contas e a identidade guardadas no armazenamento do navegador, e a identidade aplicada nos mesmos lugares do FR-035 e do FR-037, com teste Playwright (Artigos VII, IX e XI).

### Entidades-Chave

- **Conta do administrador**: usuário único, resumo da senha, situação (ativa ou desativada) e momento da criação. Nunca é apagada.
- **Sessão**: a da spec 013, agora ligada a uma conta. Vale só enquanto a conta estiver ativa.
- **Controle de tentativas**: o da spec 013, agora também alimentado pela senha atual de Minha conta.
- **Identidade da marca**: registro único com nome, lema, até dois WhatsApp, Instagram, código da cor, logo própria (imagem e tipo) ou nenhuma, e a versão da logo, que muda a cada troca.

## Critérios de Sucesso (obrigatório)

### Resultados Mensuráveis

- **SC-001**: O responsável cria a conta de um funcionário, e o funcionário entra no sistema, em menos de 1 minuto, sem acessar o servidor.
- **SC-002**: Em 100% dos testes, uma conta desativada perde o acesso na primeira ação seguinte e não entra de novo até ser reativada.
- **SC-003**: Em 100% dos testes, a troca da própria senha ou do próprio usuário encerra as outras sessões da conta e mantém a sessão em uso.
- **SC-004**: Em 100% dos testes, nenhuma senha nem resumo aparece em tela, resposta ou log.
- **SC-005**: Em 100% dos testes, sempre existe ao menos uma conta ativa, inclusive com duas desativações ao mesmo tempo.
- **SC-006**: A identidade salva aparece em todos os lugares listados no FR-035 e no FR-037 na primeira abertura seguinte do sistema, em 100% dos testes.
- **SC-007**: Em 100% dos testes, restaurar o padrão devolve os sete valores do FR-026 de uma vez.
- **SC-008**: Nenhum pedido, venda ou dia gravado muda por troca de identidade, em 100% dos testes.
- **SC-009**: As seis cores da lista passam nas três contas de contraste do FR-027.

## Assumptions

- A sessão, o cookie, o bloqueio, a confirmação e o `Sair` são da spec 013 e não mudam além do que esta spec diz: a origem das contas, a ligação da sessão à conta, o encerramento de sessões por conta e a senha atual de Minha conta na contagem do bloqueio. Quando esta spec for implementada, a spec 013 e a HU-013 ganham nota apontando a mudança da origem das contas, como prevê a emenda 1.5.0.
- O Artigo VI emendado já prevê a leitura aberta da identidade e a escrita com sessão; esta spec só aplica.
- O protótipo validado não tem a tela de configuração; ela é desenhada nesta spec com os textos acima e entra no protótipo pela tarefa de alinhamento, que passa pela validação do responsável como as demais (Artigo V). No protótipo, as contas ficam no armazenamento do navegador com a senha como digitada, porque a credencial do protótipo é de demonstração (Artigo VII); o encerramento de sessões em outros aparelhos não existe no protótipo.
- O cupom e a página inicial hoje repetem os valores do Artigo III em constantes da tela; eles passam a vir da identidade, com os mesmos valores como padrão, e os testes existentes que conferem esses textos continuam valendo com a identidade padrão.
- A hospedagem guarda a imagem da logo no banco, como as demais informações; o tamanho máximo de 1 MB mantém o banco pequeno.
- Fora do escopo, conforme a HU: níveis de permissão, recuperação de senha por e-mail ou WhatsApp, apagar contas, cor livre fora da lista, troca de fontes e do tema claro, e outras configurações de operação.
