# Especificação da Funcionalidade: Publicar a produção

**Identificador da funcionalidade**: `025-publicar-a-producao`
**Ramo de trabalho**: `docs/hu-025-publicar-a-producao-spec`
**Criada em**: 2026-12-11
**Status**: Pronta para implementação
**Entrada**: História de usuário HU-025, descrição em linguagem natural, e decisões do responsável de 11/12/2026 (emenda 1.6.0 da constituição e publicação automática da produção a cada promoção para a `main`)
**Fonte**: `docs/HUs/HU-025-publicar-a-producao.md`

## Visão geral

Hoje o sistema está no ar só na homologação, publicada da `dev`: a tela no Vercel (`bendito-fogao-homolog.vercel.app`) e a API e o banco no plano gratuito do Render. O cliente usa a homologação no dia a dia e já cadastrou nela o cardápio, as contas e as vendas reais. O banco gratuito do Render expira em 03/01/2027. A troca está marcada para o domingo 27/12/2026, com reserva no domingo 03/01/2027; até a troca, a homologação continua sendo o ambiente do cliente.

Esta funcionalidade publica a produção, da `main`, e leva para ela os dados do cliente:

1. **Tela** no Vercel, no projeto `bendito-fogao`, em `https://bendito-fogao.vercel.app`.
2. **API e banco** na VPS Contabo do responsável, a mesma que hospeda a produção do FisioClinic, isolados dele.
3. **Cópia de segurança** do banco feita por roteiro quando o responsável ou o cliente pedir, cifrada e baixada para fora da VPS, sem serviço pago, com restauração testada; e a planilha CSV do histórico guardada pelo cliente todo mês.
4. **Troca dos dados** da homologação para a produção num domingo, fora do horário de vendas, com conferência e plano de volta.
5. **Publicação automática**: a cada promoção para a `main`, o GitHub Actions publica sozinho a API e o banco na VPS e a tela no Vercel, com volta automática da API se a versão nova não responder.

Não há mudança de tela nem de regra de negócio. O trabalho é de configuração e de operação: arquivos nos repositórios `bendito-delivary-app`, `bendito-delivary-api` e `bendito-delivary-infra`, feitos pelo agente, e passos de administrador da VPS, de contas de provedores, dos segredos do GitHub e da janela de domingo, feitos pelo responsável (Artigo VI, emenda 1.6.0). Na VPS, o trabalho segue a esteira do repositório `Infra_vps`, que a administra e tem constituição própria (Artigo XIII).

| Parte da HU-025 | Onde |
|---|---|
| Endereço e acesso | FR-001 a FR-005 |
| Separação dos ambientes | FR-006 a FR-009 |
| Convivência com o outro sistema da VPS | FR-010 a FR-013 |
| Publicação de versões | FR-014 a FR-021 |
| Cópia de segurança | FR-022 a FR-025 |
| Troca dos dados (domingo) | FR-026 a FR-035 |
| Depois da troca | FR-036 e FR-037 |

## Clarifications

### Session 2026-12-11

Decisões já tomadas pelo responsável em 11/12/2026, registradas na emenda 1.6.0 da constituição (e na 1.7.0, para a cópia e a publicação) e na HU-025, e por isso fora das perguntas abaixo: tela da produção no Vercel, projeto `bendito-fogao`; API e banco na VPS Contabo, isolados do FisioClinic; homologação continua no Vercel e no Render, da `dev`; troca num domingo, fora do horário de vendas; banco sem exposição na internet; cópia de segurança fora da VPS com restauração testada (na emenda 1.7.0, manual e sob demanda); segredos da produção diferentes dos da homologação; passos de administrador feitos pelo responsável.

Decisão do responsável de 11/12/2026, tomada depois da primeira versão desta spec e por isso também fora das perguntas: "ao promover na main do GitHub, a imagem do back end e o banco lá da VPS são atualizados, e o Vercel aponta para eles". Com ela:

- A publicação da API na VPS deixa de ser pedida à mão. A cada envio para a `main` do `bendito-delivary-api`, o GitHub Actions roda os testes, constrói e publica a imagem no `ghcr.io` e chama, por SSH, o `publicar.sh` da VPS com a imagem pelo resumo `sha256`, pela conta `deploy` e uma chave exclusiva do Bendito Fogão com `command=` fixo e `restrict`. Se a versão nova não responder, a anterior volta sozinha e o fluxo fica vermelho.
- O banco da produção é atualizado junto: as migrations do Flyway rodam quando a API nova sobe, e os dados ficam.
- A tela da produção também é publicada sozinha: a cada envio para a `main` do `bendito-delivary-app`, o GitHub Actions roda os testes e publica no projeto `bendito-fogao` do Vercel com `vercel.producao.json`.
- Os segredos dos dois fluxos ficam num environment `producao` do GitHub em cada repositório, cadastrados pelo responsável e nunca vistos pelo agente. O environment não exige aprovação manual: a promoção para a `main`, que só o responsável faz (Artigo X), é a aprovação.
- A homologação não muda: `dev` continua indo para o Render e para o `bendito-fogao-homolog`.
- O Artigo VI, na emenda 1.6.0, dizia que cada publicação na produção era feita pelo responsável. A emenda 1.7.0, feita junto desta atualização, diz que a promoção para a `main`, que só o responsável faz, é o ato de publicar, e que a esteira só executa, com volta automática.

