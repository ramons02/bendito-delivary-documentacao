# Guia rápido: Configuração do sistema

Cenários para conferir a funcionalidade de ponta a ponta. Os cenários 1 a 15 rodam contra a homologação ou um ambiente local com a API e o app; o 16 roda no protótipo. Cada cenário diz o teste automatizado que o cobre. Execute em sequência: os cenários que desativam ou trocam a senha usam contas criadas no próprio guia, nunca a conta principal.

## Preparação

- API com banco vazio e as variáveis `ADMIN_USUARIO=admin`, `ADMIN_SENHA_HASH` (resumo de uma senha de teste) e `ADMIN_CONTAS_EXTRAS` com uma conta `caixa`. No desenvolvimento local em `http`, `SESSAO_COOKIE_SEGURO=false`.
- Dois navegadores (A e B) ou uma janela anônima.
- Uma imagem PNG de até 1 MB (`logo-nova.png`), uma JPEG de mais de 1 MB (`logo-grande.jpg`) e um arquivo de texto renomeado para `falsa.png`.
- Um dia em andamento com um pedido registrado (spec 015), para os cenários 12 e 15.

## Cenário 1: contas iniciais com o banco vazio (História 1)

1. Suba a API. Confira no banco duas linhas em `conta_admin`, `admin` e `caixa`, ativas, e no log `Contas iniciais criadas a partir do ambiente: 2.`.
2. No navegador A, entre com `admin`. Entra nas vendas do dia.

Automatizado: `ContasIniciaisIT.java`, `SemeadorContasIniciaisTest.java`, `ContasIniciaisTest.java`, `SessaoContaIT.java`.

## Cenário 2: banco com contas e outras variáveis (História 1)

1. Pare a API, troque `ADMIN_SENHA_HASH` por outro resumo e retire `ADMIN_CONTAS_EXTRAS`. Suba de novo: sobe, e `admin` continua entrando com a senha antiga.
2. Pare, retire também `ADMIN_USUARIO` e `ADMIN_SENHA_HASH`. Suba: sobe normalmente.
3. Com banco vazio e sem `ADMIN_USUARIO`, a API não sobe e o log diz `A variável ADMIN_USUARIO não está configurada.`.

Automatizado: `ContasIniciaisIT.java`, `SemeadorContasIniciaisTest.java`. O texto das variáveis no repositório de infra é conferido no pedido 5.

## Cenário 3: abrir a configuração (História 2)

1. No navegador A, toque em `Configuração` no topo. Veja `Minha conta`, `Contas` e (depois do pedido 4) `Identidade da marca`. O botão fica marcado; `Vendas do dia` volta ao caixa.

Automatizado: `ConfiguracaoPage.test.jsx`, `CabecalhoConfiguracao.test.jsx`, `configuracao-minha-conta-desktop.spec.js`, `configuracao-minha-conta-mobile.spec.js`.

## Cenário 4: trocar a própria senha (História 2)

1. Com `admin` no navegador A, crie pela lista a conta `teste1` com a senha `senha-inicial-1`. Entre com ela no navegador B e no navegador A (saia do `admin` antes).
2. No A, em `Trocar senha`, informe a senha atual, `senha-nova-123` duas vezes e `Salvar senha`. Veja `Senha alterada. As outras sessões desta conta foram encerradas.` e continue no sistema.
3. No B, toque em qualquer aba: vai à página inicial. Entre com `senha-nova-123`: entra.
4. Tente `curta1` (menos de 8), a mesma senha atual como nova e a confirmação diferente: cada uma mostra a mensagem do campo.

Automatizado: `MinhaContaControllerIT.java`, `MinhaContaServiceTest.java`, `ContaValidationTest.java`, `MinhaConta.test.jsx`, `validacaoConta.test.js`, `configuracao-minha-conta-desktop.spec.js`, `configuracao-minha-conta-mobile.spec.js`.

## Cenário 5: senha atual errada e bloqueio (História 2)

