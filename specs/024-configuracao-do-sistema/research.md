# Pesquisa: Configuração do sistema

Fase 0 do plano. Cada item traz a decisão, o motivo e as alternativas descartadas. Os itens marcados "A confirmar" estão também nas Clarifications da spec.

## 1. Quando as contas iniciais são criadas

- **Decisão**: o `SemeadorContasIniciais` (módulo `conta`) roda na criação do contexto, depois do Flyway e antes de o servidor aceitar pedidos: é um bean que implementa `InitializingBean` e depende do `JdbcTemplate`, que o Spring Boot já faz esperar a migração. Numa transação, trava `conta_admin` (`LOCK TABLE conta_admin IN EXCLUSIVE MODE`), conta as linhas e, com zero, lê e valida as variáveis por `ContasIniciais.ler()` e insere as contas. Com uma ou mais, não lê as variáveis. Erro de validação impede a subida com a mesma mensagem de hoje.
- **Motivo**: FR-002 e FR-003; o `ApplicationRunner` roda depois de o servidor abrir a porta, e um pedido de entrada poderia chegar antes das contas existirem. A trava cobre duas instâncias subindo juntas.
- **Alternativas descartadas**: migration com as contas (gravaria o resumo no repositório, Artigo XIII); `ApplicationRunner` (janela sem contas).

## 2. Validação das variáveis quando o banco já tem contas

- **Decisão**: não valida. A `ContasIniciais` guarda os textos crus na criação e só valida em `ler()`.
- **Motivo**: FR-003 e a HU ("mudar as variáveis não altera as contas"); o responsável pode apagar as variáveis da hospedagem depois da instalação.
- **Alternativas descartadas**: validar sempre, que impediria a subida por uma variável que não tem mais efeito.

## 3. Ligação da sessão à conta e sessões antigas

- **Decisão**: `sessao_admin.conta_id BIGINT REFERENCES conta_admin(id)`, nulo só nas sessões antigas. A V15 encerra as sessões abertas (`encerrada_em = now()` onde `encerrada_em IS NULL`). A sessão é válida com `encerrada_em IS NULL`, `expira_em > agora`, `conta_id` preenchido e a conta ativa, numa única consulta com junção. A coluna `usuario` da V14 continua gravada na entrada, como registro de quem entrou com que nome.
- **Motivo**: FR-005 e FR-006; as contas são criadas pela semeadura depois da migração, então a V15 não tem como ligar as sessões antigas. **A confirmar**: todo administrador entra de novo uma vez.
- **Alternativas descartadas**: ligar pelo `usuario` gravado (exige as contas antes da migração); deixar `conta_id` nulo valer como a conta principal (a principal pode ser desativada ou renomeada).

## 4. Conta desativada e conta inexistente na entrada

- **Decisão**: `SessaoService` gera na subida um resumo fictício (`codificador.encode` de um texto aleatório, com o custo padrão 10) e confere a senha contra ele quando a conta não existe ou está desativada. A tentativa conta como erro.
- **Motivo**: FR-004; o BCrypt continua rodando uma vez por tentativa, e o tempo não revela se a conta existe ou está desativada. Antes, a conta principal fazia esse papel, mas agora ela pode não existir.
- **Alternativas descartadas**: recusar a conta desativada com mensagem própria, que revelaria a existência do usuário.

## 5. Contagem de tentativas compartilhada

- **Decisão**: `ControleTentativas` (módulo `sessao`) concentra a regra da spec 013: `bloqueioRestante(controle, agora)`, `registrarFalha(controle, agora)` e `zerar(controle)`, sempre dentro de uma transação que já travou `controle_login` por `IControleLoginRepository.travar()`. A entrada e Minha conta usam a mesma peça.
- **Motivo**: FR-012 e FR-013, sem duplicar a regra nem os números da configuração.
- **Alternativas descartadas**: contador próprio de Minha conta (**A confirmar**, descartado nas Clarifications).

## 6. Quem fez a ação e encerramento das outras sessões

- **Decisão**: o `SessaoFiltro` guarda a `SessaoAtiva(sessaoId, contaId, usuario, segundosRestantes)` no atributo `SessaoFiltro.ATRIBUTO_SESSAO` do pedido. Os controladores de conta a recebem por `@RequestAttribute`. `ISessaoRepository` ganha `encerrarDaConta(contaId, agora)` e `encerrarOutrasDaConta(contaId, sessaoId, agora)`.
- **Motivo**: FR-014, FR-019 e FR-020 precisam saber a conta e a sessão em uso, e o filtro já confere a sessão a cada pedido.
- **Alternativas descartadas**: ler o cookie de novo no controlador (segunda consulta igual à do filtro).

## 7. Ao menos uma conta ativa

- **Decisão**: toda ação de conta (criar, redefinir, desativar, reativar, trocar usuário, trocar senha) abre a transação no ponto de entrada do serviço, trava todas as linhas de `conta_admin` (`SELECT id, ativo FROM conta_admin ORDER BY id FOR UPDATE`) e confere que o autor continua ativo; se não, lança `AutorDesativadoException`, que o controlador do módulo responde com `401` `Faça o login para continuar.`. A desativação da própria conta é recusada antes.
- **Ordem das travas**: Minha conta trava `conta_admin` e depois `controle_login`; as ações de Contas travam só `conta_admin`; a entrada trava só `controle_login` e lê a conta sem trava. Nenhuma transação trava as duas na ordem inversa, e por isso não há espera circular.
- **Motivo**: FR-022 e o caso de borda de duas desativações cruzadas: a segunda vê o autor desativado. Como ninguém desativa a si mesmo e o autor está ativo, sempre sobra uma conta ativa.
- **Alternativas descartadas**: contar as ativas antes de desativar sem trava (duas transações veriam duas ativas e desativariam as duas).

