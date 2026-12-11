# Especificação da Funcionalidade: Publicar a produção

**Identificador da funcionalidade**: `025-publicar-a-producao`
**Ramo de trabalho**: `docs/hu-025-publicar-a-producao-spec`
**Criada em**: 2026-12-11
**Status**: Pronta para implementação
**Entrada**: História de usuário HU-025, descrição em linguagem natural, e decisões do responsável de 11/12/2026 (emenda 1.6.0 da constituição)
**Fonte**: `docs/HUs/HU-025-publicar-a-producao.md`

## Visão geral

Hoje o sistema está no ar só na homologação, publicada da `dev`: a tela no Vercel (`bendito-fogao-homolog.vercel.app`) e a API e o banco no plano gratuito do Render. O cliente usa a homologação no dia a dia e já cadastrou nela o cardápio, as contas e as vendas reais. O banco gratuito do Render expira em 03/01/2027.

Esta funcionalidade publica a produção, da `main`, e leva para ela os dados do cliente:

1. **Tela** no Vercel, no projeto `bendito-fogao-caixa`, em `https://bendito-fogao-caixa.vercel.app`.
2. **API e banco** na VPS Contabo do responsável, a mesma que hospeda a produção do FisioClinic, isolados dele.
3. **Cópia de segurança** diária do banco, cifrada e fora da VPS, com restauração testada.
4. **Troca dos dados** da homologação para a produção num domingo, fora do horário de vendas, com conferência e plano de volta.

Não há mudança de tela nem de regra de negócio. O trabalho é de configuração e de operação: arquivos nos repositórios `bendito-delivary-app`, `bendito-delivary-api` e `bendito-delivary-infra`, feitos pelo agente, e passos de administrador da VPS, de contas de provedores e da janela de domingo, feitos pelo responsável (Artigo VI, emenda 1.6.0). Na VPS, o trabalho segue a esteira do repositório `Infra_vps`, que a administra e tem constituição própria (Artigo XIII).

| Parte da HU-025 | Onde |
|---|---|
| Endereço e acesso | FR-001 a FR-005 |
| Separação dos ambientes | FR-006 a FR-009 |
| Convivência com o outro sistema da VPS | FR-010 a FR-013 |
| Publicação de versões | FR-014 a FR-017 |
| Cópia de segurança | FR-018 a FR-021 |
| Troca dos dados (domingo) | FR-022 a FR-031 |
| Depois da troca | FR-032 e FR-033 |

## Clarifications

### Session 2026-12-11

Decisões já tomadas pelo responsável em 11/12/2026, registradas na emenda 1.6.0 da constituição e na HU-025, e por isso fora das perguntas abaixo: tela da produção no Vercel, projeto `bendito-fogao-caixa`; API e banco na VPS Contabo, isolados do FisioClinic; homologação continua no Vercel e no Render, da `dev`; troca num domingo, fora do horário de vendas; banco sem exposição na internet; cópia diária fora da VPS com restauração testada; segredos da produção diferentes dos da homologação; passos de administrador feitos pelo responsável.

As perguntas abaixo foram resolvidas no modo automático, sem o responsável, pela opção recomendada. Cada uma está marcada **A confirmar**, com a alternativa descartada, para o responsável confirmar ou trocar.

