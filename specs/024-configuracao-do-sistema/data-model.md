# Modelo de Dados: Configuração do sistema

Fase 1 do plano. Duas migrations: `V15__cria_conta_admin_e_liga_sessao.sql` (primeiro pedido da API) e `V16__cria_marca.sql` (segundo pedido da API). Nenhuma linha é apagada (Artigo XII).

## Conta do administrador (tabela `conta_admin`, `ContaModel`)

| Coluna | Tipo | Regra |
|---|---|---|
| `id` | `BIGSERIAL` | chave |
| `usuario` | `VARCHAR(60)` | `NOT NULL`; aparado e em minúsculas; `CHECK (usuario = lower(btrim(usuario)) AND char_length(usuario) BETWEEN 1 AND 60)`; índice único `uk_conta_admin_usuario` |
| `senha_resumo` | `CHAR(60)` | `NOT NULL`; resumo BCrypt (`$2a$`, `$2b$` ou `$2y$`) |
| `data_hora_criacao` | `TIMESTAMP` | `NOT NULL DEFAULT now()`, do `BaseModel` |
| `ativo` | `BOOLEAN` | `NOT NULL DEFAULT true`, do `BaseModel`; é a situação da conta: `true` ativa, `false` desativada |

Estados:

```text
ativa --(Desativar, por outra conta)--> desativada (sessões encerradas na mesma transação)
desativada --(Reativar)--> ativa
```

A conta logada nunca passa a desativada por ação própria. A senha pode ser redefinida nos dois estados. Limite: 50 linhas (`MensagensConta.LIMITE_CONTAS`), contadas sob a trava do item 7 da pesquisa.

## Sessão (tabela `sessao_admin`, da spec 013)

A V15 acrescenta:

| Coluna | Tipo | Regra |
|---|---|---|
| `conta_id` | `BIGINT` | `REFERENCES conta_admin(id)`; nulo só nas sessões anteriores à V15 |

E o índice `ix_sessao_admin_conta_aberta ON sessao_admin (conta_id) WHERE encerrada_em IS NULL`, usado para encerrar as sessões de uma conta. A V15 grava `encerrada_em = now()` em toda sessão com `encerrada_em IS NULL`.

Sessão válida: `s.encerrada_em IS NULL AND s.expira_em > agora AND c.ativo`, com `JOIN conta_admin c ON c.id = s.conta_id`. `SessaoModel` ganha `contaId`; o `usuario` lido na consulta é o da conta (`c.usuario`), não o da coluna da V14.

Último acesso da conta: `MAX(s.iniciada_em)` das sessões com o `conta_id` dela; nulo vira `Nunca entrou` na tela.

## Controle de tentativas (tabela `controle_login`, da spec 013)

Sem mudança de estrutura. Passa a ser alterada também por `MinhaContaService`, sempre sob `SELECT ... FOR UPDATE`, pelas regras do `ControleTentativas`:

| Situação | Efeito |
|---|---|
| `bloqueado_ate > agora` | nada muda; recusa com os segundos que faltam, arredondados para cima, no mínimo 1 |
| senha conferida certa (entrada ou senha atual) | `falhas_seguidas = 0` |
| senha errada e `falhas_seguidas + 1 < maxTentativas` | `falhas_seguidas + 1` |
| senha errada e `falhas_seguidas + 1 >= maxTentativas` | `falhas_seguidas = 0`, `bloqueado_ate = agora + bloqueioSegundos` |

## Identidade da marca (tabela `marca`, `MarcaModel`)

