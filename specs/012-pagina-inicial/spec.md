# Especificação da Funcionalidade: Página inicial

**Identificador da funcionalidade**: `012-pagina-inicial`
**Ramo de trabalho**: `docs/hu-012-pagina-inicial`
**Criada em**: 2026-12-01
**Status**: Pronta para implementação
**Entrada**: História de usuário HU-012, descrição em linguagem natural
**Fonte**: `docs/HUs/HU-012-pagina-inicial.md`

## Visão geral

Antes de entrar no sistema, a pessoa vê uma página de apresentação com a marca do Bendito Fogão e o que o sistema faz. A página segue o estilo de uma página de delivery: topo claro com a logo, os links das seções e o botão `Entrar`; título grande com o bloco de acesso em destaque; a faixa `O que você controla` com as seis categorias; três cartões coloridos com os benefícios; os canais de venda atendidos; uma chamada final; e o rodapé com os contatos da marmitaria. Ela usa a identidade do Artigo III da constituição e não mostra nenhum dado financeiro.

A página inicial é a primeira tela de quem abre o sistema sem sessão ativa. Quem já está com a sessão ativa vai direto às vendas do dia, sem ver a página inicial. Os três acessos da página levam à tela de login.

A tela de login, a sessão, a sua validade de 8 horas e o `Sair` são da HU-013. A tela das vendas do dia é da HU-001. Esta especificação começa quando o sistema é aberto e termina quando a pessoa chega à tela de login ou às vendas do dia.

## Clarifications

### Session 2026-12-01

Decisões tomadas sem o responsável, no modo automático, pela opção recomendada. Os pontos que o protótipo validado já responde seguem o protótipo e não estão aqui. Os demais foram confirmados pelo responsável em 02/12/2026 e estão marcados como decididos, com a alternativa descartada registrada.

- Q: O que a pessoa vê enquanto o sistema confere se a sessão está ativa? → A: Uma tela de espera neutra, com a logo e o texto `Carregando`, sem a página inicial e sem as vendas do dia, para quem tem sessão nunca ver a página inicial passar pela tela. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: mostrar a página inicial e trocar pelas vendas do dia quando a resposta chegar, o que faria a página piscar para quem já está logado e contraria o critério "sem passar pela página inicial".
- Q: E se não for possível conferir a sessão, por falha de rede ou erro do servidor? → A: O sistema mostra a página inicial, como se não houvesse sessão. Ela não tem dado financeiro, e o `Entrar` leva ao login, onde a HU-013 trata a falha. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: uma tela de erro com `Tentar de novo`, mais precisa, mas que deixa a pessoa parada antes de qualquer tela útil.
- Q: Quanto tempo o sistema espera pela conferência da sessão? → A: Até 10 segundos. Sem resposta nesse prazo, vale a regra da falha: a página inicial. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: esperar sem limite, o que deixaria a tela de espera presa numa rede ruim.
- Q: Os links do topo ficam visíveis no celular? → A: Não. Como no protótipo validado, em telas estreitas (até 820 pixels de largura) os links `O que você controla` e `Canais` saem do topo, que mantém a logo e o botão `Entrar`; as seções continuam na página, ao rolar. Decidido pelo protótipo validado.
- Q: Os contatos do rodapé são links? → A: Não. São texto, como no protótipo validado: os dois números de WhatsApp e o perfil do Instagram da marmitaria. Decidido pelo protótipo validado.
- Q: Se o administrador entrar em outra aba enquanto esta mostra a página inicial, ela troca sozinha? → A: Não. A conferência é feita só ao abrir o sistema; a página continua até a pessoa escolher um acesso, e o que a tela de login faz com uma sessão já ativa é da HU-013. Decidido (confirmado pelo responsável em 02/12/2026). Alternativa descartada: conferir a sessão de tempos em tempos, o que poria chamadas ao servidor numa página sem dados.

## Cenários de Uso e Testes (obrigatório)

### História 1: Ver a página inicial (Prioridade: P1)

Como visitante, quero ver uma página com a identidade do Bendito Fogão e o que o sistema faz, para saber que estou no lugar certo.

**Por que esta prioridade**: é a primeira tela de quem não está com a sessão ativa e a porta para todas as outras.

**Teste independente**: abrir a página inicial em computador e em largura de celular e conferir cada parte na ordem, os textos fixos, os links do topo, os três acessos, a ausência de dado financeiro e a ausência de rolagem horizontal.

**Critérios de aceite**:

