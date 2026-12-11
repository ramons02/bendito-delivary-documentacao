# Guia rápido: Publicar a produção

Cenários para conferir a produção de ponta a ponta. Todos são executados pelo responsável: o agente não acessa a VPS, o Render, o Vercel nem os bancos. Cada cenário diz os testes automatizados que cobrem os roteiros usados nele. Nenhum cenário grava na homologação, que tem dados reais do cliente. Os cenários 1 a 10 e o 15 são os portões do [roteiro da troca](./contracts/roteiro-da-troca.md); o 11 é a janela do domingo 27/12/2026; o 12 e o 13, o depois; o 14, toda promoção depois da troca.

## Preparação

- Pedidos de merge do app, da API e da infra desta spec mesclados na `dev`; a infra promovida para a `main` e instalada na VPS, com o `bendito-banco` no ar.
- Passos do responsável na VPS feitos pela esteira do `Infra_vps` (emenda, bloco do Caddy, rede `bendito_borda`, chave pública da publicação no `authorized_keys` do `deploy`).
- Environment `producao` criado no `bendito-delivary-api` e no `bendito-delivary-app`, só para a `main`, sem aprovação manual, com os segredos do [contrato da publicação automática](./contracts/publicacao-automatica.md) cadastrados pelo responsável.
- `.env` gravado com `gravar-env.sh`, com uma conta inicial da produção (`ADMIN_USUARIO` e `ADMIN_SENHA_HASH`) cuja senha é diferente de todas as da homologação.
- Uma máquina fora da VPS com `nc` (ou equivalente) para o cenário 3.

## Cenário 1: a tela da produção abre com conexão segura (História 1)

1. Com o fluxo da API verde (cenário 5), promova a `dev` para a `main` no app. Sem nenhum outro passo, o fluxo `Publicar a produção` do app roda os testes, confere que a API da produção responde e publica. Veja no resumo da execução `Ambiente: producao`, `Projeto: bendito-fogao` e `Commit: <commit da main>`.
2. Abra `https://bendito-fogao.vercel.app`: página inicial com a marca e o cadeado.

Automatizado: `publicarProducao.test.js`, `vercelAmbientes.test.js`.

## Cenário 2: a entrada prova que as chamadas vão para a VPS (História 1)

1. Entre com a conta inicial da produção. A sessão abre: essa conta só existe no banco da VPS, então a chamada não foi ao Render.
2. Confira o diário da `bendito-api` na VPS: a entrada aparece com a hora do passo 1.
3. Saia. Nenhum lançamento é feito.

Automatizado: `vercelAmbientes.test.js` (destino da produção na VPS).

## Cenário 3: banco fechado e só HTTPS (História 1)

1. Da máquina de fora, tente a porta 5432 da VPS: recusada ou sem resposta.
2. Confira a composição: nenhum `ports:`; o banco só na rede `bendito_interna`.
3. Abra `http://<IP>.sslip.io/api/v1/marca`: redirecionamento para `https`, sem a identidade no corpo.
4. Abra `https://<IP>.sslip.io/api/v1/marca`: `200` com a identidade.

Automatizado: `testar-compose.sh`.

## Cenário 4: cada ambiente com a sua API, mesmo depois da promoção (História 5)

1. Confira na `main` e na `dev` do app que `vercel.json` aponta para o Render e `vercel.producao.json` para a VPS.
2. Na `dev`, rode `node scripts/publicar-tela.js producao`: recusa `A produção só é publicada da main.`, sem publicar.
3. Na `main` com um arquivo alterado e não gravado, rode o mesmo: recusa `Há mudanças não gravadas. Grave ou descarte antes de publicar.`.
4. Rode `node scripts/publicar-tela.js teste`: recusa `Ambiente desconhecido: use homologacao ou producao.`.
5. Na próxima promoção da `dev` para a `main`, deixe os fluxos publicarem e repita o cenário 2: continua na VPS.

Automatizado: `publicarTela.test.js`, `vercelAmbientes.test.js`.

## Cenário 5: promover a API publica sozinha, sem afetar o FisioClinic (Histórias 2 e 5)

1. Abra os endereços de `CONFERIR_OUTRO_SISTEMA`: respondem.
2. Promova a `dev` para a `main` na API. Sem nenhum outro passo, o fluxo `Publicar a produção` roda os testes, publica a imagem e, no job `publicacao`, chama o `publicar.sh` na VPS. Veja o job verde e, no registro, `Publicado: <resumo> (commit <commit>).`, com o commit da `main` da API.
3. Na primeira vez, se o job `publicacao` ficar vermelho porque a VPS não baixou a imagem (pacote ainda privado), deixe o pacote `ghcr.io/ramons02/bendito-delivary-api` público e repita só esse job. Nada mudou na VPS na tentativa vermelha.
4. Confira na VPS uma cópia local nova em `/opt/bendito/copias-locais/`, feita antes da troca da imagem.
5. Abra de novo os endereços do outro sistema: respondem.
6. Na VPS, como `deploy`, rode `publicar.sh ghcr.io/ramons02/bendito-delivary-api:latest`: recusa `Informe a imagem pelo resumo sha256.`, sem mudar nada.