- Q: Qual o endereço interno da API da produção na VPS? → A: Um subdomínio do domínio que a VPS já usa, `bendito-api.optisw.com`, com registro A próprio na Hostinger e um bloco próprio no Caddy, posto antes do curinga das clínicas do FisioClinic, para o nome nunca cair no roteamento de clínica. O certificado curinga que o Caddy já tem cobre o nome, sem emissão nova. **A confirmar.** Alternativa descartada: `<IP da VPS>.sslip.io`, que não mexe no domínio do outro sistema, mas depende de um serviço de nomes gratuito de terceiros, exige certificado próprio, mostra o IP no endereço e muda se o IP da VPS mudar. Nas duas opções o Caddy ganha um bloco novo, mudança feita pela esteira do `Infra_vps`.
- Q: A homologação volta a ser ambiente de teste depois da troca? → A: Sim. Depois de 7 dias de produção estável, o responsável apaga os dados reais da homologação e ela volta a receber só dados de teste. Até lá, a homologação fica congelada: ninguém grava nela, nem testes. **A confirmar.** Alternativa descartada: manter a homologação congelada com os dados reais até o banco gratuito do Render expirar em 03/01/2027, que guarda uma segunda cópia de dados reais num ambiente que não tem cópia de segurança.
- Q: A produção do Bendito Fogão na VPS exige emenda na constituição do `Infra_vps`? → A: Sim. A constituição do `Infra_vps` (v3.7) foi escrita para um único sistema: o escopo (§1), os repositórios (§3), os dois ambientes (§4.1), os nomes reservados (§4.2), a chave de publicação por ambiente (§6.1), as pastas do cofre (§6.2), o multi-inquilino (§5), a autenticação por JWT (§6.5), os testes (§8) e o fluxo de Git no GitLab.com (§9) não preveem outro sistema. A emenda e a spec de lá são feitas pela esteira do `Infra_vps`, por decisão do responsável; esta spec não edita nada naquele repositório. **A confirmar.** Alternativa descartada: hospedar o Bendito Fogão sem emenda, como carga de fora, que deixaria a VPS fora das regras que o próprio `Infra_vps` diz serem inegociáveis.
- Q: O plano gratuito (Hobby) do Vercel serve para uso comercial? → A: Os termos do Vercel limitam o plano Hobby a uso pessoal e não comercial. O responsável conhece a limitação e aceita o risco nesta versão; o plano pago está fora do escopo da HU. **A confirmar** (risco aceito pelo responsável). Alternativa descartada: servir a tela da produção também pela VPS, que muda a decisão registrada na HU e na emenda 1.6.0.
- Q: Quantas cópias de segurança ficam guardadas e de quanto em quanto tempo a restauração é testada? → A: As 7 cópias diárias mais recentes. A restauração é testada antes da troca e repetida uma vez por mês, num banco à parte. **A confirmar.** Alternativa descartada: 7 diárias mais 4 semanais, como no FisioClinic, que guarda um mês de histórico mas dobra o que o armazenamento gratuito precisa manter.
- Q: Onde é construída a imagem da API da produção? → A: No GitHub Actions do `bendito-delivary-api`, a cada envio para a `main` depois dos testes verdes, publicada no registro de contêineres do GitHub (`ghcr.io/ramons02/bendito-delivary-api`) com visibilidade pública, porque o repositório já é público; a VPS baixa a imagem pelo resumo (`sha256`), sem senha. **A confirmar.** Alternativa descartada: construir a imagem na própria VPS a partir do código, que roda código de construção na máquina da produção do FisioClinic.
- Q: A API da produção recusa chamadas que não venham da tela do Vercel? → A: Não. O endereço interno fica aberto na internet com HTTPS, como qualquer site, e todas as regras da API continuam valendo: sessão obrigatória, bloqueio de login e origem única no `CORS_ORIGENS`. Filtrar por endereço de origem não é possível porque o Vercel não tem endereço de saída fixo no plano gratuito. **A confirmar.** Alternativa descartada: um segredo compartilhado acrescentado pela tela em cada chamada, que o repasse do `vercel.json` não permite sem código novo no Vercel.

## Cenários de Uso e Testes (obrigatório)

### História 1: Produção no ar no endereço do Vercel, com API e banco na VPS (Prioridade: P1)

Como responsável, quero a tela da produção em `bendito-fogao-caixa.vercel.app`, falando com a API e o banco na minha VPS, para que o cliente tenha um ambiente estável e separado da homologação.

**Por que esta prioridade**: sem a produção no ar, nenhuma outra parte existe.

**Teste independente**: abrir o endereço, entrar com a conta inicial da produção, que só existe no banco da VPS, e conferir que a sessão abre; tentar o banco da VPS pela internet e ver a recusa.

**Critérios de aceite**:

1. **Dado** que abro `https://bendito-fogao-caixa.vercel.app`, **quando** a página carrega, **então** vejo a página inicial com a marca e o cadeado de conexão segura (critério da HU).
2. **Dado** que entro na produção com usuário e senha válidos, **quando** faço o login, **então** a sessão abre e as chamadas da API vão para a VPS, não para o Render (critério da HU).
3. **Dado** que tento acessar o banco da produção pela internet, **quando** a conexão é tentada, **então** ela é recusada (critério da HU).
4. **Dado** que chamo o endereço interno da API por `http`, **quando** a resposta chega, **então** é um redirecionamento para `https`, sem dado nenhum.

