# Guia de Validação Rápida: Página inicial

Guia para provar que o sistema abre na tela certa e que a página inicial apresenta a marca sem dado financeiro, em computador e em celular. A tela está em [contracts/tela-pagina-inicial.md](./contracts/tela-pagina-inicial.md) e os estados em [data-model.md](./data-model.md).

## Pré-requisitos

- Front-end `bendito-delivary-app` instalado, com a tela do dia da HU-001 e a conferência da sessão e a tela de login da HU-013.
- Para os testes automáticos, a conferência da sessão é interceptada (ativa, inativa, erro, demora). Para a validação manual, back-end `bendito-delivary-api` em execução.
- O pedido de merge único desta especificação executa os cenários 1 a 8.

## Cenário 1: sem sessão, a página inicial

1. Abra o sistema sem sessão (conferência devolve `{ ativa: false }`).
2. Confira a tela de espera com `Carregando` enquanto a conferência não responde, e depois a página inicial.
3. Confira, de cima para baixo: o topo com `Bendito Fogão`, `O que você controla`, `Canais` e `Entrar`; o lema, o título `Seu caixa de delivery, simples como pedir uma marmita.`, o texto e o bloco `Acesse o caixa do Bendito Fogão` com `Entrar`; a logo `Bendito Fogão Marmitaria Delivery`; `O que você controla` com `Vendas`, `Saídas`, `Troco`, `Fechamento`, `Histórico` e `Relatórios`; os cartões `Venda registrada em segundos`, `A gaveta sempre conta a verdade` e `Fechamento sem susto`; `Todos os seus canais, um só caixa` com `WhatsApp/Balcão`, `Telefone`, `iFood`, `App Próprio` e `Rappi/Outros`; `Pronto para o movimento?` com `Entrar no sistema`; o rodapé com `WhatsApp 62 99400-7655`, `WhatsApp 62 99323-9352` e `@benditofogaocaseiro2026`.

4. Repita com a sessão expirada da HU-013, que a conferência devolve como `{ ativa: false }`, e confira a mesma página inicial.

Resultado esperado: a página do contrato, na ordem do contrato, com um único título principal.

## Cenário 2: links de seção

1. Em computador, escolha `Canais` no topo e confira que a seção `Todos os seus canais, um só caixa` está na tela, com o título abaixo do topo fixo, sem ser coberto por ele.
2. Escolha `O que você controla` e confira a seção `O que você controla` do mesmo jeito.
3. Escolha a marca `Bendito Fogão, início` e confira a volta ao início da página.
4. Abra o sistema sem sessão com `#canais` no endereço e confira a página aberta na seção `Canais`.

Resultado esperado: os links levam às seções da própria página, sem sair dela.

## Cenário 3: os três acessos levam ao login

1. Na página inicial, escolha `Entrar` no topo e confira a tela de login da HU-013. Escolha voltar e confira a página inicial.
2. Repita com o `Entrar` do bloco de acesso e com `Entrar no sistema` da chamada final.
3. Escolha o link `Canais` (no celular, role até a chamada final), escolha `Entrar no sistema` e, depois de voltar do login, confira a página inicial no topo; no computador, isso vale mesmo com `#canais` no endereço.
4. Dê um clique duplo em `Entrar no sistema` e confira uma única tela de login, que volta à página inicial com um único `voltar`.
5. Com a página inicial aberta, faça a conferência passar a responder `{ ativa: true }` (sessão aberta em outra aba) e confira que a página não troca sozinha e que nenhuma conferência nova sai.

Resultado esperado: cada acesso leva ao login com um toque, e a página inicial volta sempre no topo.

## Cenário 4: nenhum dado financeiro

1. Abra o sistema sem sessão, registrando os pedidos ao servidor.
2. Confira que o único pedido foi a conferência da sessão, e nenhum pedido de dia, resumo, lançamento, histórico, cardápio ou pedido.
3. Confira que o texto da página não tem `R$` nem valor em reais.
4. Role a página até o fim e escolha os links de seção, e confira que nenhum pedido novo saiu.

Resultado esperado: a página inicial não lê nem mostra dado do caixa.

## Cenário 5: celular e larguras

1. Abra a página inicial em 320, 390, 768, 1024, 1280 e 1920 pixels de largura e confira, em cada uma, que a largura da página não passa da largura da tela.
2. Em 390 pixels, confira que os links de seção não aparecem no topo, que `Entrar` continua no topo, que a logo aparece antes do título e que `Entrar no sistema` ocupa a largura da chamada.
3. Em 390 pixels, confira que a faixa de categorias rola na horizontal dentro dela, sem rolar a página.
4. Em 1920 pixels, confira que o conteúdo usa a largura disponível, sem faixas vazias nas laterais.
5. Confira que os botões `Entrar` e `Entrar no sistema` têm pelo menos 44 pixels de altura.

Resultado esperado: a página se reorganiza sem rolagem horizontal.

## Cenário 6: com sessão, direto às vendas do dia

1. Abra o sistema com sessão ativa (conferência devolve `{ ativa: true }`), observando a página desde o primeiro desenho.
2. Confira a tela de espera e depois as vendas do dia da HU-001.
3. Confira que o título `Seu caixa de delivery` nunca apareceu, inclusive durante a espera.
4. Confira que nenhum dado do caixa foi pedido antes da resposta da conferência.

Resultado esperado: quem tem sessão não passa pela página inicial.

## Cenário 7: falha e demora da conferência

1. Abra o sistema com a conferência falhando por rede e confira a página inicial, sem mensagem de erro.
2. Repita com resposta de erro `500` e com uma resposta inesperada, e confira a página inicial.
3. Repita com a conferência demorando 15 segundos e respondendo `{ ativa: true }`: confira a tela de espera até 10 segundos, a página inicial em seguida, e que a resposta tardia não troca a tela.

Resultado esperado: a pessoa nunca fica presa na espera e nunca vê dado do caixa sem sessão confirmada.

## Cenário 8: identidade, redação e acessibilidade

1. Na página inicial e na tela de espera, confira a ausência de emoji, travessão, hífen solto como separador, código de história de usuário e menção a história de usuário, nos textos, nos textos alternativos e nos nomes acessíveis.
2. Confira o fundo claro, a cor laranja de chama no botão `Entrar` do bloco de acesso, o vermelho na chamada final, o marrom escuro no rodapé e a fonte manuscrita no lema.
3. Confira as regiões `banner`, `main` e `contentinfo`, a navegação `Seções da página`, a marca `Bendito Fogão, início`, as logos do topo e do rodapé com texto alternativo vazio e o `Carregando` com papel `status`.
4. Com a fonte da marca bloqueada, confira o texto na fonte de reserva e a página sem rolagem horizontal.
5. Com a logo bloqueada, confira os textos legíveis e o texto alternativo da logo da apresentação.

Resultado esperado: a página segue os Artigos III, IV e VII.