1. Em `Trocar senha`, informe uma senha atual errada: `Senha atual incorreta.`, nada muda, continua no sistema.
2. Erre mais três vezes em Minha conta e, numa janela anônima, uma vez no login: na quinta, a mensagem do bloqueio aparece onde a quinta foi feita.
3. Durante os 30 segundos, `Salvar senha` com a senha certa mostra `Muitas tentativas erradas. O login está bloqueado por N segundos.`; o resto da configuração funciona.

Automatizado: `MinhaContaControllerIT.java`, `MinhaContaServiceTest.java`, `ControleTentativasTest.java`, `MinhaConta.test.jsx`, `configuracao-minha-conta-desktop.spec.js`.

## Cenário 6: trocar o próprio usuário (História 2)

1. Em `Trocar usuário`, informe `caixa` e a senha atual: `Este usuário já está em uso.`.
2. Informe o próprio usuário em maiúsculas (`TESTE1`): `Informe um usuário diferente do atual.`.
3. Informe `  Teste.Um ` e a senha atual: `Usuário alterado. As outras sessões desta conta foram encerradas.` e `Usuário atual: teste.um`. A sessão do B termina; a próxima entrada usa `teste.um`.

Automatizado: `MinhaContaControllerIT.java`, `MinhaContaServiceTest.java`, `MinhaConta.test.jsx`, `configuracao-minha-conta-desktop.spec.js`, `configuracao-minha-conta-mobile.spec.js`.

## Cenário 7: criar conta e entrar (História 3)

1. Entre com `admin` no A. Em `Nova conta`, crie `ana` com `senha-da-ana-1`. Veja `Conta criada.` e `ana` na lista, `Ativa`, `Nunca entrou`.
2. No B, entre com `ANA ` e a senha: entra. No A, toque em `Vendas do dia` e de novo em `Configuração`: a lista relida mostra o último acesso de `ana`.
3. Tente criar `ana` de novo: `Este usuário já está em uso.`.

Automatizado: `ContaControllerIT.java`, `ContaServiceTest.java`, `ContasAdministrador.test.jsx`, `configuracao-contas-desktop.spec.js`, `configuracao-contas-mobile.spec.js`.

## Cenário 8: desativar uma conta logada (História 3)

1. Com `ana` logada no B, no A toque em `Desativar` de `ana` e confirme: `Conta desativada.`, `ana` continua na lista como `Desativada`.
2. No B, toque em qualquer aba: vai à página inicial. Entre com `ana` e a senha certa: `Usuário ou senha incorretos.`.
3. Na lista do A, a linha do `admin` tem `Você` e nenhuma ação.
4. Pela API, `POST /api/v1/contas/<id do admin>/desativacao` com a sessão do `admin`: `422` `Você não pode desativar a sua própria conta.`.

Automatizado: `ContaControllerIT.java`, `SessaoContaIT.java`, `ContasAdministrador.test.jsx`, `configuracao-contas-desktop.spec.js`, `configuracao-contas-mobile.spec.js`.

## Cenário 9: reativar e redefinir a senha (História 3)

1. No A, `Redefinir senha` de `ana`: `senha-nova-ana` duas vezes e `Salvar senha`. Veja `Senha redefinida. As sessões abertas dessa conta foram encerradas.`.
2. `Reativar` de `ana`: `Conta reativada.`. No B, entre com `senha-nova-ana`: entra.
3. Com `ana` logada no B, redefina de novo no A: a próxima ação do B leva à página inicial.

Automatizado: `ContaControllerIT.java`, `ContaServiceTest.java`, `ContasAdministrador.test.jsx`, `configuracao-contas-desktop.spec.js`, `configuracao-contas-mobile.spec.js`.

## Cenário 10: duas desativações cruzadas (caso de borda)

Só automatizado: duas contas, cada uma desativando a outra ao mesmo tempo; uma recebe `200` e a outra `401`, e sobra uma conta ativa. Também duas criações simultâneas com o mesmo usuário. `ContaConcorrenciaIT.java`.