**Entrega**: pedidos de merge do app (repasse por ambiente) e da infra (composição na VPS), e os passos do responsável até a primeira publicação.

---

### História 2: Convivência com o FisioClinic na mesma VPS (Prioridade: P1)

Como responsável, quero que subir, atualizar ou parar o Bendito Fogão não afete o FisioClinic, para manter os dois clientes no ar.

**Por que esta prioridade**: a VPS já tem a produção de outro sistema em uso real.

**Teste independente**: conferir o FisioClinic antes e depois de uma publicação do Bendito Fogão; tentar, de dentro do contêiner da API do Bendito, alcançar o banco do FisioClinic e não conseguir.

**Critérios de aceite**:

1. **Dado** que o Bendito Fogão é publicado ou atualizado na VPS, **quando** a publicação termina, **então** o FisioClinic continua respondendo normalmente (critério da HU).
2. **Dado** o contêiner da API do Bendito Fogão, **quando** se tenta alcançar o banco ou a rede do FisioClinic, **então** não há caminho.
3. **Dado** a composição do Bendito Fogão, **quando** é conferida, **então** cada serviço tem limite de memória e de processador e nenhum publica porta na VPS.
4. **Dado** que o FisioClinic não responde antes de uma publicação, **quando** a publicação é pedida, **então** ela não começa.

**Entrega**: pedido de merge da infra (composição, publicação e testes dos roteiros) e a montagem pela esteira do `Infra_vps`.

---

### História 3: Cópia de segurança diária com restauração testada (Prioridade: P1)

Como responsável, quero uma cópia do banco da produção por dia, fora da VPS, e a prova de que ela restaura, para não perder os dados do cliente se a VPS falhar.

**Por que esta prioridade**: a produção vai receber os dados reais do cliente; sem cópia, a troca não acontece.

**Teste independente**: rodar a cópia, conferir o arquivo novo no armazenamento externo e restaurá-lo num banco descartável, comparando as contagens com a produção.

**Critérios de aceite**:

1. **Dado** que passou um dia, **quando** confiro o local das cópias de segurança, **então** existe uma cópia nova do banco da produção fora da VPS (critério da HU).
2. **Dado** que restauro uma cópia de segurança num banco à parte, **quando** confiro os dados, **então** eles são iguais aos da produção no momento da cópia (critério da HU).
3. **Dado** que já existem 7 cópias, **quando** a oitava é enviada, **então** a mais antiga é apagada e ficam as 7 mais recentes.
4. **Dado** o arquivo de uma cópia, **quando** é aberto sem a chave privada, **então** o conteúdo não é legível.

**Entrega**: pedido de merge da infra (roteiros de cópia e de restauração de teste) e a instalação do agendamento pelo responsável.

---

### História 4: Troca dos dados no domingo (Prioridade: P1)

Como responsável, quero levar para a produção tudo o que o cliente cadastrou na homologação, num domingo, com conferência e plano de volta, para o cliente seguir trabalhando sem perder nada.

**Por que esta prioridade**: é o objetivo da HU: o cliente passar a usar a produção.

**Teste independente**: o ensaio completo da troca num banco à parte da VPS, com a conferência das contagens e dos totais por dia, antes da janela de domingo.

**Critérios de aceite**:

1. **Dado** que a troca foi feita no domingo, **quando** comparo a produção com a homologação, **então** as contas, o cardápio, os pedidos, os lançamentos e os totais de cada dia são iguais (critério da HU).
2. **Dado** que o cliente usa o atalho do balcão depois da troca, **quando** ele abre o sistema, **então** entra na produção e imprime o cupom como antes (critério da HU).
3. **Dado** que a troca terminou, **quando** o cliente entra na produção, **então** usa o mesmo usuário e a mesma senha da homologação.
4. **Dado** que a conferência falhou, **quando** a troca é desfeita, **então** o cliente continua na homologação, sem perda de dados, e uma nova data é marcada.
5. **Dado** a cópia feita da homologação, **quando** ela termina, **então** nada na homologação foi alterado.

**Entrega**: pedido de merge da infra (roteiro da troca, conferência e atalhos do balcão) e a janela de domingo, feita pelo responsável.

