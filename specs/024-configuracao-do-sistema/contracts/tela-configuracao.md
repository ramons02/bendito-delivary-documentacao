# Contrato de Tela: Configuração e identidade aplicada

Contrato da tela `Configuração` e de onde a identidade da marca aparece. Textos com a acentuação e a pontuação exatas. Nenhum texto cita história de usuário (Artigo IV).

## Topo do sistema (`Cabecalho`)

- A logo (`<img>` com `alt` `<nome> Marmitaria Delivery`) e o nome da marca vêm da identidade. O subtítulo `Controle de caixa` não muda.
- Na navegação `Seções`, depois de `Histórico`: o botão `Configuração`, com `aria-current="page"` enquanto a tela está aberta. Em seguida, `Administrador` e `Sair`, como hoje. Em largura de celular, o botão segue a quebra das abas.
- Tocar numa aba fecha a configuração e mostra a aba. Tocar em `Configuração` com a tela aberta não faz nada.

## Tela `Configuração` (`ConfiguracaoPage`)

Título `Configuração` (nível 2). Três seções, cada uma `section` rotulada pelo próprio título (nível 3), nessa ordem: `Minha conta`, `Contas` e `Identidade da marca`. No primeiro pedido do app, só as duas primeiras; a terceira entra no segundo. Ao abrir, o foco vai ao título `Configuração`. A tela ocupa a largura disponível, com as seções em cartões brancos, uma abaixo da outra (Artigo VII).

### Minha conta (`MinhaConta`)

- `Usuário atual: <usuário>`, com o usuário da sessão.
- Formulário `Trocar usuário` (`form` com esse nome acessível): `Usuário novo`, `Senha atual` (oculta) e `Salvar usuário`.
- Formulário `Trocar senha`: `Senha atual`, `Senha nova`, `Confirmar senha nova` (todas ocultas) e `Salvar senha`.
- Recusa de campo: mensagem abaixo do campo, com `aria-invalid` e `aria-describedby`, foco no primeiro campo recusado. Recusas do servidor pelo prefixo `[usuario]`, `[senhaAtual]`, `[senhaNova]` ou `[confirmacao]`.
- `429`: `Muitas tentativas erradas. O login está bloqueado por N segundos.` (`1 segundo` no singular), com N do `Retry-After`, em `role="alert"` no formulário, sem contagem; o botão continua disponível.
- Sucesso: `Usuário alterado. As outras sessões desta conta foram encerradas.` ou `Senha alterada. As outras sessões desta conta foram encerradas.`, em `role="status"`, campos limpos, foco no aviso. Na troca de usuário, `Usuário atual` mostra o novo e a sessão da `App` passa a ter o usuário novo.

### Contas (`ContasAdministrador`)

- Lida ao abrir a tela. Enquanto carrega: `Carregando as contas.` (`role="status"`). Na falha: `Não foi possível carregar as contas.` (`role="alert"`) com `Tentar de novo`.
- Tabela com as colunas `Usuário`, `Situação`, `Último acesso` e `Ações`. Situação `Ativa` ou `Desativada`. Último acesso `dd/mm/aaaa às hh:mm` ou `Nunca entrou`. A conta logada tem a marca `Você` ao lado do usuário e a célula de ações vazia. Em largura de celular, cada conta vira um cartão com os mesmos rótulos.
- Ações das outras contas: `Redefinir senha` e `Desativar` (conta ativa) ou `Reativar` (conta desativada), com nome acessível completado pelo usuário (`Redefinir senha de yure`, `Desativar yure`, `Reativar yure`).
- Formulário `Nova conta`, sempre visível abaixo da tabela: `Usuário`, `Senha inicial`, `Confirmar senha` e `Criar conta`. Sucesso: `Conta criada.`, campos limpos, lista relida.
- Formulário `Redefinir a senha de <usuário>`, abaixo da lista: `Senha nova`, `Confirmar senha nova`, `Salvar senha` e `Cancelar`. Sucesso: `Senha redefinida. As sessões abertas dessa conta foram encerradas.` e o formulário fecha.
- Confirmação de desativar, abaixo da lista: `Desativar a conta <usuário>? Ela sai do sistema na hora e não entra mais até ser reativada.`, com `Desativar` e `Cancelar`. Sucesso: `Conta desativada.` e lista relida.
- `Reativar` age direto. Sucesso: `Conta reativada.` e lista relida.
- Recusas `422` e `404` aparecem em `role="alert"` acima da tabela, e a lista é relida.
- Um único formulário de redefinição ou confirmação aberto por vez (FR-024). Ao abrir, foco no primeiro campo ou em `Cancelar` da confirmação; `Cancelar` devolve o foco ao botão que abriu; depois de uma ação concluída, foco no aviso de sucesso.