Decisões do responsável de 11/12/2026 sobre a troca, também fora das perguntas:

- A troca é no domingo 27/12/2026. A data de reserva é o domingo 03/01/2027, o mesmo dia em que o banco gratuito da homologação expira no Render.
- Os dados do cliente vão para a produção copiados da homologação, como os FR-029 a FR-032 já descrevem.
- Antes da troca, o cliente baixa a planilha em CSV dos fechamentos (HU-011) como cópia de segurança própria, guardada por ele, e depois repete isso todo mês (decisão de 11/12/2026 sobre a cópia de segurança, nas perguntas abaixo).
- Até a troca de 27/12, a homologação continua sendo o ambiente do cliente, com os dados reais dele; nenhum teste grava nela.
- Risco registrado: pela regra do Render, o banco gratuito expirado fica inacessível e só é apagado 14 dias depois. Se a troca de 27/12 for desfeita e a de 03/01/2027 não começar antes da expiração, a cópia só de leitura da homologação deixa de ser possível. Nesse caso, o que resta é recuperar o acesso ao banco no Render dentro dos 14 dias, por decisão e conta do responsável, e, como último recurso, o CSV guardado pelo cliente, que traz os fechamentos mas não o banco inteiro. Por isso a janela de 03/01/2027 MUST começar antes do horário de expiração informado pelo painel do Render, e a data de 27/12 é a que vale.

Decisão do responsável de 11/12/2026 sobre o endereço: a tela da produção fica em `https://bendito-fogao.vercel.app`, no projeto `bendito-fogao` do Vercel, já criado por ele na conta dele para reservar o nome. O projeto `bendito-fogao-caixa`, da versão anterior desta spec, não é mais usado e sai do plano. O nome `.vercel.app` só se confirma na primeira publicação: se o Vercel der outro nome (por exemplo, com sufixo), o responsável é avisado pelo resumo do fluxo do app e o endereço é trocado em `CORS_ORIGENS`, nos atalhos do balcão e nesta documentação. O `vercel.producao.json` guarda só o destino da API e não muda com o nome da tela.

As perguntas abaixo foram resolvidas no modo automático, sem o responsável, pela opção recomendada. Cada uma está marcada **A confirmar**, com a alternativa descartada, para o responsável confirmar ou trocar.