---

### História 5: Publicar versões sem trocar o destino de cada ambiente (Prioridade: P2)

Como responsável, quero promover a `dev` para a `main` e publicar a produção sem que ela passe a apontar para a homologação, nem o contrário.

**Por que esta prioridade**: vale para toda versão depois da primeira; a primeira publicação já depende dela.

**Teste independente**: promover a `dev` para a `main` com as duas configurações de repasse, publicar cada ambiente pelo roteiro e conferir que cada tela fala com a sua API.

**Critérios de aceite**:

1. **Dado** que a `dev` é promovida para a `main`, **quando** a produção é publicada, **então** ela continua usando a API e o banco da VPS (critério da HU).
2. **Dado** que a homologação é publicada da `dev`, **quando** a publicação termina, **então** ela continua usando a API do Render.
3. **Dado** que peço a publicação da produção num ramo que não é a `main`, ou com mudança não gravada, **quando** o roteiro roda, **então** ele recusa com a mensagem fixa e não publica nada.
4. **Dado** uma versão nova publicada na VPS que não responde, **quando** a conferência falha, **então** a versão anterior volta sozinha.

**Entrega**: pedidos de merge do app (repasse e roteiro de publicação da tela), da API (imagem publicada da `main`) e da infra (roteiro de publicação na VPS).

---

### Casos de Borda

- **Venda lançada na homologação depois da troca**: alguém do balcão usa um favorito antigo. A venda não vai para a produção. Os atalhos e os favoritos são trocados na janela (FR-029) e, até o fim do primeiro dia, o responsável confere que a homologação não mudou depois da cópia, com uma conferência igual à de domingo (FR-032).
- **Dia em andamento na hora da troca**: o dia aberto vai como está, com os lançamentos já feitos, e segue em andamento na produção (Artigo VIII: o dia vale até o fechamento). O caixa não precisa ser fechado antes da troca.
- **Versão diferente nos dois lados**: se a `main` publicada na VPS não tiver as mesmas migrations da `dev` da homologação, a restauração não é feita (FR-024). A promoção da `dev` para a `main` vem antes da janela.
- **Contas de teste criadas antes da troca**: a conta inicial usada para conferir a produção vazia some, porque o banco da produção é recriado vazio antes da restauração (FR-026).
- **Sessões abertas na homologação**: as sessões copiadas não valem na produção, porque o cookie é de outro endereço. O cliente entra de novo uma vez.
- **Falha da cópia diária**: o envio não apaga nenhuma cópia antiga; a falha fica no diário do sistema e é vista pelo responsável na conferência semanal (FR-020). Aviso automático por e-mail está fora do escopo (HU: monitoramento com alertas).
- **Publicação da tela no projeto errado**: o roteiro escolhe o projeto e a configuração pelo ambiente pedido e confere o ramo (FR-007).
- **Nova versão da API que não sobe**: a publicação volta à versão anterior (FR-015). A migration já aplicada não é desfeita; desfazer dados só pela restauração de uma cópia, por decisão do responsável.
- **Acesso direto ao endereço interno da API**: aceito, com as mesmas regras da API (Clarifications). Uma sessão aberta direto nele não vale na tela, porque o cookie é de outro endereço.
- **Banco gratuito do Render expira em 03/01/2027**: a troca precisa acontecer antes dessa data, com margem para uma segunda tentativa (FR-022).
- **Cópia da homologação com conexão lenta ou interrompida**: a cópia é refeita do início; nada foi gravado na produção ainda.
- **FisioClinic fora do ar no domingo**: a troca não começa (FR-024).

## Requisitos (obrigatório)

### Requisitos Funcionais

#### Endereço e acesso

- **FR-001**: A produção MUST ser acessada pelo cliente só em `https://bendito-fogao-caixa.vercel.app`, publicada da `main` no projeto `bendito-fogao-caixa` do Vercel, com certificado válido.
- **FR-002**: A tela da produção MUST repassar todo pedido `/api/*` para a API da produção na VPS, por HTTPS, de modo que o navegador fale só com o endereço da tela e o cookie `bf_sessao` (`SameSite=Strict`) funcione sem mudança na API, como já acontece na homologação.
- **FR-003**: A API da produção MUST ter na VPS um endereço próprio com HTTPS e certificado válido (`bendito-api.optisw.com`, A confirmar nas Clarifications), servido pelo proxy de entrada da VPS. Um pedido por `http` MUST receber só o redirecionamento para `https`.
- **FR-004**: A API da produção MUST aceitar como origem só `https://bendito-fogao-caixa.vercel.app` (`CORS_ORIGENS`).
- **FR-005**: O banco da produção MUST NOT publicar porta na VPS nem estar numa rede que o proxy de entrada alcance. Só a API da produção MUST alcançá-lo. Uma conexão ao banco tentada de fora da VPS MUST ser recusada.