### Identidade da marca (`IdentidadeMarca`)

- `Logo`: a imagem atual (`alt` `Logo atual`) e o botão `Escolher imagem`, que abre a escolha de arquivo (`accept="image/png,image/jpeg,image/webp"`). Escolhida e aceita, a imagem passa a mostrar a prévia (`alt` `Prévia da nova logo`). Recusada, `Envie uma imagem PNG, JPEG ou WebP.` ou `A imagem pode ter no máximo 1 MB.` abaixo do botão e a logo atual continua.
- Campos `Nome da marca`, `Lema`, `WhatsApp 1 (opcional)` e `WhatsApp 2 (opcional)` (teclado numérico) e `Instagram (opcional)`.
- Grupo `Cor principal` (`fieldset` com `legend`), seis opções de rádio com o nome da cor e uma amostra dos dois tons: `Laranja chama`, `Vermelho tomate`, `Amarelo mostarda`, `Verde erva`, `Azul céu` e `Rosa goiaba`, a atual marcada.
- Botões `Salvar identidade` e `Restaurar padrão`.
- Sucesso de salvar: `Identidade salva.` (`role="status"`), a identidade nova vale na hora em todas as telas, a prévia vira a logo atual.
- `Restaurar padrão` abre, abaixo dos botões: `Restaurar a identidade padrão? A logo, o nome, o lema, os contatos e a cor voltam aos originais.`, com `Restaurar` e `Cancelar`. Confirmado: o formulário recarrega com o padrão, a prévia escolhida é descartada, `Identidade padrão restaurada.` e o padrão vale em todas as telas.

### Comportamento comum

- Conferência na tela antes de enviar com as mesmas regras e mensagens do servidor (FR-040).
- Botão indisponível durante o envio; reabilitado antes de mover o foco (FR-041).
- Falha de rede ou erro inesperado: `Não foi possível salvar. Verifique a conexão e tente de novo.` (`role="alert"`) no formulário, nada digitado se perde.
- Avisos de sucesso somem ao editar qualquer campo da mesma seção, ao abrir outro formulário da seção ou ao sair da tela (FR-043).
- `401` em qualquer pedido: página inicial (spec 013).

## Identidade aplicada

| Lugar | Antes | Depois |
|---|---|---|
| Página inicial, topo | logo, `Bendito Fogão` | logo e nome |
| Página inicial, apresentação | lema, `Acesse o caixa do Bendito Fogão`, logo | lema, `Acesse o caixa do <nome>`, logo |
| Página inicial, rodapé | logo, nome, lema, `WhatsApp 62 99400-7655`, `WhatsApp 62 99323-9352`, `@benditofogaocaseiro2026` | logo, nome, lema e os contatos do FR-036 |
| Login | logo, lema, `Acesso exclusivo do administrador do Bendito Fogão.` | logo, lema, `Acesso exclusivo do administrador do <nome>.` |
| Topo do sistema | logo, `Bendito Fogão` | logo e nome |
| Cupom do pedido | `Bendito Fogão`, lema | nome, uma linha por WhatsApp (`WhatsApp DD NNNNN-NNNN`) logo acima do lema, lema |
| Mensagens do WhatsApp | `do Bendito Fogão`, `no Bendito Fogão`, lema | `do <nome>`, `no <nome>`, lema |
| Cardápio para enviar | `Cardápio do Bendito Fogão`, lema | `Cardápio do <nome>`, lema |
| Título da aba do navegador | `Bendito Fogão Caixa` | `<nome> Caixa`, depois da leitura |
| Cor de ação (botões principais, abas ativas, destaques laranja) | laranja | os dois tons da cor escolhida |
| Tela de espera, ícone da aba, comanda | logo padrão; comanda sem marca | sem mudança |

O endereço da logo é `/api/v1/marca/logo?v=<logoVersao>` com logo própria e `/logo.jpeg` sem ela (`urlLogo(marca)` em `src/utils/marca.js`).