- Q: Qual o endereço interno da API da produção na VPS? → A: `<IP da VPS>.sslip.io`, com o IP escrito com hífens, e um bloco próprio no Caddy da VPS, com certificado próprio emitido pelo desafio HTTP. Decidido pelo responsável em 11/12/2026: o Bendito Fogão não usa nenhum nome do domínio do FisioClinic. Alternativas descartadas: `bendito-api.optisw.com` (recusada pelo responsável) e um nome no DuckDNS (exige conta; fica como reserva se o sslip.io falhar). O Caddy ganha um bloco novo, mudança feita pela esteira do `Infra_vps`.
- Q: A homologação volta a ser ambiente de teste depois da troca? → A: Sim. Depois de 7 dias de produção estável, o responsável apaga os dados reais da homologação e ela volta a receber só dados de teste. Até lá, a homologação fica congelada: ninguém grava nela, nem testes. **A confirmar.** Alternativa descartada: manter a homologação congelada com os dados reais até o banco gratuito do Render expirar em 03/01/2027, que guarda uma segunda cópia de dados reais num ambiente que não tem cópia de segurança.
- Q: A produção do Bendito Fogão na VPS exige emenda na constituição do `Infra_vps`? → A: Sim, uma única emenda, feita pelo responsável pela esteira do `Infra_vps`. **Decidido pelo responsável em 11/12/2026**: a VPS passa a hospedar o FisioClinic e outros sistemas, cada um isolado, com projeto Docker, rede, banco e chave de publicação próprios; o `Infra_vps` cuida só do que é comum (Caddy, firewall, usuário `deploy` e a máquina); as regras de cada sistema ficam no repositório dele, e as do Bendito Fogão no `bendito-delivary-infra`. A constituição do `Infra_vps` (v3.7) hoje foi escrita para um único sistema; os pontos que a emenda cobre estão no item 17 da pesquisa. Esta spec não edita nada naquele repositório. Alternativa descartada: hospedar o Bendito Fogão sem emenda, como carga de fora, que deixaria a VPS fora das regras que o próprio `Infra_vps` diz serem inegociáveis.
- Q: O plano gratuito (Hobby) do Vercel serve para uso comercial? → A: Os termos do Vercel limitam o plano Hobby a uso pessoal e não comercial. O responsável conhece a limitação e aceita o risco nesta versão; o plano pago está fora do escopo da HU. **A confirmar** (risco aceito pelo responsável). Alternativa descartada: servir a tela da produção também pela VPS, que muda a decisão registrada na HU e na emenda 1.6.0.
- Q: Como é a cópia de segurança da produção? → A: **Decidido pelo responsável em 11/12/2026, sem serviço pago** (emenda 1.7.0 da constituição): não há cópia automática diária nem armazenamento externo. A cópia é manual, por roteiro, quando o responsável ou o cliente pedir: o `pg_dump` completo da produção, cifrado com `age` na VPS e baixado para a máquina do responsável, junto da conferência do FR-031 tirada no mesmo momento, também cifrada. Quantas cópias guardar e onde, fora da VPS, fica a critério do responsável. A restauração é testada uma vez antes da troca de 27/12/2026, com uma cópia feita por esse mesmo roteiro, e de novo depois de cada mudança de infraestrutura. O cliente baixa todo mês a planilha CSV do histórico (HU-011) como cópia própria. Alternativas descartadas: cópia diária automática no Cloudflare R2 (a decisão anterior, que dependia de uma conta de armazenamento que o responsável não quer manter); cópia diária guardada só na própria VPS (não protege contra a perda da máquina).
- Q: Onde é construída a imagem da API da produção? → A: No GitHub Actions do `bendito-delivary-api`, a cada envio para a `main` depois dos testes verdes, publicada no registro de contêineres do GitHub (`ghcr.io/ramons02/bendito-delivary-api`) com visibilidade pública, porque o repositório já é público; a VPS baixa a imagem pelo resumo (`sha256`), sem senha. **Decidido pelo responsável em 11/12/2026** (pacote público confirmado). Alternativa descartada: construir a imagem na própria VPS a partir do código, que roda código de construção na máquina da produção do FisioClinic.
- Q: A API da produção recusa chamadas que não venham da tela do Vercel? → A: Não. O endereço interno fica aberto na internet com HTTPS, como qualquer site, e todas as regras da API continuam valendo: sessão obrigatória, bloqueio de login e origem única no `CORS_ORIGENS`. Filtrar por endereço de origem não é possível porque o Vercel não tem endereço de saída fixo no plano gratuito. **A confirmar.** Alternativa descartada: um segredo compartilhado acrescentado pela tela em cada chamada, que o repasse do `vercel.json` não permite sem código novo no Vercel.
- Q: A tela da produção pode ser publicada sem esperar a API, por a API ser retrocompatível? → A: Não. A constituição não tem regra de API retrocompatível: o Artigo X só classifica a versão (MAJOR para mudança que quebra compatibilidade) e o Artigo XII só pede migrations revisadas, sem exigir que a tela nova funcione com a API antiga nem o contrário. Por isso a promoção é feita primeiro na API e, com o fluxo dela verde, depois no app. O fluxo do app só publica se a leitura aberta da marca da API da produção (`CONFERIR_API`) responder `200`; senão fica vermelho sem publicar. A resposta `200` prova que a API está no ar, não que é a versão nova: a ordem da promoção é responsabilidade do responsável. Alternativa descartada: publicar a tela sozinha, que pode deixar no ar uma tela que chama rota que a API da produção ainda não tem.
- Q: O `publicar.sh` faz cópia do banco antes de subir uma imagem nova? → A: Sim, sempre, uma cópia local na própria VPS, em `/opt/bendito/copias-locais/`, guardando as 3 mais recentes. Se a cópia falhar, a imagem não é trocada e o fluxo fica vermelho. Motivo: a volta automática troca só a imagem e não desfaz migration; a cópia local é o ponto de restauração da publicação. Ela não custa nada: o banco tem poucos megabytes, a cópia leva segundos, usa o disco da própria VPS e nenhum serviço novo. Copiar sempre é mais simples e mais seguro que decidir quando há migration nova. A cópia local não é cópia de segurança (não sai da VPS) e não substitui a do FR-022. **A confirmar** (3 cópias locais). Alternativas descartadas: copiar só quando a imagem nova tiver migration nova (exige comparar o histórico do Flyway com as migrations da imagem antes de subi-la, código a mais no caminho da publicação para economizar segundos, e um erro nessa comparação deixaria uma publicação sem ponto de volta); nenhuma cópia (uma migration ruim só se desfaria com a última cópia manual, que pode ter dias).

## Cenários de Uso e Testes (obrigatório)

### História 1: Produção no ar no endereço do Vercel, com API e banco na VPS (Prioridade: P1)

Como responsável, quero a tela da produção em `bendito-fogao.vercel.app`, falando com a API e o banco na minha VPS, para que o cliente tenha um ambiente estável e separado da homologação.

**Por que esta prioridade**: sem a produção no ar, nenhuma outra parte existe.

**Teste independente**: abrir o endereço, entrar com a conta inicial da produção, que só existe no banco da VPS, e conferir que a sessão abre; tentar o banco da VPS pela internet e ver a recusa.

**Critérios de aceite**:

1. **Dado** que abro `https://bendito-fogao.vercel.app`, **quando** a página carrega, **então** vejo a página inicial com a marca e o cadeado de conexão segura (critério da HU).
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

### História 3: Cópia de segurança sob demanda com restauração testada (Prioridade: P1)

Como responsável, quero fazer por um roteiro, quando eu ou o cliente pedirmos, uma cópia cifrada do banco da produção guardada fora da VPS, e a prova de que ela restaura, para não perder os dados do cliente se a VPS falhar, sem pagar serviço de armazenamento.