## 8. Formato do id da conta na rota

- **Decisão**: recebido como texto; aceito só com dígitos ASCII, sem sinal, dentro do alcance de `Long`, zeros à esquerda aceitos. Fora disso, `404` `Conta não encontrada.`, como a conta inexistente. `ContaNaoEncontradaException` estende `EntidadeNaoEncontradaException` e sobrescreve `getMessage()`.
- **Motivo**: lições das HU-006 e HU-014.
- **Alternativas descartadas**: `@PathVariable Long`, que vira `500` com texto fora do formato.

## 9. Senha: limites e conferência

- **Decisão**: mínimo de 8 caracteres (pontos de código), máximo de 72 bytes em UTF-8 (limite do BCrypt), sem aparar. Resumo novo com `BCryptPasswordEncoder` de custo 10 (o bean da `SegurancaConfig`). A senha nova igual à atual é comparada como texto com a senha atual já conferida.
- **Motivo**: FR-011 e o limite do BCrypt já usado na spec 013.

## 10. Recusas que não podem ser 401

- **Decisão**: a senha atual errada responde `400` no campo `senhaAtual`, nunca `401`.
- **Motivo**: o cliente HTTP do app (`http.js`, spec 013) trata todo `401` fora de `/api/v1/sessao` como sessão perdida e leva à página inicial (FR-012 da spec 013).

## 11. Logo: guarda, tipo e entrega

- **Decisão**: o pedido de gravação leva a imagem em Base64 no campo `logo` do JSON. O servidor decodifica, confere o tipo pela assinatura dos primeiros bytes (PNG `89 50 4E 47 0D 0A 1A 0A`; JPEG `FF D8 FF`; WebP `RIFF` nos bytes 0 a 3 e `WEBP` nos bytes 8 a 11) e o tamanho (até 1.048.576 bytes), e grava `logo`, `logo_tipo` e soma 1 a `logo_versao`. A rota `GET /api/v1/marca/logo` devolve a imagem com o tipo gravado e `Cache-Control: public, max-age=31536000, immutable`; a tela pede `/api/v1/marca/logo?v=<logoVersao>`. Sem logo própria, a leitura traz `logoVersao` nulo e a tela usa `/logo.jpeg`. Base64 inválido vale como tipo inválido.
- **Motivo**: FR-030, FR-031 e FR-033; o cliente HTTP do app já envia JSON; a versão no endereço deixa o navegador guardar a imagem sem mostrar a antiga depois de uma troca.
- **Alternativas descartadas**: envio em `multipart/form-data` (segundo formato de pedido no cliente); conferir só a extensão do arquivo (caso de borda).

## 12. Cores

- **Decisão**: códigos `LARANJA`, `TOMATE`, `MOSTARDA`, `ERVA`, `CEU` e `GOIABA`, com os tons do FR-027. O servidor guarda e valida só o código, recebido como texto (lição sobre enum em DTO de entrada). A tela troca `--laranja` e `--laranja-escuro` no `document.documentElement`. Contrastes calculados pela fórmula de luminância relativa:

| Código | Texto escuro sobre o tom principal | Texto escuro sobre o tom escuro | Tom escuro sobre o creme |
|---|---|---|---|
| `LARANJA` | 7,70 | 5,47 | 3,14 |
| `TOMATE` | 7,03 | 4,65 | 3,69 |
| `MOSTARDA` | 10,09 | 4,66 | 3,69 |
| `ERVA` | 8,28 | 4,71 | 3,65 |
| `CEU` | 7,78 | 4,72 | 3,64 |
| `GOIABA` | 7,69 | 4,75 | 3,62 |

- **Motivo**: FR-027 e FR-028. **A confirmar**: nomes e tons.

## 13. Leitura da marca na tela

- **Decisão**: a `App` chama `marcaService.ler()` junto com a confirmação da sessão, as duas com o prazo de 10 segundos da spec 012 (`conferirSessaoComPrazo` para a sessão e o mesmo prazo para a marca), e sai da tela de espera quando as duas terminam. Falha ou prazo vencido: `MARCA_PADRAO`. Depois de salvar ou restaurar, a resposta substitui a marca no estado da `App`.
- **Motivo**: FR-034. **A confirmar**: sem cópia no armazenamento do navegador.

## 14. Registros no log

- **Decisão**: constantes de log em `MensagensConta` e `MensagensMarca`, com os números das contas: `Contas iniciais criadas a partir do ambiente: {}.`, `Conta {} criada pela conta {}.`, `Conta {} desativada pela conta {}.`, `Conta {} reativada pela conta {}.`, `Senha da conta {} redefinida pela conta {}.`, `Usuário da conta {} trocado.`, `Senha da conta {} trocada.`, `Identidade da marca salva pela conta {}.` e `Identidade da marca restaurada pela conta {}.`.
- **Motivo**: FR-045. **A confirmar**: sem tabela de auditoria.

## 15. Ordem alfabética da lista de contas

- **Decisão**: no serviço, com `Collator` do português do Brasil sobre o usuário, empate pelo id.
- **Motivo**: lição da HU-018 (dizer onde a ordem é aplicada e o desempate).