Automatizado: `testar-publicar-producao.sh` (forma do fluxo), `testar-publicar.sh` (também a recusa com o outro sistema fora do ar e a cópia local de antes da publicação), `testar-copia-seguranca.sh`.

## Cenário 6: isolamento e limites (História 2)

1. Confira com `docker inspect` que o contêiner `bendito-api` está só nas redes `bendito_borda` e `bendito_interna`, e que de dentro dele o nome do banco do FisioClinic não resolve: sem caminho.
2. Confira os limites de memória e de processador dos dois serviços na composição em execução e o consumo real, contra a folga medida pelo `Infra_vps`.

Automatizado: `testar-compose.sh`.

## Cenário 7: cópia de segurança sob demanda, fora da VPS (História 3)

1. Na sua máquina, com `BENDITO_VPS_SSH` apontando para a sua conta de administrador na VPS, rode `baixar-copia.sh <pasta>`. Veja `Cópia baixada: bendito-prod-<data> (<bytes> bytes).` e, na pasta, `bendito-prod-<data>.dump.age` e `bendito-prod-<data>.conferencia.age` com `600`.
2. Na VPS, confira no diário `Cópia feita: ...` e que nenhum arquivo da cópia ficou em `/dev/shm` nem em outra pasta.
3. Tente abrir a cópia sem a chave privada: ilegível.

Automatizado: `testar-copia-seguranca.sh` (os dois modos do `copia-seguranca.sh` e o `baixar-copia.sh`).

## Cenário 8: restauração de teste (História 3)

Feito uma vez antes da troca de 27/12/2026 e de novo depois de cada mudança de infraestrutura na VPS.

1. Na sua máquina, rode `restaurar-teste.sh <pasta>/bendito-prod-<data>.dump.age <pasta>/bendito-prod-<data>.conferencia.age` com a cópia do cenário 7 e informe a chave privada quando pedida. Veja `Restauração conferida: igual.` e o tempo total.
2. Confira que o contêiner `bendito-restauro-teste`, os arquivos decifrados e a chave em `/dev/shm` sumiram.

Automatizado: `testar-restaurar-teste.sh`, `testar-conferencia.sh`.

## Cenário 9: cópias locais de antes da publicação e cópia do cliente (Histórias 3 e 5)

1. Depois de quatro publicações da API (promoções ou o job `publicacao` repetido), confira em `/opt/bendito/copias-locais/`: 3 cópias, as mais recentes, com `600` e dono `deploy`.
2. Confirme com o cliente que ele sabe baixar o CSV do histórico (HU-011) e que o baixa todo mês e antes da troca.

Automatizado: `testar-copia-seguranca.sh` (quatro cópias locais viram três; falha não apaga nenhuma), `testar-publicar.sh`.

## Cenário 10: ensaio da troca (História 4)

1. Rode `copiar-homologacao.sh <pasta do ensaio>` na sua máquina. Saem `homologacao.dump` e `homologacao-conferencia.txt`. Nada foi gravado na homologação: a sessão foi só de leitura.
2. Leve os dois arquivos para a VPS e rode `restaurar-teste.sh --arquivo-local homologacao.dump homologacao-conferencia.txt`. Veja `Restauração conferida: igual.` e anote o tempo.
3. Rode `restaurar-producao.sh --esvaziar` na produção ainda vazia, para treinar a volta: `Banco da produção esvaziado. API parada.`. Suba a API de novo repetindo o job `publicacao` da última execução do fluxo da API (mesma imagem): o `.env` ainda tem as contas iniciais, que são criadas de novo no banco vazio.
4. Apague os arquivos do ensaio.

Automatizado: `testar-copiar-homologacao.sh`, `testar-restaurar-teste.sh`, `testar-restaurar-producao.sh`, `testar-conferencia.sh`.

## Cenário 11: troca do domingo 27/12/2026 (História 4)

Antes: o cliente baixou o CSV dos fechamentos (HU-011) como cópia própria (portão P8), e nenhuma promoção para a `main` acontece até o fim da janela (portão P1).

Siga o [roteiro da troca](./contracts/roteiro-da-troca.md), passos 1 a 11. Ao fim:

1. `Produção restaurada e conferida.`: as contas, o cardápio, os pedidos, os lançamentos e os totais de cada dia são iguais aos da homologação.
2. Cada conta ativa do cliente entra com o mesmo usuário e a mesma senha.
3. O atalho do balcão abre `https://bendito-fogao.vercel.app` e a reimpressão de um pedido imprime o cupom como antes.
4. `Cópia baixada: ...` logo depois da troca, pelo `baixar-copia.sh`.
5. A cópia, a restauração e a conferência duraram juntas no máximo o tempo do ensaio mais 30 minutos.

Se algo falhar antes do passo 11, siga a volta do roteiro e confira que o cliente segue na homologação sem perda de dados; a reserva é o domingo 03/01/2027, antes do horário de expiração do banco da homologação no Render.

Automatizado: `testar-copiar-homologacao.sh`, `testar-restaurar-producao.sh`, `testar-gravar-env.sh`, `testar-conferencia.sh`.

## Cenário 12: depois da troca (Depois da troca)

1. Fim do primeiro dia: `copiar-homologacao.sh --so-conferencia <pasta nova>` e compare com `diff` a conferência nova com a `homologacao-conferencia.txt` de domingo: sem diferença, a homologação não mudou depois da cópia.
2. Apague as cópias da homologação da VPS e da sua máquina.
3. Até decidir o destino da homologação, nenhum teste grava nela.
4. Daí em diante: cópia de segurança com `baixar-copia.sh` quando você ou o cliente pedir e antes de cada mudança de infraestrutura, seguida do cenário 8 depois da mudança; o cliente baixa o CSV do histórico todo mês.

Automatizado: `testar-copiar-homologacao.sh`.

## Cenário 13: segredos, separação e documentação (FR-004, FR-008, FR-009, FR-037)

1. Busque nos quatro repositórios por senha, resumo BCrypt, chave privada `age`, chave privada SSH, token do Vercel e endereço de administrador da VPS: nada. Abra o registro das últimas execuções dos dois fluxos de publicação: nenhum valor secreto, só os nomes mascarados.
2. Confira no cofre que nenhum valor secreto da produção é igual a um da homologação, e no `.env` da produção que `CORS_ORIGENS` tem só `https://bendito-fogao.vercel.app` (FR-004 e FR-008).
3. Confira no `bendito-delivary-infra` o `README.md` e o `variaveis.md` com a hospedagem da produção e os roteiros em `producao/`.

Automatizado: `testar-gravar-env.sh` (nenhum valor na saída), `testar-instalar.sh` (`.env` nunca sobrescrito).

## Cenário 14: promoção que publica sozinha (História 5)

Vale para toda versão nova depois da primeira, inclusive depois da troca.

1. Promova a `dev` para a `main` na API. Acompanhe o fluxo `Publicar a produção`: `testes`, `imagem` e `publicacao` verdes, sem nenhum passo seu. No registro, `Publicado: <resumo> (commit <commit>).`.
2. Se a versão trouxer migration nova, confira na leitura aberta da marca que a API responde e, na tela, que os dados de antes continuam lá: as migrations rodaram na subida e os dados ficaram.
3. Só com o fluxo da API verde, promova a `dev` para a `main` no app. O fluxo do app confere que `https://<IP>.sslip.io/api/v1/marca` responde `200` e publica a tela. No resumo da execução, `Commit:` com o commit da `main` do app.
4. Repita o cenário 2 com uma conta existente, sem gravar nada: a tela nova fala com a API nova na VPS.
5. A homologação não mudou: `dev` segue indo para o Render e para o `bendito-fogao-homolog`.

Automatizado: `testar-publicar-producao.sh`, `publicarProducao.test.js`, `testar-publicar.sh`.

## Cenário 15: volta automática (História 5)

Feito antes da troca, com a produção ainda vazia, para provar a volta sem risco a dados reais.

1. Na VPS, troque em `conferencias.env` o `CONFERIR_API` para um caminho que não existe, como `https://<IP>.sslip.io/api/v1/inexistente`, que nunca responde `200`.
2. No GitHub, repita o job `publicacao` da última execução verde do fluxo da API (mesma imagem).
3. Veja o job vermelho e, no registro, `A versão nova não respondeu. A anterior voltou.`. Confira em `imagem.env` que `IMAGEM_ATUAL` é a anterior, e que uma cópia local nova foi feita em `/opt/bendito/copias-locais/`.
4. Devolva o `CONFERIR_API` certo e repita o job: verde, `Publicado: ...`.
5. Abra os endereços do outro sistema: respondem.

Automatizado: `testar-publicar.sh` (códigos 4, 5 e 6 e a volta à anterior).