**Por que esta prioridade**: a produção vai receber os dados reais do cliente; sem cópia, a troca não acontece.

**Teste independente**: rodar o roteiro da cópia, conferir os arquivos novos e cifrados na máquina do responsável e restaurá-los num banco descartável, comparando com a conferência tirada no momento da cópia.

**Critérios de aceite**:

1. **Dado** que peço uma cópia de segurança, **quando** o roteiro termina, **então** existe uma cópia nova e cifrada do banco da produção fora da VPS (critério da HU).
2. **Dado** que restauro uma cópia de segurança num banco à parte, **quando** confiro os dados, **então** eles são iguais aos da produção no momento da cópia (critério da HU).
3. **Dado** que a cópia de segurança terminou, **quando** confiro a VPS, **então** nenhum arquivo da cópia ficou nela, nem cifrado.
4. **Dado** o arquivo de uma cópia, **quando** é aberto sem a chave privada, **então** o conteúdo não é legível.

**Entrega**: pedido de merge da infra (roteiros de cópia, de download e de restauração de teste) e o primeiro teste de restauração, feito pelo responsável antes da troca.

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

### História 5: Promover para a main publica a produção sozinha, sem trocar o destino de cada ambiente (Prioridade: P2)

Como responsável, quero que promover a `dev` para a `main` publique a produção sozinha, a API e o banco na VPS e a tela no Vercel, sem que ela passe a apontar para a homologação, nem o contrário, e com a versão anterior de volta se a nova não responder.

**Por que esta prioridade**: vale para toda versão depois da primeira; a primeira publicação já depende dela.

**Teste independente**: promover a `dev` para a `main` na API e depois no app, ver os dois fluxos de publicação verdes sem nenhum passo manual e conferir que cada tela fala com a sua API; provocar uma conferência que falha e ver a versão anterior de volta com o fluxo vermelho.

**Critérios de aceite**:

1. **Dado** que a `dev` é promovida para a `main`, **quando** a produção é publicada, **então** ela continua usando a API e o banco da VPS (critério da HU).
2. **Dado** que a homologação é publicada da `dev`, **quando** a publicação termina, **então** ela continua usando a API do Render.
3. **Dado** que peço a publicação da produção pelo roteiro manual num ramo que não é a `main`, ou com mudança não gravada, **quando** o roteiro roda, **então** ele recusa com a mensagem fixa e não publica nada.
4. **Dado** uma versão nova publicada na VPS que não responde, **quando** a conferência falha, **então** a versão anterior volta sozinha e o fluxo de publicação fica vermelho.
5. **Dado** que a `main` da API recebe um envio com os testes verdes, **quando** o fluxo termina, **então** a imagem nova está no ar na VPS, com as migrations novas aplicadas e os dados preservados, sem nenhum passo manual.
6. **Dado** que a `main` do app recebe um envio com os testes verdes, **quando** a API da produção responde `200` na leitura aberta da marca, **então** a tela é publicada no `bendito-fogao`; **quando** não responde, **então** o fluxo fica vermelho e nada é publicado.
7. **Dado** uma publicação da API, **quando** ela começa, **então** uma cópia local do banco é feita na VPS antes da troca da imagem; se a cópia falhar, nada é trocado.

**Entrega**: pedidos de merge do app (repasse, roteiro manual e fluxo de publicação da tela), da API (fluxo de imagem e publicação na VPS) e da infra (roteiro de publicação e cópia local antes dela).

---

### Casos de Borda