## Cenário 11: identidade nova na página inicial (História 4)

1. Em `Identidade da marca`, escolha `logo-nova.png` e veja a prévia. Troque o nome para `Casa da Ana`, o lema para `Comida de verdade` e a cor para `Verde erva`. `Salvar identidade`: `Identidade salva.`; o topo e os botões principais mudam na hora.
2. Saia. A página inicial e o login mostram a logo nova, `Casa da Ana`, `Comida de verdade`, `Acesse o caixa do Casa da Ana`, os botões verdes e o título da aba `Casa da Ana Caixa`.
3. Pela API, sem sessão, `GET /api/v1/marca` responde `200`; `PUT /api/v1/marca` responde `401`.

Automatizado: `MarcaControllerIT.java`, `MarcaServiceTest.java`, `RotasProtegidasIT.java`, `IdentidadeMarca.test.jsx`, `AppMarca.test.jsx`, `MarcaAplicada.test.jsx`, `configuracao-marca-desktop.spec.js`, `configuracao-marca-mobile.spec.js`, `marca-aplicada-desktop.spec.js`, `marca-aplicada-mobile.spec.js`.

## Cenário 12: telefones novos no cupom (História 4)

1. Troque `WhatsApp 1 (opcional)` para `(62) 98111-2222` e limpe `WhatsApp 2 (opcional)`. Salve.
2. Em Pedidos, reimprima o pedido da preparação: o cupom mostra `WhatsApp 62 98111-2222` acima do lema e mais nenhuma linha de WhatsApp. As mensagens do WhatsApp e o cardápio para enviar usam `Casa da Ana`.

Automatizado: `MarcaAplicada.test.jsx`, `CupomPedido.test.jsx`, `marca-aplicada-desktop.spec.js`, `marca-aplicada-mobile.spec.js`.

## Cenário 13: restaurar o padrão (História 4)

1. `Restaurar padrão`, depois `Cancelar`: nada muda.
2. `Restaurar padrão` e `Restaurar`: o formulário volta a `Bendito Fogão`, `Feito no dia, feito com amor!`, `62994007655`, `62993239352`, `benditofogaocaseiro2026`, `Laranja chama` e a logo padrão; `Identidade padrão restaurada.`.

Automatizado: `MarcaControllerIT.java`, `MarcaServiceTest.java`, `IdentidadeMarca.test.jsx`, `configuracao-marca-desktop.spec.js`, `configuracao-marca-mobile.spec.js`.

## Cenário 14: recusas da identidade (História 4)

1. Escolha `logo-grande.jpg`: `A imagem pode ter no máximo 1 MB.`. Escolha `falsa.png`: `Envie uma imagem PNG, JPEG ou WebP.`. A logo atual continua.
2. Nome vazio, lema com 81 caracteres, `WhatsApp 1 (opcional)` com `12345` e Instagram `ana souza`: cada um mostra a mensagem do campo e o foco vai ao primeiro.

Automatizado: `MarcaValidationTest.java`, `MarcaControllerIT.java`, `validacaoMarca.test.js`, `IdentidadeMarca.test.jsx`, `configuracao-marca-desktop.spec.js`.

## Cenário 15: dados gravados não mudam (História 4)

1. Antes e depois de salvar e restaurar a identidade, compare o total do dia, a lista de pedidos e a venda do pedido da preparação: iguais.

Automatizado: `MarcaControllerIT.java` (contagens de `pedido` e `lancamento` antes e depois).

## Cenário 16: protótipo

1. No protótipo, entre com a conta de demonstração, abra `Configuração`, crie uma conta, desative-a e confira que ela não entra; troque nome, WhatsApp e cor e confira a página inicial, o login, o topo e o cupom; restaure o padrão.

Automatizado: bloco `Configuração do sistema` do teste Playwright do protótipo, e os blocos `Página inicial`, `Login do administrador`, `Cupom e comanda da cozinha` e `Regras de redação do Artigo IV nas telas`, ajustados.
