# Contrato de tela: Página inicial e tela de entrada

Esta história não cria rota de API. O contrato descreve a tela, os textos fixos e a interface que ela usa da HU-013. Os textos são copiados do protótipo validado (`prototipo/src/componentes/Inicio.jsx`) e são os mesmos na spec, no plano, nas tarefas, no guia rápido e nos testes.

## Interface usada da HU-013

Nomes da spec 013:

| Nome | Onde | O que esta história espera |
|---|---|---|
| `sessaoService.confirmar()` | `bendito-delivary-app/src/services/sessaoService.js` | Consulta `GET /api/v1/sessao`. Resolve a sessão `{ usuario, segundosRestantes }` com sessão de administrador válida (`200`) e `null` sem sessão ou com sessão expirada (`401`), e rejeita em falha de rede ou outra resposta. Não cria nem renova sessão. |
| `LoginPage` | `bendito-delivary-app/src/pages/LoginPage.jsx` | Tela de login. Recebe `aoVoltar`, que esta história liga à página inicial. |

A rota `GET /api/v1/sessao` e o código de resposta sem sessão são da HU-013 (`contracts/api-sessao.md` da spec 013).

## Tela de entrada

O `App` decide a tela ao ser aberto, nesta ordem:

| Situação | Tela |
|---|---|
| Conferência em andamento (até 10 segundos) | Espera |
| `sessaoService.confirmar()` resolveu a sessão `{ usuario, segundosRestantes }` | Vendas do dia (`DiaPage`, HU-001) |
| `sessaoService.confirmar()` resolveu `null` | Página inicial |
| `sessaoService.confirmar()` rejeitou, resolveu outro valor ou passou de 10 segundos | Página inicial |

Depois da decisão, uma resposta atrasada é ignorada. Nenhum dado do caixa é pedido antes da decisão `Vendas do dia`.

`PaginaInicialPage` recebe `aoEntrar` e `abrirNaAncora`, este verdadeiro só quando a página vem da primeira decisão.

Transições desta história: qualquer um dos três acessos leva de `Página inicial` a `Login`; o `aoVoltar` do login leva de `Login` a `Página inicial`. As demais transições (login aceito, `Sair`, sessão expirada) são da HU-013. Os estados do `App` são os da spec 013 (`confirmando`, `inicio`, `login` e `sistema`); a tela de espera é a do estado `confirmando`.

## Tela de espera

| Elemento | Conteúdo |
|---|---|
| Logo | `logo.jpeg`, texto alternativo vazio |
| Texto | `Carregando`, com `role="status"` |

## Página inicial

Regiões, nesta ordem: `header` (topo, papel `banner`), `main` com `id="inicio"`, `footer` (papel `contentinfo`). Um único `h1`.

### Topo

| Elemento | Texto ou atributo |
|---|---|
| Marca | link para `#inicio` com nome acessível `Bendito Fogão, início`, logo com texto alternativo vazio e o texto `Bendito Fogão` |
| Navegação | `nav` com nome `Seções da página`, links `O que você controla` (`#recursos`) e `Canais` (`#canais`); oculta em telas de até 820 pixels |
| Botão | `Entrar` |

### Apresentação

| Elemento | Texto |
|---|---|
| Lema | `Feito no dia, feito com amor!` |
| `h1` | `Seu caixa de delivery, simples como pedir uma marmita.`, com `simples` em destaque |
| Texto | `Vendas, saídas, troco e fechamento do dia em um só lugar, pensado para o balcão e para o celular.` |
| Bloco de acesso | `Acesse o caixa do Bendito Fogão` e o botão `Entrar` |
| Imagem | logo com texto alternativo `Bendito Fogão Marmitaria Delivery` |

### O que você controla (`id="recursos"`)

Título `h2` `O que você controla` e lista com seis itens, ícone decorativo e nome: `Vendas`, `Saídas`, `Troco`, `Fechamento`, `Histórico`, `Relatórios`.

### Cartões de benefícios

| Ordem | Cor | Título (`h3`) | Texto |
|---|---|---|---|
| 1 | laranja | `Venda registrada em segundos` | `Valor, canal e forma de pagamento. Pagou em dinheiro? O troco aparece na hora.` |
| 2 | dourado | `A gaveta sempre conta a verdade` | `Motoboy, compra de última hora e sangria, tudo com a origem do dinheiro.` |
| 3 | vermelho | `Fechamento sem susto` | `Conte a gaveta no fim do dia e veja se deu sobra, falta ou se bateu certinho.` |

### Canais (`id="canais"`)

Título `h2` `Todos os seus canais, um só caixa`, texto `Acompanhe de onde vem cada pedido e como foi pago, sem planilha e sem caderno.` e lista com cinco itens: `WhatsApp/Balcão`, `Telefone`, `iFood`, `App Próprio`, `Rappi/Outros`.

### Chamada final

Título `h2` `Pronto para o movimento?`, texto `Entre e comece a lançar as vendas do dia.` e botão `Entrar no sistema`.

### Rodapé

Logo com texto alternativo vazio, `Bendito Fogão`, `Feito no dia, feito com amor!` e os contatos, como texto: `WhatsApp 62 99400-7655`, `WhatsApp 62 99323-9352`, `@benditofogaocaseiro2026`.

## Comportamento

- Os três acessos chamam a mesma função de ida ao login; a primeira chamada troca a tela, e um segundo toque não tem efeito.
- Os links de seção rolam até a seção, com o título visível abaixo do topo fixo (margem de rolagem igual à altura do topo).
- A página não faz nenhuma chamada ao servidor e não confere a sessão de novo enquanto está aberta.
- Sempre que a página passa a ser mostrada (primeira decisão, `aoVoltar` do login, `Sair` da HU-013), ela começa no topo. A exceção é a primeira decisão com `#recursos` ou `#canais` no endereço: o `App` passa `abrirNaAncora` verdadeiro, e a página começa na seção. Nas demais vezes, `abrirNaAncora` é falso e a âncora do endereço é ignorada.
- Larguras: até 1024 pixels, três categorias por linha e cartões em duas colunas; até 820 pixels, sem links no topo, imagem antes do título e botão da chamada na largura toda; até 640 pixels, faixa de categorias com rolagem horizontal própria. Em nenhuma largura de 320 a 1920 pixels a página tem rolagem horizontal.
- Botões com pelo menos 44 pixels de altura.