- **Venda lançada na homologação depois da troca**: alguém do balcão usa um favorito antigo. A venda não vai para a produção. Os atalhos e os favoritos são trocados na janela (FR-033) e, até o fim do primeiro dia, o responsável confere que a homologação não mudou depois da cópia, com uma conferência igual à de domingo (FR-036).
- **Dia em andamento na hora da troca**: o dia aberto vai como está, com os lançamentos já feitos, e segue em andamento na produção (Artigo VIII: o dia vale até o fechamento). O caixa não precisa ser fechado antes da troca.
- **Versão diferente nos dois lados**: se a `main` publicada na VPS não tiver as mesmas migrations da `dev` da homologação, a restauração não é feita (FR-028). A promoção da `dev` para a `main` vem antes da janela.
- **Contas de teste criadas antes da troca**: a conta inicial usada para conferir a produção vazia some, porque o banco da produção é recriado vazio antes da restauração (FR-030).
- **Sessões abertas na homologação**: as sessões copiadas não valem na produção, porque o cookie é de outro endereço. O cliente entra de novo uma vez.
- **Falha da cópia de segurança**: o roteiro mostra a etapa que falhou e não deixa arquivo pela metade na máquina do responsável nem arquivo nenhum na VPS; o responsável repete. Como a cópia é sob demanda, não há aviso automático: o monitoramento com alertas está fora do escopo (HU).
- **Cópia de segurança antiga quando a VPS falha**: a última cópia é a do último pedido; o que foi lançado depois dela se perde, menos o que estiver no CSV mensal do cliente. Por isso o responsável faz uma cópia depois da troca (FR-035) e antes de cada mudança de infraestrutura (FR-023), com a restauração testada depois dela (FR-025).
- **Publicação da tela no projeto errado**: o fluxo da produção usa o projeto fixo do environment `producao` e a configuração `vercel.producao.json` (FR-018); o roteiro manual escolhe o projeto e a configuração pelo ambiente pedido e confere o ramo (FR-007).
- **Nova versão da API que não sobe**: a publicação volta à versão anterior e o fluxo fica vermelho (FR-015). A migration já aplicada não é desfeita (FR-016); desfazer dados só pela restauração da cópia local feita antes da publicação (FR-017), por decisão do responsável.
- **App promovido antes da API**: o fluxo do app publica só se a API da produção responder; se ela responde com a versão antiga, a tela nova vai ao ar contra a API antiga. A regra é promover a API primeiro (FR-018).
- **Dois envios seguidos para a `main`**: as publicações de um mesmo repositório não correm juntas; a segunda espera a primeira terminar (FR-015 e FR-018).
- **VPS fora do alcance do GitHub Actions** (SSH recusado ou endereço trocado): o fluxo da API fica vermelho antes de mudar qualquer coisa na VPS; a produção segue na versão anterior, e o responsável repete o fluxo depois de corrigir.
- **Primeira publicação com o pacote da imagem ainda privado**: a VPS não consegue baixar a imagem, nada muda e o fluxo fica vermelho; o responsável deixa o pacote público e repete o fluxo.
- **Acesso direto ao endereço interno da API**: aceito, com as mesmas regras da API (Clarifications). Uma sessão aberta direto nele não vale na tela, porque o cookie é de outro endereço.
- **Banco gratuito do Render expira em 03/01/2027**: a troca é em 27/12/2026, e a reserva, 03/01/2027, é o próprio dia da expiração. Se a reserva não começar antes da expiração, o banco fica inacessível e é apagado 14 dias depois; a recuperação depende do responsável no Render, e o CSV do cliente é o último recurso (Clarifications e FR-026).
- **Cópia da homologação com conexão lenta ou interrompida**: a cópia é refeita do início; nada foi gravado na produção ainda.
- **FisioClinic fora do ar no domingo**: a troca não começa (FR-028).

## Requisitos (obrigatório)

### Requisitos Funcionais

#### Endereço e acesso

- **FR-001**: A produção MUST ser acessada pelo cliente só em `https://bendito-fogao.vercel.app`, publicada da `main` no projeto `bendito-fogao` do Vercel, com certificado válido.
- **FR-002**: A tela da produção MUST repassar todo pedido `/api/*` para a API da produção na VPS, por HTTPS, de modo que o navegador fale só com o endereço da tela e o cookie `bf_sessao` (`SameSite=Strict`) funcione sem mudança na API, como já acontece na homologação.
- **FR-003**: A API da produção MUST ter na VPS um endereço próprio com HTTPS e certificado válido (`<IP>.sslip.io`, decidido nas Clarifications), servido pelo proxy de entrada da VPS. Um pedido por `http` MUST receber só o redirecionamento para `https`.
- **FR-004**: A API da produção MUST aceitar como origem só `https://bendito-fogao.vercel.app` (`CORS_ORIGENS`).
- **FR-005**: O banco da produção MUST NOT publicar porta na VPS nem estar numa rede que o proxy de entrada alcance. Só a API da produção MUST alcançá-lo. Uma conexão ao banco tentada de fora da VPS MUST ser recusada.

#### Separação dos ambientes

- **FR-006**: O `bendito-delivary-app` MUST ter uma configuração de repasse por ambiente: `vercel.json` para a homologação, com destino na API do Render, e `vercel.producao.json` para a produção, com destino no endereço do FR-003. As duas MUST ser iguais em tudo, menos no destino do repasse, e MUST existir iguais na `dev` e na `main`, para que promover a `dev` para a `main` não mude o destino de nenhum ambiente.
- **FR-007**: A publicação manual da tela (a da homologação e a de reserva da produção, fora do fluxo do FR-018) MUST ser feita pelo roteiro `scripts/publicar-tela.js <homologacao|producao>` do app, que escolhe o projeto do Vercel e a configuração pelo ambiente e MUST recusar, sem publicar nada, nesta ordem: ambiente desconhecido (`Ambiente desconhecido: use homologacao ou producao.`), produção fora da `main` (`A produção só é publicada da main.`), homologação fora da `dev` (`A homologação só é publicada da dev.`) e árvore com mudança não gravada (`Há mudanças não gravadas. Grave ou descarte antes de publicar.`). Ao publicar, MUST mostrar o ambiente, o projeto e o commit publicado.
- **FR-008**: Cada ambiente MUST ter banco, segredos e endereços próprios. Contas, marca e dados de um ambiente MUST NOT aparecer no outro, com uma única exceção: a cópia da homologação para a produção na janela de domingo (FR-029).
- **FR-009**: As senhas e chaves da produção (senha do banco, resumo da senha da conta inicial e chave privada da cópia) MUST ser diferentes das da homologação. A senha do banco e o resumo MUST ficar só no arquivo de ambiente da VPS, com permissão `600`, e no cofre de senhas do responsável; a chave privada da cópia, só no cofre; nunca em repositório. A chave privada da publicação e o token do Vercel MUST ficar só no environment `producao` do GitHub (FR-019) e no cofre. O `bendito-delivary-infra` MUST guardar só os nomes e o modelo `env/producao.env.example`, sem valores reais.