1. **Dado** que estou na página inicial, **quando** olho de cima para baixo, **então** vejo, nesta ordem, o topo com a logo, os links e o botão `Entrar`, o título com o bloco de acesso em destaque, a faixa `O que você controla` com as seis categorias, os três cartões de benefícios, a seção `Todos os seus canais, um só caixa` com os cinco canais, a chamada `Pronto para o movimento?` e o rodapé com os contatos.
2. **Dado** que estou na página inicial em computador, **quando** escolho `O que você controla` ou `Canais` no topo, **então** a página rola até a seção correspondente, com o título dela visível abaixo do topo.
3. **Dado** que estou na página inicial, **quando** olho os textos e os números, **então** não vejo nenhum valor em reais, total, saldo, lançamento ou qualquer outro dado do caixa.
4. **Dado** que abro a página no celular, **quando** olho o conteúdo, **então** ele se reorganiza sem rolagem horizontal da página.
5. **Dado** que estou na página inicial, **quando** olho a marca, as cores e as fontes, **então** vejo a identidade do Bendito Fogão do Artigo III, sem marca de nenhuma outra empresa.

**Entrega**: esta história entra no pedido de merge único desta especificação, junto da Preparação e da História 2.

---

### História 2: Chegar à tela certa ao abrir o sistema (Prioridade: P1)

Como visitante ou administrador, quero que o sistema me leve à tela certa ao ser aberto, para entrar quando quiser ou continuar de onde estava.

**Por que esta prioridade**: liga a página inicial ao login e às vendas do dia. Depende da conferência de sessão e da tela de login da HU-013.

**Teste independente**: abrir o sistema sem sessão, com sessão e com a conferência falhando, e escolher cada um dos três acessos.

**Critérios de aceite**:

1. **Dado** que não estou com a sessão ativa, **quando** abro o sistema, **então** vejo a página inicial.
2. **Dado** que estou na página inicial, **quando** escolho `Entrar` no topo, `Entrar` no bloco de acesso ou `Entrar no sistema` na chamada final, **então** sou levado à tela de login.
3. **Dado** que estou com a sessão ativa, **quando** abro o sistema, **então** vou direto para as vendas do dia, sem que a página inicial apareça em nenhum momento.
4. **Dado** que o sistema ainda está conferindo a sessão, **quando** olho a tela, **então** vejo a tela de espera, sem a página inicial e sem dado do caixa.
5. **Dado** que não foi possível conferir a sessão em até 10 segundos, por falha de rede, erro do servidor ou demora, **quando** olho a tela, **então** vejo a página inicial.
6. **Dado** que estou na tela de login, **quando** escolho voltar, **então** retorno à página inicial (comportamento da HU-013, que esta história recebe).

**Entrega**: esta história entra no mesmo pedido de merge da História 1, que é o primeiro pedido de merge da HU-013: a página inicial precisa da conferência da sessão e da tela de login, e a HU-013 precisa da página inicial para levar quem não tem sessão, quem sai e quem tem a sessão vencida.

---

### Casos de Borda

- Sessão expirada (mais de 8 horas, regra da HU-013) ao abrir o sistema: conta como sem sessão, e a página inicial aparece.
- Sessão que termina com o `Sair` da HU-013: a HU-013 leva à página inicial, e ela aparece igual à da primeira abertura, no topo da página.
- Conferência da sessão com falha de rede, erro `5xx` ou resposta inesperada: página inicial, sem mensagem de erro.
- Conferência da sessão sem resposta em 10 segundos: página inicial. Uma resposta que chegue depois é ignorada, e a tela não troca sozinha.
- Sessão aberta em outra aba depois que esta mostrou a página inicial: a página não troca sozinha; o acesso leva ao login, como sempre.
- Clique duplo num dos acessos: uma única ida à tela de login.
- Link de seção escolhido com a página já rolada: a página rola até a seção, para cima ou para baixo.
- Topo fixo: ao rolar, o topo continua visível, e o título da seção escolhida pelo link não fica escondido atrás dele.
- Tela estreita, até 820 pixels: os links de seção saem do topo, a imagem da logo sobe para antes do título e o botão da chamada final ocupa a largura toda, como no protótipo.
- Tela muito estreita, até 640 pixels: a faixa de categorias rola na horizontal dentro da própria faixa, como no protótipo; a página continua sem rolagem horizontal.
- Monitor largo: o conteúdo usa a largura disponível, sem faixas vazias nas laterais (Artigo VII).
- Fonte da marca indisponível: o texto aparece na fonte de reserva do sistema, sem quebrar o layout.
- Logo indisponível: o espaço da imagem fica sem a figura, e os textos continuam legíveis; a logo do título tem texto alternativo.
- Abrir o sistema pelo endereço com `#recursos` ou `#canais`, sem sessão: a página abre já na seção correspondente. Na volta do login, ela começa no topo, mesmo com a âncora ainda no endereço.
- Leitor de tela: a página tem um único título principal, as regiões de topo, conteúdo e rodapé, e a navegação de seções com nome próprio.

