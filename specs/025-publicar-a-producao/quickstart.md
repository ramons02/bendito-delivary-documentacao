# Guia rápido: Publicar a produção

Cenários para conferir a produção de ponta a ponta. Todos são executados pelo responsável: o agente não acessa a VPS, o Render, o Vercel nem os bancos. Cada cenário diz os testes automatizados que cobrem os roteiros usados nele. Nenhum cenário grava na homologação, que tem dados reais do cliente. Os cenários 1 a 10 são os portões do [roteiro da troca](./contracts/roteiro-da-troca.md); o 11 é a janela de domingo; o 12 e o 13, o depois.

## Preparação

- Pedidos de merge do app, da API e da infra desta spec mesclados na `dev` e promovidos para a `main`.
- Passos do responsável na VPS feitos pela esteira do `Infra_vps` (emenda, bloco do Caddy, rede `bendito_borda`, chave de publicação).
- `.env` gravado com `gravar-env.sh`, com uma conta inicial da produção (`ADMIN_USUARIO` e `ADMIN_SENHA_HASH`) cuja senha é diferente de todas as da homologação.
- Uma máquina fora da VPS com `nc` (ou equivalente) para o cenário 3.

## Cenário 1: a tela da produção abre com conexão segura (História 1)

1. Publique a tela com `node scripts/publicar-tela.js producao` na `main` do app. Veja `Ambiente: producao`, `Projeto: bendito-fogao-caixa` e `Commit: <commit da main>`.
2. Abra `https://bendito-fogao-caixa.vercel.app`: página inicial com a marca e o cadeado.

Automatizado: `publicarTela.test.js`, `vercelAmbientes.test.js`.

## Cenário 2: a entrada prova que as chamadas vão para a VPS (História 1)

1. Entre com a conta inicial da produção. A sessão abre: essa conta só existe no banco da VPS, então a chamada não foi ao Render.
2. Confira o diário da `bendito-api` na VPS: a entrada aparece com a hora do passo 1.
3. Saia. Nenhum lançamento é feito.

Automatizado: `vercelAmbientes.test.js` (destino da produção na VPS).

## Cenário 3: banco fechado e só HTTPS (História 1)

1. Da máquina de fora, tente a porta 5432 da VPS: recusada ou sem resposta.
2. Confira a composição: nenhum `ports:`; o banco só na rede `bendito_interna`.
3. Abra `http://bendito-api.optisw.com/api/v1/marca`: redirecionamento para `https`, sem a identidade no corpo.
4. Abra `https://bendito-api.optisw.com/api/v1/marca`: `200` com a identidade.

Automatizado: `testar-compose.sh`.

## Cenário 4: cada ambiente com a sua API, mesmo depois da promoção (História 5)

1. Confira na `main` e na `dev` do app que `vercel.json` aponta para o Render e `vercel.producao.json` para a VPS.
2. Na `dev`, rode `node scripts/publicar-tela.js producao`: recusa `A produção só é publicada da main.`, sem publicar.
3. Na `main` com um arquivo alterado e não gravado, rode o mesmo: recusa `Há mudanças não gravadas. Grave ou descarte antes de publicar.`.
4. Rode `node scripts/publicar-tela.js teste`: recusa `Ambiente desconhecido: use homologacao ou producao.`.
5. Na próxima promoção da `dev` para a `main`, publique a produção e repita o cenário 2: continua na VPS.

Automatizado: `publicarTela.test.js`, `vercelAmbientes.test.js`.

## Cenário 5: publicar a API sem afetar o FisioClinic (Histórias 2 e 5)

1. Abra os endereços de `CONFERIR_OUTRO_SISTEMA`: respondem.
2. Da sua máquina, rode `ssh -i <chave do Bendito> deploy@<VPS> publicar ghcr.io/ramons02/bendito-delivary-api@sha256:<resumo da main>`, que chama o `publicar.sh`. Veja `Publicado: <resumo> (commit <commit>).` e confira que o commit é o da `main` da API.
3. Abra de novo os endereços do outro sistema: respondem.
4. Repita com uma imagem sem resumo (`...:latest`): recusa `Informe a imagem pelo resumo sha256.`.

Automatizado: `testar-publicar.sh` (também a volta à versão anterior quando a nova não responde, e a recusa com o outro sistema fora do ar).

## Cenário 6: isolamento e limites (História 2)

1. Confira com `docker inspect` que o contêiner `bendito-api` está só nas redes `bendito_borda` e `bendito_interna`, e que de dentro dele o nome do banco do FisioClinic não resolve: sem caminho.
2. Confira os limites de memória e de processador dos dois serviços na composição em execução e o consumo real, contra a folga medida pelo `Infra_vps`.