#### Convivência com o outro sistema da VPS

- **FR-010**: A produção do Bendito Fogão MUST rodar na VPS como uma composição própria (`bendito-prod`), com redes e volume próprios, sem acesso ao banco, à rede nem aos arquivos do FisioClinic, e com limite de memória e de processador em cada serviço.
- **FR-011**: O único ponto de contato com a infraestrutura comum da VPS MUST ser o proxy de entrada, ligado só à rede de borda do Bendito Fogão, onde está só a API.
- **FR-012**: Antes e depois de cada mudança do Bendito Fogão na VPS (montagem, publicação, restauração e troca), o FisioClinic MUST ser conferido no ar. IF ele não responder antes, THEN a mudança MUST NOT começar. IF ele deixar de responder depois, THEN a mudança MUST ser desfeita.
- **FR-013**: O trabalho na VPS MUST seguir a esteira do `Infra_vps`: os passos que exigem administrador da máquina, as mudanças no proxy de entrada, no usuário de publicação, nas redes e no firewall são feitos pelo responsável. O agente MUST NOT acessar a VPS, o Render, o Vercel, os bancos nem os segredos do GitHub.

#### Publicação de versões

- **FR-014**: A imagem da API da produção MUST ser construída fora da VPS, no GitHub Actions do `bendito-delivary-api`, a cada envio para a `main` depois dos testes verdes, identificada pelo commit e publicada em `ghcr.io/ramons02/bendito-delivary-api`, com visibilidade pública (decidido nas Clarifications).
- **FR-015**: A publicação da API na VPS MUST ser automática, no mesmo fluxo do FR-014, logo depois da imagem publicada: o fluxo MUST entrar por SSH na VPS com a conta `deploy` e a chave exclusiva da publicação do Bendito Fogão, cujo `command=` fixo com `restrict` só aceita `publicar <imagem>@sha256:<resumo>`, e o roteiro `publicar.sh` do `bendito-delivary-infra` MUST: conferir o FisioClinic (FR-012), baixar a imagem, fazer a cópia do FR-017, guardar a versão em uso, subir a nova, conferir a leitura aberta da marca pelo endereço do FR-003 (`CONFERIR_API`) em até 120 segundos e, IF a conferência falhar, THEN voltar sozinho à versão anterior. Qualquer saída diferente de sucesso do `publicar.sh` MUST deixar o fluxo vermelho. Duas publicações MUST NOT correr ao mesmo tempo.
- **FR-016**: O banco da produção MUST ser atualizado junto com a API: as migrations do Flyway que a imagem nova traz rodam quando ela sobe, sobre os dados existentes, que MUST permanecer. O banco MUST NOT ser recriado nem esvaziado por uma publicação. A volta à versão anterior troca só a imagem e MUST NOT desfazer migration; desfazer dados só pela restauração de uma cópia, por decisão do responsável.
- **FR-017**: Antes de trocar a imagem, o `publicar.sh` MUST fazer uma cópia local completa do banco na própria VPS, em pasta só da conta `deploy`, que MUST manter só as 3 mais recentes (A confirmar nas Clarifications). Essa cópia é o ponto de volta da publicação e não substitui a cópia de segurança do FR-022. IF a cópia falhar, THEN a imagem MUST NOT ser trocada e o fluxo MUST ficar vermelho.
- **FR-018**: A publicação da tela da produção MUST ser automática: a cada envio para a `main` do `bendito-delivary-app`, o GitHub Actions MUST rodar os testes do app e, verdes, conferir que a leitura aberta da marca da API da produção (`CONFERIR_API`, tirado do destino de `vercel.producao.json`) responde `200` e só então publicar com `vercel deploy --prod --local-config vercel.producao.json` no projeto `bendito-fogao`. IF a API não responder `200`, THEN nada MUST ser publicado e o fluxo MUST ficar vermelho. A promoção MUST ser feita primeiro na API e, com o fluxo dela verde, depois no app (Clarifications). O roteiro `publicar-tela.js` do FR-007 continua sendo a publicação da homologação e a publicação manual de reserva da produção.
- **FR-019**: Os segredos dos fluxos de publicação MUST ficar num environment `producao` do GitHub em cada repositório, cadastrados só pelo responsável e nunca vistos nem gravados pelo agente: no `bendito-delivary-api`, a chave privada da publicação, o endereço da VPS e o `known_hosts` dela; no `bendito-delivary-app`, `VERCEL_TOKEN`, `VERCEL_ORG_ID` e `VERCEL_PROJECT_ID`. O environment MUST aceitar só o ramo `main` e MUST NOT exigir aprovação manual: a promoção para a `main` é a aprovação. Os fluxos MUST NOT mostrar valor secreto no registro da execução.
- **FR-020**: Cada publicação na produção MUST ser conferida pela leitura aberta da marca e pelo commit no ar (o commit da imagem, mostrado pelo `publicar.sh` no registro do fluxo da API, e o commit da tela, mostrado no registro do fluxo do app ou pelo `publicar-tela.js`), sem gravar dados de teste.
- **FR-021**: Uma versão nova MUST chegar à produção só depois de passar pela homologação e ser promovida da `dev` para a `main` por pedido do responsável (Artigo X).