## Requisitos (obrigatório)

### Requisitos Funcionais

- **FR-001**: Ao ser aberto, o sistema MUST conferir se há sessão de administrador ativa, pela conferência da HU-013, antes de mostrar a página inicial ou as vendas do dia.
- **FR-002**: Enquanto a conferência está em andamento, o sistema MUST mostrar a tela de espera, com a logo e o texto `Carregando`, anunciado a leitor de tela como estado, e MUST NOT mostrar a página inicial nem pedir qualquer dado do caixa.
- **FR-003**: Sem sessão ativa, o sistema MUST mostrar a página inicial. Com sessão ativa, MUST mostrar as vendas do dia (HU-001) e MUST NOT montar a página inicial.
- **FR-004**: IF a conferência falhar por rede, por resposta de erro ou por resposta inesperada, ou não responder em até 10 segundos, THEN o sistema MUST mostrar a página inicial, sem mensagem de erro, e MUST ignorar uma resposta que chegue depois.
- **FR-005**: A página inicial MUST ter, nesta ordem: o topo, a apresentação com o título e o bloco de acesso, a faixa `O que você controla`, os três cartões de benefícios, a seção `Todos os seus canais, um só caixa`, a chamada final e o rodapé, com os textos fixos do contrato de tela.
- **FR-006**: O topo MUST ficar fixo no alto da tela ao rolar e MUST trazer a logo com o nome `Bendito Fogão`, que leva ao início da página, a navegação `Seções da página` com os links `O que você controla` e `Canais`, e o botão `Entrar`.
  - Nota da spec 024 (04/12/2026): a logo e o nome da marca da página inicial (topo, apresentação, `Acesse o caixa do <nome>`, rodapé e contatos) passam a vir da identidade da marca salva na tela `Configuração`, com os valores do Artigo III como padrão. Vale também para o FR-008, o FR-013 e o FR-019 (spec 024, FR-035 e FR-036).
- **FR-007**: Os links `O que você controla` e `Canais` MUST levar às seções de mesmo assunto da própria página, sem sair dela, e o título da seção MUST ficar visível abaixo do topo fixo. Em telas de até 820 pixels de largura, os links MUST sair do topo, como no protótipo.
- **FR-008**: A apresentação MUST ter o lema `Feito no dia, feito com amor!`, o título principal `Seu caixa de delivery, simples como pedir uma marmita.`, com `simples` em destaque, o texto `Vendas, saídas, troco e fechamento do dia em um só lugar, pensado para o balcão e para o celular.`, o bloco de acesso em destaque com `Acesse o caixa do Bendito Fogão` e o botão `Entrar`, e a logo com o texto alternativo `Bendito Fogão Marmitaria Delivery`.
- **FR-009**: A faixa `O que você controla` MUST trazer as seis categorias, com ícone e nome, nesta ordem: `Vendas`, `Saídas`, `Troco`, `Fechamento`, `Histórico` e `Relatórios`.
- **FR-010**: Os três cartões de benefícios MUST ser, nesta ordem e cores: laranja, `Venda registrada em segundos`; dourado, `A gaveta sempre conta a verdade`; vermelho, `Fechamento sem susto`; cada um com o texto do contrato de tela.
- **FR-011**: A seção `Todos os seus canais, um só caixa` MUST trazer o texto do contrato de tela e os cinco canais de venda do Artigo II, nesta ordem: `WhatsApp/Balcão`, `Telefone`, `iFood`, `App Próprio` e `Rappi/Outros`.
- **FR-012**: A chamada final MUST trazer `Pronto para o movimento?`, `Entre e comece a lançar as vendas do dia.` e o botão `Entrar no sistema`.
- **FR-013**: O rodapé MUST trazer a logo, `Bendito Fogão`, o lema e os contatos da marmitaria do contrato de tela, como texto.
- **FR-014**: Os três acessos, `Entrar` do topo, `Entrar` do bloco de acesso e `Entrar no sistema` da chamada final, MUST levar à tela de login da HU-013. Um clique duplo MUST levar uma única vez.
- **FR-015**: A página inicial MUST NOT mostrar nenhum dado financeiro nem pedir ao servidor qualquer dado do caixa, do cardápio ou dos pedidos. A única chamada ao servidor antes dela é a conferência da sessão do FR-001.
- **FR-016**: A página inicial MUST seguir a identidade do Artigo III: tema claro com fundo creme, cartões arredondados, botões em pílula, laranja de chama como cor de ação, vermelho na chamada final, dourado nos destaques, marrom escuro no texto e no rodapé, logo com cantos arredondados e sombra, fonte manuscrita no nome da marca e no lema, e fonte sem serifa no restante. MUST NOT reproduzir a marca nem a paleta de outra empresa.
- **FR-017**: A página inicial MUST se reorganizar em computador, tablet e celular sem rolagem horizontal da página, usando a largura disponível em monitores largos, com alvos de toque de pelo menos 44 pixels de altura nos botões (Artigo VII).
- **FR-018**: Os textos da página inicial e da tela de espera MUST seguir o Artigo IV: sem emoji, sem travessão, sem hífen solto, sem código de história de usuário e com acentuação correta.
- **FR-019**: A página inicial MUST ter um único título principal, as regiões de topo, conteúdo e rodapé, a navegação de seções com o nome `Seções da página`, e a logo do topo com o nome `Bendito Fogão, início`. As imagens decorativas da logo no topo e no rodapé MUST ter texto alternativo vazio.
- **FR-020**: Sempre que a página inicial passa a ser mostrada, ela MUST começar no topo. A única exceção é a abertura do sistema com `#recursos` ou `#canais` no endereço, em que a página começa na seção correspondente; na volta do login e depois do `Sair`, ela começa no topo mesmo que o endereço ainda traga a âncora. A página MUST NOT conferir a sessão de novo enquanto está aberta.