Automatizado: `testar-compose.sh`.

## Cenário 7: cópia diária fora da VPS (História 3)

1. Rode `copia-seguranca.sh` à mão. Veja no diário `Cópia enviada: bendito-prod-<data>.dump.age (<bytes> bytes).`.
2. No dia seguinte, depois das 03:00, confira no R2 uma cópia nova, e no diário a execução do agendamento.
3. Tente abrir a cópia sem a chave privada: ilegível.

Automatizado: `testar-copia-seguranca.sh`.

## Cenário 8: restauração de teste (História 3)

1. Rode `restaurar-teste.sh` e informe a chave privada quando pedida. Ele restaura a cópia mais recente e a compara com a conferência guardada junto dela. Veja `Restauração conferida: igual.` e o tempo total.
2. Confira que o contêiner `bendito-restauro-teste` e a chave em `/dev/shm` sumiram.

Automatizado: `testar-restaurar-teste.sh`, `testar-conferencia.sh`.

## Cenário 9: só as 7 cópias mais recentes (História 3)

1. Depois de 8 dias de cópias (ou 8 execuções à mão), confira no R2: 7 cópias, cada uma com a sua conferência, sem as mais antigas.

Automatizado: `testar-copia-seguranca.sh` (oito cópias viram sete; falha de envio não apaga nada).

## Cenário 10: ensaio da troca (História 4)

1. Rode `copiar-homologacao.sh <pasta do ensaio>` na sua máquina. Saem `homologacao.dump` e `homologacao-conferencia.txt`. Nada foi gravado na homologação: a sessão foi só de leitura.
2. Leve os dois arquivos para a VPS e rode `restaurar-teste.sh --arquivo-local homologacao.dump homologacao-conferencia.txt`. Veja `Restauração conferida: igual.` e anote o tempo.
3. Rode `restaurar-producao.sh --esvaziar` na produção ainda vazia, para treinar a volta: `Banco da produção esvaziado. API parada.`. Suba a API de novo com `publicar.sh` e a imagem em uso: o `.env` ainda tem as contas iniciais, que são criadas de novo no banco vazio.
4. Apague os arquivos do ensaio.

Automatizado: `testar-copiar-homologacao.sh`, `testar-restaurar-teste.sh`, `testar-restaurar-producao.sh`, `testar-conferencia.sh`.

## Cenário 11: troca de domingo (História 4)

Siga o [roteiro da troca](./contracts/roteiro-da-troca.md), passos 1 a 11. Ao fim:

1. `Produção restaurada e conferida.`: as contas, o cardápio, os pedidos, os lançamentos e os totais de cada dia são iguais aos da homologação.
2. Cada conta ativa do cliente entra com o mesmo usuário e a mesma senha.
3. O atalho do balcão abre `https://bendito-fogao-caixa.vercel.app` e a reimpressão de um pedido imprime o cupom como antes.
4. `Cópia enviada: ...` logo depois da troca.
5. A cópia, a restauração e a conferência duraram juntas no máximo o tempo do ensaio mais 30 minutos.

Se algo falhar antes do passo 11, siga a volta do roteiro e confira que o cliente segue na homologação sem perda de dados.

Automatizado: `testar-copiar-homologacao.sh`, `testar-restaurar-producao.sh`, `testar-gravar-env.sh`, `testar-conferencia.sh`.

## Cenário 12: depois da troca (Depois da troca)

1. Fim do primeiro dia: `copiar-homologacao.sh --so-conferencia <pasta nova>` e compare com `diff` a conferência nova com a `homologacao-conferencia.txt` de domingo: sem diferença, a homologação não mudou depois da cópia.
2. Apague as cópias da homologação da VPS e da sua máquina.
3. Até decidir o destino da homologação, nenhum teste grava nela.

Automatizado: `testar-copiar-homologacao.sh`.

## Cenário 13: segredos, separação e documentação (FR-004, FR-008, FR-009, FR-033)

1. Busque nos quatro repositórios por senha, resumo BCrypt, chave privada `age` e credencial do R2: nada.
2. Confira no cofre que nenhum valor secreto da produção é igual a um da homologação, e no `.env` da produção que `CORS_ORIGENS` tem só `https://bendito-fogao-caixa.vercel.app` (FR-004 e FR-008).
3. Confira no `bendito-delivary-infra` o `README.md` e o `variaveis.md` com a hospedagem da produção e os roteiros em `producao/`.

Automatizado: `testar-gravar-env.sh` (nenhum valor na saída), `testar-instalar.sh` (`.env` nunca sobrescrito).