#### Separação dos ambientes

- **FR-006**: O `bendito-delivary-app` MUST ter uma configuração de repasse por ambiente: `vercel.json` para a homologação, com destino na API do Render, e `vercel.producao.json` para a produção, com destino no endereço do FR-003. As duas MUST ser iguais em tudo, menos no destino do repasse, e MUST existir iguais na `dev` e na `main`, para que promover a `dev` para a `main` não mude o destino de nenhum ambiente.
- **FR-007**: A publicação da tela MUST ser feita pelo roteiro `scripts/publicar-tela.js <homologacao|producao>` do app, que escolhe o projeto do Vercel e a configuração pelo ambiente e MUST recusar, sem publicar nada, nesta ordem: ambiente desconhecido (`Ambiente desconhecido: use homologacao ou producao.`), produção fora da `main` (`A produção só é publicada da main.`), homologação fora da `dev` (`A homologação só é publicada da dev.`) e árvore com mudança não gravada (`Há mudanças não gravadas. Grave ou descarte antes de publicar.`). Ao publicar, MUST mostrar o ambiente, o projeto e o commit publicado.
- **FR-008**: Cada ambiente MUST ter banco, segredos e endereços próprios. Contas, marca e dados de um ambiente MUST NOT aparecer no outro, com uma única exceção: a cópia da homologação para a produção na janela de domingo (FR-025).
- **FR-009**: As senhas e chaves da produção (senha do banco, resumo da senha da conta inicial, chave privada da cópia e credencial do armazenamento) MUST ser diferentes das da homologação e MUST ficar só no arquivo de ambiente da VPS, com permissão `600`, e no cofre de senhas do responsável, nunca em repositório. O `bendito-delivary-infra` MUST guardar só os nomes e o modelo `env/producao.env.example`, sem valores reais.

#### Convivência com o outro sistema da VPS

- **FR-010**: A produção do Bendito Fogão MUST rodar na VPS como uma composição própria (`bendito-prod`), com redes e volume próprios, sem acesso ao banco, à rede nem aos arquivos do FisioClinic, e com limite de memória e de processador em cada serviço.
- **FR-011**: O único ponto de contato com a infraestrutura comum da VPS MUST ser o proxy de entrada, ligado só à rede de borda do Bendito Fogão, onde está só a API.
- **FR-012**: Antes e depois de cada mudança do Bendito Fogão na VPS (montagem, publicação, restauração e troca), o FisioClinic MUST ser conferido no ar. IF ele não responder antes, THEN a mudança MUST NOT começar. IF ele deixar de responder depois, THEN a mudança MUST ser desfeita.
- **FR-013**: O trabalho na VPS MUST seguir a esteira do `Infra_vps`: os passos que exigem administrador da máquina, as mudanças no proxy de entrada, no usuário de publicação, nas redes e no firewall são feitos pelo responsável. O agente MUST NOT acessar a VPS, o Render, o Vercel nem os bancos.

#### Publicação de versões

- **FR-014**: A imagem da API da produção MUST ser construída fora da VPS, no GitHub Actions do `bendito-delivary-api`, a cada envio para a `main` depois dos testes verdes, identificada pelo commit e publicada em `ghcr.io/ramons02/bendito-delivary-api` (A confirmar nas Clarifications).
- **FR-015**: A publicação na VPS MUST ser feita só a pedido do responsável, pela imagem identificada pelo resumo `sha256`, pelo roteiro `publicar.sh` do `bendito-delivary-infra`, que MUST: conferir o FisioClinic (FR-012), guardar a versão em uso, subir a nova, conferir a leitura aberta da marca pelo endereço do FR-003 em até 120 segundos e, IF a conferência falhar, THEN voltar sozinho à versão anterior.
- **FR-016**: Cada publicação na produção MUST ser conferida pela leitura aberta da marca e pelo commit no ar (o commit da imagem, mostrado pelo `publicar.sh`, e o commit da tela, mostrado pelo `publicar-tela.js`), sem gravar dados de teste.
- **FR-017**: Uma versão nova MUST chegar à produção só depois de passar pela homologação e ser promovida da `dev` para a `main` por pedido do responsável (Artigo X).