#### Cópia de segurança

- **FR-022**: A cópia de segurança do banco da produção MUST ser feita por roteiro, sem serviço pago e sem agendamento, sempre que o responsável ou o cliente pedir: o `pg_dump` completo, cifrado na VPS com uma chave `age` própria da produção do Bendito Fogão, e a conferência do FR-031 tirada no mesmo momento, também cifrada, baixados para a máquina do responsável. Nenhum arquivo da cópia MUST ficar na VPS, e nada sem cifra MUST sair dela. Cada execução MUST deixar no diário do sistema da VPS o resultado e o tamanho, sem nenhum dado do banco.
- **FR-023**: As cópias de segurança MUST ficar fora da VPS, na máquina do responsável e onde mais ele decidir; quantas guardar é decisão dele. A cópia MUST ser feita ao menos: no ensaio da troca, logo depois da troca aceita (FR-035) e antes de cada mudança de infraestrutura na VPS.
- **FR-024**: O cliente MUST baixar todo mês a planilha CSV do histórico (HU-011) e guardá-la como cópia própria, e também antes da troca. O download só lê; o sistema não guarda o arquivo.
- **FR-025**: A restauração de uma cópia feita pelo roteiro do FR-022 MUST ser testada num banco descartável à parte, sem tocar o banco da produção, com a conferência do FR-031 igual à guardada junto da cópia: uma vez antes da troca de 27/12/2026 e de novo depois de cada mudança de infraestrutura na VPS. A chave privada MUST ser informada pelo responsável só durante o teste, sem ficar gravada na VPS.

#### Troca dos dados (domingo)

- **FR-026**: A troca MUST ser feita no domingo 27/12/2026, fora do horário de vendas, combinada com o cliente, com reserva no domingo 03/01/2027, começando antes do horário de expiração do banco da homologação mostrado no painel do Render. Antes da janela, o cliente MUST baixar o CSV dos fechamentos (HU-011) como cópia própria. Até a troca, a homologação MUST continuar sendo o ambiente do cliente; durante a troca, ninguém MUST usar a homologação.
- **FR-027**: Antes da janela, o responsável MUST fazer um ensaio completo da troca num banco à parte da VPS (cópia da homologação só de leitura, restauração e conferência), medir o tempo e apagar o banco do ensaio ao fim.
- **FR-028**: A janela MUST começar só com: a API da `main` publicada na VPS com as mesmas migrations da `dev` publicada na homologação; a produção conferida (Histórias 1 e 2); a cópia de segurança e a restauração testadas (História 3); e o FisioClinic no ar. Faltando uma delas, a troca MUST ser remarcada.
- **FR-029**: A cópia da homologação MUST ser feita só de leitura (sessão do banco com transação só de leitura), por inteiro (contas, marca, cardápio, pedidos, lançamentos, dias e o histórico das migrations), sem alterar nada na homologação.
- **FR-030**: A restauração MUST ser feita no banco da produção recriado vazio, com a API parada, de modo que nenhum dado anterior à troca, inclusive a conta inicial de teste, permaneça.
- **FR-031**: Depois da restauração, a conferência MUST mostrar iguais na homologação e na produção: a quantidade de linhas de contas, marca, itens do cardápio, pedidos, itens de pedido, lançamentos e dias; a última migration aplicada; o momento do lançamento registrado por último; e, para cada dia, a data de início, o estado, a quantidade de lançamentos, o total de vendas, o total de despesas e o total de sangrias não estornados e a quantidade de estornados. A comparação MUST ser feita por arquivo, sem diferença nenhuma.
- **FR-032**: As contas MUST ir com os mesmos usuários, situações e resumos de senha: o cliente entra na produção com o mesmo usuário e a mesma senha que usava.
- **FR-033**: Os dois atalhos do computador do balcão (`caixa-bendito-fogao.bat` e `configurar-impressao.bat`) MUST passar a abrir `https://bendito-fogao.vercel.app`, e os favoritos da homologação MUST ser retirados do balcão. A impressão MUST ser conferida pela reimpressão de um pedido já existente, sem gravar nada.
- **FR-034**: IF a conferência do FR-031 ou a entrada do cliente falhar, THEN a troca MUST ser desfeita: os atalhos voltam ao endereço da homologação, a homologação volta a ser usada sem perda de dados (nada foi gravado nela), o banco da produção é esvaziado e uma nova data é marcada. O ponto sem volta MUST ser o primeiro lançamento real na produção; depois dele, correções seguem na produção.
- **FR-035**: Logo depois da troca aceita, o responsável MUST fazer uma cópia de segurança pelo roteiro do FR-022.

#### Depois da troca