| Coluna | Tipo | Regra |
|---|---|---|
| `id` | `SMALLINT` | chave; `CHECK (id = 1)`, linha única inserida pela V16 com o padrão |
| `nome` | `VARCHAR(40)` | `NOT NULL`; aparado; 1 a 40 pontos de código |
| `lema` | `VARCHAR(80)` | `NOT NULL`; aparado; 1 a 80 pontos de código |
| `whatsapp1` | `VARCHAR(11)` | nulo ou 10 a 11 dígitos; `CHECK (whatsapp1 ~ '^[0-9]{10,11}$')` |
| `whatsapp2` | `VARCHAR(11)` | igual a `whatsapp1` |
| `instagram` | `VARCHAR(30)` | nulo ou `^[a-z0-9._]{1,30}$`, sem `@` |
| `cor` | `VARCHAR(10)` | `NOT NULL`; um dos seis códigos |
| `logo` | `BYTEA` | nulo usa a logo padrão; até 1.048.576 bytes |
| `logo_tipo` | `VARCHAR(10)` | nulo com `logo` nulo; `image/png`, `image/jpeg` ou `image/webp`; `CHECK ((logo IS NULL) = (logo_tipo IS NULL))` |
| `logo_versao` | `INTEGER` | `NOT NULL DEFAULT 0`; soma 1 a cada logo nova gravada |
| `data_hora_criacao` | `TIMESTAMP` | `NOT NULL DEFAULT now()` |
| `ativo` | `BOOLEAN` | `NOT NULL DEFAULT true`; não é usado |

Linha inserida pela V16 (o padrão do FR-026): `(1, 'Bendito Fogão', 'Feito no dia, feito com amor!', '62994007655', '62993239352', 'benditofogaocaseiro2026', 'LARANJA', NULL, NULL, 0)`. Os mesmos valores ficam em `MarcaPadrao`, usados por `restaurar()`.

Normalização, feita na validação, antes de conferir: nome e lema aparados; WhatsApp sem tudo que não é dígito, vazio vira nulo; Instagram aparado, sem o `@` inicial e em minúsculas, vazio vira nulo; cor aparada e em maiúsculas.

## Objetos de transporte

| Objeto | Campos |
|---|---|
| `ContaDTO` | `id` (número), `usuario`, `ativa` (booleano), `ultimoAcesso` (data e hora com fuso, ou `null`), `propria` (booleano: é a conta logada) |
| `NovaContaRequest` | `usuario`, `senha`, `confirmacao` (texto; ausente vale vazio) |
| `RedefinicaoSenhaRequest` | `senha`, `confirmacao` |
| `TrocaSenhaRequest` | `senhaAtual`, `senhaNova`, `confirmacao` |
| `TrocaUsuarioRequest` | `senhaAtual`, `usuario` |
| `ResultadoMinhaConta` | `Feita(usuario)`, `Bloqueada(segundos)` ou `Recusada(campo, mensagem)`, entre serviço e controlador |
| `SessaoAtiva` | `sessaoId`, `contaId`, `usuario`, `segundosRestantes`; só no servidor |
| `MarcaDTO` | `nome`, `lema`, `whatsapp1`, `whatsapp2`, `instagram` (nulos quando vazios), `cor` (código), `logoVersao` (número, ou `null` sem logo própria) |
| `MarcaRequest` | `nome`, `lema`, `whatsapp1`, `whatsapp2`, `instagram`, `cor` (texto) e `logo` (Base64 da imagem, ou ausente para manter a atual) |
| `LogoMarca` | `conteudo` (bytes) e `tipo`, entre repositório e controlador |

## Tela

- `App.jsx`: ganha `marca` (identidade em uso, padrão até a leitura), a aba `configuracao` no estado `aba` (fora das quatro abas) e a atualização de `sessao.usuario` depois da troca do usuário.
- `MarcaContexto`: valor inicial `MARCA_PADRAO`; a `App` fornece `{ marca, aoMudarMarca }`.
- `MinhaConta`: um estado por formulário (`campos`, `erros`, `enviando`, `aviso`, `falha`).
- `ContasAdministrador`: `leitura` (`carregando`, `falha`, `pronta`), `contas`, `aberto` (`nenhum`, `nova`, `redefinir:<id>`, `desativar:<id>`), `aviso`.
- `IdentidadeMarca`: `campos`, `logoEscolhida` (`{ conteudoBase64, urlPrevia }` ou nulo), `erros`, `enviando`, `confirmandoRestauracao`, `aviso`, `falha`.
- Nenhum dado de conta nem da marca no `localStorage` ou no `sessionStorage` do app.

Protótipo (só demonstração, Artigo VII): `localStorage` `bf_contas` com `{ id, usuario, senha, ativa, ultimoAcesso }` e `bf_marca` com os campos da `MarcaDTO` e a logo como endereço `data:`.
