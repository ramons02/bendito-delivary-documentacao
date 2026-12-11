# Rastreabilidade das histórias de usuário

Liga cada história ao que a implementa no protótipo e registra o estado de validação pelo responsável do projeto. A interface do protótipo não cita histórias de usuário, então esta ligação fica só aqui.

Estados de validação: Em validação, Validada, Ajustes pedidos.

Os fluxos de todas as histórias têm testes de tela com Playwright em `prototipo/tests/e2e/`, em computador e em celular, conforme a disposição transitória do Artigo XI. Os testes não mudam o estado de validação de nenhuma história.

HU-001 Vendas do dia sem abertura de caixa
* Tela: Vendas do dia
* Componentes: `App.jsx`, `CaixaDoDia.jsx`, `Painel.jsx`
* Back-end: módulos `business/dia` e `business/lancamento` em `bendito-delivary-api`, com a leitura `GET /api/v1/dias/atual` e a migration `V2__cria_dia_e_lancamento.sql`
* Front-end: `DiaPage.jsx`, `ResumoDia.jsx` e `diaService.js` em `bendito-delivary-app`
* Spec: `specs/001-vendas-do-dia-sem-abertura/`
* Validação: Em validação

HU-002 Novo dia começa limpo após o fechamento
* Tela: Vendas do dia
* Componentes: `App.jsx` (função de encerrar), `Fechamento.jsx`
* Back-end: módulo `business/dia` em `bendito-delivary-api`, com `POST /api/v1/dias/atual/encerrar`, `GET /api/v1/dias/encerrados`, a guarda `DiaLancamentoGuard` e a migration `V3__adiciona_encerrado_em_dia.sql`
* Spec: `specs/002-novo-dia-apos-fechamento/`
* Front-end: `DiaPage.jsx`, `Fechamento.jsx` e `HistoricoPage.jsx` em `bendito-delivary-app`
* Validação: Em validação

HU-003 Registrar venda
* Tela: Vendas do dia, aba Nova venda
* Componentes: `Lancar.jsx`, `FormVenda.jsx`, `CampoValor.jsx`, `Opcoes.jsx`
* Back-end: módulo `business/lancamento` em `bendito-delivary-api`, com `POST /api/v1/dias/{diaId}/lancamentos` e a migration `V4__adiciona_campos_de_venda_em_lancamento.sql`
* Spec: `specs/003-registrar-venda/`
* Front-end: `FormVenda.jsx`, `CampoValor.jsx`, `Opcoes.jsx` e `lancamentoService.js` em `bendito-delivary-app`
* Validação: Em validação

HU-004 Calculadora de troco
* Tela: Vendas do dia, aba Nova venda, pagamento em dinheiro
* Componentes: `FormVenda.jsx`, `BlocoTroco.jsx`
* Back-end: `business/lancamento` em `bendito-delivary-api`, com `valorRecebido` e `troco` na mesma rota da venda e a migration `V5__adiciona_recebimento_em_dinheiro_em_lancamento.sql`
* Front-end: `BlocoTroco.jsx`, `FormVenda.jsx` e `utils/troco.js` em `bendito-delivary-app`
* Spec: `specs/004-calculadora-de-troco/`
* Validação: Em validação

HU-005 Registrar saída
* Tela: Vendas do dia, aba Nova saída
* Componentes: `Lancar.jsx`, `FormSaida.jsx`, `CampoValor.jsx`, `Opcoes.jsx`
* Back-end: `business/lancamento` em `bendito-delivary-api`, com o tipo `SAIDA` na mesma rota, a migration `V6__adiciona_campos_de_saida_em_lancamento.sql` e a sangria separada das despesas nos totais de `business/dia`
* Front-end: `FormSaida.jsx`, `constants/saida.js` e as abas Nova venda e Nova saída em `DiaPage.jsx`, em `bendito-delivary-app`
* Spec: `specs/005-registrar-saida/`
* Validação: Em validação

HU-006 Painel de resumo do dia
* Tela: Vendas do dia
* Componentes: `Painel.jsx`, `utils.js` (função de cálculo e valor esperado em gaveta do fechamento)
* Back-end: `business/dia` em `bendito-delivary-api`, com `GET /api/v1/dias/{diaId}/resumo`, a regra de soma única em `FiltrosLancamento` e a migration `V7__cria_indice_de_lancamento_por_dia.sql`
* Front-end: `PainelResumo.jsx`, `ResumoDia.jsx`, `resumoDiaService.js` e `constants/painel.js` em `bendito-delivary-app`
* Spec: `specs/006-painel-resumo-do-dia/`
* Validação: Em validação