- **FR-036**: Depois da troca, a produção MUST ser o único ambiente com dados reais em uso. Até o fim do primeiro dia de uso, o responsável MUST conferir que a homologação não mudou depois da cópia: a conferência do FR-031, tirada só de leitura, MUST ser igual à de domingo. O destino dos dados da homologação é decidido pelo responsável (A confirmar nas Clarifications); até a decisão, nenhum teste MUST gravar na homologação.
- **FR-037**: O `bendito-delivary-infra` MUST passar a descrever a hospedagem da produção no `README.md` e no `variaveis.md` e MUST guardar os roteiros de montagem, publicação, cópia, restauração de teste e troca, sem valores secretos.

### Entidades-Chave

- **Ambiente**: homologação ou produção, cada um com ramo, projeto do Vercel, configuração de repasse, API, banco e segredos próprios.
- **Versão publicada**: o commit da tela e a imagem da API (resumo `sha256` e commit) em uso num ambiente, e a versão anterior, guardada para a volta.
- **Cópia de segurança**: arquivo cifrado com o banco completo da produção, com data e hora no nome, baixado para fora da VPS junto da conferência tirada no mesmo momento, também cifrada.
- **Conferência**: a lista de contagens e de totais por dia do FR-031, tirada de um banco, para comparar dois bancos.
- **Janela da troca**: data combinada, horário de congelamento, horário da cópia e resultado (aceita ou desfeita).

## Critérios de Sucesso (obrigatório)

### Resultados Mensuráveis

- **SC-001**: A página inicial da produção abre em `https://bendito-fogao.vercel.app` com conexão segura, e 100% das chamadas da API da produção chegam à VPS, provado pela entrada com uma conta que só existe no banco da VPS.
- **SC-002**: Nenhuma porta de banco responde de fora da VPS, em 100% das conferências.
- **SC-003**: O FisioClinic responde antes e depois de 100% das mudanças do Bendito Fogão na VPS.
- **SC-004**: 100% das cópias de segurança pedidas chegam cifradas à máquina do responsável, com a conferência junto, e nenhuma deixa arquivo na VPS.
- **SC-005**: Em 100% dos testes de restauração, a conferência do banco restaurado é igual à da produção no momento da cópia.
- **SC-006**: Na troca, a conferência da produção é igual à da homologação em 100% das linhas, e a cópia, a restauração e a conferência duram juntas no máximo o tempo medido no ensaio mais 30 minutos.
- **SC-007**: 100% das contas ativas da homologação entram na produção com o mesmo usuário e a mesma senha.
- **SC-008**: Em 100% das promoções da `dev` para a `main`, a produção continua apontando para a VPS e a homologação para o Render.
- **SC-009**: Nenhum valor secreto aparece em nenhum repositório nem no registro das execuções dos fluxos de publicação, em 100% das buscas de conferência.
- **SC-010**: Em 100% das promoções para a `main` com os testes verdes, a produção é publicada sem nenhum passo manual: a API em até 20 minutos depois do envio para a `main` da API, e a tela em até 20 minutos depois do envio para a `main` do app.
- **SC-011**: Em 100% das publicações da API em que a versão nova não responde, a versão anterior está de novo no ar ao fim do fluxo, e o fluxo fica vermelho.
- **SC-012**: 100% das publicações da API têm uma cópia local do banco feita antes da troca da imagem, e nunca há mais de 3 cópias locais guardadas.

## Assumptions

- A VPS tem folga de memória para mais uma API e um banco: o `Infra_vps` mede o consumo real na spec 009 dele (T081), e os limites desta composição são conferidos na montagem.
- O projeto `bendito-fogao` do Vercel já foi criado pelo responsável (11/12/2026) na conta dele no Vercel, sem ligação ao GitHub, como a homologação: as duas telas são publicadas pela linha de comando, a da produção pelo fluxo do GitHub Actions com o token do environment `producao`.
- Os três repositórios de código são públicos no GitHub, então o environment `producao`, os segredos dele e a regra de ramo do environment estão disponíveis no plano gratuito.
- A porta SSH da VPS aceita conexão dos executores do GitHub Actions, que não têm endereço de saída fixo. Se o firewall do `Infra_vps` restringe o SSH por origem, isso precisa ser tratado na emenda de lá.
- O banco da homologação no Render aceita conexão externa com o endereço externo do painel do Render, usado só na leitura de domingo e no ensaio, a partir da máquina do responsável.
- A máquina do responsável tem Docker, `age`, `ssh` e o cliente do PostgreSQL 17, para baixar a cópia, testar a restauração e copiar a homologação; a conta de administrador dele na VPS pode rodar comandos como `deploy`.
- O banco da produção usa PostgreSQL 17, a mesma versão do Render, para a cópia restaurar sem conversão.
- A API não muda: a leitura aberta da marca (`GET /api/v1/marca`, spec 024) serve de conferência de que a API está no ar. O Flyway da API já roda na subida (`spring.flyway.enabled: true`): depois da restauração ele só confere as migrations já aplicadas, e em cada publicação aplica as novas.
- Nenhuma tela muda, por isso não há teste Playwright novo nem mudança no protótipo (Artigos IX e XI).
- Monitoramento com alertas, domínio próprio, plano pago do Vercel, impressão pelo celular e a migração da homologação para fora do Render estão fora do escopo, conforme a HU.