#### Cópia de segurança

- **FR-018**: O banco da produção MUST ter cópia completa automática uma vez por dia, às 03:00 no horário de Brasília, cifrada com uma chave `age` própria da produção do Bendito Fogão, e enviada para armazenamento fora da VPS (Cloudflare R2), com credencial própria, limitada ao local das cópias do Bendito Fogão. Junto de cada cópia MUST ir, também cifrada, a conferência do FR-027 tirada logo depois dela, para o teste de restauração comparar com a produção no momento da cópia.
- **FR-019**: Depois de cada envio com sucesso, MUST ficar só as 7 cópias mais recentes (A confirmar nas Clarifications). Um envio com falha MUST NOT apagar nenhuma cópia.
- **FR-020**: Cada execução da cópia MUST deixar no diário do sistema o resultado, o nome do arquivo e o tamanho, sem nenhum dado do banco. O responsável MUST conferir as cópias uma vez por semana.
- **FR-021**: A restauração de uma cópia MUST ser testada num banco descartável à parte, sem tocar o banco da produção, com a conferência do FR-027 igual à guardada junto da cópia, antes da troca e depois uma vez por mês (A confirmar nas Clarifications). A chave privada MUST ser informada pelo responsável só durante o teste, sem ficar gravada na VPS.

#### Troca dos dados (domingo)

- **FR-022**: A troca MUST ser combinada com o cliente com antecedência e feita num domingo, fora do horário de vendas, antes de 03/01/2027, com margem para uma segunda data. Durante a troca, ninguém MUST usar a homologação.
- **FR-023**: Antes da janela, o responsável MUST fazer um ensaio completo da troca num banco à parte da VPS (cópia da homologação só de leitura, restauração e conferência), medir o tempo e apagar o banco do ensaio ao fim.
- **FR-024**: A janela MUST começar só com: a API da `main` publicada na VPS com as mesmas migrations da `dev` publicada na homologação; a produção conferida (Histórias 1 e 2); a cópia de segurança e a restauração testadas (História 3); e o FisioClinic no ar. Faltando uma delas, a troca MUST ser remarcada.
- **FR-025**: A cópia da homologação MUST ser feita só de leitura (sessão do banco com transação só de leitura), por inteiro (contas, marca, cardápio, pedidos, lançamentos, dias e o histórico das migrations), sem alterar nada na homologação.
- **FR-026**: A restauração MUST ser feita no banco da produção recriado vazio, com a API parada, de modo que nenhum dado anterior à troca, inclusive a conta inicial de teste, permaneça.
- **FR-027**: Depois da restauração, a conferência MUST mostrar iguais na homologação e na produção: a quantidade de linhas de contas, marca, itens do cardápio, pedidos, itens de pedido, lançamentos e dias; a última migration aplicada; o momento do lançamento registrado por último; e, para cada dia, a data de início, o estado, a quantidade de lançamentos, o total de vendas, o total de despesas e o total de sangrias não estornados e a quantidade de estornados. A comparação MUST ser feita por arquivo, sem diferença nenhuma.
- **FR-028**: As contas MUST ir com os mesmos usuários, situações e resumos de senha: o cliente entra na produção com o mesmo usuário e a mesma senha que usava.
- **FR-029**: Os dois atalhos do computador do balcão (`caixa-bendito-fogao.bat` e `configurar-impressao.bat`) MUST passar a abrir `https://bendito-fogao-caixa.vercel.app`, e os favoritos da homologação MUST ser retirados do balcão. A impressão MUST ser conferida pela reimpressão de um pedido já existente, sem gravar nada.
- **FR-030**: IF a conferência do FR-027 ou a entrada do cliente falhar, THEN a troca MUST ser desfeita: os atalhos voltam ao endereço da homologação, a homologação volta a ser usada sem perda de dados (nada foi gravado nela), o banco da produção é esvaziado e uma nova data é marcada. O ponto sem volta MUST ser o primeiro lançamento real na produção; depois dele, correções seguem na produção.
- **FR-031**: Logo depois da troca aceita, MUST ser feita uma cópia de segurança da produção fora do horário agendado.