HU-007 Listar e estornar movimentações
* Tela: Vendas do dia
* Componentes: `ListaMovimentos.jsx`, `App.jsx` (função de estornar), `utils.js` (data e hora do estorno)
* Back-end: `business/lancamento` em `bendito-delivary-api`, com `GET /api/v1/dias/{diaId}/lancamentos`, `POST /api/v1/dias/{diaId}/lancamentos/{lancamentoId}/estorno`, `IdRotaFormato` em `business/dia`, os estornados fora das somas de `FiltrosLancamento` e a migration `V8__adiciona_estornado_em_ao_lancamento.sql`
* Front-end: `ListaMovimentos.jsx`, `constants/movimentacoes.js`, `listar` e `estornar` em `lancamentoService.js` e a listagem em `DiaPage.jsx`, em `bendito-delivary-app`
* Spec: `specs/007-listar-e-estornar-movimentacoes/`
* Validação: Em validação

HU-008 Fechar o caixa do dia com conferência cega
* Tela: Vendas do dia, janela de fechamento
* Componentes: `Fechamento.jsx`, `Painel.jsx` (botão de fechar indisponível sem lançamentos)
* Validação: Em validação

HU-009 Histórico de dias encerrados
* Tela: Histórico
* Componentes: `Historico.jsx`
* Validação: Em validação

HU-010 Consulta detalhada de fechamento
* Tela: Histórico, janela de detalhe
* Componentes: `Detalhe.jsx`, `ListaMovimentos.jsx`, `utils.js` (singular e plural da contagem de itens)
* Validação: Em validação

HU-011 Exportar relatórios
* Tela: Histórico e janela de detalhe
* Componentes: `Historico.jsx`, `Detalhe.jsx`, `utils.js` (CSV e impressão), regras de impressão em `estilos.css`
* Validação: Em validação

HU-012 Página inicial
* Tela: Apresentação
* Componentes: `Inicio.jsx`, `App.jsx` (escolha entre início, login e sistema), regras `ini-` em `estilos.css`
* Validação: Em validação

HU-013 Login do administrador
* Tela: Login
* Componentes: `Login.jsx` (contagem do bloqueio no singular e no plural), `App.jsx` (sessão), `Cabecalho.jsx` (botão Sair)
* Validação: Em validação

HU-014 Cardápio de itens
* Tela: Cardápio
* Componentes: `Cardapio.jsx`, `App.jsx` (itens do cardápio), `Cabecalho.jsx` (aba Cardápio)
* Validação: Em validação

HU-015 Montar e registrar pedido
* Tela: Pedidos
* Componentes: `Pedidos.jsx` (inclui o telefone opcional), `BlocoTroco.jsx`, `App.jsx` (registro do pedido e da venda), `utils.js` (telefone só com dígitos), `Cabecalho.jsx` (aba Pedidos)
* Validação: Em validação

HU-016 Imprimir e reimprimir pedido
* Tela: Pedidos, janela do pedido
* Componentes: `CupomPedido.jsx` (cupom com data e hora completas e preço unitário em toda linha), `Pedidos.jsx` (janela aberta no registro e pelo botão Reimprimir), `utils.js` (impressão e data e hora), regras de impressão em `estilos.css`
* Spec: `specs/016-imprimir-e-reimprimir-pedido/`
* Validação: Em validação

HU-017 Consultar e cancelar pedidos do dia
* Tela: Pedidos
* Componentes: `Pedidos.jsx` (lista Pedidos de hoje e confirmação do cancelamento), `ListaMovimentos.jsx` (estorno que cancela o pedido), `App.jsx` (cancelamento), `utils.js` (contagem de itens no singular e no plural)
* Spec: `specs/017-consultar-e-cancelar-pedidos-do-dia/`
* Validação: Em validação

HU-018 Itens vendidos
* Tela: Pedidos, janela de detalhe do dia no Histórico
* Componentes: `ItensVendidos.jsx`, `Pedidos.jsx`, `Detalhe.jsx`, `utils.js` (relação de itens e CSV)
* Spec: `specs/018-itens-vendidos/`
* Validação: Em validação