### Entidades-Chave

- **Sessão do administrador**: o estado de acesso da HU-013. Esta história só pergunta se está ativa, sem criar, renovar ou encerrar a sessão.
- **Tela de entrada**: a tela que o sistema mostra ao ser aberto: espera, página inicial ou vendas do dia. Não é armazenada.

## Critérios de Sucesso (obrigatório)

### Resultados Mensuráveis

- **SC-001**: Em 100% das aberturas sem sessão ativa, a primeira tela útil é a página inicial.
- **SC-002**: Em 100% das aberturas com sessão ativa, a página inicial não aparece em nenhum momento.
- **SC-003**: Cada um dos três acessos leva à tela de login em 100% dos testes, com um único toque.
- **SC-004**: Em 100% das larguras testadas, de 320 a 1920 pixels, a página não tem rolagem horizontal.
- **SC-005**: Nenhum valor em reais nem dado do caixa aparece na página inicial, e nenhuma leitura de dado do caixa é pedida enquanto ela está aberta, em 100% dos casos.
- **SC-006**: Com a conferência da sessão falhando ou sem resposta, a página inicial aparece em até 10 segundos, em 100% dos casos.

## Assumptions

- A conferência da sessão, a tela de login, o `Voltar para o início` do login, a validade de 8 horas, o bloqueio por tentativas e o `Sair` são da HU-013. Esta história só usa a conferência e a ida ao login. Os nomes técnicos da conferência (`sessaoService.confirmar()` e `GET /api/v1/sessao`) e da tela de login (`LoginPage`) são os da spec 013.
- A tela das vendas do dia é a da HU-001. Esta história só decide mostrá-la quando há sessão.
- O protótipo validado (`Inicio.jsx`, `App.jsx` e as regras `ini-` de `estilos.css`) é a referência dos textos, das cores, da ordem das seções e da reorganização em telas estreitas. A produção copia os textos fixos dele.
- Divergência registrada, sem alteração do protótipo: o protótipo não reserva espaço para o topo fixo ao rolar até uma seção, e o título dela pode ficar escondido atrás do topo. A produção segue o FR-007.
- Divergência de natureza, sem efeito na tela: o protótipo confere a sessão no próprio navegador, sem espera; a produção confere no servidor (HU-013) e por isso tem a tela de espera do FR-002.
- O "campo de acesso em destaque" da HU é o bloco do protótipo validado: uma faixa em pílula com o texto `Acesse o caixa do Bendito Fogão` e o botão `Entrar`, sem campo de digitação. O usuário e a senha são digitados na tela de login.
- Os contatos do rodapé são os do protótipo validado e do material da marmitaria. Mudar um contato é mudança de texto fixo, sem regra de negócio.
- Cadastro de usuários, cardápio, preços e qualquer conteúdo comercial estão fora do escopo, conforme a HU.
- Esta história não cria tabela nem migration.