#### Depois da troca

- **FR-032**: Depois da troca, a produção MUST ser o único ambiente com dados reais em uso. Até o fim do primeiro dia de uso, o responsável MUST conferir que a homologação não mudou depois da cópia: a conferência do FR-027, tirada só de leitura, MUST ser igual à de domingo. O destino dos dados da homologação é decidido pelo responsável (A confirmar nas Clarifications); até a decisão, nenhum teste MUST gravar na homologação.
- **FR-033**: O `bendito-delivary-infra` MUST passar a descrever a hospedagem da produção no `README.md` e no `variaveis.md` e MUST guardar os roteiros de montagem, publicação, cópia, restauração de teste e troca, sem valores secretos.

### Entidades-Chave

- **Ambiente**: homologação ou produção, cada um com ramo, projeto do Vercel, configuração de repasse, API, banco e segredos próprios.
- **Versão publicada**: o commit da tela e a imagem da API (resumo `sha256` e commit) em uso num ambiente, e a versão anterior, guardada para a volta.
- **Cópia de segurança**: arquivo cifrado com o banco completo da produção, com data e hora no nome, guardado fora da VPS junto da conferência tirada logo depois dele, também cifrada.
- **Conferência**: a lista de contagens e de totais por dia do FR-027, tirada de um banco, para comparar dois bancos.
- **Janela da troca**: data combinada, horário de congelamento, horário da cópia e resultado (aceita ou desfeita).

## Critérios de Sucesso (obrigatório)

### Resultados Mensuráveis

- **SC-001**: A página inicial da produção abre em `https://bendito-fogao-caixa.vercel.app` com conexão segura, e 100% das chamadas da API da produção chegam à VPS, provado pela entrada com uma conta que só existe no banco da VPS.
- **SC-002**: Nenhuma porta de banco responde de fora da VPS, em 100% das conferências.
- **SC-003**: O FisioClinic responde antes e depois de 100% das mudanças do Bendito Fogão na VPS.
- **SC-004**: Em 7 dias seguidos, existem 7 cópias novas do banco da produção fora da VPS, e nunca mais de 7.
- **SC-005**: Em 100% dos testes de restauração, a conferência do banco restaurado é igual à da produção no momento da cópia.
- **SC-006**: Na troca, a conferência da produção é igual à da homologação em 100% das linhas, e a cópia, a restauração e a conferência duram juntas no máximo o tempo medido no ensaio mais 30 minutos.
- **SC-007**: 100% das contas ativas da homologação entram na produção com o mesmo usuário e a mesma senha.
- **SC-008**: Em 100% das promoções da `dev` para a `main`, a produção continua apontando para a VPS e a homologação para o Render.
- **SC-009**: Nenhum valor secreto aparece em nenhum repositório, em 100% das buscas de conferência.

## Assumptions

- A VPS tem folga de memória para mais uma API e um banco: o `Infra_vps` mede o consumo real na spec 009 dele (T081), e os limites desta composição são conferidos na montagem.
- O projeto `bendito-fogao-caixa` do Vercel é criado pelo responsável na conta em que já está o `bendito-fogao-homolog`, sem ligação ao GitHub, como a homologação: as duas telas são publicadas pela linha de comando.
- O banco da homologação no Render aceita conexão externa com o endereço externo do painel do Render, usado só na leitura de domingo e no ensaio, a partir da máquina do responsável.
- O banco da produção usa PostgreSQL 17, a mesma versão do Render, para a cópia restaurar sem conversão.
- A API não muda: a leitura aberta da marca (`GET /api/v1/marca`, spec 024) serve de conferência de que a API está no ar, e o Flyway, na subida, só confere as migrations já aplicadas pela restauração.
- Nenhuma tela muda, por isso não há teste Playwright novo nem mudança no protótipo (Artigos IX e XI).
- Monitoramento com alertas, domínio próprio, plano pago do Vercel, impressão pelo celular e a migração da homologação para fora do Render estão fora do escopo, conforme a HU.