HU-019 Resultado do dia e totais por período
* Tela: Vendas do dia e Histórico
* Componentes: `Painel.jsx`, `Historico.jsx` (totais do período), `utils.js` (função de cálculo e totais do período)
* Spec: `specs/019-resultado-e-totais-por-periodo/`
* Validação: Em validação

HU-020 Comanda da cozinha
* Tela: Pedidos, janela do pedido
* Componentes: `CupomPedido.jsx` (seletor Cupom e Comanda da cozinha, comanda com data e hora completas, Imprimir cupom e comanda), regras de impressão em `estilos.css`
* Spec: `specs/020-comanda-da-cozinha/`
* Validação: Em validação

HU-021 Avisar o cliente pelo WhatsApp
* Tela: Pedidos, janela do pedido
* Componentes: `AvisoWhatsApp.jsx`, `BotaoCopiar.jsx`, `Pedidos.jsx` (campo de telefone), `utils.js` (mensagens, link e cópia)
* Spec: `specs/021-avisar-cliente-pelo-whatsapp/`
* Validação: Em validação

HU-022 Copiar a comanda em texto
* Tela: Pedidos, janela do pedido
* Componentes: `AvisoWhatsApp.jsx`, `BotaoCopiar.jsx` (aviso de 2 segundos a partir do último toque), `utils.js` (texto da comanda com data e hora completas e cópia alternativa dentro da janela)
* Spec: `specs/022-copiar-comanda-em-texto/`
* Validação: Em validação

HU-023 Cardápio para enviar ao cliente
* Tela: Cardápio
* Componentes: `Cardapio.jsx` (link desativado sem endereço e fora da tabulação), `BotaoCopiar.jsx`, `utils.js` (texto do cardápio, só o título sem itens ativos, espaço comum depois de R$)
* Spec: `specs/023-cardapio-para-enviar/`
* Validação: Em validação

HU-024 Configuração do sistema
* Tela: Configuração, aberta pelo botão do topo, com as seções Minha conta, Contas e Identidade da marca; a identidade aparece na página inicial, no login, no topo, no cupom, nas mensagens do WhatsApp e no cardápio para enviar
* Componentes: `Configuracao.jsx` (Minha conta, Contas e Identidade da marca), `marca.js` (identidade em `bf_marca`, lista de cores, padrão e contexto da marca), `contas.js` (contas em `bf_contas`, com a conta de demonstração como inicial, e bloqueio compartilhado com o login), `App.jsx` (sessão ligada à conta, cor e título da aba), `Cabecalho.jsx` (botão Configuração), `Inicio.jsx`, `Login.jsx` (entrada pelas contas ativas), `CupomPedido.jsx` (linhas dos WhatsApp acima do lema), `AvisoWhatsApp.jsx`, `Cardapio.jsx`, `utils.js` (nome e lema nas mensagens e no cardápio), `estilos.css` (cor de ação pelas variáveis)
* Spec: `specs/024-configuracao-do-sistema/`
* Validação: Em validação

HU-025 Publicar a produção
* Tela: nenhuma; nenhuma tela muda
* Componentes: nenhum no protótipo
* Back-end: fluxo `.github/workflows/publicar-producao.yml` em `bendito-delivary-api` (testes, imagem no `ghcr.io` e publicação na VPS), com o teste `.github/testes/testar-publicar-producao.sh`
* Front-end: `vercel.producao.json`, `scripts/publicar-tela.js`, `scripts/endereco-conferencia.js` e o fluxo `.github/workflows/publicar-producao.yml` em `bendito-delivary-app`
* Infra: `producao/` em `bendito-delivary-infra` (composição `bendito-prod`, `instalar.sh`, `gravar-env.sh`, `publicar.sh`, `copia-seguranca.sh`, `baixar-copia.sh`, `restaurar-teste.sh`, `copiar-homologacao.sh`, `restaurar-producao.sh`, `conferir-contagens.sql`, testes, guia e roteiro da troca) e os atalhos de `balcao/`
* Spec: `specs/025-publicar-a-producao/`
* Validação: Em validação

## Documentos de origem

O arquivo `escopo do projeto` é o documento original do cliente. Onde ele diverge da `CONSTITUICAO.md`, vale a constituição.
